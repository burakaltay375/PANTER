import os
import re
from copy import deepcopy
from pathlib import Path
from types import SimpleNamespace
from typing import Any

from dotenv import load_dotenv
from starlette.concurrency import run_in_threadpool
from supabase import Client, create_client

load_dotenv(Path(__file__).resolve().parent / ".env")

url = os.environ.get("SUPABASE_URL")
secret = os.environ.get("SUPABASE_SECRET_KEY")

if not url or not secret:
    raise RuntimeError("SUPABASE_URL and SUPABASE_SECRET_KEY must be configured")

supabase: Client = create_client(url, secret)

JSONB_TABLES = {
    "panter_admin_notifications",
    "panter_ai_documents",
    "panter_ai_feedback",
    "panter_ai_knowledge",
    "panter_ai_training_runs",
    "panter_chat_messages",
    "panter_inspection_history",
    "panter_inspection_reports",
    "panter_operations_calendar",
    "panter_projects",
    "panter_shift_plan_audit",
    "panter_shift_plans",
    "panter_support_assignments",
    "panter_support_audit",
    "panter_support_requests",
}
TABLES = JSONB_TABLES | {"users", "panter_cvs", "panter_admin_requests"}
DIRECT_COLUMNS = {
    "users": {
        "id", "email", "password_hash", "name", "role", "department",
        "phone", "active", "created_at",
    },
    "panter_cvs": {
        "id", "candidate_name", "email", "phone", "file_name", "mime_type",
        "storage_path", "ai_score", "status", "notes", "created_by",
        "interview_at", "created_at", "updated_at",
    },
    "panter_admin_requests": {
        "id", "type", "payload", "source", "status", "created_at", "updated_at",
    },
}
PAGE_SIZE = 500


def _field_value(document: dict[str, Any], path: str) -> Any:
    values: list[Any] = [document]
    for part in path.split("."):
        values = [
            item.get(part)
            for value in values
            for item in (value if isinstance(value, list) else [value])
            if isinstance(item, dict)
        ]
    if len(values) > 1:
        return values
    return values[0] if values else None


def _matches(document: dict[str, Any], query: dict[str, Any]) -> bool:
    for key, expected in query.items():
        if key == "$or":
            if not any(_matches(document, item) for item in expected):
                return False
            continue
        if key == "$and":
            if not all(_matches(document, item) for item in expected):
                return False
            continue

        value = _field_value(document, key)
        values = value if isinstance(value, list) else [value]
        if isinstance(expected, dict):
            for operator, operand in expected.items():
                if operator == "$options":
                    continue
                if operator == "$in" and not any(item in operand for item in values):
                    return False
                if operator == "$nin" and any(item in operand for item in values):
                    return False
                if operator == "$ne" and any(item == operand for item in values):
                    return False
                if operator == "$gte" and not any(item is not None and item >= operand for item in values):
                    return False
                if operator == "$lte" and not any(item is not None and item <= operand for item in values):
                    return False
                if operator == "$regex":
                    flags = re.IGNORECASE if expected.get("$options") == "i" else 0
                    literal_pattern = re.escape(str(operand))
                    if not any(re.search(literal_pattern, str(item or ""), flags) for item in values):
                        return False
                if operator not in {"$in", "$nin", "$ne", "$gte", "$lte", "$regex"}:
                    raise ValueError(f"Unsupported query operator: {operator}")
        elif not any(item == expected for item in values):
            return False
    return True


class SupabaseCursor:
    def __init__(self, collection: "SupabaseCollection", query: dict, projection: dict | None):
        self.collection = collection
        self.query = query
        self.projection = projection
        self.ordering: list[tuple[str, int]] = []

    def sort(self, key: str | list[tuple[str, int]], direction: int = 1):
        self.ordering = key if isinstance(key, list) else [(key, direction)]
        return self

    async def to_list(self, length: int | None = None) -> list[dict[str, Any]]:
        return await self.collection._find(self.query, self.projection, self.ordering, length)


class SupabaseCollection:
    def __init__(self, client: Client, name: str):
        self.client = client
        self.name = name
        self.jsonb = name in JSONB_TABLES

    def _document(self, row: dict[str, Any]) -> dict[str, Any]:
        if not self.jsonb:
                document = {
                    key: value for key, value in row.items()
                    if key not in {"_id", "extra_data"}
                }
                return {**document, **(row.get("extra_data") or {})}
        return {"id": row["id"], **(row.get("data") or {})}

    def _postgrest_field(self, field: str) -> str:
        if self.jsonb:
            return "data->" + "->".join(
                f">{part}" if index == len(field.split(".")) - 1 else part
                for index, part in enumerate(field.split("."))
            )
        if field.split(".", 1)[0] not in DIRECT_COLUMNS[self.name]:
            return "extra_data->" + "->".join(
                f">{part}" if index == len(field.split(".")) - 1 else part
                for index, part in enumerate(field.split("."))
            )
        if "." in field:
            parts = field.split(".")
            return parts[0] + "->" + "->".join(
                f">{part}" if index == len(parts) - 2 else part
                for index, part in enumerate(parts[1:])
            )
        return field

    def _simple_filters(self, query: dict[str, Any]) -> list[tuple[str, str, Any]] | None:
        filters: list[tuple[str, str, Any]] = []
        for field, expected in query.items():
            if field in {"$or", "$and"}:
                return None
            if field == "input.employees.name":
                return None
            postgrest_field = "id" if self.jsonb and field == "id" else self._postgrest_field(field)
            if isinstance(expected, dict):
                for operator, value in expected.items():
                    if operator == "$options":
                        continue
                    if operator in {"$in", "$nin"}:
                        if None in value:
                            return None
                        filters.append((postgrest_field, operator, value))
                    elif operator == "$regex":
                        filters.append((postgrest_field, "ilike", f"%{value}%"))
                    elif operator in {"$ne", "$gte", "$lte"}:
                        filters.append((postgrest_field, operator, value))
                    else:
                        return None
            else:
                filters.append((postgrest_field, "eq", expected))
        return filters

    def _apply_filters(self, request, filters: list[tuple[str, str, Any]]):
        for field, operator, value in filters:
            if operator == "eq":
                request = request.is_(field, "null") if value is None else request.eq(field, value)
            elif operator == "$in":
                request = request.in_(field, value)
            elif operator == "$nin":
                request = request.not_.in_(field, value)
            elif operator == "$ne":
                request = request.neq(field, value)
            elif operator == "$gte":
                request = request.gte(field, value)
            elif operator == "$lte":
                request = request.lte(field, value)
            elif operator == "ilike":
                request = request.ilike(field, value)
        return request

    def _fetch(self, query: dict[str, Any], projection: dict | None, ordering, length):
        filters = self._simple_filters(query)
        request = self.client.table(self.name).select("*")
        if filters is not None:
            request = self._apply_filters(request, filters)
            for field, direction in ordering:
                request = request.order(
                    self._postgrest_field(field),
                    desc=direction == -1,
                )

        rows: list[dict[str, Any]] = []
        offset = 0
        page_size = min(PAGE_SIZE, max(length or PAGE_SIZE, PAGE_SIZE))
        while True:
            page = request.range(offset, offset + page_size - 1).execute().data or []
            page_documents = [self._document(row) for row in page]
            if filters is None:
                page_documents = [row for row in page_documents if _matches(row, query)]
            rows.extend(page_documents)
            if len(page) < page_size or (length is not None and len(rows) >= length and filters is not None):
                break
            if length is not None and len(rows) >= length and not ordering:
                break
            offset += page_size

        if ordering:
            for field, direction in reversed(ordering):
                rows.sort(
                    key=lambda row: (_field_value(row, field) is None, _field_value(row, field) or ""),
                    reverse=direction == -1,
                )
        if projection:
            rows = [
                {key: value for key, value in row.items() if projection.get(key, 1)}
                for row in rows
            ]
        return rows[:length] if length is not None else rows

    async def _find(self, query, projection, ordering, length):
        return await run_in_threadpool(self._fetch, query, projection, ordering, length)

    async def find_one(self, query: dict, projection: dict | None = None):
        rows = await self._find(query, projection, [], 1)
        return rows[0] if rows else None

    def find(self, query: dict, projection: dict | None = None) -> SupabaseCursor:
        return SupabaseCursor(self, query, projection)

    def _stored_document(self, document: dict[str, Any]) -> dict[str, Any]:
        if self.jsonb:
            data = deepcopy(document)
            data.pop("id", None)
            return {"id": document["id"], "data": data}
        direct_columns = DIRECT_COLUMNS[self.name]
        row = {
            key: deepcopy(value)
            for key, value in document.items()
            if key in direct_columns
        }
        extra_data = {
            key: deepcopy(value)
            for key, value in document.items()
            if key not in direct_columns
        }
        row["extra_data"] = extra_data
        return row

    async def insert_one(self, document: dict[str, Any]):
        def insert():
            result = self.client.table(self.name).insert(self._stored_document(document)).execute()
            if not result.data:
                raise RuntimeError(f"Insert into {self.name} returned no row")
            return result.data[0]

        row = await run_in_threadpool(insert)
        return SimpleNamespace(inserted_id=row.get("id"))

    def _updated_document(self, existing: dict[str, Any], update: dict[str, Any]) -> dict[str, Any]:
        document = deepcopy(existing)
        for operator, fields in update.items():
            if operator == "$set":
                document.update(deepcopy(fields))
            elif operator in {"$push", "$addToSet"}:
                for key, value in fields.items():
                    values = document.setdefault(key, [])
                    if not isinstance(values, list):
                        raise ValueError(f"Field {key} is not an array")
                    if operator == "$push" or value not in values:
                        values.append(deepcopy(value))
            elif operator == "$inc":
                for key, value in fields.items():
                    document[key] = (document.get(key) or 0) + value
            elif operator == "$unset":
                for key in fields:
                    document.pop(key, None)
            else:
                raise ValueError(f"Unsupported update operator: {operator}")
        return document

    async def update_one(self, query: dict, update: dict, upsert: bool = False):
        existing = await self.find_one(query)
        if existing is None:
            if not upsert:
                return SimpleNamespace(matched_count=0, modified_count=0)
            document = {
                key: value
                for key, value in query.items()
                if not key.startswith("$") and not isinstance(value, dict)
            }
            document = self._updated_document(document, update)
            import uuid

            document.setdefault("id", str(uuid.uuid4()))
            await self.insert_one(document)
            return SimpleNamespace(matched_count=0, modified_count=1)

        document = self._updated_document(existing, update)
        row = self._stored_document(document)

        def save():
            result = (
                self.client.table(self.name)
                .update({key: value for key, value in row.items() if key != "id"})
                .eq("id", existing["id"])
                .execute()
            )
            return result.data or []

        result = await run_in_threadpool(save)
        return SimpleNamespace(matched_count=1, modified_count=len(result))

    async def update_many(self, query: dict, update: dict):
        documents = await self._find(query, None, [], None)
        for document in documents:
            await self.update_one({"id": document["id"]}, update)
        return SimpleNamespace(matched_count=len(documents), modified_count=len(documents))

    async def delete_one(self, query: dict):
        existing = await self.find_one(query)
        if existing is None:
            return SimpleNamespace(deleted_count=0)

        def remove():
            result = self.client.table(self.name).delete().eq("id", existing["id"]).execute()
            return result.data or []

        rows = await run_in_threadpool(remove)
        return SimpleNamespace(deleted_count=len(rows))

    async def count_documents(self, query: dict):
        filters = self._simple_filters(query)
        if filters is None:
            return len(await self._find(query, None, [], None))

        def count():
            request = self.client.table(self.name).select("id", count="exact", head=True)
            request = self._apply_filters(request, filters)
            return request.execute().count or 0

        return await run_in_threadpool(count)

    async def distinct(self, field: str):
        rows = await self._find({}, None, [], None)
        return list(dict.fromkeys(_field_value(row, field) for row in rows))


class SupabaseDatabase:
    def __init__(self, client: Client):
        self.client = client

    def __getattr__(self, name: str) -> SupabaseCollection:
        if name not in TABLES:
            raise AttributeError(f"Unknown Panter table: {name}")
        return SupabaseCollection(self.client, name)


async def get_one(table: str, field: str, value: str):
    if table not in TABLES:
        raise ValueError(f"Unknown Panter table: {table}")
    collection = SupabaseCollection(supabase, table)
    return await collection.find_one({field: value})

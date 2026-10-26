"""Import MongoDB JSON exports into the Panter Supabase schema.

This tool is read-only unless invoked with --apply. It never changes existing
user rows and never deletes source data.
"""
import argparse
import json
import logging
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

logger = logging.getLogger("panter.mongo_import")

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
DIRECT_TABLES = {"users", "panter_admin_requests", "panter_cvs"}
COLLECTIONS = JSONB_TABLES | DIRECT_TABLES


def normalize_extended_json(value: Any) -> Any:
    if isinstance(value, list):
        return [normalize_extended_json(item) for item in value]
    if isinstance(value, dict):
        if set(value) == {"$oid"}:
            return str(value["$oid"])
        if set(value) == {"$date"}:
            date_value = value["$date"]
            if isinstance(date_value, (int, float)):
                return datetime.fromtimestamp(date_value / 1000, timezone.utc).isoformat()
            return date_value
        if set(value) == {"$numberLong"}:
            return int(value["$numberLong"])
        return {key: normalize_extended_json(item) for key, item in value.items()}
    return value


def read_export(path: Path) -> list[dict[str, Any]]:
    content = path.read_text(encoding="utf-8-sig")
    if not content.strip():
        return []
    try:
        documents = json.loads(content)
        if isinstance(documents, dict):
            documents = [documents]
    except json.JSONDecodeError:
        documents = [json.loads(line) for line in content.splitlines() if line.strip()]
    if not isinstance(documents, list) or any(not isinstance(item, dict) for item in documents):
        raise ValueError(f"{path.name} must contain a JSON object array or JSON Lines")
    return [normalize_extended_json(item) for item in documents]


def document_id(document: dict[str, Any]) -> str:
    identifier = document.get("id", document.get("_id"))
    if isinstance(identifier, dict) and "$oid" in identifier:
        identifier = identifier["$oid"]
    return str(identifier) if identifier is not None else str(uuid.uuid4())


def prepare_document(collection: str, original: dict[str, Any], supabase, bucket: str) -> dict[str, Any]:
    document = dict(original)
    identifier = document_id(document)
    document.pop("_id", None)
    document["id"] = identifier

    if collection == "panter_cvs":
        data_uri = document.pop("data_uri", None)
        if data_uri and not document.get("storage_path"):
            from cv_storage import validate_cv

            extension = Path(str(document.get("file_name") or "")).suffix.lower()
            expected_mime = document.get("mime_type") or ""
            content, extension, validated_mime = validate_cv(
                str(document.get("file_name") or ""),
                str(data_uri),
                expected_mime,
            )
            storage_path = f"applications/{uuid.uuid4()}{extension}"
            supabase.storage.from_(bucket).upload(
                path=storage_path,
                file=content,
                file_options={"content-type": validated_mime, "upsert": "false"},
            )
            document["storage_path"] = storage_path
        document.pop("data_uri", None)
        return document

    if collection in JSONB_TABLES:
        document.pop("id", None)
        return {"id": identifier, "data": document}
    direct_columns = {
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
    }[collection]
    direct = {key: value for key, value in document.items() if key in direct_columns}
    direct["extra_data"] = {
        key: value for key, value in document.items() if key not in direct_columns
    }
    return direct


def run_import(export_dir: Path, apply_changes: bool) -> None:
    exports = {
        path.stem: path
        for path in export_dir.glob("*.json")
        if path.stem in COLLECTIONS
    }
    if not exports:
        raise FileNotFoundError(
            f"No Panter collection exports found in {export_dir}"
        )

    documents = {
        name: read_export(path)
        for name, path in exports.items()
    }
    total = sum(len(rows) for rows in documents.values())
    print(f"Found {total} documents across {len(documents)} Panter exports.")
    if not apply_changes:
        print("Dry-run only. Review exports, apply the SQL migration, then pass --apply.")
        return

    from supabase import create_client

    url = os.environ.get("SUPABASE_URL")
    secret = os.environ.get("SUPABASE_SECRET_KEY")
    if not url or not secret:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SECRET_KEY must be configured")
    client = create_client(url, secret)
    bucket = os.environ.get("CV_BUCKET", "pantercv")

    for collection, rows in documents.items():
        imported = 0
        skipped = 0
        table = client.table(collection)
        for source in rows:
            document = dict(source)
            identifier = document_id(document)
            if collection == "users":
                existing = (
                    table.select("id")
                    .eq("email", str(document.get("email") or "").lower().strip())
                    .limit(1)
                    .execute()
                )
                if existing.data:
                    skipped += 1
                    continue
            else:
                existing = table.select("id").eq("id", identifier).limit(1).execute()
                if existing.data:
                    skipped += 1
                    continue

            row = prepare_document(collection, document, client, bucket)
            uploaded_path = (
                row.get("storage_path")
                if collection == "panter_cvs"
                and document.get("data_uri")
                and not document.get("storage_path")
                else None
            )
            try:
                result = (
                    table.upsert(row, on_conflict="id", ignore_duplicates=True)
                    .execute()
                )
            except Exception:
                if uploaded_path:
                    try:
                        client.storage.from_(bucket).remove([uploaded_path])
                    except Exception:
                        logger.exception("Could not roll back an imported CV file")
                raise
            if result.data:
                imported += 1
            else:
                if uploaded_path:
                    client.storage.from_(bucket).remove([uploaded_path])
                skipped += 1
        print(f"{collection}: imported {imported}; already present {skipped}.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export_dir", type=Path, help="Directory containing collection-name.json exports")
    parser.add_argument("--apply", action="store_true", help="Write missing records to Supabase (default is dry-run)")
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO)
    run_import(args.export_dir, args.apply)


if __name__ == "__main__":
    main()

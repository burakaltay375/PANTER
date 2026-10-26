
import os
import uuid
import base64
import binascii
import io
import zipfile
from pathlib import Path

from fastapi import HTTPException
from starlette.concurrency import run_in_threadpool
from dotenv import load_dotenv
from supabase_db import supabase

load_dotenv(Path(__file__).resolve().parent / ".env")

CV_BUCKET = os.environ.get("CV_BUCKET", "pantercv")
MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_TYPES = {
    ".pdf": "application/pdf",
    ".docx": (
        "application/vnd.openxmlformats-officedocument."
        "wordprocessingml.document"
    ),
}


def validate_cv(file_name, data_uri, mime_type):
    extension = Path(file_name).suffix.lower()
    expected_mime = ALLOWED_TYPES.get(extension)

    if not expected_mime or mime_type != expected_mime:
        raise HTTPException(400, "Yalnızca PDF ve DOCX kabul edilir")

    if data_uri.startswith("data:"):
        header, separator, _ = data_uri.partition(",")
        if not separator or header != f"data:{expected_mime};base64":
            raise HTTPException(400, "Dosya MIME türü geçersiz")

    if len(data_uri) > 8_000_000:
        raise HTTPException(413, "CV dosyası çok büyük")

    encoded = data_uri.split(",", 1)[-1]

    try:
        content = base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(400, "Geçersiz dosya verisi")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(413, "Maksimum dosya boyutu 5 MB")

    if extension == ".pdf" and not content.startswith(b"%PDF-"):
        raise HTTPException(400, "Geçersiz PDF dosyası")

    if extension == ".docx":
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as archive:
                if "word/document.xml" not in archive.namelist():
                    raise ValueError("Not a DOCX")
        except (ValueError, zipfile.BadZipFile):
            raise HTTPException(400, "Geçersiz DOCX dosyası")

    return content, extension, expected_mime


async def upload_cv(file_name, data_uri, mime_type):
    content, extension, validated_mime = validate_cv(
        file_name, data_uri, mime_type
    )

    storage_path = f"applications/{uuid.uuid4()}{extension}"

    def save():
        supabase.storage.from_(CV_BUCKET).upload(
            path=storage_path,
            file=content,
            file_options={
                "content-type": validated_mime,
                "upsert": "false",
            },
        )

    await run_in_threadpool(save)
    return storage_path


async def download_cv(storage_path):
    def fetch():
        return supabase.storage.from_(CV_BUCKET).download(storage_path)

    return await run_in_threadpool(fetch)


async def delete_cv(storage_path):
    def remove():
        supabase.storage.from_(CV_BUCKET).remove([storage_path])

    await run_in_threadpool(remove)

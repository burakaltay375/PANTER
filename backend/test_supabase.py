import os
from dotenv import load_dotenv
from supabase import create_client

from pathlib import Path

load_dotenv(Path(__file__).resolve().parent / ".env")

url = os.environ["SUPABASE_URL"]
key = os.environ["SUPABASE_SECRET_KEY"]

client = create_client(url, key)

result = client.table("contact_messages").select("id").limit(1).execute()

print("Supabase bağlantısı başarılı!")
print("Kayıt sayısı:", len(result.data))

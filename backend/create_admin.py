
import uuid
import getpass
import bcrypt

from supabase_db import supabase

print("PANTER - Sistem Yöneticisi Oluşturma")

name = input("Yönetici adı: ").strip()
email = input("E-posta: ").lower().strip()
password = getpass.getpass("Şifre: ")

if not name or "@" not in email:
    raise ValueError("Geçerli bir ad ve e-posta gerekli.")

if len(password) < 12:
    raise ValueError("Şifre en az 12 karakter olmalı.")

existing = (
    supabase.table("users")
    .select("id")
    .eq("email", email)
    .limit(1)
    .execute()
)

if existing.data:
    raise ValueError("Bu e-posta zaten kayıtlı.")

hashed = bcrypt.hashpw(
    password.encode("utf-8"),
    bcrypt.gensalt()
).decode("utf-8")

result = supabase.table("users").insert({
    "id": str(uuid.uuid4()),
    "name": name,
    "email": email,
    "password_hash": hashed,
    "role": "system_admin",
    "active": True
}).execute()

print("Sistem yöneticisi başarıyla oluşturuldu!")

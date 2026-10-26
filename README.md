# Panter Security

Panter Security's current FastAPI backend and Next.js website.

- `backend/server.py`: authentication and Panter administration API.
- `backend/supabase_db.py`: asynchronous Supabase/PostgreSQL access layer.
- `backend/cv_storage.py`: private Supabase Storage validation and CV file operations.
- `backend/migrations/`: repeatable SQL setup; review and apply it manually in Supabase.
- `security-website/`: existing Next.js website and management panel.

The API continues to use `/api` routes. MongoDB/Motor are not used by the
backend. Panter AI message history uses `panter_chat_messages` as its canonical
source; messages are not dual-written to `ai_conversations`.
Public assistant turns are recorded in `panter_chat_messages`; chat history
stores message text and does not copy attachment file bytes into the message
records. Access to the history is restricted to backend-authorized admins.

## Windows setup

From PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Set `SUPABASE_URL`, the backend-only `SUPABASE_SECRET_KEY`, and a new random
`JWT_SECRET` in `backend/.env`. Do not commit `.env`, expose the Supabase secret
to Next.js, or print secrets in logs. Generate a signing secret locally with:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```

`JWT_SECRET` is required; the server has no development default. Configure
`CORS_ORIGINS` as a comma-separated list of exact website origins. The local
defaults permit only `localhost:3000` and `127.0.0.1:3000`.

Public form and login endpoints use process-local rate limiting in development.
Production startup requires `APP_ENV=production` and a reachable Redis service
configured with `RATE_LIMIT_REDIS_URL`; without centralized rate limiting the
API deliberately refuses to start in production. Use a private Redis endpoint
and a TLS (`rediss://`) URL where supported. The rate limiter fails closed with
HTTP 503 if Redis becomes unavailable. Configure `TRUSTED_PROXY_IPS` only with
the exact IP addresses or CIDR ranges of reverse proxies that connect directly
to the API. Forwarded client-IP headers are ignored unless the connecting peer
matches one of those trusted ranges. No production website origin is assumed;
add it explicitly to `CORS_ORIGINS` once the deployment domain is known.
The configured per-IP limits are 10/minute for login and public submissions,
5/minute for CV and AI-document uploads, 10/minute for CV downloads, 30/minute
for AI administration, and 60/minute for CV administration. These limits use
shared Redis counters in production.

### Database setup

Review `backend/migrations/001_supabase_panter_schema.sql`, then apply it
manually in the Supabase SQL Editor. It uses `CREATE TABLE IF NOT EXISTS`,
`ADD COLUMN IF NOT EXISTS`, and `CREATE INDEX IF NOT EXISTS`; it does not drop
tables or records. The migration does not import MongoDB data. Keep the existing
Supabase administrator and user records; startup validation will not create an
administrator or change an existing password.

`backend/migrations/002_restrict_panter_client_grants.sql` is an optional,
data-preserving permissions migration. It removes direct `PUBLIC`, `anon`, and
`authenticated` table privileges from the 18 backend-owned Panter tables while
retaining the backend `service_role` grants. Review it and obtain approval
before applying it to a live project.

If records still need to be copied from MongoDB, export the relevant collections
to JSON files named after their collection (for example, `panter_projects.json`)
in a protected local directory. The importer supports JSON arrays and JSON
Lines, is dry-run by default, and skips rows already present. It does not update
existing user records. Review the output and take backups before explicitly
running it with `--apply`; that option writes to Supabase and uploads legacy CV
files to Storage.

```powershell
.\.venv\Scripts\python.exe .\migrate_mongo_export.py C:\secure\panter-export
.\.venv\Scripts\python.exe .\migrate_mongo_export.py C:\secure\panter-export --apply
```

The `pantercv` Storage bucket must remain private. If it already exists, verify
its privacy and confirm there are no policies granting public/anonymous access.
The API uses the Supabase secret key only on the backend; never set it as a
`NEXT_PUBLIC_*` variable.

### Run the backend

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn server:app --reload --port 8000
```

Open `http://localhost:8000/docs` to inspect the API.

### Run the website

In a separate PowerShell window:

```powershell
cd security-website
npm ci
$env:NEXT_PUBLIC_PANTER_API_URL = "http://localhost:8000/api"
npm run dev
```

The public website is at `http://localhost:3000`; the admin page is at
`http://localhost:3000/admin`.

## Deployment preparation

No site has been published. Read
[`DEPLOYMENT_CHECKLIST.md`](./DEPLOYMENT_CHECKLIST.md),
[`FREE_HOSTING_GUIDE.md`](./FREE_HOSTING_GUIDE.md), and
[`UPGRADE_GUIDE.md`](./UPGRADE_GUIDE.md) before choosing a provider. There is no
confirmed free commercial container host for the current FastAPI dependencies;
do not treat the hosting candidate discussion as a go-live approval.

`backend/Dockerfile` builds a stateless, non-root FastAPI container.
`security-website/Dockerfile` builds the standalone Next.js server. Production
frontend builds require `NEXT_PUBLIC_PANTER_API_URL` to be an HTTPS URL and
reject localhost. For a static Pages candidate, set
`NEXT_OUTPUT_MODE=export`; the output is `security-website/out`.

## Tests

From `backend/`, install the test-only requirements and run:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Tests must use a fake Supabase client and local file fixtures. They must not
write to the configured live project or use real applicant data.

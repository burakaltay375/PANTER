# PANTER Security Deployment Checklist

**Status: prepared, not published.** No provider account was created, no
deployment was started, and no production URL or domain was selected.

## Current readiness

- [x] Next.js production build and portable container configuration.
- [x] FastAPI portable container configuration.
- [x] Backend secrets are only represented in backend/root environment examples.
- [x] Production frontend builds reject a missing API URL or an HTTP/localhost
  API URL.
- [x] Production backend rejects missing centralized rate limiting, non-TLS
  Redis URLs, implicit localhost CORS, and non-HTTPS/localhost CORS origins.
- [x] Local development retains localhost:3000/127.0.0.1:3000 CORS defaults.
- [x] Existing Supabase migrations remain in place; a manual-only chat
  retention helper has been prepared.
- [ ] A no-cost hosting combination satisfying commercial use, provider terms,
  and current FastAPI dependencies has not been verified. See
  [FREE_HOSTING_GUIDE.md](./FREE_HOSTING_GUIDE.md).
- [ ] Choose an existing company domain or accept a provider URL only after
  reviewing its production/commercial terms. Do not use `workers.dev` for a
  business-critical company site.
- [ ] Configure the actual frontend HTTPS origin in backend `CORS_ORIGINS`.
- [ ] Provision a TLS-enabled Redis-compatible service and set
  `RATE_LIMIT_REDIS_URL`; keep automatic paid upgrades disabled and do not add
  a billing card unless explicitly approved.
- [ ] Set production `APP_ENV`, `JWT_SECRET`, Supabase URL/secret, DB URL,
  `CV_BUCKET=pantercv`, CORS, trusted proxy CIDRs and frontend API URL in the
  selected providers' secret/environment stores.
- [ ] Confirm the host terminates TLS, forwards requests safely, and preserves
  no application state on local disk.
- [ ] Take and verify an independent database backup and a private Storage
  inventory/backup procedure before any production migration or retention job.
- [ ] Review `backend/migrations/002_restrict_panter_client_grants.sql` and
  obtain explicit approval before applying it to the live Supabase project.
- [ ] Review `backend/migrations/003_panter_chat_retention.sql`. It creates an
  explicit deletion helper but does not run it or schedule cleanup. Choose a
  lawful retention period before applying or executing it.
- [ ] Run the documented isolated tests, then stage a deployment privately and
  test login, role boundaries, CV upload/download, operations, CORS and 429s
  with synthetic records.
- [ ] Obtain final approval before exposing a public site or writing test data
  to live Supabase.
- [ ] Complete a KVKK review: identify the data controller, lawful purposes and
  bases, notices, data-subject request path, retention/deletion policy,
  processor agreements, access logging, incident response and cross-border
  transfer position with qualified counsel.

## Before opening public traffic

1. Verify a restorable encrypted database backup and the Storage object
   recovery process.
2. Ensure the admin credentials remain private and test each role with
   designated synthetic test accounts, not the existing administrator.
3. Verify frontend source/build output contains no Supabase secret, Redis
   credential, database URI or JWT signing secret.
4. Confirm free-tier usage alarms/limits and that quota exhaustion fails closed
   rather than upgrading automatically or silently disabling security.
5. Review the actual host's commercial-use terms, service availability
   commitments, incident/support model, data location, subprocessors and
   account recovery options.
6. Get an explicit go-live approval. This checklist does not publish the site.

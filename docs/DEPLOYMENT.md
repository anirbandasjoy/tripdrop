# Deploying TripDrop

TripDrop runs anywhere Next.js runs. The reference deployment is **Vercel + MongoDB Atlas + Cloudinary**;
a Docker / Dokploy stack is included for self-hosting.

## Vercel (recommended)

1. Import the repository in Vercel. Framework preset: **Next.js** (no build settings needed).
2. Add the production environment variables from [`.env.production.example`](../.env.production.example)
   (`BETTER_AUTH_URL` must be your public HTTPS address).
3. Deploy, then create the first super admin from your machine:
   ```bash
   node --env-file=.env.prod --conditions=react-server --import tsx scripts/db-migrate.ts
   node --env-file=.env.prod --conditions=react-server --import tsx scripts/seed-admin.ts
   ```
4. Photo cleanup: Vercel Hobby cron is daily-only, so `.github/workflows/cleanup.yml` calls
   `POST /api/cron/cleanup` every 5 minutes. Add repository secrets `APP_URL` and `CRON_SECRET`.
5. **MongoDB Atlas → Network Access:** allow `0.0.0.0/0` (Vercel uses changing IP addresses; access is still
   protected by the database user and password).

**Custom domain:** add it to the Vercel project, create the CNAME Vercel shows (Cloudflare: _DNS only_), then
set `BETTER_AUTH_URL` to the new origin and keep old origins in `TRUSTED_ORIGINS`. Passkeys are bound to the
domain, so users re-add them after a domain change.

**Email (password reset):** set `RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain verified in Resend).

## Cloudinary setup

1. Use a dedicated product environment for TripDrop. Copy the cloud name, API key and secret into `.env`.
2. Do not create unsigned upload presets. TripDrop only performs signed, server-side uploads, and stores
   every asset with the `authenticated` delivery type, so neither originals nor derived previews are
   reachable through public URLs.
3. Upload presets: do not add incoming transformations to the default upload behaviour. TripDrop passes
   none, and originals must stay untouched.
4. **Backups:** Cloudinary's automatic backup keeps deleted assets recoverable for its retention period.
   To honour the 7-day deletion promise, **disable automatic backup** for this environment, or document
   your backup retention as part of your privacy policy.
5. HEIC/HEIF: `ALLOW_HEIC=false` by default. Enable it only after confirming with the optional Cloudinary
   integration test that originals round-trip byte-for-byte and previews render.

## Deployment (Docker / Dokploy)

`docker-compose.yml` defines:

- `app`: the Next.js standalone server, non-root, with a health check.
- `mongo`: MongoDB 7, single-node replica set with auth and a keyfile, on persistent volumes.
- `cron`: Alpine + curl, which calls the cleanup endpoint every `CLEANUP_INTERVAL_MINUTES`.
- `tools`: a profile for one-off jobs.

```bash
cp .env.example .env          # production values: STORAGE_DRIVER=cloudinary, BETTER_AUTH_URL=https://your.domain
docker compose up -d --build
docker compose --profile tools run --rm tools pnpm db:migrate
docker compose --profile tools run --rm tools pnpm admin:seed    # then remove SUPER_ADMIN_PASSWORD from .env
```

**Dokploy:** create a _Compose_ application pointing at this repository, paste the `.env` contents into
Environment, add your domain to the `app` service on port 3000 (Traefik terminates HTTPS), deploy, and
run the two `tools` commands from the Dokploy terminal. No photos are stored in containers. MongoDB data
and cleanup jobs live in the `mongo-data` volume and survive restarts.

### Reverse proxy requirements

- HTTPS only. `BETTER_AUTH_URL` must equal the public origin, because it drives secure cookies and CSRF origin checks.
- Request body limit ≥ `MAX_UPLOAD_SIZE_MB` (+1 MB) on `/api/uploads`, for example nginx `client_max_body_size 25m`.
  Traefik has no default limit.
- Disable response buffering for downloads (the app sends `X-Accel-Buffering: no`). Allow long timeouts
  (≥ 15 min on self-hosting; Vercel Hobby caps at 5 min) for `/api/downloads/batch` and `/api/albums/*/download`, and ≥ 5 min for uploads.
- Forward `X-Forwarded-For`; it is used for rate limiting.

### Backups

```bash
docker compose exec mongo sh -c 'mongodump -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --db tripdrop --archive' > tripdrop-$(date +%F).archive
docker compose exec -T mongo sh -c 'mongorestore -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --drop --archive' < tripdrop-YYYY-MM-DD.archive
```

Database backups contain metadata only (no image binaries). Keep backup retention short, in line with the
7-day policy.

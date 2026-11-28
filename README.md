# TripDrop

**Capture. Share. Remember.** A private, temporary photo manager for tours, trips and group events.
Photos are uploaded in original quality, organised into albums, previewed in a mobile-first gallery,
downloaded individually or as ZIP archives, and **deleted automatically 7 days after upload**.

## Roles

|                                                                    | Super admin      | Member                                |
| ------------------------------------------------------------------ | ---------------- | ------------------------------------- |
| Upload, view, download all photos                                  | ✅               | ✅                                    |
| Delete photos                                                      | Any photo        | Only their own                        |
| Create albums                                                      | ✅               | ✅                                    |
| Rename / delete an album                                           | Any album        | Albums they created (photos are kept) |
| Delete an album _with_ all its photos                              | ✅               | —                                     |
| Add, ban, unban, remove members, reset passwords, sign members out | ✅ (People page) | —                                     |
| Change own password, passkeys, 2FA                                 | ✅               | ✅                                    |

There is no public sign-up: only the super admin adds people (Better Auth admin plugin). Banning
signs the member out everywhere immediately. Removing a member keeps their photos until they expire
(shown as "Removed user"). Rules live in `src/features/auth/permissions.ts` and are enforced on the
server; the UI only hides actions you can't perform.

**Forgot password:** "Forgot password?" on the sign-in page emails a single-use link (valid 30 minutes,
rate-limited, same answer whether or not the email exists). Setting a new password signs the person out
everywhere else. Needs `RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain verified in Resend); without
them the page tells members to ask the organiser, who can always reset a password from People.

**Passkeys:** every account can add one under Settings → Passkeys, then use "Sign in with a passkey"
(or the browser's autofill) with Face ID, a fingerprint or a screen lock. Passkeys are bound to the
domain in `BETTER_AUTH_URL`, so set it to the real HTTPS domain in production.

**Downloads on phones:** on touch devices, Download / Save opens "Save to your phone". It fetches the
untouched originals and opens the system share sheet. Choose "Save N Images" (iPhone) or Gallery /
Google Photos (Android) and they land straight in the photo library, with no ZIP to unpack. Up to 60
photos (400 MB) at a time; a ZIP is still offered as a fallback. Desktop keeps streamed ZIPs.

## Stack

Next.js 16 (App Router, standalone output) · TypeScript strict · MongoDB 7 (official driver) · Better Auth
(MongoDB adapter, TOTP 2FA) · Cloudinary (authenticated delivery) · Tailwind CSS 4 + shadcn/ui · TanStack
Query · React Hook Form + Zod · Sonner · Archiver (streaming ZIP) · Vitest · Playwright · pnpm · Docker.

> The original brief specified PostgreSQL + Drizzle; this build uses **MongoDB** as requested. Indexes are
> managed as versioned migrations in `src/db/migrations`, so `pnpm db:generate` only prints guidance.

## Architecture

```
Browser ──► src/proxy.ts (per-request CSP nonce, pages only)
        ──► Route Handler ─► requireAdmin ─► Zod ─► service ─► repository (MongoDB)
                                                         └──► StorageProvider (Cloudinary | local-dev)
cron container ──► POST /api/cron/cleanup (Bearer CRON_SECRET) ─► expire → reconcile → delete assets
```

- **Uploads** stream the raw file body (`XMLHttpRequest`, 3 in parallel). The server sniffs magic bytes,
  writes a durable `PENDING` reservation, then streams to storage while hashing (SHA-256) and enforcing the
  size limit. Failures mark the record `FAILED` and queue a compensating deletion.
- **Originals** are never transformed. Downloads use Cloudinary's authenticated, untransformed private
  download API, proxied through the app. Previews are separate signed, transformed URLs (`w_…, q_auto,
f_auto`), also proxied, so no Cloudinary URL reaches the browser.
- **Expiry** is enforced at read time (`status = ACTIVE AND expiresAt > now`) on every query, preview and
  download. The cleanup job only performs the physical deletion: atomic job claims, exponential back-off
  (1 min → 6 h), orphan reconciliation, minimal tombstones and audit entries.
- **ZIPs** are streamed in STORE mode, one entry at a time. Duplicate names become `name (1).jpg`, and any
  upstream failure aborts the stream so you never get a silently truncated archive.

## Local development

Requirements: Node 24+, pnpm 10, and a MongoDB 7 **replica set** (a single node is fine).

```bash
pnpm install
cp .env.example .env          # set BETTER_AUTH_SECRET, CRON_SECRET, SUPER_ADMIN_*; STORAGE_DRIVER=local is OK for dev
mongod --dbpath ./.mongo --replSet rs0 --fork --logpath ./.mongo/log   # once: mongosh --eval 'rs.initiate()'
pnpm db:migrate
pnpm admin:seed
pnpm dev                      # http://localhost:3000
```

Storage is chosen automatically: **local disk (`.storage/`) in development, Cloudinary in production**.
`.env` already contains dummy `CLOUDINARY_*` values (`your-...`), so paste your real keys there or into
`.env.production.example` (which has every production variable with placeholder values). Production
refuses to start with placeholder or missing Cloudinary keys, and refuses `STORAGE_DRIVER=local`.

### Administrator bootstrap

`pnpm admin:seed` is idempotent. It reads `SUPER_ADMIN_NAME/EMAIL/PASSWORD` and creates the user through
Better Auth in an isolated process (password hashed by Better Auth, role `SUPER_ADMIN`, its bootstrap
session removed). It refuses to create a second super admin. The running app has sign-up disabled
(`disableSignUp` plus `/sign-up/email` disabled path), and there is no admin-creation endpoint.
**Remove `SUPER_ADMIN_PASSWORD` from the environment after seeding.**

## Scripts

| Command                        | Purpose                                                       |
| ------------------------------ | ------------------------------------------------------------- |
| `pnpm dev` / `build` / `start` | Develop, build and run                                        |
| `pnpm lint`                    | ESLint + 100-line file-length architecture check              |
| `pnpm format` / `format:check` | Prettier                                                      |
| `pnpm typecheck`               | `tsc --noEmit`                                                |
| `pnpm db:migrate`              | Apply MongoDB index migrations                                |
| `pnpm db:studio`               | Open `mongosh` on `MONGODB_URI`                               |
| `pnpm admin:seed`              | Create the super administrator (idempotent)                   |
| `pnpm cleanup:expired`         | Run one cleanup pass directly                                 |
| `pnpm test`                    | Unit tests                                                    |
| `pnpm test:integration`        | Integration tests (throwaway MongoDB database + temp storage) |
| `pnpm test:e2e`                | Playwright end-to-end tests (needs a seeded dev server)       |
| `pnpm check`                   | typecheck + lint + format check + unit tests                  |
| `pnpm audit:deps`              | Production dependency vulnerability audit                     |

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

## Security summary

Server-side admin checks on every page, API and media route · Better Auth DB sessions in HTTP-only,
SameSite=Lax, Secure (prod) cookies · login/2FA/password rate limits · public sign-up disabled · optional
TOTP 2FA with backup codes · same-origin CSRF checks on all mutations · nonce-based CSP, HSTS, XFO DENY,
nosniff, COOP/CORP · Zod validation · magic-byte file validation (SVG/executables rejected) · filename and
ZIP-entry sanitisation · Cloudinary host allow-list (SSRF) · `private, no-store` on protected responses ·
timing-safe cron secret · redacted structured logs · service worker that never caches private content.

## Known limitations

- The in-process API rate limiter and ZIP concurrency limit assume one app replica. Better Auth's login
  limiter is database-backed.
- Uploads continue while you navigate inside the app, but not after the tab or app is closed.
- iOS saves ZIP files to Files › Downloads. Some mobile browsers can't report download completion, so
  TripDrop only reports that a download has _started_.
- The real Cloudinary integration test is skipped unless `CLOUDINARY_TEST_*` credentials are provided.
- `pnpm audit --prod` reports one moderate advisory (`minimatch`, via `archiver → readdir-glob`). It is only
  reachable through `archiver.glob()`, which TripDrop never calls (entries are appended from streams).
  Re-check when archiver ships an updated dependency.

## Production with MongoDB Atlas

Put real values in `.env.prod` (gitignored; template: `.env.production.example`), then use
`docker-compose.atlas.yml` (commands are in its header). In Atlas → Network Access, allow your server's IP.
Set `BETTER_AUTH_URL` to the real HTTPS domain before the first deploy (cookies and passkeys depend on it).

# AGENTS.md — TripDrop development conventions

These rules are mandatory for every human or AI agent modifying this repository.

## Project overview

TripDrop (“Capture. Share. Remember.”) is a private, invite-only app (super admin + members) for temporary trip/event
photos. Photos are uploaded in original quality, organised into albums, downloaded individually or as
ZIPs, and **deleted automatically 7 days after upload**.

## Architecture

- Modular monolith: Next.js App Router (Server Components by default) + Route Handlers. No extra services
  beyond MongoDB, Cloudinary and a cron container. No Redis/queues/microservices without a proven need.
- Request flow: **Route → `requireAdmin` → Zod validation → service → repository/storage → response**.
  Route handlers stay thin and are wrapped with `route()` (`src/lib/http/route.ts`) for CSRF origin checks
  and consistent JSON errors (`{ error: { code, message, details? } }`).
- Database: MongoDB via the official driver (`src/db`). Indexes are versioned migrations in
  `src/db/migrations` (append-only; never edit an applied migration). Run `pnpm db:migrate`.
- Better Auth (MongoDB adapter) with sign-up disabled; the admin is created only by `pnpm admin:seed`.

## Folder conventions

- `src/app` routes only (pages, layouts, route handlers). No business logic here.
- `src/features/<feature>/{components,hooks,lib,services,repositories,schemas,types,store}` — create only
  the folders a feature needs.
- `src/lib` cross-cutting infrastructure (auth, storage, security, http, logger, errors, utils).
- `src/components/ui` = generated shadcn/ui primitives (exempt from the line limit; keep edits minimal).
- Tests: `tests/unit`, `tests/integration`, `tests/e2e`.

## Hard limits

- **Max 100 lines per handwritten source file** (`pnpm check:lines`, part of `pnpm lint`). Split by
  responsibility; never compress code to fit.
- TypeScript strict. No `any`, no `@ts-ignore`, avoid type assertions (only at validated boundaries).

## Data access

- UI never touches the database. Repositories own queries; services own rules.
- Every user-visible photo query MUST use `activePhotoFilter()` (status ACTIVE **and** `expiresAt > now`).
  Expiry is enforced at read time — never rely on the cleanup job for access control.
- Use cursor (keyset) pagination; avoid N+1 (aggregate album stats in one query).

## Roles & permissions

- Roles: `SUPER_ADMIN` (full access, user management via Better Auth admin plugin) and `USER` (upload/view/
  download everything, delete only own photos, manage own albums). Never add public sign-up.
- All permission decisions go through `src/features/auth/permissions.ts`. Services enforce them; UI
  uses the same helpers only to hide actions. Use `requireUser` / `requireSuperAdmin` (and the `*Page`
  variants) in every route and page.

## Authentication & authorization

- Every protected page calls `requireAdminPage()`; every API/media endpoint calls `requireAdmin(request)`
  independently. Proxy/middleware is never the security boundary.
- Never store session tokens in localStorage. Logout must clear React Query cache and the upload queue.

## Storage & original-photo preservation (critical)

- All storage access goes through `src/lib/storage` (`StorageProvider`). Cloudinary uses `type: authenticated`.
- Originals are streamed byte-for-byte: no resizing, recompression, canvas, client compression, incoming
  transformations or metadata stripping. SHA-256 is recorded on upload.
- Previews (`/api/photos/:id/preview?w=`) may use transformations; **never** use a preview for downloads.
- Server-generated Cloudinary URLs never reach the client; `fetchUpstream` only allows Cloudinary hosts.
- The `local` driver is for development/tests only and is rejected in production.

## Security requirements

Validate all input with Zod; check file signatures (not extensions/MIME); sanitize filenames; same-origin
check on state-changing requests; rate limits; `private, no-store` on protected responses; CSP via
`src/proxy.ts`; secrets only in server code; logs are redacted (`src/lib/logger`). Assume attackers call
the API directly.

## UI guidelines

Mobile-first, shadcn/ui + Tailwind tokens from `globals.css` (indigo primary, neutral surfaces, charcoal dark
mode). 44px touch targets, visible focus, labelled controls, reduced-motion support, no fake data, no
decorative gradients. Every async action has loading, empty, error and success states.

## Testing

- Unit (`pnpm test`) for pure logic; integration (`pnpm test:integration`) against a throwaway MongoDB DB and
  local storage; optional real Cloudinary test via `CLOUDINARY_TEST_*`; e2e (`pnpm test:e2e`) with Playwright.
- Never use production storage in tests.

## Required before completing any feature

`pnpm check` (typecheck + lint + line limit + format + unit tests), `pnpm test:integration`, and `pnpm build`.
Run `pnpm test:e2e` for UI changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<p align="center">
  <img src="docs/assets/banner.png" alt="TripDrop — Capture. Share. Remember." width="100%" />
</p>

<p align="center">
  <a href="https://github.com/anirbandasjoy/tripdrop/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/anirbandasjoy/tripdrop/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-4f46e5.svg" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs" />
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" />
  <img alt="PWA" src="https://img.shields.io/badge/PWA-installable-5a0fc8?logo=pwa" />
  <a href="CONTRIBUTING.md"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-22c55e.svg" /></a>
</p>

<p align="center">
  <b>Private, temporary photo &amp; video sharing for trips and group events.</b><br/>
  Original quality in, original quality out — and everything disappears automatically after 7 days.
</p>

<p align="center">
  <a href="https://tripdrop.joydas.dev"><b>tripdrop.joydas.dev</b></a> (invite-only) ·
  <a href="#-quick-start">Quick start</a> ·
  <a href="docs/DEPLOYMENT.md">Deploy</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

---

## ✨ Why TripDrop

After a trip, everyone's photos are scattered across phones and chat apps that **compress them**.
TripDrop gives your group one private place to drop the originals for a week — then it cleans up after itself.

- 📸 **Original quality, always** — byte-for-byte originals (SHA-256 recorded); previews are separate.
- 🎬 **Photos & videos** — iPhone HEIC, JPEG/PNG/WebP/AVIF/GIF, MP4/MOV/WebM with seekable playback.
- ⏳ **Auto-deletes after 7 days** — enforced on every read, then purged from storage by a cleanup job.
- 📱 **Installable app** — phones and tablets install it to the home screen; desktop uses the website.
- 💾 **Saves straight to your gallery** — Photos (iPhone share sheet) or Gallery (Android download), no ZIPs.
- 🗂️ **Drive-style uploads** — drop files or whole folders anywhere, folders become albums, live upload tray.
- 👥 **Private by design** — invite-only members, super-admin controls, passkeys, 2FA, no public sign-up.
- 🗓️ **Feels like a photos app** — date-grouped gallery, pinch-zoom viewer, pull-down to close, skeletons.

## 📷 Screenshots

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/mobile-gallery.png" alt="Album on a phone" /></td>
    <td width="25%"><img src="docs/screenshots/mobile-viewer.png" alt="Photo viewer" /></td>
    <td width="25%"><img src="docs/screenshots/mobile-upload.png" alt="Upload screen" /></td>
    <td width="25%"><img src="docs/screenshots/mobile-install.png" alt="Install the app on a phone" /></td>
  </tr>
  <tr align="center">
    <td>Albums</td><td>Viewer</td><td>Upload</td><td>Install on phone</td>
  </tr>
</table>

<img src="docs/screenshots/desktop-gallery.png" alt="Desktop album view" />
<img src="docs/screenshots/desktop-dashboard.png" alt="Desktop dashboard" />

## 🧱 Tech stack

| Layer   | Choice                                                                                    |
| ------- | ----------------------------------------------------------------------------------------- |
| App     | Next.js 16 (App Router, Server Components, Route Handlers), React 19, TypeScript strict   |
| UI      | Tailwind CSS 4, shadcn/ui (drawers on phones, sheets on desktop), Lucide, Sonner          |
| Data    | MongoDB (official driver, versioned index migrations) · TanStack Query on the client      |
| Auth    | Better Auth — email/password, passkeys, TOTP 2FA, admin roles, password reset (Resend)    |
| Media   | Cloudinary (authenticated delivery) with signed direct browser uploads; local disk in dev |
| Quality | Vitest (unit + integration), Playwright (e2e on desktop, iPhone and Android profiles)     |
| Ops     | Vercel or Docker/Dokploy, GitHub Actions (CI, GHCR images, 5-minute cleanup)              |

## 🔐 Roles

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

## 🚀 Quick start

Requirements: Node 24+, pnpm 10, MongoDB 7 running as a replica set.

```bash
git clone https://github.com/anirbandasjoy/tripdrop.git && cd tripdrop
pnpm install
cp .env.example .env    # set BETTER_AUTH_SECRET, CRON_SECRET and SUPER_ADMIN_* (storage defaults to local disk)
pnpm db:migrate
pnpm admin:seed         # creates the first super admin from SUPER_ADMIN_* (idempotent)
pnpm dev                # http://localhost:3000
```

In development, originals are stored under `.storage/` — no Cloudinary account needed.
Production uses Cloudinary automatically; see **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for Vercel,
Docker/Dokploy, custom domains, Atlas and email setup.

## 🛠️ Scripts

| Command                                                        | Purpose                                                            |
| -------------------------------------------------------------- | ------------------------------------------------------------------ |
| `pnpm dev` / `build` / `start`                                 | Develop, build, run                                                |
| `pnpm check`                                                   | Typecheck + lint + 100-line file rule + format check + unit tests  |
| `pnpm test:integration`                                        | Integration tests against a throwaway MongoDB database             |
| `pnpm test:e2e`                                                | Playwright end-to-end tests (desktop, iPhone and Android profiles) |
| `pnpm db:migrate` · `pnpm admin:seed` · `pnpm cleanup:expired` | Operations                                                         |

## 🛡️ Security

Server-side authorization on every page and API route · invite-only accounts · passkeys and TOTP 2FA ·
rate-limited sign-in and password reset · same-origin CSRF checks · nonce-based CSP · magic-byte upload
validation and signed single-asset Cloudinary uploads · private, non-cacheable media responses ·
expiry enforced at read time · logout wipes device data (`Clear-Site-Data`) · redacted logs.
Found a vulnerability? Please read **[SECURITY.md](SECURITY.md)**.

## 🗺️ Project structure

```
src/
  app/            routes only (pages, layouts, API route handlers)
  features/       auth · photos · albums · uploads · downloads · retention · users · settings …
  lib/            auth, storage (Cloudinary / local), security, http, email, logger
  components/     layout shell, shared UI, skeletons, PWA install screen, shadcn/ui primitives
tests/            unit · integration · e2e
```

Conventions for contributors (and AI agents) live in **[AGENTS.md](AGENTS.md)**.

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

## 🤝 Contributing

Issues and pull requests are welcome — start with **[CONTRIBUTING.md](CONTRIBUTING.md)** and please follow the
**[Code of Conduct](CODE_OF_CONDUCT.md)**.

## 📄 License

[MIT](LICENSE) © 2026 Joy Das

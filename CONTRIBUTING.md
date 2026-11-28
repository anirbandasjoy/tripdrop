# Contributing to TripDrop

Thanks for your interest in improving TripDrop! Bug reports, ideas and pull requests are all welcome.

## Getting started

```bash
pnpm install
cp .env.example .env            # local dev uses disk storage — no Cloudinary account needed
mongod --dbpath ./.mongo --replSet rs0 --fork --logpath ./.mongo/log && mongosh --eval 'rs.initiate()'
pnpm db:migrate && pnpm admin:seed
pnpm dev
```

## Before you open a pull request

- Read [`AGENTS.md`](AGENTS.md) — it describes the architecture and the rules every change follows
  (feature folders, thin routes, permissions in one place, **max 100 lines per source file**).
- Run the checks:
  ```bash
  pnpm check              # typecheck + lint + 100-line rule + format + unit tests
  pnpm test:integration   # needs a local MongoDB
  pnpm build
  pnpm test:e2e           # for UI changes (needs pnpm dev running)
  ```
- Add or update tests for behaviour you change.
- Keep pull requests focused; describe the _why_ and include screenshots for UI changes (phone + desktop).

## Original-photo guarantee

Never transform, recompress or strip metadata from originals. Previews may be resized; downloads may not.
Changes that touch upload or download paths must keep the byte-for-byte tests green.

## Reporting security issues

Please don't open public issues for vulnerabilities — see [SECURITY.md](SECURITY.md).

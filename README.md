# Wai Kit Tang — Portfolio

Personal portfolio for Wai Kit Tang, a frontend developer with full-stack
experience across web, mobile, APIs, and production systems.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- MongoDB / GridFS
- `next-themes`
- pnpm

Node.js 22.13+ is required by the pinned pnpm toolchain.

## Development

```bash
nvm use        # switch to Node 22 from .nvmrc
pnpm install
pnpm dev
```

Admin and database setup:

```bash
cp .env.example .env.local
pnpm admin:hash
```

Then configure the printed password hash, `ADMIN_USERNAME`,
`AUTH_JWT_SECRET`, and `MONGODB_URI` in `.env.local`. The protected management
system is available at `/admin`.

Quality checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

## Structure

```text
app/                  Public/admin routes and REST endpoints
components/           Portfolio, analytics, admin, and shared UI
data/                 Verified bootstrap content
docs/                 Specifications, decisions, and implementation notes
lib/                  Auth, analytics, CMS, media, database, and settings
tests/                Security and data-validation tests
```

## Content policy

Public claims are maintained in `data/` and must be safe to publish.
Confidential client or employer details belong outside this repository.

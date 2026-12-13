# Phase 2.1 — Admin Authentication

## Added functionality

- `/admin/login` sign-in screen and design-system-aligned protected workspace.
- Username/password validation using `ADMIN_USERNAME` and an `scrypt` password
  hash from environment variables.
- HS256 JWT access and refresh tokens stored only in HTTP-only cookies.
- 15-minute access tokens; 8-hour session refresh tokens, or 30 days when
  “Keep me signed in” is selected.
- Automatic refresh-token rotation before protected requests; invalid and
  expired sessions redirect to `/admin/login`.
- Logout removes both session cookies.
- Server-side authorization in the protected admin layout, with `proxy.ts` as
  a fast first guard.
- Per-process login throttling: five failed attempts per username window,
  without retaining IP addresses.

## Configuration

1. Copy `.env.example` to `.env.local`.
2. Run `pnpm admin:hash`, enter a password of at least 12 characters, and copy
   the printed value into `ADMIN_PASSWORD_HASH`.
3. Set `ADMIN_USERNAME` and a unique `AUTH_JWT_SECRET` (at least 32 characters).

Environment files remain ignored by Git. Do not use real credentials in source
code or commit them.

## Directory structure

```text
app/(admin)/admin/
  login/page.tsx
  (protected)/layout.tsx
  (protected)/page.tsx
app/api/auth/{login,refresh,logout}/route.ts
components/admin/
lib/auth/
proxy.ts
scripts/create-admin-password-hash.mjs
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Verifies credentials and issues cookie-based JWTs. |
| POST | `/api/auth/refresh` | Validates and rotates a refresh token. |
| POST | `/api/auth/logout` | Removes access and refresh cookies. |

## Database schema

No database schema was added in this phase. The project has no existing
database, so the single admin identity is environment-configured. Persistent
session revocation, multi-user administration, and distributed rate limiting
must be introduced with the Phase 2.2 persistence decision.

## Verification

- `pnpm lint`
- `pnpm build`

Both pass on 2026-07-12.

## Design decisions

- The management interface reuses the public site’s obsidian background,
  porcelain text, lime signal colour, translucency, rounded geometry, and
  restrained motion rather than introducing a generic admin theme.
- Route handlers and `proxy.ts` follow Next.js 16 conventions; no separate
  Express application was added.
- JWT signing uses the platform Web Crypto API, keeping the token implementation
  runtime-portable and avoiding an additional cryptography dependency.

## Next phase

Phase 2.2: analytics collection, session aggregation, source attribution, and
privacy-safe event persistence. Select the database, hosting, and media
storage before implementation.

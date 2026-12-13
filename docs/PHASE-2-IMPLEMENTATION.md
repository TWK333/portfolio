# Phase 2 — CMS & Analytics implementation

## Architecture

- Next.js 16 App Router Route Handlers provide the REST API; no duplicate
  Express server is required.
- MongoDB stores content, settings, anonymous analytics, revocable admin
  sessions, and GridFS media.
- Public portfolio pages are dynamically rendered so CMS and settings changes
  are visible without a rebuild.
- When MongoDB is not configured, the public portfolio renders the verified
  source content and admin read views show safe empty/fallback states. Mutations
  require MongoDB.

## Phase 2.2 — Analytics backend

### Added

- Anonymous visitor and per-tab session IDs without fingerprinting.
- Batched event collection with `sendBeacon` fallback.
- Events: `page_view`, `section_view`, `section_leave`, `button_click`,
  `download_resume`, `contact_click`, `external_link_click`, `scroll_depth`,
  and `page_complete`.
- UTM/referrer attribution for LinkedIn, GitHub, Google, Direct, Facebook,
  Instagram, X/Twitter, referral, and custom/unknown sources.
- Coarse browser/device labels and optional Vercel country header. IP addresses,
  complete referrer URLs, form values, names, emails, and fingerprints are not
  stored.
- Server rejects unknown payload fields and timestamps outside 24 hours.

### API and schema

- `POST /api/analytics/events`
- `analytics_events`: event type, anonymous IDs, timestamp, path, section,
  target label, duration, scroll depth, completion, receive time.
- `analytics_sessions`: anonymous IDs, start/end, duration, page/event counts,
  bounce, source/referrer hostname, browser, device, optional country, section
  aggregates.

## Phase 2.3 — Analytics dashboard

### Added

- KPI cards for total/today/week/month, average session time, and bounce rate.
- CSS heatmap, source/section/session metric panels, and dwell-time summaries.
- Today, yesterday, 7-day, and 30-day filters.
- Recent anonymous visitors table.
- Loading, empty, database-not-configured, and error states.

### API

- `GET /api/admin/analytics?range=today|yesterday|7d|30d`

## Phase 2.4 — Portfolio CMS

### Added

- Dynamic Hero, About, Experience, Projects, Skills, Education,
  Certifications, and Contact content.
- Protected create/read/update/delete endpoints for list content.
- Protected replacement updates for singleton content.
- Ordering controls and schema-specific input validation.
- Automatic first-run migration of verified static content into MongoDB.
- Public portfolio reads the latest database content on every request.

### API and schema

- `GET /api/admin/content`
- `GET|PUT|POST /api/admin/content/:key`
- `PATCH|DELETE /api/admin/content/:key/:id`
- `content`: unique key, structured data, created/updated timestamps.

## Phase 2.5 — Media manager

### Added

- Protected image, avatar, and resume PDF uploads.
- JPEG, PNG, WebP, AVIF, and PDF allow-list with file-size and magic-byte
  validation.
- GridFS storage, media library, URL copy, public streaming, and deletion.
- CMS fields accept copied media URLs for avatar/project images; Settings uses
  the same URL for the resume.

### API and schema

- `GET|POST /api/admin/media`
- `DELETE /api/admin/media/:id`
- `GET /api/media/:id`
- GridFS `media.files` and `media.chunks`, with asset kind and content type in
  metadata.

## Phase 2.6 — System settings

### Added

- SEO title, description, keywords, custom meta tags.
- GitHub, LinkedIn, X/Twitter, and Instagram links.
- Resume URL and optional six-digit theme accent.
- Runtime integration with Next.js metadata and public content.

### API and schema

- `GET|PUT /api/admin/settings`
- `settings`: unique `site` key, structured data, created/updated timestamps.

## Authentication schema additions

- `auth_sessions`: session ID, current refresh-token ID, username, expiry, and
  timestamps.
- TTL expiry and refresh-token rotation make previously rotated tokens
  unusable. Logout revokes the persisted refresh session when MongoDB is
  configured.

## Main files

```text
app/(admin)/admin/(protected)/
app/api/admin/
app/api/analytics/
app/api/media/
components/admin/
components/analytics/
lib/analytics/
lib/cms/
lib/db/
lib/media/
lib/settings/
tests/
```

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set `MONGODB_URI` and optionally `MONGODB_DB`.
3. Run `pnpm admin:hash` and set the generated `ADMIN_PASSWORD_HASH`.
4. Set `ADMIN_USERNAME` and a unique `AUTH_JWT_SECRET` of at least 32
   characters.
5. Run `pnpm test`, `pnpm lint`, and `pnpm build` before deployment.

## Verification performed

- Automated tests for JWT type/tamper protection, analytics privacy payload
  rejection, source/device categorisation, CMS migration validity, unsafe URL
  rejection, settings validation, and media magic bytes.
- A temporary in-memory MongoDB integration test proves content seeding and
  CRUD, analytics ingestion/aggregation, settings persistence, refresh-session
  revocation, and GridFS upload/download against a real MongoDB process.
- ESLint, TypeScript, and production build.
- Browser verification of login, protected redirect, logout, analytics empty
  state, CMS tabs/editor, media form, settings form, public dynamic sections,
  desktop design, and mobile layout.

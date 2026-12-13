# Phase 2 — Portfolio CMS & Analytics

## Objective

Turn the existing static portfolio into a privacy-conscious, data-driven
portfolio with an admin area. The admin interface must feel like a native
extension of the public site: the same design tokens, typography, dark theme,
glass surfaces, motion principles, and component language.

## Constraints

- Extend the existing Next.js, React, TypeScript, and Tailwind project; do not
  create a separate app or introduce a second visual system.
- Preserve the public portfolio's accessibility, responsive behavior, and
  verified-content policy.
- Use REST-style endpoints and JWT-based admin authentication.
- Use lightweight CSS and semantic metric panels for dashboard visualisations.
- Collect only aggregate or pseudonymous operational analytics. Do not collect
  names, email addresses, form contents, precise location, IP addresses, or
  device fingerprints.
- Each phase must be implemented, verified, documented, and then paused for
  explicit approval before the next phase begins.
- Before any Next.js code is written, consult the relevant versioned guide in
  `node_modules/next/dist/docs/`, per `AGENTS.md`.

## Delivery protocol

At the end of every phase, report:

1. New functionality
2. New directory structure
3. API endpoints
4. Database schema changes
5. Files changed
6. Key design decisions
7. Proposed next phase

Do not start the following phase until the user confirms.

## Phase 2.1 — Admin foundation

Build `/admin` authentication and the protected admin shell only.

### Scope

- Login page: username, password, optional “remember me”, validation and
  accessible error states.
- Server-side credential validation.
- Short-lived JWT access token and refresh-token flow.
- Token expiry handling, refresh, logout, and protected-route guard for
  `/admin/*`.
- Unauthenticated requests to protected admin routes redirect to login.
- Admin layout and navigation shell, styled with the existing design system.
- A minimal protected dashboard placeholder; no analytics charts or CMS forms
  yet.

### Security baseline

- Keep secrets and credentials in environment variables; never commit them.
- Store refresh tokens in secure, HTTP-only cookies. Avoid persistent access
  tokens in browser-readable storage.
- Use password hashing and constant-time credential verification.
- Use same-site cookie protections, expiry, token rotation/invalidation, and
  clear cookies on logout.
- Apply a small, documented rate limit to login attempts where supported by the
  chosen persistence/runtime.

### Acceptance criteria

- `/admin` presents the login page when no valid session exists.
- Valid login reaches the protected admin shell.
- Refreshing a valid session preserves access; expired or invalid sessions
  return safely to login.
- Logout revokes the local session and blocks protected routes.
- The admin shell visibly belongs to the public portfolio design system.

## Phase 2.2 — Analytics backend

Create the collection and aggregation layer; do not build dashboard charts.

### Events

- `page_view`
- `section_view`, `section_leave`
- `button_click`
- `download_resume`
- `contact_click`
- `external_link_click`

### Measurements

- Total, unique, and returning visitors using a privacy-preserving anonymous
  visitor identifier.
- Visit time, session duration, bounce status, average stay time, sections
  viewed and time spent per section, scroll depth, and page completion.
- Traffic source detection from UTM parameters, referrer, and direct visits.
  Recognise LinkedIn, GitHub, Google, Facebook, Instagram, X/Twitter,
  referrals, direct, and unknown.
- Limited non-identifying context for the recent-visitors view: coarse browser,
  device type, referrer source, and country only when it can be obtained
  without retaining IP addresses.

### Acceptance criteria

- Public-page events are batched/reliably sent without harming page usage.
- Server validates event payloads and rejects unexpected fields.
- Sessions and aggregations produce correct values for the dashboard queries.

## Phase 2.3 — Analytics dashboard

Implement the protected admin overview with lightweight metric panels and CSS visualisations.

### Views

- KPI cards: total, today, weekly and monthly visitors; average session time;
  bounce rate.
- Visitor trend line chart by day.
- Traffic-source pie chart.
- Section heatmap/bar chart: hero, about, experience, projects, skills, and
  contact; show view count and average stay time.
- Visitor timeline filters: today, yesterday, last 7 days, last 30 days.
- Recent visitors table: visit time, referrer/source, browser, device, country
  when available, and session duration.

### Acceptance criteria

- Each view has loading, empty, and error states.
- Charts are responsive, accessible where practical, and match the portfolio
  visual system.

## Phase 2.4 — Portfolio CMS

Replace hardcoded public content with dynamic data and build protected CRUD
interfaces.

### Managed content

- Hero: name, title, subtitle, CTA.
- About.
- Experience, with ordering (drag-and-drop is optional).
- Projects: title, description, tech stack, GitHub URL, live URL, images,
  featured flag, and ordering.
- Skills: Frontend, Backend, DevOps, AI, Tools.
- Education.
- Certifications.
- Contact.

### Acceptance criteria

- Public portfolio reads published data without source-code edits or a rebuild.
- Forms validate data and URLs, support create/read/update/delete safely, and
  expose useful error states.
- Existing verified public content is migrated accurately before the static
  source is retired.

## Phase 2.5 — Media manager

Build protected upload and asset-management flows for images, avatar assets,
and the resume PDF.

### Acceptance criteria

- Restrict MIME types, file sizes, and upload authorization.
- Persist asset metadata, serve media safely, and allow CMS records to select
  uploaded assets.
- Replacing an asset updates public content without code changes.

## Phase 2.6 — System settings

Build protected settings for SEO, social links, resume URL, and meta tags.
Theme configuration is optional and must not weaken the established design
system.

### Acceptance criteria

- Changes validate and affect public metadata/content at runtime.
- Only an authenticated admin can read or modify settings.

## Architecture decision checkpoint

The current repository is a Next.js-only application and does not currently
include Express or a database. Phase 2.1 should use the existing application
runtime. Before Phase 2.2, explicitly select and document the persistence,
deployment, and media-storage choices (for example MongoDB plus an object
storage provider). Do not add an Express server merely to duplicate Next.js
server capabilities unless the selected hosting model requires it.

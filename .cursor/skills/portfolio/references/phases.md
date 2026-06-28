# Phase Deliverables

## Phase 0 — Charter（当前）

**Done when:**
- [x] `CONTEXT.md`, `docs/PORTFOLIO-BRIEF.md`
- [x] `.cursor/rules/portfolio-project.mdc`, `portfolio-design.mdc`
- [x] `.cursor/skills/portfolio/`
- [x] ADR `0001-tech-stack-and-phases.md`
- [ ] Owner fills brief §9 (direction, references, colors)

**Output:** No app code.

---

## Phase 1 — Public shell + design

**Goal:** Visitor-facing skeleton with chosen visual direction.

**Sub-steps (1a→1e, Owner confirms each):**

| Step | Deliverable |
|------|-------------|
| 1a | deps, `globals.css` @theme + CSS vars, directory skeleton |
| 1b | route shells, root layout, metadata |
| 1c | Header, Footer, Shell (asymmetrical grid) |
| 1d | `/`, `/about`, `/work`, `/work/[slug]` + seed |
| 1e | View Transitions, accent on interaction, reduced-motion |

**Deliverables:**
- Design tokens in `app/globals.css` (`@theme`) or `lib/design/tokens.ts`
- Routes: `/`, `/about`, `/work`, `/work/[slug]` with seed content
- Shared layout: header nav, footer, metadata
- Prototype route or finalized variant from `prototype` skill
- Responsive + a11y baseline

**Not in scope:** Supabase, auth, forms, analytics.

**Exit criteria:** Owner approves one UI direction; pages render with seed data; mobile OK.

---

## Phase 2 — Supabase + ISR

**Goal:** Content from database, Public stays fast.

**Deliverables:**
- Supabase project + tables per content-model.md
- RLS: public read on `published`; owner write all
- `lib/supabase/server.ts`, generated types
- Seed script or SQL migration
- Replace hardcoded content with DB queries
- ISR `revalidate: 3600` or on-demand revalidate stub
- Routes: `/experience`, `/contact`, `/resume` (if in brief)

**Exit criteria:** Edit seed in DB → appears on site after revalidate.

---

## Phase 3 — Admin

**Goal:** Owner CRUD without touching code.

**Deliverables:**
- Supabase Auth (magic link or GitHub OAuth)
- `app/admin/layout.tsx` auth guard
- CRUD: projects, experiences, settings
- Image upload → Supabase Storage
- Draft / publish toggle
- `revalidatePath` on save

**Exit criteria:** Login → create project → visible on `/work` when published.

---

## Phase 4 — Custom Analytics + ship

**Goal:** Production-ready + prove data tracking capability.

**Sub-steps:**

| Step | Deliverable |
|------|-------------|
| 4a | `analytics_events` schema, POST ingest API, `lib/analytics/track.ts` |
| 4b | `useDwellTime`, `useScrollDepth`, outbound link tracking |
| 4c | `/admin/analytics` ECharts: dwell by project, scroll depth, link clicks |
| 4d | Vercel Analytics, OG images, production deploy |

**Deliverables:**
- Dynamic OG image (`/work/[slug]`)
- Vercel + Supabase production
- Brief §8 checklist

**Exit criteria:** Owner can see which project has highest avg dwell in Admin; scroll depth and GitHub clicks visible.

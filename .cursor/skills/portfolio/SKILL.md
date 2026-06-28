---
name: portfolio
description: Build and maintain this personal portfolio (Next.js + Supabase + Vercel). Use when scaffolding pages, connecting Supabase, implementing Admin CRUD, adding case studies, analytics, or any work on the Public/Admin surfaces defined in docs/PORTFOLIO-BRIEF.md. Triggers on "portfolio", "case study", "admin", "work page", Phase transitions, or content entity changes.
---

# Portfolio

## First read

1. `docs/PORTFOLIO-BRIEF.md` — charter, phases, routes, non-goals
2. `CONTEXT.md` — domain terms
3. `docs/adr/` — irreversible decisions

Do not guess Phase. Check brief §6; if unclear, ask Owner.

## Workflow by intent

| Intent | Steps |
|--------|-------|
| **New Public page** | Confirm Phase ≥ 1 → read [phases.md](references/phases.md) → match existing layout in `app/` → apply design rules |
| **UI direction unset** | Invoke `prototype` skill (3 variants) → Owner picks → update brief §5 |
| **Design tokens / styling** | `ui-ux-pro-max` `--design-system` → map to `globals.css` `@theme` |
| **Directory / new file** | [directory.md](references/directory.md) |
| **Supabase / content** | Phase ≥ 2 → [content-model.md](references/content-model.md) → RLS → ISR |
| **Admin CRUD** | Phase ≥ 3 → Auth guard on `/admin` layout → Server Actions → `revalidatePath` |
| **Analytics / OG** | Phase ≥ 4 → [analytics.md](references/analytics.md) → [stack.md](references/stack.md) |

## Phase transitions

Owner must explicitly say e.g. "进入 Phase 2". On transition:

1. Update `docs/PORTFOLIO-BRIEF.md` §6 progress marker
2. Add ADR if the transition changes scope or stack
3. Do not backlog features from future phases into current work

## File conventions

```
app/
  (public routes)
  admin/          # Phase 3+, auth-wrapped layout
  work/[slug]/
components/       # shared UI, no page-specific logic
lib/
  supabase/       # client, server, types (Phase 2+)
  design/         # tokens, typography (Phase 1+)
content/          # Phase 1 seed only; migrate to DB in Phase 2
```

## Content rules

- Phase 1: seed in `content/` or inline — **temporary**
- Phase 2+: all editable copy from Supabase content entities
- Case studies: slug unique, `status` draft | published; Public hides drafts

## Quality gate (every PR-sized chunk)

- [ ] Within current Phase scope
- [ ] Matches CONTEXT terminology
- [ ] Lighthouse targets in brief §5 (when Public pages exist)
- [ ] No non-goals from brief §2
- [ ] Surgical diff per architect-mindset

## References

- [phases.md](references/phases.md) — deliverables per phase
- [content-model.md](references/content-model.md) — tables, RLS sketch, ISR
- [directory.md](references/directory.md) — folder layout, boundaries
- [analytics.md](references/analytics.md) — events, ingest, Admin charts
- [stack.md](references/stack.md) — env vars, analytics, OG, deploy

## Phase 1 sub-steps

Execute **1a → 1e** in order; wait for Owner after each. See brief §6.

**1a approved dependencies:**

```
@radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-navigation-menu
@radix-ui/react-separator @radix-ui/react-visually-hidden
clsx tailwind-merge class-variance-authority
next-themes
```

`@vercel/analytics` / `@vercel/speed-insights` — add in Phase 4 or stub in 1a.

**1a styling:** Tailwind 4 tokens in `app/globals.css` `@theme inline` — **not** `tailwind.config.ts`.

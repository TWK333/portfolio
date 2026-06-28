# Stack Reference

## Versions (repo)

- next@16, react@19, tailwind@4, pnpm

## Styling (Tailwind 4)

- **No `tailwind.config.ts`** — use `app/globals.css`:
  - `:root` / `.dark` CSS variables for colors
  - `@theme inline { --color-*: var(...) }` bridges vars to Tailwind utilities
- `postcss.config.mjs` keeps `@tailwindcss/postcss` only

## Environment variables

```bash
# .env.local (never commit)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=     # server only, admin scripts
```

Phase 2+ only. Phase 1 uses no env.

## Supabase clients

```
lib/supabase/
  client.ts    # browser (Admin client components)
  server.ts    # RSC + Server Actions
  middleware.ts # optional session refresh
```

Use `@supabase/ssr` patterns for Next.js App Router.

## Vercel deploy

1. Connect GitHub repo
2. Set env vars (Production + Preview)
3. Supabase: allow Vercel preview URLs if using Auth redirects

## Analytics (Phase 4)

Two layers — see [analytics.md](references/analytics.md).

| Layer | Package |
|-------|---------|
| Web Vitals | `@vercel/analytics`, `@vercel/speed-insights` |
| Admin charts | `echarts`, `echarts-for-react` |
| Ingest | `app/api/analytics/route.ts` → Supabase |

**ECharts** — Owner 确认。Phase 4c 安装；`next/dynamic` + `echarts/core` 按需 register，仅 `/admin/analytics` 加载。

Event catalog: `page_view`, `project_enter`/`project_exit`, `scroll_depth`, `external_link_click`, `resume_download`, `cta_click`.

## OG images

`app/work/[slug]/opengraph-image.tsx` — read project title + cover; fallback to site default.

## Skills to invoke

| Task | Skill |
|------|-------|
| Schema / Auth / RLS | `supabase` (global) |
| RSC performance | `vercel-react-best-practices` (global) |
| UI tokens | `ui-ux-pro-max` |
| App Router patterns | `nextjs-app-router-patterns` (optional) |

## Read before coding Next.js APIs

This repo uses Next.js 16 with breaking changes. Check `node_modules/next/dist/docs/` when unsure.

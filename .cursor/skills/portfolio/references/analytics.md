# Custom Analytics System

Phase 4 deliverable. Self-hosted event pipeline → Supabase → Admin charts.

## Two-layer analytics

| Layer | Tool | Purpose |
|-------|------|---------|
| **Infrastructure** | `@vercel/analytics` + `@vercel/speed-insights` | Web Vitals, page views baseline |
| **Product / Interview intel** | Custom tracker → Supabase | Dwell time, scroll depth, link clicks |

Business questions answered in Admin:
- Which **project** gets longest dwell time?
- Which **GitHub / demo links** get clicked?
- How far do visitors **scroll** on case studies?
- Resume download vs project deep-read ratio

## Event catalog (fixed names)

| Event | When | Payload |
|-------|------|---------|
| `page_view` | Route change | `{ path, referrer }` |
| `project_enter` | Enter `/work/[slug]` | `{ slug }` |
| `project_exit` | Leave project page / tab hidden | `{ slug, dwell_ms }` |
| `scroll_depth` | Hit 25/50/75/100% once per page | `{ path, depth_pct }` |
| `external_link_click` | Outbound link (GitHub, demo, LinkedIn) | `{ url, label, context }` |
| `resume_download` | PDF / resume CTA | `{ source_path }` |
| `cta_click` | Primary CTA | `{ id, path }` |

`context` examples: `project:my-app`, `footer`, `hero`.

## Client architecture

```
lib/analytics/
  events.ts       # event name + payload types
  session.ts      # anonymous session_id (sessionStorage)
  track.ts        # track(), flush(), sendBeacon
  batch.ts        # queue + debounce

hooks/
  use-page-view.ts
  use-dwell-time.ts      # project_enter / project_exit
  use-scroll-depth.ts    # IntersectionObserver or scroll %

components/analytics/
  analytics-provider.tsx # Client boundary wrapper in root layout (Phase 4)

app/api/analytics/route.ts   # POST ingest (validate + insert)
```

**Rules:**
- Tracker is `'use client'` only; pages stay RSC
- `navigator.sendBeacon` on `visibilitychange` / `pagehide` for dwell_ms
- Batch POST every 5s or max 10 events — reduce requests
- Fail silently on Public; never block UI

## Server ingest

```ts
// POST /api/analytics
// Body: { events: AnalyticsEvent[] }
// - validate event_name against catalog
// - strip/limit payload size
// - attach server timestamp, optional geo from Vercel headers (country only)
// - insert into analytics_events
// - rate limit by session_id (optional Upstash or in-memory)
```

No raw IP stored. Optional: `country` from `x-vercel-ip-country`.

## Database

See [content-model.md](content-model.md) § analytics_events.

Admin reads via Server Components + aggregated SQL or Supabase RPC:

```sql
-- Example: avg dwell by project (last 30 days)
select payload->>'slug' as slug,
       avg((payload->>'dwell_ms')::int) as avg_dwell_ms
from analytics_events
where event_name = 'project_exit'
  and created_at > now() - interval '30 days'
group by 1
order by 2 desc;
```

## Admin UI (`/admin/analytics`)

Phase 4, auth required. **ECharts** via `echarts-for-react` + `echarts/core` tree-shaking.

| Widget | Chart type | Data |
|--------|------------|------|
| Project interest | Bar | avg dwell_ms by slug |
| Scroll engagement | Bar / line | scroll_depth distribution by path |
| Outbound clicks | Table + bar | external_link_click by label |
| Funnel snapshot | Stat cards + funnel (optional) | page_view → project_enter → resume_download |

### ECharts implementation notes

```ts
// components/analytics/chart.tsx — Client only
import dynamic from 'next/dynamic'
const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false })

// lib/analytics/echarts.ts — register once
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])
```

- Theme: read CSS variables → ECharts `option` color palette; support `.dark`
- One `ChartCard` wrapper: title + loading + empty state
- Funnel / heatmap: same stack, no library swap

## Privacy & compliance

- Anonymous `session_id` (uuid, sessionStorage)
- No cookies required for core tracking (sessionStorage sufficient)
- No email/name/IP in payloads
- Document in `/privacy` (Phase 4 optional page) if deploying EU traffic
- Admin never exposes raw session_id in UI (aggregate only)

## Interview talking points

- Chose **event schema first**, then implementation
- **sendBeacon** for reliable unload metrics
- **RLS** blocks public read on analytics tables
- **Aggregation in SQL** vs pre-compute — start raw events, optimize later
- Vercel Analytics vs custom: separation of infra vs product metrics

## Phase 4 sub-steps

| Step | Deliverable |
|------|-------------|
| 4a | Schema + ingest API + client track() |
| 4b | Hooks: dwell, scroll, outbound clicks |
| 4c | Admin analytics page + ECharts |
| 4d | Vercel Analytics + OG + production polish |

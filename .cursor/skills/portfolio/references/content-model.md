# Content Model

## Tables

### profiles (singleton row)

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| display_name | text | |
| headline | text | One-liner under name |
| bio | text | Markdown or JSON blocks |
| avatar_url | text | Storage path |
| resume_url | text | PDF in Storage |
| social_links | jsonb | `{ github, linkedin, email, ... }` |
| updated_at | timestamptz | |

### projects

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| slug | text UNIQUE | URL segment |
| title | text | |
| summary | text | Card teaser |
| content | jsonb | Case study blocks |
| tags | text[] | |
| cover_image | text | |
| featured | boolean | Home highlight |
| sort_order | int | |
| status | text | `draft` \| `published` |
| published_at | timestamptz | nullable |

### experiences

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| company | text | |
| role | text | |
| start_date | date | |
| end_date | date | null = present |
| highlights | text[] | Bullet achievements |
| sort_order | int | |

### skills

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| name | text | |
| category | text | e.g. frontend, tooling |
| proficiency | text | optional: familiar, proficient, expert |
| years | numeric | optional |

### site_settings

| Column | Type | Notes |
|--------|------|-------|
| key | text PK | |
| value | jsonb | |

Keys: `seo_default`, `analytics_config`, etc.

### analytics_events (Phase 4)

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | default gen_random_uuid() |
| session_id | text | Anonymous uuid, sessionStorage |
| event_name | text | Catalog only — see analytics.md |
| path | text | Current pathname |
| payload | jsonb | Event-specific fields |
| country | text | optional, from Vercel header |
| created_at | timestamptz | default now() |

Index: `(event_name, created_at desc)`, `(session_id, created_at)`.

**RLS:**
```sql
-- No public read/write
create policy "owner read analytics"
  on analytics_events for select
  using (auth.uid() = '<OWNER_UUID>');

-- Insert via service role in API route only (no anon insert)
```

Ingest uses Route Handler with service role or dedicated `analytics_insert` RPC with validation — not direct client Supabase insert.

```sql
-- Public read published projects
create policy "public read published projects"
  on projects for select
  using (status = 'published');

-- Owner full access (replace with auth.uid() match)
create policy "owner all projects"
  on projects for all
  using (auth.uid() = '<OWNER_UUID>');
```

Repeat pattern for experiences, skills, profiles, site_settings.

## ISR pattern

```ts
// fetch with revalidate
const supabase = createClient();
const { data } = await supabase.from('projects').select('*')
  .eq('status', 'published')
  .order('sort_order');

// After admin save:
revalidatePath('/work');
revalidatePath(`/work/${slug}`);
```

## Case study content shape (jsonb)

```json
{
  "sections": [
    { "type": "problem", "body": "..." },
    { "type": "constraints", "items": ["..."] },
    { "type": "approach", "body": "..." },
    { "type": "outcome", "metrics": [{ "label": "LCP", "value": "-40%" }] },
    { "type": "stack", "items": ["Next.js", "Supabase"] }
  ]
}
```

Keep flexible; render by `type` in Phase 2.

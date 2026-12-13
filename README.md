# Wai Kit Tang — Portfolio

I built my portfolio and the CMS behind it. I use the same dashboard to
publish projects, switch designs, and see where visitors spend their time.

## Project highlights

### Three designs, one content library

| Design | How visitors explore the portfolio |
| --- | --- |
| **V3 · Above the Clouds** (default) | Rotate a 3D computer, swipe through a stack of project covers, and use a pixel-art handheld to explore my experience, tools, and awards. |
| **V2 · Spatial Monograph** | Scroll through a horizontal gallery with a WebGL landscape and drag a 3D ID badge on a simulated lanyard. |
| **V1 · Classic Editorial** | Read a vertical timeline, browse a circular project carousel, and switch between light and dark themes. |

All three designs read from the same CMS. I can preview a different design
before publishing it without moving content or redeploying the site.

### Portfolio OS

- **Content editor** — Edit sections through visual forms or JSON, reorder
  projects, and review saved changes at desktop, tablet, and phone widths.
  In V3, selecting a section such as Education also switches the handheld
  to the corresponding entry.
- **Media library** — Upload images and résumé PDFs to MongoDB GridFS.
  Replace a project’s first image to change its V3 cover, or select a new
  résumé from the site settings.
- **Analytics** — Compare traffic sources, returning visitors, section
  views, and average time per section. Admin previews are excluded.
- **Inbox** — Review contact form submissions and mark messages as read
  or unread.

### Motion and performance

The homepage loads the selected design on demand. V3 pauses its 3D scene
and handheld animation when they leave the viewport, respects reduced
motion preferences, and shows a static illustration when WebGL 2 is unavailable.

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

### Portfolio designs

V3 (Above the Clouds) is the default. In `/admin/settings`, choose V3,
V2 (Spatial Monograph) or V1 (Classic Editorial) under **Portfolio design**.
Preview the selection before using **Save preferences**. Each design reads
the same CMS content. A saved choice takes precedence over the default.

With `pnpm dev` and no MongoDB connection configured, settings are saved in
`.portfolio-local/settings.json` on this computer. Production settings,
content editing, media uploads and analytics require MongoDB. Local settings
do not migrate automatically when MongoDB is connected.

### Production

Set the database and admin environment variables from `.env.example` on
the deployment platform. Set `NEXT_PUBLIC_SITE_URL` to the canonical origin
including HTTPS before building, or use Vercel’s production URL. If neither
is available, the production build omits the sitemap link and returns an
empty sitemap. Check `/robots.txt` and `/sitemap.xml` on the deployed site.

The standalone `public/sky.html` is a design snapshot. The live homepage
uses the CMS and the components in `components/sky/`.

### Quality checks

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

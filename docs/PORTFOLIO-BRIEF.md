# Portfolio brief

## Purpose

Present Wai Kit Tang’s work clearly to two audiences:

- Recruiters scanning background and impact quickly
- Engineers reviewing implementation depth and decision quality

The portfolio targets frontend and full-stack roles with an emphasis on UI
engineering, performance, and maintainable product systems.

## Current scope

The current release is a content-led portfolio with a public surface and a
protected Admin surface:

- `/` — identity, selected projects, career path, technical toolkit,
  recognition, and contact
- `/admin/*` — authenticated content, media, settings, and analytics tools
- The home page prioritizes project breadth and recruiter scan speed
- Public bootstrap content remains in `data/`; sensitive source material stays
  outside the repository

Future routes such as `/projects/[slug]` should only be introduced when their
content and design are ready. Do not keep unfinished routes in the application.

## Engineering constraints

- Next.js 16 App Router and React Server Components by default
- Client Components only for browser interaction
- TypeScript strict mode
- Tailwind CSS 4 with a small CSS-variable token system
- No component library until repeated interaction requirements justify one
- MongoDB provides optional persistence for content, settings, media, sessions,
  and anonymous analytics; the public surface falls back to verified local
  data when it is not configured
- Avoid abstractions that have only one consumer

## Information architecture

The home page order is:

1. Identity hero with portrait space and current positioning
2. Selected projects with compact, cover-led presentation
3. Career path combining experience and education
4. Categorized technical toolkit
5. Academic recognition and selected certifications
6. Contact

Do not add a generic “Approach”, “How I work”, services, testimonials, blog, or
playground section until there is enough verified content to justify it.

## Design direction

The visual language is “human identity × connected product systems”:

- Full-width page with a quiet fixed navigation and no sidebar
- Asymmetric name-led hero with a replaceable portrait frame
- Project previews visually hand off from the hero into the selected-work grid
- Obsidian and porcelain foundations with electric iris, ice, and signal yellow
- Bricolage Grotesque for identity, Instrument Sans for reading, and IBM Plex
  Mono for technical metadata
- Projects use concise descriptions and art-directed cover compositions
- Career entries use an editorial timeline instead of cards
- Skills are categorized and paired with local icon assets or icon components
- Motion is isolated in a client-only controller and respects reduced motion

The direction takes structural cues from the owner-approved reference set
(reviewed 2026-07-05):

- Strong identity-first hero and simple top navigation
- Project imagery appears early and at meaningful scale
- Skills, education, and achievements are explicitly scannable
- Personal character comes from one signature visual device, not excessive
  effects

Avoid:

- Persistent left or right sidebars
- Abstract “Approach” or principle cards
- Generic gradient hero backgrounds
- Repeated symmetrical feature-card walls
- Unverifiable proficiency bars
- Animations without an information or interaction purpose
- Long sticky scenes, particle fields, custom cursors, or 3D in the static phase

## Content and privacy

Public bootstrap content is maintained in `data/` and should only contain
claims that are safe to publish. Keep resumes, source reports, employer
materials, personal addresses, private contacts, and compensation details
outside this repository.

## Quality bar

- Responsive from 320px upward
- Visible keyboard focus and semantic landmarks
- `prefers-reduced-motion` respected
- No horizontal overflow
- ESLint, TypeScript, and production build pass
- Lighthouse Performance, Accessibility, Best Practices, and SEO target: 90+

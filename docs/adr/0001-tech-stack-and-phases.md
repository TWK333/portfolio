# Next.js + Supabase + Vercel，分 Phase 交付

Public portfolio 用 Next.js 16 App Router SSG/ISR 保证 SEO 与性能；内容与 Admin 用 Supabase（Postgres + Auth + RLS + Storage）避免引入独立 CMS。部署在 Vercel 与现有脚手架一致。

分 Phase 交付（0→4）：先定设计再静态 Public，再接 DB，最后 Admin 与 analytics。防止 AI 一次堆全栈导致返工。Non-goals 见 `docs/PORTFOLIO-BRIEF.md` §2。

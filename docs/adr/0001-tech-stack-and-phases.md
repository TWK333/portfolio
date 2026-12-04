# Next.js + MongoDB + Vercel，分 Phase 交付

Public portfolio 使用 Next.js 16 App Router；内容、Admin、匿名 Analytics
和 GridFS media persistence 使用可选的 MongoDB。未配置数据库时，Public
surface 回退到仓库中的已验证 bootstrap data。部署目标保持 Vercel。

分 Phase 交付（0→4）：先定设计再完成 Public，再接入 persistence、Admin
和 analytics。Non-goals 见 `docs/PORTFOLIO-BRIEF.md`。

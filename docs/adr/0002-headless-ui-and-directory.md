# Headless UI（Radix）+ 务实目录结构

Public 面用 Radix 原语（Dialog、NavigationMenu 等）配合 Tailwind 自研样式，不引入 shadcn/MUI/Chakra 等带预设视觉的组件库。目录采用 **Next.js App Router 路由 + 按职能拆分** 的务实结构，而非完整 FSD——portfolio 规模下 full FSD 层级成本高于收益。

性能默认：RSC 优先、Client 组件仅在交互边界使用；CSS 变量驱动深浅色；强调色仅用于 hover/active/关键数据。

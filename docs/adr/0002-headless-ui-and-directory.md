# 无组件库 + 务实目录结构

Public 和 Admin surface 使用原生语义 HTML、React 组件和 Tailwind/CSS
自定义样式，不引入不会被复用的 headless/component library。目录采用
**Next.js App Router 路由 + 按职能拆分** 的务实结构，而非完整 FSD——
portfolio 规模下 full FSD 层级成本高于收益。

性能默认：RSC 优先、Client 组件仅在交互边界使用；CSS 变量驱动深浅色；强调色仅用于 hover/active/关键数据。

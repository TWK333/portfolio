# Directory Structure

Next.js 路由层 + 职能拆分。不采用完整 FSD（无 `entities/`、`features/` 顶层），避免 portfolio 过度分层。

```
app/
  layout.tsx              # 根 layout、字体、theme provider
  globals.css             # Tailwind 4 @theme + CSS variables
  (public routes)/        # page.tsx, loading.tsx, opengraph-image.tsx
  admin/                  # Phase 3+，独立 layout + auth guard
  actions/                # Server Actions（或 server/actions/）

components/
  ui/                     # Radix + Tailwind 原语（Button, Dialog…）
  layout/                 # Header, Footer, Shell, Grid
  features/               # 领域块：ProjectCard, ExperienceTimeline…

lib/
  supabase/               # client.ts, server.ts, middleware.ts
  design/                 # tokens 常量、cn() helper
  utils/                  # 纯函数

hooks/                    # 仅 Client 边界需要的 hooks

types/                    # 全局 TS 类型、Database 生成类型再导出

content/                  # Phase 1 seed；Phase 2 后废弃

public/                   # 静态资源
```

## 边界规则

| 放哪 | 条件 |
|------|------|
| `app/**/page.tsx` | 路由入口；组合 components，少逻辑 |
| `components/ui/` | 无业务语义、可复用原语 |
| `components/features/` | 有领域含义（Project、Experience） |
| `lib/` | 无 React、可单测的纯逻辑 / 客户端工厂 |
| `hooks/` | 必须 `'use client'` 的状态/浏览器 API |
| `app/actions/` | Server Actions，调 Supabase / revalidate |

## 禁止

- 在 `components/ui/` 引 Supabase 或读 env
- 为单页面造 `features/home/`、`features/about/` 深层树
- 没有第二消费者时提取 hooks/utils

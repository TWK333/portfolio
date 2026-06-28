# Portfolio Project Brief

> 本文件是项目唯一章程来源。Rules 与 `portfolio` skill 引用此处，冲突时以本文件为准。

## 1. 定位

| 项 | 说明 |
|---|---|
| **目标受众** | HR 初筛（~30s 扫读）+ 技术面试官（~5min 深读） |
| **核心信息** | 我是谁 · 做过什么 · 技术深度 · 如何联系 |
| **差异化** | 保留 portfolio 信息架构；排版 / 色调 / 动效有辨识度；**自建细粒度 Analytics + Admin 可视化** |
| **质量标杆** | 代码规范极致、Core Web Vitals 优先；RSC 优先，Client 仅交互边界 |
| **求职方向** | 前端 / 全栈（UI 工程、性能、Design System）— _待 Owner 确认后可改_ |

## 2. Non-goals（明确不做）

- 多用户 / 多角色 SaaS
- 评论、论坛、完整 Blog 平台
- 微服务 / 独立 BFF
- shadcn / MUI / Chakra 等预设样式组件库（见 §3.1）
- Phase 未到的功能（见 §6）

## 3. 技术栈（锁定）

| 层 | 选型 |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19 + Tailwind CSS 4 |
| Database | Supabase (Postgres + RLS) |
| Auth | Supabase Auth（仅 Admin） |
| Storage | Supabase Storage（图片 / PDF） |
| Deploy | Vercel |
| Package manager | pnpm |

### 3.1 UI 组件策略

| 采用 | 不采用 |
|------|--------|
| **Radix UI** 原语（Headless） | shadcn/ui 整套复制 |
| Tailwind 4 自定义样式 | MUI / Chakra / Ant Design |
| `components/ui/` 自研原语层 | 未改样式的第三方 card/button |

Radix 负责 a11y 与行为；视觉 100% 由 design tokens 控制。详见 ADR `0002-headless-ui-and-directory.md`。

### 3.2 目录结构

Next.js App Router 管路由；共享代码按职能拆分：`components/`、`lib/`、`hooks/`、`app/actions/`、`types/`。完整树见 `.cursor/skills/portfolio/references/directory.md`。

**不采用完整 FSD**（portfolio 规模下过度分层）。

### 3.3 性能默认值

- Server Components 优先；`'use client'` 仅用于 Radix、theme toggle、表单等
- 图片：`next/image`，明确 width/height，优先 WebP/AVIF
- 字体：`next/font`，subset，无 FOUT 闪动
- 动效：不阻塞 LCP；尊重 `prefers-reduced-motion`
- 目标：Lighthouse Performance / A11y / SEO ≥ 90

### 3.4 Analytics 策略（Phase 4）

双层架构，详见 ADR `0003-custom-analytics.md` 与 `references/analytics.md`：

| 层 | 工具 | 职责 |
|---|---|---|
| 基础设施 | Vercel Analytics + Speed Insights | Web Vitals、基础 PV |
| 业务洞察 | 自研打点 → Supabase | 项目停留时长、GitHub 外链点击、滚动深度 |

**Admin 可视化**：`/admin/analytics`，**ECharts**（`echarts` + `echarts-for-react`，按需 import + dynamic，仅 Admin 加载）。

**隐私**：匿名 session、无 PII、无 IP 入库；analytics 表 RLS 仅 Owner 可读。

## 4. 信息架构

### Public routes

| Route | 用途 | Phase |
|---|---|---|
| `/` | Hero、定位、CTA（简历 / 联系） | 1 |
| `/about` | 叙事、技能矩阵 | 1 |
| `/work` | 项目列表 | 1 |
| `/work/[slug]` | Case study 详情 | 1 |
| `/experience` | 职业时间线 | 2 |
| `/contact` | 联系 / 表单 | 2 |
| `/resume` | 在线简历 + PDF 下载 | 2 |

### Admin routes

| Route | 用途 | Phase |
|---|---|---|
| `/admin` | Dashboard（概览 + 快捷入口） | 3 |
| `/admin/projects` | 项目 CRUD | 3 |
| `/admin/experiences` | 经历 CRUD | 3 |
| `/admin/settings` | 站点设置、SEO | 3 |
| `/admin/analytics` | 行为分析 Dashboard（停留时长、滚动深度、外链点击） | 4 |

## 5. 设计方向

### 排版

- **非对称布局（Asymmetrical）**：告别居中卡片流；留白有意图，形成呼吸感
- 信息层级靠字号 / 字重 / 间距，不靠装饰边框

### 色彩

- **CSS Variables** 驱动深浅色（`:root` + `.dark` 或 `prefers-color-scheme`）
- 主色克制：大面积中性灰 /  off-white /  near-black
- **强调色**仅用于：hover / active / focus / 关键数据（指标、标签、CTA）
- 配置入口：`app/globals.css` 的 `@theme`（Tailwind 4 不用 `tailwind.config.ts`）

### 气质关键词（prototype 阶段最终敲定）

编辑感 · 克制 · 大留白 · 单栏叙事

### Anti-patterns（禁止）

- 渐变紫 hero、三列 feature grid、Inter + 大圆角卡片套娃
- 居中对称三列项目卡片墙
- shadcn / MUI 预设 look 无改动照搬
- 仅为炫技的 Command Palette / Terminal easter egg（除非 ADR 批准）

### 动效原则

- 页面切换：View Transitions，subtle
- 滚动 reveal：轻量，不影响 LCP
- 目标：Lighthouse Performance / A11y / SEO ≥ 90

### 参考站点

_TODO: Owner 填入 2–3 个链接_

## 6. 分 Phase 交付

```
Phase 0  ████████░░  章程 + rules + skill + CONTEXT
Phase 1  ░░░░░░░░░░  Public 静态框架（见下方子步骤）
Phase 2  ░░░░░░░░░░  Supabase schema + seed + ISR 内容读取
Phase 3  ░░░░░░░░░░  Admin CRUD + Auth + RLS
Phase 4  ░░░░░░░░░░  Custom Analytics + Admin 图表 + OG + 生产部署
```

**规则**：不得跨 Phase 实现。每 Phase 结束 Owner review 后再进下一 Phase。

### Phase 1 子步骤（给 AI 的分步指令）

按顺序执行，每步完成后等待 Owner 确认：

| 步骤 | 内容 | 产出 |
|------|------|------|
| 1a | 基础配置 | `package.json` 依赖、`globals.css` @theme + CSS 变量、目录骨架 |
| 1b | 路由结构 | `app/` 空壳 page、layout、metadata |
| 1c | 公共组件 | Header、Footer、Shell（非对称 grid） |
| 1d | 核心页面 | `/`, `/about`, `/work`, `/work/[slug]` + seed |
| 1e | 动效接入 | View Transitions、hover 强调色、reduced-motion |

### Phase 4 子步骤（Analytics 重点）

| 步骤 | 内容 |
|------|------|
| 4a | `analytics_events` 表 + ingest API + `track()` 客户端 |
| 4b | dwell time、scroll depth、外链点击 hooks |
| 4c | `/admin/analytics` ECharts Dashboard |
| 4d | Vercel Analytics、OG image、生产部署 |

## 7. 内容模型（Supabase）

```
profiles        — 个人信息、bio、社交链接、resume_url
experiences     — company, role, start_date, end_date, highlights[]
projects        — slug, title, summary, content, tags[], cover_image, featured, sort_order, status(draft|published)
skills          — name, category, proficiency, years
site_settings   — key-value（SEO title、analytics 等）
analytics_events — 细粒度行为事件（Phase 4，见 §7.1）
```

### 7.1 Analytics 事件（Phase 4）

| event_name | 说明 |
|------------|------|
| `page_view` | 路由访问 |
| `project_enter` / `project_exit` | 进入/离开项目页；exit 带 `dwell_ms` |
| `scroll_depth` | 滚动里程碑 25/50/75/100% |
| `external_link_click` | GitHub、demo 等外链 |
| `resume_download` | 简历下载 |
| `cta_click` | 主 CTA |

字段：`session_id`（匿名）、`event_name`、`payload` jsonb、`path`、`created_at`。完整 schema 见 `references/content-model.md`。

## 8. 验收标准（Phase 4 完成时）

- [ ] Public 页移动端正常，Core Web Vitals 达标
- [ ] Admin 登录后可 CRUD projects / experiences
- [ ] 发布内容后 Public ISR 刷新（`revalidatePath`）
- [ ] 动态 OG image（`/work/[slug]`）
- [ ] Vercel + Supabase 生产环境联通
- [ ] Custom Analytics：`project_exit` 停留时长、`scroll_depth`、`external_link_click` 可入库
- [ ] Admin `/admin/analytics` 展示：项目停留排行、滚动深度、外链点击（ECharts）
- [ ] Vercel Web Vitals 已接入（补充层）

## 9. Owner 待填

- [ ] 求职方向确认（前端 / 全栈 / 其他）
- [ ] 设计参考链接 ×2–3
- [ ] 主色 / 字体偏好（或交由 prototype 提案）
- [ ] 真实项目 seed 数据（Phase 2 前）

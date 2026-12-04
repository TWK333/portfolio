# Portfolio

个人职业作品集站点：面向 HR 初筛与技术面试官，在保留标准 portfolio 信息架构的前提下，通过排版、色调与动效建立视觉辨识度。Public 面静态优先；Admin 面供本人维护内容。

## Language

**Portfolio**:
本仓库所构建的个人职业展示网站（Public + Admin），不是投资/金融意义上的 portfolio。
_Avoid_: 作品集（泛指时可用，但特指本系统时用 Portfolio）

**Public surface**:
访客可见的页面与 API（`/`, `/about`, `/work`, `/experience`, `/contact`, `/resume` 等）。默认 SSG/ISR，无登录。
_Avoid_: 前台、客户端

**Admin surface**:
仅本人可访问的内容管理区域（`/admin/*`）。Cookie-based auth 保护，CRUD 内容实体。
_Avoid_: 后台、CMS 面板（口语可以，文档中用 Admin surface）

**Case study**:
单个项目的深度展示页（`/work/[slug]`），结构为 Problem → Constraints → Approach → Outcome，附技术栈与可选架构图。
_Avoid_: 项目详情（太泛）、Blog post

**Content entity**:
存入 MongoDB、可在 Admin 增删改查的结构化记录（project、experience、skill 等）。Public 页只读展示。
_Avoid_: 硬编码在 JSX 里的文案（Phase 1 seed 除外）

**Design direction**:
记录在 `docs/PORTFOLIO-BRIEF.md` 与 ADR 中的视觉约束：气质关键词、反模式、参考站点。UI 决策须与之对齐。
_Avoid_: 凭感觉改样式

**Phase**:
分阶段交付边界（Phase 0–4）。未到达的 Phase 功能不得提前实现。
_Avoid_: MVP（在本项目中用 Phase 编号）

**Analytics event**:
写入 `analytics_events` 的单条用户行为记录，由自研 `track()` 经 API 入库。
_Avoid_: 埋点（口语可以）

**Dwell time**:
用户在 Case study 页的停留时长（毫秒），由 `project_enter` / `project_exit` 计算。
_Avoid_: time on page

**Scroll depth**:
页面滚动深度里程碑（25/50/75/100%），每页每档仅上报一次。

**Custom Analytics**:
自研打点 + MongoDB 存储 + Admin 指标面板；承载项目停留、外链点击、滚动深度等业务指标。
_Avoid_: 与 Vercel Analytics 混为一谈

## Flagged ambiguities

- **「管理端」** → 统一称 **Admin surface**，路由前缀 `/admin`
- **「打点 / analytics」** → **Vercel Analytics**（Web Vitals）+ **Custom Analytics**（MongoDB 细粒度事件，见 ADR 0003）

## Example dialogue

> **Dev**: Case study 的内容存在哪？
> **Owner**: Content entity，MongoDB `content` collection。Public 读，Admin surface 里 CRUD。
>
> **Dev**: 首页 hero 文案能直接改 `page.tsx` 吗？
> **Owner**: Public bootstrap data 作为 fallback；MongoDB 配置后由 Admin surface 管理。
>
> **Dev**: 想加个评论系统。
> **Owner**: 不在 scope。Portfolio 的 non-goal，见 PORTFOLIO-BRIEF。
>
> **Dev**: 怎么知道面试官最爱看哪个项目？
> **Owner**: Custom Analytics：`project_exit.dwell_ms` 聚合，Admin `/admin/analytics` 看指标面板。

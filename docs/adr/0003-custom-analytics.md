# 自建细粒度 Analytics（Supabase + Admin 可视化）

Public 面用自研打点（非仅 PV/UV）：项目停留时长、外链点击、滚动深度等写入 Supabase；Admin `/admin/analytics` 用 **ECharts**（`echarts` + `echarts-for-react`，按需模块）只读展示。Vercel Analytics 仅作 Web Vitals 补充，不作为业务分析主数据源。

选型理由：Owner 生产环境使用 ECharts；Admin 图表可能扩展至漏斗/热力；仅 `/admin` 动态加载，包体不影响 Public Lighthouse。

隐私默认：匿名 session、不存 PII、不打指纹；事件经 Route Handler 入库，RLS 禁止 Public 读 analytics 表。

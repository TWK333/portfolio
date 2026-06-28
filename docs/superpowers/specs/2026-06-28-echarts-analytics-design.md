# Admin Analytics 可视化：ECharts

Owner 确认 Admin `/admin/analytics` 使用 **ECharts**，替代章程初稿中的 Recharts。

## 决策

- **库**：`echarts` + `echarts-for-react`
- **加载**：`next/dynamic`，`ssr: false`；仅 Admin 路由
- **模块**：`echarts/core` 按需 register（Bar、Line、Grid、Tooltip、Legend、CanvasRenderer）
- **Phase**：4c 安装依赖并实现

## 理由

1. Owner 公司生产环境使用 ECharts，维护成本低
2. 未来可扩展漏斗、热力等，无需换库
3. Admin 为鉴权页，包体不影响 Public Lighthouse

## Admin 图表清单（不变）

| Widget | 类型 |
|--------|------|
| 项目兴趣排行 | 柱状图 — avg dwell_ms by slug |
| 滚动深度 | 柱状/折线 — depth_pct by path |
| 外链点击 | 柱状 + 表格 — label / url |
| 漏斗概览 | 统计卡片；可选 ECharts funnel |

## 主题

从 `globals.css` CSS Variables 映射到 ECharts `option.color`、`backgroundColor`、`textStyle.color`，与 Public 深浅色一致。

## 参考

- ADR `docs/adr/0003-custom-analytics.md`
- `references/analytics.md` § Admin UI

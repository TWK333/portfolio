# 自建细粒度 Analytics（MongoDB + Admin 可视化）

Public surface 使用自研打点（非仅 PV/UV）：项目停留时长、外链点击、滚动
深度等匿名事件写入 MongoDB；Admin `/admin/analytics` 以轻量 CSS heatmap
和指标面板展示。Vercel Analytics 仅作 Web Vitals 补充，不作为业务分析
主数据源。

选型理由：当前数据量适合服务端聚合与轻量 Admin UI，不引入不会被使用的
图表运行时，避免影响 Public bundle。

隐私默认：匿名 session、不存 PII、不打指纹；事件经 Route Handler 入库，
Admin API 通过 session 保护，Public 不能读取 analytics 数据。

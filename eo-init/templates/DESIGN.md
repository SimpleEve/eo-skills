# DESIGN.md — <项目名> 设计系统

> 本文件只放 design token 与它们的理由：任何视觉 / UI 决策前先读它；偏离需用户批准并记入 Decisions Log（只追加）。组件怎么分层见 eo/handbook/constraints/ui.md。

## Product Context
- 产品：<一句话> ｜ 用户：<谁> ｜ 类型：<Web 应用 / 工具站 / 营销页…>
- Memorable thing：<用户第一眼要记住的那件事>

## Aesthetic Direction
- 方向名：<如「工程手账」>；装饰级别：<克制/适中/浓郁>；情绪：<3 个形容词>
- 参考：<站点/风格锚点，可选>

## Typography
| 角色 | 字体 | 理由 |
|------|------|------|
| Display | <font> | <一句> |
| Body | <font> | <一句> |
| Code/Data | <font> | <一句> |
- 加载策略：<系统栈 / 字体服务 link>；字号阶梯：<12/14/16/20/24/32px…>

## Color
- 策略：<一句，如「暖中性底 + 单强调色」>
- Primary：`#xxxxxx`；中性阶：`#...` ×N；语义色：success `#` / warn `#` / error `#`
- 暗色模式：<策略一句话>

## Spacing & Layout
- 基准：<4px/8px>；刻度：<4/8/12/16/24/32…>；密度：<紧凑/舒适>
- 网格/最大宽度：<如 1200px 居中>；圆角分级：<2/6/12px 用途>

## Motion
- 策略：<克制，仅状态反馈>；缓动：<ease-out>；时长：<120/200/300ms 分档>

## Decisions Log
| 日期 | 决策 | 理由 |
|------|------|------|
| YYYY-MM-DD | <初始系统确立 / 后续微决策> | <一句> |

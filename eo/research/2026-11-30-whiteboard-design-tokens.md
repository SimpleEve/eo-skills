---
tags: [whiteboard, design-token, tldraw, excalidraw, mermaid, handdrawn, 字体]
date: 2026-11-30
summary: 主流白板（tldraw、Excalidraw）都是近白画布 + 近黑墨线 + 手写字 + 少量马克笔色与淡底，界面控件是浮在画布上的小块；Mermaid 11 的 handDrawn 只对流程图生效，时序图要自己加手绘感
---

# 白板类产品的设计 token

一手来源：tldraw `packages/editor/src/lib/editor/managers/ThemeManager/defaultThemes.ts`、Excalidraw `packages/common/src/colors.ts` / `constants.ts` / `packages/excalidraw/css/theme.scss`（2026-11-30 主分支）；Mermaid `packages/mermaid/src/schemas/config.schema.yaml` 与 11.x 实测。

## tldraw（DEFAULT_THEME）

- 画布 `#f9fafb`，文字 `#000000`；深色画布 `hsl(240,5%,6.5%)`
- 线宽 2，字号 16，行高 1.35
- 字体四套：draw = Shantell Sans（Informal 轴）、sans = IBM Plex Sans、serif = IBM Plex Serif、mono = IBM Plex Mono
- 13 种颜色，每种分 solid / semi（淡底）/ noteFill（便利贴）三档，浅色模式：

| 色 | solid | semi | 便利贴 |
|---|---|---|---|
| black | #1d1d1d | #e8e8e8 | #FCE19C |
| blue | #4465e9 | #dce1f8 | #8AA3FF |
| green | #099268 | #d3e9e3 | #6FC896 |
| red | #e03131 | #f4dadb | #FC8282 |
| orange | #e16919 | #f8e2d4 | #FAA475 |
| yellow | #f1ac4b | #f9f0e6 | #FED49A |
| violet | #ae3ec9 | #ecdcf2 | #DB91FD |
| grey | #9fa8b2 | #eceef0 | #C0CAD3 |

## Excalidraw

- 画布白 `#ffffff`，可选 `#f8f9fa`、`#f5faff`、`#fffce8`；默认墨色 `#1e1e1e`
- 调色板是 Open Color 的 5 档（如 red `#fff5f5 → #e03131`、green `#ebfbee → #2f9e44`、blue `#e7f5ff → #1971c2`）；描边默认取第 5 档，填充默认取第 2 档
- 线宽 1 / 2 / 4；粗糙度 architect 0 / artist 1 / cartoonist 2
- 默认字体 Excalifont，字号 16 / 20 / 28 / 36；中文手写回退字体是小赖（Xiaolai，SIL OFL 1.1）
- 便利贴默认 `#ffdf6b`，其余取 pink / green / blue 第 2 档
- 深色模式不另配色：整张画布 `filter: invert(93%) hue-rotate(180deg)`
- 浮动控件阴影：`0 0 1px rgba(0,0,0,.17), 0 0 3px rgba(0,0,0,.08), 0 7px 14px rgba(0,0,0,.05)`；界面主色 `#6965db`

## 共同点（就是「白板感」的来源）

- 画布几乎是白的，墨线几乎是黑的；颜色只用少数几种饱和马克笔色，配同色淡底
- 字是手写体；线条有轻微手抖；不用渐变、不用大阴影、不用大圆角卡片
- 一整张无限画布，拖动平移、滚轮缩放；工具和说明是浮在画布上的小块，不占版面

## 可用的字体与渲染（jsdelivr 可达）

- `@fontsource/shantell-sans@5.3.0`（tldraw 的手写体，OFL）
- `@fontsource/lxgw-marker-gothic@5.3.1`：霞鹜漫黑，马克笔风格中文，OFL-1.1，按 unicode-range 分 111 片按需加载
- Mermaid 11：`look: 'handDrawn'`（配 `handDrawnSeed` 固定笔迹）。实测流程图生效（rough.js 线条 + 排线填充）；时序图不生效，需要自己给线条加 SVG 抖动滤镜
- Mermaid 11 流程图 DOM：节点 `g.rough-node#<渲染id>-flowchart-<节点名>-<n>`；连线 `path[data-id="L_<起>_<终>_<n>"]`，连线文字 `.edgeLabel [data-id=同上]`；时序图消息 `text.messageText` 与 `line.messageLine0/1` 一一对应。据此可在一张图上按步显示，不必每步重画

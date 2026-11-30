# 白板数据格式

一页白板 = `assets/board.html` 骨架 + 一段 JSON。引擎自动排版：标题在上，图与表两两一行（每张图右边是它的便签），三组便利贴排在最下面。打开先是总览；点一张图开始讲，「下一步」只在这张图里走。

## 顶层

```json
{
  "project": "sub2api",
  "title": "ClinePass 号池",
  "summary": "一两句：这个模块是什么、解决什么",
  "basedOn": { "commit": "89239a9", "date": "2026-11-30" },
  "paths": ["backend/internal/service/clinepass_*", "backend/migrations/24*_clinepass_*"],
  "stats": [{ "v": "≥ 2 倍", "l": "单个请求就判为升档" }],
  "notes": ["可选：写在标题下的一句提醒"],
  "parts": []
}
```

- `basedOn.commit`：画白板时的 HEAD 短哈希；`paths`：git pathspec，看白板时用来算落后多少提交
- `stats`：≤5 个关键数字，`v` 是数字本身，`l` 是一句解释

## 七种页面

| type | 用来画 | 字段 |
|---|---|---|
| `flow` | 系统架构、部署架构、一条请求的路径 | `title`、`mermaid`（flowchart）、`steps: [{on: [节点id], say}]`、`aside` |
| `sequence` | 一次关键交互按时间走一遍 | `title`、`mermaid`（sequenceDiagram）、`says: [每条消息一句]`、`aside` |
| `state` | 账号、订单、任务这类对象的状态 | `title`、`mermaid`（stateDiagram-v2）、`steps: [{on: [状态名], say}]`、`aside` |
| `facts` | 关键参数、数据表与入口 | `title`、`items: [{k, v, ref}]`、`say`、`aside` |
| `choices` | 为什么这样 | `items: [{pick, drop, why, ref}]` |
| `tradeoffs` | 取舍 | `items: [{gain, cost, ref}]` |
| `risks` | 会在哪里坏 | `items: [{when, then, guard, tone, ref}]` |

- `title` 缺省按类型取名；一页 4–12 部分，简单模块只挑用得上的
- `aside`：2–4 句，写图上画不出来的要点（边界、上限、谁不碰谁）；三组便利贴不配 `aside`
- `say`、`says`：底部说明栏里的一句，≤40 字，说「这一步发生了什么」，不复述节点名
- `ref`：出处，写 change 编号（`#25`）、决策（`D2`）、手册节（`手册 §4.3`）或配置键；`v` 与 `ref` 里用反引号标代码
- `risks.guard`：谁兜住它；没有就不写，会显示「没防住」。`tone`：`good`（兜住了）/ `warn`（部分兜住）

## 写 Mermaid 的规则（引擎靠这些找到要逐步画的元素）

- **flow**：节点 id 用英文字母开头（`SCH`、`PG`），中文写在标签里（`SCH[调度器<br/>选账号]`）；`subgraph` 的 id 也用英文。每张图 ≤16 个节点
- **flow 的 steps**：每个节点在第一次被 `on` 列出的那一步画出来，连线在两端都画出来的那一步出现；没被任何一步列出的节点在第 1 步就出现。按讲解顺序排，3–7 步
- **state**：开头写 `direction LR`；状态名可以用中文；转移文字里**不能有冒号**（`00:00` 写成「0 点」）。`steps.on` 写状态名
- **sequence**：`says` 的条数必须等于消息行数（`->>`、`-->>` 等），一条对一条；参与者 ≤5 个，消息 ≤12 条
- 不写 `classDef` / `style`：颜色由引擎统一管

## 一页的常见结构

| 部分 | 用哪种 |
|---|---|
| 系统架构：谁调谁、数据存哪 | `flow`，用 `subgraph` 分进程 / 存储 |
| 部署架构：怎么构建、怎么上线、怎么回滚 | `flow`（模块不单独部署就省掉） |
| 主路径：一个请求 / 一次操作怎么走 | `flow` |
| 最容易讲错的一次交互 | `sequence` |
| 核心对象的状态 | `state`，每个对象一张 |
| 关键参数 | `facts`，取代码默认值，线上改过的注明 |
| 数据与入口：表、接口、脚本、手册 | `facts` |
| 为什么这样 / 取舍 / 会在哪里坏 | 三组便利贴，各 3–7 张 |

## 校验

`python3 scripts/check.py <白板.html>` 检查：JSON 能解析、页面类型与必填字段、`steps.on` 引用的节点存在、时序图消息数与 `says` 对得上、状态图转移文字没有冒号、`_engine/` 在旁边，以及敏感信息（IP、`sk-` 密钥、邮箱、URL、password / token 字样）。有 ERROR 就改，WARN 看情况。

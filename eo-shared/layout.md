# 项目目录规范（单一来源）

> 所有 eo-* skill 的路径以本文为准。**识别 eo 项目 = 仓库根存在 `eo/` 目录**；找不到 → 提示先跑 `/eo-init`（eo-handoff 除外，它不依赖 eo/）。仓库根还留着 `.eo-project.json` 或 `eo-doc/` 的旧布局 → 同样提示 `/eo-init`，它会迁移。

## 1. 目录树

```text
<repo>/
├─ AGENTS.md            常驻入口，≤80 行，7 段（规范见 eo-init/references/agents-spec.md）
├─ CLAUDE.md            只有一行 @AGENTS.md
├─ DESIGN.md            有 UI 才有：design token 唯一来源
├─ eo/
│  ├─ docs/             What：系统现在长什么样
│  │  ├─ README.md      总览
│  │  ├─ milestones.md  路线图与各阶段出口门
│  │  └─ modules/       一个模块一篇（格式见 §6）
│  ├─ decisions.md      Why：D 条决策日志
│  ├─ backlog.md        待办，一行一条
│  ├─ topics/           议题：跨会话的讨论记录（格式见 topic.md）
│  ├─ research/         调研快照（格式见 research.md）
│  ├─ prototype/        原型与对比稿
│  ├─ whiteboard/       模块白板：<模块>.html + _engine/（eo-whiteboard 生成）
│  ├─ handbook/         How：给 agent 的操作手册
│  │  ├─ INDEX.md       篇目总表
│  │  ├─ constraints/   本项目的硬约束与参数（格式见 constraints.md；跨项目通用的在 eo-shared/constraints/，只引用）
│  │  └─ deploy/        环境、构建、部署、运维
│  └─ changes/          INDEX.md + <NN>-<slug>/（协议见 change-protocol.md）
└─ tmp/eo/              可丢弃工件，不进 git
```

目录一律按需创建：eo-init 只建 `eo/changes/INDEX.md`、`eo/handbook/INDEX.md` 和用户确认要写的篇目，其余由第一个写入方创建。

## 2. 谁写、多长

| 位置 | 写入方 | 上限 |
|---|---|---|
| AGENTS.md | eo-init 生成；eo-record 改北极星 / 红线 / 路由；eo-archive 改「当前阶段」行 | 80 行 |
| eo/docs/ | eo-archive 回写活文档；eo-record 在决策影响设计时同步 | 每篇 200 行，超了拆进 modules/ |
| eo/decisions.md | eo-record | 只追加，单条 ≤8 行 |
| eo/backlog.md | eo-record 写入；eo-change 认领时删行 | 一行一条 |
| eo/topics/ | eo-change（讨论装不进一个 change 时）、eo-record | 每篇 150 行 |
| eo/research/ | 任何调研产出方 | 不限，写完不改 |
| eo/prototype/ | 任何出原型的场景 | 不限 |
| eo/whiteboard/ | eo-whiteboard，只在用户要求时 | 一页 ≤12 部分 |
| eo/handbook/INDEX.md | eo-init、eo-record | 35 行 |
| eo/handbook/constraints/ | eo-init 生成、eo-record 沉淀 | 每篇 120 行 |
| eo/changes/ | 见 change-protocol.md | 见该文 |

## 3. 冲突时以谁为准

`eo/decisions.md` 最新条 > `eo/docs/` > `eo/handbook/` > `eo/research/`。代码与文档不符时以代码为事实，指出文档过期，不静默改任何一方。

## 4. 原型：eo/prototype/

- 一次对比或一个页面一个子目录：`eo/prototype/<YYYY-MM-DD>-<topic>/`，自包含 HTML 加截图，进 git，跨机器可见
- 定稿后：token 写进 DESIGN.md，组件落进代码里的组件预览页；原型目录保留作历史，不回头改
- 视觉方向有两种以上可行方案时，先出对比原型再让用户选（见 questioning.md §5）

## 5. 临时工件：tmp/eo/

```text
tmp/eo/
├─ handoff/<topic>.md        会话交接快照（eo-handoff）
├─ fix/<date>-<slug>.md      深挖调查记录（eo-fix）
└─ loop/<slug>/journal.md    总控进度留痕（eo-loop）
```

一切可丢弃：任何 skill 不得把 tmp/eo/ 当信源；有长期价值的结论当场写到正式位置。`tmp/eo/` 由 eo-init 写入 `.gitignore`，`rm -rf tmp/eo` 即全量清理。

## 6. 模块篇：eo/docs/modules/<模块>.md

给 agent 读的事实，也是白板与答辩的依据。固定四节，末尾一张答辩记录表：

- **怎么工作**：关键组件、数据存哪、一条主路径（可附 mermaid）
- **为什么这样**：选了什么、没选什么、理由与出处（change 编号 / D 条）
- **取舍**：得到什么、付出什么
- **会在哪里坏**：触发条件 → 后果 → 谁兜住（没兜住就写没兜住）
- **答辩记录**：`| 日期 | 范围 | 讲对 | 漏掉 | 讲错 → 已弄懂 |`，由 eo-whiteboard 追加

只写现在是什么样；数值以代码默认值为准，线上改过的注明出处。不写 IP、主机名、账号、密钥。

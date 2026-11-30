---
name: eo-init
description: |
  eo-skills 在当前仓库的总入口：新项目建 eo/ 骨架、按规范写 AGENTS.md（北极星、目录指引、一跳路由、红线）、生成约束篇目（有前端则含 UI 组件分层）与 DESIGN.md；已初始化项目重跑只刷新；旧布局（.eo-project.json / eo-doc/ / vault）迁移到 eo/。触发：初始化项目 / 启动项目 / 新建项目 / 迁移 eo 目录 / 整理 AGENTS.md / /eo-init。
---

# eo-init — 项目初始化与迁移

其他 eo-* skill 都以「仓库根有 `eo/`」为前提。目录规范见 [../eo-shared/layout.md](../eo-shared/layout.md)，AGENTS.md 规范见 [references/agents-spec.md](references/agents-spec.md)。

## 第一步：判断走哪条路

| 仓库现状 | 走 |
|---|---|
| 有 `eo/` | **刷新**（第五步） |
| 有 `.eo-project.json` 或 `eo-doc/`，没有 `eo/` | **迁移**：按 [references/migrate.md](references/migrate.md) 执行，完成后做第四步校验 |
| 都没有 | **新建**（第二步起） |

## 第二步：摸底（静默）

1. git 是否已初始化；技术栈（`package.json`、`pyproject.toml`、`go.mod`、`Cargo.toml`……）
2. **项目类别**：有没有 web 前端（前端框架依赖、`*.tsx` / `*.vue` / `*.svelte`、页面目录；有则记下组件目录与样式方案）；是不是游戏（引擎工程、场景与资源目录）、API 网关 / 号池、有没有线上服务、用不用 Docker——用来对照通用库 [../eo-shared/constraints/INDEX.md](../eo-shared/constraints/INDEX.md) 的「适用」列
3. 已有文档：README、`docs/`、AGENTS.md、CLAUDE.md、DESIGN.md、lint / commit 配置
4. `git log` 归纳提交习惯；是否 fork（有 upstream remote → `eo/` 之外的目录一律不动）

## 第三步：一轮对齐，再落盘

按 [../eo-shared/questioning.md](../eo-shared/questioning.md) 一轮问完（每题带推荐答案，能从摸底得出的不问）：

1. **定位与北极星**：给出从 README / 用户描述起草的一句话定位、北极星一句话 + 2–4 条支柱，请用户改
2. **当前阶段**；要不要现在拆路线图（要 → 按 [references/roadmap-breakdown.md](references/roadmap-breakdown.md) 拆，写 `eo/docs/milestones.md`）
3. **约束篇目**：按通用库 INDEX 的「适用」列列出要引用的通用篇（全部项目至少 comments、commit；**web 前端必引 web-ui**，游戏引对应的 `game-*`），哪些通用篇需要本项目参数篇（照通用篇「项目篇要补的参数」，用摸底结果预填），以及从摸底里看出的项目特有红线。通用库里还没有的类别（如第一个游戏项目没有 `game-ui`）→ 先只写项目篇
4. **有前端时**：DESIGN.md 现在建骨架还是以后再定（已有则保留）
5. 是否启用 codegraph（启用 → 仓库根 `codegraph init`，并在 worktree 篇写明每个 worktree 各自建索引）

确认后落盘：

- `eo/changes/INDEX.md`、`eo/handbook/INDEX.md`（照 `templates/changes-INDEX.md`、`templates/handbook-INDEX.md`）
- `eo/handbook/INDEX.md`「通用约束」节登记引用的通用篇（不复制正文）；需要参数的写项目篇 `eo/handbook/constraints/<篇>.md`（照 `templates/constraint.md`），找不到依据的写「待补」；项目特有红线写进对应项目篇
- `eo/docs/README.md`（用户给了足够信息时，照 `templates/docs-README.md`）、`eo/docs/milestones.md`（拆了路线时，照 `templates/milestones.md`）
- AGENTS.md：照 `templates/AGENTS.md` 与 agents-spec.md；已有 AGENTS.md 按 agents-spec.md「改写存量」处理，改写稿给用户确认后才替换
- CLAUDE.md：一行 `@AGENTS.md`（已有内容按 agents-spec.md 处理）
- DESIGN.md：用户同意时照 `templates/DESIGN.md` 建骨架
- `.gitignore` 补 `tmp/eo/`
- `eo/decisions.md`、`eo/backlog.md`、`eo/topics/`、`eo/research/`、`eo/prototype/` **不预建**，由第一个写入方创建

## 第四步：校验

- `wc -l`：AGENTS.md ≤80、`eo/handbook/INDEX.md` ≤35、每篇约束 ≤120
- AGENTS.md 与 INDEX 表格里的路径全部存在；`eo/` 下相对链接无断链
- web 前端项目没有引用 web-ui 或缺 UI 参数篇 → 视为未完成，回第三步补

## 第五步：刷新（已有 eo/ 的项目重跑）

幂等补齐，已达标项静默跳过，**不改任何已有内容**：

1. AGENTS.md 的 eo 块（`<!-- eo:start/end -->`）整段刷新为模板当前版本；没有 eo 块 → 追加
2. 骨架缺什么补什么（`eo/changes/INDEX.md`、`eo/handbook/INDEX.md`、`.gitignore` 的 `tmp/eo/`）
3. 体检并列出建议（不自动改）：AGENTS.md 超 80 行或缺北极星 / 目录 / 动手前先读段；web 前端没有引用 web-ui；约束篇超 120 行；INDEX 里挂了不存在的篇目；项目篇和通用篇内容重复（当年复制进来的 comments / commit / worktree 等）→ 建议删成引用；项目篇里有换到同类项目也成立的规则 → 建议按 [../eo-shared/constraints.md](../eo-shared/constraints.md) §4 提炼进通用库
4. 用户同意的建议才执行，执行完回第四步校验

## 输出

列出：走了哪条路；建了 / 改了 / 搬了哪些文件（迁移时附旧 → 新对照与条数）；校验结果；需要用户后续补的「待补」项。问用户要不要提交（建议 `doc: 初始化 eo/` 或 `doc: 迁移到 eo/ 目录布局`）。

## 约束

- **不静默覆盖**：已有的 AGENTS.md、CLAUDE.md、DESIGN.md、约束篇，改动一律先给改写稿或对照，用户确认后才写
- **fork 项目不碰上游目录**：eo 的东西只进 `eo/`
- **迁移一条不丢**：搬不走的列给用户决定，派生数据（看板卡、同步游标）才直接删

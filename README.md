# eo-skills

一套开发工作流 skill，可装进任何支持 Agent Skills 约定的 agent（Claude Code / Codex / Antigravity 等）。以 change 工件为核心：开工前把事实查清、把决定问完，实施、测试、审查各写一份文件，归档时把系统现状写回文档。

接入的项目只多两样东西：一个 `eo/` 目录，和一份按规范写的 `AGENTS.md`。

---

## 依赖

- 只要 agent 支持 Agent Skills 约定（读 `~/.agents/skills/` 及自身 skills 目录）即可。没有可执行程序，没有后台服务
- 安装器：`npx skills add` 需要 Node ≥ 18；没有 Node 用 install.sh（只需 git + POSIX sh）

## 安装

方式一（推荐）——skills CLI：

```bash
npx skills add SimpleEve/eo-skills
```

方式二——install.sh（软链进本仓库的 clone，`git pull` 后立即生效）：

```bash
# 远程安装（自动 clone / 更新到 ~/.eo-skills/repo）
curl -fsSL https://raw.githubusercontent.com/SimpleEve/eo-skills/main/install.sh | sh

# 或 clone 后安装
git clone https://github.com/SimpleEve/eo-skills.git ~/code/eo-skills
cd ~/code/eo-skills && sh install.sh
```

两种方式落到同一拓扑：skill 放在 `~/.agents/skills/`，检测到的 agent 目录各建软链。

| Agent | skills 目录 |
|---|---|
| Claude Code | `~/.claude/skills/` |
| Codex | `~/.codex/skills/` |
| Antigravity | `~/.gemini/antigravity/skills/` |

**必须整套安装**：各 skill 以 `../eo-shared/` 相对路径引用共享规范，单独装某个 skill 会断链。Windows 用 `install.bat`（junction 链接）。

---

## 第一次使用

在项目目录里对 agent 说：

```
/eo-init
```

它会摸清项目、问一轮（定位、北极星、要哪些约束篇目），然后建 `eo/` 骨架、写 `AGENTS.md`。有前端的项目会额外生成 UI 约束（Token 与组件分层）。

**从旧版升级**：项目里还有 `.eo-project.json`、`eo-doc/` 或 Obsidian vault 里的项目记录时，`/eo-init` 会走迁移：先列出「旧位置 → 新位置」的对照给你确认，再一次搬完。不用批量迁移所有项目，在哪个项目用到再迁哪个。

## 项目里的 eo/

```text
<repo>/
├─ AGENTS.md         ≤80 行：定位 / 北极星 / 目录 / 动手前先读 / 红线 / 裁决顺序 / 工作流
├─ CLAUDE.md         只有一行 @AGENTS.md
├─ DESIGN.md         有 UI 才有：design token
├─ eo/
│  ├─ docs/          系统现在长什么样：README.md、milestones.md、modules/
│  ├─ decisions.md   决策日志
│  ├─ backlog.md     待办，一行一条
│  ├─ topics/        跨会话的讨论记录
│  ├─ research/      调研快照
│  ├─ prototype/     原型与对比稿
│  ├─ handbook/      给 agent 的操作手册：constraints/、deploy/
│  └─ changes/       一个 change 一个目录
└─ tmp/eo/           可随时删，不进 git
```

完整规范见 [eo-shared/layout.md](eo-shared/layout.md)。

## 通用约束库

换到同类的另一个项目照做也不会错的规则，集中放在 [eo-shared/constraints/](eo-shared/constraints/INDEX.md)：不分项目类型的按工具或主题命名（如 `comments.md`、`prod-debugging.md`），只在某类项目成立的加类别前缀（如 `web-ui.md`、`gateway-quota.md`，以后的 `game-ui.md`）。项目不复制正文，在 `eo/handbook/INDEX.md` 登记用到哪几篇，自己的路径、配置名、数值写在项目篇里。用 `/eo-record` 记规则时会先判断能不能进库。

## 流程

```mermaid
flowchart LR
  init["/eo-init"] --> change["/eo-change<br/>查事实、问完决定、写 change.md"]
  change --> impl["/eo-implement<br/>按批实现、批末自验"]
  impl --> arch["/eo-archive<br/>四问门 + 回写活文档"]
  change -.风险信号.-> plan["/eo-review 方案审查"]
  impl -.风险信号.-> gates["/eo-test ∥ /eo-review 代码审查"]
  gates -.未决项.-> fix["/eo-fix 循环内修复"] -.-> gates
  loop["/eo-loop 总控"] -.派发.-> change & impl & gates & arch
```

默认主路只有三站：change → implement → archive。方案审查、测试、代码审查是可选闸门：碰到不可逆操作、权限资金、外部契约、大影响面，或你点名时才挂。样式、文案这类小改直接改，不开 change。

## 我该用哪个？

| 场景 | 用 |
|---|---|
| 第一次在项目里用，或从旧版升级 | `/eo-init` |
| 新功能 / 增强 / 重构，或一个还没想清楚的想法 | `/eo-change`：先问完再写；讨论装不进一个 change 时落议题文档 |
| 按 change 写代码 | `/eo-implement` |
| 发现 bug | `/eo-fix` |
| 独立测试 | `/eo-test` |
| 审方案（implement 前）或审代码（implement 后） | `/eo-review` |
| 验收归档 | `/eo-archive` |
| 把几个节点串起来跑到收敛 | `/eo-loop` |
| 记决策、规则、待办，或把讨论记下来 | `/eo-record` |
| 要 `/clear` 但想保留进度 | `/eo-handoff` |
| 想看懂、想起某个模块怎么工作，或考考自己讲不讲得清 | `/eo-whiteboard`：画成可逐图播放的 HTML 白板（只在你要时画），看白板时现算现在到哪，闭卷答辩 |

---

## License

[MIT](LICENSE)

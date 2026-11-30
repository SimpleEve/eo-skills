---
substrate: t3-delegate
适用: 总控跑在 T3 Code 里，节点或线要交给 T3 子线程（可跨 provider、跨模型）
开会话: 是
updated: 2026-11-30
---

## 探测

T3 工具可用：`delegate_task` 能经工具搜索加载。每个会话第一次派发前调一次 `orchestrator_capabilities`，确认 provider、模型和选项可用；T3 重启或派发报错后再调一次。

## 派发

`delegate_task`：`task` 写成自含的（子线程看不到总控的对话），不放密钥；`target` 填 provider、模型和选项；`mode` 用 async；记下返回的 `taskId` 和子线程链接。`isolation` 缺省 shared（在总控的 checkout 里干活）；并行 worker 用 `worktree`。

## 开线

- `delegate_task` 用 `isolation: "worktree"`，`title` 写「线 <slug>」，`task` 就是 lines.md ② 的启动语，并写明「本任务允许派子 agent」——不写的话子线程默认不派
- 隔离 checkout 从总控当前提交切出，未提交的改动带不过去：先提交 change.md 再开线，开线后核对 HEAD
- 线要用户拍板时，用户直接在该子线程里答；上层主控在汇报里给出子线程链接
- 传话：「轮到你」「main 已前进」用 `t3_thread_send` 发到该子线程（mode auto，线空闲时会起新一轮）；线报「可合入」就是它这一轮的结束消息，用 `t3_thread_read` 读

## 等待与观测

不轮询（不用 `task_status`、sleep、Monitor），按 `delegate_task` 返回的 `next` 等；子线程结束、提问或用户插话时被唤醒。醒来先读路由事实：各 change 目录的 frontmatter 与报告、`git log`；要看子线程说了什么用 `t3_thread_read`。

## 回收

子线程结束后用 `t3_thread_read` 取结果，再按 SKILL.md ③ 读路由事实推进，不复做节点内容。子线程标 failed 不等于没有产物：先看工作区和暂存区，再决定重派还是续用。

## 已知陷阱

> 运行时新学的坑记 `~/.eo-skills/loop/traps/t3-delegate.md`，读本节时一并读。

- (2026-10-21) T3 服务重启会取消正在跑的子线程，上下文保留：先核 `git status` / `git log` 现场再续用；重启后 provider 列表可能变，重查 `orchestrator_capabilities`。派发时要求「每完成一步就提交」，中断损失最小
- (2026-10-24) 长跑 worker 中途 ECONNRESET 失败且无交付：重派前先查现场（工作区、测试产物、占用的端口），换新 `clientRequestId` 重派；长跑步骤把输出写进 tmp 日志
- (2026-10-26) 子线程用 Monitor 等后台任务，会话却先结束了：按 pid 和日志继续观测，任务跑完再收口
- (2026-10-26) 「model at capacity」可能发生在报告写完、提交之前：任务标 failed 但报告已暂存，总控按显式路径代提交后照常路由，不要整轮重派

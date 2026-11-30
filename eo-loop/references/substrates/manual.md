---
substrate: manual
适用: 只用来开线：没有能开会话的工具，或用户想自己开会话、自己选 agent
开会话: 是
updated: 2026-11-30
---

## 探测

恒可用。

## 派发

不承载节点：节点派发用别的基底。

## 开线

- 上层主控按 `../../../eo-shared/constraints/worktree.md` 建 worktree，分支 `eo/line-<主 change slug>`，从 main 当前 head 切出
- 把启动语整段发给用户：开头写 worktree 绝对路径，正文是 lines.md ② 的启动语；用户在该目录开一个 agent 会话，输入 `/eo-loop`（codex 是 `$eo-loop`）再粘贴
- 用户回报会话开好后，lines.md 的「会话」列写「手动」
- 传话靠用户转：上层主控把「轮到你」「main 已前进」写成一句话交给用户；线主控到出口时把「可合入」那段写成可直接复制的格式，请用户贴回上层会话

## 等待与观测

没有通知通道。用户回到上层会话时（比如说「看看各线」），上层主控现读各线 worktree 的路由事实再汇报；不空等。

## 回收

以用户贴回的「可合入」为准；贴回的 head 和分支实际 head 不一致 → 以分支为准，并请线主控重报。

## 已知陷阱

> 运行时新学的坑记 `~/.eo-skills/loop/traps/manual.md`，读本节时一并读。

- 暂无

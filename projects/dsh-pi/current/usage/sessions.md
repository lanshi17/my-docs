---
title: 会话与工作流
sidebar_label: 会话与工作流
---

# 会话与工作流

## 会话管理

| 命令 | 作用 |
| --- | --- |
| `/new` | 同工作区新建会话，当前会话 checkpoint 后保留在 `/resume` |
| `/fork [title]` | 复制当前已结束对话到新会话（记录 `parentSession`）并切换 |
| `/rewind [turn]` | fork 到某轮之前并切换；无参数列出可回退轮次 |
| `/tree` | 查看会话祖先、当前会话与 fork 的树形面板 |
| `/resume` | 选择持久化会话；`Ctrl+P` 预览最近消息，Enter 在各自工作区重启恢复 |
| `/pin [id]` / `/unpin [id]` | 置顶/取消置顶会话；`Alt+P` 在 picker 中切换；保存于 `~/.dsh-pi/pins.json` |
| `/title [text]` / `/rename <text>` | 查看或设置会话标题 |
| `/move <directory>` | 校验目标目录后 checkpoint 并在新工作区重启会话 |
| `/wt`（`/worktree`）`[list\|add\|switch\|remove]` | 管理 `~/.dsh-pi/worktrees/` 下的 Git worktree 并通过 launcher handoff 切换 |
| `/restart` | 刷盘并在同工作区重新打开当前会话（launch prompt 只在首次启动运行） |
| `/agentview`、`/home`、`/workspace` | 跨工作区会话/工作区列表与切换 |
| `/compact`、`/shake` | 立即压缩历史/裁剪旧工具结果和粘贴上下文，保留最近一轮与原始日志 |
| `/trace` | 查看会话事件日志尾部（seq、时间、事件类型） |
| `/clear` | 清空当前视图，不改会话历史 |

## 队列、调度与循环

| 命令/按键 | 作用 |
| --- | --- |
| 运行中发送消息 | 默认 steering，或 `/queue [message]` 作为 follow-up；输入框队列带显示待处理消息 |
| `Alt+Up` / `Shift+Up` | 把最后一条排队消息恢复回编辑器，保留交付边界与附件 |
| `/pause [on\|off\|status]` | 暂停/继续下一步、模型流与新工具调用；已开始的外部工作可完成 |
| `/schedule 10m <message>` / `at 14:30` / `reset` | 一次性定时消息；`/schedule list`、`/schedule cancel <id\|all>` |
| `/loop 3 <prompt>` | 最多 3 轮直到 `LOOP_DONE` 或失败；无参数继续当前/下一任务；`/loop off` 停止 |
| `/guided-goal [objective]` | 模型访谈范围与验收标准，用 `/guided-goal start` / `cancel` 创建或取消 DSH goal |
| `/autoresearch [count] <goal>` | 最多三轮可度量实验；`status`、`off`、`clear` 管理测量记录 |
| `/recap` | 排队一次有界总结轮次（决定、文件、检查、下一步） |
| `/btw [question]` | 无工具旁问；只带有限对话尾部；空参数浏览最近 30 个回答 |
| `/retry` / `F5` | 重发最近失败/中断轮的原始提示；完成的轮次拒绝重试 |
| `/bg [list\|tail <id>\|restart <id>\|stop <id>\|<command>]` | 后台 shell 命令，日志在 `~/.dsh-pi/bg/`；退出时得到通知 |
| `/jobs`、`/agents`、`/team`、`/supervisor [--workers N] [--plan] <task>` | 后台作业、智能体列表、任务板、并行监督 |
| `/todo`、`/plan [message]`、`/plan off` | 计划条与 DSH plan mode；`exit_plan_mode` 通过问题面板请求批准 |
| `/init [focus]` | 载入 BTAE 初始化（默认 `btae-coding-agent`）并生成/合并 `AGENTS.md`、`SPEC.md` |

## 协作与本地工具

| 命令 | 作用 |
| --- | --- |
| `/collab [view\|status\|stop]`、`/join [url]` | 启动/检查仅回环的只读 HTTP+SSE 会话分享并用浏览器打开 |
| `/security plan\|scan [scanner]\|list\|show [id]` | 本地扫描（semgrep/trivy）并持久化严重度排序结果 |
| `/cost` | 按 `~/.dsh-pi/pricing.json` 估算本会话花费与每轮分解 |
| `/balance` | 查看 DeepSeek 账号登录状态与钱包余额（5 秒超时上限） |
| `/marketplace [...]` | 查看/管理 profile 的 npm 包与插件市场索引 |
| `/mcp`、`/plugin`、`/preset` | 检查 MCP 服务器、Loader 条目与 agent presets |
| `/hooks [status\|trust\|untrust]`、`/tools [list\|status\|trust\|untrust\|reload]` | 管理 `.dsh-pi/hooks.json` 与 `.dsh-pi/tools/*.js` 的哈希信任 |
| `/dsh rule\|memory\|skills\|config\|evolve` | 管理规则、记忆、技能、配置诊断与自进化服务 |
| `/record [start\|stop\|status]` | 录制/停止 asciinema v2 cast 到 `~/.dsh-pi/recordings/` |

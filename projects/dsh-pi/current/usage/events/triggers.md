---
title: 触发器、事件面板与 Hooks
sidebar_label: 触发器、事件面板与 Hooks
---

# 触发器、事件面板与 Hooks

## 声明式 Triggers

`triggers` 按顺序匹配归一化入站任务，第一条命中的启用规则决定 `enqueue` 或
`ignore`；无规则命中时由 `triggersDefaultAction` 决定（默认 `enqueue`）：

```yaml
- id: dsh-pi
  config:
    triggersDefaultAction: ignore
    triggers:
      - id: feishu-human
        when:
          sources: [feishu]
          chatTypes: [p2p, group]
        action: enqueue
        promptTemplate: triggers/feishu-message
        reply: origin
      - id: feishu-ignore
        when:
          sources: [feishu]
          events: [heartbeat]
        action: ignore
```

### 匹配字段

| 字段 | 含义 |
| --- | --- |
| `sources` | 来源类别（`feishu`） |
| `events` | `metadata.event`（如 `im.message.receive_v1`） |
| `levels` | 任务等级（`info`、`success`、`warning`、`error`） |
| `tagsAny` / `tagsAll` | 任意/全部标签匹配 |
| `mentionsAny` / `chatIds` / `chatTypes` | @ 提及、chat id 或 `p2p`/`group` 类型 |
| `titleContains` / `promptContains` / `idPrefix` | 标题大小写不敏感包含、提示词包含、id 前缀 |
| `metadata` | 对 `metadata.<key>` 做精确字符串比较 |

存在字段全部 AND；列表内部默认 OR（`tagsAll` 为 AND）。规则支持 `enabled: false`
跳过。

### 动作、模板与回复

- `action: enqueue`（默认）或 `action: ignore`。
- `promptTemplate`：静态资产名（不含 `.md`），如 `triggers/ops-alert`；项目/用户
  `prompts/` 可覆盖打包模板。缺失模板告警并回退原始提示。
- 模板变量：`{{source}}`、`{{id}}`、`{{title}}`、`{{prompt}}`、`{{event}}`、
  `{{level}}`、`{{tags}}`、`{{mentions}}`、`{{chatId}}`、`{{chatType}}`、
  `{{userId}}`、`{{messageId}}`、`{{metadata}}`（pretty JSON）、`{{receivedAt}}`。
- `reply`：`origin`（默认回复原飞书消息/群）、`none`（静默）或 `notify`（经
  [Notify 渠道](/projects/dsh-pi/usage/events/notify/)发送 `task-reply`）。
- 命中任务带上 `metadata.triggerId`；`/dsh config` 报告规则数、默认动作与模板目录。

## `/events` 仪表板

`/events` 打开事件面板：

- **Sources**：当前入站事件源状态（started / warning / failed 及原因）。
- **Trigger routing**：规则数/启用数、默认动作、每条规则的 action/reply/template
  来源与条件摘要；可进入规则详情。
- **Task queue**：最近 60 条持久化任务（state、source、标题/提示、尝试次数、过期、
  tags/mentions、reply target、metadata）；可打开任务详情。
- 底部动作：**Refresh** 与 **Configure sources & hooks**（进入设置面板）。

## `/settings events`（或 `/events settings`）

编辑并保存：

- 飞书长连接：开关、App ID、App Secret 引用、允许会话列表；
- 触发器默认动作（`enqueue`/`ignore`，立即生效）；
- Hooks 开关、按事件过滤（`session-start`、`pre-tool`、`post-tool`、`turn-end`）；
- Hook 文件状态与 **Trust hook files** / **Clear hook trust**（立即生效）；
- 快速入口到事件触发器与任务概览。

事件源与 Hook 监听器变更保存后在下次宿主机重启生效；App Secret 仅经
`feishuAppSecretEnv` 凭据引用存储，不写入 profile 或日志。

## Hooks 与自定义工具信任

| 命令 | 作用 |
| --- | --- |
| `/hooks [status\|trust\|untrust]` | 查看 `.dsh-pi/hooks.json` 或用户 hooks 文件、记录文件哈希以信任、撤销信任 |
| `/tools [list\|status\|trust\|untrust\|reload]` | 查看/信任 `.dsh-pi/tools/*.js` 自定义工具，编辑后需重新信任 |
| `hooks: true` / `customTools: true` | profile 配置中启用监听器/加载器；还需 `/hooks trust` / `/tools trust` |

Hook 默认超时 `10000 ms`（最大 `60000`）、输出上限 `64000` 字符；`pre-tool` 退出码
`hookDenyExitCode`（默认 2）拒绝工具调用。详见
[CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)。

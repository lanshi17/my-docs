---
title: 飞书长连接任务
sidebar_label: 飞书长连接任务
---

# 飞书长连接任务

飞书自建应用通过官方 SDK 的 WebSocket 长连接接收事件；只需要 App ID 与 App Secret，
不需要公网地址、隧道、回调路径、Encrypt Key 或 Verification Token。

## 配置

在飞书应用控制台启用「使用长连接接收事件」，然后配置 `dsh-pi` 行：

```yaml
- id: dsh-pi
  config:
    feishuEvents: true
    feishuAppId: cli_xxxxxxxxxxxx
    feishuAppSecretEnv: DSH_PI_FEISHU_APP_SECRET
    feishuAllowedChats: []
```

App Secret 可在 `/settings events` 的掩码字段保存到 DSH 加密凭据库，或导出
`DSH_PI_FEISHU_APP_SECRET` 环境变量；App ID 也可用 `DSH_PI_FEISHU_APP_ID`。
启动成功时终端提示 `Feishu long connection ready`；缺少凭据时上报警告
`no-credentials`，不影响宿主激活。

## 触发规则

- 处理 `im.message.receive_v1` 文本消息；事件按 id 去重，非文本事件忽略。
- 群聊 @ 提及与用户私聊会触发任务。
- notify 自动创建的运维告警群中，**机器人/应用发送者**的消息无需 @ 即触发；普通
  人类群聊仍需 @，除非 chat id 在 `feishuAllowedChats` 中。
- 非空 `feishuAllowedChats` 会限制只允许列表中的 chat id；私聊仍受其过滤影响。
- 入队前由[声明式触发器](/projects/dsh-pi/usage/events/triggers/)按来源、事件、
  群聊类型、标题检查等条件决定是否 `enqueue`/`ignore`。

## 持久化与回复

- 事件任务进入共享 `TaskQueue`（`inbound_tasks` / `inbound_task_dedupe`），重启后
  至少一次补投，24 小时过期。
- 完成后 `ReplyRouter` 使用 `feishuAppId` 与 `feishuAppSecretEnv` 回复原消息
  （`im/v1/messages/:message_id/reply`）或原群（`receive_id_type=chat_id`）；
  tenant access token 按 App 凭据缓存。
- 回复失败只记录日志，不当作普通任务通知广播。
- 可在 `/events` 查看最近任务状态，或在 `/settings events` 编辑开关、App ID、
  App Secret 引用与允许会话；源配置保存后需宿主机重启生效。

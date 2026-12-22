---
title: Notify 渠道
sidebar_label: Notify 渠道
---

# Notify 渠道

Notify 渠道用于把任务完成通知和 `task-reply` 回复发送给 notification-hub 的
`POST /notify` 接口。

## 配置

在 `/settings notify` 或 `dsh-pi` 配置行设置：

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `notifyWebhookUrl` | 空 | HTTPS，或回环 HTTP；不能包含凭据、查询串或 fragment；空表示禁用 |
| `notifyWebhookTokenEnv` | `DSH_PI_NOTIFY_WEBHOOK_TOKEN` | 凭据引用；面板可存储或轮换加密 token，已存值优先于环境变量 |
| `notifyWebhookTimeoutMs` | `10000` | 单次发送网络超时（100–60000 ms） |

在 `/settings notify` 面板中可编辑 URL、凭据引用、token 并执行 **Send test
notification**，显示 HTTP 状态与 request id。

## 任务完成通知

将 `/settings` 的 **Task notifications** 切为 `notify` 后，每轮结束发送：

```json
{
  "title": "<会话标题>",
  "content": "<最终回答，截断到 5000 字符上限>",
  "level": "info",
  "tags": ["turn-complete"],
  "metadata": {"workspace": "<工作区路径>"}
}
```

- 请求使用 `Authorization: Bearer <token>`。
- 发送失败只记录一条警告，不会阻塞或使轮次失败。
- 不会携带工具参数或凭据；仅包含会话标题、工作区、完成标记与最终回答。

## 与 ReplyRouter 的关系

触发器规则设置 `reply: notify` 时，任务完成会经同一 Notify 渠道发送
`task-reply` 通知；metadata 携带 task id、source 与 outcome。未配置 URL 或 token
时该回复失败并记录日志，不会退化为普通任务通知广播。触发器字段见
[触发器与事件面板](/projects/dsh-pi/usage/events/triggers/)。

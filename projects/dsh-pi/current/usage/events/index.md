---
title: 事件与通知总览
sidebar_label: 事件与通知总览
---

# 事件与通知总览

`dsh-pi` 把外部事件接入当前聊天，并用同一套任务队列与回复路由回传结果。当前版本
的事件面由三个部分组成：

| 能力 | 入口/配置 | 详细说明 |
| --- | --- | --- |
| 出站任务通知 | `/settings notify`、`notifyWebhookUrl`、`notifyWebhookTokenEnv` | [Notify 渠道](/projects/dsh-pi/usage/events/notify/) |
| 飞书长连接入站任务与回复 | `/settings events`、`feishuEvents`、`feishuAppId`、`feishuAppSecretEnv` | [飞书长连接任务](/projects/dsh-pi/usage/events/feishu/) |
| 声明式触发器、持久化队列与 `/events` | `triggers`、`triggersDefaultAction`、`/events`、`/hooks` | [触发器与事件面板](/projects/dsh-pi/usage/events/triggers/) |

> 本地入站 Webhook 接收端、MagicPush Webhook 渠道、Notify WebSocket 触发器和
> 飞书 HTTP 回调传输已移除；跨设备/外部触发统一走飞书长连接和 notification-hub
> `/notify` 渠道，不开放本地回调端口。

## 运行模型

- 事件源由 host-owned inbound service 管理，独立于终端会话启动；headless/RPC/ACP
  进程中也会保持运行并把任务排入 SQLite 队列，等待下一个聊天挂载后消费。
- 任务进入共享 `TaskQueue`（`inbound_tasks` / `inbound_task_dedupe`）：跨重启保留、
  24 小时过期、至少一次补投、委托重试与 dedupe。
- `ReplyRouter` 把完成结果送回来源：飞书任务回复原消息/群；`reply: notify` 规则经
  Notify 渠道发送 `task-reply`；无回复目标的任务保持静默；失败仅记录日志，不广播。
- 终端面板 `/events` 展示事件源状态、触发器规则与任务列表；`/settings events`
  配置飞书长连接、默认动作与 Hooks。具体字段见各子页面。

---
id: index
title: Notification Hub
slug: /
---

# Notification Hub

Notification Hub is a lightweight unified notification gateway for personal
projects. Services call one authenticated `POST /notify` endpoint; the gateway
handles validation, rate limiting, preset/level routing, delivery results, and
fan-out to WxPusher, Feishu, WeCom, generic Webhooks, and an in-process
WebSocket channel.

- [Usage guide](/projects/notification-hub/usage/)
- [API endpoint](https://notify.lanshi.dev)
- [Health check](https://notify.lanshi.dev/health)

## Quick start

```bash
curl -sS -X POST https://notify.lanshi.dev/notify \
  -H "Authorization: Bearer $NOTIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -H "User-Agent: notification-hub-client/1.0" \
  -d '{
    "title": "训练任务完成",
    "content": "LLM Fine-tuning completed",
    "level": "success",
    "channel": "default",
    "tags": ["training", "llm"],
    "mentions": ["alice"],
    "metadata": {"project": "research-agent", "job_id": "12345"}
  }'
```

## Highlights

- Single `POST /notify` contract with `title`, `content`, `level`, `channel`,
  `tags`, `mentions`, `metadata`, `type`, and optional `actions`.
- Preset groups and level-based routing from YAML configuration.
- Channel adapters: WxPusher, Feishu bot, WeCom bot, generic Webhook, and
  WebSocket (`/ws`) for real-time subscribers.
- Confirm/cancel action links with persistent result lookup and signed
  `callback_url` callbacks.
- Token auth, per-IP/per-token rate limits, SSRF validation, and log redaction.

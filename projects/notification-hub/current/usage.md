---
id: usage
title: 使用指南
sidebar_label: 使用指南
---

# Notification Hub 使用指南

Notification Hub 是面向个人开发者的统一通知分发服务。业务服务只需调用一个
`POST /notify`，由网关完成 Token 认证、限流、请求校验、按渠道/等级路由，
并发送到 WxPusher、飞书机器人、企业微信机器人、通用 Webhook 以及网关内置的
WebSocket 实时通道。

- 线上地址：[https://notify.lanshi.dev](https://notify.lanshi.dev)
- 健康检查：[https://notify.lanshi.dev/health](https://notify.lanshi.dev/health)
- 部署形态：单容器（MagicPush + 薄网关），SQLite 持久化，无 Redis / 消息队列

## 1. 快速上手

### 1.1 准备凭证

向通知服务管理员获取 `NOTIFY_TOKEN`（至少 16 位随机串），或从 Railway
Variables 读取。业务服务只需配置：

```bash
NOTIFY_TOKEN=<your-notify-token>
PUBLIC_BASE_URL=https://notify.lanshi.dev
```

> `NOTIFY_TOKEN` 同时用于 `/notify`、`/notify/actions/:id` 查询以及 `/ws`
> WebSocket 握手。不要把 Token 写进代码或提交到仓库。

### 1.2 发送第一条通知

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

成功响应示例：

```json
{
  "accepted": true,
  "delivered": true,
  "request_id": "d0b4...",
  "level": "success",
  "channel": "default",
  "results": [
    {
      "channel": "feishu",
      "channel_id": 2,
      "provider": "feishu",
      "success": true,
      "delivered": true,
      "message_id": "xxx",
      "log_id": 42,
      "error": null
    }
  ],
  "summary": {"total": 1, "succeeded": 1, "failed": 0},
  "timestamp": "2026-12-21T12:00:00.000Z"
}
```

判定成功必须同时满足 **HTTP 200** 且 **`delivered == true`**；`accepted`
只表示请求被网关接收。

### 1.3 Python 客户端

复制仓库中的 `examples/notify_client.py` 到业务项目（仅依赖 Python 标准库）：

```python
from notify_client import send_notification

result = send_notification(
    title="训练任务完成",
    content="LLM Fine-tuning completed",
    level="success",
    channel="default",
    tags=["training", "llm"],
    mentions=["alice", "all"],
    metadata={"project": "research-agent", "job_id": "12345"},
)

if not (result["status"] == 200 and result["delivered"]):
    print("notify failed:", result["body"])
```

## 2. 请求契约

### 2.1 请求字段

`POST /notify`，`Content-Type: application/json`。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | string | 是 | 标题，≤200 字符 |
| `content` | string | 是 | 内容，≤5000 字符 |
| `level` | string | 否 | `info`（默认）/`success`/`warning`/`error`；未传 `channel` 时按等级路由 |
| `channel` | string | 否 | 预设组名或渠道别名/渠道名；`auto` 等价于未传；未知值返回 400 |
| `tags` | string[] | 否 | ≤20 项，每项 ≤50 字符 |
| `mentions` | string[] | 否 | @ 提及目标，≤20 项，每项 ≤100 字符；可填用户 ID/名称/`all`，前导 `@` 可省略 |
| `metadata` | object | 否 | 扩展信息，序列化后 ≤4096 字节 |
| `type` | string | 否 | `text`（默认）/`markdown`/`html`，透传给 MagicPush 决定渠道消息格式 |
| `actions` | boolean / string[] | 否 | 开启确认/取消回传：`true` 等同 `["confirm","cancel"]`，也可只传其中一项 |
| `action_ttl_seconds` | integer | 否 | 操作链接有效期，60–604800 秒，默认 `86400`（24 小时） |
| `callback_url` | string | 否 | 仅配合 `actions` 使用，操作结果确定后发送签名回调 |

其他限制：

- 请求体 ≤64KB（`NOTIFY_MAX_BODY_BYTES`）
- 仅接受 `application/json`，拒绝未知顶层字段
- 默认按 Token 60 次/分钟、按 IP 120 次/分钟限流（内存固定窗口，单实例）
- `metadata`、`tags`、`mentions` 不会被静默丢弃；第三方渠道不消费
  `tags`/`metadata`，但 WebSocket 通道会在消息 JSON 中携带

### 2.2 `mentions` 行为

- 值可带或不带前导 `@`：`"alice"` 与 `"@alice"` 等价。
- 飞书 `text`：`<at user_id="...">@...</at>`；`all` 渲染为 `所有人`
- 飞书 `markdown`：`<at id=...></at>`；`all` 渲染为 `<at id=all></at>`
- 企业微信 `markdown`：`<@...>`
- 飞书 `html` 会被上游剥离 HTML 标签，因此该模式及其他渠道使用纯文本 `@...`
- 第三方渠道的提及会加在正文开头：`@alice @all\n\n<content>`
- WebSocket 通道不修改 `content`，在消息 JSON 的 `mentions` 数组中返回原值

### 2.3 渠道路由

路由规则由 `config/channels.yaml` 定义：

```yaml
default_preset: default

presets:
  default: [feishu]
  all: [wxpusher, feishu, wecom]
  critical: [wxpusher, feishu]
  websocket: [websocket]
  webhook-multi: [webhook, webhook2]

level_routes:
  info: [feishu]
  success: [feishu]
  warning: [feishu]
  error: [feishu]
```

- 显式 `channel`：先匹配 `presets`，否则视为渠道别名或 MagicPush 渠道名
- 未传 `channel` 或传 `auto`：优先使用 `level_routes[level]`，否则 `default_preset`
- 预设/等级路由中的渠道必须全部可用且发送成功，否则返回 `delivered=false`
- `websocket` 是网关本地渠道，不写入 MagicPush；其余类型在启动时与 MagicPush
  SQLite 幂等同步

### 2.4 支持的渠道类型

| `type` | 说明 | 必要配置 |
|---|---|---|
| `wxpusher` | WxPusher 标准推送 / 极简 SPT 推送 | `appToken` + `uids`/`topicIds`，或 `mode: spt` + `spt`/`sptList` |
| `feishu` | 飞书群自定义机器人 | `webhookUrl`（必须 `open.feishu.cn`），可选 `secret` |
| `wecom` | 企业微信群机器人 | `key`（机器人 key 或完整 webhook 地址） |
| `webhook` | 通用 Webhook（POST JSON，可模板） | `url`（仅公网 https），可选 `method`/`headers`/`bodyTemplate` |
| `websocket` | 网关内置 WebSocket 实时通道 | 无（由网关直接广播） |

通用 Webhook 的 `bodyTemplate` 支持变量 `{{title}}`、`{{content}}`、
`{{type}}`、`{{timestamp}}`；`mentions` 渲染后会进入 `{{content}}`。

## 3. WebSocket 实时通道

### 3.1 连接

```text
wss://notify.lanshi.dev/ws?token=$NOTIFY_TOKEN
```

- 也支持 `Authorization: Bearer <token>` 或 `X-Notify-Token` 请求头
  （浏览器原生 WebSocket 不能设置自定义头，使用 query token）
- 可选 `&channel=websocket` 只订阅指定 WebSocket 渠道（渠道别名或 `name`）；
  不传则接收所有 WebSocket 渠道的通知
- 并发连接上限由 `WS_MAX_CLIENTS` 控制（默认 100），超限握手返回 503
- 握手复用 IP 限流；错误 Token 返回 401，未知渠道过滤返回 400

### 3.2 消息协议

连接建立后服务端发送：

```json
{
  "event": "connected",
  "client_id": "0f7e...",
  "channel_filter": null,
  "timestamp": "2026-12-21T12:00:00.000Z"
}
```

通知到达时推送：

```json
{
  "event": "notification",
  "id": "f72a97ff-16cf-40fe-8406-a92692834d4f",
  "request_id": "d0b4...",
  "channel": "websocket",
  "title": "训练任务完成",
  "content": "LLM Fine-tuning completed",
  "level": "success",
  "type": "markdown",
  "tags": ["training"],
  "mentions": ["alice", "all"],
  "metadata": {"job": 42},
  "timestamp": "2026-12-21T12:00:00.000Z"
}
```

客户端可发送 `{"event":"ping"}` 获得 `{"event":"pong","timestamp":"..."}`；
服务端也会按 `WS_HEARTBEAT_MS`（默认 30000ms，`0` 关闭）发送 WebSocket
ping 帧清理失效连接。

- 没有在线订阅者（或没有匹配过滤条件的订阅者）时，该渠道返回失败
  `error: "没有在线的 WebSocket 订阅者"`，`/notify` 返回 HTTP 424
- WebSocket 为进程内单实例广播、内存态、不持久化；重连不会补发离线通知
- 单条出站消息受 5000 字符正文限制；慢连接积压超过 1MB 会被断开
- 响应中 `provider` 为 `websocket`、`channel_id`/`log_id` 为 `null`，
  `message_id` 为本次投递事件 UUID

### 3.3 客户端示例

```js
const ws = new WebSocket(
  `wss://notify.lanshi.dev/ws?token=${encodeURIComponent(token)}&channel=websocket`
);

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.event === "notification") {
    console.log(msg.channel, msg.title, msg.content, msg.mentions);
  }
};
```

## 4. 确认/取消操作与回调

### 4.1 操作链接

请求增加 `"actions": true` 后，网关会：

1. 生成一次性签名操作链接（`确认` / `取消`），附加到通知正文末尾，强制以
   `markdown` 发送
2. 将操作记录保存到持久化 SQLite（默认 `/app/server/data/notify_actions.db`）
3. 在 `/notify` 响应中返回 `action` 对象
4. 用户点击 `GET /action/<id>/confirm?t=<token>` 或
   `GET /action/<id>/cancel?t=<token>`，网关记录结果并返回 HTML 页面
5. 业务服务用 `GET /notify/actions/<id>`（Bearer Token 认证）查询结果
6. 如提供 `callback_url`，结果确定后向该地址发送带 HMAC 签名的回调

```bash
curl -sS -X POST https://notify.lanshi.dev/notify \
  -H "Authorization: Bearer $NOTIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "是否继续执行任务？",
    "content": "任务 #12345 等待确认，5 分钟后自动超时。",
    "level": "warning",
    "actions": true,
    "action_ttl_seconds": 600,
    "callback_url": "https://your-service.example.com/hooks/notify"
  }'
```

响应中的 `action`：

```json
{
  "id": "8f0f0e70-...",
  "status": "pending",
  "expires_at": "2026-12-21T12:10:00.000Z",
  "links": {
    "confirm": "https://notify.lanshi.dev/action/8f0f0e70-.../confirm?t=...",
    "cancel": "https://notify.lanshi.dev/action/8f0f0e70-.../cancel?t=..."
  },
  "callback": {
    "configured": true,
    "status": "pending",
    "attempts": 0,
    "delivered_at": null,
    "last_error": null,
    "next_attempt_at": null
  }
}
```

查询结果：

```bash
curl -sS https://notify.lanshi.dev/notify/actions/8f0f0e70-... \
  -H "Authorization: Bearer $NOTIFY_TOKEN"
```

`status` 取值：`pending`、`confirmed`、`cancelled`、`expired`。操作链接为
一次性凭证，请勿转发；重复点击不会改变已处理结果；操作记录保留 7 天后清理。

### 4.2 签名回调

`callback_url` 仅允许公网 `https://` 地址（本地测试需显式开启
`ALLOW_INSECURE_WEBHOOKS=true` 与 `WEBHOOK_ALLOW_PRIVATE=true`），请求时与每次
实际发送前都会重新做 DNS 校验，连接固定到校验通过的 IP，**不跟随重定向**。

回调请求：

```http
POST <callback_url>
Content-Type: application/json
User-Agent: notification-hub-callback/1.0
X-Notify-Event: notify.action
X-Notify-Action-Id: 8f0f0e70-...
X-Notify-Timestamp: 1797682000
X-Notify-Signature: sha256=<hex>
X-Notify-Attempt: 1
```

请求体：

```json
{
  "event": "notify.action",
  "action": {
    "id": "8f0f0e70-...",
    "request_id": "d0b4...",
    "title": "是否继续执行任务？",
    "level": "warning",
    "channel": "default",
    "status": "confirmed",
    "decision": "confirm",
    "created_at": "...",
    "expires_at": "...",
    "decided_at": "..."
  },
  "timestamp": "2026-12-21T12:02:00.000Z"
}
```

签名算法：`hex HMAC-SHA256(secret, X-Notify-Timestamp + "." + rawBody)`，放在
`X-Notify-Signature: sha256=<hex>` 中。签名密钥由 `CALLBACK_SIGNING_SECRET`
提供，未设置时回退到 `NOTIFY_TOKEN`。结果确定后异步发送，最多尝试 3 次
（失败间隔约 1s、5s）；SSRF 校验失败直接标记 `failed`，不重试。接收端应使用
`action.id` 做幂等处理。

## 5. 响应与错误处理

| HTTP 状态 | 含义 |
|---|---|
| `200` | 全部目标渠道发送成功，`delivered=true` |
| `424` | 请求已接收但至少一个渠道失败，`delivered=false`，`results[].error` 给出原因 |
| `400` | 参数/字段/渠道校验失败，请求未执行 |
| `401` | Token 无效或缺失 |
| `413` | 请求体超过 64KB |
| `415` | Content-Type 或 Content-Encoding 不支持 |
| `429` | 触发限流，按 `Retry-After` 退避 |
| `503` | 服务未完成初始化、未配置 Token、操作存储不可用或没有可用渠道 |

建议业务侧把通知作为旁路能力：设置 5–10 秒超时，失败只记录日志，不阻塞主流程。
客户端需设置自定义 `User-Agent`（示例已设置），否则默认 Python UA 可能被
Cloudflare WAF 拦截为 Error 1010。

## 6. 部署与配置

### 6.1 Railway（线上）

- 项目：`notification-hub`，服务：`notification-hub`
- 构建：仓库内 `Dockerfile`（`FROM magiccode1412/magicpush:1.16.0` + 网关）
- 健康检查：`/health`
- Volume：`/app/server/data`（保存 MagicPush 数据库、操作记录与 WAL）
- 域名：`notify.lanshi.dev`

核心环境变量：

| 变量 | 说明 |
|---|---|
| `NOTIFY_TOKEN` | 统一通知 Token（≥16 位随机串） |
| `CALLBACK_SIGNING_SECRET` | 回调 HMAC 密钥（可选，未设置回退到 `NOTIFY_TOKEN`） |
| `PUBLIC_BASE_URL` | 对外地址，默认 `https://notify.lanshi.dev` |
| `ACTION_DB_PATH` | 操作记录 SQLite 路径（可选） |
| `ADMIN_USERNAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | MagicPush 管理员账号 |
| `JWT_SECRET` | MagicPush JWT 密钥 |
| `LOG_LEVEL` | 建议 `warn` |
| `TRUST_PROXY` | `1`（单层边缘代理） |
| `WS_MAX_CLIENTS` / `WS_HEARTBEAT_MS` | WebSocket 最大连接数（默认 100）/ 心跳毫秒（默认 30000） |

各渠道凭证：

- `WXPUSHER_*`：`WXPUSHER_MODE`、`WXPUSHER_APP_TOKEN`、`WXPUSHER_UIDS` /
  `WXPUSHER_TOPIC_IDS` 或 `WXPUSHER_SPT` / `WXPUSHER_SPT_LIST`
- `FEISHU_WEBHOOK_URL`、`FEISHU_WEBHOOK_SECRET`（可选）
- `WECOM_BOT_KEY`
- `GENERIC_WEBHOOK_URL`、`GENERIC_WEBHOOK_AUTH`（可选）、`GENERIC_WEBHOOK2_URL`（可选）

未填写凭证的渠道会被安全跳过，在 `/health` 的 `channels.states` 中显示
`skipped` 或 `invalid` 及原因，不会导致服务启动失败。

### 6.2 Docker Compose（本地/服务器）

```bash
cp .env.example .env
# 编辑 .env：填写 NOTIFY_TOKEN、ADMIN_*、JWT_SECRET、渠道凭证
./scripts/start.sh
./scripts/test.sh
./scripts/stop.sh
```

默认监听 `http://127.0.0.1:8080`（`HOST_PORT` 可改）。修改
`config/channels.yaml` 后重启服务即可生效。

## 7. 运维与排障

- 健康检查：`GET /health`，返回 MagicPush 状态、各渠道状态与原因、配置路径、
  WebSocket 连接统计；MagicPush 未就绪时返回 503
- 查看日志：Railway 日志或 `docker compose logs -f notification-hub`（网关 JSON
  日志）；MagicPush 文件日志在容器 `/app/server/logs`
- 备份：备份 `data/push_service.db`（及同目录 WAL 文件，建议先停容器再复制）
- 轮换令牌：更新 `NOTIFY_TOKEN` 后重部署即可，旧 Token 立即失效
- 常见问题：
  - `/notify` 返回 503 `没有可用的通知渠道`：查看 `/health` 的
    `channels.states` 与 `provisioning.error`，通常是缺少对应环境变量或管理员登录失败
  - 第三方发送失败：检查服务器出口能否访问对应平台，`results[].error` 会给出平台返回原因
  - WebSocket 返回 424 `没有在线的 WebSocket 订阅者`：确认订阅端已连接且
    `channel` 过滤条件与通知目标渠道一致
  - 自定义域名证书未就绪：等待证书签发，确认 DNS 指向且无冲突记录

## 8. 安全设计

- **Token 认证**：`/notify`、`/notify/actions/:id` 与 `/ws` 握手均使用常量时间比较；
  未配置 `NOTIFY_TOKEN` 时拒绝请求
- **限流**：按 IP 与 Token 双重固定窗口限流，返回 429 与 `Retry-After`
- **大小限制**：请求体 64KB、`title` 200 字符、`content` 5000 字符、
  `metadata` 4KB、`tags` 20 项、`mentions` 20 项（每项 100 字符）
- **SSRF 防护**：渠道配置与 `callback_url` 仅允许 https 公网地址，拒绝内网/
  回环/链路本地/保留地址与非法主机名，禁止 URL 含账号密码；飞书/企业微信强制官方域名
- **日志脱敏**：网关日志对 Token/密钥/URL 查询参数做脱敏；不记录请求体
- **操作链接**：带 256 位随机 token 的能力 URL，数据库只保存 token 的 SHA-256 哈希；
  默认 24 小时过期、单次有效
- **WebSocket**：握手复用 IP 限流与全局连接数上限；不接收客户端通知内容（仅处理
  `ping`）；慢连接积压超过 1MB 会被断开；网关不记录 URL 查询参数

## 9. 相关文件

- `services/notification-hub/README.md`：完整仓库说明与部署细节
- `services/notification-hub/config/channels.example.yaml`：渠道与路由模板
- `services/notification-hub/examples/notify_client.py`：Python 客户端
- `services/notification-hub/examples/notify.py` / `notify.sh`：调用示例
- `services/notification-hub/examples/callback_receiver.py`：签名回调接收端示例
- `services/notification-hub/gateway/test/`：网关单元测试

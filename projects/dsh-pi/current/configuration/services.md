---
title: OCR、搜索、记忆与裁判
sidebar_label: OCR、搜索、记忆与裁判
---

# OCR、搜索、记忆与裁判

## 文档 OCR

模型可调用 `dsh_ocr`（先要求把工作区文件送交选定服务，识别文本进入对话）。
DeepSeek 支持 PDF、Word、PowerPoint 与常见图片，单文件 100 MiB / 1000 页；
`purpose` 默认 `text_recognition`，`rich_layout_recognition` 请求页面布局/坐标。
`/provider ocr`、`/settings ocr`、`/dsh ocr` 可实时配置。

| 供应商/预设 | 端点与密钥 | 说明 |
| --- | --- | --- |
| `ocrProvider: auto` | 优先当前 DeepSeek API 原生 OCR；缺凭据/非 DeepSeek 时回退 MinerU 再 PaddleOCR | 请求前选择供应商，不跨供应商重试 |
| `native` | DeepSeek 路由凭据 | 使用当前 DeepSeek 连接 |
| MinerU `custom` | `ocrMineruEndpoint`（如本机 `/file_parse`），可选 `ocrMineruApiKeyEnv` | 自建/兼容端点，multipart 同步 Markdown |
| MinerU `precise` | `https://mineru.net/api/v4/...`，需 `MINERU_API_KEY` | 上传签名 URL → 轮询 batch → 取 `full.md`；200 MB / 200 页 |
| MinerU `agent` | `https://mineru.net/api/v1/agent/...` | 免 token，IP 限流；10 MiB / 20 页 |
| Paddle `custom` | `ocrPaddleEndpoint`（`/layout-parsing` 或 `/ocr`），可选 `ocrPaddleApiKeyEnv` | 自建 PaddleOCR |
| Paddle `cloud` | `https://paddleocr.aistudio-app.com/api/v2/ocr/jobs`，需 `PADDLEOCR_API_KEY` | PaddleOCR-VL 云端 jobs API |

`ocrProvider: off` 移除 `dsh_ocr`。端点要求 HTTPS（回环 HTTP 例外），不要在端点
URL 中嵌入凭据、查询串或 fragment。

## Web Search

DSH 的 `web_search` 工具默认优先模型 provider 原生搜索；当 DeepSeek key 缺失或
显式覆盖时，bundle 默认使用 `dsh-pi-public` 回退 provider：

`exa` → `tavily` → `serpapi` → `semantic-scholar` → `openalex` → `startpage` →
`duckduckgo` → `ecosia` → `google` → `mojeek` → `bing`（Bing RSS 最后回退）。

`/provider search`、`/settings search` 或 `/dsh search` 可切换 DSH `web.searchProvider`、
调整引擎顺序并保存加密 API Key（`EXA_API_KEY`、`TAVILY_API_KEY`、
`SERPAPI_API_KEY`、`SEMANTIC_SCHOLAR_API_KEY`、`OPENALEX_API_KEY`）；`webSearchEngines`
可用 `webSearchOpenAlexMailto` 提供 polite pool 联系方式。`webSearch: false` 禁用回退，
`webSearchGuidance: true` 注入“优先原生搜索，其次 `web_search` 并引用来源”的提示。

## 记忆与向量搜索

- 项目/用户 `memory.jsonl` 注入为 `<dsh-pi-memory>` 段落，由 `/dsh memory` 与
  `dsh_memory` 工具维护；按最新优先上限截断、每 500 条裁剪、写入时脱敏。
- `change` 支持精确词匹配；向量混合搜索由 `memoryEmbeddingProvider` 控制：
  `local`（默认，离线确定性特征哈希 embedding）、`remote`（OpenAI 兼容
  `/embeddings`，需 `memoryEmbeddingEndpoint`、`memoryEmbeddingModel`、
  `memoryEmbeddingApiKeyEnv`）或 `off`。
- 向量缓存位于派生目录，按文件内容寻址重建；JSONL 是唯一事实源。阈值
  `memoryEmbeddingMinScore` 默认 0.25，超时 `10000 ms`。远端模式会把记忆文本发送到
  配置的 endpoint。

## TypeSafe Judge

TypeSafe System One 处理两类打断：权限审批与选择问题。`/settings` → **TypeSafe**
或 `/settings typesafe` 配置。

- `typesafe: auto`（默认）：当配置了 `opencode-zen`、`opencode-go` 或 `antdigital`
  provider 路由时，自动启用对应免费 System One 模型（`jev-1.13-free` /
  `lingdt-decision-1.0`，需要各自 API key）；无路由则保持关闭。
- 显式 `true` 强制使用 `typesafeBaseUrl`/`typesafeModel`/`typesafeApiKeyEnv`（默认
  `https://api.typesafe.ai`、`jev-latest`、`TYPESAFE_API_KEY`）；`false` 禁用。
- `typesafeApprovals` / `typesafeQuestions` 可独立关掉审批或问题自动裁判；阈值默认
  0.9 / 0.8；单次超时 10000 ms。
- **fail-open**：缺 key、端点不可达、响应损坏或超时都调用 `next()`，由人回答，
  与未启用一致；不会写进 transcript。
- `/dsh judge on|off|status` 在进程内覆盖开关并查看当前来源与计数。

## 自进化服务（opt-in）

`evolution: true` 启用 `/dsh evolve`、模型可调用 `dsh_evolve` 与后台循环：

- `evolutionServicePath` / `SKILL_REGISTRY_HOME` 指向 SkillRegistry checkout；其 CLI
  负责候选 staging（`evolution stage`）、独立决定（`evolution decide`）、技能
  materialization、回滚和信号。
- 目标：内置 `prompts/*.md`（可被项目/用户 `.dsh-pi/prompts/*.md` 覆盖）、提示命令、
  已发布到 SkillRegistry 且本地一致的技能。
- `evolutionOptimizerCommand` 为空时用当前会话路由的 `ctx.llm.stream()` 生成候选；
  `evolutionEvaluatorCommand` 可做本地评估；`evolutionAuto` 控制后台循环，
  `evolutionAutoApprove` 只在后台循环且评估通过后生效。
- 模型工具不能批准、应用或回滚；人工用 `/dsh evolve approve|apply|rollback`。完整
  流程见
  [FEATURES.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/FEATURES.md)。

## DeepSeek Responses / Anthropic 扩展

Responses 路由支持 `responsesMedia`（`auto`/`ocr`/`off`）、`responsesFilePurpose`
（`text_recognition`/`rich_layout_recognition`）、`responsesWebSearch`
（`auto`/`external`/`native`/`off`）、`responsesToolSearch`、`responsesCustomPatch`；
Anthropic Messages 路由支持 `anthropicMedia`、`anthropicFilePurpose`、
`anthropicWebSearch`、`anthropicDeferLoading`、`anthropicSafetyCheck`（`low`/`high`）、
`anthropicTitle`。它们只在对应官方接口支持的模型上生效；附件上传通过 Files API，
有 24 小时有效期与计费/解析成本。

## 传输恢复与重试

- `transportRecoveryRetries`（默认 3）/`transportRecoveryDelayMs`（12000）：对
  `TRANSPORT`、`TIMEOUT`、`STREAM_CLOSED` 快速重试耗尽后的慢退避重试；0 关闭。
- `queueWaitRetries`（默认 4）/`queueWaitDelayMs`（20000）/`queueWaitMaxDelayMs`
  （300000）：对 HTTP 429/503 与 provider `overloaded_error` 的 `RATE_LIMIT`/`SERVER`
  队列等待，遵循 `Retry-After`，等待可被轮次取消。

---
title: dsh-pi 插件配置
sidebar_label: dsh-pi 插件配置
---

# dsh-pi 插件配置

profile 的 `cordis.patch.yml` 中 `- id: dsh-pi` 行的 `config` 可设置以下键（完整
schema 与嵌套默认值以
[CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)
为准）。

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `persona` / `personaText` | `true` / 打包文本 | 注入工作风格；`personaText` 为空时用 `prompts/persona.md` |
| `rules` / `memory` / `skills` | `true` | 注入项目/用户规则、精选记忆、内置技能 |
| `advisor` | `false` | 启动第二模型审阅器，`/dsh advisor on\|off` 运行期切换 |
| `orchestration` | `true` | 结构化决策/委托/评估；`false` 回到原始 DSH 工具面 |
| `delegationBudget` | `12` | 每用户请求最多新增 assignment（1–256） |
| `swarm` | 禁用 | 有界准入：`enabled: false`，并发/队列/内存池/缓冲等嵌套字段 |
| `hooks` / `customTools` | `false` | 启用 `.dsh-pi/hooks.json` / `.dsh-pi/tools/*.js`（仍需 trust） |
| `lsp` / `dap` / `security` / `browser` | `false` | 按需注册 LSP、DAP、安全扫描与浏览器工具 |
| `webSearch` / `webSearchGuidance` | `true` | 注册 `dsh-pi-public` 回退搜索 provider 与提示引导 |
| `webSearchEndpoint` | `https://www.bing.com/search` | Bing RSS 最终回退端点 |
| `webSearchEngines` | 11 个引擎 | `exa`、`tavily`、`serpapi`、`semantic-scholar`、`openalex`、`startpage`、`duckduckgo`、`ecosia`、`google`、`mojeek`、`bing` |
| `webSearchOpenAlexMailto` | 未设置 | OpenAlex polite pool 联系邮箱（回退 `OPENALEX_MAILTO`） |
| `collab` | `false` | 启用 `/collab` 回环只读 HTTP/SSE 查看器 |
| `background` | 发布 profile 中 `true` | 启用 `/bg` 后台 shell 命令 |
| `notifyWebhookUrl` | `''` | Notify 渠道 URL（HTTPS 或回环 HTTP） |
| `notifyWebhookTokenEnv` | `DSH_PI_NOTIFY_WEBHOOK_TOKEN` | Notify bearer token 的凭据引用 |
| `notifyWebhookTimeoutMs` | `10000` | Notify 单次发送超时 ms |
| `triggers` / `triggersDefaultAction` | `[]` / `enqueue` | 声明式入站规则与未命中动作 |
| `feishuEvents` / `feishuAppId` / `feishuAppSecretEnv` / `feishuAllowedChats` | `false` / 未设置 / `DSH_PI_FEISHU_APP_SECRET` / `[]` | 飞书长连接事件源与回复凭据 |
| `typesafe` / `typesafeApprovals` / `typesafeQuestions` | `auto` / `true` / `true` | TypeSafe judge 总开关及审批/问题分流 |
| `typesafeBaseUrl` / `typesafeModel` / `typesafeApiKeyEnv` | `https://api.typesafe.ai` / `jev-latest` / `TYPESAFE_API_KEY` | 显式 judge 配置（受环境变量影响） |
| `typesafeApprovalThreshold` / `typesafeQuestionThreshold` / `typesafeTimeoutMs` | `0.9` / `0.8` / `10000` | 采信阈值与单次超时 |
| `magicKeywords` 及各关键词开关 | `true` | `ultrathink`、`chillax`、`orchestrate`、`workflowz`、`jevify` 注入隐藏提示 |
| `projectRulesPath` / `userRulesPath` | `rules.md` / `~/.dsh-pi/rules.md` | 规则文件 |
| `projectMemoryPath` / `userMemoryPath` | `memory.jsonl` / `~/.dsh-pi/memory.jsonl` | 记忆存储 |
| `memoryEmbeddingProvider` / `memoryEmbeddingEndpoint` / `memoryEmbeddingModel` / `memoryEmbeddingApiKeyEnv` / `memoryEmbeddingTimeoutMs` / `memoryEmbeddingMinScore` | `local` / 未设置 / 未设置 / `MEMORY_EMBEDDING_API_KEY` / `10000` / `0.25` | 混合记忆搜索向量配置 |
| `projectCommandsDir` / `userCommandsDir` / `commands` / `promptCommandPrefix` | `.dsh-pi/commands` / `~/.dsh-pi/commands` / `true` / `dsh-` | Markdown 提示命令 |
| `ruleTool` | `true` | 注册 `dsh_rule` 工具 |
| `ocrProvider` / `ocrMineruPreset` / `ocrPaddlePreset` | `auto` / `custom` / `custom` | OCR 供应商与预设 |
| `ocrMineruEndpoint` / `ocrMineruApiKeyEnv` / `ocrPaddleEndpoint` / `ocrPaddleApiKeyEnv` | 未设置 | OCR 外部端点与密钥引用 |
| `customToolMaxFiles` / `customToolMaxBytes` | `20` / `131072` | 自定义工具装载上限 |
| `customCommandMaxFiles` / `customCommandMaxBytes` / `customCommandMaxBodyChars` / `customCommandMaxArgChars` | `32` / `64000` / `32000` / `2000` | 提示命令上限 |
| `hookTimeoutMs` / `hookMaxTimeoutMs` / `hookMaxOutputChars` / `hookDenyExitCode` | `10000` / `60000` / `64000` / `2` | Hook 行为 |
| `projectHooksPath` / `userHooksPath` / `hooksTrustPath` / `toolsTrustPath` / `hookEvents` | 默认路径 / 4 事件 | Hook 文件与信任记录覆盖 |
| `evolution` / `evolutionServicePath` / `evolutionCommand` / `evolutionSkillsRoot` / `evolutionOptimizerCommand` / `evolutionEvaluatorCommand` / `evolutionAuto` / `evolutionIntervalMs` / `evolutionAutoBatch` / `evolutionAutoTargets` / `evolutionAutoApprove` / `evolutionReviewer` / `evolutionTimeoutMs` / `evolutionMaxFiles` / `evolutionMaxFileBytes` / `evolutionMaxBytes` | `false` 及各项默认 | 自进化服务与候选上限 |
| `projectPromptsDir` / `userPromptsDir` | `.dsh-pi/prompts` / `~/.dsh-pi/prompts` | 系统提示覆盖层 |
| `transportRecoveryRetries` / `transportRecoveryDelayMs` | `3` / `12000` | 传输故障慢重试 |
| `queueWaitRetries` / `queueWaitDelayMs` / `queueWaitMaxDelayMs` | `4` / `20000` / `300000` | 429/503 与上游 overloaded 队列等待退避 |

配置示例（Notify 与飞书长连接）：

```yaml
- id: dsh-pi
  config:
    notifyWebhookUrl: https://notify.lanshi.dev/notify
    notifyWebhookTokenEnv: DSH_PI_NOTIFY_WEBHOOK_TOKEN
    triggersDefaultAction: enqueue
    feishuEvents: true
    feishuAppId: cli_xxxxxxxxxxxx
    feishuAppSecretEnv: DSH_PI_FEISHU_APP_SECRET
    feishuAllowedChats: []
```

事件相关行为与 `/settings events` 说明见
[事件与自动化](/projects/dsh-pi/usage/events/)。

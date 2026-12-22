---
id: usage
title: 使用指南
sidebar_label: 使用指南
---

# dsh-pi 使用指南

`dsh-pi` 是面向 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)
（DSH）的原生全屏交互终端与插件。它把交互 TUI、print/JSON、RPC、SDK 和 ACP
入口统一在同一套 DSH 智能体循环上，并在此基础上提供嵌入式文件预览、Git
差异审阅、Token 与 KV 缓存诊断、模型驱动的输入预测补全、加密供应商凭据、
多智能体编排与飞书事件驱动任务。

本指南覆盖安装与首次启动、模型接入、日常交互、事件与通知、配置参考、
Headless/ACP 用法、数据中心与备份、常见问题排查。更细的字段与命令参考见
[文档目录](/projects/dsh-pi/directory/) 中链接的仓库原文。

- 当前版本：`0.17.3`
- 运行要求：Bun `>=1.4.4`，DSH `>=0.3.0-rc.2 <0.4.0`（DSH 自身运行在 Node
  `^22.19 || >=24`）
- 包名：[`@deepseek-harness-pi/dsh-pi`](https://www.npmjs.com/package/@deepseek-harness-pi/dsh-pi)
- 代码仓库：[lanshi17/dsh-pi](https://github.com/lanshi17/dsh-pi)

## 1. 安装与首次启动

### 1.1 安装

```bash
bun install -g @deepseek-ai/dsh @deepseek-harness-pi/dsh-pi
dsh-pi
```

发布包内置 Linux/macOS x64 与 arm64、Windows x64 的原生 TUI 模块。从源码构建还需要
`rustup` 和系统链接器，Cargo 工具链由 `native/rust-toolchain.toml` 固定。

### 1.2 首次启动与自检

第一次交互启动会自动初始化 DSH profile。常用维护命令：

```bash
dsh-pi --version            # 输出版本号
dsh-pi setup                # 创建或修复 DSH profile
dsh-pi doctor               # 检查运行时、profile 与包健康状态
dsh-pi data                 # 输出私有数据目录路径
dsh-pi update [--check]     # 检查/更新 dsh-pi 自身
dsh-pi update-dsh           # 更新由 launcher 管理的 DSH
```

`dsh-pi` 在用户主目录（`~`、`/root` 或文件系统根 `/`）启动时，会把新会话工作区放到
该目录下的 `tmp/`（按需创建），避免把临时操作写进家目录或 dotfiles。普通项目目录
（包括 Git 仓库根）、`--cwd`、`/move`、worktree 切换以及恢复的会话保留所选目录。

升级或卸载前请关闭所有实例，并备份 `dsh-pi data` 打印的整个目录。源码 checkout
拒绝自动自更新；预发布安装跟随 npm `next`，稳定版跟随 `latest`。自动检查最多每 6
小时一次，可用 `DSH_PI_AUTO_UPDATE=0` 同时关闭 DSH 与 dsh-pi 自动更新，或用
`DSH_PI_SELF_UPDATE=0` 只关闭 dsh-pi 自更新。

> Profile 配置、模型目录投影和包文件不会热替换进运行中的终端。发布包在
> `cordis.patch.yml` 中禁用了 DSH HMR；修改 profile、安装新包后请重启或新开
> 会话（`/restart` 可重开当前会话）。显式在 profile 中设置 `- id: hmr`、
> `disabled: false` 可以启用 HMR，但要自行承担所有活跃终端被重组/替换的风险。

## 2. 接入模型与凭据管理

### 2.1 `/provider add` 向导

1. 在输入框执行 `/provider add`，打开内置供应商目录。
2. 输入关键字模糊搜索（如 `deepseek`）；空搜索时同厂商套餐折叠成树形分组，
   `Enter`/`→` 展开、`←` 折叠。
3. 选中供应商后先出现仅填密钥的提示：在掩码框中输入 API Key，按 `Enter`
   保存并选择默认模型；需要自定义地址、协议或模型时按 `Tab` 打开完整表单。
4. 密钥加密（AES-256-GCM）保存在 DSH SQLite 凭据库中，不会写进 profile、
   对话或日志。

DeepSeek 新接入使用 `openai-responses`（`https://api.deepseek.com`）；
也可以选择 `DeepSeek (Anthropic API)` 使用 `anthropic-messages`
（`https://api.deepseek.com/anthropic`）。其它 OpenAI 兼容、Anthropic Messages、
OAuth 订阅、聚合网关、本地推理引擎等内置路由继承目录中的端点、协议与模型列表。

常用命令：

| 命令 | 作用 |
| --- | --- |
| `/provider` | 列出已配置路由，进入编辑/管理面板 |
| `/provider add` | 打开供应商目录，新增路由与密钥 |
| `/provider edit <name>` | 编辑已有路由的端点、协议、模型与密钥 |
| `/provider remove <name>` | 移除自定义路由（含确认） |
| `/provider ocr` / `/provider search` | 快捷打开 OCR / Web Search 供应商配置 |
| `/model [model\|provider/model]` | 模型选择器或直接切换路由；支持模糊补全 |
| `/effort [id]` | 查看或设置当前模型的推理档位并持久化 |
| `/modelpreset [list\|save <name>\|load <name>\|delete <name>]` | 保存/加载模型、推理档位与采样控制 |

### 2.2 凭据与临时密钥

- **长期凭据**：`/data keys` 或 `/login` 管理加密凭据库；引著名遵循环境变量命名
  （例如 `DEEPSEEK_API_KEY`）。删除加密条目后，环境变量仍可能生效。
- **临时会话密钥**：输入框粘贴或模型识别到 API key、Bearer token、私钥、带标签的
  密码时，编辑器会遮罩识别值，只在当前会话内存中保存，对话/历史/模型只看到类似
  `[secret DSH_CHAT_…]` 的引用；会话结束即丢弃。`/secrets`（`list` /
  `add [name]` / `rm <ref|name>`）用于查看、录入或删除。
- **环境变量导出**：具名临时条目会作为环境变量导出给当前会话的 shell 子进程
  （输入框 `!` 行和模型的 shell 工具调用）；模型只看到变量名，看不到值。
  未具名条目只用于掩码密码输入框。
- **环境变量**：`DEEPSEEK_API_KEY`、`OPENCODE_API_KEY`、`TYPESAFE_API_KEY`、
  `EXA_API_KEY`、`TAVILY_API_KEY` 等可作为启动环境回退；加密凭据库优先于环境变量。

## 3. 终端界面与日常操作

### 3.1 主界面

- 欢迎页展示版本、每日提示与 `/model`、`/resume`、`/help` 入口；分隔线下方是
  常用快捷键，空输入框提示 `dsh >`，执行中显示 `Agent ·` 实时摘要与工具日志。
- 输入 `/` 打开命令菜单并逐步过滤，`Tab` 补全，`Enter` 提交；输入 `@` 引用
  工作区文件，`/skill:<name>` 装载技能。
- 底部状态栏显示当前模型、工作区/分支、上下文占比、Token 与 KV 缓存命中率。
- 多入口共用同一内核：交互 TUI、`dsh-pi -p` / `--mode json` / 管道 stdin、
  RPC、SDK 指令与 `dsh-pi acp` 使用同一套规则、记忆、技能、钩子与工具配置。

### 3.2 文件预览与 Git 审阅

`F4` 或 `/changes` 在主界面右侧三分之一栏打开嵌入式预览（不是弹窗）。

| 场景 | 操作 |
| --- | --- |
| 浏览 Git 变更 | `F4` 或 `/changes`；列表按冲突、已暂存、未暂存、未跟踪分组 |
| 查看当前会话编辑 | `/changes chat`（不在 Git 仓库时自动使用） |
| 查看直接文件 | `/preview README.md`、`/preview docs/FEATURES.md:20`、`/preview "my notes.md"` |
| 切换补丁与磁盘原文 | `Tab` |
| Markdown 与带行号源码切换 | `m` |
| 在列表中移动/展开 | `↑`/`↓` 选择，`Enter` 展开并返回列表 |
| 滚动/刷新/关闭 | `PgUp`/`PgDn`/`Home`/`End`/滚轮；`r` 刷新；`Esc` 或 `q` 关闭返回草稿 |
| 点击链接跳转 | 开启 Full screen 与 Capture mouse in full screen 后，`Ctrl+左键`/`⌘+左键` |

任务完成且产生文件编辑时，默认自动打开本轮「任务改动」（**Task edits**）并
抢占键盘供审阅，可在 `/settings` 的 **Auto-open changed files** 关闭（配置
`autoPreview: false`）。预览导航不会提交或丢弃草稿；直接预览只读取工作区内的
普通 UTF-8 文件，上限 256 KiB / 5000 行，不会把文件内容发给模型。

### 3.3 输入预测、历史与搜索

- **输入预测补全**：每轮结束或输入停顿时，模型在输入框生成暗色幽灵预测；
  输入前缀可继续收窄匹配。按 `Tab` 或行尾 `→` 填入，`Esc` 取消，在 `/settings`
  开关 **Prompt prediction**。
- **历史**：`Ctrl+P` 或 `/history [query]` 搜索并插入历史提示词；`r` 立即执行，
  `--delete <n>` 删除单条，`--clear` 清空当前工作区历史（SQLite 持久化、脱敏、
  最多 100 条/工作区）。
- **会话内搜索**：`Ctrl+F` 或 `/find [--role you|assistant|tool|result] [text]`
  扫描提示词、回复、工具调用与结果，`↑`/`↓`/`PgUp`/`PgDn` 浏览，`Enter`
  跳到对应轮次并高亮命中。
- **查看单轮**：`/view <turn>` 重建单轮视图，`/view all` 回到实时视图；
  `/timeline [turn]` 打开轮次索引。
- **复制与导出**：`/copy [n|code [n|lang]|test]`、`/dump` 通过 OSC 52/本地剪贴板
  复制回复或代码块；`/export [path]` 导出离线 HTML；`/save` 导出 Markdown、
  JSONL 或 JSON（支持 `--turn`、`--view`、`--code`、`--force`）。
- **SSH 附件**：本机执行 `dsh-pi attach`（剪贴板截图）、`dsh-pi attach file.png`
  或 `dsh-pi attach --code main.ts`，再把编码文本粘贴到远端输入框；单附件上限
  8 MiB。

### 3.4 诊断与设置面板

| 面板/命令 | 内容 |
| --- | --- |
| `Ctrl+B` / `/panel [on\|off]` | 右侧实时会话栏：模型、工作区、用量、缓存、上下文、目标、作业；预览打开时切回面板 |
| `/context` | 上下文窗口占用、系统/对话占比、缓存与会话总量、最重的 6 条消息 |
| `/status` / `/status print` | 会话状态覆盖层或输出到会话（模型、模式、事件/工具计数、系统提示与工具清单） |
| `/settings` | 语言、全屏、回放、推理阶段提示、调色板、硬件光标、Vim、输入预测、自动打开改动、任务通知、工作指示器等开关；TypeSafe、OCR、Web Search、Notify、Events & hooks 入口 |
| `/dsh stats` | 会话统计仪表板：模型/推理档位、工作区/分支、Token 桶、缓存命中率、上下文、事件与工具计数、目标与计划 |
| `/dsh hub` | 实时智能体列表、后台作业、目标与计划 |
| `/tool [all\|running\|ok\|failed\|hidden] [query]` | 工具卡片列表/过滤/展开，`Ctrl+T` 打开全部；`Ctrl+O` 切换详情级别 |
| `/settings events` | 事件源与 Hooks 配置面板（见第 6 节） |
| `/lang en\|zh` | 立即切换界面语言并持久化 |
| `/theme [violet\|ansi\|nord\|solarized\|gruvbox]` | 切换配色；`/color #rrggbb\|reset` 覆盖强调色 |
| `/vim on\|off`、`/activity [ohm\|dots\|braille]` | Vim 键位、工作指示器预设 |

### 3.5 会话与工作流命令

| 命令 | 作用 |
| --- | --- |
| `/new` | 同工作区新建会话，当前会话 checkpoint 后保留在 `/resume` |
| `/fork [title]`、`/rewind [turn]`、`/tree` | 分支会话、回退到某轮前、查看会话树 |
| `/resume`、`/pin [id]`、`/unpin [id]` | 恢复历史会话，`Ctrl+P` 预览、`Alt+P` 置顶 |
| `/move <dir>`、`/wt [list\|add\|switch\|remove]` | 切换工作区、管理 Git worktree |
| `/restart` | 刷盘并在同工作区重新打开当前会话 |
| `/title [text]`、`/rename`、`/clear` | 标题与清屏（`/clear` 只清视图，不改会话历史） |
| `/compact`、`/shake` | 压缩历史和裁剪旧工具结果 |
| `/queue [message]`、`Alt+Up` | 队列/编辑待发送消息（steering/follow-up 边界保留） |
| `/schedule 10m …`、`/loop 3 …`、`/guided-goal`、`/autoresearch` | 定时任务、循环、目标访谈、可度量实验循环 |
| `/recap`、`/btw [question]`、`/retry` | 会话回顾、无工具旁问、重试失败轮次 |
| `/init [focus]` | BTAE 初始化：加载技能并生成/合并 `AGENTS.md`、`SPEC.md` 等 |
| `/dsh rule\|memory\|skills\|config\|evolve` | 管理项目/用户规则、精选记忆、技能、配置诊断与自进化候选 |
| `/skills` / `/skill:<name>` | 查看技能目录或装载指定技能 |
| `/agents`、`/jobs`、`/team`、`/supervisor [--plan] <task>` | 智能体列表、后台作业、任务板与并行监督 |
| `/bg [list\|tail\|restart\|stop\|command]` | 后台 shell 命令，日志在 `~/.dsh-pi/bg/` |
| `/collab [view\|status\|stop]`、`/join [url]` | 回环只读 HTTP/SSE 会话分享与浏览器打开 |
| `/security plan\|scan\|list\|show`、`/cost`、`/balance` | 本地扫描、费用估算、DeepSeek 余额 |

命令全集、快捷键与 `/dsh` 子命令见
[COMMANDS.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/COMMANDS.md)。

## 4. 多智能体与编排

`dsh-pi` 在默认路径上提供结构化决策与受保护委托，主智能体通过
`dsh_decide` 给出计划后，只有 `dsh_dispatch` 真正启动子智能体，`dsh_assess`
在读取产物、检查证据/验收标准后推进下游或完成 Timeline；不能重复不确定的
副作用调用。`delegationBudget`（默认 12，1–256）限制每个用户请求新增的
assignment 数；`orchestration: false` 可回到 DSH 原始工具面。

`swarm.enabled` 默认关闭，启用后为较大的任务图增加受限准入（并发窗口、
ready queue、内存预算与资源池）。它不会扩大 DSH 容量或授予额外工具。子智能体
继承父会话（`subagent_fork`）或使用独立上下文（`subagent`）；`/supervisor`
可预览/启动工作线程，`/team` 打开任务板。

`orchestration`、`delegationBudget`、`swarm.*` 都位于 profile 的 `dsh-pi`
配置行；完整字段见
[CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)。

## 5. 事件驱动任务、通知与飞书

### 5.1 Notify 渠道

在 `/settings notify` 或 `dsh-pi` 配置行配置 notification-hub 的 `/notify`
目标：

- `notifyWebhookUrl`：HTTPS，或回环地址 HTTP；不能包含凭据、查询串或 fragment
- `notifyWebhookTokenEnv`：凭据引用，默认 `DSH_PI_NOTIFY_WEBHOOK_TOKEN`；面板中
  可录入/轮换加密 token 并发送测试通知
- `notifyWebhookTimeoutMs`：单次发送超时，默认 10000 ms（100–60000）

将 `/settings` 的 **Task notifications** 设为 `notify` 后，每轮任务完成会 POST
`{title, content, level, tags, metadata}`，`content` 截断包含最终回答；失败只记录
警告，不阻塞轮次。通知不会携带工具参数或凭据。

### 5.2 飞书长连接任务

在飞书自建应用控制台选择「使用长连接接收事件」，然后在 profile 的 `dsh-pi`
行配置：

```yaml
- id: dsh-pi
  config:
    feishuEvents: true
    feishuAppId: cli_xxxxxxxxxxxx
    feishuAppSecretEnv: DSH_PI_FEISHU_APP_SECRET
    feishuAllowedChats: []
```

App Secret 可通过 `/settings events` 的掩码输入存入 DSH 加密凭据库，或导出
`DSH_PI_FEISHU_APP_SECRET` 环境变量；App ID 与 Secret 是唯一需要的凭据，
无需公网地址、隧道、回调路径、Encrypt Key 或 Verification Token。启动后状态
提示 `Feishu long connection ready`。

- 群聊 @ 提及与用户私聊会触发任务；notify 自动创建的运维告警群中，机器人/应用
  消息无需 @ 即可触发；普通群聊闲聊仍需 @，除非 chat id 出现在
  `feishuAllowedChats`。
- 事件按 id 去重，仅处理 `im.message.receive_v1` 文本消息。
- 任务在 SQLite `inbound_tasks` / `inbound_task_dedupe` 持久化（24 小时过期，
  重启后至少一次补投）；完成结果经 `ReplyRouter` 回传到原飞书消息/群，使用同一
  `feishuAppId` 与 `feishuAppSecretEnv`。失败只记录日志，不当作普通任务通知广播。

### 5.3 声明式 Triggers 与 `/events`

`triggers` 按顺序匹配归一化入站任务，第一条命中的启用规则决定 `enqueue` 或
`ignore`；不匹配时由 `triggersDefaultAction`（默认 `enqueue`）决定：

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

匹配字段包括 `sources`、`events`、`levels`、`tagsAny`/`tagsAll`、
`mentionsAny`、`chatIds`/`chatTypes`、`titleContains`、`promptContains`、
`idPrefix` 以及 `metadata` 精确比较。回复策略为 `origin`（默认）、`none` 或
`notify`（经已配置 Notify 渠道发 `task-reply`）。静态提示模板位于
`prompts/triggers/*.md`，支持项目/用户覆盖与
`{{source}}`、`{{prompt}}`、`{{metadata}}` 等变量；模板缺失会告警并回退原始提示。

- `/events`：事件源状态、触发器规则（状态/动作/回复/模板来源/条件摘要）与最多
  60 条持久化任务列表，可打开详情（状态、来源、提示、重试次数、过期、tags、
  回复目标、metadata）。
- `/settings events`（或 `/events settings`）：飞书长连接开关、App ID、App Secret
  引用、允许群聊、触发器默认动作、Hooks 开关、Hook 事件过滤与 Hook 文件信任。
  事件源与监听器变更保存后在下次宿主机重启生效；触发器默认动作立即生效。
- `/hooks [status|trust|untrust]` 管理 `.dsh-pi/hooks.json` 的哈希信任。

> 当前版本已移除本地入站 Webhook 接收端、MagicPush Webhook 渠道、Notify
> WebSocket 触发器和飞书 HTTP 回调传输；出站任务通知统一使用 `notify` 模式。

## 6. 配置参考

### 6.1 数据目录与 profile

- `dsh-pi data` 打印私有数据目录；包安装使用 `~/.dsh-pi/data`，源码 checkout
  使用仓库内 `data/`。其下 `dsh/` 保存 SQLite、凭据密钥、附件、blob 与 profile。
- 运行中 `~` 指向该私有目录；偏好存于 `data/.dsh-pi/`，项目规则/记忆/导出存于
  `data/dsh/workspaces/<工作区路径 SHA-256>/`。
- profile 位于 `$DSH_HOME/profiles/dsh-pi`，用户覆盖层为 `cordis.patch.yml`
  的顶层 YAML patch 数组；可以直接编辑 `dsh-pi` 行、`llm-pi-ai` 行、`tui` 行
  或其它 bundle 行。

### 6.2 常用 `dsh-pi` 配置键

| 类别 | 键与默认 | 说明 |
| --- | --- | --- |
| 提示与技能 | `persona: true`、`rules: true`、`memory: true`、`skills: true`、`magicKeywords: true` | 工作风格、项目/用户规则、精选记忆、内置技能、魔法关键词 |
| 委托 | `orchestration: true`、`delegationBudget: 12`、`swarm.enabled: false` | 结构化决策/委托/验收；可选受限准入 |
| 钩子/工具 | `hooks: false`、`customTools: false`、`lsp: false`、`dap: false`、`security: false`、`browser: false` | 按需开启 `.dsh-pi/hooks.json`、`.dsh-pi/tools/*.js`、LSP/DAP/安全扫描/浏览器工具 |
| 搜索/OCR | `webSearch: true`、`webSearchEngines`（11 引擎）、`ocrProvider: auto`、`ocrMineruPreset: custom`、`ocrPaddlePreset: custom` | 多引擎回退与 OCR 供应商，可经 `/settings ocr\|search` 热配置 |
| 通知 | `notifyWebhookUrl: ''`、`notifyWebhookTokenEnv: DSH_PI_NOTIFY_WEBHOOK_TOKEN`、`notifyWebhookTimeoutMs: 10000` | Notify 渠道 |
| 入站 | `triggers: []`、`triggersDefaultAction: enqueue`、`feishuEvents: false`、`feishuAppId`、`feishuAppSecretEnv: DSH_PI_FEISHU_APP_SECRET`、`feishuAllowedChats: []` | 飞书长连接与触发器路由 |
| 记忆向量 | `memoryEmbeddingProvider: local`、`memoryEmbeddingEndpoint`、`memoryEmbeddingModel`、`memoryEmbeddingApiKeyEnv: MEMORY_EMBEDDING_API_KEY`、`memoryEmbeddingTimeoutMs: 10000`、`memoryEmbeddingMinScore: 0.25` | `local` 离线哈希 / `remote` OpenAI 兼容 `/embeddings` / `off` |
| TypeSafe | `typesafe: auto`、`typesafeApprovals: true`、`typesafeQuestions: true`、阈值 `0.9`/`0.8`、超时 `10000` | 审批与选择问题的自动裁判，失败时 fail-open |
| 自进化 | `evolution: false`、`evolutionServicePath`、`evolutionAuto: false`、`evolutionIntervalMs: 3600000`、`evolutionTimeoutMs: 600000` | SkillRegistry 候选提案/评估/发布 |
| 重试 | `transportRecoveryRetries: 3`、`transportRecoveryDelayMs: 12000`、`queueWaitRetries: 4`、`queueWaitDelayMs: 20000`、`queueWaitMaxDelayMs: 300000` | 传输故障与 429/503 队列等待退避 |
| Shell 后台 | `background: true`（dsh-pi 发布 profile 默认开启） | 允许 `/bg` |

完整 100+ 配置键、类型与默认值见
[CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)。

### 6.3 终端偏好与环境变量

`/settings` 持久化到 `~/.dsh-pi/settings.json`：`lang`、`fullscreen`、
`mouseTracking`、`fullscreenExitTranscript`、`showReasoning`、`palette`、
`showHardwareCursor`、`vim`、`promptPrediction`、`autoPreview`、`notify`、`activity`。
常用环境变量：`DSH_HOME`（由 launcher 管理的私有 `dsh` 子目录，外部覆盖被忽略）、
`DSH_PI_GENERAL_SKILLS_DIR`（共享技能库，默认宿主 `~/.agents/skills`）、
`DSH_PI_DSH`（指定 DSH 可执行文件）、`DSH_PI_AUTO_UPDATE=0`、
`DSH_PI_SELF_UPDATE=0`、`DEEPSEEK_API_KEY`、`OPENCODE_API_KEY`、
`TYPESAFE_API_KEY`、`EXA_API_KEY`、`TAVILY_API_KEY`、`SERPAPI_API_KEY`、
`SEMANTIC_SCHOLAR_API_KEY`、`OPENALEX_API_KEY`、`OPENALEX_MAILTO`。

## 7. Headless、脚本与 ACP

```bash
dsh-pi                                       # 交互终端，可附带首条提示
dsh-pi -p 'Summarize this repository'        # DSH 原生单次回答
git diff | dsh-pi                            # 管道输入按 headless 处理
dsh-pi --mode json 'Summarize this repo'     # 换行分隔 JSON 事件
dsh-pi acp                                   # stdio 上的 Agent Client Protocol 服务
dsh-pi -c                                    # 继续当前目录最新会话
dsh-pi --resume <session-id>                 # 恢复指定会话
dsh-pi --cwd <dir>                           # 指定启动工作区
dsh-pi attach [--code] [file]                # 准备 SSH 粘贴附件
```

重定向 stdin/stdout 或使用 `-p`/`--mode json` 时走 DSH headless，同时仍加载
`dsh-pi` 的规则、记忆、技能、钩子与工具配置。`dsh-pi acp` 挂载同一 host row，
客户端（如 Zed）可创建、列出、恢复与取消持久会话，stdout 只输出协议流量。

## 8. 数据、凭据与备份

交互命令 `/data` 提供跨工作区会话、归档、供应商/模型编辑、加密凭据与 SQLite
备份；也可离线执行：

```bash
dsh-pi data --help
dsh-pi data summary
dsh-pi data sessions <关键词>
dsh-pi data providers
dsh-pi data models
dsh-pi data keys
dsh-pi data backup
dsh-pi data backups
dsh-pi data maintain
```

- 备份包含 SQLite（`dsh/dsh-pi.sqlite`）；请同时备份 `dsh/credentials.key`、
  `dsh/attachments/` 与 `dsh/blobs/`。恢复前必须退出所有实例，由 launcher 执行。
- 数据库带应用 id `DSPI` 与 schema 版本 1；更新版本、不可升级或外来数据库会在
  访问前被拒绝。旧 JSONL/其他 agent 存储不会导入。
- 大型会话字符串（工具结果、原始流、请求头、系统/开发者消息和非文本部分中
  超过 16 KB 的内容）外置到内容寻址的 `dsh/blobs/<sha256前缀>/<sha256>`；
  回放前透明还原。`dsh-pi data maintain` 校验完整性、截断 WAL 并清理未被引用的
  blob。会话/项目搜索仍可读。
- `/dsh rule`、`/dsh memory` 与 `dsh_rule`/`dsh_memory` 工具维护项目/用户规则与
  记忆；记忆默认本地哈希向量（`local`），可切 `remote` OpenAI 兼容 embeddings。
  向量缓存可重建，JSONL 是唯一事实源。

## 9. 实机演示

仓库 README 提供 4 组真实 PTY 录制（英文与中文，版本 `v0.17.3`，对话演示运行在
`deepseek-v4.1-flash-fast` 上）：

1. 文件预览与 Git 改动浏览（`F4` / `/changes` / `/preview`）
2. 模型预测幽灵补全（`Tab` / `→` 一键填充、真实编辑与自动打开 Task edits）
3. 实时会话侧栏、上下文分析、`/settings`、`/events`、`/settings events`、
   `/dsh stats` 与 `/status` 面板巡览
4. 供应商目录引导与遮罩密钥录入

直接查看：[Live demos](https://github.com/lanshi17/dsh-pi#live-demos)。

## 10. 开发与验证

```bash
bun install
bun run check           # build + native/size + upstream + typecheck + arch + manifest + package + tests
bun run test            # 完整 Bun 测试套件（含 PTY app-boot）
bun run typecheck
bun run pack:dry        # 检查发布包内容
bun scripts/doctor.mjs  # 运行时/profile/包健康检查
bun run omp:check       # 对比锁定 OMP/Pi 包与 registry
bun run dsh:check       # 对比锁定 DSH 包与 registry
```

仓库布局：`bin/` launcher 与 headless/ACP patch；`src/` DSH host row 与业务
服务；`src/terminal/` 交互 TUI；`native/` Rust Node-API 模块；
`prompts/`、`skills/` 静态提示与技能；`scripts/` 构建与检查工具；`test/` 单元与
PTY 集成测试；`docs/` 文档与演示资源。CI 在 Bun `1.4.4`/`1.4.5` 上运行
`bun run check`、PTY smoke 与定期 DSH-latest 启动检查。

## 11. 常见问题排查

| 现象 | 处理 |
| --- | --- |
| 首次启动提示没有模型/`Please select a model` | `/provider add` 添加路由并在密钥面板按 `Enter`；或用 `/model` 选择已有路由 |
| 编辑 profile 后当前会话没变化 | 发布 profile 禁用 HMR；重启/新开会话或 `/restart` |
| `dsh-pi update` 拒绝执行 | 源码 checkout 不支持自更新；用 `git pull` 与重新安装，或检查 `DSH_PI_AUTO_UPDATE` |
| 数据库被拒绝（schema/application id） | 数据库版本过新/外来；恢复匹配的备份或升级 dsh-pi，不匹配时不要覆盖原库 |
| 凭据解密失败 | 确认 `dsh/credentials.key` 与原数据库匹配且权限为 600；恢复备份时整体恢复 |
| `/settings notify` 测试发送失败 | 检查 URL 协议、网络、token 引用与测试状态；失败只记录日志不会阻塞任务 |
| 飞书长连接未就绪 | 在 `/settings events` 填 App ID 与 App Secret；确认应用控制台已启用长连接接收事件 |
| `/events` 显示无事件源 | 在 `/settings events` 开启 Feishu events 并重启宿主机；检查 `feishuEvents` 配置 |
| 预览提示超出工作区/无法读取 | 只预览工作区内的普通 UTF-8 文件；用 `/preview` 相对路径或 `@` 引用 |
| 窗口太小/面板被截断 | 增大终端列数/行数；面板支持 `PgUp`/`PgDn` 与滚轮分页 |
| 输入预测不出现 | `/settings` 打开 **Prompt prediction**；确认当前未在多行/命令/覆盖层状态 |
| 搜索或 OCR 无结果 | `/settings search\|ocr` 检查 provider、端点与加密 key；模型原生搜索优先于回退链 |

## 12. 延伸阅读

- [文档目录](/projects/dsh-pi/directory/)：所有仓库文档与本页面的对应关系
- [README（Live Demos / Quick Start / Details）](https://github.com/lanshi17/dsh-pi/blob/master/README.md)
- [COMMANDS.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/COMMANDS.md)
- [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)
- [FEATURES.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/FEATURES.md)
- [ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md)
- [完整中文文档](https://github.com/lanshi17/dsh-pi/blob/master/docs/README.zh-CN.md)

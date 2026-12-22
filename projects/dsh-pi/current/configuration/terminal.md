---
title: 终端设置与环境变量
sidebar_label: 终端设置与环境变量
---

# 终端设置与环境变量

## 终端偏好文件

`/settings` 将偏好保存到 `~/.dsh-pi/settings.json`（launcher 私有化后位于数据目录）：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `lang` | 英文 | 默认英文，可切换 `zh`；与 `/lang` 同一偏好 |
| `fullscreen` | `false` | 默认 inline 保留终端 scrollback；`true` 使用备用屏（下次启动生效） |
| `mouseTracking` | `false` | 全屏时捕获鼠标（需重启）；inline 始终不捕获 |
| `fullscreenExitTranscript` | `true` | 全屏退出时把会话写入恢复屏幕 scrollback |
| `showReasoning` | `true` | 推理阶段提示 |
| `palette` / `theme` | `violet` | `violet`、`ansi`、`nord`、`solarized`、`gruvbox`；`/theme` 仅改本会话 |
| `showHardwareCursor` | 未设置 | 硬件光标开关 |
| `vim` | `false` | Vim 普通/插入键位 |
| `promptPrediction` | `true` | 模型生成的输入预测 |
| `autoPreview` | `true` | 任务完成且有改动时自动打开 Task edits |
| `notify` | `off` | `off`、`osc9`、`bell`、`notify` |
| `activity` | 预设 | 工作指示器/边界线动画预设 |

旧版 `tui` 行仍接受 `sessionId`、`welcome`、`showReasoning`、
`maxToolOutputLines`、`autoPreview`、`initSkill`（默认 `btae-coding-agent`）、对话框
尺寸、`color`、`title` 与 `theme` 提示模板等终端设置。

## 输入/预览相关 `tui` 参数

- `tui.pasteLines` / `tui.pasteChars`：控制多行/长文本粘贴折叠阈值（默认 10 行 /
  1000 字符）。
- `autoPreview`：默认 `true`；在 `/settings` 切换 **Auto-open changed files** 立即
  生效并持久化。
- 预览与剪贴板属于表现层：交互 TUI、headless 与 ACP 共享内核事件，但只有 TUI 渲染
  覆盖层与面板。

## 环境变量

| 变量 | 用途 |
| --- | --- |
| `DSH_HOME` | launcher 管理的私有 `dsh` 子目录；外部覆盖被忽略 |
| `DSH_PI_DSH` | 选择指定 DSH 可执行文件 |
| `DSH_PI_GENERAL_SKILLS_DIR` | 共享技能库，默认宿主 `~/.agents/skills` |
| `DSH_PI_SKILL_REGISTRY_HOME`, `SKILL_REGISTRY_HOME` | 自进化服务使用的 SkillRegistry checkout |
| `DSH_PI_AUTO_UPDATE=0` | 关闭 DSH 与 dsh-pi 自动更新检查 |
| `DSH_PI_SELF_UPDATE=0` | 仅关闭 dsh-pi 自更新 |
| `DEEPSEEK_API_KEY` | DeepSeek 默认路由凭据（环境回退） |
| `OPENCODE_API_KEY` | OpenCode 路由凭据兼自动 TypeSafe judge |
| `ANTDIGITAL_API_KEY` | AntDigital MaaS 路由与自动 judge |
| `TYPESAFE_API_KEY`, `TYPESAFE_BASE_URL`, `TYPESAFE_DEFAULT_MODEL` | TypeSafe judge 显式配置 |
| `DSH_BROWSER_ENDPOINT` | 可选 `browser` 工具的 CDP 端点 |
| `EXA_API_KEY`, `TAVILY_API_KEY`, `SERPAPI_API_KEY`, `SEMANTIC_SCHOLAR_API_KEY`, `OPENALEX_API_KEY`, `OPENALEX_MAILTO` | Web Search 各 provider 密钥与 OpenAlex 联系邮箱 |
| `DSH_WEB_SEARCH_PROVIDER` | 显式覆盖 DSH 搜索 provider 选择 |
| `DSH_PI_FEISHU_APP_ID`, `DSH_PI_FEISHU_APP_SECRET` | 飞书 App ID 与 App Secret 环境回退 |
| `DSH_PI_NOTIFY_WEBHOOK_TOKEN` | Notify 渠道 bearer token 环境回退 |

加密凭据库中的值优先于启动环境变量；`/data keys` 可查看和管理已存凭据。

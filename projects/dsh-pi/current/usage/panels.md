---
title: 诊断与设置面板
sidebar_label: 诊断与设置面板
---

# 诊断与设置面板

## 覆盖层与侧栏

| 面板/命令 | 内容 |
| --- | --- |
| `Ctrl+B` / `/panel [on\|off]` | 右侧实时会话栏：模型、工作区、Token、缓存、上下文、目标与作业；预览打开时切回面板 |
| `/context` | 上下文窗口占用、provider/估算锚点、系统与对话占比、缓存与会话总量、最重 6 条消息及一行预览 |
| `/tokens` | 输入、输出（含推理）、缓存读写与命中率、服务端搜索/抓取/图片计数、上下文占用 |
| `/status` / `/status print` | 会话状态覆盖层或输出到会话：模型/档位、模式、事件/工具计数、创建/活跃时间、系统提示与工具清单 |
| `/dsh stats` | 会话统计仪表板：模型/档位、工作区/分支、Token 桶、缓存命中率、上下文、事件/轮次/步骤/工具计数、目标与计划 |
| `/dsh hub` | 实时智能体列表、后台作业、目标与当前计划 |
| `/tool [all\|running\|ok\|failed\|hidden] [query]` | 工具卡片列表/过滤/展开；`Ctrl+T` 打开全部；支持 `title:`、`name:`、`error:`、`turn:` 前缀 |
| `/queue [message]` | 查看/编辑/删除排队中的 steering/follow-up 消息 |
| `/settings` | 偏好与集成配置面板（见下） |
| `/settings events` / `/events` | 事件源、触发器、任务队列与 Hooks 配置，详见[事件与自动化](/projects/dsh-pi/usage/events/) |
| `/help [command\|text]`、`/keys` / `/hotkeys` | 命令分组帮助与快捷键列表 |

覆盖层支持 `↑`/`↓`、`PgUp`/`PgDn`、`Home`/`End`、滚轮与 `Esc` 关闭；不同面板底部
显示对应按键提示。

## `/settings` 行与入口

| 设置 | 行为 |
| --- | --- |
| Language | 立即在 English / 中文间切换并保存，等价于 `/lang en\|zh` |
| Full screen / Capture mouse / Replay transcript on exit / Hardware cursor | 需下次启动生效（profile/settings 持久化） |
| Reasoning phase indicator | 显示/隐藏推理阶段提示 |
| Palette flavor | 内置 `violet`、`ansi`、`nord`、`solarized`、`gruvbox` |
| Vim keybindings | 编辑器 Vim 键位（等价 `/vim on\|off`） |
| Prompt prediction | 模型生成输入预测开关 |
| Auto-open changed files | 任务完成后自动打开更改文件面板（`autoPreview`） |
| Task notifications | `off` / `osc9` / `bell` / `notify`；`notify` 通过 `/settings notify` 配置 |
| Working indicator | 工作指示器/边界线动画预设（等价 `/activity`） |
| TypeSafe | 审批与选择问题的自动裁判配置 |
| OCR providers | DeepSeek / MinerU / PaddleOCR 预设、端点与加密密钥 |
| Web Search providers | DSH 搜索 provider 与 `dsh-pi-public` 引擎顺序及密钥 |
| Notify | 通知 hub `/notify` URL、超时、token 引用、测试发送 |
| Events & hooks | 飞书长连接、触发器默认动作、Hooks 过滤与信任 |

持久化位置：`~/.dsh-pi/settings.json`（经 launcher 私有化后位于数据目录下）。

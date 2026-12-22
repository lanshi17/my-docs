---
title: 界面与交互
sidebar_label: 界面与交互
---

# 界面与交互

## 主界面

- 欢迎页展示版本、每日提示与 `/model`、`/resume`、`/help` 入口；分隔线下方是
  常用快捷键，空输入框显示 `dsh >` 提示。
- 输入 `/` 打开命令菜单并逐步过滤；`Tab` 补全命令、路径、`@` 文件或
  `/skill:<name>`；`Enter` 提交。`@` 引用工作区文件。
- 运行中，`Agent ·` 行位于工具日志上方，预览最新流式内容；`Ctrl+O` 在工具详情
  级别间切换。最终的 Markdown 报告展开显示结果、文件改动、命令退出状态、失败或
  未完成工具，绝不显示原始模型推理。
- 底部状态栏显示模型、工作区/分支、Token、KV 缓存与上下文占比；队列/计划等状态
  也会在窄终端中压缩显示。

## 编辑、导航与会话控制

| 快捷键 | 作用 |
| --- | --- |
| `Enter` | 提交输入或确认对话框；选中补全后提交所选命令 |
| `Tab` / `Shift+Tab` | 接受补全、输入预测或切换推理档位（取决于当前控件） |
| `Esc` | 关闭覆盖层、清空草稿、取消轮次；空输入预测时忽略预测 |
| `↑`/`↓` | 空输入时浏览历史；菜单/面板内移动选择 |
| `PgUp` / `PgDn` | 滚动会话/面板；单行输入时滚动 transcript |
| `Ctrl+B` | 切换右侧实时会话栏 |
| `Ctrl+T` | 打开工具卡片面板 |
| `F4` | 打开/关闭 `/changes` 文件预览栏 |
| `Ctrl+P` | 打开历史提示词；在 `/resume` 中预览会话 |
| `Alt+P` | 在 `/resume` 中置顶/取消置顶高亮会话 |
| `Ctrl+F` | 会话内搜索；`F3` / `Shift+F3` 下一个/上一个匹配 |
| `Ctrl+O` | 切换工具详情级别 |
| `Ctrl+R` | 显示/隐藏推理阶段提示 |
| `Ctrl+E` | 回到预览最新内容 |
| `Alt+Up` / `Shift+Up` | 把最后一条排队消息恢复到编辑器 |
| `Ctrl+C` | 复制应用内选区、取消轮次、清空输入；空闲空输入连按两次退出 |
| `Ctrl+D` | 空输入退出；`Ctrl+L` 重绘屏幕 |

在 `/settings` 开启 **Full screen** 与 **Capture mouse in full screen** 并重启后，
可用鼠标滚轮与拖选；复制时按 `Ctrl+C`（tmux/shpool 场景见
[FEATURES.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/FEATURES.md)）。
默认 inline 模式保留终端自身 scrollback 与鼠标选择。

## 输出、主题与语言

| 命令 | 作用 |
| --- | --- |
| `/details [collapsed\|expanded\|hidden] [reasoning on\|off]` | 全局工具卡片/推理可见性 |
| `/tool [all\|running\|ok\|failed\|hidden] [query]` | 过滤/查询工具卡片；支持 `name:`、`title:`、`error:`、`turn:` 前缀，`Enter` 展开或收起 |
| `/view [all\|<turn>]` | 仅查看某一轮（`/view all` 返回实时视图） |
| `/scroll [top\|bottom\|up [n]\|down [n]]` | 滚动 transcript 或回到最新底部 |
| `/clear` | 清空当前视图（不改会话历史） |
| `/theme [violet\|ansi\|nord\|solarized\|gruvbox]` | 主题选择器或本会话切换 |
| `/color [#rrggbb\|reset]` | 本会话覆盖强调色 |
| `/vim [on\|off]` | Vim 普通/插入模式（`dd`/`x`/`D`、计数、`u` 等） |
| `/activity [ohm\|dots\|braille]` | 工作指示器/边界线火花状动画预设 |
| `/lang [en\|zh]` | 切换界面语言并持久化 |
| `/tips`、`/help [command\|text]` | 提示与命令/技能帮助 |

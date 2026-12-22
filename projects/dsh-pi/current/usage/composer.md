---
title: 输入、历史与搜索
sidebar_label: 输入、历史与搜索
---

# 输入、历史与搜索

## 输入预测幽灵补全

每轮对话结束或输入停顿时，模型在输入框生成暗色幽灵预测文本：

- 输入匹配前缀时行内收窄；按 `Tab` 或光标位于行尾时按 `→` 填入；
- `Esc` 取消预测，`/settings` 的 **Prompt prediction** 可随时开关；
- 预测仅作为提示，不会自动提交；单行预测过长会被截断/丢弃。

## 历史与搜索

| 功能 | 命令/快捷键 | 说明 |
| --- | --- | --- |
| 提示词历史 | `Ctrl+P` / `/history [query]` | 搜索并插入历史提示词；`r` 立即运行，`Enter` 插入；`--delete <n>` 删除单条，`--clear` 清空当前工作区记录 |
| 会话内搜索 | `Ctrl+F` / `/find [--role you\|assistant\|tool\|result] [text]` | 搜索提示、回复、工具调用与结果；`Enter` 跳到对应轮次并高亮命中 |
| 轮次时间线 | `/timeline [turn]` | 打开轮次索引；输入轮次编号可跳转 `/view` |
| 单轮视图 | `/view <turn>` / `/view all` | 冻结过去轮次视图，实时输出直到返回 live |
| 重试失败轮次 | `/retry` 或 `F5` | 重新提交最近失败/中断轮的原始提示与附件 |

历史保存在 SQLite 中按工作区隔离、脱敏，每工作区最多 100 条。

## 复制、导出与保存

| 命令 | 作用 |
| --- | --- |
| `/copy [n\|code [n\|lang]\|test]` | 复制最终回复或代码块（OSC 52 / 本地剪贴板）；`/copy test` 检查剪贴板 |
| `/dump` | 复制完整 transcript Markdown（报告行数/字节/截断） |
| `/open [link\|url]` | 用浏览器打开本会话提到的最近 http(s) 链接 |
| `/export [path]` | 导出可离线阅读的自包含 HTML；默认唯一文件名，不覆盖已有文件 |
| `/save [--turn <n>\|--view] [--json\|--json-doc] [--code[:<n>\|<lang>]] [--force] [path]` | 导出完整会话、单轮或当前 `/view` 为 Markdown、JSONL 或 JSON；代码块可单独导出 |
| `/local [name]` | 用 `$VISUAL`/`$EDITOR` 编辑工作区数据目录中的 Markdown 文件 |

## SSH 附件粘贴

- 本机执行 `dsh-pi attach`（剪贴板截图）、`dsh-pi attach file.png`（PNG/JPEG/GIF/WebP）
  或 `dsh-pi attach --code main.ts`，再把生成的文本粘贴到远端输入框。
- 终端支持 OSC 5522 paste events 时可直接发送图片；显式读取可能需要确认。
- 单附件上限 8 MiB；长文本 >10 行或 >1000 字符会折叠为带编号的引用，仍可编辑；
  `tui.pasteLines` / `tui.pasteChars` 可调阈值。

## 提示命令

项目 `.dsh-pi/commands/*.md` 与用户 `~/.dsh-pi/commands/*.md` 会注册为
`/dsh-<name>` 命令：`$ARGUMENTS` 与 `$1`…`$9` 展开为参数，项目命令覆盖同名用户命令；
命令将展开后的模板作为下一个用户轮次排入队列。

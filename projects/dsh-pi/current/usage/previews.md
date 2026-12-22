---
title: 文件预览与 Git 审阅
sidebar_label: 文件预览与 Git 审阅
---

# 文件预览与 Git 审阅

预览打开在主界面右侧三分之一栏（嵌入式，不是居中弹窗），左侧 transcript 保持
两三分之二宽度。

## 打开与切换

| 场景 | 操作 |
| --- | --- |
| 浏览 Git 变更 | `F4` 或 `/changes`；列表按冲突、已暂存、未暂存、未跟踪分组 |
| 查看当前会话编辑 | `/changes chat`（不在 Git 仓库时自动使用） |
| 查看直接文件 | `/preview README.md`、`/preview docs/FEATURES.md:20`、`/preview "my notes.md"` |
| 查看已暂存补丁 | `/git diff --staged [path]`（只读覆盖层） |
| 浏览 Git 状态/日志 | `/git status`、`/git log [n]` |
| 提交已验证修改 | `/commit [message]`（确认后提交当前会话及其子智能体的编辑） |

任务完成且产生文件编辑时，默认自动打开本轮「任务改动」（**Task edits**）并
抢占键盘供审阅，可在 `/settings` 的 **Auto-open changed files** 关闭（配置文件
`autoPreview: false`）。预览导航不会提交或丢弃输入框草稿。

## 面板按键

| 操作 | 按键 |
| --- | --- |
| 选择文件 | `↑`/`↓` 或点击列表中的文件 |
| 在补丁与磁盘原文间切换 | `Tab` |
| 展开排队中的补丁/文件并返回列表 | `Enter` |
| Markdown 排版与带行号源码切换 | `m` |
| 滚动文档/列表 | `PgUp`/`PgDn`/`Home`/`End` 或滚轮 |
| 刷新列表与当前文件 | `r` |
| 返回上一层/关闭预览 | `Esc`，或 `q` 关闭并回到输入框 |
| 跟随 Markdown 本地链接 | 点击本地链接（`Ctrl+左键` / `⌘+左键` 需开启全屏与鼠标捕获） |

`/preview src/index.ts:42` 直接跳到第 42 行；路径支持 `:line:column` 与
`#L42`，含空格的路径用引号。直接预览从会话工作区解析，Git 列表条目使用仓库
根；只读取工作区内的普通 UTF-8 文件，限制前 256 KiB 或 5,000 行并提示截断。
预览不会把文件内容发给模型。

## 相关命令

| 命令 | 作用 |
| --- | --- |
| `/changes [chat]` | Git 变更或当前会话编辑列表；`F4` 快捷切换 |
| `/preview [path[:line]]` | 打开工作区文件预览，`m` 切换源码 |
| `/git status` / `/git diff` / `/git log` | 只读 Git 视图 |
| `/commit [message]` | 预览并确认提交当前会话及其子智能体的已验证编辑；其他暂存/未暂存改动保持原样 |

更多交互细节见
[FEATURES.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/FEATURES.md)
与 [COMMANDS.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/COMMANDS.md)。

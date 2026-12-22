---
title: 实机演示
sidebar_label: 实机演示
---

# 实机演示

以下演示均来自隔离环境下的真实 `dsh-pi v0.17.3` PTY 录制；对话演示运行在
`deepseek-v4.1-flash-fast` 上（英文与中文版本均可在仓库查看）。

| 演示 | 内容 | 资源 |
| --- | --- | --- |
| 文件预览与 Git 改动浏览 | `F4`/`/changes` 在右侧栏浏览 staged/unstaged/untracked，`Tab` 切换补丁与磁盘原文，`/preview README.md` 与 `:11` 行跳转，`m` 切换 Markdown/源码 | [English](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-previews.gif) · [中文](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-previews.zh-CN.gif) |
| 模型预测幽灵补全 | 首轮解释后输入框出现预测；`Tab` 填入并回车，智能体真实 Edit + Bash 边界校验，自动打开 Task edits 面板 | [English](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-predict.gif) · [中文](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-predict.zh-CN.gif) |
| 侧栏/面板巡览 | `Ctrl+B` 会话栏、`/context`、`/settings`、`/events`、`/settings events`、`/dsh stats`、`/status` | [English](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-panels.gif) · [中文](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-panels.zh-CN.gif) |
| 供应商接入 | `/provider add` 目录搜索、掩码密钥录入、自动选择默认模型 | [demo-provider.gif](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-provider.gif) |
| 欢迎页 | 欢迎屏与提示 | [demo-welcome.png](https://raw.githubusercontent.com/lanshi17/dsh-pi/master/docs/assets/demo-welcome.png) |

完整演示说明与截图文案见 [README Live Demos](https://github.com/lanshi17/dsh-pi#live-demos)
及 [中文 README](https://github.com/lanshi17/dsh-pi/blob/master/docs/README.zh-CN.md)。

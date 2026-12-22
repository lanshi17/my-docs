---
title: 使用指南总览
sidebar_label: 使用指南总览
---

# 使用指南总览

本目录把 `dsh-pi` 的日常使用拆成独立页面，便于按任务查阅；完整的字段、命令与
行为细节仍以仓库原文为准，见 [文档目录](/projects/dsh-pi/directory/)。

## 第一次使用

1. 按[安装与首次启动](/projects/dsh-pi/getting-started/install/)安装并启动。
2. 在[模型与供应商](/projects/dsh-pi/models/providers/)执行 `/provider add`，保存
   密钥并选择默认模型；密钥管理见[凭据与临时密钥](/projects/dsh-pi/models/credentials/)。
3. 阅读[界面与交互](/projects/dsh-pi/usage/interface/)了解输入框、斜杠菜单与快捷键。
4. 在任意 Git 工作区试一次[文件预览与 Git 审阅](/projects/dsh-pi/usage/previews/)：
   按 `F4` 或运行 `/changes`。

## 页面导航

| 主题 | 页面 |
| --- | --- |
| 主界面、快捷键、主题/语言/输出 | [界面与交互](/projects/dsh-pi/usage/interface/) |
| `F4` / `/changes` / `/preview` 嵌入式预览 | [文件预览与 Git 审阅](/projects/dsh-pi/usage/previews/) |
| 输入预测、历史、搜索、复制/导出、SSH 附件 | [输入、历史与搜索](/projects/dsh-pi/usage/composer/) |
| `/context`、`/settings`、`/status`、`/dsh stats` 等面板 | [诊断与设置面板](/projects/dsh-pi/usage/panels/) |
| 会话分支、恢复、队列、计划、后台与自动化 | [会话与工作流](/projects/dsh-pi/usage/sessions/) |
| `dsh_decide` / `dsh_dispatch` / `dsh_assess` 与 swarm | [多智能体编排](/projects/dsh-pi/usage/orchestration/) |
| `dsh-pi -p`、JSON 事件、管道、ACP | [Headless、脚本与 ACP](/projects/dsh-pi/usage/headless/) |
| Notify、飞书长连接、触发器与 `/events` | [事件与自动化](/projects/dsh-pi/usage/events/) |
| 插件键、终端设置、环境变量、OCR/搜索/记忆 | [配置参考](/projects/dsh-pi/configuration/) |
| 数据目录、备份、更新、排障 | [运维与数据](/projects/dsh-pi/operations/data/) |
| 开发命令、仓库布局、实机演示 | [开发与参考](/projects/dsh-pi/reference/development/) |

## 命令速查

| 想做什么 | 操作 |
| --- | --- |
| 查看全部命令 | 输入 `/` 或 `/help`；`/hotkeys` 列出所有快捷键 |
| 浏览命令历史 | 空输入框按 `↑`/`↓`，或 `Ctrl+P` / `/history` |
| 搜索会话内容 | `Ctrl+F` / `/find [text]` |
| 查看 Git 改动 | `F4`、`/changes`、`/git diff` |
| 查看直接文件 | `/preview README.md:20` |
| 切换右侧会话栏 | `Ctrl+B` |
| 采用预测的下一句 | 输入框按 `Tab`，或行尾按 `→`；`Esc` 忽略 |
| 查看上下文与缓存 | `/context` 或 `/tokens`；`/status` 查看完整会话状态 |
| 切换模型/推理档位 | `/model`、`/effort` |
| 切换语言/主题 | `/lang zh`、`/theme violet` |
| 退出 | `/exit` 或空输入框连按两次 `Ctrl+C` |

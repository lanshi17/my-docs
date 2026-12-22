---
title: 配置总览
sidebar_label: 配置总览
---

# 配置总览

## 私有数据目录

- `dsh-pi data` 输出私有数据目录：包安装使用 `~/.dsh-pi/data`，源码 checkout 使用
  仓库内 `data/`（`node_modules` 共享调用者安装的私有目录）。
- 其中 `data/dsh/` 保存 SQLite、`credentials.key`、附件、blob 与 profile；运行中
  进程里的 `~` 指向该私有目录。
- 偏好位于 `data/.dsh-pi/`；项目规则、记忆、导出位于
  `data/dsh/workspaces/ <工作区绝对路径 SHA-256> /`。
- 项目级配置仍可读取工作区内的 `.dsh-pi/`（规则、命令、hooks、tools 等）。

## Profile 文件

profile 位于 `$DSH_HOME/profiles/dsh-pi/`：

- `package.json`：声明 dependencies 与 bundle 列表（`dsh-base`、`dsh-pi`）。
- `cordis.yml`：composed profile 根（空数组）。
- `cordis.patch.yml`：用户覆盖层，顶层 YAML patch 数组；可覆盖 `dsh-pi`、
  `llm-pi-ai`、`tui`、`tool-todo`、`skill-filesystem` 等行或 `disabled: true`。
- 不要编辑 `cordis.yml` 或包内 `cordis.patch.yml` 来调用户配置；它们是 bundle 层。

发布 bundle patch 已禁用 HMR（`- id: hmr disabled: true`），修改 profile、目录投影或
替换包只在下一个会话生效。要显式启用可加 `- id: hmr disabled: false`，但任何
profile 改动或包替换会重组所有启用 HMR 的终端。

## 计划进度提醒

发布 bundle 在 `tool-todo` 启用 DSH 内置 stale-list reminder（默认 24 步）：
未完成 todo 列表超过间隔未更新时，下一次请求附带当前列表提醒。计划条、`/todo`、
DSH Hub 与 DSH stats 读取同一 turn-scoped `todo/write` 折叠。覆盖示例：

```yaml
- id: tool-todo
  config:
    allowParallelInProgress: true
    reminder:
      enabled: true      # false 可关闭
      intervalSteps: 48  # dsh-pi 默认 24
```

## 配置页面

| 页面 | 内容 |
| --- | --- |
| [插件配置](/projects/dsh-pi/configuration/plugin/) | `dsh-pi` 行全部常用键、默认值、Notify/触发器/飞书字段 |
| [终端设置与环境变量](/projects/dsh-pi/configuration/terminal/) | `tui` 行、`~/.dsh-pi/settings.json`、环境变量、偏好项 |
| [OCR、搜索、记忆与裁判](/projects/dsh-pi/configuration/services/) | OCR presets、Web Search 引擎、记忆向量、TypeSafe judge、自进化、传输重试、DeepSeek API 扩展 |

完整 schema、类型、默认值与所有嵌套键见
[CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)。
修改配置后运行 `/dsh config` 可查看当前生效摘要。

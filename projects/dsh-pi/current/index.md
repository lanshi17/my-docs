---
id: index
title: dsh-pi
slug: /
---

# dsh-pi

`dsh-pi` is the native fullscreen coding terminal and plugin for
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH). It
keeps the interactive TUI, print/JSON, RPC, SDK and ACP entry points on one
shared DSH agent loop while adding a complete terminal workflow: embedded file
previews, Git review, live token and KV-cache diagnostics, model-generated
prompt prediction, encrypted provider credentials, multi-agent orchestration
and event-driven Feishu tasks.

- [使用指南](/projects/dsh-pi/usage/)
- [文档目录](/projects/dsh-pi/directory/)
- [配置参考](/projects/dsh-pi/configuration/)
- [Live demos](https://github.com/lanshi17/dsh-pi#live-demos)
- [npm package](https://www.npmjs.com/package/@deepseek-harness-pi/dsh-pi)
- [README](https://github.com/lanshi17/dsh-pi/blob/master/README.md)
- [CHANGELOG](https://github.com/lanshi17/dsh-pi/blob/master/CHANGELOG.md)
- [GitHub](https://github.com/lanshi17/dsh-pi)

## Highlights

- **Embedded file previews** — `F4` or `/changes` opens Git changes in a
  right-hand rail occupying one third of the screen; `Tab` switches between the
  patch and the file on disk, `/preview README.md:11` jumps to a line, and
  completed tasks with edits open their **Task edits** automatically.
- **Model-generated prompt prediction** — after a turn or a typing pause, the
  model proposes the next follow-up as ghost text inside the composer. Press
  `Tab` or `→` at end-of-line to fill it, `Esc` to dismiss, or toggle it live in
  `/settings`.
- **Framed diagnostics and live panels** — `Ctrl+B` toggles the session side
  panel; `/context`, `/settings`, `/events`, `/settings events`, `/dsh stats`,
  `/dsh hub`, `/status`, `/tool`, `/git diff` and `/resume` open scrollable
  overlays with full pagination.
- **Built-in provider catalog and DeepSeek APIs** — `/provider add` searches
  the built-in catalog, stores API keys encrypted with AES-256-GCM in SQLite,
  and selects a default model. DeepSeek Responses, Anthropic Messages and
  OpenAI-compatible routes are supported.
- **OCR, search and memory** — DeepSeek OCR, MinerU (`custom`, `precise` or
  keyless `agent`) and PaddleOCR (`custom` or `cloud`) are configurable in
  `/settings ocr`; the `dsh-pi-public` `web_search` fallback covers 11 engines;
  curated memory adds hybrid exact + vector search.
- **Event-driven operations** — Feishu / Lark messages arrive over the official
  SDK long connection, pass declarative `triggers`, persist in the DSH SQLite
  task queue, and reply through Feishu or the configured notification-hub
  `/notify` channel. `/events` and `/settings events` expose status and
  configuration.
- **Orchestration and data center** — `dsh_decide`, `dsh_dispatch` and
  `dsh_assess` coordinate native subagents; `/data` manages cross-workspace
  sessions, backups, provider routes and encrypted keys; `/secrets` keeps
  temporary session-only credentials.

## Quick start

Requires [Bun](https://bun.sh/) `>=1.4.4` and DSH `0.3.x`
(`>=0.3.0-rc.2 <0.4.0`); DSH itself runs on Node `^22.19 || >=24`. Release
packages include native TUI modules for Linux/macOS x64 and arm64, and Windows
x64. Building from source additionally needs `rustup` and a platform linker.

```bash
bun install -g @deepseek-ai/dsh @deepseek-harness-pi/dsh-pi
dsh-pi
```

First launch initializes a DSH profile. Then:

1. Run `/provider add`, search for DeepSeek or another provider, and enter the
   masked API key; `Enter` saves the route and selects its default model.
2. Type `/` to browse commands, `/git diff` to review changes, or `Ctrl+B` to
   toggle the live session panel.
3. Ask a question such as `Explain the first example in @README.md`; after the
   turn, press `Tab` or `→` to accept the predicted follow-up.

Use `dsh-pi data` to print the private data directory, `dsh-pi setup` to repair
the profile, `dsh-pi doctor` to check runtime health, and
`dsh-pi update [--check]` to update `dsh-pi` itself.

## 文档结构

- [快速开始](/projects/dsh-pi/getting-started/install/)
- [终端使用与工作流](/projects/dsh-pi/usage/)：界面、预览、输入、面板、会话、编排、headless
- [模型与凭据](/projects/dsh-pi/models/providers/)
- [事件与自动化](/projects/dsh-pi/usage/events/)
- [配置参考](/projects/dsh-pi/configuration/)
- [运维与数据](/projects/dsh-pi/operations/data/)
- [开发与参考](/projects/dsh-pi/reference/development/)

## Current release

Version `0.17.3` adds schema-gated SQLite storage with content-addressed session
payload blobs, hybrid curated-memory search, self-update, the persistent inbound
task queue with Feishu long-connection events and declarative triggers, refined
tool labels and the firework activity indicator. The inbound surface uses the
Feishu long connection and the notification-hub `notify` channel; the local
webhook receiver, Notify WebSocket trigger and Feishu callback transport are
retired.

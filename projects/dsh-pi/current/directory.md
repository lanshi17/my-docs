---
id: directory
title: 文档目录
sidebar_label: 文档目录
---

# dsh-pi 文档目录

本页是 `dsh-pi` 文档的总索引：本站阅读路径、GitHub 仓库原文、演示与发布资源，以及
按任务查找的入口。仓库内的 `README.md`、`CHANGELOG.md` 与 `docs/*.md` 是权威原文；
本站页面提供经整理的使用指引，链接中的仓库路径对应 `lanshi17/dsh-pi` 的 `master`
分支。

## 1. 本站页面

| 页面 | 内容 |
| --- | --- |
| [Overview](/projects/dsh-pi/) | 项目简介、核心特性、快速开始与当前版本 |
| [使用指南](/projects/dsh-pi/usage/) | 安装、模型/凭据、TUI、编排、事件与通知、配置、Headless/ACP、备份、排障 |
| [文档目录](/projects/dsh-pi/directory/) | 本页；仓库文档与专题入口索引 |

## 2. 仓库核心文档

| 文档 | 内容 | 适合何时阅读 |
| --- | --- | --- |
| [README.md](https://github.com/lanshi17/dsh-pi/blob/master/README.md) | 仓库总览、Quick Start、Live Demos、Repository Details、开发与验证命令 | 第一次接触项目或查阅演示 |
| [docs/README.zh-CN.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/README.zh-CN.md) | 完整中文文档、中文实机演示与快速上手 | 中文读者完整阅读 |
| [docs/COMMANDS.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/COMMANDS.md) | 数据处理、`/dsh` 控制面、终端 slash 命令、会话控制、快捷键与 `/dsh evolve` | 查命令/快捷键行为 |
| [docs/CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md) | profile、HMR、计划提醒、插件/终端配置键默认值、Notify/触发/飞书/事件、DeepSeek API、OCR/搜索、环境变量 | 修改 profile 或排障配置 |
| [docs/FEATURES.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/FEATURES.md) | 默认交互终端、预览、SSH 复制/附件、工作风格、规则/记忆、技能/魔法关键词、自进化、TypeSafe judge | 了解功能细节与交互语义 |
| [docs/ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md) | profile、自进化、委托、headless、ACP、入站事件与共享任务队列、终端、维护 OMP/DSH、不变量 | 开发或审查架构 |
| [docs/ORCHESTRATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ORCHESTRATION.md) | 多智能体编排审计、`dsh_decide`/`dsh_dispatch`/`dsh_assess`、恢复、swarm 准入与证据范围 | 修改编排/委托策略 |
| [docs/GLOSSARY.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/GLOSSARY.md) | 领域术语权威定义（Profile、Installation Lease、Trust Store 等） | 命名新类型/模块或阅读源码 |
| [docs/DEOMP-ROADMAP.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/DEOMP-ROADMAP.md) | DEOMP 路线图与规划记录 | 了解长期演进方向 |
| [docs/perf/startup-baseline.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/perf/startup-baseline.md) | 启动性能基线与测量说明（附 [JSON 数据](https://github.com/lanshi17/dsh-pi/blob/master/docs/perf/startup-baseline.json)） | 做性能回归分析 |

## 3. 演示与发布资源

| 资源 | 说明 |
| --- | --- |
| [Live demos](https://github.com/lanshi17/dsh-pi#live-demos) | v0.17.3 英文与中文实机演示：预览、预测补全、面板巡览、供应商接入 |
| [docs/assets](https://github.com/lanshi17/dsh-pi/tree/master/docs/assets) | 演示 GIF 与欢迎页截图资源 |
| [CHANGELOG.md](https://github.com/lanshi17/dsh-pi/blob/master/CHANGELOG.md) | 版本历史与 breaking changes |
| [npm package](https://www.npmjs.com/package/@deepseek-harness-pi/dsh-pi) | 发布包与版本信息 |
| [package.json](https://github.com/lanshi17/dsh-pi/blob/master/package.json) | 依赖、脚本与发布元数据 |
| [dsh-plugin.json](https://github.com/lanshi17/dsh-pi/blob/master/dsh-plugin.json) | 插件清单（DSH v0.15 schema） |
| [THIRD_PARTY_NOTICES.md](https://github.com/lanshi17/dsh-pi/blob/master/THIRD_PARTY_NOTICES.md) | 上游 oh-my-pi / Pi 归属声明 |
| [LICENSE](https://github.com/lanshi17/dsh-pi/blob/master/LICENSE) | MIT 许可证 |

## 4. 工程与治理文档

| 文档 | 内容 |
| --- | --- |
| [AGENTS.md](https://github.com/lanshi17/dsh-pi/blob/master/AGENTS.md) | 仓库硬约束：扩展面开放、高级行为可配置、单一事实源、多入口一致、消息/工具契约、宿主接管表现层 |
| [SPEC.md](https://github.com/lanshi17/dsh-pi/blob/master/SPEC.md) | 产品/行为规格说明 |
| [cordis.patch.yml](https://github.com/lanshi17/dsh-pi/blob/master/cordis.patch.yml) | 随包发布的 DSH bundle patch（终端行、session/credential/catalog 服务、技能目录、HMR 禁用等） |
| [scripts/](https://github.com/lanshi17/dsh-pi/tree/master/scripts) | 构建、native/package/architecture/manifest 检查、doctor、上游同步/验证 CLI |
| [test/](https://github.com/lanshi17/dsh-pi/tree/master/test) | Bun 单元测试、PTY app-boot 集成测试、预览/供应商/编排/上游测试 |

## 5. 按任务查找

| 你想…… | 先看 |
| --- | --- |
| 安装并接入第一个模型 | [使用指南 §1–2](/projects/dsh-pi/usage/) 与 README Quick Start |
| 查找某个 slash 命令或快捷键 | [COMMANDS.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/COMMANDS.md) |
| 修改 profile、开关某项功能或配置 provider | [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md) |
| 配置 Notify 通知或飞书事件任务 | 使用指南 §5 与 [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md) |
| 开启 OCR、Web Search、记忆向量搜索 | 使用指南 §6 与 [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md) |
| 研究多智能体委托与恢复 | [ORCHESTRATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ORCHESTRATION.md) |
| 理解内核、事件流与扩展边界 | [ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md) 与 [AGENTS.md](https://github.com/lanshi17/dsh-pi/blob/master/AGENTS.md) |
| 排查数据库、凭据或升级问题 | 使用指南 §8、§11 与 [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md) |
| 开发与提交改动 | README Development & Verification 与 [ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md) |

## 6. 文档约定

- `README.md` 与 `docs/*.md` 随发布包分发（`docs/perf`、`SPEC.md`、`AGENTS.md`、
  `ORCHESTRATION.md`、`GLOSSARY.md` 与 `DEOMP-ROADMAP.md` 主要服务于仓库开发；
  发布包内随 `files` 列表携带 `README.md`、`CHANGELOG.md`、`LICENSE`、
  `THIRD_PARTY_NOTICES.md`、`docs/FEATURES.md`、`docs/COMMANDS.md`、
  `docs/CONFIGURATION.md` 与 `docs/README.zh-CN.md`）。
- 修改行为时同步更新对应命令/配置文档与 `CHANGELOG.md`；涉及 profile、服务或
  多入口契约时同时核对 `AGENTS.md` 的硬约束。
- 本站 `dsh-pi` 文档的维护入口：
  [projects/dsh-pi/current](https://github.com/lanshi17/my-docs/tree/main/projects/dsh-pi/current)。

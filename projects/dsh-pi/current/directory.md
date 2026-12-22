---
title: 文档目录
sidebar_label: 文档目录
---

# dsh-pi 文档目录

本页是 `dsh-pi` 文档的总索引，按层级列出本站页面、GitHub 仓库原文与工程资料。
本站页面是可导航的整理版；仓库内 `README.md`、`CHANGELOG.md` 与 `docs/*.md`
是权威原文，链接指向 `lanshi17/dsh-pi` 的 `master` 分支。

## 1. 本站目录树

```text
dsh-pi
├─ Overview
├─ 文档目录（本页）
├─ 快速开始
│  └─ 安装与首次启动
├─ 终端使用与工作流
│  ├─ 使用指南总览
│  ├─ 界面与交互
│  ├─ 文件预览与 Git 审阅
│  ├─ 输入、历史与搜索
│  ├─ 诊断与设置面板
│  ├─ 会话与工作流
│  ├─ 多智能体编排
│  └─ Headless、脚本与 ACP
├─ 模型与凭据
│  ├─ 模型与供应商
│  └─ 凭据与临时密钥
├─ 事件与自动化
│  ├─ 事件与通知总览
│  ├─ Notify 渠道
│  ├─ 飞书长连接任务
│  └─ 触发器、事件面板与 Hooks
├─ 配置参考
│  ├─ 配置总览
│  ├─ dsh-pi 插件配置
│  ├─ 终端设置与环境变量
│  └─ OCR、搜索、记忆与裁判
├─ 运维与数据
│  ├─ 数据中心与备份
│  ├─ 更新与维护
│  └─ 故障排查
└─ 开发与参考
   ├─ 开发与验证
   └─ 实机演示
```

## 2. 本站页面

| 页面 | 内容 |
| --- | --- |
| [Overview](/projects/dsh-pi/) | 项目简介、核心特性、快速开始与当前版本 |
| [安装与首次启动](/projects/dsh-pi/getting-started/install/) | 环境要求、安装、自检、自动更新、HMR 注意事项 |
| [使用指南总览](/projects/dsh-pi/usage/) | 第一次使用路线、页面导航与命令速查 |
| [界面与交互](/projects/dsh-pi/usage/interface/) | 主界面、快捷键、输出/主题/语言/显示偏好 |
| [文件预览与 Git 审阅](/projects/dsh-pi/usage/previews/) | 嵌入式预览栏、按键、直接预览与 `/commit` |
| [输入、历史与搜索](/projects/dsh-pi/usage/composer/) | 输入预测、历史、find、复制/导出、SSH 附件、提示命令 |
| [诊断与设置面板](/projects/dsh-pi/usage/panels/) | `/context`、`/status`、`/settings` 等覆盖层 |
| [会话与工作流](/projects/dsh-pi/usage/sessions/) | 分支/恢复/worktree、队列/调度、后台、团队与工具 |
| [多智能体编排](/projects/dsh-pi/usage/orchestration/) | `dsh_decide`/`dsh_dispatch`/`dsh_assess` 与 swarm |
| [Headless、脚本与 ACP](/projects/dsh-pi/usage/headless/) | CLI 模式、管道、JSON 事件与 ACP |
| [事件与通知总览](/projects/dsh-pi/usage/events/) | 事件面组成、持久化队列与回复路由 |
| [Notify 渠道](/projects/dsh-pi/usage/events/notify/) | `/settings notify`、消息体与测试发送 |
| [飞书长连接任务](/projects/dsh-pi/usage/events/feishu/) | 飞书 SDK 长连接配置、筛选与回复 |
| [触发器、事件面板与 Hooks](/projects/dsh-pi/usage/events/triggers/) | `triggers` schema、`/events`、`/settings events`、hooks |
| [模型与供应商](/projects/dsh-pi/models/providers/) | `/provider add`、DeepSeek 接口、模型/档位/预设 |
| [凭据与临时密钥](/projects/dsh-pi/models/credentials/) | 加密凭据库与 `/secrets` 会话密钥 |
| [配置总览](/projects/dsh-pi/configuration/) | 数据目录、profile、计划提醒与配置入口 |
| [dsh-pi 插件配置](/projects/dsh-pi/configuration/plugin/) | `dsh-pi` 行配置键/默认值 |
| [终端设置与环境变量](/projects/dsh-pi/configuration/terminal/) | `settings.json`、`tui` 行、环境变量 |
| [OCR、搜索、记忆与裁判](/projects/dsh-pi/configuration/services/) | OCR presets、搜索链、向量记忆、TypeSafe、自进化、重试、API 扩展 |
| [数据中心与备份](/projects/dsh-pi/operations/data/) | `/data`、离线 CLI、SQLite schema、blobs |
| [更新与维护](/projects/dsh-pi/operations/maintenance/) | 升级、profile 变更、快照与诊断 |
| [故障排查](/projects/dsh-pi/operations/troubleshooting/) | 常见症状与处理 |
| [开发与验证](/projects/dsh-pi/reference/development/) | 仓库布局、检查命令、上游二创约束 |
| [实机演示](/projects/dsh-pi/reference/demos/) | v0.17.3 英文/中文演示与资源链接 |

## 3. 仓库核心文档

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

## 4. 工程与发布资料

| 文档/资源 | 内容 |
| --- | --- |
| [AGENTS.md](https://github.com/lanshi17/dsh-pi/blob/master/AGENTS.md) | 仓库硬约束：扩展面开放、高级行为可配置、单一事实源、多入口一致、消息/工具契约、宿主接管表现层 |
| [SPEC.md](https://github.com/lanshi17/dsh-pi/blob/master/SPEC.md) | 产品/行为规格说明 |
| [cordis.patch.yml](https://github.com/lanshi17/dsh-pi/blob/master/cordis.patch.yml) | 随包发布的 DSH bundle patch（终端行、session/credential/catalog 服务、技能目录、HMR 禁用等） |
| [CHANGELOG.md](https://github.com/lanshi17/dsh-pi/blob/master/CHANGELOG.md) | 版本历史与 breaking changes |
| [npm package](https://www.npmjs.com/package/@deepseek-harness-pi/dsh-pi) | 发布包与版本信息 |
| [package.json](https://github.com/lanshi17/dsh-pi/blob/master/package.json) | 依赖、脚本与发布元数据 |
| [dsh-plugin.json](https://github.com/lanshi17/dsh-pi/blob/master/dsh-plugin.json) | 插件清单（DSH v0.15 schema） |
| [scripts/](https://github.com/lanshi17/dsh-pi/tree/master/scripts) | 构建、native/package/architecture/manifest 检查、doctor、上游同步/验证 CLI |
| [test/](https://github.com/lanshi17/dsh-pi/tree/master/test) | Bun 单元测试、PTY app-boot 集成测试、预览/供应商/编排/上游测试 |
| [docs/assets](https://github.com/lanshi17/dsh-pi/tree/master/docs/assets) | 演示 GIF 与欢迎页截图资源 |
| [THIRD_PARTY_NOTICES.md](https://github.com/lanshi17/dsh-pi/blob/master/THIRD_PARTY_NOTICES.md) | 上游 oh-my-pi / Pi 归属声明 |
| [LICENSE](https://github.com/lanshi17/dsh-pi/blob/master/LICENSE) | MIT 许可证 |

## 5. 按任务查找

| 你想…… | 先看 |
| --- | --- |
| 安装并接入第一个模型 | [安装与首次启动](/projects/dsh-pi/getting-started/install/) 与 [模型与供应商](/projects/dsh-pi/models/providers/) |
| 查找某个 slash 命令或快捷键 | [界面与交互](/projects/dsh-pi/usage/interface/) / [会话与工作流](/projects/dsh-pi/usage/sessions/) / [COMMANDS.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/COMMANDS.md) |
| 修改 profile、开关某项功能或配置 provider | [配置总览](/projects/dsh-pi/configuration/) 与 [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md) |
| 配置 Notify 通知或飞书事件任务 | [事件与通知总览](/projects/dsh-pi/usage/events/) 及其子页面 |
| 开启 OCR、Web Search、记忆向量搜索 | [OCR、搜索、记忆与裁判](/projects/dsh-pi/configuration/services/) |
| 研究多智能体委托与恢复 | [多智能体编排](/projects/dsh-pi/usage/orchestration/) 与 [ORCHESTRATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ORCHESTRATION.md) |
| 理解内核、事件流与扩展边界 | [ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md) 与 [AGENTS.md](https://github.com/lanshi17/dsh-pi/blob/master/AGENTS.md) |
| 排查数据库、凭据或升级问题 | [数据中心与备份](/projects/dsh-pi/operations/data/) / [更新与维护](/projects/dsh-pi/operations/maintenance/) / [故障排查](/projects/dsh-pi/operations/troubleshooting/) |
| 开发与提交改动 | [开发与验证](/projects/dsh-pi/reference/development/) 与 [ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md) |

## 6. 文档约定

- 本站 dsh-pi 文档按主题拆分为多级目录；每个页面只负责一个清晰主题，页面间用
  站点绝对路径交叉链接。
- 修改行为时同步更新对应命令/配置文档与 `CHANGELOG.md`；涉及 profile、服务或
  多入口契约时同时核对 `AGENTS.md` 的硬约束。
- 本站源文件位于
  [projects/dsh-pi/current](https://github.com/lanshi17/my-docs/tree/main/projects/dsh-pi/current)；
  仓库原文随包分发 `README.md`、`CHANGELOG.md`、`LICENSE`、
  `THIRD_PARTY_NOTICES.md`、`docs/FEATURES.md`、`docs/COMMANDS.md`、
  `docs/CONFIGURATION.md` 与 `docs/README.zh-CN.md`。

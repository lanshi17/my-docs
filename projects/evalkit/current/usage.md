---
id: usage
title: Usage Guide
sidebar_label: Usage Guide
---

# EvalKit 使用指南（V1.0 Baseline）

本指南面向希望把 EvalKit 接入真实 **RAG QA** 或 **信息抽取（IE）** 项目的开发者，覆盖安装、CLI 工作流、Python API、插件扩展、Judge 配置、账本与恢复、Slurm dry-run，以及常见问题排查。

权威契约与设计基线见 [SPEC.md](https://github.com/lanshi17/EvalKit/blob/master/SPEC.md)、[ARCH-001](https://github.com/lanshi17/EvalKit/blob/master/docs/architecture/ARCH-001-evalkit-v1.md)、[ADR-001](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-001-core-contracts.md) 与 [ADR-002](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-002-v1-completion-contracts.md)；仓库规则见 [AGENTS.md](https://github.com/lanshi17/EvalKit/blob/master/AGENTS.md)；概览见 [README.md](https://github.com/lanshi17/EvalKit/blob/master/README.md)。

本指南按主题拆分为多级章节，可通过左侧导航或下方索引进入对应页面。

## 快速上手

- [1. 快速上手](./usage/quickstart.md) — 安装与自检、数据流心智模型。

## CLI 工作流

- [2. 用 CLI 跑通一个 RAG QA 示例](./usage/cli-rag-qa.md) — 最小脚本与 CLI 脚本契约。
- [2.2 YAML/JSON 声明式 Benchmark](./usage/cli-benchmark.md) — 锁定 `ArtifactRef` 的声明式定义。
- [3. 用 CLI 跑通一个 IE 示例](./usage/cli-ie.md) — 信息抽取 CLI 工作流。

## Python API

- [4. Python API：不用 CLI 的等价工作流](./usage/python-api.md) — 编程接口、Aggregator/Report、多 seed 与完整性校验。
- [4.4 运行时配置、锁定外部资源与标准 Target 协议](./usage/runtime-config.md) — runtime config、`ResourceRef`、`Target.predict` 与 1.2.0 新能力。

## 插件

- [5. RAG QA 插件详解](./usage/rag-qa-plugin.md) — 输入/输出契约、指标与 Judge 注入。
- [6. IE 插件与 JSON 语义归一化](./usage/ie-plugin.md) — Schema、指标与实体别名锁。

## 运行与扩展

- [7. 执行器、账本、失败恢复与 Slurm](./usage/runner-ledger-slurm.md) — Runner 选择、账本目录与 Slurm 扩展。
- [8. 自定义插件与 `evalkit.components` entry points](./usage/custom-plugins.md) — 外部插件包注册与发现。

## 参考

- [9. CLI 速查](./usage/cli-reference.md)
- [10. 常见问题排查](./usage/troubleshooting.md)
- [11. 测试与治理](./usage/testing-governance.md) — 本地验证命令、CI 与发布流程。
- [11.2 升级、迁移与 target 配置语义](./usage/migration.md) — 版本迁移说明与 target 解析优先级矩阵。

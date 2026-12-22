---
title: 快速上手
sidebar_label: Quick Start
---

# 1. 快速上手

## 1.1 安装与自检

从仓库根目录执行：

```bash
python3 -m venv --system-site-packages .venv
.venv/bin/python -m pip install -e "evalkit[dev]"
```

如果安装过程中需要 Slurm 扩展的 package metadata（不需要真实 Slurm 二进制即可使用 core 与 plugins）：

```bash
.venv/bin/python -m pip install -e "evalkit[slurm]"
```

验证环境和 CLI：

```bash
.venv/bin/python -m pytest -q evalkit/tests/
.venv/bin/evalkit --help
```

当前基线测试数量以 `pytest -q evalkit/tests/` 与 README Status 为准。GitHub Actions CI/release workflow 已配置（见 [测试与治理](./testing-governance.md)）；类型检查与 lint 尚未配置。

## 1.2 数据流心智模型

```text
Dataset ─▶ Sample ─▶ Test ─▶ ExecutionRecord ─▶ EvaluationRecord
                                      │                 │
                                      │                 ▼
                                      │          Evaluator / Metric
                                      │                 │
                                      ▼                 ▼
                            .evalkit/runs/<run_id>/  MetricResult
```

- **Dataset**：返回样本列表（dict 或 `Sample`），每个样本至少包含 `sample_id` 与 `input`，可含 `reference`、`metadata`；`metadata` 会持久化到 `EvaluationRecord` 并可供 evaluator 读取。
- **Target 组件与指纹**：target 可来自 legacy 脚本命名空间（`target`/`TARGET`/`build_target(config)`）或注册为 `@target` 锁定组件；组件 target 的 ref 写入 `RunManifest.target`。`@target(config=...)` 仅作为锁定配置进入 metadata 与 `ArtifactRef.digest`，不会合并进运行时 config（运行时 config 只来自 CLI `--config` 或 `run_benchmark(target_config=...)`，语义与解析优先级见 [升级、迁移与 target 配置语义](./migration.md)）。`RunManifest.target_fingerprint` 优先使用显式 `target_fingerprint`，其次 target 的 `__evalkit_fingerprint__`（或 `fingerprint` 属性），无显式指纹协议时回退到锁定 target ref digest；不可确定性指纹化对象（例如依赖 `repr` 内存地址）会抛 `SchemaError`。
- **Test**：执行推理/抽取，返回 prediction dict；不可预期的单样本异常或超时会被降级为 `failed`/`timeout` 记录，不中断整批任务。
- **Evaluator / Metric**：接收持久化的 `EvaluationRecord` 并产出每样本 `MetricResult`；对脏样本默认返回 `skipped`、`score=None`。
- **Ledger**：把 Manifest、执行记录、评估记录、指标结果与 trace 写入本地目录，支持幂等续跑、免推理重评分、比较和完整性校验。

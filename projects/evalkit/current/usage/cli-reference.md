---
title: CLI 速查
sidebar_label: CLI Reference
---

# 9. CLI 速查

| 命令 | 关键参数 | 说明 |
| --- | --- | --- |
| `evalkit run` | `--plugin`, `--script`, `--benchmark`, `--mode`, `--seeds`/`--seed`, `--concurrency`, `--timeout-s`, `--runtime`, `--strict-lock`, `--dataset`/`--test`/`--target`/`--evaluator`/`--aggregator` 及 version、`--judge-config`, `--config`, `--resource-base-dir`, `--summary-only`, `--allow-metric-errors`, `--output-dir`, `--slurm`, `--dry-run`, Slurm 资源参数 | 运行实验/声明式 Benchmark 并生成 Manifest/记录/指标/Report；target 可由插件/Benchmark ref/脚本解析；`--config` 作为 dataset/target 运行时配置覆盖 Benchmark 声明；`--resource-base-dir` 指定锁定资源基准目录；`--timeout-s` 设置逐样本超时并进入 runtime config digest；metric error 默认非零退出 |
| `evalkit re-eval` | `run_id`, `--script`, `--plugin`, `--mode`, `--evaluator`（可重复）与 version、`--metric` 与 version、`--aggregator` 及 version、`--strict-lock`, `--new-run-id`, `--summary-only`, `--allow-metric-errors`, `--output-dir` | 零推理重评分并写入新 run/Report |
| `evalkit compare` | `run_ids...`, `--strict-lock`, `--script`, `--config`, `--aggregator`/`--aggregator-version`, `--output-dir` | 输出每指标 `mean`、`std`、`ci95_low`、`ci95_high`、`ok_count`、`skipped_count`、`aggregation` |
| `evalkit verify` | `run_id`, `--script`, `--config`, `--strict-lock`, `--allow-unresolved`, `--allow-metric-errors`, `--allow-missing-integrity`, `--resource-base-dir`, `--output-dir` | 始终执行严格校验（接受显式 `--strict-lock`）：Manifest/ArtifactRef/样本指纹/组件解析/文件完整性/锁定资源摘要；通常需 `--script`/插件定义，离线核验用 `--allow-unresolved`；缺失/不可读 `integrity.json` 默认返回非零，显式 `--allow-missing-integrity` 降级告警并输出 `integrity_checked: false` |
| `evalkit lock` | `--benchmark`, `--output`, `--check`, `--write`, `--script`, `--plugin`, `--config`, `--resource-base-dir` | 从 registry 补齐缺失组件 digest、从基准目录计算缺失资源 digest，校验 BenchmarkSpec；`--check` 与现有文件不一致返回非零 `StaleBenchmarkLock`；默认仅输出预览，写文件需 `--output` 或 `--write` |
| `evalkit validate` | `--benchmark`, `--script`, `--plugin`, `--config`, `--resource-base-dir` | 解析全部 refs/digests 与 resources，仅求值 dataset（`--config` 覆盖 runtime dataset config）报告样本数与内容摘要，不执行 target |
| `evalkit components` | `list|describe [ID]`, `--kind`, `--version`, `--plugin`, `--script`, `--config` | 枚举/描述 registry 组件（含自动注册的内置 `target_predict`） |

`--output-dir` 默认 `.evalkit/runs`。`evalkit run --slurm --dry-run` 不会调用真实 Slurm；`--dry-run` 必须与 `--slurm` 搭配。

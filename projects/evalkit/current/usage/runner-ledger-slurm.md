---
title: 执行器、账本与 Slurm
sidebar_label: Runner, Ledger & Slurm
---

# 7. 执行器、账本、失败恢复与 Slurm

## 7.1 Runner 选择

```python
from evalkit.core import LocalRunner, MultiprocessingRunner

local = LocalRunner(concurrency=4, timeout_s=10.0)
mp = MultiprocessingRunner(concurrency=2, timeout_s=30.0)
```

- 单样本异常 → `ExecutionRecord(status="failed", error={...})`；超时 → `status="timeout"`；批次继续。
- `LocalRunner` 使用 daemon 线程，超时只把记录标记为 `timeout` 并返回，**不保证取消**仍在运行的线程及其副作用；需要硬超时/取消隔离时请使用 `MultiprocessingRunner`（超时会 terminate/kill 子进程）。
- Seed 贯通：Runner 执行时显式传递 `RunManifest.seed`，并由 `(seed, sample_id)` 确定性派生 per-sample seed；`LocalRunner` 与 `MultiprocessingRunner` 会向签名含 `seed` / `sample_seed` 参数的 test 注入 `seed` 与 `sample_seed`，执行期间可通过 `current_seed_context()` 读取当前上下文；内置 RAG/IE adapter 会将 seed 透传给声明 `seed`/`sample_seed` 参数的 target（或标记 `__evalkit_seed_consumed__ = true` 且读取上下文的 target），旧签名 `(sample, target)` 与旧 Runner `_dispatch` 子类保持兼容。未声明消费 seed 的 test/target 在 `summary` 与 CLI 输出中标记 `seed_consumed: false`；`seed_consumed: true` 表示 test/target 显式声明了 seed 消费协议。
- 幂等复用键为 `(run_id, sample_id, test_ref.digest, sample_fingerprint)`：除 test digest 外还要求 `input`+`reference` 规范指纹一致；`status == "ok"` 且指纹匹配的样本自动跳过，`failed`/`timeout` 或输入/参考变化会重新执行。同一 `run_id` 下数据集内容变化会因 `dataset_content_digest` 改变触发 manifest 身份冲突。
- `Test` 返回的 prediction 若包含 `"trace"`，会从 prediction 弹出并外置写入 JSONL，`ExecutionRecord.trace_ref` 指向该文件；若包含 `"usage"`，会校验后写入 `ExecutionRecord.usage`。

## 7.2 账本目录

一个 run 的落盘结构（位于 `--output-dir` 或 `.evalkit/runs` 下）：

```text
.evalkit/runs/<run_id>/
├── manifest.json
├── executions.jsonl
├── evaluations.jsonl
├── metrics.jsonl
├── report.json         # Report（聚合指标），纳入 integrity
├── integrity.json
├── traces/              # Test 返回 trace 时写入
└── slurm/               # SlurmRunner 的工作脚本、配置摘要、计划与结果
```

`manifest.json` 冻结 `RunManifest`（含 `dataset_content_digest`）；`strict_lock=True` 时所有 `ArtifactRef` 会重新校验 digest、要求可解析引用，并检查落盘文件完整性、样本指纹与数据集内容摘要。`integrity.json` 是严格校验必需的完整性清单：它防止手工修改 JSON/JSONL/`report.json` 后静默通过 verify，其自身缺失/不可读/格式错误默认 fail-closed 报错；显式 `--allow-missing-integrity` 才降级告警并标记 `integrity_checked: false`。`compare` 输出每指标 `mean`、`std`、`ci95_low`、`ci95_high`、`ok_count`、`skipped_count`、`aggregation`、`direction`。`RunManifest.env_digest` 仅覆盖运行时环境（Python 实现/版本、平台、machine）；依赖版本、git commit、PDF/解析器/Prompt/schema/HPO 等资产摘要必须写入显式 metadata/字段。

## 7.3 Slurm 扩展

`evalkit/runtime_slurm/` 是可选扩展，安装和使用 core + plugins 不需要 Slurm 环境。

CLI dry-run（不调用真实 `sbatch`）：

```bash
.venv/bin/evalkit run --plugin rag_qa --script my_experiment.py \
  --mode e2e --slurm --dry-run \
  --partition gpu --account research --qos normal \
  --cpus-per-task 2 --mem 8G --gpus 1 --time-limit 00:30:00 \
  --array-max-concurrency 2 --workdir . \
  --output-dir .evalkit/runs --run-id slurm-dry-run
```

输出 JSON 的 `slurm` 字段包含：

- `dry_run`: `true`
- `config` / `config_digest`: `SlurmConfig.summary()` 与确定性摘要
- `script_path` / `script`: 完整 `sbatch` 脚本（含 `set -euo pipefail`、环境变量快照、日志路径映射、`--resume` 幂等续跑调用）
- `manifest`: `runtime_name="slurm"`，其中 `dataset` / `test` / `evaluators` / `metrics` 组件指纹与本地运行一致

Python 直调：

```python
from evalkit.core import ArtifactRef, ExperimentLedger
from evalkit.runtime_slurm import SlurmConfig, SlurmRunner

config = SlurmConfig(
    partition="gpu",
    account="research",
    qos="normal",
    cpus_per_task=2,
    mem="8G",
    gpus=1,
    time_limit="00:30:00",
    array_max_concurrency=2,
    workdir=".",
)
runner = SlurmRunner(config, dry_run=True, ledger=ledger)
```

真实提交时注入实现 `SlurmCLI` 的客户端（默认是 `SubprocessSlurmClient`，封装 `sbatch`/`squeue`/`scancel` 并映射 timeout 与命令错误）：

```python
job_id = runner.submit(
    script_path,
    run_id="demo-slurm",
    sample_ids=["s1", "s2"],
    test_ref=test_ref,
    array=True,
)
state = runner.status(job_id)      # PENDING / RUNNING / COMPLETED / FAILED / TIMEOUT / CANCELLED
records = runner.collect(job_id, ledger=ledger)
runner.cancel(job_id)
```

Worker 将结果写到工作区的 `results/<sample_id>.json`（或完整 `ExecutionRecord` JSON），`collect` 会读取并转换为 `ExecutionRecord`；缺失结果或失败/超时状态会生成 failed/timeout 记录。再次运行同一 `run_id` 时只重提未完成的 array 分片，不会覆盖已完成记录。测试可通过 Mock `SlurmCLI` 完全离线验证状态机。

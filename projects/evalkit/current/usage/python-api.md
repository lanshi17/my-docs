---
title: Python API 工作流
sidebar_label: Python API
---

# 4. Python API：不用 CLI 的等价工作流

`evalkit.core` 暴露完整编程接口：装饰器、`ComponentRegistry`、`LocalRunner`、`MultiprocessingRunner`、`ExperimentLedger`、`eval_run`、`re_eval`、`compare`、`load_benchmark`、`run_benchmark`、`build_report`。

```python
from evalkit.core import (
    ComponentRegistry,
    ExperimentLedger,
    LocalRunner,
    aggregator,
    dataset,
    evaluator,
    eval_run,
    metric,
    re_eval,
    test,
)

registry = ComponentRegistry()


@dataset("demo_ds", version="1.0.0", registry=registry)
def load_data():
    return [
        {
            "sample_id": "s1",
            "input": {"question": "2+2?"},
            "reference": {"answer": "4"},
        }
    ]


@test("demo_test", version="1.0.0", registry=registry)
def run_test(sample, target):
    return {"answer": target(sample.input["question"])}


@metric("exact_match", version="1.0.0", registry=registry)
def exact_match(record):
    correct = record.prediction.get("answer") == record.reference.get("answer")
    return {"score": 1.0 if correct else 0.0}


@evaluator("demo_eval", version="1.0.0", metrics=[exact_match], registry=registry)
def evaluate(record):
    return [exact_match(record)]


def dummy_target(question):
    return "4"


ledger = ExperimentLedger(".evalkit/runs")
result = eval_run(
    dataset=load_data,
    test=run_test,
    evaluator=evaluate,
    target=dummy_target,
    runner=LocalRunner(concurrency=2),
    ledger=ledger,
    registry=registry,
    run_id="demo-run",
)
print(result.run_id, result.summary())
```

## 4.1 Aggregator 与 Report

每个 run 在 `MetricResult` 落盘后会生成 `Report` 并写入 `report.json`。自定义聚合使用 `@aggregator`，接收经过 `missing_policy` 处理的有效分数列表，返回标量或 `{"score": ..., "details": ...}`：

```python
@aggregator("mean_or_max", version="1.0.0", registry=registry)
def aggregate_scores(scores):
    return {"score": max(scores), "details": {"seen": len(scores)}}

result = eval_run(
    dataset=load_data,
    test=run_test,
    evaluator=evaluate,
    target=dummy_target,
    ledger=ledger,
    registry=registry,
    run_id="agg-run",
    aggregator=aggregate_scores,  # 也可用 aggregators={"exact_match": aggregate_scores}
)
print(result.report.model_dump(mode="json"))
```

不传自定义 aggregator 时，按 `MetricSpec.aggregation`（`mean`、`weighted_mean`、`micro_f1`、`macro_f1`）以及 `missing_policy`（`skip`、`zero`、`nan`、`error`）聚合：

- `weighted_mean` 读取每个 `MetricResult.details["weight"]`，缺失/负值或总权重为 0 时 fail-closed 为聚合 `error`（不再回退 mean）；
- `micro_f1` 汇总 `details` 的 `tp`/`fp`/`fn` 计算 `2tp/(2tp+fp+fn)`，缺字段或负值 fail-closed 为聚合 `error`；
- `mean`/`macro_f1` 对纳入的每个有效样本 `MetricResult.score` 做等权平均（合法 `0.0` 同样计入，不会自动视为缺失）；没有配对/不适用样本应由 evaluator/metric 返回 `status="skipped"`/`score=None` 而非 `0.0`，并配合 `missing_policy="skip"` 排除；需要 pooled 口径（例如汇总 hits/paired）时使用自定义 `@aggregator` 或 `micro_f1`/`details` 聚合，并在报告中标明统计口径；
- `skip` 忽略 skipped/error，`zero` 记 0 分，`nan`/`error` 在存在缺失时分别产出 `skipped`/`error` 的 `MetricReport`；
- `Report` 进入 `integrity.json` 校验，可用 `ledger.load_report(run_id, strict_lock=True)` 读取。
- `compare` / `summary()` 使用同一 `MetricSpec.aggregation`/`missing_policy` 与自定义 aggregator 语义，输出每指标 `aggregation`/`direction`；`strict_lock` 下 metric spec 无法解析会 fail-closed。
- 装饰器（`@dataset`/`@test`/`@evaluator`/`@metric`/`@aggregator`）支持 `config=`，`@aggregator` 的 options 也作为 config，均参与 `ArtifactRef.digest`；registry/verify 按 metadata config 重算摘要。

## 4.2 多 seed、统计区间、重评分与对比

```python
# 多 seed：每个 seed 生成独立 run_id，返回 result.run_ids 与 result.comparison
multi = eval_run(
    dataset=load_data,
    test=run_test,
    evaluator=evaluate,
    target=dummy_target,
    seeds=[42, 2026],
    ledger=ledger,
    registry=registry,
    run_id="demo-multi",
)
print(multi.summary())

# 升级 Evaluator / Metric 版本：复用已落盘 ExecutionRecord，不重新执行 Test
@metric("exact_match", version="2.0.0", registry=registry)
def exact_match_v2(record):
    # 示例：改动评分逻辑，旧 run 不会被修改
    return {"score": 1.0 if record.prediction.get("answer") == "4" else 0.0}


@evaluator("demo_eval", version="2.0.0", metrics=[exact_match_v2], registry=registry)
def evaluate_v2(record):
    return [exact_match_v2(record)]


upgraded = re_eval(
    result.run_id,
    [evaluate_v2],
    strict_lock=True,
    ledger=ledger,
    registry=registry,
)
print(upgraded.run_id, upgraded.reeval_of, upgraded.summary())

# 比较多个 run（同一 ledger 下）
comparison = ledger.compare(multi.run_ids)
print(
    comparison["exact_match"]["mean"],
    comparison["exact_match"]["std"],
    comparison["exact_match"]["ci95_low"],
    comparison["exact_match"]["ci95_high"],
)
```

`re_eval` 会：

- 读取源 run 的 `ExecutionRecord` 与 `EvaluationRecord`，不调用任何 `Test`；
- 写入新的 run 目录、新的 `RunManifest` 与新的 `Report`（复用 execution 的 `usage`/`latency_ms`）；
- 不修改源 `run_id` 下任何文件，适合快速迭代 Metric、Evaluator 或 Judge Prompt。

统计区间在 `mean`/`std` 基础上附加 `ci95_low`/`ci95_high`：多 run 对 seed 均值使用 t 分布 95% 区间，单 run 对样本分数计算；样本数不足 2 时为 `null`。`compare` 支持 `registry=`、`aggregator=`/`aggregators=` 参数，CLI `compare` 支持 `--script`/`--config`/`--aggregator`/`--aggregator-version`。

## 4.3 校验完整性

```python
manifest, executions, evaluations, metric_results = ledger.verify_run(
    result.run_id,
    strict_lock=True,
    registry=registry,
    # 离线核验可显式 allow_unresolved=True；存在 metric error 可显式 allow_metric_errors=True
)
```

校验包括：`integrity.json` 文件摘要（含 `report.json`）、记录间 `ArtifactRef` 跨引用一致性、`RunManifest.dataset_content_digest` 与 `ExecutionRecord.sample_fingerprint` 重算、manifest 内全部 dataset/test/evaluator/metric（及 report aggregator）在 registry 中解析并重算 digest。`strict_lock` 下任何引用无法解析都失败，除非显式 `allow_unresolved=True`（CLI `--allow-unresolved`）；存在 error metric 默认拒绝，除非 `allow_metric_errors=True`（CLI `--allow-metric-errors`）。任何篡改都会抛出 `DigestMismatchError` / `SchemaError` / `ArtifactNotFoundError`，Python API 调用方应将其视为失败。CLI 的 `verify` 会把异常转换为 JSON 错误与非零退出码，并输出 `report_path` 与已校验的 `report`。

`strict_lock` 还要求 run 目录内存在 `integrity.json`；文件缺失（例如账本复制/迁移丢失或被人为删除）、不可读、结构畸形或覆盖文件摘要不匹配都会抛 `DigestMismatchError`，不会静默跳过文件完整性检查。仅显式传入 `allow_missing_integrity=True` / CLI `--allow-missing-integrity` 时才允许对缺失/不可读（含读取或 JSON 解析失败）记录降级为告警，并在返回结果中标记 `integrity_checked: false`；结构畸形（payload/`files` 非对象）与可读文件的摘要不匹配仍必须失败。CLI 严格校验需要加载组件定义；离线审计时可显式传入 `--allow-unresolved`（但仍会校验 `integrity.json`）：

```bash
.venv/bin/evalkit verify <RUN_ID> --script my_experiment.py --output-dir .evalkit/runs
.venv/bin/evalkit verify <RUN_ID> --allow-unresolved --output-dir .evalkit/runs
# Explicit degraded verification when integrity.json is missing/unreadable
.venv/bin/evalkit verify <RUN_ID> --script my_experiment.py --allow-missing-integrity --output-dir .evalkit/runs
```

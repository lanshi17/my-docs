---
title: 声明式 Benchmark（YAML/JSON）
sidebar_label: Declarative Benchmark
---

# 2.2 YAML/JSON 声明式 Benchmark

声明式 Benchmark 与装饰器共用同一个 `ComponentRegistry`，但文件中的组件引用必须全部是显式锁定 `ArtifactRef`（`artifact_id`、精确 SemVer、`digest`）；`strict_lock` 固定为 `true`，不能写成 `false`，也不接受 `latest`。示例 `bench.yaml`：

```yaml
schema_version: "1.0.0"
benchmark_id: my-benchmark
dataset:
  artifact_id: my_rag_dataset
  version: 1.0.0
  digest: sha256:...
test:
  artifact_id: rag_qa_test
  version: 1.0.0
  digest: sha256:...
target:
  artifact_id: my_target_adapter
  version: 1.0.0
  digest: sha256:...
evaluators:
  - artifact_id: rag_qa_e2e_eval
    version: 1.0.0
    digest: sha256:...
metrics:
  - artifact_id: context_recall_at_k
    version: 1.0.0
    digest: sha256:...
aggregator:
  artifact_id: my_aggregator
  version: 1.0.0
  digest: sha256:...
seeds: [42, 2026]
```

运行：

```bash
.venv/bin/evalkit run --benchmark bench.yaml --script my_experiment.py \
  --output-dir .evalkit/runs --run-id bench-run

# 当 dataset/test/target/evaluator/metric 均由 entry point 插件提供时，无需 --script：
.venv/bin/evalkit run --benchmark bench.yaml --plugin my_project \
  --strict-lock --output-dir .evalkit/runs --run-id bench-run
```

要点：

- `--script` 继续提供 dataset/target 或脚本内组件；`--benchmark` 指定 declarative 定义，`--seeds` 显式覆盖 YAML 中的 `seeds`，`--aggregator` 可覆盖 YAML 中的 aggregator。若 YAML 声明了锁定 `target` ref，`run_benchmark` 会在推理前以 strict lock 解析并通过 `@target` 工厂构造 target，此时 CLI 的 `--target`/`--target-version` 会被拒绝以避免绕过锁定声明。
- 未声明 Benchmark `target` 时，CLI 按显式 `--target`（可带 `--target-version`）、非 plugin 模式下的 legacy 脚本命名空间 target、匹配 `--plugin` 前缀或脚本注册的 `@target` 组件、legacy 回退的顺序解析 target；多个候选需用 `--target` 显式选择，指定 `--target-version` 时跳过 legacy（完整优先级矩阵见 [升级、迁移与 target 配置语义](./migration.md)，契约测试见 `evalkit/tests/contract/test_cli_target_resolution_matrix.py`）。`--config` 作为运行时 config 传给 `@target` 工厂：仅当工厂签名包含名为 `config` 的参数（位置、仅位置或 keyword-only）或 `**kwargs` 时传入；其他名称的位置参数不会被填充，存在无法满足的必需参数时抛 `SchemaError`，无参数工厂不传。`@target(config=...)` 只参与组件 digest 锁定，不会合并进运行时 config。
- Benchmark 还可声明 `dataset_config`/`target_config` 与 `resources`（`ResourceRef` 列表），详见 [运行时配置、锁定外部资源与标准 Target 协议](./runtime-config.md)；CLI `--config` 同时作为 dataset 与 target 的运行时配置覆盖声明值，资源基准目录通过 `--resource-base-dir` 指定。
- 省略 `metrics` 时由 evaluator metadata 推导；显式提供 `metrics` 时必须与 evaluator metadata 的 metric refs 完全一致，否则抛 `SchemaError`。`seeds` 不允许重复。
- 显式调用方的 `judge_config`/`target_fingerprint` 参数可以覆盖 YAML/JSON 中对应字段；未传时使用声明值。执行前会以 strict lock 校验 target/aggregator/metric refs，避免推理后才失败。要让声明式 Benchmark 显式锁住缓存目标，可写入 `target` ref（推荐，同时锁定组件实现与 ref digest）以及 `target_fingerprint` 或由 CLI 传入 `--target-fingerprint`；未显式提供 `target_fingerprint` 时沿用 target 的 `__evalkit_fingerprint__`/`fingerprint` 协议，无显式协议时回退到 target ref digest，无法确定性指纹化时 fail-closed 抛 `SchemaError`。
- 加载、digest 校验、metrics 校验或执行失败均 fail-closed：CLI 向 stderr 输出 JSON 错误并返回非零退出码。
- Python 等价入口为 `load_benchmark(path)` + `run_benchmark(spec, target=..., ledger=..., registry=...)`。

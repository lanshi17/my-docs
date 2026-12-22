---
title: 运行时配置、资源与 Target 协议
sidebar_label: Runtime Config & Target Protocol
---

# 4.4 运行时配置、锁定外部资源与标准 Target 协议

## dataset_config / target_config

`@dataset` 与 `@target` 工厂共享运行时配置协议：仅名为 `config` 的参数或 `**kwargs` 接收运行时配置，其他位置参数不填充，无法满足的必需参数抛 `SchemaError`。Benchmark 可声明：

```yaml
dataset_config:
  samples:
    - sample_id: s1
      input: {question: q1}
target_config:
  variant: v2
resources:
  - resource_id: gold_manifest
    version: "2026.1"
    path: data/gold/MANIFEST.json
    digest: sha256:<64 hex>
```

- `run_benchmark(..., dataset_config=..., target_config=...)` 与 `eval_run(...)` 的显式参数覆盖 YAML 声明值，`None` 回退声明值；CLI `--config` 同时作为 dataset 与 target 的运行时配置并覆盖声明值。
- 生效配置写入 `RunManifest.dataset_config`/`target_config` 并纳入 manifest identity；旧 manifest（无这些字段）仍可加载；`re_eval` 保留这些字段。`@target(config=...)` 仍是锁定配置，不会合并进运行时配置。
- `@dataset` 可通过 `dataset_config` 注入 samples（例如 `return (config or {}).get("samples", [])`），无需模块级 `ContextVar` 或环境变量覆盖。

## 锁定外部资源 `ResourceRef`

- `ResourceRef(resource_id, version, path, digest)`：`path` 必须为相对 POSIX 路径且不含空段、`.`、`..`；`digest` 为 `sha256:<64 hex>`；同一 Benchmark/Manifest 内 `resource_id` 必须唯一。
- 运行前 core 解析并校验资源：`resolve_resource(ref, base_dir=...)` 检查路径 containment（含 symlink 解析）、要求常规文件并校验 SHA-256；缺失抛 `ArtifactNotFoundError`，摘要不符抛 `DigestMismatchError`，路径越界或非法声明抛 `SchemaError`。重复/冲突 `resource_id` fail-closed。
- `BenchmarkSpec.resources` 与 `RunManifest.resources` 记录锁定资源；资源路径默认相对进程 cwd，可用 `resource_base_dir` 或 CLI `--resource-base-dir` 指定。
- strict `verify_run` 会重新校验 manifest 资源摘要；`allow_unresolved=True` / `--allow-unresolved` 仅跳过缺失文件，不豁免摘要不符。插件/脚本可通过 `from evalkit.core import resolve_resource` 读取已验证资源文件。

## 标准 Target 协议与内置通用 test

```python
from evalkit.core import SampleView, eval_run, target_predict


class MyTarget:
    fingerprint = "sha256:..."  # 或实现 __evalkit_fingerprint__

    def predict(self, sample: SampleView):
        return {
            "answer": sample.input["question"],
            "usage": {"tokens": 12.0},
        }


result = eval_run(
    dataset=my_dataset,
    test=target_predict,
    target=MyTarget(),
    registry=registry,
)
```

- `Target` 协议定义 `predict(sample: SampleView) -> Mapping[str, Any]`；`SampleView` 同时支持属性与映射访问（`sample.input` 与 `sample["input"]` 等价）。可调用 target 作为回退：`predict_with_target(target, sample, *, seed=None, sample_seed=None)` 优先 `predict`，否则调用 target 本身。
- `predict_with_target` 仅向声明 `seed`/`sample_seed` 的目标方法转发 seed；预测非映射或异步结果抛 `SchemaError`；`usage`/`trace` 保留键原样交由 runner 按既有约定消费；目标指纹仍按 `__evalkit_fingerprint__`/`fingerprint`/ref digest 解析。
- 内置通用 test 组件 `target_predict@1.0.0`：`builtin_target_test_ref()` 返回锁定 `ArtifactRef`（可在 Benchmark YAML 中引用），`register_builtin_target_test(registry=None)` 注册到指定 registry；CLI registry 会自动注册它，因此插件/脚本无需再写通用预测 test 样板。内置 test 在 runner seed 上下文中读取 `current_seed_context()` 并转发 seed；`target_consumes_seed` 同时检查目标的 `predict` 方法。

## 富聚合器与策略（1.2.0）

```python
from evalkit.core import AggregatorRecord, aggregator


@aggregator("group_mean", version="1.0.0")
def group_mean(records: list[AggregatorRecord]):
    # records 含 sample_id/status/score/details/sample_metadata/input/reference
    dev = [item.score for item in records if item.sample_metadata.get("split") == "dev"]
    return {"score": sum(dev) / len(dev), "details": {"n": len(dev)}}
```

- 聚合器签名首个参数名为 `records` 时接收 `AggregatorRecord` 列表；否则保持旧 `scores`（`list[float]`）接口；`MetricReport.details.aggregator_interface` 为 `records` 或 `scores`。
- `MetricSpec`/`@metric` 支持：
  - `weight_key="weight"`：`weighted_mean` 从每个结果的 `details[weight_key]` 读取权重；
  - `empty_policy="skipped"`：有效分数为空时取 `skipped`（默认）/`zero`/`one`/`error`；
  - `zero_denominator_policy="auto"`：零分母时取 `auto`（`weighted_mean` 报错、`micro_f1` 返回 `0.0`）/`error`/`zero`/`one`/`skipped`。
- `compare` 恰好两个 run 时每指标新增 `paired`：`definition="candidate - baseline"`、`baseline_run_id`/`candidate_run_id`、匹配 `sample_ids`、`n`、`mean_diff`、`std`、`ci95_low`/`ci95_high`；单 run 或 ≥3 run 为 `null`。

## 资源组件、发现 API、重试/远程 target 与存储（1.2.0）

- `@metric`/`@evaluator`/`@aggregator` 可传 `resources=[resource_ref, ...]`：资源按排序进入 `sha256_callable(..., resources=...)` 组件 digest，并在运行前合并校验写入 `RunManifest.resources`；同一 `resource_id` 冲突 fail-closed。`ResourceResolver(base_dir=...).load(ref, loader)` 按 digest 缓存结果，`closure(refs)` 返回 `{resource_id: path}`。
- `collect_components(module_or_package)` / `register_components(registry, *sources)` 提供公共组件发现与批量注册（避免手写私有 attr 列表）。
- `LocalRunner`/`MultiprocessingRunner` 支持 `max_retries`、`retry_backoff_s`（CLI `--max-retries`/`--retry-backoff-s`）与 `cancel()`；失败样本按指数退避重试，取消时待执行样本记 `Cancelled`，非默认重试设置进入 runtime config digest。
- 可选 `evalkit.remote.HttpTarget(base_url, health_url=..., max_retries=..., retry_backoff_s=...)`：标准 `predict(sample, seed=..., sample_seed=...)`，请求携带确定性 `X-EvalKit-Request-Id`，`preflight()` 检查 `health_url`，429/5xx/网络错误重试并抛出带 `category` 的 `RemoteTargetError`。
- 可选 `ContentAddressedStore(root)`：`put_bytes`/`put_file`/`verify`/`read_bytes`/`export`/`snapshot`/`pin`/`verify_pinned`，篡改或缺失 fail-closed。

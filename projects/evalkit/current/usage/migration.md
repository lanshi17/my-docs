---
title: 升级、迁移与 Target 配置语义
sidebar_label: Migration & Target Semantics
---

# 11.2 升级、迁移与 target 配置语义

## 1.0.8 → 1.0.9 深路径 import 迁移

- `call_target_builder` / `resolve_target` 自 1.0.8 起位于 `evalkit.core.targets`，并由 `evalkit` 与 `evalkit.core` 导出。旧代码 `from evalkit.core.runner import resolve_target, call_target_builder` 会抛 `ImportError`；请改为 `from evalkit import resolve_target, call_target_builder`、`from evalkit.core import ...` 或 `from evalkit.core.targets import ...`。
- `resolve_component` 的规范位置为 `evalkit.core.registry`（`evalkit.core.registry.__all__` 导出）；`evalkit.core.runner.resolve_component` 保留为同一函数的兼容 re-export，现有深路径 import 不变。
- 公共导入路径承诺为 `evalkit` 与 `evalkit.core`；完整版本历史见 [CHANGELOG](https://github.com/lanshi17/EvalKit/blob/master/CHANGELOG.md)。

## `@target(config=...)`：锁定配置 vs 运行时配置

| 名称 | 来源 | 作用 |
| --- | --- | --- |
| 锁定配置（locked config） | `@target(..., config=...)` | 仅写入组件 metadata 并参与 `ArtifactRef.digest`，用于区分同源码不同锁定配置；不会传给工厂 |
| 运行时配置（runtime config） | CLI `--config`、`run_benchmark(target_config=...)`、`resolve_target(config=...)` | 构造 target 时传给工厂（仅当工厂签名接受 `config` 或 `**kwargs`）；不改变 `@target` 组件 digest |

- 两种配置不会自动合并或互相覆盖；工厂只接收运行时配置，未提供时为 `None`。
- 工厂签名协议：仅当存在名为 `config` 的参数（位置、仅位置或 keyword-only）或 `**kwargs` 时接收运行时配置；其他名称的位置参数不会被填入 config。存在无法满足的必需参数时 fail-closed 抛 `SchemaError`；无参数或仅含可选（非 `config`）参数的工厂按默认值调用。
- 建议：影响执行结果的开关放运行时配置；需要锁定组件身份的参数放 `@target(config=...)`，并在工厂默认值或实现中保持一致。

## CLI target 解析优先级矩阵

| 场景 | 结果 |
| --- | --- |
| Benchmark 声明锁定 `target` ref | 使用声明 ref；同时传 `--target`/`--target-version` 抛 `CliError` |
| 显式 `--target`（可带 `--target-version`） | 按 id（和版本）解析组件；缺失或版本不存在抛 `CliError` |
| 无 `--plugin` 且无 `--target-version`，脚本命名空间含 legacy `target`/`TARGET`/`build_target`/`make_target` | 优先使用 legacy target（`manifest.target = null`） |
| `@target` 组件选择（`--plugin` 前缀过滤，或无 `--plugin` 时脚本注册组件优先） | 唯一候选自动选择；多个候选且无显式 `--target` 抛 `Ambiguous target component` |
| 指定 `--target-version` | 跳过 legacy，仅在匹配版本的 `@target` 组件中选择；无匹配抛 `CliError` |
| 指定 `--plugin` 但无匹配组件且存在 legacy 命名空间 target | 回退 legacy target；否则抛 `No target component found` |
| 无任何 target 来源 | 返回 `None`（由使用 target 的 test 决定后续行为） |

对应契约测试：`evalkit/tests/contract/test_cli_target_resolution_matrix.py` 与 `evalkit/tests/e2e/test_target_plugin_cli_e2e.py`。

## 1.0.9 → 1.1.0 新特性与兼容说明

- 新增可选 `BenchmarkSpec`/`RunManifest` 字段：`dataset_config`、`target_config`、`resources`（默认 `null`/`[]`）；`schema_version` 保持 `1.0.0`，旧 manifest 无需迁移即可加载与校验。
- `@dataset` 工厂此前始终零参调用；现在若签名含名为 `config` 的参数或 `**kwargs` 会收到运行时配置（未传时为 `None`），零参或仅含可选非 `config` 参数的数据集行为不变。
- 新增标准 `Target` 协议与内置 `target_predict` test 组件；`SampleView`、`ResourceRef`、`resolve_resource`、`predict_with_target`、`target_predict`、`builtin_target_test_ref`、`register_builtin_target_test` 从 `evalkit` 与 `evalkit.core` 导出；`evalkit.core.runner` 继续 re-export seed 辅助。
- 设计记录见 [ADR-007](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-007-runtime-config-resources-target-protocol.md)。

## 1.1.0 → 1.2.0 新特性与兼容说明

- `MetricSpec` 新增可选字段 `weight_key`/`empty_policy`/`zero_denominator_policy`；默认值保持既有行为，旧指标 metadata 可加载。`@aggregator` 仅在首个参数名为 `records` 时接收 `AggregatorRecord`，否则保持 `list[float]`。
- `compare` 两 run 结果新增 `paired` 字段；单 run/多 run 为 `null`，既有 `mean`/`std`/`ci95_*` 字段不变。
- `@metric`/`@evaluator`/`@aggregator` 声明 `resources=` 时组件 digest 改变（资源 ref 排序后并入 digest），新运行会把资源写入 `RunManifest.resources`；未声明资源的组件 digest 不变。
- 新增公开 API：`AggregatorRecord`、`EmptyPolicy`、`ZeroDenominatorPolicy`、`ResourceResolver`、`collect_components`、`register_components`、`ContentAddressedStore`、`HttpTarget`、`RemoteTargetError`；CLI 新增 `lock`/`validate`/`components` 与 `--max-retries`/`--retry-backoff-s`。
- 设计记录见 [ADR-008](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-008-rich-aggregation-resources-governance.md)。

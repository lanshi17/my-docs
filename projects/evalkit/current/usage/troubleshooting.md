---
title: 常见问题排查
sidebar_label: Troubleshooting
---

# 10. 常见问题排查

| 现象 | 原因与处理 |
| --- | --- |
| `No dataset component found` | `evalkit run` 需要 `--script` 中定义 `@dataset`，或通过插件/显式 `--dataset` 提供数据集组件 |
| `No target component found` | 需要 `--script` 的 legacy target/build_target、`@target` 组件、`--target`/`--target-version` 或 `--plugin` 前缀下唯一 target 组件；声明式 Benchmark 可直接写入锁定 `target` ref |
| 声明式 Benchmark 报 `SchemaError` | `strict_lock` 必须为 true、字段不可多余、`metrics` 必须与 evaluator metadata 完全一致；文件必须是 `.yaml`/`.yml`/`.json` 或映射 |
| 声明式 Benchmark 报 `DigestMismatchError` | YAML/JSON 中 `ArtifactRef.digest` 与 registry/组件源码不一致；重新从 `__evalkit_ref__` 生成锁定引用 |
| `latency_ms`/`token_usage` 为 `skipped` | 没有执行延迟或目标未返回保留键 `usage`；让 target/test 输出 `usage`，或检查 `EvaluationRecord` 字段 |
| `Report` 聚合为 `error`/`skipped` | 检查 `MetricSpec.missing_policy`（`nan`/`error` 在存在缺失时产出对应状态）与自定义 aggregator 返回值是否为有限数值 |
| `Report` 聚合为 `error` 且提示缺少 `weight` 或 `tp`/`fp`/`fn` | `weighted_mean` 需要 `details.weight`，`micro_f1` 需要 `details.tp/fp/fn`；缺失时 fail-closed 不再回退 mean |
| `Metric score ... outside MetricSpec.value_range` | evaluator 返回的 score 超出 `@metric(value_range=...)` 或非有限；按错误定位的 sample/metric 修正分数或声明范围 |
| `Run ... contains ... error metric(s)` | 默认阻断 CLI/verify；修复指标错误，或显式 `--allow-metric-errors` 放行（Python `allow_metric_errors=True`） |
| `Locked ... cannot be resolved from the registry` | `verify --strict-lock` 需要所有 manifest 引用可解析；补 `--script`/插件加载定义，或显式 `--allow-unresolved` 离线核验 |
| `Run ... is missing integrity.json` | 账本复制/迁移丢失 `integrity.json` 或被人为删除；严格校验 fail-closed，不会静默跳过；从可信备份恢复完整性清单或重新运行生成账本，仅在明确接受降级时使用 `--allow-missing-integrity`（输出 `integrity_checked: false` + warning） |
| `Target of type ... cannot be fingerprinted` | 为目标实现 `__evalkit_fingerprint__`/`fingerprint` 协议，或显式传入 `target_fingerprint` |
| `Resource not found: ...` | `ResourceRef.path` 相对 cwd 或 `--resource-base-dir` 解析后文件不存在；检查路径与 `--resource-base-dir` |
| `Resource digest mismatch ...` | 外部资源内容与 `ResourceRef.digest` 不符；恢复资源文件，或更新 ref digest 并重新锁定 Benchmark/重跑 |
| `Resource ... path escapes the base directory` | 资源路径或 symlink 越出基准目录；改为基准目录内的相对路径 |
| `Target must expose predict(sample) or be callable` | 目标未实现标准 `Target.predict(sample)` 且不可调用；按 [运行时配置、锁定外部资源与标准 Target 协议](./runtime-config.md) 实现协议或改用 `predict_with_target` |
| `Target prediction must be a mapping` | `predict` 返回非字典/映射；返回 prediction dict（可含 `usage`/`trace` 保留键） |
| `Async targets are not supported` | 内置 `target_predict` 仅支持同步 predict；改用同步目标或自定义 test |
| `Dataset factory must accept runtime config ...` | `@dataset` 工厂声明了非 `config` 的必需参数；改名为 `config` 或接受 `**kwargs` |
| `StaleBenchmarkLock` | `evalkit lock --check` 发现 YAML 与当前生成结果不一致；重新运行 `evalkit lock --output ...` 或更新后提交 |
| `Remote target returned HTTP ...` | `HttpTarget` 请求失败；按 `RemoteTargetError.category`（`client`/`server`/`network`/`timeout`/`protocol`/`preflight`）定位 |
| `collect_components expects ...` | 传入的发现源不是 module/package/import 路径/可调用对象/可迭代组件集合 |
| `Stored object not found` / `Stored object digest mismatch` | 内容寻址存储对象缺失或被篡改；从可信来源重新 `put_file`/`put_bytes` |
| `Ambiguous evaluator/test component` | 同一 registry 中有多个同类组件；使用 `--evaluator` / `--evaluator-version` 或 `--test` 显式选择 |
| `Cannot hash callable source` | `@dataset` / `@test` 等组件必须定义在真实 `.py` 文件中（`inspect.getsource` 无法从 REPL 或交互式 lambda 提取源码） |
| `VersionLockError` | `strict_lock=True` 禁止隐式 `latest`；提供精确 SemVer 或使用带精确 `__evalkit_ref__` 的组件 |
| `DigestMismatchError` | 组件源码、Manifest 或落盘文件被修改；不要手工编辑 `executions.jsonl`/`manifest.json`，必要时重新运行 |
| `verify` 非零退出 | 常见于篡改 `manifest.json`/digest、缺失文件、未解析组件或 error metric；按错误 JSON 的 `type/message` 定位，fail-closed 不会静默回退 |
| IE alias 校验失败 | 传入的映射与 `alias_ref.digest` 不一致；显式传入同一映射或使用 `EntityAliasMap.from_aliases` 重新生成 |
| `fork()` DeprecationWarning | Python 3.14 下 PR-2 多进程测试的已知非阻断警告；不影响测试结果 |
| `--dry-run` 报错 | 必须同时传 `--slurm`；dry-run 只生成脚本/配置摘要/Manifest，不提交作业 |

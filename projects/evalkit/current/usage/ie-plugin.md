---
title: IE 插件与 JSON 归一化
sidebar_label: IE Plugin
---

# 6. IE 插件与 JSON 语义归一化

## 6.1 Schema 与指标

`IEInput` 支持 `task` 为 `ner`、`relation`、`attribute`、`nested_json`、`structured`；`IEOutput` 强制三个契约字段：`entities: list[dict]`、`relations: list[dict]`、`structured_data: dict`。

可用指标工厂：`make_entity_f1_metric(average="micro"|"macro")`、`make_relation_f1_metric`、`make_field_f1_metric`、`make_structured_exact_match_metric`、`make_schema_validity_metric`。

## 6.2 归一化规则

`compare_json(expected, actual, ...)` 返回 `JSONCompareResult`：

- 键序无关；列表按顺序；数字/字符串/布尔/None 类型严格区分。
- 浮点数使用 `abs_tol` / `rel_tol`（`math.isclose` 语义）。
- 缺失字段、额外字段、类型错误分别产生 `missing` / `extra` / `type` mismatch；数值或字符串不等产生 `value` mismatch。
- `field_f1` 来自叶级 `matched_leaves / expected_leaves / actual_leaves`；`structured_exact_match` 基于 `equal`。
- 实体/关系 F1 使用最大二分匹配（multiset 语义），重复实体/关系按数量区分，不会被集合合并。

## 6.3 显式实体别名映射与 `ArtifactRef` 锁

```python
from evalkit.plugins.ie import (
    EntityAliasMap,
    compare_json,
    lock_alias_map,
)

aliases = {"NYC": "New York City", "J. Doe": "Jane Doe"}
alias_ref = lock_alias_map(aliases)

result = compare_json(
    {"city": "New York City", "person": {"name": "Jane Doe", "age": 30}},
    {"person": {"name": "J. Doe", "age": 30}, "city": "NYC"},
    abs_tol=1e-6,
    rel_tol=1e-6,
    aliases=aliases,
    alias_ref=alias_ref,
)
assert result.equal and result.field_f1 == 1.0

# 也可以使用同时携带映射与 ref 的对象
alias_map = EntityAliasMap.from_aliases(aliases)
assert compare_json(
    {"city": "New York City"},
    {"city": "NYC"},
    aliases=alias_map,
).equal
```

约束：

- 别名映射必须作为显式参数（dict 或 `EntityAliasMap`）传入；仅传 `ArtifactRef` 而不提供显式映射会 `SchemaError`（fail-closed，禁止隐式读取外部词典）。
- 若同时传 `aliases` 与 `alias_ref`，映射摘要必须等于 `alias_ref.digest`，否则抛出 `DigestMismatchError`。
- 可用 `make_ie_evaluator(aliases=aliases, alias_ref=alias_ref, abs_tol=..., rel_tol=..., registry=registry)` 把归一化配置注入 evaluator 的全部指标。

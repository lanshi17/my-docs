---
title: 自定义插件与 entry points
sidebar_label: Custom Plugins
---

# 8. 自定义插件与 `evalkit.components` entry points

外部项目无需修改 EvalKit 主仓库即可注册自己的插件组件。示例包 `my_pkg` 中的 `plugin.py`：

```python
from evalkit.core import ComponentRecord, ComponentRegistry, metric, target


def register_components(registry: ComponentRegistry) -> list[ComponentRecord]:
    @metric("my_project_score", version="1.0.0", registry=registry)
    def my_project_score(record):
        return {"score": 1.0 if record.prediction else 0.0}

    @target("my_project_target", version="1.0.0", registry=registry)
    def build_target(config=None):
        class Adapter:
            def answer(self, sample):
                return "aspect"

        return Adapter()

    return [
        registry.resolve_ref(
            my_project_score.__evalkit_ref__,
            kind="metric",
        ),
        registry.resolve_ref(
            build_target.__evalkit_ref__,
            kind="target",
        ),
    ]
```

在外部项目的 `pyproject.toml` 中声明 entry point：

```toml
[project.entry-points."evalkit.components"]
my_project = "my_pkg.plugin:register_components"
```

安装该外部项目后：

```python
from evalkit.core import ComponentRegistry

registry = ComponentRegistry()
registry.discover_entry_points()
print([(r.kind, r.ref.artifact_id) for r in registry.components()])
```

CLI 的 `--plugin my_project` 会按插件前缀筛选已发现组件，并在唯一匹配时直接解析 `target` 组件（无需 `--script`）；多个同类组件请使用显式 `--dataset` / `--test` / `--target` / `--evaluator` 及版本参数。`evalkit verify` 会自动加载已安装插件以重算 manifest 中 dataset/test/target/evaluator/metric 的 digest；只有某组件定义来自脚本时才需要传 `--script`。CLI registry 同时自动注册内置 `target_predict@1.0.0` test 组件，脚本/插件只需提供 `@dataset`/`@target`/evaluator/metric 即可复用通用预测路径（见 [运行时配置、锁定外部资源与标准 Target 协议](./runtime-config.md)）。

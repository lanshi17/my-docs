---
title: CLI 示例：RAG QA
sidebar_label: RAG QA via CLI
---

# 2. 用 CLI 跑通一个 RAG QA 示例

`evalkit run` 支持 `--plugin`（复用已通过 entry point 注册的插件组件）与 `--script`（提供自定义 dataset 与 target 的 Python 脚本）。一个最小脚本如下，保存为 `my_experiment.py`：

```python
import os

from evalkit.core import dataset
from evalkit.plugins.rag_qa import RagQaInput

CONTEXTS = [
    "ctx-1 Paris is the capital of France",
    "ctx-2 France is in Europe",
]


@dataset("my_rag_dataset", version="1.0.0")
def load_data():
    mode = os.environ.get("EVALKIT_CLI_MODE", "e2e")
    reference = {"answer": "Paris"}
    if mode != "generation_only":
        reference = {
            "answer": "Paris",
            "contexts": list(CONTEXTS),
            "citations": ["ctx-1"],
        }
    return [
        {
            "sample_id": "s1",
            "input": {
                "question": "What is the capital of France?",
                "mode": mode,
            },
            "reference": reference,
        }
    ]


class MyRagTarget:
    """Replace run() with your real retriever / generator / pipeline call."""

    def run(self, request: RagQaInput):
        if request.mode == "generation_only":
            return {"answer": "Paris"}
        return {
            "answer": "Paris",
            "contexts": list(CONTEXTS),
            "citations": ["ctx-1"],
        }


# CLI 会在脚本命名空间中寻找 target（也支持 TARGET 或 build_target()）。
target = MyRagTarget()
```

运行三种模式：

```bash
.venv/bin/evalkit run --plugin rag_qa --script my_experiment.py \
  --mode retrieval_only --seeds 42 --output-dir .evalkit/runs --run-id rag-retrieval

.venv/bin/evalkit run --plugin rag_qa --script my_experiment.py \
  --mode generation_only --seeds 42 --output-dir .evalkit/runs --run-id rag-generation

.venv/bin/evalkit run --plugin rag_qa --script my_experiment.py \
  --mode e2e --seeds 42 2026 --concurrency 2 \
  --strict-lock --output-dir .evalkit/runs --run-id rag-e2e
```

要点：

- CLI 在加载脚本前设置环境变量 `EVALKIT_CLI_MODE`，脚本可据此构造对应模式的输入或输出。
- CLI 会自动把 `--script` 所在目录加入 `sys.path`，脚本可直接导入同级模块；`--config`（JSON 文件或字符串）通过脚本全局 `CONFIG`、环境变量 `EVALKIT_CLI_CONFIG`（canonical JSON）以及 `build_target(config)` 参数传入。
- 模式会用于选择插件 evaluator：`retrieval_only` 选择 `rag_qa_retrieval_eval`，`generation_only` 选择 `rag_qa_generation_eval`，`e2e` 选择 `rag_qa_e2e_eval`。
- `--seeds` 支持空格或逗号分隔，也支持 `--seed` 单值；多 seed 会生成多个 run id，例如 `rag-e2e-seed-42`、`rag-e2e-seed-2026`。
- `--concurrency` 控制本地 runner 并发度；`--runtime mp` 可切换 `MultiprocessingRunner`（需可序列化的组件/目标）。
- `--strict-lock` 会拒绝隐式 `latest` 解析，并强制校验组件 digest。
- CLI 成功时向 stdout 输出 JSON（含 `run_id`、`run_ids`、`manifest`、`manifest_path`、`summary`、`seed_consumed`、`metric_summary`、`metric_error_count`、`metric_results`、`report`、`reports`、`report_path`）；`--summary-only` 会省略逐样本 `metric_results`，只保留按 metric 的 `metric_summary`（含 `status`/`ok_count`/`skipped_count`/`error_count`/`value`/`aggregation`/`direction`）与落盘 `report_path`。错误向 stderr 输出 JSON 并返回非零退出码；存在 `error` metric 时 `run`/`re-eval` 默认返回非零并以 `status="error"` 输出，需显式 `--allow-metric-errors` 放行。多 seed 时顶层 `run_id`/`manifest`/`summary`/`report`/`report_path` 指向首个（主）seed run，全部 seed 结果在 `run_ids` 与 `reports` 中；读取多 seed 结果应遍历 `run_ids`/`reports`，不要只看顶层 `report_path`。`summary`/顶层 `seed_consumed` 表示 test/adapter 是否接受并消费 seed；未接受 `seed`/`sample_seed` 参数时为 `false`。

## 2.1 CLI 脚本契约

`--script` 加载的脚本应满足：

1. 至少定义一个带 `@dataset` 装饰的 dataset 组件（脚本命名空间中的装饰函数会被 CLI 注册）。
2. 定义一个模块级 `target`（或环境变量无关的 `TARGET` / `build_target(config)`；`--config` 解析结果会作为参数传入，未传时为 `None`）供插件 test 调用；target 应提供 `__evalkit_fingerprint__` 等稳定指纹。也可以改用 `@target("my_target_adapter", version="1.0.0")` 装饰工厂函数并通过 `--target`/`--plugin`/Benchmark `target` ref 选择，此时 target ref 会被锁定并写入 manifest；装饰器 `config=` 只参与锁定 digest，不传给工厂（见 [升级、迁移与 target 配置语义](./migration.md)）。
3. 需要自定义 test/evaluator/metric 时，使用 `evalkit.core` 的装饰器（或插件工厂函数）；可通过 `--dataset`、`--dataset-version`、`--test`、`--test-version`、`--evaluator`、`--evaluator-version` 显式指定组件 id 与版本。

如果不传 `--plugin`，CLI 会优先使用脚本内注册的 test/evaluator；如果注册了多个同类组件，需要使用显式 id 消除歧义。

---
title: RAG QA 插件
sidebar_label: RAG QA Plugin
---

# 5. RAG QA 插件详解

## 5.1 输入/输出契约

```python
from evalkit.plugins.rag_qa import RagQaInput, RagQaOutput, validate_rag_output

request = RagQaInput(question="What is the capital of France?", mode="e2e")
output = validate_rag_output(
    {
        "answer": "Paris",
        "contexts": ["ctx-1 Paris is the capital of France"],
        "citations": ["ctx-1"],
        "usage": {"prompt_tokens": 12, "completion_tokens": 4},
    },
    mode="e2e",
)
```

| 模式 | 必填输出 |
| --- | --- |
| `retrieval_only` | `answer: str`, `contexts: list[str]`, `citations: list[str]` |
| `generation_only` | `answer: str` |
| `e2e` | `answer: str`, `contexts: list[str]`, `citations: list[str]` |

所有模式均接受可选 `usage: dict[str, float]`（非负有限数值）；它通过保留键从 Test prediction 弹出，写入 `ExecutionRecord.usage` 并透传到 `EvaluationRecord`，不会污染落盘 prediction。Test 输出中的 `"usage"` 与 `"trace"` 一样属于保留键；非法 usage 会让该样本降级为 `failed`。

## 5.2 指标与配置

- `context_recall_at_k`：支持 `k` 配置与 `match`（`auto`/`id`/`text`）；通过 `make_context_recall_metric(k=5, match="text")` 生成带配置的 metric 组件。
- `answer_correctness`：支持 `match="exact"|"normalized"`；传入 `judge` 可切换为可注入 Judge。
- `faithfulness`：未传 `judge` 时使用离线规则 fallback（基于 context/reference 的词项覆盖率）；传入 Judge 时完全由 Judge 评分。
- `citation_precision`：按 reference citations（缺省时回退到 reference contexts）计算精确率。
- `latency_ms`：`direction="minimize"`，读取 `EvaluationRecord.latency_ms`（Runner 自动计时），缺少时返回 `skipped`。
- `token_usage`：`direction="minimize"`，读取 `EvaluationRecord.usage`：优先使用 `total_tokens`，否则对 usage 数值求和；缺少 usage 时返回 `skipped`。

默认的 `rag_qa_retrieval_eval` / `rag_qa_generation_eval` / `rag_qa_e2e_eval` 都会输出质量指标以及 `latency_ms`、`token_usage`；自定义 `metrics=[...]` 时完全使用调用方给定的指标列表。

## 5.3 注入 Judge 与 `judge_config`

```python
from evalkit.core import evaluator as evaluator_decorator
from evalkit.plugins.rag_qa import (
    JudgeConfig,
    LLMJudge,
    make_rag_evaluator,
)

judge_config = JudgeConfig(
    model_revision="llm-judge-v1",
    prompt_digest="sha256:" + "a" * 64,
    temperature=0.0,
)


def scorer(request, config):
    # 调用真实 LLM，按协议返回 float / JudgeVerdict / {"score": ...}
    return {"score": 1.0, "details": {"model": config.model_revision}}


judge = LLMJudge(scorer, judge_config)
evaluator_with_judge = make_rag_evaluator(
    "e2e",
    judge=judge,
    judge_config=judge_config,
    registry=registry,
)

# eval_run(..., evaluator=evaluator_with_judge, judge_config=judge_config.model_dump())
```

使用 LLM Judge 时，`RunManifest.judge_config` 必须透传 `model_revision`、`prompt_digest`、`temperature`；`LLMJudge` / `validate_judge_config` 会拒绝缺失或非法配置。

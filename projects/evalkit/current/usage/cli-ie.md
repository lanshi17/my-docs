---
title: CLI 示例：信息抽取（IE）
sidebar_label: IE via CLI
---

# 3. 用 CLI 跑通一个 IE 示例

保存为 `my_ie_script.py`：

```python
from evalkit.core import dataset
from evalkit.plugins.ie import IEInput

REFERENCE = {
    "entities": [
        {"text": "New York City", "type": "LOC"},
        {"text": "Jane Doe", "type": "PER"},
    ],
    "relations": [
        {"head": "Jane Doe", "relation": "lives_in", "tail": "New York City"}
    ],
    "structured_data": {
        "person": {"name": "Jane Doe", "age": 30, "score": 1.0},
        "city": "New York City",
    },
}


@dataset("my_ie_dataset", version="1.0.0")
def load_data():
    return [
        {
            "sample_id": "ie1",
            "input": {
                "text": "Jane Doe lives in New York City.",
                "task": "nested_json",
            },
            "reference": REFERENCE,
        }
    ]


class MyIExtractor:
    def run(self, request: IEInput):
        # 调用真实 IE 模型/抽取器，返回 IEOutput 契约字段
        return REFERENCE


target = MyIExtractor()
```

运行：

```bash
.venv/bin/evalkit run --plugin ie --script my_ie_script.py \
  --mode nested_json --seeds 42 --output-dir .evalkit/runs --run-id ie-demo
```

`ie` 默认 evaluator 会同时计算 `entity_f1`（micro 与 macro）、`relation_f1`、`field_f1`、`structured_exact_match`、`schema_validity`。

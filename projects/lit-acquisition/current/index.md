---
id: index
title: lit-acquisition
slug: /
---

# lit-acquisition

lit-acquisition is a multilingual biomedical literature acquisition toolkit:
parallel search across 18+ scholarly providers, citation-graph traversal,
open-access PDF resolution, an agent tool entry point, and an optional HTTP
service.

- [Usage guide](/projects/lit-acquisition/usage/)
- [PyPI package](https://pypi.org/project/lit-acquisition/)
- [README](https://github.com/lanshi17/lit-acquisition/blob/master/README.md)
- [HTTP service guide](https://github.com/lanshi17/lit-acquisition/blob/master/server/README.md)
- [Configuration template](https://github.com/lanshi17/lit-acquisition/blob/master/.env.example)
- [Changelog](https://github.com/lanshi17/lit-acquisition/blob/master/progress.txt)

## Quick start

```bash
pip install lit-acquisition
# or, for query translation, relevance gate, and neural rerank:
pip install "lit-acquisition[agent]"
```

```python
import asyncio
from lit_acquisition import search_literature

result = asyncio.run(
    search_literature("MECP2 Rett syndrome case report", limit=10)
)
print(result["summary"])
```

## Current release

`0.5.1` adds the public `/openapi.json` and `/docs` endpoints to the axum
service. The Docker image runs as an unprivileged user with a built-in
`/healthz` healthcheck.

---
id: index
title: EvalKit
slug: /
---

# EvalKit

EvalKit is a lightweight, plugin-based AI evaluation framework with
fail-closed contracts and an auditable experiment ledger.

- [Usage guide](/projects/evalkit/usage/)
- [PyPI package](https://pypi.org/project/evalkit-core/)
- [Repository overview](https://github.com/lanshi17/EvalKit/blob/master/README.md)
- [SPEC.md](https://github.com/lanshi17/EvalKit/blob/master/SPEC.md)
- [Architecture baseline](https://github.com/lanshi17/EvalKit/blob/master/docs/architecture/ARCH-001-evalkit-v1.md)

## Quick start

```bash
python3 -m venv --system-site-packages .venv
.venv/bin/python -m pip install -e "evalkit[dev]"
.venv/bin/python -m pytest -q evalkit/tests/
.venv/bin/evalkit --help
```

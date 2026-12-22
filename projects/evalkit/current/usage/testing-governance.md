---
title: 测试与治理
sidebar_label: Testing & Governance
---

# 11. 测试与治理

```bash
.venv/bin/python -m pytest -q evalkit/tests/
.venv/bin/evalkit --help
python3 scripts/check-docs-links.py --root . --check-ids AGENTS.md SPEC.md README.md docs
python3 scripts/secrets-scan.py --range origin/master..HEAD
```

## 11.1 GitHub Actions CI 与发布

- `.github/workflows/ci.yml`：在 pull request、`master` push、手动触发和 `workflow_call` 下运行 Python 3.11/3.14 pytest 矩阵、仓库内 docs checker、`git diff --check`、`scripts/secrets-scan.py` 变更范围扫描，以及 `python -m build` + `python -m twine check`。
- `.github/workflows/release.yml`：推送 `v*` tag 时复用 CI，校验 `v<TAG>` 与 `evalkit/pyproject.toml`/`evalkit/__init__.py` 版本一致，构建并 `twine check`，通过 `pypa/gh-action-pypi-publish` 与 GitHub OIDC `id-token: write` 发布到 PyPI。
- 一次性外部配置（仓库所有者完成）：在 PyPI 项目 `evalkit-core` 的 Trusted Publishers 添加 GitHub publisher（owner `lanshi17`、repo `EvalKit`、workflow `release.yml`、environment `pypi`），并在 GitHub 仓库创建 `pypi` environment（可加人工审批）。仓库不保存长期 PyPI token。
- 本地复现 CI 的关键命令：`.venv/bin/python -m pytest -q evalkit/tests/`、`python3 scripts/check-docs-links.py --root . --check-ids AGENTS.md SPEC.md README.md docs`、`git diff --check`、`python3 scripts/secrets-scan.py --range origin/master..HEAD`、`python -m build --outdir evalkit/dist evalkit`。

- 任务记录在 [docs/tasks/](https://github.com/lanshi17/EvalKit/tree/master/docs/tasks)，验证证据在 [docs/evidence/](https://github.com/lanshi17/EvalKit/tree/master/docs/evidence)。
- 设计记录见 [ADR-001](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-001-core-contracts.md)、[ADR-002](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-002-v1-completion-contracts.md)、[ADR-003](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-003-fail-closed-hardening.md)、[ADR-006](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-006-target-config-and-component-boundary.md)、[ADR-007](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-007-runtime-config-resources-target-protocol.md) 与 [ADR-008](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-008-rich-aggregation-resources-governance.md)。
- `evalkit/core/` 的纯净边界由 AST 契约门禁持续检查（禁止领域插件、Slurm 命令等业务依赖）。
- 修改 core 契约、Manifest/Output schema 或插件输出契约前，请先阅读 [AGENTS.md](https://github.com/lanshi17/EvalKit/blob/master/AGENTS.md) 的锁定规则与 [SPEC.md](https://github.com/lanshi17/EvalKit/blob/master/SPEC.md)。

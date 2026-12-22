---
id: index
title: EvalKit
slug: /
---

# EvalKit

EvalKit (`evalkit-core` 1.2.0) is a lightweight, plugin-based AI evaluation
framework with fail-closed contracts, locked external resources, and an
auditable experiment ledger.

- [Usage guide](/projects/evalkit/usage/)
- [Release notes](/projects/evalkit/releases/)
- [PyPI package](https://pypi.org/project/evalkit-core/)
- [CHANGELOG](https://github.com/lanshi17/EvalKit/blob/master/CHANGELOG.md)
- [Repository overview](https://github.com/lanshi17/EvalKit/blob/master/README.md)
- [SPEC.md](https://github.com/lanshi17/EvalKit/blob/master/SPEC.md)
- [Architecture baseline](https://github.com/lanshi17/EvalKit/blob/master/docs/architecture/ARCH-001-evalkit-v1.md)
- [ADR-007: runtime configs, resources, target protocol](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-007-runtime-config-resources-target-protocol.md)
- [ADR-008: rich aggregation and governance](https://github.com/lanshi17/EvalKit/blob/master/docs/adr/ADR-008-rich-aggregation-resources-governance.md)

## Highlights

- **Fail-closed by default** — digest-locked `ArtifactRef`s and `ResourceRef`s,
  strict verification, integrity manifests, and deterministic target
  fingerprints.
- **Runtime configs and resources** — `dataset_config`/`target_config` in
  Benchmarks and manifests, `@target`/`@dataset` factory protocols, and
  `ResourceResolver` cache/closure handles.
- **Standard target protocol** — `Target.predict(sample)`, `SampleView`,
  `predict_with_target`, and the built-in `target_predict` test component.
- **Rich aggregation and comparison** — `AggregatorRecord` context, weight/empty/
  zero-denominator policies, and sample-level paired diff with CI.
- **Governance tooling** — `evalkit lock`, `evalkit validate`,
  `evalkit components`, public component discovery, runner retry/cancel hooks,
  optional `HttpTarget`, and `ContentAddressedStore`.

## Quick start

```bash
python3 -m venv --system-site-packages .venv
.venv/bin/python -m pip install -e "evalkit[dev]"
.venv/bin/python -m pytest -q evalkit/tests/
.venv/bin/evalkit --help
```

---
id: index
title: AutomatedPubMed
slug: /
---

# AutomatedPubMed

AutomatedPubMed（`pubmed-dl`）是面向校园网机构权限的 PubMed 文献自动检索与 PDF
下载工具。它读取 PubMed 导出格式 CSV（`PMID, Title, ..., DOI`），按“订阅直链 →
文章页解析 → 开放获取回退”的顺序获取 PDF，并生成元数据索引与 BibTeX；支持分片
并发、断点续跑、每日自动检索、Python SDK 与 MCP 服务器。

> 合规边界：只下载本机构订阅覆盖或开放获取的内容；遇到反爬验证（Cloudflare /
> captcha）时如实记录为 `blocked_bot`，不破解、不伪造身份。工具仅用于个人科研
> 文献整理，请遵守各出版社使用条款与下载频率限制。

- [使用指南](/projects/automatedpubmed/usage/)
- [GitHub 仓库](https://github.com/lanshi17/AutomatedPubMed)
- [README](https://github.com/lanshi17/AutomatedPubMed/blob/master/README.md)

## Quick start

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -e .
.venv/bin/python -m pubmed_dl run --csv data/csv-ultrasound-set.csv --out downloads
.venv/bin/python -m pubmed_dl report --out downloads
```

## Highlights

- 基于校园网出口 IP 的机构订阅权限：Springer/Nature、Wiley、BMC、PLOS、MDPI、
  Frontiers、Dove 等出版社直链下载，其余记录回退到文章页解析与 Unpaywall OA。
- 真实 Chrome + CDP/Playwright 会话处理 Cloudflare 托管挑战，并有 browser-act
  第二引擎处理挑战型出版社。
- `--shard i/n` 分片并发与状态文件断点续跑，自动跳过已完成记录。
- PubMed E-utilities 检索、CSV 差集、自动下载与每日 systemd 任务组成完整流水线。
- 提供 Python API（`pubmed_dl.api`）与 stdio MCP 服务器（`pubmed-dl-mcp`）。
- 输出统一落在 `downloads/`：PDF、`index.csv`、`references.bib`、逐条状态
  `state*.jsonl`、分片日志与运行摘要。

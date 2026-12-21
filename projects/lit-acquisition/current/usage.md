---
id: usage
title: Usage Guide
sidebar_label: Usage Guide
---

# lit-acquisition 使用指南

本指南面向把 lit-acquisition 用于文献检索、Agent 工具调用与 HTTP 服务的开发者，覆盖安装、配置、检索工作流、多语言管线、引用图、PDF 下载、HTTP 服务与 Docker、Provider 支持、配置参考、排障与安全边界。

权威来源：[README.md](https://github.com/lanshi17/lit-acquisition/blob/master/README.md)、[server/README.md](https://github.com/lanshi17/lit-acquisition/blob/master/server/README.md)、[.env.example](https://github.com/lanshi17/lit-acquisition/blob/master/.env.example) 与 [progress.txt](https://github.com/lanshi17/lit-acquisition/blob/master/progress.txt)。

## 1. 快速上手

### 1.1 安装与版本

两个发行版共享同一代码库与 `import lit_acquisition` 导入面，在安装时选择：

| | Lite edition | Agent edition |
| --- | --- | --- |
| 安装 | `pip install lit-acquisition` | `pip install "lit-acquisition[agent]"` |
| 额外依赖 | — | `openai`（OpenAI 兼容客户端） |
| 配置 | 仅文献 provider API key | provider key + LLM 配置（`LIT_LLM_*`、`LIT_TRANSLATION_*`） |
| 查询翻译 | 关闭，仅源语言搜索 | 6 语言翻译（en、zh、ja、de、fr、ru） |
| 相关性门控 | 跳过并返回 `RELEVANCE_GATE_SKIPPED` | LLM 分类已下载 PDF |
| 神经重排 | 关闭，保留启发式排序 | cross-encoder 重排（`LIT_RERANK_ENABLED`） |
| 响应特性 | 最快：纯启发式排序，零 LLM 调用 | 更高精度；翻译/门控/重排增加延迟 |

```bash
# Lite edition：只需文献 API key，速度最快
pip install lit-acquisition

# Agent edition：LLM 配置 + agent 集成，精度更高
pip install "lit-acquisition[agent]"

# 可选：web 搜索兜底通道（Firecrawl / Tavily / SerpApi）
pip install "lit-acquisition[web-search]"
```

`rust-io` 原生扩展是可选优化，仅用于加速下载路径的 HTTP I/O；所有 18+ provider 均可通过内置纯 Python `httpx` 后端访问，不安装也能工作。

```bash
pip install "lit-acquisition[rust-io]"
```

Python 版本要求为 `>=3.12`。安装后自检：

```python
from lit_acquisition import __version__, llm_available, response_json_schema

print(__version__)                  # 0.5.1
print(llm_available())              # agent edition 且 client 层可用时为 True
print(response_json_schema()["$id"])  # lit-acquisition/response/v1.0
```

两个 edition 暴露相同符号；`llm_available()` 报告 agent edition 的 client 层是否已安装。在 lite edition 中，LLM 驱动的阶段会降级到纯启发式管线并给出显式告警（`RELEVANCE_GATE_SKIPPED`、`TRANSLATION_FAILED`），而不是抛异常。

### 1.2 配置

编程方式（只更新传入的字段，保留其余配置）：

```python
from lit_acquisition import configure, reload_config

configure(
    # 相关性门控与查询翻译使用的 LLM
    llm_base_url="https://api.openai.com/v1",
    llm_api_key="sk-...",
    llm_model="gpt-4o",

    # 可选：专用翻译模型（未设置时回退到上面的 LLM 配置）
    translation_base_url="https://api.openai.com/v1",
    translation_api_key="sk-...",
    translation_model="gpt-4o-mini",

    # 可选：web 搜索兜底通道
    firecrawl_api_key="fc-...",
    tavily_api_key="...",

    # 可选：网络代理
    proxy="http://127.0.0.1:7890",

    # 可选：提高限流额度的 API key
    pubmed_api_key="...",
    semantic_scholar_api_key="...",
)

# 需要从环境变量重新加载时调用
reload_config()
```

`configure()` 修改的是进程级单例配置；首次调用 `get_config()` 时从环境变量加载，之后返回缓存实例，`reload_config()` 丢弃缓存并重新读取环境变量。

环境变量方式：

```bash
export LIT_LLM_BASE_URL=https://api.openai.com/v1
export LIT_LLM_API_KEY=sk-...
export LIT_LLM_MODEL=gpt-4o
export LIT_SEMANTIC_SCHOLAR_API_KEY=...  # 可选
```

Python 包只读取**进程环境变量**与 `configure()`；只有 Rust HTTP 服务（`server/`）会在启动时加载 `.env`（通过 `dotenvy`）。`.env.example` 是覆盖全部服务与 provider 变量的注释模板，可复制后填写：

```bash
cp .env.example .env
```

环境中已存在的变量优先于 `.env` 文件中的值。

### 1.3 响应信封与 schema 版本

所有采集工作流（`online_acquisition_workflow`、`multilingual_acquisition_workflow`）都返回符合 `OnlineAcquisitionResponse` 的 dict，并携带 `schema_version`（当前为 `1.0`）：

| 字段 | 说明 |
| --- | --- |
| `success` | 工作流是否成功执行（`items` 为空也可能是 `true` 并带 `no_results` warning） |
| `schema_version` | 标准响应信封信版本，当前 `1.0` |
| `items` | 归一化后的文献条目列表（`OnlineAcquisitionItem`：title/authors/journal/year/doi/url/source/license 等） |
| `downloads` | 已下载文件记录列表 |
| `warnings` | 带代码前缀的告警列表，见 §6 |
| `route` | 路由信息：`prefer`、`used`（api/web/none）、`reason`、`fallback_used` |
| `raw` | 原始载荷（`compact` 模式下省略） |
| `candidate_links` | 下载阶段前的候选链接（`compact` 模式下省略） |
| `summary` | 一行人类/Agent 可读的结果摘要 |
| `diagnostics` | 结构化诊断：耗时、provider 状态/尝试次数/条目数/告警等 |

用 `response_json_schema()` 获取响应信封的 JSON Schema（draft 2020-12，`$id` 为 `lit-acquisition/response/v1.0`），可在调用方校验输出或检测格式漂移：

```python
import json
from lit_acquisition import response_json_schema

schema = response_json_schema()
print(json.dumps(schema, ensure_ascii=False)[:200])
```

## 2. 检索与工作流

### 2.1 Agent 工具入口 `search_literature`

把 `LITERATURE_SEARCH_TOOL_SCHEMA` 暴露给 LLM，并把函数调用分发到 `search_literature()`。结果紧凑、按相关性排序，并带每个 provider 的诊断。空结果按"操作成功"处理并附加 `no_results` warning，便于 Agent 放宽检索词而不是重试同一请求。

```python
from lit_acquisition import LITERATURE_SEARCH_TOOL_SCHEMA, search_literature

tools = [LITERATURE_SEARCH_TOOL_SCHEMA]
result = await search_literature("MECP2 Rett syndrome case report", limit=10)
```

参数（对应 `LITERATURE_SEARCH_TOOL_SCHEMA` 的 `parameters`）：

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `query` | string | 必填 | 疾病、基因、变异、药物或主题；空白字符串返回 `invalid_request` warning |
| `limit` | integer | 10 | 1–50；返回条目上限 |
| `language` | string | `auto` | `auto` 或 `multilingual`；仅在需要非英文文献时使用 `multilingual` |
| `literature_types` | string[] | `[]` | `case_report`、`sequencing`、`functional` |
| `provider` | string | 全部 | 限定单个 provider id，例如 `pubmed` |

返回值：`success`、`query`、`total`、`items`、`warnings`、`summary`、`diagnostics`、`providers`。`items` 中每条是紧凑字段：`rank`、`title`、`authors`（最多 6 位）、`year`、`journal`、`doi`、`url`、`source`、`literature_type`、`license`。工具边界不会向 Agent 抛异常：失败时返回 `success: false` 并带 `search_failed: ...`。内部调用时 `relevance_gate=False`、`compact=True`。

### 2.2 单 provider 搜索 `search_provider`

```python
import asyncio
from lit_acquisition import search_provider

async def main():
    result = await search_provider(
        provider="semantic_scholar",
        query="MECP2 Rett syndrome case report",
        limit=20,
    )
    print(f"Found {len(result.items)} items")
    for item in result.items:
        print(f"  - {item.get('title', 'untitled')}")

asyncio.run(main())
```

签名为 `search_provider(provider, query=None, identifiers=None, limit=20, raw=False, params=None, timeout=None)`；`timeout` 限定单次 provider 调用的截止时间（未传时回退到 `LIT_PROVIDER_TIMEOUT`）。返回 `OnlineAcquisitionGatewayResult`，常用字段为 `provider`、`success`、`items`、`warnings`、`downloads`、`raw`、`source_trace`。单 provider 调用失败不会抛出，而是返回 `success=False` 与带代码的 `warnings`。

### 2.3 完整采集工作流 `online_acquisition_workflow`

三阶段管线：

1. **Phase 1 链接获取**：并行调用 API provider（以及可选 web 搜索兜底）。
2. **Phase 2 下载**：按候选类型路由 —— DOI → Unpaywall OA 解析，PMCID → EuropePMC render（PMC 直连兜底），直接 URL → HTTP 下载。
3. **Phase 3 相关性门控**：对已下载 PDF 做 LLM 分类（agent edition）。

```python
import asyncio
from lit_acquisition import online_acquisition_workflow

async def main():
    result = await online_acquisition_workflow({
        "query": "MECP2 Rett syndrome case report",
        "action": "search",          # 或 "download" 同时抓取 PDF
        "limit": 30,
        "language": "auto",
        "relevance_gate": True,       # LLM 相关性过滤
        "literature_types": ["case_report"],
    })
    print(result["success"], result["summary"])
    print(f"Items: {len(result['items'])}, Downloads: {len(result['downloads'])}")

asyncio.run(main())
```

`OnlineAcquisitionRequest` 字段：

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `action` | `search` | `search` 或 `download` |
| `query` | — | 查询文本；兼容旧键 `text` |
| `identifiers` | `[]` | 标识符列表（DOI/PMCID/PMID 等）；兼容旧键 `identifier` |
| `prefer` | `auto` | 路由偏好：`auto`、`api`、`web` |
| `raw` | `false` | 是否保留原始载荷 |
| `limit` | `20` | 1–200，超出范围会被钳制 |
| `language` | `auto` | 语言选择 |
| `literature_types` | `[]` | `case_report`、`sequencing`、`functional` |
| `api_provider` | — | 限定单个 API provider |
| `api_params` | `{}` | 透传给 provider 的参数 |
| `download_path` | `./downloads` | 下载目录；带 `language` 时会追加语言子目录 |
| `relevance_gate` | `true` | 下载后是否执行 LLM 门控 |
| `timeout` | `30` | 整体阶段预算（秒），范围 5–300 |
| `compact` | `false` | 去掉 `candidate_links` 与 `raw` 以减小响应 |

只做检索时把 `action="search"` 并设置 `compact=True` 可得到 `items` + `summary` + `diagnostics`；Agent 需要摘要时读取 `result["summary"]`，需要分支时读取 `warnings` 与 `result["diagnostics"]["providers"]`。

### 2.4 多语言工作流 `multilingual_acquisition_workflow`

```python
import asyncio
from lit_acquisition import multilingual_acquisition_workflow

async def main():
    result = await multilingual_acquisition_workflow({
        "query": "MECP2 Rett syndrome case report",
        "action": "search",
        "limit": 30,
        "language": "auto",
        "relevance_gate": True,
        "literature_types": ["case_report"],
    })
    print(f"Success: {result['success']}")
    print(f"Items: {len(result['items'])}, Downloads: {len(result['downloads'])}")

asyncio.run(main())
```

请求结构与 `online_acquisition_workflow` 相同。Phase 0 将查询翻译成 `TARGET_LANGUAGES`（`en`、`zh`、`ja`、`de`、`fr`、`ru`），Phase 1 按语言并行检索（每语言候选上限为 `max(5, limit // 6)`），随后下载与门控。翻译失败（例如 lite edition 未安装 `openai`，或缺少 LLM/translation 配置）会附加 `TRANSLATION_FAILED: ...` 告警并回退到 `online_acquisition_workflow`，此时 `route.fallback_used` 为 `true`。`language="multilingual"` 时 `search_literature()` 走这条管线。

### 2.5 引用图遍历 `traverse_citation_graph`

通过 Semantic Scholar 的 `/citations` 与 `/references` 端点从种子论文出发发现相关论文，补充关键词检索无法覆盖的主题相关文献：

```python
import asyncio
from lit_acquisition import traverse_citation_graph

async def main():
    papers = await traverse_citation_graph(
        seed="10.1038/ng.1234",   # DOI（也可传 arXiv ID 或 Semantic Scholar paperId）
        max_depth=1,               # 跳数，1–3
        max_papers=50,             # 总数上限，1–200
        direction="both",          # "citations"、"references" 或 "both"
    )
    print(f"Found {len(papers)} related papers")
    for p in papers[:5]:
        print(f"  - {p.get('title')} (cited by {p.get('citationCount', 0)})")

asyncio.run(main())
```

返回 Semantic Scholar 格式的论文 dict 列表，按 `citationCount` 降序排列，排除种子论文本身。`10.` 开头的 DOI 会自动补全前缀；种子无法解析时返回空列表。遍历只读取元数据（标题、作者、DOI、引用数），不访问全文。Semantic Scholar 匿名访问限流严格，批量使用请设置 `LIT_SEMANTIC_SCHOLAR_API_KEY`。

### 2.6 PDF 下载 `download_file_from_url`

```python
import asyncio
from lit_acquisition import download_file_from_url

async def main():
    file_path, final_url, warnings = await download_file_from_url(
        url="https://example.com/paper.pdf",
        download_path="./downloads",
        filename_stem="my_paper",
    )
    print(f"Downloaded to: {file_path}")
    if warnings:
        print(warnings)

asyncio.run(main())
```

返回 `(file_path, final_url, warnings)`。URL 返回 PDF 字节（magic `%PDF`）时直接保存；返回 HTML 时从页面提取候选 PDF 链接逐一重试。下载路径受安全边界约束，见 §7。

### 2.7 底层原语

| 符号 | 说明 |
| --- | --- |
| `search_parallel(query=..., plan=..., concurrency=4, candidate_limit=15, ...)` | 并发 fan-out，带熔断跳过、早停、per-provider 截止时间与排名；`plan` 由 `build_provider_plan(...)` 生成 |
| `search_multilingual(target=..., disease=..., language="auto", candidate_limit=15, provider_hints=None)` | 以 `"{target} {disease} case report"` 为查询，按语言路由后调用 `search_parallel` |
| `rank_candidates(candidates, expected_title=None, preferred_provider=None)` | 启发式排序：精确标题匹配 > 词项相关度（CJK bigram 感知）> provider 偏好 > 有 DOI > 新近度 |
| `neural_rerank(query, candidates, *, model=None, base_url=None, api_key=None)` | cross-encoder 重排；未配置 endpoint 或失败时保持输入顺序，不会让采集失败。工作流中需设置 `LIT_RERANK_ENABLED` 启用 |
| `classify_item(item)` / `classify_items(items)` | 基于关键词的文献类型分类（10+ 语言）；`classify_items` 返回按 `LiteratureType` 分组的结果 |
| `run_relevance_gate(query=..., downloads=..., delete_files=True, concurrency=..., max_pages=..., max_chars=..., literature_types=None)` | 对已下载 PDF 做 LLM 相关性（及可选类型）门控；lite edition 返回带 `RELEVANCE_GATE_SKIPPED` 的结果并通过全部下载 |
| `get_health_tracker()` / `build_provider_plan(language=..., provider_hints=...)` | Provider 健康度跟踪与路由计划 |

### 2.8 Provider 专用服务

```python
import asyncio
from lit_acquisition import get_pubmed_service, get_semantic_scholar_service

async def main():
    pubmed = get_pubmed_service()
    candidates = await pubmed.search_candidates("BRCA1 breast cancer", candidate_limit=10)
    for c in candidates:
        print(f"  PMID: {c.pmid}, Title: {c.title}")

    s2 = get_semantic_scholar_service()
    papers = await s2.search("MECP2 Rett syndrome", limit=20)
    for p in papers:
        doi = (p.get("externalIds") or {}).get("DOI", "")
        print(f"  - {p.get('title')} (DOI: {doi})")

asyncio.run(main())
```

同类的进程级单例服务还有 `get_clinical_trials_service()` 与 `get_zenodo_service()`。

## 3. HTTP 服务（axum）

`server/` 是可选的 HTTP 入口，用 Rust [axum](https://github.com/tokio-rs/axum) 编写。它绑定端口并通过常驻 Python worker 池执行搜索，因此 HTTP 层可以强制超时、回收崩溃 worker，并独立于采集管线重启；Python API 与响应 schema 不变。

架构：

```text
client ──HTTP──> axum router (Rust)
                   │  validation / auth / timeouts / request ids
                   ▼
             worker pool (N actors)
                   │  JSON line over stdin/stdout
                   ▼
        python -m lit_acquisition.service_worker
                   │
                   ▼
        lit_acquisition.agent.search_literature()
                   │
                   ▼
        18+ provider backends (httpx)
```

### 3.1 本地启动

```bash
# 终端 1：启动服务（加载 .env；worker 继承 provider keys）
LIT_SERVICE_PYTHON=.venv/bin/python \
LIT_SERVICE_PYTHONPATH=src \
LIT_SERVICE_ADDR=127.0.0.1:8080 \
cargo run --release --manifest-path server/Cargo.toml

# 终端 2：探测与搜索
curl -s http://127.0.0.1:8080/healthz
curl -s http://127.0.0.1:8080/readyz
curl -s -X POST http://127.0.0.1:8080/v1/search \
  -H 'content-type: application/json' \
  -d '{"query":"MECP2 Rett syndrome","limit":5}'
```

需要 Rust 1.80+ 与能 `import lit_acquisition` 的 Python 3.12+ 环境。

### 3.2 端点

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/` | 服务元数据与端点列表 |
| `GET` | `/healthz` | 存活检查；不触碰 worker 池 |
| `GET` | `/readyz` | 就绪检查；向 worker 往返 `ping`（200/503） |
| `GET` | `/v1/version` | 服务、Python 包与 schema 版本 |
| `GET` | `/openapi.json` | OpenAPI 3.0 文档（公开） |
| `GET` | `/docs` | Swagger UI（公开） |
| `POST` | `/v1/search` | 文献检索 |

`/healthz`、`/readyz`、`/openapi.json`、`/docs` 在启用 `LIT_SERVICE_API_KEY` 时保持公开；其余 `/` 与 `/v1/*` 需要 `Authorization: Bearer <key>`。

### 3.3 `POST /v1/search`

请求字段：

| 字段 | 类型 | 默认 | 规则 |
| --- | --- | --- | --- |
| `query` | string | 必填 | 非空，最多 512 字符 |
| `limit` | integer | 10 | 1–50；最多返回条目数 |
| `language` | string | `auto` | `auto` 或 `multilingual` |
| `provider` | string | 全部 | 单个 provider id，`[a-z0-9_]{1,64}` |
| `literature_types` | string[] | `[]` | `case_report`、`sequencing`、`functional` |

未知字段会被拒绝（400），避免拼写错误静默改变行为。

成功响应为 Python 工作流信封（`schema_version`、`items`、`warnings`、`diagnostics`、`summary` 等），响应头包含：

- `x-request-id` —— 每请求生成；
- `x-schema-version` —— 抄自响应信封；
- `x-service` —— `lit-acquisition-server`。

服务向工作流请求紧凑响应，因此 `candidate_links` 与 `raw` 为空；`items` 上限为 `limit`（底层联邦检索量更大，`diagnostics.items_total` 与返回列表一致，per-provider 计数仍描述完整采集）。HTTP 200 表示搜索已执行；信封内 `success: false` 表示搜索本身报告失败（例如无 provider 可达），与 Python API 语义一致。传输与 worker 故障使用 4xx/5xx。

错误信封：

```json
{"error": {"code": "invalid_request", "message": "limit must be between 1 and 50"}}
```

| Status | Code | 原因 |
| --- | --- | --- |
| 400 | `invalid_json` | JSON body 畸形 / content type 错误 |
| 400 | `invalid_request` | 校验失败、未知字段、未知 method |
| 401 | `unauthorized` | 启用鉴权时缺失/无效 bearer token |
| 413 | `payload_too_large` | body 超过 `LIT_SERVICE_MAX_BODY_BYTES` |
| 502 | `worker_error` | worker 启动失败、崩溃或协议损坏 |
| 503 | `worker_unavailable` | 池已关闭 |
| 504 | `worker_timeout` | 搜索超过 `LIT_SERVICE_REQUEST_TIMEOUT` |

### 3.4 服务与并发配置

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `LIT_SERVICE_ADDR` | `0.0.0.0:8080` | 完整绑定地址，优先于 host/port |
| `LIT_SERVICE_HOST` / `LIT_SERVICE_PORT` / `PORT` | `0.0.0.0` / `8080` | 绑定地址分段 |
| `LIT_SERVICE_API_KEY` | 未设置 | 保护 `/` 与 `/v1/*` 的 bearer token |
| `LIT_SERVICE_PYTHON` | `python3` | worker 解释器 |
| `LIT_SERVICE_PYTHONPATH` | 继承 | 前置到 worker 的 `PYTHONPATH` |
| `LIT_SERVICE_PYTHON_MODULE` | `lit_acquisition.service_worker` | worker 模块 |
| `LIT_SERVICE_WORKERS` | CPU 数，上限 4 | 并发 worker 数 |
| `LIT_SERVICE_REQUEST_TIMEOUT` | `180` | 每次搜索 RPC 超时（秒） |
| `LIT_SERVICE_MAX_BODY_BYTES` | `131072` | 最大请求体（字节） |
| `RUST_LOG` | `info,tower_http=info` | 服务 tracing 过滤 |
| `LIT_WORKER_LOG_LEVEL` | `INFO` | Python worker 日志级别（写 stderr） |

并发与失败处理：worker 懒启动；Python 缺失时 `/healthz` 仍 200，而 `/readyz` 返回 503、搜索返回 502。RPC 超过 `LIT_SERVICE_REQUEST_TIMEOUT` 会被 kill 并映射为 504，下一次请求启动新 worker。崩溃或畸形帧回收 worker，仅当前请求返回 502。路由总截止时间为 worker 超时加 5 秒（覆盖排队等待）。SIGTERM/SIGINT 时停止监听、关闭队列，等待 worker 最多 5 秒后 kill。

### 3.5 Docker

仓库提供多阶段镜像：Rust builder 编译 axum 二进制，Python 阶段用 `uv` 安装 worker 环境，运行时仅包含这两个产物与 CA bundle。

```bash
# 构建
docker build -t lit-acquisition:0.5.1 .

# 运行（provider keys 在运行时从 .env 注入，绝不烘进镜像）
docker run --rm -p 8080:8080 --env-file .env lit-acquisition:0.5.1
curl -s http://127.0.0.1:8080/healthz

# 或使用 compose（存在 .env 时会加载）
LIT_SERVICE_HOST_PORT=8080 docker compose up --build
```

镜像特性：

- 以非特权用户 `app`（uid/gid 10001）运行，带标准库实现 `/healthz` 的 `HEALTHCHECK`；
- 容器内监听 `0.0.0.0:8080`，用 `-p 9000:8080`（compose：`LIT_SERVICE_HOST_PORT=9000`）映射到其他宿主端口；
- 内置 `agent` extra，因此支持多语言翻译；通过 `--env-file`/compose 注入 provider keys，并设置 `LIT_SERVICE_API_KEY` 启用鉴权；
- 通过 `.dockerignore` 排除 `.env`、tests、benchmarks 与 Git 历史，Cargo registry 使用 BuildKit cache 而非打进镜像层。

端到端验证镜像（健康、worker 启动、搜索、非 root 用户、优雅停止）：

```bash
scripts/docker-smoke.sh
```

跨平台构建：`docker buildx build --platform linux/arm64 -t lit-acquisition:0.5.1 .`。

## 4. Provider 支持

所有 18+ provider 均可通过内置纯 Python 后端访问（无需原生扩展）。标注需要 key 的 provider 在未配置时会被干净跳过，并返回可操作的 `CONFIG_MISSING` 告警。

| Provider | Search | Download | License | 说明 |
| --- | --- | --- | --- | --- |
| Crossref | ✓ | - | 仅元数据 | DOI 注册信息 |
| Unpaywall | ✓ | ✓ | 仅 OA PDF | 通过 DOI 做 OA 解析 |
| OpenAlex | ✓ | - | 仅元数据 | 开放目录 |
| EuropePMC | ✓ | ✓ | OA + PMC | 通过 PMCID 获取全文 |
| PMC | ✓ | ✓ | OA（PMC 子集） | esearch + esummary |
| PubMed | ✓ | - | 仅元数据 | E-utilities；`LIT_PUBMED_API_KEY` 提升限流 |
| DOAJ | ✓ | - | OA 期刊 | Directory of Open Access Journals |
| J-STAGE | ✓ | - | 仅元数据 | 日文文献 |
| CiNii | ✓ | - | 仅元数据 | 日文研究 |
| arXiv | ✓ | ✓ | arXiv License | 预印本服务器 |
| bioRxiv | ✓ | ✓ | CC-BY/CC0 | 预印本服务器 |
| medRxiv | ✓ | ✓ | CC-BY/CC0 | 预印本服务器 |
| SciELO | ✓ | - | OA | 拉丁美洲文献 |
| BASE | ✓ | - | 不定 | 多学科需 API key |
| CORE | ✓ | - | OA | 开放获取聚合器 |
| OpenAIRE | ✓ | - | OA | 欧洲研究 |
| Semantic Scholar | ✓ | ✓ | 元数据 + OA 链接 | 2 亿+ 论文、引用图、TLDR |
| ClinicalTrials.gov | ✓ | - | 公有领域 | 美国政府临床试验数据 |
| Zenodo | ✓ | ✓ | 元数据 CC0，记录各自许可 | CERN 开放科学仓库 |

配置门控的 provider：

- **Unpaywall** 需要联系邮箱（`LIT_UNPAYWALL_EMAIL` / `UNPAYWALL_EMAIL`）；API 对没有邮箱的请求返回 HTTP 422。未设置时该 provider 会被跳过并给出 `CONFIG_MISSING` 告警，而不是在过程中失败。没有 Unpaywall 邮箱时任何下载都会被跳过。
- **BASE** 与 **CORE** 需要免费 API key（`LIT_BASE_API_KEY`、`LIT_CORE_API_KEY`）；没有 key 时被干净跳过。
- **bioRxiv / medRxiv** 没有公开关键词搜索 API，通过 EuropePMC 的预印本索引并针对请求的 server 过滤。
- **Semantic Scholar** 匿名访问在共享/数据中心 IP 下限流严格；设置 `LIT_SEMANTIC_SCHOLAR_API_KEY` 以获得稳定吞吐。
- **PubMed** 高频 E-utilities 调用请设置 `LIT_PUBMED_API_KEY`。

## 5. 配置参考

### 5.1 环境变量

`LIT_LLM_*` 与 `LIT_TRANSLATION_*` 只在 agent edition 生效；lite edition 忽略它们，并以显式告警跳过 LLM 阶段。

| 变量 | 说明 | 默认 |
| --- | --- | --- |
| `LIT_LLM_BASE_URL` | LLM API base URL | - |
| `LIT_LLM_API_KEY` | LLM API key | - |
| `LIT_LLM_MODEL` | LLM 模型名 | - |
| `LIT_LLM_API_KEYS` | 逗号分隔的 key 池（401/403/429 时轮换） | - |
| `LIT_LLM_MAX_TOKENS` | LLM 最大 token | `8192` |
| `LIT_TRANSLATION_BASE_URL` | 翻译 LLM base URL | 回退到 LLM 配置 |
| `LIT_TRANSLATION_API_KEY` | 翻译 LLM API key | 回退到 LLM 配置 |
| `LIT_TRANSLATION_MODEL` | 翻译 LLM 模型 | 回退到 LLM 配置 |
| `LIT_TRANSLATION_API_KEYS` | 翻译 key 池 | - |
| `LIT_FIRECRAWL_API_KEY` | Firecrawl API key | - |
| `LIT_FIRECRAWL_BASE_URL` | Firecrawl base URL | `https://api.firecrawl.dev` |
| `LIT_TAVILY_API_KEY` | Tavily API key | - |
| `LIT_TAVILY_SEARCH_DEPTH` | Tavily 搜索深度 | `basic` |
| `LIT_SERPAPI_API_KEY` | SerpApi API key | - |
| `LIT_SERPAPI_ENGINE` | SerpApi engine | `google` |
| `LIT_PROXY` | HTTP/HTTPS/SOCKS 代理 URL | - |
| `LIT_NO_PROXY` | 逗号分隔的代理绕过域名 | `cn,ncbi.nlm.nih.gov,...` |
| `LIT_HTTP_CONNECT_TIMEOUT` | TCP 连接超时（秒） | `10` |
| `LIT_PROVIDER_TIMEOUT` | 单 provider 搜索截止时间（秒） | `30` |
| `LIT_DOWNLOAD_TIMEOUT` | 单 PDF 下载截止时间（秒） | `60` |
| `LIT_MAX_REDIRECTS` | 下载允许的最大重定向次数 | `5` |
| `LIT_MAX_DOWNLOAD_BYTES` | 单次下载最大字节数 | `209715200`（200 MB） |
| `LIT_PUBMED_API_KEY` | PubMed eutils API key | - |
| `LIT_PUBMED_BASE_URL` | PubMed E-utilities base URL | `https://eutils.ncbi.nlm.nih.gov/entrez/eutils` |
| `LIT_SEMANTIC_SCHOLAR_API_KEY` | Semantic Scholar API key（可选，提升限流额度） | - |
| `LIT_SEMANTIC_SCHOLAR_BASE_URL` | Semantic Scholar API base URL | `https://api.semanticscholar.org/graph/v1` |
| `LIT_CLINICAL_TRIALS_BASE_URL` | ClinicalTrials.gov API base URL | `https://clinicaltrials.gov/api/v2` |
| `LIT_ZENODO_BASE_URL` | Zenodo API base URL | `https://zenodo.org/api` |
| `LIT_EUROPEPMC_BASE_URL` | EuropePMC REST 搜索 base URL（EBI 镜像） | `https://www.ebi.ac.uk/europepmc/webservices/rest` |
| `LIT_UNPAYWALL_EMAIL` / `UNPAYWALL_EMAIL` | Unpaywall API 要求的联系邮箱 | - |
| `LIT_BASE_API_KEY` / `BASE_API_KEY` | BASE API key | - |
| `LIT_CORE_API_KEY` / `CORE_API_KEY` | CORE API key | - |
| `LIT_RERANK_ENABLED` | 是否启用神经重排（`1`/`true`/`yes`） | 关闭 |
| `LIT_RERANK_MODEL` | 重排模型 | `BAAI/bge-reranker-v2-m3` |

HTTP 服务专用变量见 §3.4。`LIT_SERVICE_*` 与 `.env.example` 还列出兼容的裸变量名（`WEB_SEARCH_API_KEY`、`TAVILY_API_KEY`、`SERPAPI_API_KEY`、`PUBMED_API_KEY`、`UNPAYWALL_EMAIL`、`BASE_API_KEY`、`CORE_API_KEY`、`HTTP_PROXY`、`HTTPS_PROXY` 等），在 `LIT_` 前缀变量未设置时作为回退读取。

### 5.2 编程配置 `configure()`

`configure()` 接受与上述配置同名的关键字参数并只更新传入项，常用分组：

- LLM：`llm_base_url`、`llm_api_key`、`llm_api_keys`、`llm_model`、`llm_max_tokens`；
- 翻译：`translation_base_url`、`translation_api_key`、`translation_api_keys`、`translation_model`；
- Web 搜索：`firecrawl_api_key`、`tavily_api_key`、`serpapi_api_key`；
- 网络与下载上限：`proxy`、`no_proxy`、`max_redirects`、`max_download_bytes`、`provider_timeout`、`download_timeout`；
- 文献 provider：`pubmed_api_key`、`semantic_scholar_api_key`、`unpaywall_email`、`base_api_key`、`core_api_key`；
- base URL 覆盖：`pubmed_base_url`、`semantic_scholar_base_url`、`clinical_trials_base_url`、`zenodo_base_url`、`europepmc_base_url`。

## 6. 排障

每个工作流都返回 `diagnostics`；先读 `result["diagnostics"]["providers"]`，它列出每个 provider 的 `status`、`attempts`、`items` 与带代码的 `warnings`。告警设计为可编程分支：

| Warning | 含义 | 处理 |
| --- | --- | --- |
| `CONFIG_MISSING:<provider>:…` | provider 需要配置 | 设置对应 key/email；重试无效 |
| `PROVIDER_UNAVAILABLE:<provider>:…` | 该动作没有可用后端 | 检查 provider 是否支持请求的 action（search vs download） |
| `TIMEOUT:<provider>:…` | 超过 per-provider 截止时间 | 瞬时问题；可重试；慢网络可提高 `LIT_PROVIDER_TIMEOUT` |
| `NETWORK_ERROR:<provider>:…` | 连接问题 | 瞬时问题；检查代理设置（`LIT_PROXY`） |
| `PROVIDER_HTTP_429:<provider>:…` | 被限流 | 设置 API key（见下方） |
| `PROVIDER_HTTP_<status>:<provider>` | 其他 HTTP 错误 | 5xx 瞬时，4xx 永久 |
| `RELEVANCE_GATE_SKIPPED:…` | lite edition / 无 LLM 配置 | lite edition 下属预期；安装 `lit-acquisition[agent]` 并设置 `LIT_LLM_*` 启用 |
| `TRANSLATION_FAILED:…` | 查询翻译失败 | 回退到源语言；检查翻译模型配置 |
| `PHASE_TIMEOUT:search:…` | 整个 fan-out 超过 phase 预算 | 在途搜索被取消；适当提高 `timeout` 或减少并发/候选数 |
| `no_results` | 搜索成功但无匹配 | 放宽查询或使用 `language="multilingual"`；不要原样重试 |

常见情况：

- **BASE / CORE 返回空或被跳过** —— 两者都需要免费 API key（`LIT_BASE_API_KEY`、`LIT_CORE_API_KEY`）；未设置时以 `CONFIG_MISSING` 跳过，而非中途失败。
- **Unpaywall 被跳过（HTTP 422）** —— API 需要联系邮箱，设置 `LIT_UNPAYWALL_EMAIL`；未设置时 DOI → OA PDF 解析降级。
- **Semantic Scholar 大批量运行出现 429** —— 匿名访问在共享/数据中心 IP 下限流严格，设置 `LIT_SEMANTIC_SCHOLAR_API_KEY`。高流量 PubMed E-utilities 同理，设置 `LIT_PUBMED_API_KEY`。
- **下载失败或被拒绝** —— 只抓取开放获取全文（Unpaywall、EuropePMC/PMC、DOAJ、Zenodo、Semantic Scholar OA 链接）。非 `http(s)` scheme、私有/保留地址（SSRF 防护）、超过 `LIT_MAX_REDIRECTS` 的重定向链、超过 `LIT_MAX_DOWNLOAD_BYTES` 的响应会按设计被拒绝。
- **`items` 为空但 `success: true`** —— 这是预期契约：空结果带 `no_results` warning，Agent 应据此分支而不是循环重试。
- **`items` 为空且 `success: false`** —— 读取 `warnings` 与 `diagnostics.providers` 定位失败原因；`invalid_request` 需要修正参数，其余通常是网络/配置问题。

## 7. 安全与隐私

下载路径的网络加固（对每个候选 URL 以及重定向链的每一跳生效）：

- **SSRF 防护** —— 连接前校验私有/保留地址空间（loopback、RFC1918、link-local、CGN、unspecified、IPv4-mapped IPv6 及其他非全局范围）；拒绝非 `http(s)` scheme。
- **重定向上限** —— 最多跟随 `LIT_MAX_REDIRECTS`（默认 5）次重定向，防止重定向循环/弹跳。
- **下载大小上限** —— 响应体流式读取并在 `LIT_MAX_DOWNLOAD_BYTES`（默认 200 MB）处截断，限制恶意或故障服务器造成的内存消耗。
- **TLS 校验始终开启** —— Python 客户端与 `curl` 回退路径都不会关闭证书校验。
- **DNS 重绑定缓解** —— 校验通过后固化 IP，直接拨号被校验的 IP，同时保留 TLS SNI/主机名；下载流式写入 spool 文件而不是在内存中缓冲整个响应体。

隐私：

- **密钥脱敏** —— 日志、告警与 Agent 可见响应中的 `api_key`/`token`/`email` 查询参数以及代理 userinfo 凭据（`scheme://user:pass@host`）会被掩码为 `REDACTED`。
- **发送给第三方的数据** —— 搜索查询必然发送到被查询的 provider。如果配置了 `LIT_UNPAYWALL_EMAIL`，该联系邮箱也会作为礼貌池的 `mailto` 发送给 Crossref/OpenAlex，以及作为必需参数发送给 Unpaywall。不希望共享邮箱时不要设置；此时 Unpaywall 会被跳过。
- **LLM key 轮换** —— LLM 相关性门控与翻译在 401/403/429 时在配置的 API key 池中轮换。

已知残余风险：SSRF 校验在检查时解析 DNS，而 HTTP 客户端在连接时再次解析，因此拥有 DNS-rebinding 服务器的攻击者理论上可与两次解析竞速。逐跳校验仍能阻止常见的静态重定向与直接访问内网场景。

## 8. 版权与许可边界

本工具包仅提供**元数据发现**与**开放获取全文获取**，不绕过付费墙、不抓取受版权保护的内容、不规避出版商访问控制。

- **元数据**（标题、作者、DOI、引用数据）是事实信息，在多数司法管辖区不受版权限制。
- **全文 PDF** 只从开放获取来源下载（Unpaywall OA 解析、EuropePMC PMC 开放获取、DOAJ、Zenodo 开放记录、Semantic Scholar `openAccessPdf` 链接）。
- **ClinicalTrials.gov** 数据属美国联邦政府公有领域。
- **Zenodo** 元数据为 CC0，单条记录遵循其自身许可。
- **Semantic Scholar** 提供元数据与链接，不托管受版权保护的 PDF。
- 引用图遍历只读取元数据，不访问全文。

使用者需自行确保对检索内容的使用符合适用版权法与出版商服务条款。项目采用 MIT 许可。

## 9. 本地验证

```bash
# Python 测试套件
python -m pytest -q

# HTTP 服务（Rust）测试
cargo test --manifest-path server/Cargo.toml

# 端到端镜像冒烟（health、worker boot、search、non-root、优雅停止）
scripts/docker-smoke.sh
```

`scripts/run-gates.sh` 提供完整门禁栈（rust fmt/clippy/test、ruff、mypy、pytest、service_worker 覆盖率、mutation check、service smoke、secrets 扫描、cargo audit）；可用 `GATE_SKIP="mutation smoke"` 跳过指定层，或用 `GATE_ONLY="secrets"` 只运行某一层。

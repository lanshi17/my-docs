---
title: Headless、脚本与 ACP
sidebar_label: Headless、脚本与 ACP
---

# Headless、脚本与 ACP

交互 TUI、print/JSON、RPC、SDK 与 ACP 共用同一 DSH 智能体循环以及同一套
`dsh-pi` 规则、记忆、技能、钩子、工具与 provider/model 配置。

## CLI 入口

```bash
dsh-pi                                       # 交互终端，可附带首条提示
dsh-pi -p 'Summarize this repository'        # DSH 原生单次回答
git diff | dsh-pi                            # 管道输入按 headless 处理
dsh-pi --mode json 'Summarize this repo'     # 换行分隔 JSON 事件
dsh-pi acp                                   # stdio 上的 Agent Client Protocol 服务
dsh-pi -c                                    # 继续当前目录最新会话
dsh-pi --resume <session-id>                 # 恢复指定会话
dsh-pi --cwd <dir>                           # 指定启动工作区
dsh-pi attach [--code] [file]                # 准备 SSH 粘贴附件
dsh-pi --mode rpc                            # 原生 RPC 入口（stdin/stdout）
```

- `-p` / `--mode json` / 重定向 stdin 或 stdout 时走 native DSH headless，同时加载
  `dsh-pi` 的规则、记忆、技能与工具。
- `--resume` 恢复指定会话，`-c` 在当前目录或有效工作区恢复最近会话；`--cwd`
  保留目录本身而不走家目录临时工作区规则。
- 其它参数透传给 DSH TUI/headless；`--` 后以字面量提示传递。

## Headless 流水线示例

```sh
# 把附件与问题一起管道送入一次性任务
{ dsh-pi attach --stdout report.pdf && printf '\nSummarize the report.\n'; } | dsh-pi -p

# 运行脚本处理 JSON 事件流
dsh-pi --mode json 'List changed files' | jq -c 'select(.type=="...")'
```

## ACP

`dsh-pi acp` 启动 shipped DSH `acp` profile，通过 JSON-RPC stdio 承载协议流量，
并挂载同一 `dsh-pi` host row（persona、规则、记忆、技能、钩子与工具），由
`bin/acp.patch.yml` 提供 overlay。ACP 客户端（例如 Zed）将命令设为 `dsh-pi`、
参数设为 `acp` 即可；保存的 provider/model 选择作为默认路由，客户端可创建、列出、
恢复与取消持久会话。

## 输出约定

- print/JSON 过程与交互终端共享持久化 SQLite 会话与 token/usage 记录。
- `--mode json` 输出每个事件一行 JSON；错误以非零 exit code 返回，不混入正常输出。
- 非交互运行继承 native argv、流与退出码；`dsh-pi --version` / `--help` 不启动 DSH。

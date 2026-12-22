---
title: 凭据与临时密钥
sidebar_label: 凭据与临时密钥
---

# 凭据与临时密钥

## 长期加密凭据

- 全局 provider API Key 存在 DSH SQLite 凭据库，可用 `/data keys` 或 `/login`
  进入管理，或离线执行 `dsh-pi key set REF --stdin`（从管道读取，不接受命令行参数）。
- 引著名遵循 POSIX 标识符规范（如 `DEEPSEEK_API_KEY`），优先于启动环境变量。
- 删除加密条目后，环境变量可能仍然生效；需要同时清理环境。
- `/provider add`、`/provider edit`、`/settings notify`、`/settings events`、
  `/settings typesafe`、`/provider ocr` 等面板都在掩码输入框中写入或轮换对应凭据。

## 会话内临时密钥

输入框粘贴文本时，编辑器识别 API key、Bearer token、私钥、带标签的密码/凭据并
遮罩显示；识别值只临时保存在当前会话内存中，对话、历史和模型收到的是
`[secret DSH_CHAT_…]` 这类不透明引用，不写入 SQLite，进程/会话结束后丢弃。

| 命令 | 作用 |
| --- | --- |
| `/secrets` | 打开临时密钥管理面板 |
| `/secrets list` | 列出当前会话条目（引用名，不显示值） |
| `/secrets add [name]` | 在掩码框输入值并可选绑定临时变量名 |
| `/secrets rm <ref\|name>` | 删除条目 |

具名条目（`name`）会作为环境变量导出给当前会话的 shell 子进程：输入框 `!` 行和
模型的 shell 工具调用都可以读取该变量；模型只看到变量名，看不到值。未命名条目
只能在掩码密码提示中复用。

## 检测范围与边界

- 检测只覆盖文本输入，不会改写旧会话，不扫描图片或二进制文件内容，不清理系统
  剪贴板。
- 自动识别不会替换已保存的全局 provider key；后者仍由 `/data keys` 管理与备份。
- 在需要执行带密钥的 shell 命令时使用具名临时变量（例如 `!curl -H "Authorization:
  Bearer $NAME" …`），不要把值直接写入对话。

## 数据与备份

凭据库加密密钥位于数据目录 `dsh/credentials.key`，必须与 `dsh/dsh-pi.sqlite` 一起
备份；丢失或不匹配会导致解密失败。完整操作见
[数据中心与备份](/projects/dsh-pi/operations/data/)。

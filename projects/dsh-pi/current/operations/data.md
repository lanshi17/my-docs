---
title: 数据中心与备份
sidebar_label: 数据中心与备份
---

# 数据中心与备份

## `/data` 交互入口

输入 `/data` 用 `↑`/`↓` 选择项目，`Enter` 打开，`Esc` 关闭：

| 入口 | 操作 |
| --- | --- |
| `/data sessions [关键词]` | 跨工作区查找标题、目录、消息，预览最近十条文字消息，打开、改名、归档；改名/归档不改原始记录 |
| `/data archived` | 查看与取消归档；运行中的会话不能归档 |
| `/data providers` | 添加、编辑或移除自定义供应商，查看模型与密钥引用 |
| `/data models` | 切换当前模型、设置新对话默认模型、增改模型；移除最后一个模型需移除供应商 |
| `/data keys`（或 `/login`） | 查看来源，新增/更换/删除加密凭据；先填引用名（如 `EXAMPLE_API_KEY`）再在掩码框填密钥 |
| `/data backups` | 创建、校验、恢复或删除 SQLite 快照；位于 `data/dsh/backups/`，恢复先退出程序由 launcher 执行 |
| `/data maintain` | 运行 `PRAGMA integrity_check`、`foreign_key_check`，截断 WAL，清理未被数据库或快照引用的 `blobs/` 孤立文件 |

## 离线 CLI

```bash
dsh-pi data --help
dsh-pi data summary
dsh-pi data sessions <关键词>
dsh-pi data providers
dsh-pi data models
dsh-pi data keys
dsh-pi data backup
dsh-pi data backups
dsh-pi data maintain
```

`summary`、`sessions`、`preview`、`providers`、`models`、`keys`、`backups` 返回 JSON；
`key set REF --stdin` 只接受管道输入，不接受命令行参数；`provider set` 可离线添加
或合并模型，`model set` / `model default` / `model remove` 管理声明。修改离线路由前
关闭运行实例。

## 存储与完整性

- 数据目录由 `dsh-pi data` 打印：包安装为 `~/.dsh-pi/data`，源码 checkout 为
  `data/`；备份整个目录，尤其 `dsh/dsh-pi.sqlite`、`dsh/credentials.key`、
  `dsh/attachments/` 与 `dsh/blobs/`。
- SQLite 带应用 id `DSPI` 与 schema 版本 1：更新版本、不可升级或外来数据库在访问前
  被拒绝；未版本化的当前 dsh-pi 库首次打开时盖章。只接受当前会话格式，单条损坏/不
  支持行在 `/resume` 列举报告警并跳过，不会隐藏其他会话。
- 大型会话字符串（工具结果、原始流、请求头、系统/开发者消息和非文本部分中超过
  16 KB 的 UTF-8 文本）外置到内容寻址 `dsh/blobs/<sha256前缀>/<sha256>`，参考对象
  在回放前透明还原；缺失/损坏 blob 报告会话损坏而不是截断输出。
- 快照包含已提交 WAL 页但不含未提交写入；恢复会校验加密凭据行、WAL/清单并拒绝
  活跃连接或进程占用。恢复前先停止所有实例。
- 旧 JSONL、其他 agent 存储或 0.11 之前 profile 迁移已移除，不提供导入兼容。

## 规则与记忆

- 项目规则 `data/dsh/workspaces/<hash>/rules.md` 与用户 `~/.dsh-pi/rules.md`
  注入动态系统提示，可用 `/dsh rule` 或 `dsh_rule` 编辑；`[when: term]` 开头条目
  仅在提示包含匹配词时注入。
- 项目/用户 `memory.jsonl` 由 `/dsh memory` 与 `dsh_memory` 维护，支持精确词与
  可选向量混合搜索；详见
  [OCR、搜索、记忆与裁判](/projects/dsh-pi/configuration/services/)。
- 规则与记忆路径、命令目录和导出均在私有数据目录下隔离；项目级 `.dsh-pi/`
  仍可读取 hooks/commands/tools 等项目资源。

---
title: 故障排查
sidebar_label: 故障排查
---

# 故障排查

| 现象 | 原因/处理 |
| --- | --- |
| 首次启动提示没有模型 / 提交报 `No model is selected for this session` | 运行 `/provider add` 添加路由并在密钥面板按 `Enter`；或用 `/model` 选择已有路由。输入内容会保留在编辑器 |
| 修改 profile 后当前会话没有变化 | 发布 profile 禁用 HMR；重启/新开会话或 `/restart` |
| `dsh-pi update` 拒绝执行 | 源码 checkout 不支持自更新；用 `git pull` 并重新安装，或检查 `DSH_PI_AUTO_UPDATE` / `DSH_PI_SELF_UPDATE` |
| 数据库被拒绝（`Refusing SQLite database...`） | application id/schema 不匹配或版本过新；恢复匹配备份或升级 dsh-pi，不要覆盖原库 |
| 凭据解密失败（`Cannot authenticate stored credentials`） | 确认 `dsh/credentials.key` 与数据库匹配且权限 600；整体恢复备份与 key |
| 保存 provider 失败 | 密钥引著名必须匹配大写环境变量格式；端点须 HTTPS（或回环 HTTP）且不含凭据/查询/fragment；检查 DSH credential store 是否可用 |
| Notify 测试发送失败 | 检查 `notifyWebhookUrl` 协议、网络、`notifyWebhookTokenEnv` 与测试状态；失败只记录日志不会阻塞任务 |
| 飞书长连接未就绪 | 在 `/settings events` 填 App ID 与 App Secret（或环境变量）；确认飞书控制台已启用「使用长连接接收事件」；开启 `feishuEvents: true` 后重启宿主机 |
| `/events` 显示 `no inbound source enabled` | 启用飞书事件并配置凭据；该面板显示来源状态、规则与队列 |
| 任务队列有任务但聊天不消费 | 任务在 SQLite 持久化，等下一个聊天挂载后补投；检查宿主是否有活跃会话、OOM/重启 |
| 预览提示超出工作区/不可读 | 只允许工作区内的普通 UTF-8 文件；相对路径或 `@` 引用；检查 256 KiB / 5000 行截断 |
| 全屏下滚轮/拖选不工作 | 在 `/settings` 开启 **Full screen** 与 **Capture mouse in full screen** 后重启；或切回 inline 默认模式 |
| 输入预测不出现 | `/settings` 开启 **Prompt prediction**；确认输入框为空/单行且未打开补全菜单/覆盖层 |
| 搜索或 OCR 无结果 | `/settings search\|ocr` 检查 provider、引擎顺序、端点与加密 key；原生模型搜索优先于回退链 |
| `/provider add` 没有发现合适的供应商 | 输入关键字平铺搜索目录（空搜索折叠树）；仍无则选 `Custom route…` 或离线 `dsh-pi provider set` |
| 终端输出乱码/颜色异常 | 检查 `TERM=xterm-256color`、`COLORTERM=truecolor`；`/theme ansi` 或 `/palette` 检查能力 |
| 命令历史或修复会话异常 | 用 `/history --delete <n>` 单条删除或 `/history --clear` 清空；会话列表跳过损坏行并告警，可 `/resume` 其他会话 |
| 后台任务未收到通知 | 检查 `/settings` 的任务通知模式与 Notify 配置；`/events` 查询任务队列；查看日志 |
| `dsh-pi acp` 客户端无响应 | 确认 ACP 客户端把命令设为 `dsh-pi`、参数设为 `acp`，stdout 只走协议；保存的模型路由需已配置 |
| 工作区错了 / 想在别处打开 | `/move <dir>` 或退出后 `dsh-pi --cwd <dir>`；`/restart` 重开当前工作区 |

## 诊断命令

```bash
dsh-pi doctor --json
dsh-pi data summary
dsh-pi data maintain
dsh-pi --version
```

终端内：`/status`（会话状态与系统提示/工具）、`/context`（上下文占用）、
`/events`（事件源/规则/队列）、`/dsh hub` / `/dsh stats`（运行与统计）、
`/trace`（事件日志尾部）、`/help <command>`、`/dsh config`。

## 相关文档

- [数据中心与备份](/projects/dsh-pi/operations/data/)
- [配置总览](/projects/dsh-pi/configuration/)
- [事件与通知](/projects/dsh-pi/usage/events/)
- [CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)

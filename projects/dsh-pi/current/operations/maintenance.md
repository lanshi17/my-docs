---
title: 更新与维护
sidebar_label: 更新与维护
---

# 更新与维护

## 升级前检查

1. 关闭所有运行中的实例（profile 与包不会热替换）。
2. 备份 `dsh-pi data` 打印的整个目录，包括 SQLite、`credentials.key`、
   `attachments/` 与 `blobs/`。
3. 检查 DSH 版本在 `>=0.3.0-rc.2 <0.4.0`；Bun `>=1.4.4`。

## 更新命令

```bash
dsh-pi --version
dsh-pi doctor                 # 检查运行时/profile/包健康
dsh-pi setup                  # 创建或修复 DSH profile
dsh-pi update --check         # 只报告可用版本
dsh-pi update [--force]       # 安装已检查的版本
dsh-pi update-dsh             # 更新 launcher 管理的 DSH
```

- 预发布安装跟随 npm `next`；稳定版跟随 `latest`。交互启动每 6 小时最多自动检查
  一次并在启动前安装，源码 checkout 拒绝自更新。
- `/update --check` 在终端报告版本；`/update` 走 launcher handoff 在独占安装锁下
  替换包并恢复当前会话；无 handoff 时打印 CLI 指引。
- `DSH_PI_AUTO_UPDATE=0` 关闭 DSH 与 dsh-pi 自动检查；`DSH_PI_SELF_UPDATE=0` 只关闭
  dsh-pi 自更新。

## Profile 变更流程

- 编辑 `$DSH_HOME/profiles/dsh-pi/cordis.patch.yml` 后重启/新开会话或执行
  `/restart`，不要依赖热重载（发布 bundle 禁用 HMR）。
- 修改 profile、模型目录投影或替换包会影响之后启动的会话；关闭其他会话再升级。
- `/reload-plugins` 在 agent 空闲时可重载 Markdown 提示命令、技能、preset 与托管
  MCP 服务器；profile 声明与扩展 hook/tool 代码变更仍需重启。
- `/dsh config` 可查看当前生效配置摘要；`/status` 与 `/doctor`（如宿主提供）辅助
  定位。

## 数据维护

- 定期运行 `dsh-pi data maintain` 校验 SQLite、截断 WAL 并清理孤立 blob；它保留被
  SQLite 备份引用的 blob。
- 使用 `/data backups` 或 `dsh-pi data backup` 创建快照；恢复前退出所有实例，由
  launcher 执行并保持 `credentials.key` 与原数据库配对。
- 数据库 schema 版本或 application id 不匹配时恢复兼容备份或升级 dsh-pi；不要
  强行覆盖原库。
- 自助诊断：`dsh-pi doctor`、`/status`、`/context`、`/events`、`/dsh hub`、
  `/dsh stats`、`/trace`。

## 源码开发维护

```bash
bun install
bun run check           # build + native/size + upstream + typecheck + arch + manifest + package + tests
bun run test
bun run typecheck
bun run pack:dry
bun scripts/doctor.mjs
bun run omp:check
bun run dsh:check
```

上游 OMP/Pi 与 DSH 的同步、校验流程见
[ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md#maintaining-omp-and-dsh)。

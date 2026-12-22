---
title: 安装与首次启动
sidebar_label: 安装与首次启动
---

# 安装与首次启动

## 环境要求

| 项 | 要求 |
| --- | --- |
| Bun | `>=1.4.4` |
| DSH | `>=0.3.0-rc.2 <0.4.0`（DSH 自身运行在 Node `^22.19 || >=24`） |
| 发布平台 | Linux x64/arm64、macOS x64/arm64、Windows x64 原生 TUI 模块 |
| 源码构建 | 额外需要 `rustup` 与系统链接器；工具链由 `native/rust-toolchain.toml` 固定 |

## 安装

```bash
bun install -g @deepseek-ai/dsh @deepseek-harness-pi/dsh-pi
dsh-pi
```

`dsh-pi` 在用户主目录（`~`、`/root` 或文件系统根 `/`）启动时，会把新会话工作区放到
该目录下的 `tmp/`（按需创建），避免临时工作污染家目录。普通项目目录（包括 Git
仓库根）、显式工作区（`--cwd`、`/move`、worktree 切换）与恢复的会话保留所选目录；
在这些根目录下用 `-c` 继续会话时，会按有效 `tmp/` 工作区查找最近会话。

## 首次启动与自检

第一次交互启动会自动初始化 DSH profile。常用命令：

```bash
dsh-pi --version            # 输出版本号
dsh-pi setup                # 创建或修复 DSH profile
dsh-pi doctor               # 检查运行时、profile 与包健康状态
dsh-pi data                 # 输出私有数据目录路径
dsh-pi update [--check]     # 检查/更新 dsh-pi 自身
dsh-pi update-dsh           # 更新由 launcher 管理的 DSH
```

## 升级与自动更新

升级或卸载前请关闭所有实例，并备份 `dsh-pi data` 打印的整个目录（详见
[数据中心与备份](/projects/dsh-pi/operations/data/)）。

- 预发布安装跟随 npm `next`，稳定版跟随 `latest`；源码 checkout 拒绝自动自更新。
- 交互启动最多每 6 小时检查一次，并在启动前安装新版本；`/update` 在终端检查，
  无 `--check` 时通过 launcher handoff 安装并恢复会话。
- `DSH_PI_AUTO_UPDATE=0` 同时关闭 DSH 与 dsh-pi 自动更新；`DSH_PI_SELF_UPDATE=0`
  只关闭 dsh-pi 自更新；`DSH_PI_DSH` 选择指定 DSH 可执行文件。

## Profile 与热重载

发布包在 `cordis.patch.yml` 中禁用了 DSH HMR（`- id: hmr`，`disabled: true`）。
profile 配置、模型目录投影写入或包文件更新只在新建/重启的会话生效；不要指望它们
热替换运行中的 TUI。需要重载当前会话用 `/restart`；关闭其他会话后再升级。若显式
在 profile patch 中启用 HMR，请自行承担所有活跃终端被重组/替换的风险。

下一步：[接入模型与凭据](/projects/dsh-pi/models/providers/) ·
[使用指南总览](/projects/dsh-pi/usage/) ·
[配置总览](/projects/dsh-pi/configuration/)。

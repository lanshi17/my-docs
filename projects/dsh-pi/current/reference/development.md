---
title: 开发与验证
sidebar_label: 开发与验证
---

# 开发与验证

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| `bin/` | `dsh-pi` launcher、headless/ACP/workspace patch、自更新与 DSH 更新、安装锁 |
| `src/` | DSH host row（persona、规则、记忆、技能、hooks、tools）、provider 目录/路由、SQLite 数据层、编排、自进化 |
| `src/terminal/` | 交互 TUI：transcript、composer、覆盖层、文件预览、设置、本地化、输入处理 |
| `native/` | Rust Node-API 模块（文本、按键、补全、SIXEL 快速路径） |
| `prompts/`、`skills/` | 静态 Handlebars 提示模板与内置技能 |
| `scripts/` | 构建、native/package/architecture/manifest 检查、doctor、上游同步/验证 CLI |
| `test/` | Bun 单元测试、PTY app-boot 集成测试、预览/供应商/编排/上游检查 |
| `docs/` | 功能、命令、配置、架构、编排、术语与演示资源 |

## 开发命令

```bash
bun install
bun run build          # tsc + native TUI 构建
bun run test           # 完整 Bun 测试（含 PTY app-boot）
bun run typecheck
bun run check          # build + native/size + upstream + typecheck:test + arch + manifest + package + tests
bun run pack:dry       # 查看发布包内容
bun scripts/doctor.mjs # 运行时/profile/包健康
bun run omp:check      # 对比锁定 OMP/Pi 包与 registry
bun run dsh:check      # 对比锁定 DSH 包与 registry
bun run upstream:verify
```

CI（`.github/workflows/ci.yml`）在 Bun `1.4.4` 与 `1.4.5` 上运行 `bun run check`，
另有真实 PTY boot smoke 与定期 DSH-latest 启动检查；publish workflow 下载各平台
native artifacts、验证包内容并按 `preview`/`master` 发布 npm。

## 上游与二创约束

本仓库基于 omp 与 Pi / pi-agent-core 二创。改动前必须核对
[AGENTS.md](https://github.com/lanshi17/dsh-pi/blob/master/AGENTS.md)：

- 扩展面不封闭：内置工具与扩展共用同一套 tool API、slash registry、hotkey table、
  TUI primitives，不添加仅内部可用的核心能力。
- 高级行为可配置（profile、配置项或 hook 入口），不藏在黑盒。
- 单一事实源：模型/供应商策略在 `packages/catalog/src/compat/rules/*.kdl` 并生成
  `rules.json`；prompt 用静态 `.md` + Handlebars；shell 行为放 Rust builtin；共享
  能力走中央 utility。不手改生成产物。
- 多入口一致：TUI、print、RPC、SDK、ACP 共用同一 agent loop；消息契约、
  `transformContext()` → `convertToLlm()`、工具失败必须 throw（由 agent 转
  `isError: true`）、steering/follow-up、abort 与 tool update/end 配对语义都要保持。
- 宿主接管表现层：`pi-agent-core` 只发事件、不假设 transport/UI；不把渲染/宿主
  逻辑塞回内核。
- 兼容入口用公共面：扩展从 `@oh-my-pi/pi-coding-agent` / `@oh-my-pi/pi-tui` 根
  导入；旧 Pi 扩展通过 `"pi"` 字段包加载到 `.omp/extensions` 或
  `~/.omp/agent/extensions`，不恢复 `.pi/` 自动发现。

更细的架构、维护 OMP/DSH 与不变量见
[ARCHITECTURE.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ARCHITECTURE.md)；
字段定义见 [GLOSSARY.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/GLOSSARY.md)。

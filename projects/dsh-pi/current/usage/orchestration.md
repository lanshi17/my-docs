---
title: 多智能体编排
sidebar_label: 多智能体编排
---

# 多智能体编排

`dsh-pi` 在默认路径上为多智能体委托提供结构化决策与证据验收，主智能体通过三个
工具协作：

| 工具 | 作用 |
| --- | --- |
| `dsh_decide` | 提交意图与委托计划（assignment id、agent、files、allowedTools、acceptance、dependencies 等）；决定直接回答、澄清、审批或调用工具 |
| `dsh_dispatch` | 只启动已验证的 ready 波次的原生子智能体；返回 activation receipt，不等于完成 |
| `dsh_assess` | 核对子任务 settlement、证据与验收标准，通过后才能推进下游或完成 Timeline；不能重复不确定副作用 |

## 编排配置

在 profile 的 `dsh-pi` 配置行：

```yaml
- id: dsh-pi
  config:
    orchestration: true        # false 回到 DSH 原始工具面
    delegationBudget: 12       # 每次用户请求最多新增 assignment 数（1–256）
    swarm:
      enabled: false           # 默认关闭的有界准入
      initialConcurrency: 4
      maxActiveAgents: 8
      readyQueueSize: 32
      memoryBudgetMiB: 8192
      headroomMiB: 1024
```

`swarm.enabled` 不会提高 DSH 容量或授予工具，只为大任务图增加并发窗口、ready
queue、内存预算与资源池准入；压力受阻返回 `waiting` receipt 而不是工具失败。
字段完整默认值见
[CONFIGURATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/CONFIGURATION.md)。

## 子智能体与监督命令

- 原生 `subagent` / `subagent_fork` 负责启动子会话；fork 继承父上下文，spawn
  使用独立上下文。子智能体工具白名单只含只读/受控编辑等 worker 工具，shell
  测试、集成与审批保留在主智能体。
- `dsh_dispatch` 可指定后端和模型；模型选择遵循工具 schema 与 `~/.dsh-pi/pricing.json`
  价格表，仅在价格已知且不涨价时替换主选。
- `/supervisor [--workers N] [--plan] <task>`：命令层的并行监督，默认 3、最多 5 个
  本地子智能体；`--plan` 只打印拆分。取消会释放已启动 worker。
- `/team [on\|off]`：查看/切换 root session 的 Team 模式与任务板。
- 恢复会话时编排状态来自 DSH 持久事件；不确定的调用按工具、标准化 JSON 与幂等键
  对比，不能凭改写命令推定安全。更完整设计见
  [ORCHESTRATION.md](https://github.com/lanshi17/dsh-pi/blob/master/docs/ORCHESTRATION.md)。

## 关键边界

- 子智能体不共享写入路径；父会话是唯一执行 shell 和最终验收的层。
- `dsh_assess` 的 `verified` 需要成功的主智能体调用证据与正确验收标准；编辑文件还
  需要每文件读取与独立 diff/测试证据。
- 编排不是权限系统；DSH Host 工具策略与沙箱仍是最终权威。

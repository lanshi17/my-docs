---
title: 模型与供应商
sidebar_label: 模型与供应商
---

# 模型与供应商

## `/provider add` 向导

1. 输入 `/provider add` 打开内置供应商目录。
2. 输入关键字模糊搜索（例如 `deepseek`）；空搜索时同厂商套餐折叠为可展开的树形
   分组，`Enter`/`→` 展开，`←` 折叠。
3. 选中供应商后出现仅填密钥的提示：在掩码框输入 API Key，按 `Enter` 保存路由并
   选择默认模型。需要自定义端点、协议或模型时按 `Tab` 打开完整表单。
4. API Key 以 AES-256-GCM 加密保存在 DSH SQLite 凭据库中，不会写入 profile、
   对话或日志。

内置目录覆盖 OpenAI 兼容、Anthropic Messages、OpenAI Responses、OAuth 订阅、
coding/token 套餐、Git 托管助手、托管推理 API、judge、网关、云身份路由和本地
推理引擎。`Custom route…` 从空白表单开始，并根据路由名自动派生凭据变量名。
`Ctrl+T` 可用所选协议探测模型列表，也可直接输入模型 id；模型选择器支持模糊匹配。

## DeepSeek 官方接口

- **DeepSeek Responses**：新接入选择 `DeepSeek`，使用 `openai-responses` 与
  `https://api.deepseek.com`；选择 `deepseek/deepseek-flash` 或
  `deepseek/deepseek-v4-pro`。
- **DeepSeek Anthropic Messages**：选择 `DeepSeek (Anthropic API)`，使用
  `anthropic-messages` 与 `https://api.deepseek.com/anthropic`；打包两个模型，Claude
  别名按消息/Responses 规则映射到对应 DeepSeek 能力。

`responses*` 与 `anthropic*` 扩展设置（附件/文件上传、原生搜索、工具发现、OCR、
安全审查等）见
[配置参考 § OCR、搜索、记忆与裁判](/projects/dsh-pi/configuration/services/)。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `/provider` | 列出已配置路由，进入编辑/管理面板 |
| `/provider add` | 打开目录新增路由与密钥 |
| `/provider edit <name>` | 编辑已有路由的端点、协议、模型与密钥（`Ctrl+K` 替换密钥） |
| `/provider remove <name>` | 移除自定义路由（确认） |
| `/provider ocr` / `/provider search` | 快捷进入 OCR / Web Search 配置 |
| `/model [model\|provider/model]` | 选择模型路由；支持 provider、模型 id/名称的模糊排名 |
| `/effort [id]` | 列出/设置当前模型推理档位并持久化 |
| `/modelpreset [list\|save <name>\|load <name>\|delete <name>]` | 将模型、档位与采样控制保存到 SQLite 预设 |
| `/permission [<preset>]` | 查看或切换权限 preset（沙箱模式 + 审批策略） |

路由与密钥也可离线管理：

```bash
dsh-pi provider set <name> --base-url ... --api ... --model ...
dsh-pi model set <provider/model> ...
dsh-pi model default <provider/model>
dsh-pi model remove <provider/model>
```

编辑已有 pi-ai 路由时保留未改动密钥与已有模型条目；保存失败会保持表单打开。
新增模型或切换默认路由后，新的请求即可使用；配置投影写入与 profile 变更需要新
会话/重启生效。

下一步：[凭据与临时密钥](/projects/dsh-pi/models/credentials/) 或
[配置参考](/projects/dsh-pi/configuration/)。

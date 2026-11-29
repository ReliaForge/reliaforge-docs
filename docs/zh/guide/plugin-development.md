# 编写自定义插件

将团队的 Python 运维脚本接入 ReliaForge，即可复用统一鉴权、RBAC 角色校验、审计记录与控制台界面。根据工具形态选择 `frontend.ui_mode`：

- **`ui_mode: "schema"`**：使用 Pydantic v2 参数模型与异步 Python 函数，控制台原生渲染参数表单、二次确认框和实时 SSE 日志，无需 Node.js 编译。
- **`ui_mode: "none"`**：仅暴露自定义 FastAPI 接口，供 `curl`、CI 流水线或机器人调用。
- **`ui_mode: "esm"`**：使用 `@reliaforge/plugin-sdk` 构建自定义 React 工作区。

## 方式一：零前端 Schema 运维手册

使用 `--ui-mode schema` 生成运维手册模板并启动后端：

```bash
reliaforge-scaffold my_runbook --ui-mode schema --destination ./local-plugins
RELIAFORGE_PLUGIN_PATHS=./local-plugins reliaforge
```

通过 `RunbookRegistry` 注册带类型校验的操作，并用 `create_runbook_router` 挂载路由：

```python
import socket
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from reliaforge.plugins.contract import BasePlugin, HealthStatus, PluginHealth, PluginManifest
from reliaforge.runbooks import (
    RunbookContext,
    RunbookPreviewDetails,
    RunbookRegistry,
    create_runbook_router,
)


class DnsLookupCompareParams(BaseModel):
    model_config = ConfigDict(extra="forbid")

    hostname: str = Field(min_length=1, max_length=253, description="DNS hostname to resolve.")
    expected_ips: list[str] = Field(default_factory=list, description="Expected IP addresses.")
    record_type: Literal["A", "AAAA"] = Field(default="A", description="Address record type.")


def preview_lookup(params: DnsLookupCompareParams) -> RunbookPreviewDetails:
    return RunbookPreviewDetails(
        target=params.hostname,
        summary=f"Resolve {params.record_type} records for {params.hostname} via system resolver",
    )


def create_registry() -> RunbookRegistry:
    registry = RunbookRegistry(title="DNS Diagnostics", title_zh="DNS 诊断与核验")

    @registry.action(
        "dns.lookup_compare",
        "Compare DNS Resolution",
        title_zh="DNS 解析对比",
        description="Resolve A or AAAA records and compare against expected IPs.",
        description_zh="通过系统解析器查询 A 或 AAAA 记录并与预期 IP 列表进行比对。",
        risk="safe",
        minimum_role="viewer",
        confirm=False,
        preview_builder=preview_lookup,
    )
    async def lookup_compare(params: DnsLookupCompareParams, ctx: RunbookContext) -> dict[str, object]:
        family = socket.AF_INET if params.record_type == "A" else socket.AF_INET6
        resolved = sorted({str(entry[4][0]) for entry in socket.getaddrinfo(params.hostname, None, family)})
        matched = set(resolved) == set(params.expected_ips) if params.expected_ips else bool(resolved)
        ctx.log(f"{params.hostname} ({params.record_type}) -> {resolved}", level="INFO")
        return {"hostname": params.hostname, "resolved_ips": resolved, "matched": matched}

    return registry


class Plugin(BasePlugin):
    def __init__(self, manifest: PluginManifest) -> None:
        super().__init__(manifest)
        self.registry = create_registry()
        self.router = create_runbook_router(self, self.registry)

    def _on_health_check(self) -> PluginHealth:
        return PluginHealth(status=HealthStatus.HEALTHY)
```

`create_runbook_router(plugin, registry)` 会在 `/api/v1/plugins/{plugin_id}` 下自动挂载五个受鉴权保护的端点：

| 端点 | 用途 |
| --- | --- |
| `GET /spec` | 返回中英文操作元数据、Pydantic JSON Schema 与最近运行记录 |
| `POST /actions/{action_id}/preview` | 校验 `{"params": {...}}` 与 `minimum_role` 权限，签发单次确认令牌 |
| `POST /actions/{action_id}/execute` | 消费 `{"token": "..."}` 执行操作，按需写入 `ops_audit` 并返回日志与结果 |
| `GET /runs/{run_id}` | 查询指定运行记录的状态、`ctx.log(...)` 日志与结构化 JSON 结果 |
| `GET /runs/{run_id}/stream` | 通过 SSE 实时或回放推送日志帧（`event: log`、`event: done`） |

宿主控制台通过原生 `SchemaRunbookWorkspace` 直接渲染 `ui_mode: "schema"` 插件。可参考后端内置的 [runbook](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/runbook) 插件与 [`reliaforge-plugins/examples/runbooks/`](https://github.com/ReliaForge/reliaforge-plugins/tree/main/examples/runbooks) 下的三份单文件示例（`dns_cache_ops`、`endpoint_triage`、`backup_verify`）。

## 方式二：自定义 FastAPI 插件与 ESM 界面

如果需要自定义 REST 接口或定制 React 界面，可按[快速开始](./getting-started.md)使用默认 `none` 模式生成目录。后端仓库的[分步教程](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/zh/plugin-development.md)以 `sample_tool` 服务归属查询为例给出了完整代码。

接好路由后，执行：

```bash
curl "http://127.0.0.1:8000/api/v1/plugins/sample_tool/owner?service_name=payments"
```

返回：

```json
{"service": "payments", "team": "payments-ops"}
```

按需修改以下文件即可：

| 目标 | 文件或环境变量 | 具体动作 |
| --- | --- | --- |
| 放入业务逻辑 | `ownership.py` | 编写查询或运维操作函数 |
| 暴露接口 | `router.py` | 用 FastAPI 校验参数、调用业务函数并返回 JSON |
| 读取配置 | `settings.py` | 继承 `PluginSettings`，自动读取 `RELIAFORGE_SAMPLE_TOOL_*` |
| 本地加载 | `RELIAFORGE_PLUGIN_PATHS` | 指向 `./local-plugins` 并重启 `reliaforge` |
| 挂载自定义 React 界面（可选） | `manifest.json`（`frontend`） | 设置 `ui_mode: "esm"`，基于 `@reliaforge/plugin-sdk`（`CodeDiffViewer`、`TargetSwitcher`、`DataTable`、`Sheet`、`LogViewer`、`TerminalPane`）构建前端模块 |

脚手架生成的 `plugin.py` 已接好初始化、启动、停止和健康检查钩子。如果插件需要管理异步 HTTP 连接池、WebSocket 或后台协程，请查阅[后端完整插件指南](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/zh/plugin-development.md)。

## 上线前先验证三条路径

1. 正常参数返回 HTTP `200`。
2. 未知目标或非法参数返回 HTTP `404` 或 `422`（不向客户端吐原始 `500` 堆栈），权限不足的角色（如 `viewer` 调用 `operator`/`admin` 操作）返回 HTTP `403`。
3. 在控制台停止插件（需 `admin` 权限）后重放请求，应返回 HTTP `503`；重新启动后无需重启后端进程即可恢复 `200`。

本地开发模式下，可打开 `http://127.0.0.1:8000/api/v1/docs` 查看和调试生成的接口。

## 打包与分发

- **打成 Python 包安装**：在 `pyproject.toml` 中声明 `[project.entry-points."reliaforge.plugins"]`，`pip install` 进后端环境即可自动发现。[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 内有九款结合 Python 后端与 `@reliaforge/plugin-sdk` 界面的官方参考实现。
- **直接挂目录**：将插件文件夹拷贝到服务器，装好 Python 依赖，再把父目录加入 `RELIAFORGE_PLUGIN_PATHS`。

如果想看两个插件之间最简化的进程内共享调用，可直接翻看内置的 [demo](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/demo) 与 [runbook](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/runbook) 插件。

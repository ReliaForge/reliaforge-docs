# 插件工作方式

ReliaForge 里的每一项业务能力都是插件。本页说明插件如何被发现、如何协作、如何提供控制台界面、如何校验权限以及如何读取配置。

## 一个插件长什么样

插件可以是一个本地目录，也可以是一个通过 `pip install` 安装的 Python 包，核心标志是目录内的 `manifest.json`。清单文件向后端声明：

- 唯一 `id`、SemVer `version` 和 `api_version`（当前为 `"v1"`）；
- 要加载的 Python 入口类（`entrypoint`，例如 `"plugin:Plugin"`）；
- 向外导出的进程内服务（`capabilities`）与依赖的其他插件（`dependencies`）；
- 控制台界面模式（`frontend.ui_mode`：`"none"`、`"schema"` 或 `"esm"`）。

## 运行状态与上游健康度

后端按依赖拓扑顺序启动插件，并在停止时执行资源回收。控制台把两类信号分开展示，方便区分“插件自身异常”还是“上游目标不可达”：

| 状态项 | 实际含义 |
| --- | --- |
| 运行状态 | `running`、`stopped` 或 `error`，反映插件在 Python 进程内的生命周期 |
| 健康状态 | `healthy` 或 `degraded`，反映上游目标（如 Proxmox、Argo CD）当前是否可达 |

## 接口路由与可选界面

运行中的插件统一把 FastAPI 路由挂载在 `/api/v1/plugins/{plugin_id}` 下：

- **纯后端插件（`ui_mode: "none"`）**：写完接口即可供 `curl`、CI 或脚本调用，控制台插件页自动提供状态查看和 `admin` 级启停控制。
- **Schema 驱动运维手册（`ui_mode: "schema"`）**：通过 `create_runbook_router` 自动挂载 `/spec`、`/actions/{action_id}/preview`、`/actions/{action_id}/execute`、`/runs/{run_id}` 与 SSE `/runs/{run_id}/stream`，宿主控制台直接渲染表单、二次确认框和实时日志流，无需任何前端编译步骤。
- **自定义 ESM 工作区（`ui_mode: "esm"`）**：后端从 `/api/v1/plugins/{plugin_id}/ui/*` 提供编译产物，控制台自动在侧边栏和首页挂载对应路由与卡片。

## 插件之间共享 Python 服务

同一后端进程内的插件可以直接共享带类型的 Python 服务对象，无需再绕一圈 HTTP。例如 `ops_audit` 注册了 `ops_audit.recorder`、`ops_audit.writer` 与 `ops_audit.reader`；基础设施插件和 Schema 运维手册将其声明为 `"optional": true` 可选依赖，并通过 `context.try_get_service(...)` 调用，即使关闭审计插件也不会阻塞启动。

## 配置与密钥隔离

插件配置全部来自 `RELIAFORGE_<PLUGIN_ID>_` 前缀的环境变量，由各自的 `PluginSettings`（Pydantic 模型）在启动时校验。

- 加载范围通过 `RELIAFORGE_PLUGIN_PATHS`、`RELIAFORGE_PLUGIN_ENTRY_POINTS`、`RELIAFORGE_ENABLED_PLUGINS` 和 `RELIAFORGE_DISABLED_PLUGINS` 控制。
- 代理模式下通过 `RELIAFORGE_PROXY_GROUPS_HEADER`、`RELIAFORGE_RBAC_OPERATOR_GROUPS` 与 `RELIAFORGE_RBAC_ADMIN_GROUPS` 实施三层 RBAC（`viewer` < `operator` < `admin`）。
- 控制台只展示配置字段名、类型与非敏感默认值，真实运行值和密钥永远不出后端进程。字段定义写法见后端[插件开发指南](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/zh/plugin-development.md)。

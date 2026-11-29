# 版本兼容与环境变量

本页汇总清单版本、前端 SDK 兼容范围与核心平台环境变量。

## 插件清单版本

在 `manifest.json` 中将 `"api_version"` 固定为 `"v1"`。其他值会在导入 Python 代码前被直接拒绝。

## 依赖声明格式

`dependencies` 中的每一项包含：

- `id`：目标插件 ID；
- `version`：SemVer 兼容范围（如 `"^1.0.0"`）；
- `optional`：布尔值（默认 `false`）。设为 `true` 时，即使目标插件未启用，当前插件也能正常启动并通过 `context.try_get_service(...)` 降级运行。

## 控制台与 `@reliaforge/plugin-sdk`

控制台统一请求 `/api/v1`，支持三种 `frontend.ui_mode`：`none`、`schema` 与 `esm`。开发 `esm` 插件工作区时请对齐 `@reliaforge/plugin-sdk` `^1.1.0`，以复用宿主控制台的 React 实例、主题变量与通用组件（`DataTable`、`Sheet`、`LogViewer`、`TerminalPane`、`StatGrid`、`ConfirmActionDialog`、`CodeDiffViewer`、`TargetSwitcher`）。

## 核心平台环境变量

| 环境变量 | 默认值 | 用途说明 |
| --- | --- | --- |
| `RELIAFORGE_ENVIRONMENT` | `development` | 运行环境：`development`、`test` 或 `production` |
| `RELIAFORGE_HOST` / `RELIAFORGE_PORT` | `127.0.0.1` / `8000` | 监听地址与端口 |
| `RELIAFORGE_AUTH_MODE` | `development` | `development`（仅限回环地址）或 `proxy` |
| `RELIAFORGE_PROXY_IDENTITY_HEADER` | `X-ReliaForge-Identity` | 反向代理注入的操作者身份请求头名称 |
| `RELIAFORGE_PROXY_SECRET_HEADER` | `X-ReliaForge-Proxy-Secret` | 代理请求校验的共享密钥请求头名称 |
| `RELIAFORGE_PROXY_GROUPS_HEADER` | `X-ReliaForge-Groups` | 用户组请求头名称（支持逗号分隔或 JSON 数组） |
| `RELIAFORGE_PROXY_TRUSTED_NETWORKS` | `[]` | 代理模式下必填的可信反向代理 CIDR JSON 列表 |
| `RELIAFORGE_PROXY_SHARED_SECRET` | 未设置 | 代理模式下必填的共享密钥（不少于 32 个可见 ASCII 字符） |
| `RELIAFORGE_RBAC_OPERATOR_GROUPS` | 空 | 授予 `operator` 角色的用户组（逗号分隔或 JSON 数组） |
| `RELIAFORGE_RBAC_ADMIN_GROUPS` | 空 | 授予 `admin` 角色的用户组（逗号分隔或 JSON 数组） |
| `RELIAFORGE_TRUSTED_ORIGINS` | `[]` | 除同源外额外放行的浏览器 Origin 列表（用于 CSRF 与 WebSocket 校验） |
| `RELIAFORGE_CONSOLE_DIR` | 未设置 | 指定前端 `dist/` 目录，由后端单进程直接托管控制台 |
| `RELIAFORGE_PLUGIN_PATHS` | 未设置 | 逗号分隔的本地插件父目录列表 |
| `RELIAFORGE_PLUGIN_ENTRY_POINTS` | `true` | 是否扫描已安装 Python 包的 `reliaforge.plugins` 入口 |
| `RELIAFORGE_ENABLED_PLUGINS` | 未设置 | 可选 JSON 数组，仅加载列表中的插件 ID |
| `RELIAFORGE_DISABLED_PLUGINS` | 未设置 | 可选 JSON 数组，跳过列表中的插件 ID |

各插件专属参数使用 `RELIAFORGE_<PLUGIN_ID>_<FIELD>` 命名（嵌套字段用 `__` 连接）。在控制台重启插件会重新读取环境变量；修改 Python 代码、前端产物或 `manifest.json` 后需重启后端进程。

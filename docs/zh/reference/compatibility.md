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

控制台统一请求 `/api/v1`，并为声明 `frontend.ui_mode = "esm"` 的插件动态加载前端产物。开发自定义插件界面时请对齐 `@reliaforge/plugin-sdk` `^1.1.0`，以复用宿主控制台的 React 实例、主题变量与交互组件。

## 核心平台环境变量

| 环境变量 | 默认值 | 用途说明 |
| --- | --- | --- |
| `RELIAFORGE_ENVIRONMENT` | `development` | 运行环境：`development`、`test` 或 `production` |
| `RELIAFORGE_HOST` / `RELIAFORGE_PORT` | `127.0.0.1` / `8000` | 监听地址与端口 |
| `RELIAFORGE_AUTH_MODE` | `development` | `development`（仅限回环地址）或 `proxy` |
| `RELIAFORGE_CONSOLE_DIR` | 未设置 | 指定前端 `dist/` 目录，由后端单进程直接托管控制台 |
| `RELIAFORGE_PLUGIN_PATHS` | 未设置 | 逗号分隔的本地插件父目录列表 |
| `RELIAFORGE_PLUGIN_ENTRY_POINTS` | `true` | 是否扫描已安装 Python 包的 `reliaforge.plugins` 入口 |
| `RELIAFORGE_ENABLED_PLUGINS` | 未设置 | 可选 JSON 数组，仅加载列表中的插件 ID |
| `RELIAFORGE_DISABLED_PLUGINS` | 未设置 | 可选 JSON 数组，跳过列表中的插件 ID |

各插件专属参数使用 `RELIAFORGE_<PLUGIN_ID>_<FIELD>` 命名（嵌套字段用 `__` 连接）。在控制台重启插件会重新读取环境变量；修改 Python 代码、前端产物或 `manifest.json` 后需重启后端进程。

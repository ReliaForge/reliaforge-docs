# 系统架构

ReliaForge 以单个 Python 进程（FastAPI + Uvicorn）同时承载插件接口与静态 React 控制台。上线时在前面放一层带身份认证的反向代理，页面、REST 接口、SSE 日志流与 WebSocket 终端全部走同一个域名和端口。

```text
Auth reverse proxy (Envoy / Nginx / Caddy / Cloudflare Access)
  -> ReliaForge backend (single container)
       -> static React console (RELIAFORGE_CONSOLE_DIR)
       -> /api/v1/*           management API, /me RBAC identity, & plugin lifecycle
       -> /api/v1/plugins/*   plugin REST, SSE logs, WebSocket exec, schema runbooks, & ESM bundles
```

## 启动校验与故障隔离

在导入任何插件 Python 代码前，加载器会扫描 `RELIAFORGE_PLUGIN_PATHS` 与已安装包的 `entry_points`（`reliaforge.plugins`），应用 `enabled_plugins` / `disabled_plugins` 过滤规则并逐一校验 `manifest.json`。

- **结构错误快速失败**：遇到 JSON 语法错误、ID 冲突、缺失必选依赖或循环依赖时，后端直接拒绝启动，防止配置错误被静默吞掉。
- **运行故障按插件隔离**：通过清单校验后，若某个插件代码导入失败或上游不可达，管理器只将该插件及其必选下游标记为 `error` 或 `degraded`，不影响其他插件工作区和管理接口继续服务。

## 生命周期与资源清理

所有启停操作（`start`、`stop`、`restart`）均要求 `admin` 角色，并由插件管理器加超时串行执行。停止插件时无论此前是否完整初始化，都会先触发清理钩子关闭异步 HTTP 客户端、数据库连接和后台任务，随后再回收其注册的共享服务。

健康检查接口只返回内存快照，不在每次探活请求时对外部系统发起阻塞探测或修改操作。

## 控制台运行时挂载

React 控制台宿主内置整体布局、`⌘K` / `Ctrl+K` 命令面板、侧边栏操作者身份与 RBAC 角色提示（`GET /api/v1/me`）、原生 `SchemaRunbookWorkspace`，以及 `@reliaforge/plugin-sdk` 通用组件（`DataTable`、`Sheet`、`LogViewer`、`TerminalPane`、`StatGrid`、`ConfirmActionDialog`、`CodeDiffViewer`、`TargetSwitcher`）。页面加载后读取 `/api/v1/plugins`，并在独立错误边界中按 `frontend.ui_mode` 挂载工作区：

- `ui_mode: "schema"`：直接依据 `/spec` 与 `/runs/*` 接口在宿主页内渲染参数表单、二次确认框、SSE 实时日志和历史记录，无需编译前端产物。
- `ui_mode: "esm"`：从 `/api/v1/plugins/{id}/ui/*` 动态导入已编译的前端模块。

```text
Console shell -> live /api/v1 backend + schema runbooks + runtime ESM bundles
             \-> static fixture dataset (demo.reliaforge.dev)
```

详细状态机转换与异常恢复规则见后端仓库的[架构文档](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/zh/architecture.md)。

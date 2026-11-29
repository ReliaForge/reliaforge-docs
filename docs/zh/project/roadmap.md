# 路线图

## 当前已具备

- 单进程后端同时托管 REST API、SSE 日志流、WebSocket 终端与前端静态控制台（`RELIAFORGE_CONSOLE_DIR`）。
- 支持从本地目录与 Python `entry_points` 发现插件，并通过 `enabled_plugins` / `disabled_plugins` 按需启停加载。
- 启动前清单与必选/可选 SemVer 依赖校验、启停控制与结构化生命周期审计钩子。
- 覆盖 HTTP 与 WebSocket 的统一代理认证、Origin 跨站来源校验、`GET /api/v1/me` 与三层代理 RBAC（`viewer` < `operator` < `admin`，基于 `RELIAFORGE_PROXY_GROUPS_HEADER`、`RELIAFORGE_RBAC_OPERATOR_GROUPS` 与 `RELIAFORGE_RBAC_ADMIN_GROUPS`）。
- 零前端 Schema 驱动的 Python 运维手册（`ui_mode: "schema"`、`reliaforge-scaffold --ui-mode schema`、`RunbookRegistry`、`create_runbook_router` 与原生 `SchemaRunbookWorkspace`）。
- 控制台 `⌘K` / `Ctrl+K` 命令面板，以及基于 `@reliaforge/plugin-sdk`（`^1.1.0`，含 `CodeDiffViewer` 与 `TargetSwitcher`）的运行时 ESM React 插件工作区。
- [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 提供的九款官方插件（`infra_overview`、`proxmox`、`kubernetes`、`docker_compose`、`gitops_argocd`、`observability`、`edge_health`、`storage_backup`、`ops_audit`），涵盖 Kubernetes 多集群切换、Proxmox 快照/磁盘/备份/Guest Agent、Argo CD 清单对比与受控回滚、PromQL 查询器、Loki 3.x 日志与分布直方图、Tempo 链路瀑布图、Cilium Hubble eBPF 服务链路拓扑（支持 Kubernetes + Tempo 自动降级）与告警关联、Compose 容器栈管理、TLS/DNS 边缘探测、Proxmox 联邦存储/SMART/`vzdump` 巡检及异步审计 Webhook。

## 下一步计划

- 为无外部认证网关的环境提供可选的内置 OIDC 登录适配器。
- 为后端与插件生命周期钩子导出 OpenTelemetry 链路追踪与指标。
- 为 Proxmox VE 与 Argo CD 插件补充多实例目标切换。

## 参与讨论

请在对应代码仓库提交 Issue：

- [后端 Issues](https://github.com/ReliaForge/reliaforge-backend/issues)
- [控制台与 SDK Issues](https://github.com/ReliaForge/reliaforge-frontend/issues)
- [官方插件套件 Issues](https://github.com/ReliaForge/reliaforge-plugins/issues)
- [文档站 Issues](https://github.com/ReliaForge/reliaforge-docs/issues)
- [产品官网 Issues](https://github.com/ReliaForge/reliaforge/issues)

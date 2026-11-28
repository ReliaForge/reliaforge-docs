# 路线图

## 当前已具备

- 单进程后端同时托管 REST API、SSE 日志流、WebSocket 终端与前端静态控制台（`RELIAFORGE_CONSOLE_DIR`）。
- 支持从本地目录与 Python `entry_points` 发现插件，并通过 `enabled_plugins` / `disabled_plugins` 按需启停加载。
- 启动前清单与必选/可选 SemVer 依赖校验、启停控制与结构化生命周期审计钩子。
- 覆盖 HTTP 与 WebSocket 的统一代理认证及 Origin 跨站来源校验。
- 基于 `@reliaforge/plugin-sdk`（`^1.1.0`）的运行时 ESM React 插件工作区。
- [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 提供的六款官方基础设施插件（`infra_overview`、`proxmox`、`kubernetes`、`gitops_argocd`、`observability`、`ops_audit`）。

## 下一步计划

- 在操作者身份之上引入按插件动作粒度的 RBAC 权限控制。
- 在基础设施插件内支持多集群与多站点目标切换。
- 为无外部认证网关的环境提供可选的内置 OIDC 登录适配器。
- 为后端与插件生命周期钩子导出 OpenTelemetry 链路追踪与指标。

## 参与讨论

请在对应代码仓库提交 Issue：

- [后端 Issues](https://github.com/ReliaForge/reliaforge-backend/issues)
- [控制台与 SDK Issues](https://github.com/ReliaForge/reliaforge-frontend/issues)
- [官方插件套件 Issues](https://github.com/ReliaForge/reliaforge-plugins/issues)
- [文档站 Issues](https://github.com/ReliaForge/reliaforge-docs/issues)
- [产品官网 Issues](https://github.com/ReliaForge/reliaforge/issues)

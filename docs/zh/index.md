# ReliaForge 文档

由单个 FastAPI 进程驱动的自托管运维工具台。内置九款官方插件（Proxmox VE、Kubernetes、Docker Compose、Argo CD、Prometheus/Loki/Tempo/Hubble/Alertmanager 可观测性、边缘探测、存储与备份巡检、基础设施总览与 SQLite 审计日志），同时支持零前端编译的 Schema 运维手册与自定义 ESM 插件工作区。

- 项目主页：[reliaforge.dev](https://reliaforge.dev/)
- 在线演示：[demo.reliaforge.dev](https://demo.reliaforge.dev/?lang=zh)

## 文档导航

| 任务 | 文档 |
| --- | --- |
| 本机启动后端并用脚手架生成 Schema 运维手册或 API 插件 | [快速开始](./guide/getting-started.md) |
| 单容器接入九款官方基础设施、边缘探测、存储备份与审计插件 | [接入基础设施套件](./guide/infrastructure-suite.md) |
| 编写零前端 Python 运维手册或自定义 React 工作区 | [编写自定义插件](./guide/plugin-development.md) |
| 在 Envoy、Nginx、Caddy 或 Cloudflare Access 后部署上线 | [生产部署](./guide/deploying-console.md) |
| 三层代理 RBAC、用户组请求头、WebSocket 来源校验与信任边界 | [安全模型](./reference/security.md) |
| 五个代码仓库分工说明 | [仓库索引](./reference/repositories.md) |
| 插件加载顺序、故障隔离、命令面板与界面挂载机制 | [系统架构](./guide/architecture.md) |

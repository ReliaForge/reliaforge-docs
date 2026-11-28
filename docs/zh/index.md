# ReliaForge 文档

由单个 FastAPI 进程驱动的自托管运维工具台。内置 Proxmox VE、Kubernetes、Argo CD、Prometheus/Loki/Alertmanager 与 SQLite 审计插件，支持把现有的 Python 运维脚本做成插件挂在同一套服务和界面里运行。

- 项目主页：[reliaforge.dev](https://reliaforge.dev/)
- 在线演示：[demo.reliaforge.dev](https://demo.reliaforge.dev/?lang=zh)

## 文档导航

| 任务 | 文档 |
| --- | --- |
| 本机启动后端并用脚手架生成第一个插件 | [快速开始](./guide/getting-started.md) |
| 单容器接入 Proxmox、Kubernetes、Argo CD 与可观测性 | [接入基础设施套件](./guide/infrastructure-suite.md) |
| 把现有 Python 脚本做成插件并挂载前端页 | [编写自定义插件](./guide/plugin-development.md) |
| 在 Envoy、Nginx、Caddy 或 Cloudflare Access 后部署上线 | [生产部署](./guide/deploying-console.md) |
| 反向代理请求头、WebSocket 来源校验与信任边界 | [安全模型](./reference/security.md) |
| 五个代码仓库分工说明 | [仓库索引](./reference/repositories.md) |
| 插件加载顺序、故障隔离与前端挂载机制 | [系统架构](./guide/architecture.md) |

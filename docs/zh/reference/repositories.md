# 仓库索引

ReliaForge 托管在 [`ReliaForge`](https://github.com/ReliaForge) GitHub 组织下，按职责拆分为五个仓库。

| 仓库 | 负责内容 |
| --- | --- |
| [`reliaforge`](https://github.com/ReliaForge/reliaforge) | 产品官网，发布于 [reliaforge.dev](https://reliaforge.dev/) |
| [`reliaforge-docs`](https://github.com/ReliaForge/reliaforge-docs) | 中英文 SRE 文档站，发布于 [docs.reliaforge.dev](https://docs.reliaforge.dev/zh/) |
| [`reliaforge-backend`](https://github.com/ReliaForge/reliaforge-backend) | Python 运行时、管理接口、三层 HTTP/WebSocket 代理 RBAC、Schema 运维手册引擎（`reliaforge.runbooks`）、内置示例与 `reliaforge-scaffold` |
| [`reliaforge-frontend`](https://github.com/ReliaForge/reliaforge-frontend) | React 控制台宿主、原生 `SchemaRunbookWorkspace`、`⌘K` 命令面板、运行时 ESM 加载器、`@reliaforge/plugin-sdk` 与 [demo.reliaforge.dev](https://demo.reliaforge.dev/?lang=zh) |
| [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) | 九款官方插件（`infra_overview`、`proxmox`、`kubernetes`、`docker_compose`、`gitops_argocd`、`observability`、`edge_health`、`storage_backup`、`ops_audit`）、单文件运维手册示例及一体化 `Dockerfile` |

各仓库独立管理版本标签与 GitHub Releases，细粒度实现契约随源码维护在对应仓库内。

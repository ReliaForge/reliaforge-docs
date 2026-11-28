# ReliaForge 文档

ReliaForge 是一套单进程 Python 后端驱动的自托管运维控制台。它自带 Proxmox VE、Kubernetes、Argo CD、Prometheus/Loki/Alertmanager 与操作审计插件，也允许你把团队现有的 Python 运维脚本做成插件挂进同一个控制台，免去反复重写登录鉴权、侧边栏和通用表格的麻烦。

如果想先看产品概览或在线预览界面，可访问 [reliaforge.dev](https://reliaforge.dev/) 或直接打开[只读在线演示](https://demo.reliaforge.dev/?lang=zh)。

## 按当前目标开始

| 你想完成的事 | 对应入口 |
| --- | --- |
| 5 分钟拉起本地后端并用脚手架跑通第一个插件 | [快速开始](./guide/getting-started.md) |
| 用单个容器接入 Proxmox、Kubernetes、Argo CD 与可观测性 | [接入基础设施套件](./guide/infrastructure-suite.md) |
| 把现有的 Python 运维脚本包装成带鉴权的 API 和界面 | [编写自定义插件](./guide/plugin-development.md) |
| 在 Envoy、Nginx、Caddy 或 Cloudflare Access 后安全上线 | [生产部署](./guide/deploying-console.md) |
| 核对代理认证边界、WebSocket 来源校验与信任假设 | [安全模型](./reference/security.md) |

## 项目结构

ReliaForge 拆分为五个职责清晰的仓库，后端、控制台、官方插件与文档可独立发布。完整清单见[仓库索引](./reference/repositories.md)，运行时请求链路见[系统架构](./guide/architecture.md)。

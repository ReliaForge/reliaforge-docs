# 接入基础设施套件

[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 内置六个官方插件，可在单个容器里接入 Proxmox VE、Kubernetes、Argo CD、Prometheus/Loki/Alertmanager 与本地 SQLite 审计。

## 内置插件清单

| 插件 ID | 核心能力 | 所需外部依赖 |
| --- | --- | --- |
| `infra_overview` | 首页总览驾驶舱，联动 Proxmox 宿主机、K8s 节点、GitOps 同步状态、活跃告警与业务服务目录 | 无强依赖（自动聚合已启用的同级插件） |
| `proxmox` | 节点容量、RRD 趋势、存储池、QEMU/LXC 列表、白名单电源操作与 LXC 网页终端 | Proxmox VE API Token |
| `kubernetes` | 节点、工作负载、Pod、集群事件、SSE 实时日志流、容器 Exec 终端与滚动重启 | Kubeconfig 或集群内 ServiceAccount |
| `gitops_argocd` | Argo CD 应用同步状态、Git Revision、资源树查看与受控刷新/同步 | Argo CD API 地址与 Token |
| `observability` | Prometheus 指标查询、Loki 日志检索、Alertmanager 活跃告警与静默管理 | Prometheus、Loki 与 Alertmanager 地址 |
| `ops_audit` | 本地 SQLite 审计库，供其他插件写入变更记录并在控制台按条件检索 | 可写本地目录（如 `/data/audit.sqlite3`） |

不需要的插件可直接列入 `RELIAFORGE_DISABLED_PLUGINS` 禁用，例如 `["demo","runbook","gitops_argocd"]`。

## 构建一体化容器镜像

[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 提供了多阶段 `deploy/Dockerfile`，一次构建即可打包 `reliaforge-frontend`、全部六款插件前端模块、`reliaforge-backend` 与插件 Python 包，并自动配置 `RELIAFORGE_CONSOLE_DIR`：

```bash
git clone https://github.com/ReliaForge/reliaforge-plugins.git
cd reliaforge-plugins
docker build -f deploy/Dockerfile -t reliaforge-suite:local .
```

## 环境变量配置

所有插件配置遵循 `RELIAFORGE_<PLUGIN_ID>_<FIELD>` 命名规则。下面是置于可信认证代理之后的典型配置示例：

```bash
RELIAFORGE_ENVIRONMENT=production
RELIAFORGE_HOST=0.0.0.0
RELIAFORGE_PORT=8000
RELIAFORGE_AUTH_MODE=proxy
RELIAFORGE_TRUSTED_PROXIES='["198.51.100.0/24"]'
RELIAFORGE_PROXY_AUTH_SECRET="replace-with-strong-random-secret"
RELIAFORGE_DISABLED_PLUGINS='["demo","runbook"]'

# SQLite ops audit
RELIAFORGE_OPS_AUDIT_DB_PATH=/data/ops-audit.sqlite3

# Proxmox VE (keep read_only=true or restrict allowed_action_vmids)
RELIAFORGE_PROXMOX_API_URL=https://pve.example.com:8006/api2/json
RELIAFORGE_PROXMOX_TOKEN_ID=example-ops@pve!reliaforge
RELIAFORGE_PROXMOX_TOKEN_SECRET="replace-with-pve-token-secret"
RELIAFORGE_PROXMOX_READ_ONLY=false
RELIAFORGE_PROXMOX_ALLOWED_ACTION_VMIDS='[101,102]'

# Kubernetes (uses in-cluster config automatically when kubeconfig_path is omitted)
RELIAFORGE_KUBERNETES_CLUSTER_NAME=prod-cluster
RELIAFORGE_KUBERNETES_READ_ONLY=false
RELIAFORGE_KUBERNETES_ALLOWED_ACTION_NAMESPACES='["apps","monitoring"]'

# Observability & GitOps
RELIAFORGE_OBSERVABILITY_PROMETHEUS_URL=http://prometheus.example.com:9090
RELIAFORGE_OBSERVABILITY_LOKI_URL=http://loki.example.com:3100
RELIAFORGE_OBSERVABILITY_ALERTMANAGER_URL=http://alertmanager.example.com:9093
RELIAFORGE_GITOPS_ARGOCD_ARGOCD_URL=https://argo.example.com
RELIAFORGE_GITOPS_ARGOCD_API_TOKEN="replace-with-argo-token"
```

## 写操作安全护栏

- **按需开启只读模式**：如果仅需巡检与查日志，可将 `proxmox`、`kubernetes` 或 `gitops_argocd` 的 `*_READ_ONLY` 设为 `true`。
- **强制白名单作用域**：即使开启写操作，电源控制也只放行 `RELIAFORGE_PROXMOX_ALLOWED_ACTION_VMIDS` 中的目标，Kubernetes 变更仅限 `RELIAFORGE_KUBERNETES_ALLOWED_ACTION_NAMESPACES` 内的命名空间。
- **二次确认与自动审计**：高影响变更必须经过服务端签发的短时确认令牌，并将操作者身份、目标资源与执行结果写入 `ops_audit`。

## 验证部署结果

1. 请求 `GET /api/v1/status`，确认所有已启用的插件均处于 `state: "running"`。
2. 打开控制台首页，确认总览面板正常显示 Proxmox、Kubernetes、GitOps 与告警统计。
3. 若某一项上游暂时不可达，对应插件会报告 `health: "degraded"`，不影响其他工作区运行；查看 `/api/v1/plugins/{plugin_id}` 即可定位具体上游报错。

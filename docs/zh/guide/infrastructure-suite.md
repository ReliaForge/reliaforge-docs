# 接入基础设施套件

[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 内置九款官方插件，可在单个容器里接入 Proxmox VE、Kubernetes、Docker Compose、Argo CD、可观测性（Prometheus、Loki、Tempo、Cilium Hubble、Alertmanager）、边缘健康探测、存储与备份巡检、跨层总览以及本地 SQLite 审计。

## 内置插件清单

| 插件 ID | 核心能力 | 所需外部依赖 |
| --- | --- | --- |
| `infra_overview` | 首页跨层驾驶舱，聚合 Proxmox、Kubernetes、Docker Compose、Argo CD、可观测性、边缘探测、存储备份与审计日志，提供异常跳转入口 | 无强依赖（自动聚合已启用的同级插件） |
| `proxmox` | 节点容量、RRD 趋势、QEMU/LXC 列表、快照管理（`create_snapshot` / `rollback_snapshot` / `delete_snapshot`）、Vzdump/PBS 备份健康度、宿主机 SMART/ZFS 磁盘、QEMU Guest Agent 信息、白名单电源操作与 LXC 网页终端（`admin`） | Proxmox VE API Token |
| `kubernetes` | 多集群目标切换（`?target=`）、工作负载、Pod 与崩溃/探针诊断（`--previous` 日志）、多 Pod 聚合实时日志 SSE、Pod Exec（`admin`）、节点 `cordon`/`uncordon`/`drain` 与 PVC 容量 | Kubeconfig 或集群内 ServiceAccount |
| `docker_compose` | Compose 项目栈、容器清单与资源统计、SSE 实时日志、Compose YAML 配置对比（`CodeDiffViewer`）、受控 `start`/`stop`/`restart`/`recreate_stack` 与容器 Exec 终端（`admin`） | Docker Engine Socket 或 HTTP(S) API |
| `gitops_argocd` | Argo CD 应用同步状态、资源树、实时与期望清单差异对比（`CodeDiffViewer`，自动脱敏 Secret）、同步历史、受控刷新/同步（`prune=false`）与受控回滚 | Argo CD API 地址与 Token |
| `observability` | 指标（Prometheus 摘要卡片、资源消耗排行、只读 PromQL 查询器、采集目标、预置诊断模板）、日志（自动探测流标签 `level` 或 Loki 3.x `detected_level`、日志量分布图与 `trace_id` 跳转）、服务链路（`GET /flows/map` Cilium Hubble eBPF 服务链路拓扑，未配置时自动降级为 Kubernetes + Tempo 拓扑，含 Tempo 瀑布图）以及告警与规则（Alertmanager 告警静默、Prometheus 规则与跨插件联动排障） | Prometheus、Loki、Alertmanager、Tempo 与/或 Hubble Relay |
| `edge_health` | HTTP/TCP 端点探测与延迟趋势线、TLS 证书有效期与 SAN 检查、系统或自定义 DNS 解析校验以及立即探测 `probe_now` | 目标 URL、域名或 DNS 检查配置 |
| `storage_backup` | 挂载点完整性检查（通过 `ismount`、`sentinel_file`、非空与容量阈值识别 NFS/SMB 静默掉盘）、本地/HTTP 存储池状态与 Scrub 健康度、备份新鲜度 SLA（`directory`、`manifest`、`http`）、自动聚合 Proxmox VE 存储池/物理磁盘 SMART 健康度（寿命与温度）与 `vzdump` 备份 SLA 以及立即巡检 `check_now` | 本地挂载/存储池路径、HTTP 状态地址与/或 Proxmox 插件 |
| `ops_audit` | 只追加 SQLite 审计库，支持关键词与时间范围检索（`q`、`since`、`until`）、JSONL/CSV 导出、终端时长与字节数汇总以及异步 Webhook 告警（`json`、`slack`、`feishu`、`discord`、`telegram`） | 可写本地目录（如 `/data/audit.sqlite3`） |

不需要的插件可直接列入 `RELIAFORGE_DISABLED_PLUGINS` 禁用，例如 `["demo","runbook","gitops_argocd"]`。

## Docker Compose 快速启动

直接使用预构建镜像 `ghcr.io/reliaforge/reliaforge:latest` 与 [`deploy/compose.yaml`](https://github.com/ReliaForge/reliaforge-plugins/blob/main/deploy/compose.yaml)：

```yaml
services:
  reliaforge:
    image: ghcr.io/reliaforge/reliaforge:latest
    restart: unless-stopped
    ports:
      - "8000:8000"
    environment:
      RELIAFORGE_ENVIRONMENT: production
      RELIAFORGE_HOST: 0.0.0.0
      RELIAFORGE_AUTH_MODE: proxy
      RELIAFORGE_PROXY_TRUSTED_NETWORKS: '["198.51.100.0/24"]'
      RELIAFORGE_PROXY_SHARED_SECRET: "replace-with-32-char-random-secret-here"
      RELIAFORGE_OPS_AUDIT_DB_PATH: /data/audit.sqlite3
    volumes:
      - reliaforge-data:/data

volumes:
  reliaforge-data:
```

如需管理宿主机 Docker Compose 项目，请把 `/var/run/docker.sock`（在 `RELIAFORGE_DOCKER_COMPOSE_READ_ONLY=true` 时可只读挂载）及 Compose 项目目录挂载进容器。

如需从源码本地构建镜像，将 `reliaforge-backend`、`reliaforge-frontend` 与 `reliaforge-plugins` 放在同一父目录下执行 `docker build -f reliaforge-plugins/deploy/Dockerfile -t reliaforge:local .`。

## 环境变量配置

所有插件配置遵循 `RELIAFORGE_<PLUGIN_ID>_<FIELD>` 命名规则。下面是置于可信认证代理之后、启用三层 RBAC 与全部九款插件的配置示例：

```bash
RELIAFORGE_ENVIRONMENT=production
RELIAFORGE_HOST=0.0.0.0
RELIAFORGE_PORT=8000
RELIAFORGE_AUTH_MODE=proxy
RELIAFORGE_PROXY_TRUSTED_NETWORKS='["198.51.100.0/24"]'
RELIAFORGE_PROXY_SHARED_SECRET="replace-with-32-char-random-secret-here"
RELIAFORGE_PROXY_GROUPS_HEADER=X-ReliaForge-Groups
RELIAFORGE_RBAC_OPERATOR_GROUPS='["sre-operators"]'
RELIAFORGE_RBAC_ADMIN_GROUPS='["platform-admins"]'
RELIAFORGE_DISABLED_PLUGINS='["demo","runbook"]'

# SQLite ops audit & optional webhook notifications
RELIAFORGE_OPS_AUDIT_DB_PATH=/data/ops-audit.sqlite3
RELIAFORGE_OPS_AUDIT_WEBHOOK_URL=https://hooks.example.com/services/replace-with-webhook-path
RELIAFORGE_OPS_AUDIT_WEBHOOK_FORMAT=slack
# For Telegram webhooks, also set:
# RELIAFORGE_OPS_AUDIT_WEBHOOK_TELEGRAM_CHAT_ID="-1000000000000"

# Proxmox VE (keep read_only=true or restrict allowed_action_vmids)
RELIAFORGE_PROXMOX_API_URL=https://pve.example.com:8006
RELIAFORGE_PROXMOX_TOKEN_ID=example-ops@pve!reliaforge
RELIAFORGE_PROXMOX_TOKEN_SECRET="replace-with-pve-token-secret"
RELIAFORGE_PROXMOX_READ_ONLY=false
RELIAFORGE_PROXMOX_ALLOWED_ACTION_VMIDS='[101,102]'

# Kubernetes (or configure RELIAFORGE_KUBERNETES_TARGETS_JSON / RELIAFORGE_KUBERNETES_TARGETS for multi-cluster)
RELIAFORGE_KUBERNETES_CLUSTER_NAME=prod-cluster
RELIAFORGE_KUBERNETES_READ_ONLY=false
RELIAFORGE_KUBERNETES_ALLOWED_ACTION_NAMESPACES='["apps","monitoring"]'
RELIAFORGE_KUBERNETES_ALLOWED_MAINTENANCE_NODES='["worker-01","worker-02"]'

# Docker Compose
RELIAFORGE_DOCKER_COMPOSE_API_URL=unix:///var/run/docker.sock
RELIAFORGE_DOCKER_COMPOSE_READ_ONLY=true
RELIAFORGE_DOCKER_COMPOSE_ALLOWED_PROJECTS='["edge-proxy"]'
RELIAFORGE_DOCKER_COMPOSE_ALLOWED_CONTAINERS='["caddy"]'
RELIAFORGE_DOCKER_COMPOSE_COMPOSE_PROJECTS_DIR=/srv/compose
RELIAFORGE_DOCKER_COMPOSE_ENABLE_EXEC=false
RELIAFORGE_DOCKER_COMPOSE_ALLOWED_EXEC_CONTAINERS='["caddy"]'

# Observability & GitOps
RELIAFORGE_OBSERVABILITY_PROMETHEUS_URL=http://prometheus.example.com:9090
RELIAFORGE_OBSERVABILITY_LOKI_URL=http://loki.example.com:3100
RELIAFORGE_OBSERVABILITY_ALERTMANAGER_URL=http://alertmanager.example.com:9093
RELIAFORGE_OBSERVABILITY_TEMPO_URL=http://tempo.example.com:3200
RELIAFORGE_OBSERVABILITY_HUBBLE_RELAY_URL=hubble-relay.kube-system.svc:80
RELIAFORGE_GITOPS_ARGOCD_ARGOCD_URL=https://argo.example.com
RELIAFORGE_GITOPS_ARGOCD_API_TOKEN="replace-with-argo-token"

# Edge Health
RELIAFORGE_EDGE_HEALTH_TARGETS_JSON='[{"id":"api","name":"API","kind":"http","url":"https://api.example.com/health"}]'
RELIAFORGE_EDGE_HEALTH_TLS_DOMAINS_JSON='[{"id":"api-tls","host":"api.example.com","port":443,"warn_days":21,"critical_days":7}]'
RELIAFORGE_EDGE_HEALTH_DNS_CHECKS_JSON='[{"id":"api-dns","hostname":"api.example.com","record_type":"A","expected_values":["198.51.100.10"]}]'
RELIAFORGE_EDGE_HEALTH_POLL_INTERVAL_SECONDS=60
RELIAFORGE_EDGE_HEALTH_MAX_CONCURRENCY=8

# Storage & Backup
RELIAFORGE_STORAGE_BACKUP_MOUNTPOINTS_JSON='[{"id":"nas","name":"Backup NAS","path":"/mnt/backups","kind":"nfs","sentinel_file":".mounted"}]'
RELIAFORGE_STORAGE_BACKUP_POOLS_JSON='[{"id":"tank","name":"Tank ZFS","backend":"zfs","path":"/tank"}]'
RELIAFORGE_STORAGE_BACKUP_BACKUP_TARGETS_JSON='[{"id":"nightly","name":"Nightly Archive","kind":"directory","path":"/mnt/backups/nightly","max_age_hours":24}]'
RELIAFORGE_STORAGE_BACKUP_POLL_INTERVAL_SECONDS=60
```

### 可观测性服务链路拓扑与 Loki 3.x

- **Cilium Hubble eBPF 服务链路拓扑**：配置 `RELIAFORGE_OBSERVABILITY_HUBBLE_RELAY_URL` 为 `host:port`（默认明文 gRPC）或带显式端口（`1..65535`）的 `tcp://`、`grpc://`、`grpcs://`、`http://`、`https://` 地址。ReliaForge 通过 HTTP/2 gRPC 访问 Hubble Relay（请求超时为 `min(4.0, RELIAFORGE_OBSERVABILITY_QUERY_TIMEOUT_SECONDS)` 秒，默认 `4.0s`），并在 `GET /api/v1/plugins/observability/flows/map` 提供接口（查询参数：`namespace`、`verdict` 取值 `all|dropped|anomaly`、`limit` 范围 `10..5000` 默认 `1500`、`hide_system_noise` 默认 `true`）。
- **自动拓扑降级**：未配置 `RELIAFORGE_OBSERVABILITY_HUBBLE_RELAY_URL` 时，`GET /api/v1/plugins/observability/flows/map` 会自动基于已启用的 `kubernetes` 工作负载/网络对象与 Tempo 链路 Span 构建服务拓扑（`source: "k8s_tempo"`）。
- **Loki 3.x 日志级别过滤**：`observability` 会自动请求 `GET /loki/api/v1/labels` 判断 `level` 是否为流标签，在流标签过滤（`{level="..."}`）与 Loki 3.x 结构化元数据过滤（`| detected_level=~"..."`）之间自动切换，无需额外配置开关环境变量。

### 存储与备份 Proxmox 自动联邦

当同一后端进程内启用并配置了 `proxmox` 插件（提供 `proxmox.inventory` 能力）时，`storage_backup` 无需重复配置 `RELIAFORGE_STORAGE_BACKUP_*` JSON 环境变量，即可自动将 Proxmox 存储池与 ZFS 池（`pve:<node>:<storage>`）、物理磁盘 SMART 健康度（健康状态、SSD 剩余寿命与温度）以及 `vzdump` 备份 SLA 状态（`kind: "proxmox_vzdump"`，默认 48 小时窗口）聚合至 `GET /api/v1/plugins/storage_backup/snapshot` 与插件健康快照。

## 写操作安全护栏

- **默认只读**：如果仅需巡检与查日志，保持 `proxmox`、`kubernetes`、`docker_compose` 与 `gitops_argocd` 的 `*_READ_ONLY=true`；容器与节点终端默认关闭（`ENABLE_EXEC=false`、`ENABLE_TERMINAL=false`）。
- **精确白名单作用域**：开启写操作后，变更也只放行配置在 `RELIAFORGE_PROXMOX_ALLOWED_ACTION_VMIDS`、`RELIAFORGE_KUBERNETES_ALLOWED_ACTION_NAMESPACES`、`RELIAFORGE_KUBERNETES_ALLOWED_MAINTENANCE_NODES`、`RELIAFORGE_DOCKER_COMPOSE_ALLOWED_PROJECTS`、`RELIAFORGE_DOCKER_COMPOSE_ALLOWED_CONTAINERS`、`RELIAFORGE_DOCKER_COMPOSE_ALLOWED_EXEC_CONTAINERS` 或 `RELIAFORGE_GITOPS_ARGOCD_ALLOWED_ACTION_APPS` 中的准确目标。
- **三层 RBAC 校验**：`viewer` 仅限只读；`operator` 可执行白名单常规操作（含未启用 `auto_sync`/`self_heal` 时的 Argo 回滚）；`admin` 才可执行 Kubernetes `drain`、Proxmox 强制 `stop` 与快照 `rollback_snapshot`/`delete_snapshot`、交互式 WebSocket 终端以及插件启停控制。
- **二次确认、审计与告警**：高影响与可逆变更必须经过服务端签发的单次确认令牌，以失败关闭策略写入 `ops_audit`，并支持异步推送到 Webhook 渠道。

## 验证部署结果

1. 请求 `GET /api/v1/status`，确认所有已启用的插件均处于 `state: "running"`。
2. 请求 `GET /api/v1/me`（或在控制台侧边栏查看），确认当前账号解析出的 `role` 与 `groups` 符合预期。
3. 打开控制台首页确认 `infra_overview` 汇总正常，并可用 `⌘K` / `Ctrl+K` 命令面板快速切换九个官方插件工作区。
4. 若某一项上游暂时不可达，对应插件会报告 `health: "degraded"`，不影响其他工作区运行；查看 `/api/v1/plugins/{plugin_id}` 即可定位具体上游报错。

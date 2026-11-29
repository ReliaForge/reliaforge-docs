# Connect infrastructure

[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) packages nine official plugins for Proxmox VE, Kubernetes, Docker Compose, Argo CD, Observability (Prometheus, Loki, Tempo, Cilium Hubble, Alertmanager), Edge Health, Storage & Backup, cross-layer overview, and SQLite audit logging in one container.

## Included plugins

| Plugin ID | What it covers | Requires external target |
| --- | --- | --- |
| `infra_overview` | Cross-layer cockpit aggregating Proxmox, Kubernetes, Docker Compose, Argo CD, Observability, Edge Health, Storage & Backup, and Ops Audit with attention triage links | Optional (reads whichever sibling plugins are enabled) |
| `proxmox` | Node capacity, RRD trends, QEMU/LXC inventory, snapshots (`create_snapshot`, `rollback_snapshot`, `delete_snapshot`), Vzdump/PBS backup health, host SMART/ZFS disks, QEMU Guest Agent info, allowlisted power actions, and LXC web terminal (`admin`) | Proxmox VE API token |
| `kubernetes` | Multi-cluster targets (`?target=`), workloads, pods, crash/probe diagnostics (`--previous` logs), multi-pod aggregated workload logs SSE, Pod Exec (`admin`), node `cordon`/`uncordon`/`drain`, and PVC usage | Kubeconfig or in-cluster ServiceAccount |
| `docker_compose` | Compose stacks, container inventory and resource stats, live SSE logs, Compose YAML config diff (`CodeDiffViewer`), guarded `start`/`stop`/`restart`/`recreate_stack`, and Container Exec (`admin`) | Docker Engine socket or HTTP(S) API |
| `gitops_argocd` | Argo CD application sync status, resource trees, live-vs-desired manifest diff (`CodeDiffViewer`, Secret redaction), revision history, guarded refresh/sync (`prune=false`), and guarded rollback | Argo CD API URL and token |
| `observability` | Metrics (Prometheus summary cards, Top Consumers, read-only PromQL Explorer, Scrape Targets, diagnostic templates), Logs (Loki 3.x `detected_level` / stream `level` auto-detection, volume histogram, `trace_id` links), Service Map (`GET /flows/map` Cilium Hubble eBPF Service Flow Map with automatic Kubernetes + Tempo fallback) & Tempo Trace Waterfall, and Alerts & Rules (Alertmanager silences, Prometheus rules, cross-plugin alert correlation) | Prometheus, Loki, Alertmanager, Tempo, and/or Hubble Relay |
| `edge_health` | HTTP/TCP endpoint probing with latency sparklines, TLS certificate expiry and SAN inspection, system/custom-resolver DNS checks, and on-demand `probe_now` | Target URLs, domains, or DNS hostnames |
| `storage_backup` | Mountpoint integrity (`ismount`, `sentinel_file`, non-empty, capacity checks for silent NFS/SMB unmounts), local/HTTP storage pool state/scrub health, backup freshness SLA (`directory`, `manifest`, `http`), automatic Proxmox VE federation (storage pools, physical disk SMART status/wearout/temperature, and `vzdump` backup SLAs), and on-demand `check_now` | Local mount/pool paths, HTTP endpoints, and/or Proxmox plugin |
| `ops_audit` | Append-only SQLite audit log with keyword/time-range search (`q`, `since`, `until`), JSONL/CSV export, terminal duration/bytes close summary, and optional async webhook alerts (`json`, `slack`, `feishu`, `discord`, `telegram`) | Writable local directory (e.g. `/data/audit.sqlite3`) |

Disable any plugin you do not run by listing its ID in `RELIAFORGE_DISABLED_PLUGINS`, for example
`["demo","runbook","gitops_argocd"]`.

## Run with Docker Compose

Pull the prebuilt all-in-one image (`ghcr.io/reliaforge/reliaforge:latest`) with [`deploy/compose.yaml`](https://github.com/ReliaForge/reliaforge-plugins/blob/main/deploy/compose.yaml):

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

To manage local Docker Compose stacks, mount `/var/run/docker.sock` (read-only when `RELIAFORGE_DOCKER_COMPOSE_READ_ONLY=true`) and your Compose project directory into the container.

To build from source instead, place `reliaforge-backend`, `reliaforge-frontend`, and `reliaforge-plugins` in one parent directory and run `docker build -f reliaforge-plugins/deploy/Dockerfile -t reliaforge:local .`.

## Configure environment variables

All plugin settings follow the `RELIAFORGE_<PLUGIN_ID>_<FIELD>` convention. A production
configuration behind a trusted reverse proxy with 3-tier RBAC and all nine plugins looks like this:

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

### Observability Service Flow Map and Loki 3.x

- **Cilium Hubble eBPF Service Flow Map**: Set `RELIAFORGE_OBSERVABILITY_HUBBLE_RELAY_URL` to a `host:port` target (defaults to plaintext gRPC) or a `tcp://`, `grpc://`, `grpcs://`, `http://`, or `https://` URL with an explicit port (`1..65535`). ReliaForge queries Hubble Relay over HTTP/2 gRPC with timeout `min(4.0, RELIAFORGE_OBSERVABILITY_QUERY_TIMEOUT_SECONDS)` seconds (`4.0s` by default) and serves `GET /api/v1/plugins/observability/flows/map` (query parameters: `namespace`, `verdict` in `all|dropped|anomaly`, `limit` `10..5000` default `1500`, `hide_system_noise` default `true`).
- **Automatic topology fallback**: When `RELIAFORGE_OBSERVABILITY_HUBBLE_RELAY_URL` is unset, `GET /api/v1/plugins/observability/flows/map` automatically synthesizes the Service Flow Map from enabled `kubernetes` workloads/network plus Tempo trace spans (`source: "k8s_tempo"`).
- **Loki 3.x level filtering**: `observability` queries `GET /loki/api/v1/labels` automatically to decide between stream label matchers (`{level="..."}` when `level` is a stream label) and Loki 3.x structured metadata filters (`| detected_level=~"..."`), requiring no extra environment variable.

### Storage & Backup Proxmox federation

When `proxmox` is enabled and configured in the same backend process (`proxmox.inventory`), `storage_backup` automatically federates Proxmox storage and ZFS pools (`pve:<node>:<storage>`), physical disk SMART health (health state, SSD wearout, temperature), and `vzdump` backup SLA status (`kind: "proxmox_vzdump"`, default 48-hour SLA window) into `GET /api/v1/plugins/storage_backup/snapshot` and plugin health checks without duplicating `RELIAFORGE_STORAGE_BACKUP_*` JSON configuration.

## Guardrails for write actions

- **Read-only by default**: Keep `*_READ_ONLY=true` on `proxmox`, `kubernetes`, `docker_compose`,
  or `gitops_argocd` if you only want visibility. Container/pod exec and LXC terminals also default
  to disabled (`ENABLE_EXEC=false`, `ENABLE_TERMINAL=false`).
- **Named target allowlists**: Even with writes enabled, mutations require exact entries in
  `RELIAFORGE_PROXMOX_ALLOWED_ACTION_VMIDS`, `RELIAFORGE_KUBERNETES_ALLOWED_ACTION_NAMESPACES`,
  `RELIAFORGE_KUBERNETES_ALLOWED_MAINTENANCE_NODES`, `RELIAFORGE_DOCKER_COMPOSE_ALLOWED_PROJECTS`,
  `RELIAFORGE_DOCKER_COMPOSE_ALLOWED_CONTAINERS`,
  `RELIAFORGE_DOCKER_COMPOSE_ALLOWED_EXEC_CONTAINERS`, or
  `RELIAFORGE_GITOPS_ARGOCD_ALLOWED_ACTION_APPS`.
- **3-tier RBAC enforcement**: `viewer` is read-only; `operator` runs allowlisted operational
  writes (and Argo rollback when `auto_sync`/`self_heal` are inactive); `admin` is required for
  Kubernetes `drain`, Proxmox forced `stop` and snapshot `rollback_snapshot`/`delete_snapshot`,
  interactive WebSocket shells, and plugin lifecycle controls.
- **Two-step confirmation and audit**: Destructive and reversible actions require a short-lived
  server-issued confirmation token, record to `ops_audit` fail-closed, and optionally dispatch
  outbound webhook alerts.

## Verify the deployment

1. Check `GET /api/v1/status` and confirm all enabled plugins report `state: "running"`.
2. Call `GET /api/v1/me` (or check the console sidebar badge) to verify your resolved `role` and
   `groups`.
3. Open the console root URL, confirm `infra_overview` aggregates live counts, and press `⌘K` /
   `Ctrl+K` to jump across all nine plugin workspaces.
4. If a single upstream is unreachable, its plugin reports `health: "degraded"` without taking down
   other workspaces. Inspect `/api/v1/plugins/{plugin_id}` for the exact upstream error.

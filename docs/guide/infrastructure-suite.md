# Connect infrastructure

The official [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) suite bundles
six full-stack plugins so SRE teams and homelab operators can manage hypervisors, clusters, GitOps,
observability, and audit logs from one container.

## Included plugins

| Plugin ID | What it covers | Requires external target |
| --- | --- | --- |
| `infra_overview` | Cross-layer cockpit correlating Proxmox hosts, K8s nodes, GitOps sync health, alerts, and service catalog | Optional (reads whichever sibling plugins are enabled) |
| `proxmox` | Node capacity, RRD trends, storage pools, QEMU/LXC inventory, allowlisted power actions, and LXC web terminal | Proxmox VE API token |
| `kubernetes` | Nodes, deployments, pods, events, live SSE pod logs, container exec shell, and rolling restarts | Kubeconfig or in-cluster ServiceAccount |
| `gitops_argocd` | Argo CD application sync status, Git revisions, resource trees, and guarded refresh/sync | Argo CD API URL and token |
| `observability` | Prometheus queries, Loki log explorer, Alertmanager active alerts, and silence creation/expiry | Prometheus, Loki, and Alertmanager URLs |
| `ops_audit` | Local SQLite audit store shared with sibling plugins and searchable in the console | Writable local directory (e.g. `/data/audit.sqlite3`) |

Disable any plugin you do not run by listing its ID in `RELIAFORGE_DISABLED_PLUGINS`, for example
`["demo","runbook","gitops_argocd"]`.

## Build the all-in-one container

[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) ships a multi-stage
`deploy/Dockerfile` that compiles `reliaforge-frontend`, builds all six plugin UI bundles, installs
`reliaforge-backend` and `reliaforge-plugins`, and sets `RELIAFORGE_CONSOLE_DIR` automatically:

```bash
git clone https://github.com/ReliaForge/reliaforge-plugins.git
cd reliaforge-plugins
docker build -f deploy/Dockerfile -t reliaforge-suite:local .
```

## Configure environment variables

All plugin settings follow the `RELIAFORGE_<PLUGIN_ID>_<FIELD>` convention. A minimal production
configuration behind a trusted reverse proxy looks like this:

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

## Guardrails for write actions

- **Read-only by default**: Set `*_READ_ONLY=true` on `proxmox`, `kubernetes`, or `gitops_argocd` if
  you only want visibility.
- **Explicit allowlists**: Even with writes enabled, power controls require the target VMID in
  `RELIAFORGE_PROXMOX_ALLOWED_ACTION_VMIDS`, and pod/workload mutations require the namespace in
  `RELIAFORGE_KUBERNETES_ALLOWED_ACTION_NAMESPACES`.
- **Two-step confirmation and audit**: Destructive operations require a short-lived server-issued
  confirmation token and write an entry into `ops_audit` with the authenticated operator identity.

## Verify the deployment

1. Check `GET /api/v1/status` and confirm all enabled plugins report `state: "running"`.
2. Open the console root URL and verify the Overview cockpit shows live Proxmox, Kubernetes, GitOps,
   and Alertmanager counts.
3. If a single upstream is unreachable, its plugin reports `health: "degraded"` without taking down
   other workspaces. Inspect `/api/v1/plugins/{plugin_id}` for the exact upstream error.

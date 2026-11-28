# Connect infrastructure

[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) packages six official plugins for Proxmox VE, Kubernetes, Argo CD, Prometheus/Loki/Alertmanager, and local SQLite audit logging in one container.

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

To build from source instead, place `reliaforge-backend`, `reliaforge-frontend`, and `reliaforge-plugins` in one parent directory and run `docker build -f reliaforge-plugins/deploy/Dockerfile -t reliaforge:local .`.

## Configure environment variables

All plugin settings follow the `RELIAFORGE_<PLUGIN_ID>_<FIELD>` convention. A minimal production
configuration behind a trusted reverse proxy looks like this:

```bash
RELIAFORGE_ENVIRONMENT=production
RELIAFORGE_HOST=0.0.0.0
RELIAFORGE_PORT=8000
RELIAFORGE_AUTH_MODE=proxy
RELIAFORGE_PROXY_TRUSTED_NETWORKS='["198.51.100.0/24"]'
RELIAFORGE_PROXY_SHARED_SECRET="replace-with-32-char-random-secret-here"
RELIAFORGE_DISABLED_PLUGINS='["demo","runbook"]'

# SQLite ops audit
RELIAFORGE_OPS_AUDIT_DB_PATH=/data/ops-audit.sqlite3

# Proxmox VE (keep read_only=true or restrict allowed_action_vmids)
RELIAFORGE_PROXMOX_API_URL=https://pve.example.com:8006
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

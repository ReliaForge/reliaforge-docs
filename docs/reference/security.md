# Security model

ReliaForge separates public health checks from authenticated operator routes and enforces
3-tier proxy RBAC, origin validation, target allowlists, and confirmation tokens across HTTP
mutations, SSE streams, and WebSocket shells.

## What is readable without authentication

Liveness and readiness probes (`/api/v1/live`, `/api/v1/ready`), platform summary
(`/api/v1/status`), and plugin metadata endpoints (`/api/v1/plugins`, `/api/v1/plugins/{id}`) read
in-memory state only. They never trigger upstream actions or return live secrets, and
unauthenticated metadata reads always return `available_actions: []`. Configuration schema endpoints
list field names, types, and non-secret defaults while omitting secret values and secret defaults.

## What requires authentication

`GET /api/v1/me` (returning `{identity, source, role, groups}`), every plugin business route
(`/api/v1/plugins/{id}/*`), SSE log stream, WebSocket terminal upgrade, and lifecycle transition
(`POST /api/v1/plugins/{id}/{start|stop|restart}`) require authentication.

- **CSRF and WebSocket origin checks**: Browser mutations and WebSocket handshakes verify `Origin`
  and `Sec-Fetch-Site` headers against same-origin rules or `RELIAFORGE_TRUSTED_ORIGINS`.
- **Server-side authority**: `PluginView.available_actions` returns `[]` unless the authenticated
  caller has the `admin` role. The backend re-verifies identity, role, plugin state, allowlists,
  and single-use confirmation tokens on every mutation.

## 3-tier proxy RBAC

ReliaForge enforces three ordered roles: `viewer` < `operator` < `admin`.

- **Development mode (`RELIAFORGE_AUTH_MODE=development`)**: Loopback requests resolve to `admin`.
- **Proxy mode (`RELIAFORGE_AUTH_MODE=proxy`)**: When both `RELIAFORGE_RBAC_OPERATOR_GROUPS` and
  `RELIAFORGE_RBAC_ADMIN_GROUPS` are empty, authenticated proxy users resolve to `admin` for v0.1
  compatibility. Once either list is configured, ReliaForge reads groups from
  `RELIAFORGE_PROXY_GROUPS_HEADER` (default `X-ReliaForge-Groups`; accepts comma-separated strings
  or a JSON array): matching `RELIAFORGE_RBAC_ADMIN_GROUPS` yields `admin`, else matching
  `RELIAFORGE_RBAC_OPERATOR_GROUPS` yields `operator`, else unmatched users fall back to read-only
  `viewer`.

| Role | Allowed operations |
| --- | --- |
| `viewer` | Read-only console views, manifests, logs, SSE streams, and `minimum_role="viewer"` schema runbooks |
| `operator` | Allowlisted standard writes: Kubernetes `restart`/`scale`/`cordon`/`uncordon`, Argo CD `refresh`/`sync`/`rollback`, Proxmox `start`/`shutdown`/`reboot`/`create_snapshot`, Observability silences, Docker Compose `start`/`stop`/`restart`/`recreate_stack`, Edge Health `probe_now`, Storage & Backup `check_now`, and `minimum_role="operator"` runbooks |
| `admin` | Plugin lifecycle (`start`/`stop`/`restart`), WebSocket shells (Proxmox LXC terminal, Kubernetes Pod Exec, Docker Container Exec), Kubernetes node `drain`, Proxmox forced `stop` and snapshot `rollback_snapshot`/`delete_snapshot`, and `minimum_role="admin"` runbooks |

## Local development mode

`RELIAFORGE_AUTH_MODE=development` allows anonymous management requests **only** when the backend
runs in development or test mode and binds to loopback (`127.0.0.1` or `::1`). Never run development
mode on a shared host or non-loopback interface.

## Production proxy authentication

In production (`RELIAFORGE_AUTH_MODE=proxy`), the backend enforces four rules before accepting a
protected request:

1. Direct TCP peer IP matches a CIDR in `RELIAFORGE_PROXY_TRUSTED_NETWORKS`.
2. Proxy shared secret header matches `RELIAFORGE_PROXY_SHARED_SECRET` using constant-time comparison.
3. Operator identity header (`X-ReliaForge-Identity`) is present and non-empty, and the proxy
   strips client-supplied identity, secret, and group headers before injecting its own.
4. Interactive OpenAPI docs (`/api/v1/docs`) are disabled automatically.

Incomplete production configuration aborts startup immediately.

## Trust boundaries

- **Zero browser secrets**: Upstream tokens (Proxmox, Kubernetes, Argo CD, Docker, webhook URLs)
  stay in server environment variables or mounted files. The browser never receives them.
- **Trusted plugin code**: Plugins execute directly inside the Python process and browser console
  origin. ReliaForge does not sandbox untrusted code; review third-party plugins before installing
  them.
- **Hosted demo**: [demo.reliaforge.dev](https://demo.reliaforge.dev/) has no backend and sends no
  management requests.

Report suspected security issues privately following `SECURITY.md` in the affected repository.

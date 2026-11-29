# Roadmap

## Available today

- Single-process backend hosting REST APIs, SSE log streams, WebSocket terminals, and static console
  assets (`RELIAFORGE_CONSOLE_DIR`).
- Plugin discovery from directory paths and Python `entry_points`, with `enabled_plugins` and
  `disabled_plugins` filtering.
- Manifest validation, required and optional SemVer dependency resolution, start/stop/restart
  controls, and structured lifecycle audit hooks.
- Unified HTTP and WebSocket proxy authentication with Origin CSRF validation, `GET /api/v1/me`,
  and 3-tier proxy RBAC (`viewer` < `operator` < `admin`) via `RELIAFORGE_PROXY_GROUPS_HEADER`,
  `RELIAFORGE_RBAC_OPERATOR_GROUPS`, and `RELIAFORGE_RBAC_ADMIN_GROUPS`.
- Zero-frontend schema-driven Python runbooks (`ui_mode: "schema"`, `reliaforge-scaffold --ui-mode schema`,
  `RunbookRegistry`, `create_runbook_router`, and native `SchemaRunbookWorkspace`).
- Console `⌘K` / `Ctrl+K` command palette and runtime ESM React workspaces powered by
  `@reliaforge/plugin-sdk` (`^1.1.0`, including `CodeDiffViewer` and `TargetSwitcher`).
- Nine official plugins (`infra_overview`, `proxmox`, `kubernetes`, `docker_compose`,
  `gitops_argocd`, `observability`, `edge_health`, `storage_backup`, `ops_audit`) in
  [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins), covering multi-cluster
  Kubernetes target switching, Proxmox snapshots/disks/backups/agent info, Argo CD manifest diffs
  and guarded rollback, PromQL explorer, Loki 3.x logs and histograms, Tempo trace waterfalls,
  Cilium Hubble eBPF Service Flow Map (with Kubernetes + Tempo fallback), alert correlation,
  Compose stack management, TLS/DNS edge probes, Proxmox-federated storage/SMART/`vzdump` checks,
  and async audit webhooks.

## Planned next

- Optional built-in OIDC login adapter for environments without an external authenticating proxy.
- OpenTelemetry trace and metric export for backend and plugin lifecycle hooks.
- Multi-instance target switching for Proxmox VE and Argo CD plugins.

## Discuss or contribute

Open an issue in the owning repository:

- [Backend issues](https://github.com/ReliaForge/reliaforge-backend/issues)
- [Console and SDK issues](https://github.com/ReliaForge/reliaforge-frontend/issues)
- [Official plugins issues](https://github.com/ReliaForge/reliaforge-plugins/issues)
- [Documentation issues](https://github.com/ReliaForge/reliaforge-docs/issues)
- [Website issues](https://github.com/ReliaForge/reliaforge/issues)

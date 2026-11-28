# Roadmap

## Available today

- Single-process backend hosting REST APIs, SSE log streams, WebSocket terminals, and static console
  assets (`RELIAFORGE_CONSOLE_DIR`).
- Plugin discovery from directory paths and Python `entry_points`, with `enabled_plugins` and
  `disabled_plugins` filtering.
- Manifest validation, required and optional SemVer dependency resolution, start/stop/restart
  controls, and structured lifecycle audit hooks.
- Unified HTTP and WebSocket proxy authentication with Origin CSRF validation.
- Runtime ESM React workspaces powered by `@reliaforge/plugin-sdk` (`^1.1.0`).
- Six official infrastructure plugins (`infra_overview`, `proxmox`, `kubernetes`, `gitops_argocd`,
  `observability`, `ops_audit`) in [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins).

## Planned next

- Fine-grained per-action RBAC roles beyond operator identity headers.
- Multi-cluster and multi-site target switching inside infrastructure plugins.
- Optional built-in OIDC login adapter for environments without an external authenticating proxy.
- OpenTelemetry trace and metric export for backend and plugin lifecycle hooks.

## Discuss or contribute

Open an issue in the owning repository:

- [Backend issues](https://github.com/ReliaForge/reliaforge-backend/issues)
- [Console and SDK issues](https://github.com/ReliaForge/reliaforge-frontend/issues)
- [Official plugins issues](https://github.com/ReliaForge/reliaforge-plugins/issues)
- [Documentation issues](https://github.com/ReliaForge/reliaforge-docs/issues)
- [Website issues](https://github.com/ReliaForge/reliaforge/issues)

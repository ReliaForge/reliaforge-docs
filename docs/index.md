# ReliaForge docs

Self-hosted console backed by a single FastAPI process. Includes nine official plugins (Proxmox VE, Kubernetes, Docker Compose, Argo CD, Observability for Prometheus/Loki/Tempo/Hubble/Alertmanager, Edge Health, Storage & Backup, Infra Overview, and SQLite Ops Audit), zero-frontend schema-driven Python runbooks, and custom ESM workspaces.

- Website: [reliaforge.dev](https://reliaforge.dev/)
- Browser demo: [demo.reliaforge.dev](https://demo.reliaforge.dev/)

## Guides

| Task | Doc |
| --- | --- |
| Start the backend locally and scaffold a schema runbook or API plugin | [Quick start](./guide/getting-started.md) |
| Connect the nine-plugin infrastructure, edge, storage, and audit suite | [Connect infrastructure](./guide/infrastructure-suite.md) |
| Build a zero-frontend Python runbook or custom React workspace | [Build a plugin](./guide/plugin-development.md) |
| Put ReliaForge behind Envoy, Nginx, Caddy, or Cloudflare Access | [Production deploy](./guide/deploying-console.md) |
| 3-tier proxy RBAC, group headers, WebSocket origin checks, and trust model | [Security](./reference/security.md) |
| Map of the five repositories | [Repositories](./reference/repositories.md) |
| Runtime loading, isolation, command palette, and UI mounting | [Architecture](./guide/architecture.md) |

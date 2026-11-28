# ReliaForge docs

Self-hosted console backed by a single FastAPI process. Includes plugins for Proxmox VE, Kubernetes, Argo CD, Prometheus/Loki/Alertmanager, and SQLite audit logging, and mounts custom Python ops scripts on the same server.

- Website: [reliaforge.dev](https://reliaforge.dev/)
- Browser demo: [demo.reliaforge.dev](https://demo.reliaforge.dev/)

## Guides

| Task | Doc |
| --- | --- |
| Start the backend locally and scaffold a plugin | [Quick start](./guide/getting-started.md) |
| Connect Proxmox, Kubernetes, Argo CD, and Prometheus/Loki | [Infrastructure suite](./guide/infrastructure-suite.md) |
| Wrap a Python script as an API + console plugin | [Build a plugin](./guide/plugin-development.md) |
| Put ReliaForge behind Envoy, Nginx, Caddy, or Cloudflare Access | [Production deploy](./guide/deploying-console.md) |
| Proxy auth headers, WebSocket origin checks, and trust model | [Security](./reference/security.md) |
| Map of the five repositories | [Repositories](./reference/repositories.md) |
| Runtime loading, isolation, and UI mounting | [Architecture](./guide/architecture.md) |

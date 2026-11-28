# ReliaForge documentation

ReliaForge is a self-hosted operations console backed by a single Python process. It ships with
ready-made plugins for Proxmox VE, Kubernetes, Argo CD, Prometheus/Loki/Alertmanager, and audit
logging, and lets you plug in your own Python tools without rebuilding authentication, navigation,
or tables from scratch.

Looking for the visual overview or interactive preview? Visit [reliaforge.dev](https://reliaforge.dev/)
or explore the [read-only demo](https://demo.reliaforge.dev/).

## Pick your starting point

| What you want to do | Start here |
| --- | --- |
| Run the backend locally and scaffold a first plugin in 5 minutes | [Quick start](./guide/getting-started.md) |
| Connect Proxmox, Kubernetes, Argo CD, and Prometheus/Loki in one container | [Connect infrastructure](./guide/infrastructure-suite.md) |
| Turn an existing Python script into an authenticated API and console view | [Build a plugin](./guide/plugin-development.md) |
| Deploy behind Envoy, Nginx, Caddy, or Cloudflare Access safely | [Deploy in production](./guide/deploying-console.md) |
| Review auth boundaries, WebSocket origin checks, and trust assumptions | [Security model](./reference/security.md) |

## How the project is structured

ReliaForge splits into five small repositories so backend, console, plugins, and docs can ship
independently. See [Repositories](./reference/repositories.md) for the complete map and
[Architecture](./guide/architecture.md) for how requests flow at runtime.

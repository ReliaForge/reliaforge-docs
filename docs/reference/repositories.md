# Repositories

ReliaForge lives under the [`ReliaForge`](https://github.com/ReliaForge) GitHub organization across
five repositories.

| Repository | Responsibility |
| --- | --- |
| [`reliaforge`](https://github.com/ReliaForge/reliaforge) | Product website published at [reliaforge.dev](https://reliaforge.dev/) |
| [`reliaforge-docs`](https://github.com/ReliaForge/reliaforge-docs) | Bilingual SRE documentation published at [docs.reliaforge.dev](https://docs.reliaforge.dev/) |
| [`reliaforge-backend`](https://github.com/ReliaForge/reliaforge-backend) | Python runtime, management API, 3-tier HTTP/WebSocket proxy RBAC, schema runbook engine (`reliaforge.runbooks`), example plugins, and `reliaforge-scaffold` |
| [`reliaforge-frontend`](https://github.com/ReliaForge/reliaforge-frontend) | React console shell, native `SchemaRunbookWorkspace`, `⌘K` command palette, runtime ESM loader, `@reliaforge/plugin-sdk`, and [demo.reliaforge.dev](https://demo.reliaforge.dev/) |
| [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) | Nine official plugins (`infra_overview`, `proxmox`, `kubernetes`, `docker_compose`, `gitops_argocd`, `observability`, `edge_health`, `storage_backup`, `ops_audit`), single-file runbook examples, and all-in-one `Dockerfile` |

Each repository tracks its own version tags and GitHub Releases. Detailed implementation contracts
live alongside the source code in the owning repository.

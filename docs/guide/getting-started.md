# Quick start

This guide runs a local ReliaForge instance on your machine, calls the two built-in example
plugins, and scaffolds both an API plugin and a zero-frontend schema runbook plugin. If you only
want to browse the interface first, open the [hosted demo](https://demo.reliaforge.dev/).

## Prerequisites

- Python 3.11+
- Git
- Node.js 20+ and npm 10+ (only needed if you run the React console from source or build custom
  `esm` UI bundles; not required for `schema` Python runbooks)

## 1. Start the backend

Clone `reliaforge-backend`, create a virtual environment, and start the development server:

```bash
git clone https://github.com/ReliaForge/reliaforge-backend.git
cd reliaforge-backend
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
cp .env.example .env
reliaforge
```

On Windows PowerShell, activate the environment with `.venv\Scripts\Activate.ps1`.

By default the development server binds to `127.0.0.1:8000` with `admin` privileges in local
development mode.

## 2. Verify loaded plugins

Keep the backend running and query its status and bundled examples from a second terminal:

```bash
curl http://127.0.0.1:8000/api/v1/status
curl http://127.0.0.1:8000/api/v1/plugins
curl http://127.0.0.1:8000/api/v1/plugins/demo/greeting
curl http://127.0.0.1:8000/api/v1/plugins/runbook/preview
```

All four commands return HTTP `200`. `demo` returns a greeting string, and `runbook` reads that
string through `demo`'s shared Python service while also exposing schema-driven actions at
`/api/v1/plugins/runbook/spec`.

## 3. Generate and load your first plugin

Stop the backend with `Ctrl+C`, scaffold `sample_tool` (API-only, `ui_mode: "none"`) or
`my_runbook` (`ui_mode: "schema"` with native console UI), and point `RELIAFORGE_PLUGIN_PATHS` at
the parent directory:

```bash
reliaforge-scaffold sample_tool --destination ./local-plugins
reliaforge-scaffold my_runbook --ui-mode schema --destination ./local-plugins
RELIAFORGE_PLUGIN_PATHS=./local-plugins reliaforge
```

On Windows PowerShell:

```powershell
$env:RELIAFORGE_PLUGIN_PATHS = "./local-plugins"
reliaforge
```

Call the generated endpoints from your second terminal:

```bash
curl --fail http://127.0.0.1:8000/api/v1/plugins/sample_tool/message
curl --fail http://127.0.0.1:8000/api/v1/plugins/my_runbook/spec
```

Expected response from `sample_tool`:

```json
{"message": "Generated plugin is running", "plugin_id": "sample_tool"}
```

If `curl` returns `404`, verify that `RELIAFORGE_PLUGIN_PATHS` points to `./local-plugins` (the
parent folder), not a plugin subdirectory such as `./local-plugins/sample_tool`.

## 4. Run the web console locally

In a separate terminal beside `reliaforge-backend`:

```bash
git clone https://github.com/ReliaForge/reliaforge-frontend.git
cd reliaforge-frontend
cp .env.example .env
npm ci
npm run dev
```

Open `http://127.0.0.1:5530`. The console automatically picks up your browser language (`en` or `zh`)
and system light/dark theme. Press `⌘K` (macOS) or `Ctrl+K` (Linux/Windows) to open the command
palette and jump directly to `my_runbook` or any page.

## Next steps

- Want to connect Proxmox, Kubernetes, Docker Compose, Argo CD, observability, edge probes, and
  storage/backup checks right away? Follow [Connect infrastructure](./infrastructure-suite.md).
- Want to build schema-driven Python runbooks or add custom endpoints and React views? Follow
  [Build a plugin](./plugin-development.md).
- Ready to put ReliaForge behind an authenticating proxy with 3-tier RBAC? Read
  [Deploy in production](./deploying-console.md) and [Security model](../reference/security.md).

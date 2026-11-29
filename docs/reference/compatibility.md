# Compatibility and environment variables

Reference for manifest versions, SDK compatibility, and core platform environment variables.

## Plugin manifest version

Set `"api_version": "v1"` in `manifest.json`. Other values are rejected before Python import.

## Dependency declarations

Each entry in `dependencies` defines:

- `id`: target plugin ID;
- `version`: SemVer range (for example, `"^1.0.0"`);
- `optional`: boolean (default `false`). When `true`, the plugin starts even if the provider is
  disabled and looks up services via `context.try_get_service(...)`.

## Console and `@reliaforge/plugin-sdk`

The console consumes `/api/v1` and supports three `frontend.ui_mode` values: `"none"`, `"schema"`,
and `"esm"`. Build `"esm"` plugin workspaces against `@reliaforge/plugin-sdk` `^1.1.0` so shared
React globals, theme tokens, and components (`DataTable`, `Sheet`, `LogViewer`, `TerminalPane`,
`StatGrid`, `ConfirmActionDialog`, `CodeDiffViewer`, `TargetSwitcher`) align with the host
console.

## Core platform environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `RELIAFORGE_ENVIRONMENT` | `development` | `development`, `test`, or `production` |
| `RELIAFORGE_HOST` / `RELIAFORGE_PORT` | `127.0.0.1` / `8000` | Bind address and port |
| `RELIAFORGE_AUTH_MODE` | `development` | `development` (loopback only) or `proxy` |
| `RELIAFORGE_PROXY_IDENTITY_HEADER` | `X-ReliaForge-Identity` | Authenticated identity header injected by the reverse proxy |
| `RELIAFORGE_PROXY_SECRET_HEADER` | `X-ReliaForge-Proxy-Secret` | Shared secret header validated on proxy requests |
| `RELIAFORGE_PROXY_GROUPS_HEADER` | `X-ReliaForge-Groups` | Group membership header (comma-separated or JSON array) |
| `RELIAFORGE_PROXY_TRUSTED_NETWORKS` | `[]` | JSON list of reverse proxy CIDRs required in `proxy` mode |
| `RELIAFORGE_PROXY_SHARED_SECRET` | unset | Shared proxy secret (`>= 32` printable ASCII chars) required in `proxy` mode |
| `RELIAFORGE_RBAC_OPERATOR_GROUPS` | empty | Groups granted `operator` role (comma-separated or JSON array) |
| `RELIAFORGE_RBAC_ADMIN_GROUPS` | empty | Groups granted `admin` role (comma-separated or JSON array) |
| `RELIAFORGE_TRUSTED_ORIGINS` | `[]` | Additional allowed browser origins for cross-origin CSRF/WebSocket checks |
| `RELIAFORGE_CONSOLE_DIR` | unset | Serve built React console `dist/` from the backend process |
| `RELIAFORGE_PLUGIN_PATHS` | unset | Comma-separated parent directories of local plugins |
| `RELIAFORGE_PLUGIN_ENTRY_POINTS` | `true` | Discover installed `reliaforge.plugins` Python entry points |
| `RELIAFORGE_ENABLED_PLUGINS` | unset | Optional JSON allowlist of plugin IDs to load |
| `RELIAFORGE_DISABLED_PLUGINS` | unset | Optional JSON denylist of plugin IDs to skip |

Plugin-specific variables use `RELIAFORGE_<PLUGIN_ID>_<FIELD>` with `__` for nested fields.
Restarting a plugin reloads its environment settings; changing Python code, JS bundles, or
`manifest.json` requires restarting the backend process.

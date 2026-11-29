# How plugins work

Every feature in ReliaForge is a plugin. This page explains the rules that govern how plugins
load, talk to each other, expose UIs, enforce roles, and read configuration.

## Anatomy of a plugin

A plugin is either a local directory or an installed Python package containing a `manifest.json`
file. The manifest tells ReliaForge:

- its unique `id`, SemVer `version`, and `api_version` (`"v1"`);
- the Python class to load (`entrypoint`, e.g. `"plugin:Plugin"`);
- which Python services it exports (`capabilities`) and which peer plugins it depends on
  (`dependencies`);
- which console UI mode it uses (`frontend.ui_mode`: `"none"`, `"schema"`, or `"esm"`).

## Run state vs upstream health

The backend starts plugins in dependency order and stops them cleanly on shutdown. The console shows
two distinct statuses so you can tell a broken plugin apart from a downed upstream target:

| Field | Meaning |
| --- | --- |
| Run state | `running`, `stopped`, or `error` (tracks the plugin inside the Python process) |
| Health | `healthy` or `degraded` (reports whether the upstream target such as Proxmox or Argo CD is reachable) |

## API routes and optional console views

Every running plugin mounts its FastAPI router under `/api/v1/plugins/{plugin_id}`.

- **API-only plugins (`ui_mode: "none"`)** work immediately via `curl`, CI scripts, or bots, and
  appear in the console's Plugins page for status and `admin`-level start/stop control.
- **Schema-driven runbooks (`ui_mode: "schema"`)** mount `/spec`, `/actions/{action_id}/preview`,
  `/actions/{action_id}/execute`, `/runs/{run_id}`, and SSE `/runs/{run_id}/stream` via
  `create_runbook_router`. The host console renders forms, confirmations, and live logs natively
  without a frontend build step.
- **Custom ESM workspaces (`ui_mode: "esm"`)** serve compiled JS/CSS from
  `/api/v1/plugins/{plugin_id}/ui/*`, and the console mounts their sidebar routes and overview
  widgets automatically.

## Sharing Python services across plugins

Plugins running in the same backend process share typed Python objects directly without extra
HTTP hops. For example, `ops_audit` registers `ops_audit.recorder`, `ops_audit.writer`, and
`ops_audit.reader`; sibling infrastructure plugins and schema runbooks declare `ops_audit` as an
`"optional": true` dependency and call `context.try_get_service(...)` so they still start cleanly
if auditing is disabled.

## Configuration and secrets

Plugin configuration comes strictly from environment variables prefixed with
`RELIAFORGE_<PLUGIN_ID>_` (validated by each plugin's `PluginSettings` Pydantic model).

- Control which plugins load with `RELIAFORGE_PLUGIN_PATHS`, `RELIAFORGE_PLUGIN_ENTRY_POINTS`,
  `RELIAFORGE_ENABLED_PLUGINS`, and `RELIAFORGE_DISABLED_PLUGINS`.
- Enforce 3-tier RBAC (`viewer` < `operator` < `admin`) in proxy mode with
  `RELIAFORGE_PROXY_GROUPS_HEADER`, `RELIAFORGE_RBAC_OPERATOR_GROUPS`, and
  `RELIAFORGE_RBAC_ADMIN_GROUPS`.
- The console displays field names, types, and non-secret defaults only. Live values and secrets
  never leave the backend. See the backend's
  [plugin settings guide](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/plugin-development.md)
  for code examples.

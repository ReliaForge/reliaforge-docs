# Build a plugin

Wrap a Python ops task in a ReliaForge plugin to gain authentication, RBAC role checks, audit
logging, and an optional console interface. Choose the UI mode that matches your tool:

- **`ui_mode: "schema"`**: Define Pydantic v2 parameter models and async Python handlers; the
  console renders forms, confirmation dialogs, and live SSE logs natively with zero Node.js build.
- **`ui_mode: "none"`**: Expose custom FastAPI endpoints for `curl`, CI pipelines, or bots.
- **`ui_mode: "esm"`**: Bundle a custom React workspace with `@reliaforge/plugin-sdk`.

## Option A: Schema-driven Python runbook

Generate a zero-frontend runbook plugin with `--ui-mode schema` and start the backend:

```bash
reliaforge-scaffold my_runbook --ui-mode schema --destination ./local-plugins
RELIAFORGE_PLUGIN_PATHS=./local-plugins reliaforge
```

Register typed actions with `RunbookRegistry` and mount them via `create_runbook_router`:

```python
import socket
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from reliaforge.plugins.contract import BasePlugin, HealthStatus, PluginHealth, PluginManifest
from reliaforge.runbooks import (
    RunbookContext,
    RunbookPreviewDetails,
    RunbookRegistry,
    create_runbook_router,
)


class DnsLookupCompareParams(BaseModel):
    model_config = ConfigDict(extra="forbid")

    hostname: str = Field(min_length=1, max_length=253, description="DNS hostname to resolve.")
    expected_ips: list[str] = Field(default_factory=list, description="Expected IP addresses.")
    record_type: Literal["A", "AAAA"] = Field(default="A", description="Address record type.")


def preview_lookup(params: DnsLookupCompareParams) -> RunbookPreviewDetails:
    return RunbookPreviewDetails(
        target=params.hostname,
        summary=f"Resolve {params.record_type} records for {params.hostname} via system resolver",
    )


def create_registry() -> RunbookRegistry:
    registry = RunbookRegistry(title="DNS Diagnostics", title_zh="DNS 诊断与核验")

    @registry.action(
        "dns.lookup_compare",
        "Compare DNS Resolution",
        title_zh="DNS 解析对比",
        description="Resolve A or AAAA records and compare against expected IPs.",
        description_zh="通过系统解析器查询 A 或 AAAA 记录并与预期 IP 列表进行比对。",
        risk="safe",
        minimum_role="viewer",
        confirm=False,
        preview_builder=preview_lookup,
    )
    async def lookup_compare(params: DnsLookupCompareParams, ctx: RunbookContext) -> dict[str, object]:
        family = socket.AF_INET if params.record_type == "A" else socket.AF_INET6
        resolved = sorted({str(entry[4][0]) for entry in socket.getaddrinfo(params.hostname, None, family)})
        matched = set(resolved) == set(params.expected_ips) if params.expected_ips else bool(resolved)
        ctx.log(f"{params.hostname} ({params.record_type}) -> {resolved}", level="INFO")
        return {"hostname": params.hostname, "resolved_ips": resolved, "matched": matched}

    return registry


class Plugin(BasePlugin):
    def __init__(self, manifest: PluginManifest) -> None:
        super().__init__(manifest)
        self.registry = create_registry()
        self.router = create_runbook_router(self, self.registry)

    def _on_health_check(self) -> PluginHealth:
        return PluginHealth(status=HealthStatus.HEALTHY)
```

`create_runbook_router(plugin, registry)` mounts five authenticated routes under
`/api/v1/plugins/{plugin_id}`:

| Endpoint | Purpose |
| --- | --- |
| `GET /spec` | Return localized action specs, Pydantic JSON Schemas, and recent runs |
| `POST /actions/{action_id}/preview` | Validate `{"params": {...}}`, enforce `minimum_role`, and issue a single-use token |
| `POST /actions/{action_id}/execute` | Consume `{"token": "..."}`, run the handler, record optional `ops_audit`, and return logs |
| `GET /runs/{run_id}` | Fetch run status, `ctx.log(...)` lines, and structured JSON result |
| `GET /runs/{run_id}/stream` | Stream live or replayed SSE frames (`event: log`, `event: done`) |

The console renders `ui_mode: "schema"` natively through `SchemaRunbookWorkspace`. Read the bundled
[runbook](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/runbook)
plugin and the three single-file examples in
[`reliaforge-plugins/examples/runbooks/`](https://github.com/ReliaForge/reliaforge-plugins/tree/main/examples/runbooks)
(`dns_cache_ops`, `endpoint_triage`, `backup_verify`).

## Option B: Custom FastAPI plugin and ESM UI

For custom REST endpoints or bespoke React views, scaffold with the default `none` UI mode from
[Quick start](./getting-started.md). The backend's
[step-by-step tutorial](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/plugin-development.md)
walks through a runnable service-ownership lookup API (`sample_tool`) with complete files.

After wiring the example router, calling:

```bash
curl "http://127.0.0.1:8000/api/v1/plugins/sample_tool/owner?service_name=payments"
```

returns:

```json
{"service": "payments", "team": "payments-ops"}
```

Edit only what your custom tool needs:

| Goal | File or setting | Action |
| --- | --- | --- |
| Add your logic | `ownership.py` | Put your lookup or automation function here |
| Expose an endpoint | `router.py` | Parse inputs with FastAPI, call the function, return JSON |
| Configure via env vars | `settings.py` | Subclass `PluginSettings` to read `RELIAFORGE_SAMPLE_TOOL_*` |
| Load in dev | `RELIAFORGE_PLUGIN_PATHS` | Point to `./local-plugins` and restart `reliaforge` |
| Add a custom React UI (optional) | `manifest.json` (`frontend`) | Set `ui_mode: "esm"` and bundle with `@reliaforge/plugin-sdk` (`CodeDiffViewer`, `TargetSwitcher`, `DataTable`, `Sheet`, `LogViewer`, `TerminalPane`) |

`plugin.py` generated by the scaffold hooks up initialization, startup, shutdown, and health
checks. See the
[complete backend plugin guide](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/plugin-development.md)
when your tool opens async HTTP pools, WebSockets, or background tasks.

## Verify the failure cases

Run three checks before shipping:

1. Valid input returns HTTP `200`.
2. Missing or unknown input returns HTTP `404` or `422` (never a raw `500` traceback), and
   lower-privileged roles (`viewer` on `operator`/`admin` actions) receive HTTP `403`.
3. Stop the plugin in the console (requires `admin`) and repeat the request; it must return HTTP
   `503`. Start it again and confirm `200` returns without restarting the backend process.

In local development, browse generated OpenAPI routes at `http://127.0.0.1:8000/api/v1/docs`.

## Package and share

- **Installable Python package**: Add an entry under `[project.entry-points."reliaforge.plugins"]`
  in `pyproject.toml` and `pip install` it into the backend environment. Browse
  [`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) for nine production
  examples combining Python routers with `@reliaforge/plugin-sdk` views.
- **Mounted folder**: Copy the plugin directory to the server, install its Python requirements, and
  add the parent directory to `RELIAFORGE_PLUGIN_PATHS`.

For minimal service sharing between two plugins, read the bundled
[demo](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/demo) and
[runbook](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/runbook)
plugins.

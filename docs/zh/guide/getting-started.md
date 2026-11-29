# 快速开始

本页带你在本机启动 ReliaForge 后端、调用内置示例插件，并分别用脚手架生成 API 插件与零前端 Schema 运维手册插件。如果只想先查看界面效果，可直接打开[只读在线演示](https://demo.reliaforge.dev/?lang=zh)。

## 环境准备

- Python 3.11+
- Git
- Node.js 20+ 与 npm 10+（仅在从源码运行前端控制台或编译自定义 `esm` 插件界面时需要；编写 `schema` 运维手册无需安装）

## 1. 启动后端

克隆 `reliaforge-backend`，创建虚拟环境并启动开发服务器：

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

在 Windows PowerShell 中使用 `.venv\Scripts\Activate.ps1` 激活虚拟环境。

开发服务器默认监听 `127.0.0.1:8000`，本地开发模式下默认授予 `admin` 角色权限。

## 2. 验证已加载插件

保持后端运行，另开终端查询平台状态与内置示例接口：

```bash
curl http://127.0.0.1:8000/api/v1/status
curl http://127.0.0.1:8000/api/v1/plugins
curl http://127.0.0.1:8000/api/v1/plugins/demo/greeting
curl http://127.0.0.1:8000/api/v1/plugins/runbook/preview
```

四条请求均应返回 HTTP `200`。其中 `demo` 返回一段问候文本，`runbook` 通过进程内 Python 服务调用 `demo` 生成预览，同时也在 `/api/v1/plugins/runbook/spec` 暴露 Schema 运维操作定义。

## 3. 用脚手架生成并加载第一个插件

按 `Ctrl+C` 停止后端，使用脚手架生成 `sample_tool`（纯 API，`ui_mode: "none"`）或 `my_runbook`（`ui_mode: "schema"`，控制台原生渲染界面），并将 `RELIAFORGE_PLUGIN_PATHS` 指向插件父目录：

```bash
reliaforge-scaffold sample_tool --destination ./local-plugins
reliaforge-scaffold my_runbook --ui-mode schema --destination ./local-plugins
RELIAFORGE_PLUGIN_PATHS=./local-plugins reliaforge
```

在 Windows PowerShell 中：

```powershell
$env:RELIAFORGE_PLUGIN_PATHS = "./local-plugins"
reliaforge
```

在第二个终端调用新插件的接口：

```bash
curl --fail http://127.0.0.1:8000/api/v1/plugins/sample_tool/message
curl --fail http://127.0.0.1:8000/api/v1/plugins/my_runbook/spec
```

`sample_tool` 的预期返回：

```json
{"message": "Generated plugin is running", "plugin_id": "sample_tool"}
```

如果返回 `404`，请检查 `RELIAFORGE_PLUGIN_PATHS` 指向的是父目录 `./local-plugins`，而不是 `./local-plugins/sample_tool` 等插件子目录。

## 4. 启动本地控制台

在 `reliaforge-backend` 同级目录另开终端执行：

```bash
git clone https://github.com/ReliaForge/reliaforge-frontend.git
cd reliaforge-frontend
cp .env.example .env
npm ci
npm run dev
```

访问 `http://127.0.0.1:5530`。控制台会自动跟随浏览器语言（中/英）以及系统浅色/深色外观。按 `⌘K`（macOS）或 `Ctrl+K`（Linux/Windows）可打开命令面板，快速跳转至 `my_runbook` 或任意控制台页面。

## 下一步

- 想立即接入 Proxmox、Kubernetes、Docker Compose、Argo CD、可观测性、边缘探测与存储备份巡检？继续阅读[接入基础设施套件](./infrastructure-suite.md)。
- 想编写 Schema 运维手册，或扩展自定义接口与 React 界面？继续阅读[编写自定义插件](./plugin-development.md)。
- 准备在启用三层 RBAC 的反向代理后上线生产环境？阅读[生产部署](./deploying-console.md)与[安全模型](../reference/security.md)。

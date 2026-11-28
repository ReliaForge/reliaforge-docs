# 编写自定义插件

把团队里已经在跑的 Python 运维函数放进 ReliaForge，自动获得统一鉴权、启停控制和配置校验；需要界面时再顺手挂上一个控制台页面。后端仓库的[分步教程](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/zh/plugin-development.md)以“查询服务归属团队”为例，给出了可直接运行的完整代码。

## 最终效果

接好路由后，执行：

```bash
curl "http://127.0.0.1:8000/api/v1/plugins/sample_tool/owner?service_name=payments"
```

返回：

```json
{"service": "payments", "team": "payments-ops"}
```

## 需要改哪些文件

先按[快速开始](./getting-started.md)生成 `sample_tool`，随后按需修改以下文件：

| 目标 | 文件或环境变量 | 具体动作 |
| --- | --- | --- |
| 放入业务逻辑 | `ownership.py` | 编写查询或运维操作函数 |
| 暴露接口 | `router.py` | 用 FastAPI 校验参数、调用业务函数并返回 JSON |
| 读取配置 | `settings.py` | 继承 `PluginSettings`，自动读取 `RELIAFORGE_SAMPLE_TOOL_*` |
| 本地加载 | `RELIAFORGE_PLUGIN_PATHS` | 指向 `./local-plugins` 并重启 `reliaforge` |
| 挂载界面（可选） | `manifest.json`（`frontend`） | 基于 `@reliaforge/plugin-sdk` 构建 ESM 工作区 |

脚手架生成的 `plugin.py` 已经接好初始化、启动、停止和健康检查钩子。如果插件需要管理异步 HTTP 连接池、WebSocket 或后台协程，请查阅[后端完整插件指南](https://github.com/ReliaForge/reliaforge-backend/blob/main/docs/zh/plugin-development.md)。

## 上线前先验证三条路径

1. 正常参数返回 HTTP `200`。
2. 未知目标或非法参数返回 HTTP `404` 或 `422`（不向客户端吐原始 `500` 堆栈）。
3. 在控制台停止 `sample_tool` 后重放请求，应返回 HTTP `503`；重新启动后无需重启后端进程即可恢复 `200`。

本地开发模式下，可打开 `http://127.0.0.1:8000/api/v1/docs` 查看和调试生成的接口。

## 打包与分发

- **打成 Python 包安装**：在 `pyproject.toml` 中声明 `[project.entry-points."reliaforge.plugins"]`，`pip install` 进后端环境即可自动发现。[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 内有六款结合 Python 后端与 `@reliaforge/plugin-sdk` 界面的真实参考实现。
- **直接挂目录**：将插件文件夹拷贝到服务器，装好 Python 依赖，再把父目录加入 `RELIAFORGE_PLUGIN_PATHS`。

如果想看两个插件之间最简化的进程内共享调用，可直接翻看内置的 [demo](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/demo) 与 [runbook](https://github.com/ReliaForge/reliaforge-backend/tree/main/reliaforge/plugins/runbook) 插件。

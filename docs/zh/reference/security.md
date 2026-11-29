# 安全模型

ReliaForge 将公开健康检查与受认证的操作路由严格分离，并在 HTTP 写操作、SSE 日志流与 WebSocket 终端上统一执行三层代理 RBAC、来源校验、白名单限制与单次确认令牌校验。

## 哪些接口允许匿名读取

存活探针（`/api/v1/live`）、就绪探针（`/api/v1/ready`）、平台概览（`/api/v1/status`）与插件元数据接口（`/api/v1/plugins`、`/api/v1/plugins/{id}`）仅读取内存状态，不会触发外部动作，也不返回运行期密钥，匿名查询元数据始终返回 `available_actions: []`。配置结构接口仅列出字段名、类型和非敏感默认值，自动过滤密钥值与敏感默认值。

## 哪些操作强制要求认证

`GET /api/v1/me`（返回 `{identity, source, role, groups}`）、所有插件业务路由（`/api/v1/plugins/{id}/*`）、SSE 实时日志流、WebSocket 终端升级以及启停控制（`POST /api/v1/plugins/{id}/{start|stop|restart}`）均强制要求身份认证。

- **跨站与 WebSocket 来源校验**：浏览器发起的写请求与 WebSocket 握手会按同源规则或 `RELIAFORGE_TRUSTED_ORIGINS` 校验 `Origin` 与 `Sec-Fetch-Site` 请求头。
- **一切以服务端校验为准**：`PluginView.available_actions` 仅在认证角色为 `admin` 时返回操作列表，其余情况返回 `[]`。每次写操作都会在服务端重新核对身份、角色、插件状态、资源白名单和单次确认令牌。

## 三层代理 RBAC

ReliaForge 按严格顺序划分三个角色：`viewer` < `operator` < `admin`。

- **开发模式（`RELIAFORGE_AUTH_MODE=development`）**：本机回环请求统一解析为 `admin`。
- **代理模式（`RELIAFORGE_AUTH_MODE=proxy`）**：当 `RELIAFORGE_RBAC_OPERATOR_GROUPS` 与 `RELIAFORGE_RBAC_ADMIN_GROUPS` 均为空时，为兼容 v0.1 默认授予 `admin`。配置任意一项后，后端会从 `RELIAFORGE_PROXY_GROUPS_HEADER`（默认 `X-ReliaForge-Groups`，支持逗号分隔或 JSON 数组）解析用户组：命中 `RELIAFORGE_RBAC_ADMIN_GROUPS` 为 `admin`，否则命中 `RELIAFORGE_RBAC_OPERATOR_GROUPS` 为 `operator`，均未命中则为只读 `viewer`。

| 角色 | 允许的操作范围 |
| --- | --- |
| `viewer` | 只读控制台视图、资源清单、日志、SSE 流，以及 `minimum_role="viewer"` 的 Schema 运维手册 |
| `operator` | 白名单内的常规写操作：Kubernetes 重启/扩缩容/`cordon`/`uncordon`、Argo CD 刷新/同步/回滚、Proxmox `start`/`shutdown`/`reboot`/`create_snapshot`、可观测性告警静默、Docker Compose `start`/`stop`/`restart`/`recreate_stack`、边缘探测 `probe_now`、存储备份 `check_now`，以及 `minimum_role="operator"` 的运维手册 |
| `admin` | 插件启停生命周期（`start`/`stop`/`restart`）、交互式 WebSocket 终端（Proxmox LXC 终端、Kubernetes Pod Exec、Docker 容器 Exec）、Kubernetes 节点 `drain`、Proxmox 强制 `stop` 与快照 `rollback_snapshot`/`delete_snapshot`，以及 `minimum_role="admin"` 的运维手册 |

## 本地开发模式

`RELIAFORGE_AUTH_MODE=development` 仅在开发或测试环境且监听回环地址（`127.0.0.1` 或 `::1`）时允许免认证管理。切勿在共享主机或对外网卡上开启开发模式。

## 生产代理认证

生产模式（`RELIAFORGE_AUTH_MODE=proxy`）对每个受保护请求强制执行四项检查：

1. 直接 TCP 对端地址命中 `RELIAFORGE_PROXY_TRUSTED_NETWORKS` 网段。
2. 代理共享密钥请求头与 `RELIAFORGE_PROXY_SHARED_SECRET` 常量时间比对一致。
3. 操作者身份请求头（`X-ReliaForge-Identity`）存在且非空，且代理层已清除客户端伪造的身份、密钥与用户组请求头后再注入真实值。
4. 自动关闭交互式 OpenAPI 文档（`/api/v1/docs`）。

以上必填配置缺一不可，缺失时后端会在启动时直接报错退出。

## 信任边界

- **浏览器零密钥**：Proxmox、Kubernetes、Argo CD、Docker 与 Webhook 等上游凭据仅保存在服务端环境变量或挂载文件中，绝不暴露给浏览器。
- **插件属于受信任代码**：插件直接运行在后端 Python 进程和控制台同源上下文中，ReliaForge 不提供不可信代码沙箱；安装第三方插件前请先做代码审阅。
- **在线演示**：[demo.reliaforge.dev](https://demo.reliaforge.dev/?lang=zh) 无后端服务，也不会发起真实管理请求。

如发现疑似安全漏洞，请按对应仓库内的 `SECURITY.md` 私下报告。

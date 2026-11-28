# 安全模型

ReliaForge 将只读健康探活与运维操作严格分离，在 HTTP 变更、SSE 日志流与 WebSocket 终端握手上统一执行服务端鉴权与来源校验。

## 哪些接口允许匿名读取

存活探针（`/healthz`）、就绪探针（`/readyz`）、平台概览（`/api/v1/status`）与插件元数据接口仅读取内存状态，不会触发外部修复动作，也不返回任何运行期配置值。配置结构接口仅列出字段名、类型和非敏感默认值，自动过滤密钥值与敏感默认值。

## 哪些操作强制要求认证

所有插件业务路由（`/api/v1/plugins/{id}/*`）、SSE 实时日志流、WebSocket 终端升级以及启停控制（`start`、`stop`、`restart`）均强制要求操作者身份认证。

- **跨站与 WebSocket 来源校验**：浏览器发起的写请求与 WebSocket 握手会按同源规则或 `RELIAFORGE_TRUSTED_ORIGINS` 校验 `Origin` 与 `Sec-Fetch-Site` 请求头。
- **一切以服务端校验为准**：接口返回的 `available_actions` 仅用于提示界面显示哪些按钮；每次写操作都会在服务端重新核对身份、状态、资源白名单和二次确认令牌。

## 本地开发模式

`RELIAFORGE_AUTH_MODE=development` 仅在开发或测试环境且监听回环地址（`127.0.0.1` 或 `::1`）时允许免认证管理。切勿在共享主机或对外网卡上开启开发模式。

## 生产代理认证

生产模式（`RELIAFORGE_AUTH_MODE=proxy`）对每个受保护请求强制执行四项检查：

1. 直接 TCP 对端地址命中 `RELIAFORGE_PROXY_TRUSTED_NETWORKS` 网段。
2. 代理共享密钥请求头与 `RELIAFORGE_PROXY_SHARED_SECRET` 常量时间比对一致。
3. 操作者身份请求头存在且非空。
4. 自动关闭交互式 OpenAPI 文档（`/api/v1/docs`）。

以上必填配置缺一不可，缺失时后端会在启动时直接报错退出。

## 信任边界

- **浏览器零密钥**：Proxmox、Kubernetes、Argo CD 等上游凭据仅保存在服务端环境变量或挂载文件中，绝不暴露给浏览器。
- **插件属于受信任代码**：插件直接运行在后端 Python 进程和控制台同源上下文中，ReliaForge 不提供不可信代码沙箱；安装第三方插件前请先做代码审阅。
- **在线演示**：[demo.reliaforge.dev](https://demo.reliaforge.dev/?lang=zh) 无后端服务，也不会发起真实管理请求。

如发现疑似安全漏洞，请按对应仓库内的 `SECURITY.md` 私下报告。

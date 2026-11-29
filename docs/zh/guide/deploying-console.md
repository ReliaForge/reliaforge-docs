# 生产部署

推荐用单个容器同时提供后端接口与编译后的前端静态文件，前面放一层负责认证的反向代理，所有请求走同一来源。

## 方式一：单进程容器一体化部署（推荐）

编译前端静态产物后，将 `RELIAFORGE_CONSOLE_DIR` 指向 `dist/` 目录即可：

```bash
npm ci && npm run build
RELIAFORGE_CONSOLE_DIR=/srv/reliaforge/console reliaforge
```

单个容器会同源提供前端页面路由、`/api/v1` 接口、插件前端模块、SSE 实时日志流与 WebSocket 终端，免去复杂的跨域配置。[`reliaforge-plugins`](https://github.com/ReliaForge/reliaforge-plugins) 中的 `deploy/Dockerfile` 提供了可直接构建的多阶段镜像定义。

## 方式二：独立静态服务器托管前端

如果希望由 Nginx 或 Caddy 单独提供 `dist/` 静态资源：

1. 为前端页面路由配置 `index.html` 回退（SPA fallback）。
2. 将同源下的 `/api/v1` 反向代理到后端服务。
3. 为 SSE 日志流关闭响应缓冲（如 `proxy_buffering off`），并为 WebSocket 终端透传 `Upgrade` 与 `Connection` 请求头。

切勿把任何上游 Token 或代理密钥放进 `VITE_*` 构建变量，这类变量会直接进入浏览器公开脚本。

## 反向代理认证检查清单

启用 `RELIAFORGE_AUTH_MODE=proxy` 后，请逐项核对：

1. 将 `RELIAFORGE_PROXY_TRUSTED_NETWORKS` 收紧为反向代理或 Ingress 网关的精确 CIDR 网段。
2. 在代理层先清除客户端携带的同名请求头，再注入已认证的用户身份头（默认 `X-ReliaForge-Identity`）、代理共享密钥头（`X-ReliaForge-Proxy-Secret`，与 `RELIAFORGE_PROXY_SHARED_SECRET` 对应）以及用户组请求头（默认 `X-ReliaForge-Groups`，可通过 `RELIAFORGE_PROXY_GROUPS_HEADER` 自定义，支持逗号分隔或 JSON 数组）。
3. 配置 `RELIAFORGE_RBAC_OPERATOR_GROUPS` 与 `RELIAFORGE_RBAC_ADMIN_GROUPS` 启用三层 RBAC（`viewer` < `operator` < `admin`）。两者均留空时为兼容 v0.1 默认授予 `admin`；配置任意一项后，未命中任何组的用户自动降级为只读 `viewer`。
4. 确保网络链路保留反向代理到后端的真实直接 TCP 对端 IP，并在 WebSocket 升级请求上携带相同的认证与用户组请求头。
5. 仅当浏览器访问来源与后端域名不同时，才配置 `RELIAFORGE_TRUSTED_ORIGINS`。

若生产认证必填项不完整，`reliaforge` 会在启动阶段直接拒绝运行。

## 只读在线演示构建

```bash
npm run build:demo
```

用于构建部署在 `demo.reliaforge.dev` 的纯静态演示包，使用 Hash 路由和内置模拟数据离线运行，不含后端也不发起真实管理请求。完整前端构建命令见 [`reliaforge-frontend`](https://github.com/ReliaForge/reliaforge-frontend)。

对外暴露实例前，请先通读[安全模型](../reference/security.md)。

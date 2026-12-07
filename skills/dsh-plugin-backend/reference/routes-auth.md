# Host 路由、认证授权与流式响应

> ✅ 2026-12-07 `host/Service listService {service:"webServer"}` 和 `{service:"connection"}`。发布前按目标部署精查签名、认证和可用载体。`typert` 的历史例子另见 [RPC](typert.md)。

## 1. 选择适合的载体

| 需求 | 契约 |
|---|---|
| 标准 Node HTTP 路由 | `webServer.register({kind, path, handler})`；精确优先于最长前缀。重复 `(kind,path)` 会抛错，不抢官方 fallback。 |
| Host 连接提供的 Fetch 路由 | 当前 `connection.fetch.register(route)` 可注册精确 Fetch 路由（核对 `methods`、`requestBody`、异步 disposer）。是否被目标 carrier/协议转发要实测。 |
| 类型化请求/流式业务能力 | 核对 Host 注册契约、Client 调用契约与实际部署，不因存在 `connection.rpc` 就推断 Client 暴露相同 API。 |

下面示例只返回无业务数据的认证健康探针；有资源/写操作时必须继续鉴权。

```js
export const inject = ['webServer', 'connection']

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/api/my-plugin/health',
    handler(request, response) {
      const rejection = ctx.connection.requestRejection(request)
      if (rejection !== undefined) return response.writeHead(rejection).end()
      if (request.method !== 'GET') return response.writeHead(405, { allow: 'GET' }).end()
      response.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' })
      response.end(JSON.stringify({ ok: true }))
    },
  }), 'my-plugin: health route')
}
```

## 2. 授权顺序

1. **适配载体的认证**。浏览器自定义 HTTP 路由使用已核实的 `requestRejection(request)` 执行 Connection 的 Host/Origin/认证检查；需要识别 Peer 时查 `admit(request)` 返回 `{peer}` 或 `{rejection}`。API 与浏览器凭据未必相同，按目标策略决定是否只允 `browserPeer`。
2. **操作与资源授权**。按 Peer 对该操作授权，再核对业务资源、工作区/会话绑定和读写状态。客户端 `Origin`、带前缀的路径、项目 ID、本机地址和自定义 header 都不是授权凭证。`webServer.readResource` 自身不检查 cookie/Host/Origin，调用方必须先准入。
3. **业务输入与边界**。校验方法、结构、大小、时间与目标范围；用白名单控制上游地址，不从请求挑任意目标；固定对外错误并携脱敏关联 ID。本机专用写入可额外加 loopback/同源/自定义头等约束，但不要把它们复制给代理或自定义协议场景。不要用允许所有来源来修 CORS。

## 3. 取消、流式与重载

- 流式准入完成再发响应头。按经过授权的业务地址订阅；丢弃超范围事件，限制积压与连接数量。Node SSE 用响应 `close` 管断开；还要在 Host 停用时主动结束挂住的响应和后台订阅。Fetch/typed streaming 把载体的信号贯穿到实际工作。
- 注册只管理自己的路由，收 disposer；冲突诊断 owner 而不是移除别人的行。查询可重试；写入是否安全重试要由幂等策略决定。断线重连只恢复读状态，不能自动重发 prompt。
- 临时 profile 用 mock 验认证拒绝、错误 Peer/资源、坏输入、异常/慢连接、不重复写、关闭/停用释放。上线还要测反向代理、HTTPS/自定义协议及实际其他插件共存。

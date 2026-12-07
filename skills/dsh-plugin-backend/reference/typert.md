# 类型化 RPC：先验证两端，不把旧 `$mount` 当通用 API

> ✅ 2026-12-07 `host/Service listService {service:"typert"}` 精查得到 Host 注册契约；同次 `client/Service listService {service:"remote"}` 返回未 catalogued。这里验证的是目录和类型，不是第三方浏览器联调。旧 Archive Manager 1.3.6 注册是历史实现，不能照搬其私有 glue。

## 1. 什么时候用

- 目标 profile 已确认 Host 注册、Client 调用、认证准入链和打包生成器，且需要共享参数/schemas：用生成的类型化契约。
- 某一端未核实，或者只是插件自己的小型 HTTP/SSE 通道：先用已测试的 [Host 路由](routes-auth.md)。不使用动态试错来猜内部 endpoint，也不手工模仿插件私有 Remote 框架。

## 2. 当前 Host 契约要点

`typert.register(contribution)` 原子注册，重复 package-face/端点/调用 ID 整批拒绝，返回异步 disposer。由调用者 fiber 持有，精确字段见 inspect。`TypertContribution` 在当前契约含 `package`、`face`、`schemas`、`model`、`invocations`；`InvocationDescriptor` 区分直调与 Context 调用、普通请求与 `mode:'stream'`、参数来源 `json`/`lookup` 及可选 signal。`TypertCodec` 当前类型有 `strict` 和 `src-json`，别把旧插件的对象字面量当作新签名。让受支持的构建工具生成 descriptor 和 schema；改业务形状时按破坏性变更处理。

## 3. 最小验收

1. 核对生成文件、导入模块、包/命名空间、注册与停用结果；Host 成功不等价于 Client 可调。找目标版本的公开 Client 调用方式并在临时 profile 用自有无副作用端点最小复现。
2. 用 mock 测参数/返回校验、错 Peer、错项目、重复提交和取消；shape codec 不替代权限、业务归属、长度和取值检查。
3. 不把 descriptor ID 当 URL，不从内部挂载/反射机制绕过权限，不把完整异常、密钥或日志传回浏览器。Host 进程内及对外 UI 共用业务层，而不是互相调传输 wrapper。
4. 旧版 `remote.$mount` 仅历史观察、没有当前可用证据；不可用时按[版本对照](compat.md)保留已验证的共同通路，并记录降级原因。

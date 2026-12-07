# 日志与排障：用同一个关联号查清故障在哪层

> ✅ 案例来源：No996 Studio `src/host/diagnostic-log.mjs:104–139, 161–204, 281–291`（结构化归一化、保留与筛选）、`src/studio/studio-controller/routes/diag-logs.mjs:1–12, 107–127`（双入口诊断）、`src/ui/host-diagnostics.mjs:47–98`（外壳独立面板）。0.2.2-rc.5 的 `host/Service` 精查没有 catalogued `logger`；这不是断言所有 Context 都没有日志 API。优先用目标环境已核实的日志能力，否则用插件自有 sink，勿把 `ctx.logger` 当硬依赖。

## 最小实现顺序

1. **先做结构化启动/停用记录**。字段：`ts`（UTC）、`level`、`layer`、`event`/稳定 `code`、可选 `traceId`、`durationMs`。启动条记录实际运行的插件/宿主版本、构建标识、可用能力、运行模式；日志不能只写「已启动」或用磁盘包版本冒充进程版本。
2. **为外部请求生成 Host 关联号**。把同一个随机 `traceId` 传给受控代理、业务队列和事件桥接，错误响应返回错误码和关联号；不要把认证票据、项目路径、Session ID 当追踪 ID。跨异步批次明确 parent/child 或请求归属，不用模块全局 `currentRequest`。用单调计时计算耗时。
3. **先白名单，后脱敏**。持久化之前只选稳定字段并限长、限层数；不落 Cookie、令牌、请求体、用户正文、模型流 delta、完整路径或文件内容。上游原始错误在生产仅映射为可解释错误码。查询、UI 复制、导出也脱敏；有权限不等于应该导出全量。
4. **异步有界写入**。没有强需求先用宿主日志/内存环形缓冲；需要跨重启再写插件自有 JSONL。按日/容量轮转、同时限制总量和日志年龄；有界队列、失败降级到短提示/最近内存状态，不递归记日志，不让日志 IO 阻塞主操作。停用关订阅并对持有的 writer 做有界收尾；清理只动自有日志文件。
5. **给一个 Host 侧诊断入口**。iframe 没起来也能通过原生列表动作打开。只读查询与清理设置分开授权；按时间、layer、level、traceId 有界筛选，显示用户动作、简明原因和可展开详情。短时重复错误合并计数；用户确认再复制脱敏报告。客户端上报用固定事件和限额，不信任它的时间、级别或关联身份。

## 排查：从可验证事实分层

| 现象 | 先查什么 | 错误分类示例（自定义，不是 DSH API） |
|---|---|---|
| 改了不生效 | 已加载包/构建标识、profile、Host 进程、Client 产物与同一个 GUI 实际更新 | `RESTART_REQUIRED`, `HOST_CLIENT_MISMATCH` |
| 点开工作台没显示 | 导航已选中 → bootstrap 认证 → 私有运行时启动 → frame ready，同一个 trace 查四段 | `BOOT_TIMEOUT`, `FRAME_NOT_READY` |
| 401/403/保存失败 | 载体认证、Peer 操作权限、资源绑定/状态、期望 revision | `AUTH_REQUIRED`, `RESOURCE_DENIED`, `STALE_REVISION` |
| 对话已接收但不显示完成 | Host prompt accepted → 持久事件/临时投影 → 终态；断线先恢复读状态 | `STREAM_DISCONNECTED`, `TURN_FAILED` |
| Windows 装了但拖不进来 | 事件是否到宿主页/子 frame，OS 进程完整性、iframe 许可 | `OS_INPUT_UNAVAILABLE`（仅有证据时） |

建议测试：注入假时钟/假 sink 验关联、过滤、分页上限；带假 secret/正文/路径确认落盘和导出无泄漏；模拟写盘失败、超大输入、退避、滚动清理和插件停用。原桌面用临时项目制造一次启动失败，能在外壳用同一个关联号定位失败层并恢复。没有真机证据时别宣称这个场景已验。

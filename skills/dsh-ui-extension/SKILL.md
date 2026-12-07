---
name: dsh-ui-extension
description: 为 DeepSeek Harness（DSH）开发或改造 Web/桌面 Client 插件。用于定位元素与插槽、调整左侧工作区/搜索/区切换、增加按钮或主面板、做嵌入和沉浸工作台、扩展 DSH 设置和插件详情、定制主题或把 DSH 接入外部 WebView。
---

# DSH UI 扩展

先用 `cordis_inspect_list` 发现 provider，再查目标 GUI 的 `client/Slots`、必要的 Client Service 和 Theme；CLI 版本与 live profile 分别记。只读 inspect 不是业务 API；快照、源码案例和真机交互证据不能互相代替。

## 选扩展方式

| 任务 | 默认方案 | 读哪里 |
|---|---|---|
| 精确定位按钮、现有列表、输入区、消息、右栏 | 找 owner 和 props，选最小公开槽 | [元素地图](reference/elements.md)、[按区导航](reference/slots.by-area.md)、[生成表](reference/slots.generated.md) |
| 左边新增区、调整区切换、原生搜索、账号齿轮和诊断 | 首选独立面板或追加按钮；没有独立搜索槽就不要冒充有 | [侧栏和搜索](reference/sidebar-and-search.md) |
| 采用嵌入或沉浸、切页保活、外部 iframe/WebView | 先决定谁拥有导航、焦点、草稿、生命周期，区分三种接入 | [工作台集成](reference/workbench-integration.md) |
| 通用设置新一行、设置独立页、插件详情 | 选对应落座点，复用业务状态，不复制配置 | [设置区域](reference/slots.by-area.md#6-设置)、[配方](reference/recipes.md)；Host 契约加载 `dsh-plugin-backend` |
| 紧凑账号行、搜索展开、主题或样式插入 | 局部样式 + 语义 token，iframe 主题用明确契约 | [视觉配方](reference/visual-recipes.md)、[主题](reference/theming.md) |
| 官方无 slot/service，且位置非做不可 | 版本受限、默认关闭、可逆的 DOM 适配；失败不影响原生 | [DOM 锚点](reference/dom-anchors.md) |

## 四条底线

1. 不改 DSH 本体、已生成的 bundle 或第三方发布产物。自己的壳/上游 fork 有源码时，从源码改，固定版本、重放补丁再构建。
2. **能加就不换**。新 `list` id 才是追加；`keyed` 需要 owner 实际派发并且当前未占的 key。`single` 检查 occupants，明确替换才考虑 priority；`hoc` 保留 children；`chain` 是选择，不是并排。Factory 只能按其使用契约消费，不是落座点。
3. 已占的位置默认不抢。明确替换时查被遮蔽的功能和子树，提供默认关闭、失败跳过和实时恢复；关闭、离开区域或卸载时释放注册、节点、监听、定时器和样式。不修改用户原生工作区/会话数据来伪造 UI。
4. 用户能看到的完成以目标 GUI 证据为准。不用 CSS 遮住权限和错误，不把新起的页面当成旧 GUI 已更新。

## 从零开工

1. 用 `Slots.listSubTree` 看全树；用 `{root:"实际槽"}` 查 `selected` 中的 kind、scope、owner props、occupants、key domain。`root` scope 不代表始终被渲染；owner 没挂载，子槽就不在。对照 [inspect 用法](reference/shared/inspect-usage.md) 与 [冲突矩阵](reference/shared/conflict-matrix.md)。
2. 正式插件从 [Client 骨架](assets/skeleton/README.md) 起步，换唯一包名/标识，使用 [静态 Client 构建](reference/build-client.md)。动态包仅在目标宿主实际可用时采用，按其 Builtin/Guard 约束写，别把动态样式机制当静态服务。
3. 第一轮只加一个面板或按钮。组件使用宿主公开 props，依赖在注册的 `inject` 注入；注册用 `ctx.slots.inject` 等声明，返回 disposer。面板的导航 `id` 与主区 `key` 一致。按实际需要再加样式、设置与 Host 通道。
4. 静态 Client 改完构建并刷新原 GUI；只有相关 watcher 已确认重建才依赖 HMR；重启/安装按 [兼容矩阵](reference/compat.md)。
5. 按 [验收](reference/shared/acceptance.md) 验开关恢复、窄屏、亮暗、键盘/焦点、多次启用、切区/切会话。报告版本、落座点、替换范围、证据及未验事项。

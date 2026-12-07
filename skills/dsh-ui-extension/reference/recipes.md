# 插件配方：从最小变更开始

> ✅ 落座点来自 [live 插槽表](slots.generated.md)，注册语义来自 `client/Service listService {service:"slots"}`（2026-12-07）。先查目标 `selected`，别把说明里出现的 key 直接当当前可派发。

## A. 新增一个区：有入口、有内容，不接管 DSH

从 [可构建骨架](../assets/skeleton/README.md) 起步。核心同一个标识两次注册；`Panel` 和 `Icon` 是你自己的组件（骨架有完整定义）。侧栏提供按钮/选择语义，不要在 `Icon` 里再套按钮。

```js
const panelId = 'my-plugin.workbench'
ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: panelId }, Panel))
ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
  name: 'sidebar.panellist', id: panelId, order: 50, label: () => '我的工作台',
}, Icon))
```

不因当前面板而改变原生会话。普通 `main` 不够时再读 [嵌入、沉浸与保活](workbench-integration.md)。外部嵌入 DSH 本身必须另测部署策略，不复制 token 进 iframe URL。

## B. 同一设置功能，两处入口

```js
const sectionId = 'my-plugin'
ctx.slots.inject('settings.section', () => ctx.slots.register({
  name: 'settings.section', id: sectionId, order: 50, label: () => '我的插件',
}, SettingsSection))
ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
  name: 'settings.section.icon', id: sectionId,
}, SettingsIcon))
ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
  name: 'plugins.bundle.config', key: 'my-plugin', // 换成自己的完整包名
}, BundleConfigPage))
```

`SettingsSection` 与 `BundleConfigPage` 可共用一个视图和 Host adapter，不使用两套存储。只加简单的 DSH 通用偏好改用 `settings.general.item`；只配一条 bundle row 用 `plugins.row.config` 和实际 `<包名>#<patch 行 id>`。图标组件按 owner props 尺寸渲染，不写未核实的 `icon` 注册选项。

## C. 附加界面元素，尽量不替换

| 需求 | 从哪开始 | 要验证的边界 |
|---|---|---|
| 输入工具按钮 | `conversation.input.right` / `conversation.input.left` | 当前 Session；Tab 与 IME 不受影响 |
| 会话头动作 | `conversation.session.header.actions` 或 `conversation.session.header.utilities` | 状态按会话；标题旁浮层注意裁切 |
| 消息结果动作 | `conversation.chat.assistant-actions` / `conversation.chat.turnTail` | 只对正确消息或回合渲染 |
| 底部日志 | `sidebar.footer.action` + `shell.overlay` | 不替换 settings；子 frame 失效也能打开诊断 |
| 工作区搜索、区切换、品牌账号 | [按区选择](sidebar-and-search.md) | 独立入口优先；兼容锚点失效按原生回退 |
| 主题与布局 | [视觉配方](visual-recipes.md)、[主题](theming.md) | 不覆盖全局样式，不设硬编码层级来压宿主弹窗 |

按 [验收清单](shared/acceptance.md) 记录目标位置、版本、冲突与回退。动态包仅在实际提供的 Guard/Builtin 范围内验证，不冒充静态模块加载。

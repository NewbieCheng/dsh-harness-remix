# 视觉配方：让插件像 DSH 原生，同时有自己的产品识别

> ✅ 颜色名来自 `client/Theme listTokens`（2026-12-07）；设计参考来自 No996 Studio `src/ui/editing-footer.mjs:9–76`、`src/ui/settings-section.mjs:180–204` 和 `src/studio/studio-entry.js:204–221, 247–256`。以下尺寸是项目设计起点，不是 DSH API。

## 1. 侧栏底部：账号是主入口，齿轮与诊断是辅助动作

```text
展开： [账号图标  创作账号…] [设置] [诊断]
收起： [账号] [设置] [诊断]  → 若空间不足，提供可键盘打开的紧凑菜单
```

- 用一条轻量横排对齐宿主；账号可缩可截断，图标按钮固定宽度。可从 16px 图标、28–32px 可点击区域起步，触屏按实际环境放大。收起不等于删掉 accessible name，菜单打开用 `aria-expanded` 表达。
- 图标用 `currentColor`；焦点 ring、hover、active、disabled 明确可区分。齿轮是设置、诊断不是另一个设置，避免把两种动作塞进同一个无名热区。
- 账号长名称、加载中、访客、登录、失败使用同一骨架；色彩只作补充，不是唯一状态信号。可复用一个自有 SVG 标记于侧栏、设置及插件详情；图标伴随文字时设为装饰，不注入远端 SVG。

## 2. 设置：同一个功能状态，按容器换布局

- 一项简单偏好放通用；多项能力放一页，按任务分组，不再嵌套一个「总设置」。页面首行说清归属、现状和落地动作；用真实状态区分读取、未保存、保存成功、冲突和失败。插件详情复用内容与写入动作，不复制第二份状态。
- 模式切换紧挨说明，明确「保留 DSH 导航」与「专注于插件」，并说明切换是否会中断当前任务。错误旁给重试，独立 Host 诊断入口可在 iframe 尚未启动时使用。
- 小窗单列，滚动由一个容器接管；在大屏增加内容宽度或两列，不放巨幅空白卡片。通用设置遵循宿主间距与字阶，不做全局 UI 重皮肤。

## 3. 样式落在哪一层

插件 DOM 用组件/CSS Modules 或 `[data-your-plugin]` 局部样式；只在有所有权的父容器写 CSS 变量，不重置全局 `button/input`。若需运行时插入，使用已核实的样式机制并把释放纳入 effect；静态 Client 不假定动态 Builtin 的 `styles` 是可注入 Service。iframe 是独立文档，显式同步有限主题枚举或白名单 token，用工作台自己样式层实现；不要把宿主 CSS 或任意样式文本传给 frame。

```css
[data-example-footer] {
  display: flex;
  min-inline-size: 0;
  align-items: center;
  gap: 4px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
}
[data-example-footer] [data-account-label] {
  min-inline-size: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
[data-example-footer] [data-footer-action] { flex: none; color: inherit; }
[data-example-footer] [data-footer-action]:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
```

多层浮层先定层级、关闭与焦点回收，再选 portal、popover 或 dialog；不要用超大 z-index 与宿主抢标题栏。用键盘、窄宽、双主题、长文案、系统缩放、减少动态效果回归；检查其他插件页面没有外溢。

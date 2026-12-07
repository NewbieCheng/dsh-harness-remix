# 元素定位与可逆 DOM 适配（最后选择）

工程顺序：定位组件归属 → 查全树、公开 Service/Event → 独立入口 → 实在无法满足才在指定版本做可逆适配。不要把 DOM 锚点视为稳定 API；能通过公开 API 加出来的按钮不应靠扫描页面插入。

## 1. 定位元素，不凭截图猜实现

- 记录目标窗口、profile、页面/区域、主题、展开/折叠状态。元素定位工具若给文件和行号，读取实际位置和上下文。若只落到 Client 入口，要区分导入链和真正渲染组件；没有源码映射就说明证据不足。
- 语义属性/ARIA 仅用于缩小候选，在已识别的容器内叠加结构约束；无命中或多命中都退出。文本、CSS Module 后缀、兄弟节点序号不是公共契约。不能保证换语言或更新后仍命中。
- ✅ 源码例外：No996 Studio `src/ui/sidebar-editing.mjs:74–103, 187–229, 945–1014` 使用定向候选和可恢复显示区，详见 [侧栏和搜索](sidebar-and-search.md)。不要照搬其选择器；新插件只追加是默认。

## 2. 一个可撤销的追加适配器

只在用户显式打开且版本兼容时调用。`findCandidates` 必须是针对已核实浏览器 DOM 的查询函数；`container` 是预先找到的最小稳定宿主区域，不是整个文档。这个示例不隐藏或删除宿主内容。

```js
export function mountAction(container, findCandidates, onOpen) {
  const doc = container.ownerDocument
  const win = doc.defaultView
  if (!win) return () => {}
  let action, attachedTo, frame = null
  let disposed = false
  const clear = () => {
    action?.removeEventListener('click', onOpen)
    action?.remove()
    action = attachedTo = undefined
  }
  const sync = () => {
    frame = null
    if (disposed) return
    const candidates = container.isConnected ? [...findCandidates(container)] : []
    const anchor = candidates.length === 1 ? candidates[0] : null
    if (!anchor || anchor === container || !container.contains(anchor) || !anchor.parentElement) return clear()
    if (anchor === attachedTo && action?.parentElement === anchor.parentElement) return
    clear()
    action = doc.createElement('button')
    action.type = 'button'
    action.dataset.myPluginAction = ''
    action.textContent = '打开我的工作台'
    action.addEventListener('click', onOpen)
    anchor.after(action)
    attachedTo = anchor
  }
  const observer = new win.MutationObserver(() => {
    if (!disposed && frame === null) frame = win.requestAnimationFrame(sync)
  })
  sync()
  observer.observe(container, { childList: true, subtree: true })
  return () => {
    disposed = true
    observer.disconnect()
    if (frame !== null) win.cancelAnimationFrame(frame)
    clear()
  }
}
```

挂载外层容器被替换时，由插件生命周期重跑安装，先释放旧实例。只清理自己拥有的节点、监听、样式和帧，不全局删除某个通用标记。若确需临时隐藏一个原生元素，保存它被修改的精确原值，离开情景即恢复；保留宿主入口、键盘语义和冲突回退。不要移动 React 管理的节点，不通过 CSS、模拟点击、读取虚拟列表 DOM 来改业务数据或绕过权限。

## 3. 验收

测试匹配正常、无命中、多命中、宿主重挂、observer 已排队时卸载、重复启停、分组/语言/折叠/主题变化；原生搜索、设置与焦点仍工作。按目标已验证版本登记证据，升级不匹配时降级并在诊断注明，而不是加更宽泛选择器。

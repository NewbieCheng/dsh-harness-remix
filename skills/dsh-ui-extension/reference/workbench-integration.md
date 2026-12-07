# 原生 UI、嵌入工作台、沉浸模式与外部嵌入

> ✅ `client/Slots listSubTree` 的 `main`、`sidebar.panellist`、`shell.overlay`、`sidebar` 与 `client/Service listService {service:"layout"}`（2026-12-07）。OpenFilm 参考是 No996 Studio `src/studio/studio-entry.js:84–164, 227–265`、`src/studio/studio-navigation.mjs:72–73`、`src/studio/studio-panel.mjs:259`；不是 DSH 自带的 embedded/focus 开关。

## 1. 三种接入，不要混为一谈

| 目标 | 首选 | 谁负责导航 |
|---|---|---|
| 增强 DSH 原生区 | 在公开 slot 追加；读 `scope`、owner、`occupants` | DSH |
| 在 DSH 里打开你的工作台（可 native，可 iframe） | `sidebar.panellist` / `main` 同标识，默认普通面板 | DSH 负责跨区域；插件负责区内 |
| 把整套 DSH 嵌入外部 iframe / WebView | 先论证目标部署允许；实测认证、`frame-ancestors`、来源、Cookie 和自定义协议 | 外壳与 DSH 约定，不是插件 slot |

外部嵌入当前无通用可用保证；部署不支持就保留独立打开，不关闭宿主安全校验。未在目标部署试过就标待验。

## 2. 什么时候要嵌入与沉浸

| 状态 | 展示 | 恢复要求 |
|---|---|---|
| 嵌入（默认） | 面板占主区，保留宿主侧栏/设置；区内前进后退只留一套。窄窗由宿主决定 rail/drawer | 切原生面板不变更会话；子页未 ready 也能访问原生 |
| 沉浸（用户显式开启） | 插件视图填充可用内容区；Electron 标题栏、OS 拖动区、窗口按钮仍由宿主管 | 始终可退出（可见按钮、键盘、启动失败兜底）；恢复进入前的焦点和侧栏状态，不强制打开原先关闭的侧栏 |
| 隐藏 / 停止 | 隐藏可保留编辑状态；节省资源选卸载；停止宿主服务需单独语义 | 不把隐藏当作资源释放；明确草稿策略，停止时清掉连接和定时器 |

**面板选择、呈现模式、后台策略是三份不同的状态**，不要通过 CSS 可见性推断业务状态。父/子之间指定唯一导航 owner；首帧按预期容器渲染，避免 iframe 自带导航闪现后才交给外壳。失联时保留「切回嵌入」与 Host 诊断，而不是把用户困在黑屏。

## 3. 逐级加复杂度

1. `main` 足够：直接渲染组件/iframe，注册同 ID 的 `sidebar.panellist`。`layout.selectPanel` 用已注册 key；选择面板不改变当前 Session。
2. 确实需要切区保持 iframe 草稿/位置：在 `main` 放占位，按选择状态让 `shell.overlay` 的单一实例跟随占位矩形；隐藏时不能截事件或参与 Tab 顺序。订阅 resize/scroll 等实际变化，在隐藏或卸载时解绑；只在证据显示必要时考虑轮询。不要每次切换重设 iframe `src`。
3. 沉浸与浮层根据焦点语义用 dialog/popover/portal；保留系统标题栏间距，测试宿主弹窗、菜单、右栏及 z-order。不要覆写 `root` 或换掉整条 sidebar 来消除双导航。
4. 给慢启动/失败留容器外退路：只重试启动，不自动重发会话请求；日志入口不依赖已成功挂载的子 frame。

## 4. iframe 和安全边界

启动地址由 Host 给出，按部署校验协议、精确 origin、期望路径/票据用途；优先明确 `targetOrigin`，收消息校验 `origin + source + schema + 当前实例`。opaque/null origin 不是身份凭证，不能作为通用信任豁免。减少 iframe 允许的能力；按文件拖放、下载、剪贴板的实际需求逐项测试。主题不继承时同步少量明确枚举/token。UI 隐藏、iframe、loopback 都不是业务鉴权层。

## 5. 生效与验收

客户端变动先构建，再刷新目标页面；只有确认与现有 GUI 同一 checkout 的 watcher 确实重建并推送相关 bundle，才承诺 HMR。Host 和上游壳分别按实际构建/重载矩阵处理，不启动另一个服务冒充当前 GUI。验「嵌入→沉浸→退出→换面板→回来」、窄屏/缩放/系统标题栏、跨主题、焦点/Esc、iframe 失败和恢复、保活/卸载以及不打断原生会话。未验目标桌面就记录待验。

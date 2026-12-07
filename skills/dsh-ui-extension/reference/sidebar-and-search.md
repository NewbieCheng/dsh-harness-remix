# 左侧工作区、区切换、搜索和底部入口

> ✅ 以 2026-12-07 的 `client/Slots listSubTree` 全树及 `sidebar`、`sidebar.panellist`、`settings.launcher` 精查为证；CLI 为 0.2.2-rc.5。目标 profile 要重查。这里区分原生扩展位、插件自有 UI 和 OpenFilm 的兼容例外。

## 先找正确入口

| 想改什么 | 已核实的位置 | 做法与约束 |
|---|---|---|
| 新增一个“创作区/业务区”入口 | `sidebar.panellist`（list）+ `main`（keyed） | 用同一个自有标识作 `id` / `key`。侧栏 owner 绘制导航按钮；贡献组件画图标，标签走 `label`。`sidebar.panellist.actions` 是面板列表的「更多」，不是每行尾部。 |
| 工作区标题、区切换、原生搜索按钮/输入框、分组和筛选 | 此快照没有独立公开子槽；它们属于 `sidebar.workspaces`（single） | 默认保留官方区域，把切换与搜索放在自己的面板。替换该槽会拿走整套浏览器和对话框，不能当作「换个搜索图标」。 |
| 会话行入口、标识或菜单 | `sidebar.workspaces.session.row.action`；`sidebar.session.row.leading` / `sidebar.session.row.trailing` / `sidebar.session.row.hover`；`sidebar.workspaces.session.menu.item` | 末端交互用 action；trailing 非交互；menu 是 `contextMenu.content` 下的兼容落座点。按行身份处理，不抓虚拟列表 DOM 当数据。 |
| 新会话行 / 新工作区目录选择 | `sidebar.session.action`（hoc）；`sidebar.workspaces.directoryFlow`（single） | 前者包裹新会话内容，保留 `children` 和原权限；后者是目录选择流，不是搜索/标题扩展。 |
| 侧栏底部新增日志、帮助等 | `sidebar.footer.action`（list） | 默认放在设置旁，保留原入口；按钮有 accessible name，折叠时仍可操作。 |
| 底部品牌账号、齿轮和诊断同排 | `settings.launcher`（single）；普通附加按钮仍优先 `sidebar.footer.action` | 替换会遮蔽原 launcher，也可能使其通知子槽不再渲染。查 `occupants`，用默认关闭的开关和可释放的注册；保存官方入口，切回/停用撤销覆盖。`openSettings(sectionId?)` 来自 owner props，不模拟点齿轮。 |

`client/Service listService {service:"layout"}` 确认 `selectPanel(id | null)` 切主面板但不换会话，`null` 回会话；未注册的 key 会拒绝。异步导航用已核实的 `beginNavigation()` 获取可取消 signal，提交前确认没被更晚的动作抢占。不要把“切区”实现成创建/归档/复制会话。

## 搜索设计：范围跟区走，行为不丢

- **原生工作区**：保留原按钮、搜索、分组、过滤、快捷键和新建流程。要检索 DSH 会话正文，查当前 Host `sessionController.search` 以及已授权的客户端契约；不要直接遍历磁盘历史，也不要把标题过滤写成「全局搜索」。
- **插件区**：搜索项目/素材/插件会话时明确范围，查询串与结果归属当前区。先做本地过滤；远程检索再加防抖、取消、过期回包检查与分页。输入框展开时工具折叠到「更多」，而不是挤掉输入宽度；支持 IME、Esc、清除、键盘选中、无结果和故障状态。回到原区不携带插件过滤结果。
- **必须同位复用原生搜索时**：没有公开接管点，别承诺稳定。OpenFilm 源码例外把工作区标题位置做成切换控件，只在剪辑区用原生搜索输入的值过滤插件自有列表；保留原列表节点，返回工作区恢复。实现线索：No996 Studio `src/ui/sidebar-editing.mjs:187–229, 237–265, 945–1014`。不要照抄内部 class、定时器和显示覆盖；先提供默认关闭的兼容开关，验证唯一结构指纹，不命中/多命中时不改原 UI。恢复自己改动过的属性原值；解绑旧输入、监听和观察器。

### 截图类任务如何定位

看到「账号 + 齿轮 + 文档」不要猜模块。分别定位账号/齿轮/日志的组件归属和点击动作，再选槽。No996 Studio 的此类组合来自 `src/ui/editing-footer.mjs:9–53` 与 `src/studio/studio-entry.js:266–286`：只在插件区且嵌入、宿主侧栏接管时覆盖 launcher，离开即释放；不是 DSH 固定默认布局。样式参见 [视觉配方](visual-recipes.md)。

### 验收矩阵

工作区/插件区 × 展开/收起 × 空/有结果；测输入法组合输入、清空、Esc、快速连续切区、选中和滚动定位、主题与语言切换、普通工作区行状态、插件停用后的原生按钮与过滤恢复。检测锚点不存在时，应还能通过自有面板入口进插件。

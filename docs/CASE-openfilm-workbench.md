# 案例：从 No996 Studio 提炼可复用的 DSH 工作台结构

以下是对 `NewbieCheng/dsh-no996-editor` 0.26.2 本地候选源码的阅读记录（2026-12-07，不假设候选已经推送或发布）。DSH CLI 0.2.2-rc.5；本轮查了现有 GUI 的 live 插槽和 Host 签名，没有进行该候选的桌面交互验收。

| 源码位置（No996 Studio） | 已确认做法 | 可复用 / 不应照搬 |
|---|---|---|
| `src/studio/studio-entry.js:84–164, 227–265` | 用一个面板 ID 对齐侧栏和主区，占位 + 独立浮层保留 iframe；区分呈现和后台策略 | 普通面板优先，需要保活才加常驻浮层；系统标题栏不是插件层。布局轮询不是默认配方。 |
| `src/studio/studio-entry.js:241–286`；`src/ui/editing-footer.mjs:9–76` | 同一设置组件落 DSH 设置和自家 bundle 详情；嵌入剪辑区条件注册底部账号 launcher | 设置共用读取和写入；日志优先追加。账号替换必须可撤销，勿复制优先级或产品品牌。 |
| `src/ui/sidebar-editing.mjs:187–229, 237–265, 945–1014` | 侧栏标题区切换与原生搜索复用属于项目 DOM 适配 | 吸收搜索范围、窄宽和恢复流程，不继承私有选择器，不把它宣传为公开 hook。 |
| `src/studio/studio-panel.mjs:259`；`src/studio/studio-navigation.mjs:72–73` | 父子 frame 接收方校验来源和窗口 | 根据自己的部署设计消息契约，勿复制桌面协议例外。 |
| `docs/ARCHITECTURE.md:35–62` | 同一条原生会话有原生区/工作台两扇门；Host 验证范围，流式/终态分开 | 共享存储与授权，不共享 DOM；同一个业务动作从不同入口不产生两份状态。 |

两套技能的可携带指南：[UI 工作台](../skills/dsh-ui-extension/reference/workbench-integration.md)、[侧栏与搜索](../skills/dsh-ui-extension/reference/sidebar-and-search.md)、[视觉配方](../skills/dsh-ui-extension/reference/visual-recipes.md)、[Host 工作台](../skills/dsh-plugin-backend/reference/workbench-host.md)。

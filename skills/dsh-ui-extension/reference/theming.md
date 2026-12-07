# 主题与样式：跟随语义，不跨容器覆盖

> ✅ token 名称来自 2026-12-07 `client/Theme listTokens`。先查目标 GUI；这个 provider 不是全量计算样式目录，页面里偶然存在的变量不是承诺。

| 用途 | 已核实 token |
|---|---|
| 底色与层级 | `--dsw-alias-bg-base`、`--dsw-alias-bg-layer-1`、`--dsw-alias-bg-layer-2`、`--dsw-alias-bg-overlay` |
| 描边 | `--dsw-alias-border-l1`、`--dsw-alias-border-l2` |
| 正文与强调 | `--dsw-alias-label-primary`、`--dsw-alias-label-secondary`、`--dsw-alias-brand-primary` |
| 状态 | `--dsw-alias-state-error-primary`、`--dsw-alias-state-success-primary`、`--dsw-alias-state-warn-primary`、`--dsw-alias-state-idle-primary` |
| 宿主侧栏对应表面 | `--dsw-specific-sidebar-fill`；功能包不重定义宿主变量 |

- 常规插件用组件/CSS Modules 或自有容器属性作用域，亮暗切换由宿主 token 驱动。需要品牌固定色时只在自有标记上使用，检查对比度和状态可读性；别用颜色代替文案。
- 静态 bundle 的 CSS 必须有明确加载方式；单独产出 CSS 不保证宿主加载。若插入 `<style>`，检查 CSP，在 Client effect 装载且卸载删除，仅允许构建时可信、限定范围的样式。动态 Client 查 `Builtin` 真实符号再采用对应样式机制。
- 全局换肤与某个功能组件是两种产品。插件内主题覆盖放自己的容器，不改 `:root` 或官方类；若确实开发主题贡献，先查官方契约，用户显式启用并有恢复默认。
- 浮层要检查祖先裁切和 stacking context。`shell.overlay` 的用途是壳内浮层，但没有通用 z-index 保证；dialog/popover 会参与 top layer。不要承诺某个数值总盖住/不盖住官方弹窗，实测拖动、焦点、Escape 和全屏退出。
- iframe 不继承父页面变量：子页用自己的 token 映射，父子只同步验证过的主题枚举或精简白名单，不传任意 CSS。

见 [视觉配方](visual-recipes.md) 的账号/诊断行、设置卡与窄屏示例。验亮暗、长文案、键盘焦点、缩放、其他插件不受影响、停用恢复。

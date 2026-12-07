# 最小可装 DSH UI 插件

这个骨架展示：一个原生主面板与侧栏入口、输入区追加按钮、DSH 设置页一节，以及无业务数据的 Host 健康探针。不开 iframe、不替换任何官方功能；在自己的项目里删掉不需要的席位。

## 复制并验证

1. 把此目录**整体复制到新项目**；不要直接在技能安装目录内运行构建。修改包名、`cordis.patch.yml` 的行 id 与包引用、Client/Host 名称与本例注册 id/路由命名空间。构建脚本从包清单读 ModuleLoader id。
2. 在副本 `npm install` → `npm run build` → `npm pack --dry-run`；包应含 `src/index.js`（Host 直接加载）、`lib/client.js`（构建生成）和 `cordis.patch.yml`。换成自己的支持范围；`private: true` 防止意外 npm 发布。
3. 只在临时/开发 profile 测试：用该版本支持的插件安装流程，例如先 `npm pack`，再 `dsh plugin --profile demo add <绝对路径.tgz>`。核对 `dsh --profile demo --dump-config` 与实际配置，再按宿主提示打开/重启目标 GUI。不改日常 profile 来演示骨架。
4. 看到侧栏 Hello Workbench，对应主区同一 `key`；有会话时有 Hi 入口，设置里有 Hello UI。切回会话再回来、收起侧栏、换亮暗、停用/启用，确认各入口无重复且原生保留。

## 源码

- `package.json` 与 `cordis.patch.yml`：bundle、两个入口和组合层。
- `src/client/index.ts`：把 `sidebar.panellist.id` 和 `main.key` 设成同一个自有标识；Icon 按 owner props 画图，按钮与选中状态由宿主处理。`ctx.slots.inject` 等待声明并带释放。
- `src/index.js`：示例接口，无需后端的插件可以按当前官方 Client-only 契约简化；任何实际写入和项目资源都要加载 `dsh-plugin-backend` 的授权规则。
- [构建脚本](scripts/build-client.mjs)：React external 与 ModuleLoader 包装；不直接改 `lib/`。

进一步接设置、诊断和搜索见 [配方](../../reference/recipes.md)；需要 iframe 或沉浸时见 [工作台集成](../../reference/workbench-integration.md)。

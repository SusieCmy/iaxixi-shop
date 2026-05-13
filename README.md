# lime-admin

基于 **Vue 3 + TypeScript + Vite+** 的 LIMS 管理端。使用 [Vite+](https://viteplus.dev/) 统一工具链（Vite / Vitest / Oxlint / Oxfmt），以 `vp` CLI 代替 `vite` / `vitest` / `eslint` / `prettier` 等独立命令。

## 技术栈

- **Vue 3**（Composition API + `<script setup>`）
- **TypeScript**
- **Vite+ 0.1.x**（底层 Vite 8 + Rolldown）
- **vue-router 5**（History 模式，所有路由懒加载）
- **Tailwind CSS 4**（通过 `@tailwindcss/vite` 接入，零配置、CSS 内定义 theme）
- **Naive UI 2**（Vue 3 原生组件库，按需 tree-shaking）
- **AG Grid 35**（`ag-grid-vue3` + `ag-grid-community` 社区版）

## 环境要求

| 工具      | 版本                     | 说明                                              |
| --------- | ------------------------ | ------------------------------------------------- |
| Node.js   | **22 LTS** 或 **24 LTS** | 不要用 Node 23（非 LTS，奇数版，与 Vite+ 不兼容） |
| pnpm      | `>=10`                   | 项目 `packageManager` 锁定为 `pnpm@10.33.1`       |
| vite-plus | `latest`                 | 全局 `vp` CLI                                     |

项目 `package.json` 里的 `engines` + `.npmrc` 的 `engine-strict=true` 会在 `pnpm install` 时**强制校验**，版本不对会直接失败，不是 warning。

## 一键上手

### Windows（nvm-windows）

```powershell
# 1. 切到项目要求的 Node 版本
nvm install 22.22.0
nvm use (Get-Content .nvmrc)

# 2. 安装全局 CLI（nvm-windows 切 Node 后全局包会丢，要在当前 Node 下重装）
npm install -g pnpm@10.33.1 vite-plus@latest

# 3. 装依赖并启动
pnpm install
vp dev
```

### macOS / Linux（nvm）

```bash
# 1. 切 Node（macOS/Linux 的 nvm 会自动读 .nvmrc）
nvm use

# 2. 全局 CLI
npm install -g pnpm@10.33.1 vite-plus@latest

# 3. 启动
pnpm install
vp dev
```

启动后访问 http://localhost:5173/

## 常用命令

所有命令都通过 `vp` 执行，对应关系：

| 命令             | 作用                                | 老世界等价                   |
| ---------------- | ----------------------------------- | ---------------------------- |
| `vp dev`         | 启动 dev server（HMR）              | `vite`                       |
| `vp build`       | 生产构建                            | `vite build`                 |
| `vp preview`     | 本地预览构建产物                    | `vite preview`               |
| `vp test`        | 运行测试                            | `vitest`                     |
| `vp check`       | 一次性跑 format / lint / type check | `prettier + eslint + tsc`    |
| `vp check --fix` | 自动修复格式 / lint 问题            | `prettier -w + eslint --fix` |
| `vp pack`        | 打包库                              | `tsup` / `rollup`            |

日常开发循环建议：写代码 → `vp check --fix` → 提交。

## 项目结构

```
src/
├── App.vue                      # 根组件：Naive UI Provider + 顶部导航 + <RouterView>
├── main.ts                      # 入口：样式 / AG Grid 模块 / router 注册
├── env.d.ts                     # .vue 类型 shim
├── assets/
│   └── tailwind.css             # Tailwind v4 入口（可在此用 @theme 定义品牌色）
├── plugins/
│   └── ag-grid.ts               # AG Grid 模块按需注册
├── router/
│   └── index.ts                 # 路由表（动态 import，自动代码分割）
├── views/                       # 页面级组件（按路由组织）
│   ├── HomeView.vue
│   ├── SoilSamplingView.vue
│   └── NotFoundView.vue
└── components/                  # 可复用组件
    └── SoilSamplingGrid.vue     # 土壤采样记录表
```

**约定**：页面级组件放 `views/` 并以 `XxxView.vue` 命名；可被多处复用的部件放 `components/`。

## 路由

- 使用 `createWebHistory`（History 模式），部署时需要配置 **所有路径回落到 `index.html`**（Nginx `try_files`）。
- 路由表全部用 `() => import("...")` 懒加载，Rolldown 会自动为每个 view 切 chunk。
- `<Suspense>` 统一放在 `App.vue` 的 `<RouterView>` 外层，新增路由无需单独包裹。
- 路由 `meta.title` 会通过 `router.afterEach` 自动同步到 `document.title`。

## 样式方案：Tailwind CSS 4 + Naive UI

- **布局 / 间距 / 颜色** → Tailwind 工具类
- **交互组件**（按钮 / 对话框 / 表单 / 消息 / 通知 / 抽屉等）→ Naive UI
- **数据表格** → AG Grid（`themeQuartz` 独立主题，不参与 Tailwind/Naive 体系）

### 自定义主题（Tailwind v4）

v4 不再使用 `tailwind.config.js`，直接在 `src/assets/tailwind.css` 里定义 token：

```css
@import "tailwindcss";

@theme {
  --color-brand-50: #eff6ff;
  --color-brand-500: #2563eb;
  --color-brand-600: #1d4ed8;
  --font-sans: "PingFang SC", "Microsoft YaHei", sans-serif;
}
```

然后在模板里直接用 `bg-brand-500 text-brand-50 font-sans`。建议在 IDE 安装 **Tailwind CSS IntelliSense** 插件获得类名补全。

### Naive UI 命令式 API

`useMessage` / `useDialog` / `useNotification` / `useLoadingBar` 必须在对应 Provider 内部调用。`App.vue` 已在最外层包好 `NConfigProvider + NLoadingBar + NMessage + NDialog + NNotification`，在任意页面 `setup` 里直接用即可：

```ts
import { useMessage } from "naive-ui";
const message = useMessage();
message.success("操作成功");
```

## 构建拆包策略

`vite.config.ts` 里通过 `rolldownOptions.output.manualChunks` 手动分组，生成的 chunk 结构：

| Chunk        | 大概大小（gzip） | 加载时机                 |
| ------------ | ---------------- | ------------------------ |
| `index`      | ~2 kB            | 首屏                     |
| `vue`        | ~10 kB           | 首屏（Vue + vue-router） |
| `naive-ui`   | ~52 kB           | 首屏（Provider）         |
| 各 `XxxView` | <1 kB            | 命中路由时               |
| `ag-grid`    | ~230 kB          | 进入土壤采样页时         |

业务代码改动只会重新生成对应的小 chunk，不影响 `vue` / `naive-ui` / `ag-grid` 的浏览器缓存。

## 关于 `vite` / `vitest` 依赖

`package.json` 里的 `"vite": "catalog:"` 和 `"vitest": "catalog:"` 不是真的 Vite/Vitest —— 通过 `pnpm-workspace.yaml` 的 catalog 重定向到了 `@voidzero-dev/vite-plus-core` 和 `@voidzero-dev/vite-plus-test`。

所以：

- **导入语法** 必须用 `import { defineConfig } from 'vite-plus'` / `import { test } from 'vite-plus/test'`，不要再 `from 'vite'` 或 `from 'vitest'`
- **不要单独装 `vitest` 或 `vite`**，会破坏 catalog

详见 `AGENTS.md`。

## 常见问题

### `vp: 无法识别` / `Cannot find binary path for 'pnpm'`

用 nvm 切换 Node 版本后，上一个 Node 下的全局包会"消失"。在新 Node 下重装一次即可：

```powershell
npm install -g pnpm@10.33.1 vite-plus@latest
```

### `vp --version` 显示 `Tools: vite Not found / vitest Not found ...`

这是 `vp --version` 在查**全局 PATH** 是否有这些工具的独立 CLI。正常情况下这些工具只装在项目本地（`node_modules`），全局没有是符合预期的。实际运行 `vp dev` / `vp build` 会走项目本地依赖，不受影响。

### `EBADENGINE` 警告

说明当前 Node 版本不在 `engines` 允许的范围内。执行 `nvm use` 切到 22 或 24 再试。

### Tailwind preflight 把 Naive UI 按钮背景搞成透明？

目前未出现。如遇到，可在 `src/assets/tailwind.css` 顶部手动 scope preflight：

```css
@layer base {
  @import "tailwindcss/preflight" layer(base);
}
```

或对个别选择器在 Tailwind 层里降权。

### 构建产物偏大（AG Grid）

首屏不会加载 AG Grid（已按路由懒加载），进入表格页时才下载 ~230 kB（gzip）。若要进一步压缩：

- 只注册用到的 AG Grid 模块，避免 `AllCommunityModule` 一把梭
- 如需离线 / 私有化部署之外的场景，可考虑 CDN externals 将 AG Grid 从产物里剥离

# 构建

分两条线：应用用 Vite / Rspack，库用 tsup / tsdown，monorepo 上 turbo + pnpm workspace。写 CLI 脚本的运行时工具见 [运行 TypeScript](/cli/run)。

## 应用构建 {#app-build}

::: tip 同类怎么选
- **体积**：`webpack` 最重，`vite` 与 `@rspack/core` 明显更轻（均不含依赖）。
- **引擎**：`vite` 开发态按需 ESM、生产交给 Rollup；`@rspack/core` 是 Rust 版 webpack，loader / plugin 与 webpack 同一套 API；`webpack` 仍是原生 JS 实现。
- **活跃度**：三者都在活跃迭代，`vite` 生态增长最快，`webpack` 稳定维护。
- **怎么选**：新项目 `vite`；已有 webpack 配置要提速、又不想重写 loader → `@rspack/core`；某个老 loader 没人替代 → 留 `webpack`。
:::

- **`vite`** <a href="https://www.npmjs.com/package/vite" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vite?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vitejs/vite" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vitejs/vite?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 团队出品，开发体验最好，前端项目默认选择（安装 `pnpm add -D vite`）<br>
  示例：`vite build` · [详细示例 →](#d-vite)
- **`@rspack/core`** <a href="https://www.npmjs.com/package/@rspack/core" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@rspack/core?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/web-infra-dev/rspack" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/web-infra-dev/rspack?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  字节的 Rust 版 webpack，兼容 webpack 生态，冷启动明显更快（安装 `pnpm add -D @rspack/core`）<br>
  示例：`new rspack.config(...)` · [详细示例 →](#d-rspack-core)
- **`webpack`** <a href="https://www.npmjs.com/package/webpack" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/webpack?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/webpack/webpack" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/webpack/webpack?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  生态最全的老牌打包器，插件和 loader 基本都能找到（安装 `pnpm add -D webpack webpack-cli`）<br>
  示例：`webpack --config webpack.config.js` · [详细示例 →](#d-webpack)

### `vite` {#d-vite}

```ts
// vite.config.ts —— 库模式
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: { entry: 'src/index.ts', formats: ['es', 'cjs'], fileName: 'index' },
  },
})
```

### `@rspack/core` {#d-rspack-core}

```ts
// rspack.config.mjs
import { defineConfig } from '@rspack/cli'
import { rspack } from '@rspack/core'

export default defineConfig({
  entry: './src/index.ts',
  module: {
    rules: [
      { test: /\.tsx?$/, use: { loader: 'builtin:swc-loader' } },
    ],
  },
  plugins: [new rspack.HtmlRspackPlugin({ template: './index.html' })],
})
```

### `webpack` {#d-webpack}

```js
// webpack.config.js
const path = require('node:path')

module.exports = {
  entry: './src/index.js',
  output: { path: path.resolve(__dirname, 'dist'), filename: '[name].[contenthash].js', clean: true },
  module: {
    rules: [
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      { test: /\.(png|svg)$/, type: 'asset/resource' },
    ],
  },
  optimization: { splitChunks: { chunks: 'all' } },
}
```

## 库构建 {#lib-build}

::: tip 同类怎么选
- **版本状态**：`tsup` 版本稳定、生产可用；`tsdown` 仍在 0.x，API 可能有破坏性变动。
- **引擎**：`tsup` 用 esbuild 出包、d.ts 交给 rollup 生成；`tsdown` 全程 rolldown。
- **产物**：两者默认都是 esm + cjs + d.ts，从 tsup 迁到 tsdown 主要改配置文件名。
- **怎么选**：要稳定版本号、不想被破坏性变更打断 → `tsup`；要 rolldown 的打包速度且接受 0.x 变动 → `tsdown`。
:::

- **`tsup`** <a href="https://www.npmjs.com/package/tsup" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tsup?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/egoist/tsup" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/egoist/tsup?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  esbuild 驱动，一条命令出 ESM / CJS + d.ts，上手最快（安装 `pnpm add -D tsup`）<br>
  示例：`tsup src/index.ts --dts` · [详细示例 →](#d-tsup)
- **`tsdown`** <a href="https://www.npmjs.com/package/tsdown" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tsdown?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/rolldown/tsdown" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/rolldown/tsdown?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Rolldown 驱动，配置基本兼容 tsup，打包更快（安装 `pnpm add -D tsdown`）<br>
  示例：`tsdown` · [详细示例 →](#d-tsdown)

### `tsup` {#d-tsup}

```ts
// tsup.config.ts
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
})
```

### `tsdown` {#d-tsdown}

```ts
// tsdown.config.ts —— 库打包，配置接近 tsup
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['vue'],
})
```

## 底层打包器 {#bundler}

::: tip 同类怎么选
- **实现与插件**：`esbuild` 是 Go，插件 API 是自有模型，esbuild 插件不能直接给 rolldown 用；`rolldown` 是 Rust，API 对齐 Rollup，Rollup 插件能搬过来。
- **输出**：`esbuild` 一次构建出一种 format，要 esm + cjs 得跑两遍；`rolldown` 一次配置可出多格式。
- **版本与体积**：`esbuild` 极轻；`rolldown` 稍大但换来多格式一次输出。两者体积都远小于完整打包器。
- **怎么选**：只做转换 / 压缩、要最快 → `esbuild`；做库打包、还要复用 Rollup 插件 → `rolldown`。
:::

- **`esbuild`** <a href="https://www.npmjs.com/package/esbuild" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/esbuild?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/evanw/esbuild" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/evanw/esbuild?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  极致速度的 Go 打包器，多数现代工具都基于它（安装 `pnpm add -D esbuild`）<br>
  示例：`esbuild.build({ entryPoints: ['src/index.ts'] })` · [详细示例 →](#d-esbuild)
- **`rolldown`** <a href="https://www.npmjs.com/package/rolldown" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/rolldown?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/rolldown/rolldown" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/rolldown/rolldown?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Rust 版 Rollup，未来会和 Vite 深度结合，值得提前了解（安装 `pnpm add -D rolldown`）<br>
  示例：`rolldown({ input: 'src/index.ts' })` · [详细示例 →](#d-rolldown)

### `esbuild` {#d-esbuild}

```ts
import { build } from 'esbuild'

await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outdir: 'dist',
  external: ['vite'],        // 不打包的依赖
  sourcemap: true,
  minify: true,
})
```

### `rolldown` {#d-rolldown}

```ts
// rolldown.config.mjs
import { defineConfig } from 'rolldown'

export default defineConfig({
  input: 'src/index.ts',
  output: { dir: 'dist', format: 'esm', sourcemap: true },
  external: ['node:fs'],
  platform: 'node',
})
```

## monorepo {#monorepo}

::: tip 同类怎么选
- **职责**：`turbo` 与 `nx` 都管任务编排和缓存；`@changesets/cli` 只管版本号与 CHANGELOG，和两者不冲突。
- **额外能力**：`nx` 有项目图、代码生成器与插件体系，体量明显更大；`turbo` 轻得多，配置就是 `turbo.json` 里的 pipeline。
- **活跃度**：三者都在活跃维护，`@changesets/cli` 是发布流程的事实标准之一。
- **怎么选**：只要并行与缓存 → `turbo`；要多项目图、生成器、统一编排 → `nx`；发布流程一律配 `@changesets/cli`。
:::

- **`turbo`** <a href="https://www.npmjs.com/package/turbo" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/turbo?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vercel/turborepo" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vercel/turborepo?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  任务编排 + 缓存，只跑受影响的包，monorepo 提速首选（安装 `pnpm add -D turbo`）<br>
  示例：`turbo run build` · [详细示例 →](#d-turbo)
- **`nx`** <a href="https://www.npmjs.com/package/nx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/nx?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/nrwl/nx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/nrwl/nx?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  能力更全的 monorepo 平台，图计算和插件体系强（安装 `pnpm add -D nx`）<br>
  示例：`nx run-many -t build` · [详细示例 →](#d-nx)
- **`@changesets/cli`** <a href="https://www.npmjs.com/package/@changesets/cli" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@changesets/cli?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/changesets/changesets" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/changesets/changesets?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  多包版本与 changelog 管理，和 pnpm workspace 配合（安装 `pnpm add -D @changesets/cli`）<br>
  示例：`changeset` · [详细示例 →](#d-changesets-cli)

### `turbo` {#d-turbo}

```jsonc
// turbo.json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "dev": { "cache": false, "persistent": true }
  }
}
```

### `nx` {#d-nx}

```jsonc
// project.json —— 每个包一份
{
  "name": "my-lib",
  "targets": {
    "build": {
      "command": "tsup",
      "outputs": ["{projectRoot}/dist"],
      "cache": true
    },
    "test": { "command": "vitest run", "dependsOn": ["build"] }
  }
}

// nx.json —— 仓库级配置，把缓存放到本地
{ "targetDefaults": { "build": { "cache": true } }, "defaultBase": "main" }
```

### `@changesets/cli` {#d-changesets-cli}

```bash
# 初始化（生成 .changeset/config.json）
changeset init

# 改完代码，记录这次改动属于 patch/minor/major
changeset

# 发版时把 changeset 汇总进版本号和 CHANGELOG
changeset version

# 构建后发布到 npm，并打 tag
changeset publish
```

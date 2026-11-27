---
title: 运行 TypeScript
order: 90
---

# 运行 TypeScript

`node src/cli.ts` 直接报 `Unknown file extension ".ts"`——除非你的 Node 版本够新、代码里也没有需要"转换"的语法。三种解法：换运行时（tsx）、装 loader（tsx / ts-node）、预编译（tsc / tsup）。

::: tip 默认选择
`tsx`——开发期直接 `tsx src/cli.ts`，生产用 `tsup` / `tsdown` 打成 JS 再发布。`ts-node` 只在维护老项目时才会遇到。
:::

## 对比

| 方案 | 用法 | 转换方式 | 路径别名 | 启动速度 | 适合 |
|---|---|---|---|---|---|
| `tsx` | `tsx a.ts` / `node --import tsx a.ts` | esbuild，不类型检查 | 读 tsconfig | 快 | 开发、脚本 |
| `ts-node` | `ts-node a.ts` | tsc，可选类型检查 | 读 tsconfig | 慢 | 老项目 |
| `jiti` | `jiti a.ts` | babel 系，运行时 | 部分支持 | 中 | 要在代码里动态加载 TS |
| 原生 | `node a.ts` | 仅剥类型 | 不支持 | 最快 | Node 22+ 的简单脚本 |

关键差异：**`tsx` 只剥类型、不做类型检查**。写错类型它照样跑，类型错误靠 `tsc --noEmit` 或编辑器发现。

## `tsx`

<a href="https://www.npmjs.com/package/tsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tsx?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/privatenumber/tsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/privatenumber/tsx?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add -D tsx
```

```bash
# 三种跑法
tsx src/cli.ts                       # 替代 node
tsx watch src/cli.ts                 # 改文件自动重启
node --import tsx src/cli.ts         # 不换 node，把 tsx 当 loader

# CommonJS 老项目：让 require('./util.ts') 也能用
node -r tsx/cjs src/legacy.cjs

# 脚本和源码的 tsconfig 不同（路径别名不一样）
tsx --tsconfig ./tsconfig.scripts.json src/cli.ts

# 排查"改了没生效"：关缓存
tsx --no-cache src/cli.ts
```

`node --import tsx` 和 `tsx` 的区别：前者保留真实的 node 进程（`process.execPath` 是 node），某些靠 `argv[1]` 判断入口的库更认这个。

::: warning 坑
`tsx watch` 会监听**整个依赖树**，包括 `node_modules` 里被 import 的文件。装依赖时它可能被触发几百次重启，日志刷屏。用 `--ignore` 排除：

```bash
tsx watch --ignore "node_modules/**" --ignore "dist/**" src/cli.ts
```

另一个：`tsx` 不做类型检查，`npm run build` 里如果只有 `tsx`、没有 `tsc --noEmit`，类型错误能一路走到线上。
:::

## 工具里动态加载用户的 TS 配置

这是 `tsx` 最好用的场景——你的 CLI 允许用户写 `tool.config.ts`：

```ts
import { pathToFileURL } from 'node:url'

const config = await import(pathToFileURL('./tool.config.ts').href)
// 没有 tsx 时会报 Unknown file extension ".ts"
// 用 tsx 跑（或 node --import tsx）才能拿到对象，用户的配置还能写类型和注释
```

如果不想要求用户换运行时，用 `jiti` 在**库内部**加载：

```ts
import { createJiti } from 'jiti'

const jiti = createJiti(import.meta.url)
const config = await jiti.import('./tool.config.ts', { default: true })
```

`jiti` 的定位就是"给库作者用的 TS 运行时"，Nuxt、Tailwind 的配置加载都走它。

## `ts-node`

只在维护老项目时用：

```bash
ts-node src/cli.ts
ts-node --swc src/cli.ts        # 用 swc 转换，快很多
```

它的默认行为是**边跑边做类型检查**，所以慢；`--transpile-only` 能提速。ESM 项目里还要配 `--esm` + `tsconfig` 的 `module: nodenext`，配置复杂度明显高于 `tsx`。

## 原生能跑吗

Node 22.6+ 的 `--experimental-strip-types`、Node 23+ 默认支持，能直接 `node a.ts`。但有三个限制：

- 只**剥离**类型，不做转换：`enum`、`namespace`、参数属性（`constructor(private x)`）都会报错
- 不支持 tsconfig 的 `paths` 别名
- 不认 `.ts` 扩展名的相对导入（要写 `./util.ts` 全名）

所以「原生能跑」只适用于：纯类型标注、不用别名、import 写全扩展名的新代码。

## 怎么选

| 情况 | 选择 |
|---|---|
| 开发期跑脚本 / CLI | `tsx` |
| 要在代码里加载用户的 `.ts` 配置 | `tsx` 当运行时，或 `jiti` 当库依赖 |
| 发布成 npm 包 | 别用运行时，用 [库构建](/engineering/build) 打成 JS |
| 维护老 CJS 项目 | `ts-node` 或 `tsx`（`tsx` 更省事） |
| Node 22+、代码简单、零依赖 | 原生 `node a.ts` |

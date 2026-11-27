---
title: 路径匹配
order: 60
---

# 路径匹配

把 `src/**/*.ts` 变成文件列表。三个库的差异不在"能不能匹配"，在**默认值**和**依赖数量**——默认值不同是踩坑重灾区（`dot: false` 会漏掉 `.env`，`onlyFiles` 默认值各不一样）。

::: tip 默认选择
`tinyglobby`——Vite 在用，依赖最少，速度快。需要 stream 或复杂选项用 `fast-glob`；要遵守 `.gitignore` 语义用 `globby`。
:::

## 对比

| 包 | 底层 | 依赖 | 默认忽略 | gitignore | stream | 备注 |
|---|---|---|---|---|---|---|
| `tinyglobby` | fdir + picomatch | 最少 | 无 | 无 | 无 | 仍需 0.x，但已是 Vite 依赖 |
| `fast-glob` | micromatch | 中 | 无 | 无 | 有 | 选项最全 |
| `globby` | fast-glob | 多 | 无 | **有** | 无 | 面向人用的糖 |
| `node:fs` 的 `glob` | 内置 | 0 | 无 | 无 | 无 | Node 22+，实验性 API |

## `tinyglobby`

<a href="https://www.npmjs.com/package/tinyglobby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tinyglobby?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/SuperchupuDev/tinyglobby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/SuperchupuDev/tinyglobby?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add tinyglobby
```

```ts
import { glob, convertPathToPattern } from 'tinyglobby'

const files = await glob(['src/**/*.{ts,tsx}', '!src/**/*.test.ts'], {
  cwd: process.cwd(),
  absolute: true,
  ignore: ['**/node_modules/**'],
})
```

`!` 开头的模式是排除，写在同一个数组里；也可以用 `ignore` 选项，两者等价。

::: warning 坑
Windows 用户传进来的路径带反斜杠，`picomatch` 会把 `\` 当转义符，匹配结果为空。用 `convertPathToPattern()` 转一道再拼模式——这是 `tinyglobby` 专门为此提供的函数。

`absolute: true` 返回绝对路径，默认返回**相对 `cwd` 的路径**。后续 `fs.readFile(p)` 时忘了这点，就会去读进程启动目录以外的位置。
:::

## `fast-glob`

<a href="https://www.npmjs.com/package/fast-glob" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/fast-glob?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/mrmlnc/fast-glob" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/mrmlnc/fast-glob?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add fast-glob
```

```ts
import fg from 'fast-glob'

const entries = await fg('src/**/*.ts', {
  ignore: ['**/*.test.ts', '**/node_modules/**'],
  onlyFiles: true,
  dot: false,
})

// 流式处理超大目录：不把几万个路径一次塞进内存
const stream = fg.stream('src/**/*.ts')
for await (const entry of stream) console.log(entry)
```

需要 `fg.stream` 时只能选它；`tinyglobby` 和 `globby` 都只返回数组。

## `globby`

<a href="https://www.npmjs.com/package/globby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/globby?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/sindresorhus/globby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/globby?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add globby
```

```ts
import { globby } from 'globby'

// 自动遵守 .gitignore，不用手写 ignore 列表
const files = await globby(['**/*.md'], { gitignore: true, cwd: process.cwd() })

// 传目录时自动展开成里面的文件
const all = await globby(['src'], { expandDirectories: true })
```

`gitignore: true` 是它唯一不可替代的能力：自己维护 `ignore: ['node_modules', 'dist', '.next', ...]` 永远会漏，而 `.gitignore` 已经是项目里唯一可信的那份清单。

::: warning 坑
`globby` 从 v12 起是**纯 ESM**，且默认导出变成了具名导出 `{ globby }`。老代码 `const globby = require('globby')` 会直接失败。
:::

## `node:fs` 自带的 `glob`

Node 22 起有 `fs.promises.glob()`，零依赖：

```ts
import { glob } from 'node:fs/promises'

for await (const file of glob('src/**/*.ts', { exclude: (p) => p.includes('test') })) {
  console.log(file)
}
```

还在实验阶段（会打 ExperimentalWarning），API 也还会变。如果你的包已经在 Node 22+ 上跑、并且不想加依赖，可以用；否则等它稳定。

## 怎么选

| 情况 | 选择 |
|---|---|
| 新项目、只要一批文件路径 | `tinyglobby` |
| 要 stream、要复杂 micromatch 选项 | `fast-glob` |
| 想让工具遵守项目的 `.gitignore` | `globby` |
| 零依赖、已在 Node 22+ | 内置 `fs.glob` |
| 要找文件并监听变化 | 不是这个用途，见[文件监听](/cli/watch) |

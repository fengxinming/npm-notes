---
title: 文件与目录
order: 50
---

# 文件与目录

Node 内置的 `fs/promises` 已经够用了，只有一个场景值得装库：**递归拷贝目录 + 确保父目录存在 + 输出 JSON 带缩进**这一套脚手架动作，原生要写七八行。

::: tip 默认选择
`fs-extra`——它把 `fs` 原生 API 全包了一层（可以直接当 `fs` 用），额外补了 `copy` / `move` / `remove` / `ensureDir` / `outputJson`。
:::

## 对比

| 方案 | 递归拷贝目录 | 自动建父目录 | 输出 JSON | 依赖 |
|---|---|---|---|---|
| `node:fs/promises` | 要手写遍历 | 否（`mkdir` 要 `recursive: true`） | 手动 `JSON.stringify` | 0 |
| `fs-extra` | `fs.copy` | `outputFile` / `ensureDir` | `outputJson` | 少 |

如果只做一件小事（读一个文件、写一个字符串），不要为了"统一"而引入 `fs-extra`，原生够了。

## `fs-extra`

<a href="https://www.npmjs.com/package/fs-extra" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/fs-extra?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/jprichardson/node-fs-extra" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/jprichardson/node-fs-extra?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add fs-extra
pnpm add -D @types/fs-extra
```

```ts
import fs from 'fs-extra'

// 拷模板：目标目录不存在会自动创建，已存在会覆盖同名文件
await fs.copy('templates/base', 'my-app', {
  filter: (src) => !src.includes('node_modules'),
})

// 写 JSON：父目录自动创建 + 缩进
await fs.outputJson('my-app/package.json', pkg, { spaces: 2 })

// 读 JSON：文件不存在抛错，不会返回 undefined
const cfg = await fs.readJson('my-app/package.json', { throws: false })

// 删目录（危险操作，路径一定要算准）
await fs.remove('my-app/node_modules')

// 改名 / 移动，跨设备也能用（内部会退化成 copy + remove）
await fs.move('my-app/tmp', 'my-app/src')
```

`fs-extra` 的 promise 版从 v10 起是**默认导出**，`import fs from 'fs-extra'` 直接调 `await fs.copy(...)`；老写法 `import { copy } from 'fs-extra'` 在 ESM 下会报错。

::: warning 坑
**`fs.copy` 不合并目录树，是逐个文件覆盖写**。目标目录里有模板里没有的文件，不会被清掉——反复跑脚手架会出现"改了模板但生成结果还是旧的"这种玄学问题。要干净目录就先 `fs.emptyDir(dest)`。

`fs.remove` 是**递归删除且不进回收站**，路径一旦用变量拼错（`path.join(root, userInput)` 里 `userInput` 是 `..`），直接删到项目外面。用户输入参与路径时，先 `path.resolve` 再做前缀校验。
:::

## 原生写法对照

不值得为下面这些装库：

```ts
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname } from 'node:path'

// 写文件时父目录不存在：原生要自己 mkdir
await mkdir(dirname(file), { recursive: true })
await writeFile(file, content, 'utf-8')

// 读文件不存在时给默认值
const raw = await readFile(file, 'utf-8').catch(() => '{}')
const cfg = JSON.parse(raw)
```

## 怎么选

| 情况 | 选择 |
|---|---|
| 脚手架要拷模板目录 | `fs-extra` |
| 写配置文件要自动建目录 | `fs-extra` 的 `outputJson` |
| 只读写单个文件 | 原生 `fs/promises` |
| 要监听文件变化 | 不是这个用途，见[文件监听](/cli/watch) |
| 要按模式找一批文件 | 见[路径匹配](/cli/glob) |

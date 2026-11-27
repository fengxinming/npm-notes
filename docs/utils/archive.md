---
title: 压缩与解压
order: 110
---

# 压缩与解压

先分清格式，选错库白折腾：

| 格式 | 典型用途 | 浏览器能原生解吗 |
|---|---|---|
| `.tar.gz` / `.tgz` | npm 包、发版制品 | 不能 |
| `.zip` | 给用户下载、Windows 友好 | 不能（要库） |
| `.gz` 单文件 | 日志、单个大文件 | 不能 |
| deflate / gzip（内存） | 接口压缩、存进数据库 | **能**（`CompressionStream`） |

::: tip 默认选择
Node 侧出 `.tar.gz` 用 `tar`；要 `.zip` 且文件不大用 `adm-zip`；两种格式都要、文件又大用 `archiver`。浏览器侧用 `fflate`。
:::

## 对比

| 包 | 格式 | 流式 | 内存占用 | 运行环境 | 依赖 |
|---|---|---|---|---|---|
| `tar` | tar / tar.gz | 有 | 低 | Node | 多 |
| `archiver` | zip / tar | 有 | 低 | Node | 多 |
| `adm-zip` | zip | 无 | **整包进内存** | Node | 0 |
| `fflate` | zip / gzip / deflate | 有 | 低 | 两端 | 0 |

## `tar`

<a href="https://www.npmjs.com/package/tar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tar?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/isaacs/node-tar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/isaacs/node-tar?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add tar
```

```ts
import * as tar from 'tar'

// 打包
await tar.c({ gzip: true, file: 'dist.tgz', cwd: '.' }, ['dist'])

// 解压
await tar.x({ file: 'dist.tgz', cwd: 'output' })

// 只看内容，不落盘（校验制品时用）
await tar.t({ file: 'dist.tgz', onReadEntry: (e) => console.log(e.path) })
```

`tar` 是 npm 自己的依赖，稳定性最有保障。**注意它只做 tar 系，不做 zip。**

::: warning 坑
`cwd` 和传入的路径是**两个独立的东西**：`cwd: '.'` + `['dist']` 打出来的包里是 `dist/...`；`cwd: 'dist'` + `['.']` 打出来是 `./...`。搞错了解压出来会多一层目录，别人装完发现文件都在 `package/dist/dist` 里。

解压外部来的 tar 包时要防**路径穿越**：tar 里的条目名可以是 `../../etc/passwd`。`tar.x` 有 `preservePaths: false`（默认）会做过滤，别手动关掉它。
:::

## `adm-zip`

<a href="https://www.npmjs.com/package/adm-zip" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/adm-zip?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/cthackers/adm-zip" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cthackers/adm-zip?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add adm-zip
```

```ts
import AdmZip from 'adm-zip'

const zip = new AdmZip()
zip.addLocalFolder('dist')          // 整个目录塞进去
zip.addLocalFile('README.md')
zip.writeZip('dist.zip')            // 同步写盘

// 解压
new AdmZip('dist.zip').extractAllTo('output', true)   // 第二参 = 覆盖

// 内存里读某个条目，不落盘
const data = zip.getEntry('package.json')?.getData().toString()
```

API 全是同步的，脚本里最省事。代价是**整包读进内存**：打 500 MB 的目录会直接 OOM。

::: warning 坑
`addLocalFolder('dist')` 会把 `dist` 里的内容放在压缩包**根目录**（不含 `dist` 这一层）；想保留这层要写 `addLocalFolder('dist', 'dist')`。

`extractAllTo` 也有路径穿越风险，且**老版本不会校验条目路径**。解压不可信来源的 zip 前先遍历 `zip.getEntries()` 检查有没有 `..`。
:::

## `archiver`

<a href="https://www.npmjs.com/package/archiver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/archiver?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/archiverjs/node-archiver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/archiverjs/node-archiver?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5 mr-1"></a>

```bash
pnpm add archiver
```

```ts
import archiver from 'archiver'
import { createWriteStream } from 'node:fs'

const output = createWriteStream('release.zip')
const archive = archiver('zip', { zlib: { level: 9 } })

output.on('close', () => console.log(`${archive.pointer()} 字节`))
archive.on('warning', (err) => { if (err.code !== 'ENOENT') throw err })
archive.on('error', (err) => { throw err })

archive.pipe(output)
archive.directory('dist', false)          // false = 不要 dist 这层
archive.file('README.md', { name: 'README.md' })
await archive.finalize()                  // 必须等这个，否则文件是半截的
```

流式写出，内存占用跟目录大小无关。

::: warning 坑
`finalize()` 返回的 promise resolve 只表示**数据流结束**，不代表文件已落盘。要等 `output.on('close')`，否则紧接着 `fs.stat` 会拿到不完整的大小。这是最常被忽略的一处异步边界。
:::

## `fflate`

浏览器里要打 zip（比如把用户选的多个文件打包下载）：

```ts
import { zipSync, strToU8 } from 'fflate'

const zipped = zipSync({
  'readme.txt': strToU8('hello'),
  'data.json': strToU8(JSON.stringify(payload)),
})
// zipped 是 Uint8Array，直接做成 Blob 下载
const url = URL.createObjectURL(new Blob([zipped], { type: 'application/zip' }))
```

零依赖、两端可用、体积小，比 `jszip` 快一个量级。大数据量用它的异步版本 `zip()`，别用 `zipSync` 卡主线程。

## 怎么选

| 情况 | 选择 |
|---|---|
| 发 npm 包 / 发版制品（tar.gz） | `tar` |
| 给用户下载 zip，文件不大 | `adm-zip` |
| 打大目录、要 zip 又要 tar | `archiver` |
| 浏览器里打包文件 | `fflate` |
| 只要压缩一个 Buffer 存起来 | 原生 `zlib.gzipSync`，不用装库 |

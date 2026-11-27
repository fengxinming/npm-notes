---
title: 文件监听
order: 70
---

# 文件监听

`tool dev --watch` 背后就是这件事：某个文件改了 → 重跑构建。看上去简单，实际是**最容易上线后发现"改了没反应"**的一块。

::: tip 默认选择
`chokidar`——跨平台行为最一致，Vite、webpack、nodemon 都在用。要极致性能且能接受原生依赖，用 `@parcel/watcher`。
:::

## 对比

| 方案 | 实现 | 跨平台一致性 | 依赖 | 备注 |
|---|---|---|---|---|
| `node:fs.watch` | 系统 API 薄封装 | 差（macOS/Windows/Linux 事件不同） | 0 | 不能递归（Linux）、会漏事件 |
| `chokidar` | 封装 + 轮询兜底 | 好 | 中 | 生态默认选择 |
| `@parcel/watcher` | 原生（Rust/C++） | 好 | 原生模块 | 极快，需预编译产物 |

## `chokidar`

<a href="https://www.npmjs.com/package/chokidar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/chokidar?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/paulmillr/chokidar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/paulmillr/chokidar?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add chokidar
```

```ts
import chokidar from 'chokidar'

const watcher = chokidar.watch('src', {
  ignored: /node_modules/,
  ignoreInitial: true,              // 启动时不把已有文件当成 add 事件
  awaitWriteFinish: {               // 等文件写完再触发，避免读到半截内容
    stabilityThreshold: 100,
    pollInterval: 20,
  },
})

watcher
  .on('add', (p) => rebuild(p))
  .on('change', (p) => rebuild(p))
  .on('unlink', (p) => rebuild(p))
  .on('error', (err) => console.error(err))

process.on('SIGINT', async () => {
  await watcher.close()
  process.exit(0)
})
```

::: warning 坑
**chokidar v4 移除了 glob 支持**。`chokidar.watch('src/**/*.ts')` 在 v3 能用，v4 会把它当成一个字面路径、匹配不到任何文件，而且**不报错**——表现就是"监听完全没反应"。v4 里要么监听目录再用 `ignored` 过滤，要么自己用 [glob](/cli/glob) 算出文件列表再传给 `watch(files)`。

第二个坑：编辑器保存文件常常是"先写临时文件再 rename"，会同时触发 `unlink` + `add`。只看 `change` 事件会漏掉一整类编辑（VS Code 的某些保存模式就是这样）。三类事件都处理，或者做防抖合并。
:::

## `@parcel/watcher`

<a href="https://www.npmjs.com/package/@parcel/watcher" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@parcel/watcher?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/parcel-bundler/watcher" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/parcel-bundler/watcher?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```ts
import { subscribe } from '@parcel/watcher'

const subscription = await subscribe('src', (err, events) => {
  if (err) throw err
  for (const e of events) console.log(e.type, e.path)   // create / update / delete
})

await subscription.unsubscribe()
```

原生实现，几万个文件的仓库下 CPU 占用明显低于 chokidar。

::: warning 坑
它带原生模块，需要对应平台的预编译产物。`pnpm` + 某些 Node 版本组合（尤其是刚发布的 Node 大版本）装不上或加载失败时会报 `Cannot find module ... .node`。CI/Docker 里用 alpine 镜像（musl）也常撞这个。接受不了就退回 chokidar。
:::

## 防抖是必须的

一次保存能触发三四个事件，直接 `rebuild()` 会并行跑四次构建、抢同一份输出目录。标准写法：

```ts
let timer: NodeJS.Timeout | undefined

function schedule(path: string) {
  clearTimeout(timer)
  timer = setTimeout(() => rebuild(path), 80)
}
```

用 `p-queue` 的 `concurrency: 1` 也行，能保证同一时刻只有一个构建在跑，还能排掉中间态。

## 怎么选

| 情况 | 选择 |
|---|---|
| 通用场景、要稳 | `chokidar` |
| 大仓库、性能敏感、能接受原生模块 | `@parcel/watcher` |
| 只监听一个文件、跑在 Linux | 原生 `fs.watch` 够用 |
| 只是不想手动重启 node | 别自己写，用 `tsx watch`（见[运行 TypeScript](/cli/run)）或 `nodemon` |

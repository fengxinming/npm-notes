---
title: 时长与容量
order: 60
---

# 时长与容量

把"人能读的字符串"和"机器要的数字"互相转换。都是极小工具，装两三个也不占体积。

::: tip 默认选择
配置里的超时、TTL → `ms`；上传限制、日志体积 → `bytes` 或 `pretty-bytes`（只格式化时选后者）。
:::

## 对比

| 包 | 方向 | 依赖 | 体积 | 什么时候用 |
|---|---|---|---|---|
| `ms` | `"2h"` ↔ `7200000` | 0 | 极小 | 环境变量、超时、缓存 TTL |
| `bytes` | 字节 ↔ `"1.5 MB"`，双向 | 0 | 小 | 上传限制、既要解析又要显示 |
| `pretty-bytes` | 数字 → `"1.34 kB"`，单向 | 0 | 小 | 只做展示 |

`bytes` 和 `pretty-bytes` 的区别：前者能 `parse('5MB')` 反解，后者只格式化、但对小数位和单位更讲究。

## `ms`

<a href="https://www.npmjs.com/package/ms" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ms?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/vercel/ms" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vercel/ms?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add ms
```

```ts
import ms from 'ms'

ms('2h')                    // 7200000
ms('10m')                   // 600000
ms(7200000)                 // '2h'
ms(7200000, { long: true }) // '2 hours'

// 环境变量里的超时直接给 setTimeout 用
const timeout = ms(process.env.REQUEST_TIMEOUT ?? '30s')
await fetch(url, { signal: AbortSignal.timeout(timeout) })
```

::: warning 坑
只认 `h/m/s/ms/d/w/y` 这些单位，**`'1min'` 返回 `undefined`**，`setTimeout(fn, undefined)` 会立即执行——配置写错时很难排查。
:::

## `bytes`

<a href="https://www.npmjs.com/package/bytes" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/bytes?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/visionmedia/bytes.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/visionmedia/bytes.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add bytes
```

```ts
import bytes from 'bytes'

bytes(1048576)                      // '1MB'
bytes(1536, { unitSeparator: ' ' }) // '1.5 KB'
bytes.parse('1MB')                  // 1048576
bytes.format(1024 ** 3)             // '1GB'

// 上传前拦一刀，提示写成人能读的单位
const limit = bytes.parse('5MB')
if (file.size > limit) throw new Error(`文件不能超过 ${bytes(limit)}`)
```

::: warning 坑
默认 1024 进制，但显示成 `KB` 而不是 `KiB`；要和操作系统的 `1.5 MB`（1000 进制）对齐，得自己换算，别前后端各写一套。
:::

## `pretty-bytes`

<a href="https://www.npmjs.com/package/pretty-bytes" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pretty-bytes?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/sindresorhus/pretty-bytes" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/pretty-bytes?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add pretty-bytes
```

```ts
import prettyBytes from 'pretty-bytes'

prettyBytes(1337)                  // '1.34 kB'
prettyBytes(1337, { binary: true }) // '1.31 KiB'
prettyBytes(1024 ** 3 * 2.5)       // '2.5 GB'
```

::: warning 坑
默认按 1000 进制（`kB`），要 1024 进制必须显式 `binary: true`。另外它只格式化，不能反解，别拿它做上传校验。
:::

## 怎么选

| 需求 | 选择 |
|---|---|
| 超时、TTL 写成 `30s` | `ms` |
| 上传限制，既要解析又要显示 | `bytes` |
| 纯展示文件大小 | `pretty-bytes` |
| 前后端都要解析同一份单位 | 统一用 `bytes`，别混 |

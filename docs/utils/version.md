---
title: 版本号
order: 70
---

# 版本号

解析、比较、判断区间、自增。写 CLI、做依赖检查、给用户提示"版本过低"时用得上。

::: tip 默认选择
要完整能力（解析 + 区间 + 自增 + coerce）→ `semver`；只做比较和区间判断、想更轻 → `compare-versions`。
:::

## 对比

| 包 | 能力 | 依赖 | 体积 | 什么时候用 |
|---|---|---|---|---|
| `semver` | 解析、比较、区间、`inc`、`coerce` | 0 | 中 | 默认，功能全 |
| `compare-versions` | 只比较与区间判断 | 0 | 小 | 只要"哪个更新" |

## `semver`

<a href="https://www.npmjs.com/package/semver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/semver?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/npm/node-semver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/npm/node-semver?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

npm 自己就在用它，语义最标准。

```bash
pnpm add semver
pnpm add -D @types/semver
```

```ts
import semver from 'semver'

semver.satisfies('1.2.3', '^1.0.0')   // true
semver.gt('1.2.4', '1.2.3')           // true
semver.inc('1.2.3', 'minor')          // '1.3.0'
semver.coerce('v2')                   // SemVer { version: '2.0.0' }
semver.minVersion('^1.2.3')           // '1.2.3'

// 常见用法：按 engines 拦掉不兼容的 Node 版本
if (!semver.satisfies(process.version, '>=20.12')) {
  throw new Error(`需要 Node >=20.12，当前 ${process.version}`)
}
```

::: warning 坑
`'1.2.3'` 和 `'=1.2.3'` 等价，`~1.2.3` 才限定到 `1.2.x`；`^0.2.3` 只允许 `0.2.x`（0.x 的次版本视为不兼容）。预发布版本（`1.0.0-beta.1`）默认不满足任何普通区间，要显式写 `includePrerelease`。
:::

## `compare-versions`

<a href="https://www.npmjs.com/package/compare-versions" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/compare-versions?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a>

只做比较，API 更直白。

```bash
pnpm add compare-versions
```

```ts
import { compare, satisfies, validate } from 'compare-versions'

compare('1.2.3', '1.2.4')          // -1
satisfies('1.2.3', '^1.0.0')       // true
validate('1.2.3')                  // true
```

::: warning 坑
没有 `inc` / `coerce`，不能做版本自增，也不能把 `v2` 这种不规范的字符串规范化——发版脚本还是得用 `semver`。
:::

## 怎么选

| 需求 | 选择 |
|---|---|
| 判断 Node / 依赖版本是否满足 | `semver` |
| 发版时自增版本号 | `semver` 的 `inc` |
| 只有"谁更新"的比较 | `compare-versions` |
| 区间语义要和 npm 完全一致 | `semver` |

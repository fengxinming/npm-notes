---
title: 类型工具
order: 10
---

# 类型工具

> 运行时校验（zod / valibot / arktype / yup）已独立成页：[运行时校验](/utils/validation)。本页只讲**编译期**的 TS 类型工具。

- **`type-fest`** <a href="https://www.npmjs.com/package/type-fest" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/type-fest?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/type-fest" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/type-fest?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  社区维护的类型集合：`CamelCase`、`Simplify`、`PartialDeep` 等（安装 `pnpm add -D type-fest`）<br>
  示例：`CamelCase<'foo-bar'>` · [详细示例 →](#d-type-fest)
- **`ts-pattern`** <a href="https://www.npmjs.com/package/ts-pattern" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ts-pattern?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/gvergnaud/ts-pattern" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/gvergnaud/ts-pattern?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  类型安全的模式匹配，替代又长又乱的 switch，漏分支编译期就报错（安装 `pnpm add ts-pattern`）<br>
  示例：`match(x).with(...).exhaustive()` · [详细示例 →](#d-ts-pattern)

## `type-fest` {#d-type-fest}

```ts
import type { CamelCase, PartialDeep } from 'type-fest'

type Keys = CamelCase<'foo-bar' | 'foo_baz'> // 'fooBar' | 'fooBaz'
type Draft = PartialDeep<{ a: { b: number } }> // 深层都可选
```

## `ts-pattern` {#d-ts-pattern}

```ts
import { match } from 'ts-pattern'

const text = match(status)
  .with('loading', () => '加载中')
  .with('error', () => '出错了')
  .with('success', () => '完成')
  .exhaustive()
```

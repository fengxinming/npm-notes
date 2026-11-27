---
title: 类名拼接
order: 40
---

# 类名拼接

这里有两类东西，**不是三选一**：`clsx` 和 `classnames` 互相替代；`tailwind-merge` 是搭档，负责解决 Tailwind 类冲突。实际项目里通常是 `clsx` + `tailwind-merge` 一起用。

::: tip 默认选择
`clsx` 拼条件类名；用 Tailwind 就再加 `tailwind-merge`，封一个 `cn()` 统一入口。
:::

## 对比

| 包 | 职责 | 依赖 | 体积 | 维护 | 什么时候用 |
|---|---|---|---|---|---|
| `clsx` | 条件拼接 class 字符串 | 0 | 极小 | 稳定 | 默认选择 |
| `classnames` | 同上，老牌实现 | 0 | 略大 | 稳定 | 老项目已有调用 |
| `tailwind-merge` | 合并冲突的 Tailwind 类 | 0 | 中 | 活跃 | 和 `clsx` 搭配 |

## `clsx`

<a href="https://www.npmjs.com/package/clsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/clsx?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/lukeed/clsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lukeed/clsx?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

条件拼接 className，React / Vue 通用。字符串、对象、数组三种写法可以混用。

```bash
pnpm add clsx
```

```ts
import clsx from 'clsx'

const cls = clsx(
  'btn',
  size && `btn-${size}`,
  { 'is-active': active, 'is-disabled': disabled },
  ['mt-2', className],
)

// 常见场景：给第三方组件透传 class，同时保留自己的样式
const inputCls = clsx('w-full rounded border', { 'border-red-500': !!error }, attrs.class)
```

::: warning 坑
它只拼字符串，**不做去重**。`clsx('p-2', 'p-4')` 会得到 `"p-2 p-4"`，谁生效取决于 CSS 顺序——这正是需要 `tailwind-merge` 的地方。
:::

## `classnames`

<a href="https://www.npmjs.com/package/classnames" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/classnames?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/JedWatson/classnames" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/JedWatson/classnames?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

API 和 `clsx` 几乎一致，历史更久、存量代码更多。

```bash
pnpm add classnames
```

```ts
import classNames from 'classnames'

classNames('btn', { active }, ['mt-2'])
classNames('a', { b: true })   // 'a b'
```

::: warning 坑
新项目没必要选它：功能相同但体积略大、也没有 `clsx` 的类型推导细。只有在老代码里已经到处是 `classNames(...)` 时才保留。
:::

## `tailwind-merge`

<a href="https://www.npmjs.com/package/tailwind-merge" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tailwind-merge?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/dcastil/tailwind-merge" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/tailwind-merge?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

解决"同一个属性被写了两次"的冲突，**保留后者**。它理解 Tailwind 的语义，不是简单去重。

```bash
pnpm add tailwind-merge
```

```ts
import { twMerge } from 'tailwind-merge'

twMerge('p-2 p-4')                 // 'p-4'
twMerge('text-red-500 text-blue-500')  // 'text-blue-500'
twMerge('px-2 py-1 px-4')          // 'py-1 px-4'
```

**标准组合**——所有组件库都该有这个入口：

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 使用：外部传进来的 className 能覆盖组件默认样式
<div className={cn('p-2 text-sm', className)} />
```

::: warning 坑
`tailwind-merge` **不处理自定义类**（比如 `.btn-primary`），它只认 Tailwind 的原子类语法。项目里如果有大量自定义 CSS 类，得配置 `extendTailwindMerge`，否则外传的 `btn-lg` 会被当成未知类保留下来。
:::

## 怎么选

| 情况 | 选择 |
|---|---|
| 无 Tailwind，只拼条件类名 | `clsx` |
| 有 Tailwind | `clsx` + `tailwind-merge`，封 `cn()` |
| 老项目已有 `classnames` | 保留，不必换 |
| 需要合并自定义类 | `extendTailwindMerge` 配置后再用 |

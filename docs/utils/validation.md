---
title: 运行时校验
order: 50
---

# 运行时校验

TS 类型编译后就消失了。接口入参、表单值、配置文件这些**外部输入**必须在运行时验一遍，否则脏数据会一路穿到数据库。

::: tip 默认选择
`zod`——生态最广，表单库、OpenAPI、tRPC 都有现成适配。包体敏感选 `valibot`，想用 TS 语法直接写规则选 `arktype`。
:::

## 对比

| 包 | 写法 | 依赖 | 体积 | 生态 | 什么时候用 |
|---|---|---|---|---|---|
| `zod` | 链式 builder | 0 | 中 | 最大 | 默认选择 |
| `valibot` | 函数式，每条规则单独入口 | 0 | 小 | 增长中 | 前端包体敏感 |
| `arktype` | 直接写 TS 类型语法 | 少量 | 小 | 较小 | 追求解析性能 |
| `yup` | 链式，异步校验 | 有 | 中 | 老牌 | Formik 项目、存量代码 |

## `zod`

<a href="https://www.npmjs.com/package/zod" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/zod?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/colinhacks/zod" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/colinhacks/zod?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add zod
```

```ts
import { z } from 'zod'

const User = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  age: z.number().int().positive().optional(),
})

type User = z.infer<typeof User>   // 类型从 schema 推出来，不用写两遍

const data = User.parse(payload)          // 不合法直接抛 ZodError
const result = User.safeParse(input)      // 想自己处理错误用这个
if (!result.success) console.log(result.error.issues)
```

::: warning 坑
`parse` 抛出的 `ZodError` 里，错误在 `error.issues` 而不是 `error.errors`（v4 改过），照着老博客写会拿到 `undefined`。

另外 `.optional()` 和 `.default()` 语义不同：前者允许 `undefined` 但不给值，后者会补默认值——接口字段想"缺省即默认"必须用 `.default()`。
:::

## `valibot`

<a href="https://www.npmjs.com/package/valibot" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/valibot?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/open-circle/valibot" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/open-circle/valibot?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add valibot
```

```ts
import * as v from 'valibot'

const User = v.object({
  name: v.pipe(v.string(), v.minLength(1)),
  age: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  email: v.pipe(v.string(), v.email()),
})

type User = v.InferOutput<typeof User>

const data = v.parse(User, input)
const result = v.safeParse(User, input)
if (!result.success) console.log(result.issues)
```

::: warning 坑
校验规则**必须用 `v.pipe()` 串起来**，不能像 zod 那样 `.minLength()` 直接挂。写成 `v.minLength(v.string(), 1)` 虽然也能跑，但组合多个规则时会丢掉类型推导。
:::

## `arktype`

<a href="https://www.npmjs.com/package/arktype" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/arktype?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/arktypeio/arktype" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/arktypeio/arktype?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add arktype
```

```ts
import { type } from 'arktype'

const User = type({
  name: 'string>0',
  age: 'number.integer>=0',
  'email?': 'string.email',
})

const user = User.assert(input)   // 不合法抛 ArkErrors
const maybe = User(input)         // 返回 { data } 或 { problems }
if (maybe instanceof type.errors) console.log(maybe.summary)
```

::: warning 坑
schema 是字符串字面量，**写错了 TS 也不会报**，只有运行时才炸。而且它对 TS 版本和 `strict` 配置敏感，老项目里类型推导经常退化成 `any`。
:::

## `yup`

<a href="https://www.npmjs.com/package/yup" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/yup?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/jquense/yup" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/jquense/yup?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```ts
import * as yup from 'yup'

const schema = yup.object({
  name: yup.string().required('必填'),
  age: yup.number().integer().positive().optional(),
})

const data = await schema.validate(input, { abortEarly: false })
```

::: warning 坑
`validate()` 是异步的，忘了 `await` 会拿到 Promise 而不是数据；`abortEarly` 默认 `true`，只报第一个错，表单要一次显示全部错误必须显式关掉。
:::

## 怎么选

| 情况 | 选择 |
|---|---|
| 新项目，要接表单 / OpenAPI / tRPC | `zod` |
| 前端包体敏感，规则自己写 | `valibot` |
| 类型定义想和校验规则写成同一份 | `arktype` |
| 已经在用 Formik | `yup` |
| 只校验一两个字段 | 手写 `if`，别装库 |

---
title: 工具函数
order: 10
---

# 工具函数

数组、对象、字符串的日常处理。这一层的关键不是"功能多"，而是**按需引入后实际进包多少**。

::: tip 默认选择
新项目用 `es-toolkit`；已有大量 `lodash` 代码就留 `lodash-es`；异步重试与并发用 `radash`。三者别混用，同一个函数只从一个库引。
:::

## 对比

| 包 | 定位 | 依赖 | 体积 | 维护 | 什么时候用 |
|---|---|---|---|---|---|
| `es-toolkit` | lodash 的现代重写，单函数引入 | 0 | 小，按引入量算 | 活跃 | 新项目默认 |
| `lodash-es` | 函数面最全，含深比较 / 深拷贝 | 0 | 中，按引入量算 | 稳定 | 老代码、需要 `isEqual` / `cloneDeep` |
| `radash` | 异步与错误处理为主线 | 0 | 最小 | 较慢 | `tryit` / `retry` / `parallel` |

三者的差别不在"谁函数多"，而在**边界**：`es-toolkit` 没有深比较和深拷贝，`radash` 的集合函数只是附带，`lodash-es` 什么都有但冷门函数也只有它有。

## `es-toolkit`

<a href="https://www.npmjs.com/package/es-toolkit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/es-toolkit?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/toss/es-toolkit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/toss/es-toolkit?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

`chunk` / `groupBy` / `debounce` / 命名转换都有，单函数按需引入。老代码迁移用 `es-toolkit/compat` 平替。

```bash
pnpm add es-toolkit
```

```ts
import { chunk, debounce, groupBy, camelCase } from 'es-toolkit'

// 列表分页：接口只要一页，前端先切好
const pages = chunk(rows, 20)

// 按类型分组渲染
const byType = groupBy(files, (f) => f.type)

// 搜索框防抖，卸载前记得 cancel（否则组件销毁后仍会触发）
const search = debounce((kw: string) => api.search(kw), 300)
onBeforeUnmount(() => search.cancel())

// 命名转换：接口 snake_case 转前端 camelCase
const key = camelCase('order_id')   // 'orderId'

// 兼容老写法：import { get } from 'es-toolkit/compat'
```

::: warning 坑
`es-toolkit` 主包**没有** `isEqual`、`cloneDeep`。判断表单是否改动、做撤销栈这类需求，要么走 `es-toolkit/compat`，要么直接用 `lodash-es`，别自己手写深比较。
:::

## `lodash-es`

<a href="https://www.npmjs.com/package/lodash-es" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lodash-es?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/lodash/lodash" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lodash/lodash?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

函数覆盖最全，和现有 lodash 代码零改动。

```bash
pnpm add lodash-es
```

```ts
import { cloneDeep, debounce, get, isEqual, pick } from 'lodash-es'

// 深路径读取，缺字段时给默认值，不用写一长串 ?.
const city = get(order, 'address.city', '未知')

// 编辑表单的草稿：和原始数据深比较判断是否有改动
const dirty = !isEqual(draft, original)

// 撤销/重做：编辑前深拷贝一份，避免引用被改
const snapshot = cloneDeep(form)

// 只取要提交的字段，多余字段不进请求体
const payload = pick(form, ['buyer', 'amount', 'remark'])
```

::: warning 坑
必须是 `lodash-es` 而不是 `lodash`。后者是 CommonJS，tree-shaking 基本失效；`import _ from 'lodash'` 会把整个库打进包。
:::

## `radash`

<a href="https://www.npmjs.com/package/radash" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/radash?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/rayepps/radash" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/rayepps/radash?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

偏异步和错误处理：`tryit` 免 try/catch 拿元组，`parallel` 并发收口，`retry` 直接重试。

```bash
pnpm add radash
```

```ts
import { parallel, retry, tryit } from 'radash'

// 不想写 try/catch 的地方：拿 [err, data]，err 为 null 表示成功
const [err, user] = await tryit(api.getUser)(id)
if (err) return toast(err.message)

// 三件事并发，任意一件失败整体 reject
const [users, posts, tags] = await parallel([
  () => api.users(),
  () => api.posts(),
  () => api.tags(),
])

// 网络抖动：最多重试 3 次，每次间隔指数退避
await retry({ times: 3, delay: (i) => 200 * 2 ** i }, () => api.sync())

// 注意：radash 的 tryit 会吞掉异常栈的原始抛点，排查线上问题不要只依赖它
```

## 怎么选

| 你的情况 | 选择 |
|---|---|
| 新项目，只用到 `chunk` / `groupBy` / `debounce` / 命名转换 | `es-toolkit` |
| 需要 `isEqual` / `cloneDeep` / `get` 深路径 | `lodash-es` |
| 需要 `retry` / `parallel` / `tryit` | `radash` |
| 从 lodash 迁移，但不想改调用点 | `es-toolkit/compat` |

---
title: ID 生成
order: 30
---

# ID 生成

选型只看两个问题：**要不要按时间排序**、**要不要暴露给用户**。

::: tip 默认选择
前端临时 key、分享码 → `nanoid`；数据库主键、要和别的系统对齐 → `uuid` v7；既要短又要能排序 → `ulid`。
:::

## 对比

| 包 | 形态 | 长度 | 可按时间排序 | 依赖 | 什么时候用 |
|---|---|---|---|---|---|
| `nanoid` | 随机短码，URL 安全 | 默认 21，可调 | 否 | 0 | 前端 key、短链、业务单号 |
| `uuid` | RFC 4122 标准格式 | 36（含短横线） | v7 可以 | 0 | 数据库主键、跨系统交换 |
| `ulid` | Crockford Base32 | 26 | 是 | 0 | 要短又要能排序的主键 |
| `cuid2` | 哈希式随机串 | 默认 24 | 否 | 0 | 对外暴露、防猜测 |

## `nanoid`

<a href="https://www.npmjs.com/package/nanoid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/nanoid?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/ai/nanoid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ai/nanoid?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

短随机 ID，URL / 文件名安全。

```bash
pnpm add nanoid
```

```ts
import { customAlphabet, nanoid } from 'nanoid'

const id = nanoid()          // 21 位，默认字符集
const short = nanoid(10)     // 短一点的分享码

// 业务单号：纯数字、固定长度，别用随机字母
const orderNo = customAlphabet('0123456789', 12)()
```

::: warning 坑
`nanoid` 默认字符集含 `-` 和 `_`，放进 URL path 没问题，但放进某些只认字母数字的老系统会挂；需要的话用 `customAlphabet` 收窄。另外它**不保证唯一**，高并发写库必须靠数据库唯一索引兜底。
:::

## `uuid`

<a href="https://www.npmjs.com/package/uuid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/uuid?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/uuidjs/uuid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/uuidjs/uuid?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

标准 UUID。要进数据库主键、要和其他系统对齐格式时用它。

```bash
pnpm add uuid
```

```ts
import { v4 as uuidv4, v7 as uuidv7, validate, version } from 'uuid'

const id = uuidv4()        // 纯随机，最通用
const orderId = uuidv7()   // 时间有序，做主键时索引不碎片

validate('6ba7b810-9dad-11d1-80b4-00c04fd430c8')   // true
version('6ba7b810-9dad-11d1-80b4-00c04fd430c8')    // 1
```

::: warning 坑
做主键就用 **v7 不要 v4**。v4 完全随机，B+ 树索引会被随机写入打散，数据量大后插入性能明显下降；v7 把时间戳放在前缀，写入是顺序追加。同一毫秒内 v7 会加随机位保证单调递增。
:::

## `ulid`

<a href="https://www.npmjs.com/package/ulid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ulid?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/ulid/javascript" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ulid/javascript?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

26 位、Crockford Base32、大小写不敏感，前 10 位是时间戳，所以**字符串排序 = 时间排序**。

```bash
pnpm add ulid
```

```ts
import { monotonicFactory, ulid } from 'ulid'

const id = ulid()                       // '01ARZ3NDEKTSV4RRFFQ69G5FAV'
const next = monotonicFactory()         // 同毫秒内保证递增
next(); next()
```

::: warning 坑
`ulid()` 在同一毫秒内**不保证递增**，高并发下顺序会乱；要严格单调用 `monotonicFactory()`。它比 uuid 短，但生态和数据库原生支持不如 uuid 广。
:::

## `cuid2`

<a href="https://www.npmjs.com/package/@paralleldrive/cuid2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@paralleldrive/cuid2?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a>

默认 24 位，**不含时间戳**，所以不会泄露创建时间，也更难被枚举。

```bash
pnpm add @paralleldrive/cuid2
```

```ts
import { createId, isCuid } from '@paralleldrive/cuid2'

const id = createId()        // 24 位
isCuid(id)                   // true
```

::: warning 坑
没有时间前缀，所以**不能按 ID 排序**，分页还是得靠创建时间字段。适合"对外暴露但不能透露业务量"的场景（订单号、邀请码）。
:::

## 怎么选

| 需求 | 选择 |
|---|---|
| 前端列表 key、临时 ID | `nanoid` |
| 数据库主键，要顺序写入 | `uuid` v7 或 `ulid` |
| 要和第三方系统交换 ID | `uuid` v4 |
| 对外暴露、不想泄露创建时间 | `cuid2` |
| 要人能读的业务单号 | `nanoid` 的 `customAlphabet` |

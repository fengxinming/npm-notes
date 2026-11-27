---
title: 日期时间
order: 20
---

# 日期时间

四个库解决的是同一件事，但**写法范式完全不同**：链式对象、纯函数、基于 `Intl` 的不可变对象、以及一个已经停止演进的老家伙。

::: tip 默认选择
界面格式化、相对时间 → `dayjs`；区间与边界计算 → `date-fns`；跨时区业务 → `luxon`。`moment` 只在老项目里留着，新代码不要再引入。
:::

## 对比

| 包 | 范式 | 依赖 | 体积 | 维护 | 什么时候用 |
|---|---|---|---|---|---|
| `dayjs` | 链式对象，插件扩展 | 0 | 极小 | 活跃 | 格式化、相对时间、时区转换 |
| `date-fns` | 纯函数，不可变 | 0 | 按引入量算 | 活跃 | 区间、月份边界、多语言 |
| `luxon` | `Intl` 封装，不可变 | 0 | 中 | 活跃 | 跨时区排期、时长运算 |
| `moment` | 可变对象，全量打包 | 0 | 大 | 维护模式 | 只在存量项目 |

## `dayjs`

<a href="https://www.npmjs.com/package/dayjs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/dayjs?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/iamkun/dayjs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/iamkun/dayjs?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

本体极小，能力靠插件 `extend` 补。API 和 moment 基本一致，迁移成本最低。

```bash
pnpm add dayjs
```

```ts
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import 'dayjs/locale/zh-cn'

// 插件必须注册，否则 fromNow / timezone 不存在
dayjs.extend(relativeTime)
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale('zh-cn')

dayjs('2026-11-01').fromNow()          // '23 天前'
dayjs().add(7, 'day').format('YYYY-MM-DD')

// 跨时区：服务器存 UTC，展示时转本地
dayjs.utc('2026-11-23T10:00:00Z').tz('Asia/Shanghai').format('MM-DD HH:mm')
```

::: warning 坑
`dayjs('abc')` 不会抛错，要显式 `isValid()` 判断，否则页面上会出现 `Invalid Date`。另外 `dayjs` 对象是**可变**的，`d.add(1, 'day')` 返回新对象但插件生态里有些方法会改原对象，存进 state 前先 `.clone()`。
:::

## `date-fns`

<a href="https://www.npmjs.com/package/date-fns" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/date-fns?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/date-fns/date-fns" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/date-fns/date-fns?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

纯函数、每个函数单独 import、全部不可变。区间与边界函数最全。

```bash
pnpm add date-fns
```

```ts
import { addDays, differenceInDays, format, isWeekend, startOfMonth } from 'date-fns'
import { zhCN } from 'date-fns/locale'

format(new Date(), 'yyyy-MM-dd HH:mm', { locale: zhCN })
format(addDays(new Date(), 7), 'yyyy-MM-dd')

// 算账期：还剩几天、是否跨月
const left = differenceInDays(new Date('2026-12-01'), new Date())
const monthStart = startOfMonth(new Date())

// 排班：跳过周末的下一个工作日
let d = new Date()
do { d = addDays(d, 1) } while (isWeekend(d))
```

::: warning 坑
发布包看着很大，是因为它是几百个单函数文件；打包只算真正引入的几个，别被体积数字吓退。另外 v4 起时区能力拆到了 `@date-fns/tz`，只装 `date-fns` 没有 `zonedTimeToUtc`。
:::

## `luxon`

<a href="https://www.npmjs.com/package/luxon" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/luxon?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/moment/luxon" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/moment/luxon?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

moment 团队的新作，但范式完全换了：不可变、基于 `Intl`、时区是一等公民，`DateTime` / `Interval` / `Duration` 三个类型分工清楚。

```bash
pnpm add luxon
pnpm add -D @types/luxon
```

```ts
import { DateTime, Duration, Interval } from 'luxon'

// 时区转换不需要插件
DateTime.now().setZone('Asia/Shanghai').toFormat('yyyy-MM-dd HH:mm')

// 相对时间
DateTime.fromISO('2026-11-23T10:00:00Z').setZone('local').toRelative()

// 区间与时长是独立类型，不用自己算毫秒差
const span = Interval.fromDateTimes(start, end)
span.length('days')                       // 3.5
Duration.fromObject({ hours: 2 }).toHuman()  // '2 hours'
```

::: warning 坑
`luxon` 的月份从 1 开始（这是优点，但和原生 `Date` 混用时容易错位）；`toISO()` 默认带时区偏移，传给只要 `yyyy-MM-dd` 的后端要先 `toISODate()`。
:::

## `moment`

<a href="https://www.npmjs.com/package/moment" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/moment?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/moment/moment" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/moment/moment?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

**官方已把它标为维护模式**：不再加新功能，只修安全问题。新项目没有理由再用它，但存量项目里到处都是。

```ts
import moment from 'moment'
import 'moment/locale/zh-cn'

moment.locale('zh-cn')
moment().add(7, 'days').format('YYYY-MM-DD')
moment('2026-11-01').fromNow()
```

::: warning 坑
① 对象**可变**：`const a = moment(); const b = a.add(1, 'day')` 里 `a` 也被改了，这在 React state 里会引发"数据没变但视图不更新"的诡异 bug。
② locale 全量打进包，体积是 dayjs 的几十倍。
③ 时区要另装 `moment-timezone`，且时区数据是全量打包。
:::

## 怎么选

| 需求 | 选择 |
|---|---|
| 页面上的格式化、`x 天前` | `dayjs` |
| 算账期、跨月边界、工作日 | `date-fns` |
| 多时区排期、时长/区间运算 | `luxon` |
| 老项目已有大量 moment 调用 | 先留着，别为了统一而重写 |
| 新项目 | **不要** `moment` |

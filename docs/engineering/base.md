# 基础工具

脚本、工具和业务代码里复用最多的一层。这一页只收"装一个就够、按需引入不拖体积"的包。

## 工具函数 {#utils}

::: tip 同类怎么选
- **能力边界**：`es-toolkit` 覆盖数组、对象、函数、字符串，但没有 `isEqual`、`cloneDeep` 这类深操作；`lodash-es` 有深操作、函数面也最全；`radash` 主线是异步与错误处理（`tryit`、`parallel`、`retry`），集合函数只是附带。
- **依赖与体积**：三者都零依赖；`es-toolkit` 发布产物最全（多格式 + 完整类型），`radash` 最轻，`lodash-es` 居中。最终打包大小取决于按名引入多少，看npm 徽章的周下载量判断流行度即可。
- **活跃度**：`es-toolkit` 迭代最活跃，`lodash-es` 稳定维护，`radash` 更新节奏较慢——选型前扫一眼仓库最近提交。
- **怎么选**：要深比较 / 深拷贝 → `lodash-es`；只要常规集合与工具函数、想体积小 → `es-toolkit`；异步重试与并发是主线 → `radash`。同一个函数别在两个库里各引一份。
:::

- **`es-toolkit`** <a href="https://www.npmjs.com/package/es-toolkit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/es-toolkit?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/toss/es-toolkit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/toss/es-toolkit?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  新项目默认选它：`chunk` / `groupBy` / `debounce` / 命名转换都有，单函数按需引入；老代码迁移用 `es-toolkit/compat` 平替（安装 `pnpm add es-toolkit`）<br>
  示例：`groupBy(list, (x) => x.type)` · [详细示例 →](#d-es-toolkit)
- **`lodash-es`** <a href="https://www.npmjs.com/package/lodash-es" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lodash-es?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/lodash/lodash" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lodash/lodash?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  函数覆盖最全，和现有 lodash 代码零改动；`isEqual` 深比较、`cloneDeep` 这类冷门工具只有它有（安装 `pnpm add lodash-es`）<br>
  示例：`get(user, 'profile.city', '未知')` · [详细示例 →](#d-lodash-es)
- **`radash`** <a href="https://www.npmjs.com/package/radash" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/radash?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/rayepps/radash" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/rayepps/radash?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  偏异步和错误处理：`tryit` 免 try/catch 拿元组，`parallel` 并发收口，`retry` 直接重试（安装 `pnpm add radash`）<br>
  示例：`const [err, data] = await tryit(api.get)()` · [详细示例 →](#d-radash)

### `es-toolkit` {#d-es-toolkit}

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

### `lodash-es` {#d-lodash-es}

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

### `radash` {#d-radash}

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

## 日期时间 {#date}

::: tip 同类怎么选
- **形态**：`dayjs` 是链式对象，`timezone`、`relativeTime`、`duration` 都得 `extend` 才有；`date-fns` 是纯函数、按函数引入，区间与 `startOfMonth` / `endOfMonth` 这类边界函数最全。
- **体积与依赖**：`dayjs` 本体很轻、插件另算；`date-fns` 是几百个单函数文件，发布包看着大但打包只算真正引入的几个。两者都零依赖。
- **活跃度**：两者都在持续维护，成熟度都很高，按写法偏好选即可。
- **怎么选**：需要连续 `.add().format()` 链式调用 → `dayjs`；要算区间、跨月跨年边界，或只想引入单个函数 → `date-fns`。
:::

- **`dayjs`** <a href="https://www.npmjs.com/package/dayjs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/dayjs?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/iamkun/dayjs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/iamkun/dayjs?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  链式调用，插件按需 extend；界面里的格式化、相对时间、时区转换用它（安装 `pnpm add dayjs`）<br>
  示例：`dayjs().add(7, 'day').format('YYYY-MM-DD')` · [详细示例 →](#d-dayjs)
- **`date-fns`** <a href="https://www.npmjs.com/package/date-fns" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/date-fns?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/date-fns/date-fns" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/date-fns/date-fns?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  纯函数、每个函数单独 import；日期区间、日历计算、多语言格式化用它（安装 `pnpm add date-fns`）<br>
  示例：`differenceInDays(a, b)` · [详细示例 →](#d-date-fns)

### `dayjs` {#d-dayjs}

```ts
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import 'dayjs/locale/zh-cn'

// 插件必须注册，否则 fromNow/timezone 不存在
dayjs.extend(relativeTime)
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale('zh-cn')

dayjs('2026-11-01').fromNow()          // '23 天前'
dayjs().add(7, 'day').format('YYYY-MM-DD')

// 跨时区：服务器存 UTC，展示时转本地
dayjs.utc('2026-11-23T10:00:00Z').tz('Asia/Shanghai').format('MM-DD HH:mm')

// 坑：dayjs 不校验非法输入，dayjs('abc').isValid() 才是 false，直接格式化会出 'Invalid Date'
```

### `date-fns` {#d-date-fns}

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

// 注意：date-fns 是不可变库，所有函数返回新 Date，原对象不会变
```

## ID 生成 {#id}

::: tip 同类怎么选
- **输出形态**：`nanoid` 默认 21 字符、字母数字且 URL 安全，长度与字符集可自定义；`uuid` 输出标准 RFC 4122 格式，v4 纯随机、v7 带时间前缀可按时间排序。
- **体积与依赖**：两者都极小、零依赖，体积不是选型因素。
- **活跃度**：都在持续维护，按输出格式需求选即可。
- **怎么选**：短码、短链、前端临时主键 → `nanoid`；要和后端/数据库的 RFC 格式对齐、要按时间排序 → `uuid` v7。
:::

- **`nanoid`** <a href="https://www.npmjs.com/package/nanoid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/nanoid?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/ai/nanoid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ai/nanoid?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  短随机 ID，URL / 文件名安全；前端临时 key、分享短链用它（安装 `pnpm add nanoid`）<br>
  示例：`nanoid(10)` · [详细示例 →](#d-nanoid)
- **`uuid`** <a href="https://www.npmjs.com/package/uuid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/uuid?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/uuidjs/uuid" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/uuidjs/uuid?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  标准 UUID；要进数据库主键、要能和别的系统对齐格式时用它，v7 带时间前缀（安装 `pnpm add uuid`）<br>
  示例：`uuidv7()` · [详细示例 →](#d-uuid)

### `nanoid` {#d-nanoid}

```ts
import { customAlphabet, nanoid } from 'nanoid'

const id = nanoid()          // 21 位，默认字符集
const short = nanoid(10)     // 短一点的分享码

// 业务单号：纯数字、固定长度，别用随机字母
const orderNo = customAlphabet('0123456789', 12)()

// 坑：random 部分靠 Math.random 兜底时碰撞概率上升，
//     高并发写库的场景加业务前缀 + 数据库唯一索引兜底
```

### `uuid` {#d-uuid}

```ts
import { v4 as uuidv4, v7 as uuidv7, validate, version } from 'uuid'

const id = uuidv4()        // 纯随机，最通用
const orderId = uuidv7()   // 时间有序，做主键时索引不碎片

validate('6ba7b810-9dad-11d1-80b4-00c04fd430c8')   // true
version('6ba7b810-9dad-11d1-80b4-00c04fd430c8')    // 1

// 注意：uuid 包在浏览器里也能跑，但 v7 依赖系统时间，同一毫秒内会加随机位保证递增
```

## className 拼接 {#classname}

- **`clsx`** <a href="https://www.npmjs.com/package/clsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/clsx?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/lukeed/clsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lukeed/clsx?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  条件拼接 className，React / Vue 通用；组件库往里传 class 时用它合并（安装 `pnpm add clsx`）<br>
  示例：`clsx('btn', { active }, disabled && 'is-off')` · [详细示例 →](#d-clsx)

### `clsx` {#d-clsx}

```ts
import clsx from 'clsx'

// 三种写法可以混用：字符串、对象、数组
const cls = clsx(
  'btn',
  size && `btn-${size}`,
  { 'is-active': active, 'is-disabled': disabled },
  ['mt-2', className],
)

// 常见场景：给第三方组件透传 class，同时保留自己的样式
const inputCls = clsx('w-full rounded border', { 'border-red-500': !!error }, attrs.class)

// 注意：它只拼字符串，不做去重；'p-2' 和 'p-4' 同时存在时谁生效取决于 CSS 顺序
```

## 时长 / 容量 / 版本 {#units}

- **`ms`** <a href="https://www.npmjs.com/package/ms" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ms?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vercel/ms" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vercel/ms?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  `"2h"` 和毫秒互转；环境变量、超时、缓存 TTL 写成人能读的形式（安装 `pnpm add ms`）<br>
  示例：`ms('10m') // 600000` · [详细示例 →](#d-ms)
- **`bytes`** <a href="https://www.npmjs.com/package/bytes" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/bytes?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/visionmedia/bytes.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/visionmedia/bytes.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  字节数格式化与反解析；上传限制、日志体积提示用它（安装 `pnpm add bytes`）<br>
  示例：`bytes(1048576) // '1MB'` · [详细示例 →](#d-bytes)
- **`semver`** <a href="https://www.npmjs.com/package/semver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/semver?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/npm/node-semver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/npm/node-semver?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  语义化版本解析、区间判断、自增；写 CLI、做依赖检查时必备（安装 `pnpm add semver`）<br>
  示例：`semver.satisfies('1.2.3', '^1.0.0')` · [详细示例 →](#d-semver)

### `ms` {#d-ms}

```ts
import ms from 'ms'

ms('2h')                    // 7200000
ms('10m')                   // 600000
ms(7200000)                 // '2h'
ms(7200000, { long: true }) // '2 hours'

// 环境变量里的超时直接给 setTimeout 用
const timeout = ms(process.env.REQUEST_TIMEOUT ?? '30s')
await fetch(url, { signal: AbortSignal.timeout(timeout) })

// 注意：ms 只认 h/m/s/ms/d/w/y 这些单位，'1min' 会返回 undefined
```

### `bytes` {#d-bytes}

```ts
import bytes from 'bytes'

bytes(1048576)                    // '1MB'
bytes(1536, { unitSeparator: ' ' }) // '1.5 KB'
bytes.parse('1MB')                // 1048576
bytes.format(1024 ** 3)           // '1GB'

// 上传前拦一刀，提示写成人能读的单位
const limit = bytes.parse('5MB')
if (file.size > limit) throw new Error(`文件不能超过 ${bytes(limit)}`)

// 注意：默认 1024 进制；要按 1000 进制显示，传 { decimalPlaces: 2 } 并自行换单位
```

### `semver` {#d-semver}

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

// 注意：'1.2.3' 和 '=1.2.3' 等价，'~1.2.3' 才限定到 1.2.x
```

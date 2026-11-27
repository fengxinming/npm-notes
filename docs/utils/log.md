---
title: 日志
order: 100
---

# 日志

浏览器里 `console` 够用；一旦要采集、检索、报警，就必须是**结构化日志**（一行一个 JSON），否则日志平台解析不了。

::: tip 默认选择
服务端 `pino`——最快、默认 JSON；前端构建脚本用 `consola`，人读友好；`winston` 只有在需要多个输出目标时才选。
:::

## 对比

| 包 | 运行环境 | 输出 | 多目标输出 | 体积 | 什么时候用 |
|---|---|---|---|---|---|
| `pino` | 两端 | JSON（默认） | 靠 transport | 小 | 服务端默认 |
| `winston` | Node | 可配格式 | 原生多 transport | 大 | 要同时写文件 + 控制台 + 远端 |
| `consola` | 两端 | 人类可读、带图标 | 靠 reporter | 小 | 脚本、CLI、dev 日志 |

## `pino`

<a href="https://www.npmjs.com/package/pino" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pino?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/pinojs/pino" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/pinojs/pino?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add pino
pnpm add -D pino-pretty
```

```ts
import pino from 'pino'

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  // 只在本地开发开，生产必须去掉
  ...(process.env.NODE_ENV !== 'production'
    ? { transport: { target: 'pino-pretty' } }
    : {}),
})

// 第一个参数是结构化字段，第二个才是消息
logger.info({ userId: 1, path: '/login' }, '用户登录')

// 子 logger 自动带上上下文，不用每条都传 traceId
const reqLog = logger.child({ traceId })
reqLog.error({ err }, '下游超时')
```

::: warning 坑
① **参数顺序写反**：`logger.info('用户登录', { userId: 1 })` 里第二个参数会被当成格式化参数丢掉，日志平台上永远查不到 `userId`。
② `pino-pretty` 是通过子进程/流转换实现的，生产环境开着会明显拖慢并破坏 JSON 结构，日志采集直接失效。
:::

## `winston`

<a href="https://www.npmjs.com/package/winston" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/winston?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/winstonjs/winston" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/winstonjs/winston?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add winston
```

```ts
import winston from 'winston'

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'app.log' }),
  ],
})

logger.info('服务启动', { port: 3000 })
```

::: warning 坑
每个 transport 会各自打开文件句柄和流，**热重载 / 测试里反复 createLogger 会泄漏句柄**，进程退出卡住就是这个原因。用完要显式 `logger.close()`。另外默认不会打印错误堆栈，必须加 `format.errors({ stack: true })`。
:::

## `consola`

<a href="https://www.npmjs.com/package/consola" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/consola?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/unjs/consola" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unjs/consola?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add consola
```

```ts
import { createConsola } from 'consola'

const logger = createConsola()          // 默认 level 3，调试时调到 4
const build = logger.withTag('build')

build.start('开始打包')
build.success('完成')
build.warn('有 2 个文件被跳过')
build.error(new Error('端口被占用'))
build.box('全部完成')
```

::: warning 坑
它是**给人看的** logger，不是给采集系统看的：输出是带图标和颜色的多行文本，结构化字段要自己拼进消息里。服务端别拿它替代 `pino`，否则日志平台只能全文检索。
:::

## 怎么选

| 情况 | 选择 |
|---|---|
| Node 服务，日志要进 ELK / Loki | `pino` |
| 同时写文件 + 控制台 + 远端 | `winston` |
| CLI、构建脚本、本地调试 | `consola` |
| 浏览器前端埋点式日志 | 直接上报接口，别引 logger |
| 只是临时打印 | `console`，别装库 |

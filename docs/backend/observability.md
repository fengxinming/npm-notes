# 日志与可观测性

日志是基础：结构化、快、能按 traceId 串联。可观测性再往上走一层——指标（metrics）、链路追踪（tracing）、异常上报。`pino` / `winston` 管日志，`OpenTelemetry` 做标准化的追踪与指标，`Sentry` 收异常和现场。

::: tip 同类怎么选
- **日志**：`pino` 输出 JSON、性能最好，服务端标配，本地配 `pino-pretty` 才可读；`winston` 生态老牌、transport 多（文件、Elastic、Syslog），配置更灵活但更重。要性能选 pino，要多输出目标选 winston。
- **追踪 / 指标**：`OpenTelemetry` 是厂商中立的行业标准，一套 SDK 接 Jaeger / Prometheus / 各家 APM；别自己造埋点协议，直接用 OTEL。
- **异常上报**：`Sentry` 捕获未处理异常并带上下文（请求、用户、面包屑），和日志互补——日志回答"发生了什么"，Sentry 回答"哪个用户在哪次请求炸了"。
- **怎么选**：新服务端 `pino` + `OpenTelemetry` + Sentry SDK；要写多目标且不想装一堆 transport 插件 → `winston`。三者都要把 traceId / spanId 注入日志，否则排查时串不起来。
:::

- **`pino`** <a href="https://www.npmjs.com/package/pino" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pino?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/pinojs/pino" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/pinojs/pino?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  高性能结构化 JSON 日志，服务端标配（安装 `pnpm add pino`）<br>
  示例：`logger.info({ userId }, 'login')` · [详细示例 →](#d-pino)
- **`winston`** <a href="https://www.npmjs.com/package/winston" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/winston?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/winstonjs/winston" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/winstonjs/winston?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  老牌日志库，多 transport、多格式，配置驱动（安装 `pnpm add winston`）<br>
  示例：`createLogger({ transports: [...] })` · [详细示例 →](#d-winston)
- **`@opentelemetry/sdk-node`** <a href="https://www.npmjs.com/package/@opentelemetry/sdk-node" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@opentelemetry/sdk-node?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/open-telemetry/opentelemetry-js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/open-telemetry/opentelemetry-js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  OpenTelemetry Node SDK，统一采集追踪与指标（安装 `pnpm add @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node`）<br>
  示例：`new NodeSDK({ instrumentations: getNodeAutoInstrumentations() }).start()` · [详细示例 →](#d-otel)
- **`@sentry/node`** <a href="https://www.npmjs.com/package/@sentry/node" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@sentry/node?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/getsentry/sentry-javascript" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/getsentry/sentry-javascript?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  异常上报与性能监控，带请求上下文和用户现场（安装 `pnpm add @sentry/node`）<br>
  示例：`Sentry.init({ dsn })` · [详细示例 →](#d-sentry)

### `pino` {#d-pino}

```ts
import pino from 'pino'

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  // 生产直接输出 JSON，本地用 pino-pretty 管道美化
  base: { service: 'api' },
  redact: ['req.headers.authorization', 'password'],   // 敏感字段打码
})

logger.info({ userId: 1 }, '用户登录')
logger.error({ err }, '请求失败')

// 子 logger：带上固定上下文
const reqLogger = logger.child({ requestId: id })
reqLogger.info('处理中')
```

```bash
# 本地开发美化输出；生产别用 transport，直接让日志平台收 JSON
node dist/index.js | pino-pretty
```

::: warning 坑
生产环境不要在代码里配 `transport: { target: 'pino-pretty' }`——它开子进程，吃性能还丢结构化。日志要打到 stdout 交给平台收集，别自己写文件轮转。错误对象要作为 `err` 字段传（`logger.error({ err }, msg)`），直接传字符串会丢堆栈。
:::

### `winston` {#d-winston}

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
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
  ],
})

logger.info('服务启动', { port: 3000 })
```

::: warning 坑
默认 console transport 不是结构化 JSON，接日志平台要显式加 `winston.format.json()`。`errors({ stack: true })` 别忘了，否则 `logger.error(err)` 只剩名字没有堆栈。多 transport 时级别各算各的，别以为全局 level 会统一过滤。
:::

### OpenTelemetry {#d-otel}

```ts
// instrumentation.ts —— 必须在应用代码之前加载
import { NodeSDK } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT }),
  instrumentations: [getNodeAutoInstrumentations()],
  serviceName: 'api',
})
sdk.start()

process.on('SIGTERM', () => sdk.shutdown())   // 退出前把缓冲的 span 冲出去
```

```ts
// 手动埋点：把 traceId 注入日志
import { trace } from '@opentelemetry/api'
const span = trace.getActiveSpan()
logger.info({ traceId: span?.spanContext().traceId }, '处理订单')
```

::: warning 坑
`instrumentation.ts` 要用 `node --import ./instrumentation.ts` 或在入口第一行 `import`，晚于被埋点的库加载就采不到自动 span。 Sampling 默认可能只采一小部分，本地调试看不到完整链路先检查采样率。退出时一定要 `sdk.shutdown()`，否则尾部 span 丢失。
:::

### `@sentry/node` {#d-sentry}

```ts
import * as Sentry from '@sentry/node'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1,        // 性能采样，生产别设 1.0
})

// 手动关联用户
Sentry.setUser({ id: userId })

// 捕获但不中断
try {
  await risky()
} catch (err) {
  Sentry.captureException(err)
}

// SDK 已挂全局未捕获异常处理，进程级崩溃会自动上报
```

::: warning 坑
`dsn` 为空时 SDK 静默不上报，上线前确认注入成功。上报ayload 可能含用户隐私，用 `beforeSend` 钩子脱敏。要拿到请求上下文，得在路由前挂 Sentry 的 request handler（框架不同接入方式不同），只 `init` 是拿不到 URL 和 body 的。
:::

## 三者怎么配合

一条请求进来：OpenTelemetry 生成 traceId → 所有日志带上它 → 出错时 Sentry 捕获同一个 traceId。排查时从 Sentry 的告警点进去，拿 traceId 去日志平台拉整条链路，再去看指标曲线确认是不是整体劣化。三样缺一样，排障就会变成大海捞针。

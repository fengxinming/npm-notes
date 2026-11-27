# 任务与队列

后台任务分三类：定时触发（cron）、排队异步处理（消息队列）、单纯限制并发。`node-cron` 管第一类，`BullMQ` 管第二类，`p-queue` 管第三类。别指望一个包全包——它们职责不同，经常一起用。

::: tip 同类怎么选
- **定时 vs 队列**：`node-cron` 按时间表触发（"每天 2 点跑"），进程内执行，重启不补跑、多实例会重复跑；`BullMQ` 基于 Redis 的任务队列，支持延迟、重试、优先级、并发控制，失败任务可回溯，天然支持多 worker。
- **可靠性**：`node-cron` 无持久化，适合幂等的轻量任务；`BullMQ` 任务落 Redis，worker 崩了任务还在，适合订单超时、邮件发送这类不能丢的活。
- **进程内并发**：`p-queue` 只管"同时最多跑几个"，纯内存、零外部依赖，抓取 / 批量请求限流用它。
- **怎么选**：固定时间跑一次且可重复 → `node-cron`；要队列化、可靠投递、失败重试 → `BullMQ`；只限并发 → `p-queue`。三者可以叠加：cron 触发把任务推进 BullMQ，worker 里用 p-queue 控并发。
:::

- **`node-cron`** <a href="https://www.npmjs.com/package/node-cron" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/node-cron?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/node-cron/node-cron" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/node-cron/node-cron?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  cron 表达式定时任务，进程内调度（安装 `pnpm add node-cron`）<br>
  示例：`cron.schedule('0 2 * * *', job)` · [详细示例 →](#d-node-cron)
- **`bullmq`** <a href="https://www.npmjs.com/package/bullmq" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/bullmq?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/taskforcesh/bullmq?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  基于 Redis 的可靠任务队列：延迟、重试、优先级、去重、定时任务（安装 `pnpm add bullmq ioredis`）<br>
  示例：`await queue.add('email', data, { attempts: 3 })` · [详细示例 →](#d-bullmq)
- **`p-queue`** <a href="https://www.npmjs.com/package/p-queue" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/p-queue?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/p-queue" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/p-queue?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  限制并发数的内存队列，控制同时跑几个任务（安装 `pnpm add p-queue`）<br>
  示例：`const q = new PQueue({ concurrency: 5 })` · [详细示例 →](#d-p-queue)

### `node-cron` {#d-node-cron}

```ts
import cron from 'node-cron'

// 五段 cron：分 时 日 月 周；这里每天 02:00 执行
const task = cron.schedule('0 2 * * *', async () => {
  await cleanupExpiredOrders()
}, { timezone: 'Asia/Shanghai' })

// 每 10 秒
cron.schedule('*/10 * * * * *', () => heartbeat())   // 六段表示带秒

// 优雅退出时停掉
process.on('SIGTERM', () => task.stop())
```

::: warning 坑
默认五段（分起），要秒级得写六段。多实例部署时每个进程都会跑一遍，任务不幂等就会重复处理——要么用 Redis 锁抢执行权，要么改成 BullMQ 的 repeatable job。回调是 async 的话，上一轮没跑完下一轮照样触发，要自己加"正在运行"标志防重入。
:::

### `bullmq` {#d-bullmq}

```ts
import { Queue, Worker, QueueScheduler } from 'bullmq'
import Redis from 'ioredis'

const connection = new Redis(process.env.REDIS_URL!)

const emailQueue = new Queue('email', { connection })

// 投递：失败重试 3 次，指数退避；10 分钟后可延时执行
await emailQueue.add('welcome', { userId: 1 }, {
  attempts: 3,
  backoff: { type: 'exponential', delay: 2000 },
})
await emailQueue.add('reminder', { userId: 1 }, { delay: 10 * 60_000 })

// worker：独立进程里跑，可开多个并发
const worker = new Worker('email', async (job) => {
  await sendEmail(job.data.userId)
}, { connection, concurrency: 5 })

worker.on('failed', (job, err) => console.error(job?.id, err.message))
```

::: warning 坑
job 的 data 和返回值都要能被 Redis 序列化，塞 `Date` / `Map` / 类实例会失真。worker 处理函数必须是幂等的——重试会重跑同一条 job。重复投递要用 `jobId` 显式指定，BullMQ 会跳过相同 id 的未完成 job。生产环境要监听 `failed` 事件做告警，否则任务失败没人知道。
:::

### `p-queue` {#d-p-queue}

```ts
import PQueue from 'p-queue'

const queue = new PQueue({ concurrency: 5 })   // 同时最多 5 个

const results = await Promise.all(
  ids.map((id) => queue.add(() => fetchItem(id))),
)

// 权重：重任务占多个槽位
const weighted = new PQueue({ concurrency: 10, queueClass: undefined })
await weighted.add(() => heavyJob(), { weight: 5 })

await queue.onIdle()   // 等全部跑完
```

::: warning 坑
`add()` 返回的是 Promise，异常会 reject，记得 catch 或用 `Promise.allSettled`，否则一个任务失败会拖垮整批。它是纯内存的，进程重启队列就没了——要可靠性必须用 BullMQ。默认并发是 Infinity，不设 `concurrency` 等于没限流。
:::

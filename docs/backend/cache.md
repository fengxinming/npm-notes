# 缓存

缓存分两层：进程内的本地缓存和跨进程的 Redis。前者零依赖、最快，但每个进程各存一份、重启即失；后者共享、可持久化，但要处理网络往返和失效策略。这一页按这个分层选包。

::: tip 同类怎么选
- **本地 vs 分布式**：`lru-cache` 是进程内 Map + LRU 淘汰，零网络开销，适合单进程高频读；`ioredis` 连 Redis，多进程 / 多实例共享；`keyv` 是统一的 KV 抽象，可挂不同后端（内存、Redis、SQLite），适合想随时换存储又不改业务代码。
- **能力**：`ioredis` 支持 cluster / 哨兵、pipeline、发布订阅、Lua 脚本；`lru-cache` 支持 TTL、按大小淘汰、 stale-while-revalidate；`keyv` 主打命名空间与统一 API，复杂能力要看底层适配器。
- **怎么选**：单进程、数据量小、要极致快 → `lru-cache`；多实例共享、要过期与原子操作 → `ioredis`；写一个要支持多种后端的库 / 想解耦存储 → `keyv`。三者常一起用：`lru-cache` 做 L1，`ioredis` 做 L2。
:::

- **`ioredis`** <a href="https://www.npmjs.com/package/ioredis" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ioredis?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/redis/ioredis" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/redis/ioredis?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  功能完整的 Redis 客户端，cluster / 哨兵 / pipeline 都支持（安装 `pnpm add ioredis`）<br>
  示例：`redis.set(key, val, 'EX', 60)` · [详细示例 →](#d-ioredis)
- **`keyv`** <a href="https://www.npmjs.com/package/keyv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/keyv?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/jaredwray/keyv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/jaredwray/keyv?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  统一的 KV 存储抽象，一套 API 换后端（内存 / Redis / SQLite 等）（安装 `pnpm add keyv`）<br>
  示例：`const kv = new Keyv({ store: new KeyvRedis(redis) })` · [详细示例 →](#d-keyv)
- **`lru-cache`** <a href="https://www.npmjs.com/package/lru-cache" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lru-cache?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/isaacs/node-lru-cache" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/isaacs/node-lru-cache?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  进程内 LRU 缓存，带 TTL 与容量上限，零依赖（安装 `pnpm add lru-cache`）<br>
  示例：`new LRUCache({ max: 500, ttl: 60_000 })` · [详细示例 →](#d-lru-cache)

### `ioredis` {#d-ioredis}

```ts
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL!)   // 自动重连

// 过期时间直接写在 set 后面
await redis.set('user:1', JSON.stringify(user), 'EX', 600)   // 10 分钟
const cached = await redis.get('user:1')

// 批量：pipeline 少一轮 RTT
const pipe = redis.pipeline()
pipe.incr('pv')
pipe.expire('pv', 86400)
await pipe.exec()

// 原子读改写：Lua 脚本避免并发下取到旧值
const incr = redis.defineCommand('incrWithCap', {
  numberOfKeys: 1,
  lua: `local v = redis.call('get', KEYS[1]) or '0'
        if tonumber(v) < 100 then redis.call('incr', KEYS[1]) end
        return redis.call('get', KEYS[1])`,
})
await (incr as any)('counter')

redis.on('error', (e) => console.error('redis', e))
```

::: warning 坑
`Redis` 实例要复用，别在请求里 new，每个实例都占连接池。缓存击穿（热点 key 过期瞬间大量回源）要么用 `SETNX` 加互斥锁，要么用逻辑过期 + 后台刷新；光靠 `EX` 挡不住。key 前缀按环境隔离，别让测试环境冲掉生产数据。
:::

### `keyv` {#d-keyv}

```ts
import Keyv from 'keyv'
import KeyvRedis from '@keyv/redis'

// 默认内存后端
const kv = new Keyv({ namespace: 'app', ttl: 60_000 })
await kv.set('user:1', { name: 'a' })
const user = await kv.get<{ name: string }>('user:1')

// 换 Redis 后端，业务代码不动
const redisKv = new Keyv({ store: new KeyvRedis('redis://localhost:6379') })
```

::: warning 坑
`keyv` 默认用 JSON 序列化，`Date` / `Map` 会失真。`get` 拿不到时返回 `undefined`，注意和存进去的 `null` 区分。想用 Redis 的高级能力（pipeline、Lua）就得绕过 keyv 直接用 `ioredis`。
:::

### `lru-cache` {#d-lru-cache}

```ts
import { LRUCache } from 'lru-cache'

const cache = new LRUCache<string, User>({
  max: 500,                    // 最多 500 条，超出淘汰最久未用的
  ttl: 60_000,                 // 每条 1 分钟过期
  updateAgeOnGet: false,       // 读不续期；要滑动过期就设 true
  stale: false,                // 设 true 则过期值仍可读一次，配合后台刷新
})

cache.set('user:1', user)
const hit = cache.get('user:1')   // 命中会把它移到最近使用

//  miss 时回源并写入
const user = cache.get(id) ?? await loadUser(id)
```

::: warning 坑
每个 Node 进程一份，cluster / 多实例下命中率各不相同，且改了数据别的进程看不到——需要一致性就上 Redis。`max` 和 `ttl` 至少设一个，否则它会无限增长直到内存耗尽。
:::

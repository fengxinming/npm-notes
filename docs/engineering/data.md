---
title: 配置与数据库
order: 30
---

# 配置与数据库

> 结构化文件（yaml / json5 / csv-parse / papaparse / exceljs）见 [结构化数据](/utils/data-files)；日志见 [日志](/utils/log)。本页只留配置读取与数据库/缓存。

## 配置与环境 {#config}

::: tip 同类怎么选
- **范围**：`dotenv` 只读 `.env`、零依赖；`c12` 能读 json / yaml / toml，支持分层覆盖与环境变量插值。
- **版本状态**：`dotenv` 稳定；`c12` 仍在 rc 阶段，介意稳定性的项目要留意。
- **怎么选**：只要 `.env` → `dotenv`；要多个 config 文件、按环境覆盖 → `c12`（能接受 rc）。
:::

- **`dotenv`** <a href="https://www.npmjs.com/package/dotenv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/dotenv?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/motdotla/dotenv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/motdotla/dotenv?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  从 `.env` 读环境变量，本地开发和脚本最常用（安装 `pnpm add dotenv`）<br>
  示例：`config({ path: '.env.local' })` · [详细示例 →](#d-dotenv)
- **`c12`** <a href="https://www.npmjs.com/package/c12" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/c12?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/unjs/c12" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unjs/c12?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  多来源配置合并（文件 + 环境变量 + CLI 参数），unjs 体系（安装 `pnpm add c12`）<br>
  示例：`await loadConfig({ name: 'app' })` · [详细示例 →](#d-c12)

### `dotenv` {#d-dotenv}

```ts
import 'dotenv/config'   // 最简单：一进来就加载 .env

// 需要指定文件 / 覆盖时
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local', override: true })

console.log(process.env.API_URL)

// 解析字符串而不写进 process.env
const parsed = dotenv.parse('PORT=3000\nDEBUG=true')
```

### `c12` {#d-c12}

```ts
import { loadConfig } from 'c12'

const { config } = await loadConfig({
  name: 'mytool',
  cwd: process.cwd(),
  defaults: { port: 3000, srcDir: 'src' },
  // 自动找 mytool.config.ts / .mytoolrc / package.json 里的 mytool 字段
})

console.log(config.port)
```

## 数据库与缓存 {#db}

::: tip 同类怎么选（ORM 二选一）
- **抽象层级**：`drizzle-orm` 零依赖，是查询构建器 + 迁移，跑在驱动之上；`prisma` 由 schema 生成 client，工具链更重，且大版本常处于 rc，升级要看清状态。
- **怎么选**：要 SQL 可控、依赖轻 → `drizzle`；要 schema 即文档、自动生成 client → `prisma`（注意还在 rc）。
- **不同职责**：`better-sqlite3`（SQLite 驱动）、`ioredis`（Redis 客户端）、`lowdb`（JSON 文件存储）和 ORM 不是一层，按需各装。
:::

- **`better-sqlite3`** <a href="https://www.npmjs.com/package/better-sqlite3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/better-sqlite3?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/WiseLibs/better-sqlite3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/WiseLibs/better-sqlite3?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  同步 API 的 SQLite 驱动，本地工具、桌面端最快最省事（安装 `pnpm add better-sqlite3`）<br>
  示例：`db.prepare(sql).all()` · [详细示例 →](#d-better-sqlite3)
- **`drizzle-orm`** <a href="https://www.npmjs.com/package/drizzle-orm" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/drizzle-orm?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/drizzle-team/drizzle-orm" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/drizzle-team/drizzle-orm?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  类型安全的 ORM，SQL 风格、不做代码生成，SQL 熟手很顺（安装 `pnpm add drizzle-orm`）<br>
  示例：`db.select().from(users)` · [详细示例 →](#d-drizzle-orm)
- **`prisma`** <a href="https://www.npmjs.com/package/prisma" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/prisma?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/prisma/prisma" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/prisma/prisma?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  schema 驱动、工具链完整（迁移、Studio），团队协作上手快（安装 `pnpm add -D prisma`）<br>
  示例：`prisma generate` · [详细示例 →](#d-prisma)
- **`lowdb`** <a href="https://www.npmjs.com/package/lowdb" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lowdb?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/typicode/lowdb" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/typicode/lowdb?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  纯 JSON 文件的小型数据库，本地脚本、原型够用（安装 `pnpm add lowdb`）<br>
  示例：`db.data.posts.push(item)` · [详细示例 →](#d-lowdb)
- **`ioredis`** <a href="https://www.npmjs.com/package/ioredis" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ioredis?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/redis/ioredis" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/redis/ioredis?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Redis 客户端，功能全、集群和哨兵支持好（安装 `pnpm add ioredis`）<br>
  示例：`redis.set('key', 'value')` · [详细示例 →](#d-ioredis)

### `better-sqlite3` {#d-better-sqlite3}

```ts
import Database from 'better-sqlite3'

const db = new Database('notes.db')

db.exec('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT)')
db.prepare('INSERT INTO notes (title) VALUES (?)').run('标题')
const rows = db.prepare('SELECT * FROM notes').all()
```

### `drizzle-orm` {#d-drizzle-orm}

```ts
// schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
})

// db.ts
import Database from 'better-sqlite3'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/better-sqlite3'

const db = drizzle(new Database('app.db'))
db.insert(users).values({ name: 'a' }).run()
const rows = db.select().from(users).where(eq(users.name, 'a')).all()
```

### `prisma` {#d-prisma}

```prisma
// schema.prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  posts     Post[]
}

model Post {
  id       Int    @id @default(autoincrement())
  title    String
  authorId Int
  author   User   @relation(fields: [authorId], references: [id])
}
```

```ts
// npx prisma generate 之后
const user = await prisma.user.create({
  data: { name: 'a', posts: { create: [{ title: 'hi' }] } },
  include: { posts: true },
})
```

### `lowdb` {#d-lowdb}

```ts
import { JSONFilePreset } from 'lowdb/node'

type Data = { posts: { id: number; title: string }[] }

const db = await JSONFilePreset<Data>('db.json', { posts: [] })

await db.update(({ posts }) => posts.push({ id: 1, title: 'hi' }))
console.log(db.data.posts)
```

### `ioredis` {#d-ioredis}

```ts
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL!) // 自动重连

await redis.set('user:1', JSON.stringify(user), 'EX', 600) // 10 分钟过期
const cached = await redis.get('user:1')

// 批量操作走 pipeline，少一轮 RTT
const pipe = redis.pipeline()
pipe.incr('pv')
pipe.expire('pv', 86400)
await pipe.exec()

redis.on('error', (e) => console.error('redis', e))
```

# 数据库与 ORM

这一页按"你用什么数据库、要多强的抽象"来选。最底层是驱动（`better-sqlite3`、`mysql2`、`pg`、`mongoose`），上面是 ORM / 查询构建器（`drizzle-orm`、`prisma`），最轻的是把 JSON 当库用的 `lowdb`。

::: tip 同类怎么选
- **抽象层级**：`better-sqlite3`、`mysql2`、`pg` 是直接写 SQL 的驱动；`drizzle-orm` 是类型安全的查询构建器 + 迁移，跑在驱动之上；`prisma` 由 schema 生成 client，工具链更重但体验完整；`mongoose` 是 MongoDB 的文档建模层；`lowdb` 就是个 JSON 文件。
- **同步 vs 异步**：`better-sqlite3` 是同步 API，本地工具、桌面端、边缘最快最省事，但会阻塞事件循环，别在高并发服务里跑重查询；其余都是异步。
- **代码生成**：`prisma` 要 `generate` 出 client，schema 即文档，迁移工具完整；`drizzle` 不生成运行时代码，SQL 由 TS 推导，更透明。
- **怎么选**：本地 / 边缘 SQLite → `better-sqlite3`；SQL 项目要类型安全又不想被代码生成绑住 → `drizzle`；团队协作、schema 即文档 → `prisma`；MongoDB → `mongoose`；原型脚本 → `lowdb`。
:::

- **`better-sqlite3`** <a href="https://www.npmjs.com/package/better-sqlite3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/better-sqlite3?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/WiseLibs/better-sqlite3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/WiseLibs/better-sqlite3?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  同步 API 的 SQLite 驱动，本地工具与边缘场景最快（安装 `pnpm add better-sqlite3`）<br>
  示例：`db.prepare(sql).all()` · [详细示例 →](#d-better-sqlite3)
- **`drizzle-orm`** <a href="https://www.npmjs.com/package/drizzle-orm" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/drizzle-orm?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/drizzle-team/drizzle-orm" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/drizzle-team/drizzle-orm?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  类型安全的 ORM，SQL 风格、不做代码生成（安装 `pnpm add drizzle-orm` + 对应驱动）<br>
  示例：`db.select().from(users)` · [详细示例 →](#d-drizzle-orm)
- **`prisma`** <a href="https://www.npmjs.com/package/prisma" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/prisma?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/prisma/prisma" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/prisma/prisma?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  schema 驱动、工具链完整（迁移、Studio），团队协作上手快（安装 `pnpm add -D prisma && pnpm add @prisma/client`）<br>
  示例：`npx prisma generate` · [详细示例 →](#d-prisma)
- **`mongoose`** <a href="https://www.npmjs.com/package/mongoose" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/mongoose?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/Automattic/mongoose" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/Automattic/mongoose?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  MongoDB 的文档建模：schema、校验、中间件、虚拟字段（安装 `pnpm add mongoose`）<br>
  示例：`User.create({ name })` · [详细示例 →](#d-mongoose)
- **`mysql2`** / **`pg`** <a href="https://www.npmjs.com/package/pg" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pg?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><br>
  MySQL / PostgreSQL 的底层驱动，支持连接池与参数化查询（安装 `pnpm add pg` 或 `mysql2`）<br>
  示例：`pool.query('select * from users where id = $1', [id])` · [详细示例 →](#d-drivers)
- **`lowdb`** <a href="https://www.npmjs.com/package/lowdb" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lowdb?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/typicode/lowdb" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/typicode/lowdb?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  一个 JSON 文件当数据库，本地脚本、原型够用（安装 `pnpm add lowdb`）<br>
  示例：`await db.update(d => d.posts.push(item))` · [详细示例 →](#d-lowdb)

### `better-sqlite3` {#d-better-sqlite3}

```ts
import Database from 'better-sqlite3'

const db = new Database('notes.db')
db.pragma('journal_mode = WAL')   // 并发读写更稳

db.exec('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT)')
db.prepare('INSERT INTO notes (title) VALUES (?)').run('标题')
const rows = db.prepare('SELECT * FROM notes WHERE id = ?').all(1)

// 事务：同步写法，异常自动回滚
const add = db.transaction((title: string) => {
  db.prepare('INSERT INTO notes (title) VALUES (?)').run(title)
})
add('事务里的标题')
```

::: warning 坑
API 全是同步的，在 HTTP 服务里跑大查询会阻塞整个事件循环。它是原生模块，换 Node 版本或部署架构（尤其边缘运行时）要重新编译，别直接用于 Cloudflare Workers 这类环境。
:::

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
await db.insert(users).values({ name: 'a' })
const rows = await db.select().from(users).where(eq(users.name, 'a'))
```

::: warning 坑
schema 是唯一真源，改了字段要生成并跑迁移（`drizzle-kit generate` + `migrate`），只改 TS 不会动数据库。`better-sqlite3` 驱动下查询是同步的，`await` 可写但不生效；换异步驱动（如 `pg`）时才是真异步。
:::

### `prisma` {#d-prisma}

```prisma
// schema.prisma
model User {
  id    Int    @id @default(autoincrement())
  name  String
  posts Post[]
}

model Post {
  id       Int  @id @default(autoincrement())
  title    String
  authorId Int
  author   User @relation(fields: [authorId], references: [id])
}
```

```ts
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

const user = await prisma.user.create({
  data: { name: 'a', posts: { create: [{ title: 'hi' }] } },
  include: { posts: true },
})
```

::: warning 坑
改完 schema 必须 `prisma generate` 才有新类型，否则 TS 还在用旧 client。生产构建要在镜像里跑 generate（或提前生成好），别指望运行时生成。嵌套 `create` 写多表是事务性的，但 `include` 拿关联会多一次查询，列表页小心 N+1。
:::

### `mongoose` {#d-mongoose}

```ts
import mongoose from 'mongoose'

await mongoose.connect(process.env.MONGO_URL!)

const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, min: 0 },
}))

await User.create({ name: 'a' })
const users = await User.find({ age: { $gte: 18 } }).lean()   // lean() 返回纯对象，更快
```

::: warning 坑
不写 `lean()` 返回的是带一堆方法的 Mongoose Document，序列化开销大。`model()` 重复定义同名模型会报 OverwriteModelError，热重载环境要用 `mongoose.models.User || mongoose.model(...)`。连接要在服务启动时建一次，别在每个请求里 connect。
:::

### 驱动直用 {#d-drivers}

```ts
import pg from 'pg'
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// 永远用参数化查询，别拼字符串
const { rows } = await pool.query('select * from users where id = $1', [id])

// 事务：拿出 client，手动 BEGIN / COMMIT / ROLLBACK
const client = await pool.connect()
try {
  await client.query('BEGIN')
  await client.query('insert into logs (msg) values ($1)', ['hi'])
  await client.query('COMMIT')
} catch (e) {
  await client.query('ROLLBACK')
  throw e
} finally {
  client.release()   // 忘了归还，连接池会被耗尽
}
```

::: warning 坑
`mysql2` 用 `?` 占位符，`pg` 用 `$1`、`$2`，别混。连接池的默认上限够小，高并发要调 `max`，但更重要的是每个拿到 client 的路径都 `release()`。
:::

### `lowdb` {#d-lowdb}

```ts
import { JSONFilePreset } from 'lowdb/node'

type Data = { posts: { id: number; title: string }[] }

const db = await JSONFilePreset<Data>('db.json', { posts: [] })
await db.update(({ posts }) => posts.push({ id: 1, title: 'hi' }))
console.log(db.data.posts)
```

::: warning 坑
整个库在内存里，写盘是全量覆盖，数据量大或并发写会丢更新。只适合本地脚本、CLI 状态、原型，别拿它做多进程服务的数据层。
:::

# HTTP 服务框架

搭一个 Node 服务，第一件事是选框架。这一页按"抽象层级 + 运行时"把主流选择摆开：Express 是老牌中间件生态，Koa 是它的轻量继任，Fastify 主打性能和 schema 校验，NestJS 是带 DI 的企业级框架，Hono 和 Elysia 面向 Web 标准与新运行时。

::: tip 同类怎么选
- **抽象层级**：`express`、`fastify`、`koa`、`hono` 都是"请求进来、中间件串起来、响应出去"，一个文件就能起步；`nestjs` 强约定（模块 / provider / controller / 装饰器），适合多人长期维护的大型服务。
- **运行时**：`hono` 基于 Web 标准 Request/Response，一套代码跑 Node、Bun、Deno、边缘；`elysia` 依赖 Bun；其余四个以 Node 为主。
- **校验与类型**：`fastify` 原生 JSON Schema 校验并生成 OpenAPI；`elysia` 用 TypeBox；`nestjs` 靠 class-validator / class-transformer；`express`、`koa` 要自己接 `zod`。
- **怎么选**：新项目、要跨运行时 → `hono`；Node 上要性能与 schema → `fastify`；吃现成 middleware → `express`；大团队要约定与 DI → `nestjs`；全 Bun 栈 → `elysia`；只要最小内核自己搭 → `koa`。
:::

- **`hono`** <a href="https://www.npmjs.com/package/hono" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/hono?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/honojs/hono" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/honojs/hono?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  基于 Web 标准的轻量框架，跨 Node / Bun / Deno / 边缘（安装 `pnpm add hono`）<br>
  示例：`app.get('/user/:id', c => c.json(...))` · [详细示例 →](#d-hono)
- **`fastify`** <a href="https://www.npmjs.com/package/fastify" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/fastify?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/fastify/fastify" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/fastify/fastify?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Node 上高性能框架，JSON Schema 校验 + 插件体系 + 原生日志（安装 `pnpm add fastify`）<br>
  示例：`fastify.get('/user', { schema }, handler)` · [详细示例 →](#d-fastify)
- **`express`** <a href="https://www.npmjs.com/package/express" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/express?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/expressjs/express" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/expressjs/express?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  生态最大的老牌框架，middleware 几乎都能找到（安装 `pnpm add express`）<br>
  示例：`app.use(express.json())` · [详细示例 →](#d-express)
- **`koa`** <a href="https://www.npmjs.com/package/koa" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/koa?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/koajs/koa" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/koajs/koa?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Express 团队做的轻量内核，async/await 洋葱模型，不带内置中间件（安装 `pnpm add koa`）<br>
  示例：`app.use(async (ctx, next) => { await next(); ctx.body = ... })` · [详细示例 →](#d-koa)
- **`nestjs`** <a href="https://www.npmjs.com/package/@nestjs/core" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@nestjs/core?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/nestjs/nest" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/nestjs/nest?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  带依赖注入和模块体系的企业级框架，底层可挂 Express 或 Fastify（安装 `pnpm add @nestjs/core @nestjs/platform-express reflect-metadata rxjs`）<br>
  示例：`@Controller()` + `@Get()` · [详细示例 →](#d-nestjs)
- **`elysia`** <a href="https://www.npmjs.com/package/elysia" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/elysia?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/elysiajs/elysia" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/elysiajs/elysia?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Bun 原生的高性能框架，TypeBox 校验、类型从路由直接推导到响应（安装 `bun add elysia`）<br>
  示例：`new Elysia().get('/user/:id', ({ params }) => ...)` · [详细示例 →](#d-elysia)

### `hono` {#d-hono}

```ts
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

const app = new Hono()

app.get('/user/:id', (c) => c.json({ id: c.req.param('id') }))

// 校验中间件：zod schema 直接挡在 handler 前
app.post('/user',
  zValidator('json', z.object({ name: z.string().min(1) })),
  (c) => c.json(c.req.valid('json'), 201),
)

// 同一份代码：Node 用 serve，边缘/Bun 直接 export default app
export default app
```

```ts
// Node 入口
import { serve } from '@hono/node-server'
serve(app, (info) => console.log(`listening on ${info.port}`))
```

::: warning 坑
`c.req.valid('json')` 的类型只在挂了 `zValidator` 的路由里有；没挂就取，运行时是 undefined。另外 Hono 自带 `logger`、`cors`、`bearerAuth` 等中间件，`app.use('/*', ...)` 的顺序决定执行顺序。
:::

### `fastify` {#d-fastify}

```ts
import Fastify from 'fastify'

const app = Fastify({ logger: true })

// schema 同时用于校验和序列化，还能被 @fastify/swagger 生成文档
app.get('/user/:id', {
  schema: {
    params: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
    response: { 200: { type: 'object', properties: { name: { type: 'string' } } } },
  },
}, async (req) => {
  return { name: 'Jesse' }
})

await app.listen({ port: 3000, host: '0.0.0.0' })
```

::: warning 坑
response schema 会**裁剪**未声明的字段——返回对象里多写的 key 不会出现在响应里。调试时看到"字段凭空消失"多半是这个原因，不是逻辑错了。
:::

### `express` {#d-express}

```ts
import express from 'express'

const app = express()
app.use(express.json())          // 不挂这句 req.body 是 undefined

app.get('/user/:id', (req, res) => {
  res.json({ id: req.params.id })
})

// 错误处理必须是四参数，且注册在所有路由之后
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ message: err.message })
})

app.listen(3000)
```

::: warning 坑
Express 5 起异步 handler 里 reject 会自动传给错误中间件，不用自己包 try/catch；但四参数错误中间件如果写成三参数，会被当成普通中间件，错误不会被接住。
:::

### `koa` {#d-koa}

```ts
import Koa from 'koa'
import Router from '@koa/router'

const app = new Koa()
const router = new Router()

// 洋葱模型：await next() 前后分列，适合做耗时统计、事务包裹
app.use(async (ctx, next) => {
  const start = Date.now()
  await next()
  ctx.set('X-Response-Time', `${Date.now() - start}ms`)
})

router.get('/user/:id', (ctx) => {
  ctx.body = { id: ctx.params.id }   // 用 ctx.body，不是 res.send
})

app.use(router.routes()).use(router.allowedMethods())
app.listen(3000)
```

::: warning 坑
Koa 不内置路由、body 解析、静态服务，都要单独装（`@koa/router`、`@koa/bodyparser`、`koa-static`）。中间件里忘了 `await next()`，后面的路由不会执行。
:::

### `nestjs` {#d-nestjs}

```ts
import { Module, Controller, Get, Param, NestFactory } from '@nestjs/core'

@Controller('user')
class UserController {
  @Get(':id')
  get(@Param('id') id: string) {
    return { id }
  }
}

@Module({ controllers: [UserController] })
class AppModule {}

await NestFactory.create(AppModule).then((app) => app.listen(3000))
```

::: warning 坑
装饰器依赖 `reflect-metadata`，必须在入口最顶部 `import 'reflect-metadata'`，且 `tsconfig` 开 `experimentalDecorators` 与 `emitDecoratorMetadata`。少一个，DI 会在启动时空注入。
:::

### `elysia` {#d-elysia}

```ts
import { Elysia, t } from 'elysia'

const app = new Elysia()
  .get('/user/:id', ({ params }) => ({ id: params.id }), {
    params: t.Object({ id: t.String() }),
  })
  .listen(3000)

// 类型推导到客户端：用 treaty 时请求/响应类型自动带过来
```

::: warning 坑
Elysia 的运行时是 Bun，用 `node` 启动会失败。客户端类型推导要配 `@elysiajs/treaty` 并 `export type App = typeof app`，否则跨项目拿不到类型。
:::

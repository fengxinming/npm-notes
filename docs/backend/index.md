# Node 服务端

从零搭一个 Node 服务会用到的包：先选 HTTP 框架，再定运行时与部署方式，然后接数据库、缓存，补上认证、异步任务，最后把日志和可观测性做起来。

<div class="pkg-grid">
  <PkgCard href="/backend/server" title="HTTP 服务框架" desc="Hono、Fastify、Koa、Express、NestJS、Elysia 的取舍。" />
  <PkgCard href="/backend/runtime" title="运行时与部署" desc="tsx、nodemon、pm2、Docker 多阶段构建、环境变量。" />
  <PkgCard href="/backend/database" title="数据库与 ORM" desc="better-sqlite3、Drizzle、Prisma、Mongoose、mysql2、pg。" />
  <PkgCard href="/backend/cache" title="缓存" desc="ioredis、keyv、lru-cache 与缓存击穿防护。" />
  <PkgCard href="/backend/auth" title="认证与安全" desc="jose、bcryptjs、helmet、cors，以及输入校验边界。" />
  <PkgCard href="/backend/job" title="任务与队列" desc="node-cron、BullMQ、p-queue，定时与后台任务。" />
  <PkgCard href="/backend/observability" title="日志与可观测性" desc="pino、winston、OpenTelemetry、Sentry。" />
</div>

## 一条典型的服务端链路

1. **框架**：新项目优先 `Hono`（Web 标准、跨运行时）或 `Fastify`（插件体系 + JSON Schema 校验）；要用现成 middleware 生态就 `Express`。
2. **运行时**：开发用 `tsx` 直接跑 TS，生产构建后交给 `node`，进程守护用 `pm2` 或容器编排。
3. **数据**：本地/边缘用 `better-sqlite3`，SQL 项目用 `Drizzle` 或 `Prisma`，文档库用 `Mongoose`。
4. **缓存与任务**：Redis 缓存用 `ioredis`，延迟任务用 `BullMQ`，进程内限流用 `lru-cache`。
5. **安全**：JWT 用 `jose`，密码哈希用 `bcryptjs` / `argon2`，安全头用 `helmet`。
6. **可观测**：结构化日志用 `pino`，链路追踪用 `OpenTelemetry`，异常上报用 `Sentry`。

# 运行时与部署

写好服务之后，怎么跑起来、怎么在开发时热重载、怎么在进程挂掉后自动拉起，是这一页要解决的。核心工具就三件：`tsx` 直接跑 TS、`nodemon` 开发期重启、`pm2` 生产期守护；再补上环境变量和容器化。

::: tip 同类怎么选
- **跑 TS**：`tsx` 用 esbuild 转译、开箱即用，还能当 loader（`node --import tsx`）；`ts-node` 走 tsc、类型检查更严格但慢；Node 新版本已能原生跑带类型标注的 `.ts`，只有路径别名 / `enum` / 装饰器才真正需要转换工具。
- **开发热重载**：`nodemon` 成熟稳定、配置简单；`tsx watch` 更轻、和 tsx 一套命令。两者选一即可，别叠着用。
- **进程守护**：`pm2` 管 cluster、重启策略、日志和监控面板；容器化部署下这些交给 Kubernetes / Docker Compose，就不必装 pm2。
- **怎么选**：本地开发 `tsx watch`；要守护多进程、又不上容器 → `pm2`；上容器 → 多阶段 Dockerfile，Node 直接跑编译产物；环境变量一律 `dotenv` / `c12` 分层加载。
:::

- **`tsx`** <a href="https://www.npmjs.com/package/tsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tsx?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/privatenumber/tsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/privatenumber/tsx?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  免编译直接跑 TS，开发脚本与服务都用它（安装 `pnpm add -D tsx`）<br>
  示例：`tsx watch src/index.ts` · [详细示例 →](#d-tsx)
- **`nodemon`** <a href="https://www.npmjs.com/package/nodemon" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/nodemon?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/remy/nodemon" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/remy/nodemon?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  监听文件变化自动重启 Node 进程（安装 `pnpm add -D nodemon`）<br>
  示例：`nodemon --exec tsx src/index.ts` · [详细示例 →](#d-nodemon)
- **`pm2`** <a href="https://www.npmjs.com/package/pm2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pm2?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/Unitech/pm2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/Unitech/pm2?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  生产进程守护：cluster 模式、崩溃自启、日志归集、开机自启（安装 `pnpm add -g pm2`）<br>
  示例：`pm2 start dist/index.js -i max` · [详细示例 →](#d-pm2)
- **`dotenv`** <a href="https://www.npmjs.com/package/dotenv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/dotenv?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/motdotla/dotenv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/motdotla/dotenv?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  从 `.env` 加载环境变量，本地配置与代码分离（安装 `pnpm add dotenv`）<br>
  示例：`import 'dotenv/config'` · [详细示例 →](#d-dotenv)
- **`c12`** <a href="https://www.npmjs.com/package/c12" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/c12?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/unjs/c12" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unjs/c12?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  多来源配置合并：文件 + 环境变量 + 默认值，做工具 / CLI 的配置层很顺（安装 `pnpm add c12`）<br>
  示例：`await loadConfig({ name: 'app' })` · [详细示例 →](#d-c12)

### `tsx` {#d-tsx}

```bash
tsx src/index.ts                    # 直接跑
tsx watch src/index.ts              # 改了重启
node --import tsx src/index.ts      # 不换命令，把 tsx 当 loader
NODE_OPTIONS='--import tsx' node src/index.ts
```

```ts
// 运行时加载用户写的 .ts 配置：没有 tsx 会报 Unknown file extension ".ts"
import { pathToFileURL } from 'node:url'
const config = await import(pathToFileURL('./app.config.ts').href)
```

::: warning 坑
`--import tsx` 只负责解析 TS/ESM，watch 这类 CLI 能力没有，要 watch 就用 `tsx watch`。路径别名要看 tsconfig，脚本和源码别名不同时用 `tsx --tsconfig ./tsconfig.scripts.json`。
:::

### `nodemon` {#d-nodemon}

```jsonc
// nodemon.json
{
  "watch": ["src"],
  "ext": "ts,json",
  "ignore": ["src/**/*.test.ts"],
  "exec": "tsx src/index.ts"
}
```

::: warning 坑
`exec` 里写 `tsx` 要确保它在项目本地依赖里（用 `pnpm exec` 或 npx 语义），否则 nodemon 找不到命令。和 `tsx watch` 二选一，不要同时监听，会双重重启。
:::

### `pm2` {#d-pm2}

```bash
# 单进程
pm2 start dist/index.js --name api

# cluster：吃满 CPU 核数
pm2 start dist/index.js -i max --name api

# 常用运维
pm2 logs api              # 看日志
pm2 restart api           # 重启
pm2 save && pm2 startup   # 持久化 + 开机自启
```

```js
// ecosystem.config.cjs —— 配置化启动
module.exports = {
  apps: [{
    name: 'api',
    script: 'dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env_production: { NODE_ENV: 'production' },
    max_memory_restart: '500M',   // 内存超了自动重启
  }],
}
```

::: warning 坑
cluster 模式下进程间内存不共享，会话 / 限流计数别放模块级变量，要挪到 Redis。`pm2 save` 只是存当前进程列表，容器重启后要靠 `pm2 resurrect` 或编排平台接管。
:::

### `dotenv` {#d-dotenv}

```ts
import 'dotenv/config'   // 一进来就加载 .env

import dotenv from 'dotenv'
dotenv.config({ path: '.env.local', override: true })   // 指定文件并覆盖已存在变量

const parsed = dotenv.parse('PORT=3000\nDEBUG=true')     // 只解析，不写进 process.env
```

::: warning 坑
`dotenv` 不会覆盖已存在的 `process.env`，想让 `.env` 生效要用 `override: true`。`.env` 必须进 `.gitignore`，生产环境的密钥走平台注入，不要塞进镜像。
:::

### `c12` {#d-c12}

```ts
import { loadConfig } from 'c12'

const { config } = await loadConfig({
  name: 'myapp',
  defaults: { port: 3000, srcDir: 'src' },
  // 自动找 myapp.config.ts / .myapprc / package.json 的 myapp 字段
})
```

::: warning 坑
配置层加载顺序是默认值 < 配置文件 < 环境变量 < CLI 参数，越靠右优先级越高。调试时把 `loadConfig` 的返回整体打出来，确认是哪一层覆盖了你的值。
:::

## 容器化部署

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm i --frozen-lockfile
COPY . .
RUN pnpm build && pnpm prune --prod

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

多阶段构建把编译依赖挡在最终镜像外，运行时用户降到非 root。上了容器就把 pm2 那套交给编排平台，日志直接打到 stdout，让平台去收集。

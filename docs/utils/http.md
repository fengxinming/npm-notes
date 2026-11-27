---
title: HTTP 客户端
order: 90
---

# HTTP 客户端

Node 18+ 和浏览器都内置了 `fetch`。先问自己：**真的需要装库吗**——需要拦截器、自动解析、重试再装。

::: tip 默认选择
前端要拦截器 → `axios`；想贴着 fetch 写、又要重试 → `ky`；Node 脚本里图省事 → `ofetch`；要连接池 / HTTP2 → `undici`。
:::

## 对比

| 方案 | 运行环境 | 拦截器 / 钩子 | 自动解析 JSON | 内置重试 | 体积 |
|---|---|---|---|---|---|
| `fetch`（内置） | 两端 | 无 | 否 | 否 | 0 |
| `axios` | 两端 | 有，最完整 | 是 | 否 | 中 |
| `ky` | 两端（基于 fetch） | hooks | 否，要 `.json()` | 有 | 小 |
| `ofetch` | 两端 | onRequest / onResponse | 是 | 有 | 小 |
| `undici` | **仅 Node** | dispatcher / interceptors | 否 | 否 | 中 |

## 内置 `fetch`

```ts
const res = await fetch('https://api.example.com/user/1', {
  headers: { Authorization: `Bearer ${token}` },
  signal: AbortSignal.timeout(8000),
})

// 必须自己判断状态码
if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
const user = await res.json()
```

::: warning 坑
`fetch` **只在网络层失败时 reject**，404 / 500 都会正常 resolve。不写 `if (!res.ok)` 就会把错误页当成数据去 `json()`，报一个和真实原因完全无关的解析错误。这是原生 fetch 最大的坑。
:::

## `axios`

<a href="https://www.npmjs.com/package/axios" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/axios?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/axios/axios" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/axios/axios?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add axios
```

```ts
import axios from 'axios'

const http = axios.create({ baseURL: 'https://api.example.com', timeout: 8000 })

http.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    if (err.response?.status === 401) await refreshToken()
    return Promise.reject(err)
  },
)

const user = await http.get('/user', { params: { id: 1 } })
```

::: warning 坑
响应拦截器里 `return res.data` 之后，调用方拿到的就是 `data` 而不是完整响应——想读 `headers`（比如分页总数）会拿不到。别在全局拦截器里过早拆包。

另外 `timeout` 是整个请求的超时，上传大文件时会被它误杀，上传接口要单独放宽。
:::

## `ky`

<a href="https://www.npmjs.com/package/ky" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ky?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/sindresorhus/ky" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/ky?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add ky
```

```ts
import ky, { HTTPError } from 'ky'

const api = ky.create({
  baseUrl: 'https://api.example.com/',   // v2 用 baseUrl，旧写法 prefixUrl 会直接抛错
  timeout: 8000,
  retry: { limit: 2, methods: ['get'] },
  hooks: { beforeRequest: [(req) => req.headers.set('Authorization', `Bearer ${token}`)] },
})

const user = await api.get('user', { searchParams: { id: 1 } }).json()

try {
  await api.post('user', { json: { name: 'a' } })
} catch (e) {
  if (e instanceof HTTPError) console.log(e.response.status)  // 非 2xx 直接抛
  throw e
}
```

::: warning 坑
从 v1 升到 v2，`prefixUrl` 改名 `baseUrl`，且相对路径的拼接规则变了；旧代码直接升级会在运行时抛错。另外注意它**不会自动解析 JSON**，少写 `.json()` 拿到的是 `Response`。
:::

## `ofetch`

<a href="https://www.npmjs.com/package/ofetch" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ofetch?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/unjs/ofetch" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unjs/ofetch?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add ofetch
```

```ts
import { ofetch } from 'ofetch'

const api = ofetch.create({
  baseURL: 'https://api.example.com',
  retry: 2,
  onRequest: ({ options }) => {
    options.headers = new Headers(options.headers)
    options.headers.set('Authorization', `Bearer ${token}`)
  },
})

const user = await api('/user/1')   // 自动按 content-type 解析
```

::: warning 坑
非 2xx 抛的是 `FetchError`，`error.response.status` 才拿得到状态码；想自己处理 404 要显式判断。重试默认只对幂等请求有意义，**POST 重试前先确认接口幂等**，否则会重复下单。
:::

## `undici`

<a href="https://www.npmjs.com/package/undici" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/undici?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/nodejs/undici" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/nodejs/undici?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add undici
```

```ts
import { request, Pool, setGlobalDispatcher } from 'undici'

const { statusCode, body } = await request('https://api.example.com/user')
console.log(statusCode, await body.json())

// 连接池：高频同域请求，省掉重复握手
const pool = new Pool('https://api.example.com', { connections: 10 })
await pool.request({ path: '/user', method: 'GET' })
await pool.close()

// 让全局 fetch 也走连接池（支持 keep-alive、代理）
setGlobalDispatcher(new Pool('https://api.example.com'))
```

::: warning 坑
它依赖 `node:` 内置模块，**打进浏览器 bundle 会直接失败**。只有确定跑在 Node 里才用；同构代码要么用 `ky`，要么做条件导入。
:::

## 怎么选

| 情况 | 选择 |
|---|---|
| 一两个请求，不在乎拦截器 | 内置 `fetch` |
| 要统一鉴权、刷新 token、错误处理 | `axios` |
| 想贴着 fetch，又要重试和钩子 | `ky` |
| Node 脚本，要自动解析和重试 | `ofetch` |
| 高频请求，要连接池 / 代理 / HTTP2 | `undici` |
| 同构代码 | 别用 `undici`，选 `ky` / `ofetch` |

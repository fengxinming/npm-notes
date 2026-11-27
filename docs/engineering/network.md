---
title: 抓取与并发
order: 20
---

# 抓取与并发

> HTTP 客户端（fetch / axios / ky / ofetch / undici）已独立成页：[HTTP 客户端](/utils/http)。本页只讲**抓网页**以及**控制并发与重试**。

- **`cheerio`** <a href="https://www.npmjs.com/package/cheerio" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cheerio?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/cheeriojs/cheerio" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cheeriojs/cheerio?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  服务端的 jQuery 式 HTML 解析，爬静态页面取字段最方便（安装 `pnpm add cheerio`）<br>
  示例：`$('h2').text()` · [详细示例 →](#d-cheerio)
- **`p-limit`** <a href="https://www.npmjs.com/package/p-limit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/p-limit?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/p-limit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/p-limit?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  限制并发数，批量请求别把对方打挂（安装 `pnpm add p-limit`）<br>
  示例：`limit(5)(task)` · [详细示例 →](#d-p-limit)
- **`p-retry`** <a href="https://www.npmjs.com/package/p-retry" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/p-retry?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/p-retry" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/p-retry?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  失败重试 + 退避，抓取和不稳定接口必备（安装 `pnpm add p-retry`）<br>
  示例：`pRetry(fn, { retries: 3 })` · [详细示例 →](#d-p-retry)

## `cheerio` {#d-cheerio}

```ts
import * as cheerio from 'cheerio'
import { ofetch } from 'ofetch'

const html = await ofetch('https://example.com')
const $ = cheerio.load(html)

const titles = $('article h2')
  .map((_, el) => $(el).text().trim())
  .get()
```

::: warning 坑
`cheerio.load()` 只解析静态 HTML，**不会执行 JS**。目标页面如果是前端渲染的，拿到的是空壳，得换 Playwright 这类真浏览器；另外 `.map()` 的回调必须 `.get()` 收尾，否则返回的是 cheerio 对象不是数组。
:::

## `p-limit` {#d-p-limit}

```ts
import pLimit from 'p-limit'
import pRetry from 'p-retry'
import { ofetch } from 'ofetch'

const limit = pLimit(5)

const results = await Promise.all(
  ids.map((id) =>
    limit(() => pRetry(() => ofetch(`/item/${id}`), { retries: 3 })),
  ),
)
```

::: warning 坑
`pLimit(n)` 限制的是**同时进行**的任务数，不是速率。对方有 QPS 限制时，光限并发还会超速，得再加间隔或令牌桶。
:::

## `p-retry` {#d-p-retry}

```ts
import pRetry, { AbortError } from 'p-retry'

const data = await pRetry(() => fetchFlaky(), {
  retries: 3,
  factor: 2,          // 指数退避：1s → 2s → 4s
  minTimeout: 1000,
  onFailedAttempt: ({ error, attemptNumber, retriesLeft }) => {
    console.warn(`第 ${attemptNumber} 次失败，剩 ${retriesLeft} 次`)
  },
})

// 遇到不该重试的错误，直接终止
await pRetry(async () => {
  const res = await fetch(url)
  if (res.status === 404) throw new AbortError('资源不存在')
  return res.json()
})
```

::: warning 坑
默认会重试**所有**错误，包括 400 参数错误——这类重试只是白白放大流量。用 `shouldRetry` 或 `AbortError` 把不可恢复的错误排除掉。
:::

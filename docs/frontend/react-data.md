# React 数据请求

服务端数据和本地状态是两回事：接口结果需要缓存、失效、去重、后台刷新，这些交给专门的库。这一页对比两个主流选择，并说明什么时候根本不用装库。

::: tip 同类怎么选
- **生态与能力**：`TanStack Query` 功能最全——并行 / 依赖查询、无限滚动、乐观更新、预取、离线、devtools，框架无关（Vue / Solid 都有对应版）；`SWR` 更轻，API 更小，由 Vercel 维护，和 Next.js 配合顺。
- **心智负担**：两者核心都是 `key + fetcher`，但 TanStack Query 的状态机（pending / error / stale）更细，SWR 把很多细节藏起来、上手更快。
- **体积**：SWR 更轻；TanStack Query 功能多相应更大，但按包引入后差距可接受。
- **怎么选**：复杂数据场景、要 devtools 和完整能力 → `TanStack Query`；只要简单缓存 + 重新验证、追求轻 → `SWR`；只调两三个接口、无需跨组件共享 → 直接 `fetch` + `useState`，别装库。服务端数据不要塞进 zustand / Redux 当状态管。
:::

- **`@tanstack/react-query`** <a href="https://www.npmjs.com/package/@tanstack/react-query" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@tanstack/react-query?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/TanStack/query" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/TanStack/query?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  功能完整的服务端状态管理，缓存 / 失效 / 无限查询 / 乐观更新（安装 `pnpm add @tanstack/react-query`）<br>
  示例：`useQuery` + `invalidateQueries` · [详细示例 →](#d-tanstack-query)
- **`swr`** <a href="https://www.npmjs.com/package/swr" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/swr?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vercel/swr" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vercel/swr?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  轻量的"stale-while-revalidate"数据钩子，API 极简（安装 `pnpm add swr`）<br>
  示例：`useSWR(key, fetcher)` · [详细示例 →](#d-swr)

### `@tanstack/react-query` {#d-tanstack-query}

```ts
// main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})

root.render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
)
```

```ts
// hooks/useOrders.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useOrders(page: number) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['orders', page],           // key 带参数，翻页各自缓存
    queryFn: () => api.orders({ page }),
    placeholderData: (prev) => prev,       // 翻页保留旧数据，不闪白
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  })

  return { query, remove }
}
```

```tsx
const { query, remove } = useOrders(page)
if (query.isPending) return <Spinner />
if (query.isError) return <Error text={query.error.message} />
return <List rows={query.data.list} onDelete={remove.mutate} />
```

::: warning 坑
`queryKey` 决定缓存粒度，参数没进 key 会导致不同页共用同一份数据。v5 起状态是 `isPending` / `isError`，旧的 `isLoading` 语义变了。多个组件用同一 key 会共享缓存，别把 key 写得太宽泛导致互相污染。
:::

### `swr` {#d-swr}

```tsx
import useSWR from 'swr'

// fetcher 收到 key，返回数据；异常会被捕获进 error
const fetcher = (url: string) => fetch(url).then((r) => {
  if (!r.ok) throw new Error('请求失败')
  return r.json()
})

export function Orders() {
  const { data, error, isLoading, mutate } = useSWR('/api/orders', fetcher)

  if (isLoading) return <Spinner />
  if (error) return <Error text={error.message} />

  return <List rows={data.list} onReload={() => mutate()} />
}
```

```tsx
// 带参数的 key：用数组，fetcher 收到的是同一个数组
const { data } = useSWR(['/api/orders', page], ([url, p]) => api.orders({ page: p }))
```

::: warning 坑
请求失败一定要在 fetcher 里 `throw`，否则 SWR 认为成功、error 永远是空。返回 `null` 作为 key 可以暂停请求（等依赖数据就绪）：`useSWR(userId ? [`/api/user/${userId}`] : null, fetcher)`。全局配置用 `SWRConfig` 的 `provider`，别在每个组件里重复配 fetcher。
:::

# Vue 数据请求

Vue 里管服务端数据和 React 同理：缓存、失效、去重这些交给专门库。这一页对比主流选择，并说明 Vue 侧的响应式 key 怎么写。

::: tip 同类怎么选
- **TanStack Query vs SWR vs 手写**：`@tanstack/vue-query` 功能最全（无限查询、乐观更新、预取、devtools），和 React 版 API 对齐；`swr-vue` 更轻但生态小；只调两三个接口直接 `fetch` + `ref` 就够。
- **Vue 特有**：queryKey 要写成 `computed`，否则参数变了不会重新请求；返回的状态是 ref，模板里自动解包但 JS 里要 `.value`。
- **和状态库的分工**：TanStack Query 管"服务端数据"，Pinia 管"客户端状态"，别把接口结果塞进 Pinia 自己做缓存。
- **怎么选**：复杂数据场景 → `@tanstack/vue-query`；简单请求 → `fetch` / `ky` + `ref`；重复读同一接口、要跨组件共享缓存 → 上 Query。
:::

- **`@tanstack/vue-query`** <a href="https://www.npmjs.com/package/@tanstack/vue-query" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@tanstack/vue-query?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/TanStack/query" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/TanStack/query?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 版服务端状态管理，API 与 React 版对齐（安装 `pnpm add @tanstack/vue-query`）<br>
  示例：`useQuery` + `invalidateQueries` · [详细示例 →](#d-vue-query)
- **`ky`** <a href="https://www.npmjs.com/package/ky" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ky?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/ky" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/ky?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  fetch 的轻量封装，自带重试与错误处理，不想上整套 Query 时用它（安装 `pnpm add ky`）<br>
  示例：`ky.get('/api').json()` · [详细示例 →](#d-ky)

### `@tanstack/vue-query` {#d-vue-query}

```ts
// main.ts
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})
app.use(VueQueryPlugin, { queryClient })
```

```ts
// composables/useOrders.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, unref, type Ref } from 'vue'

export function useOrders(page: Ref<number>) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: computed(() => ['orders', unref(page)]),   // 响应式 key，参数变才重取
    queryFn: () => api.orders({ page: unref(page) }),
    placeholderData: (prev) => prev,
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  })

  return { query, remove }
}
```

```vue
<script setup lang="ts">
const page = ref(1)
const { query, remove } = useOrders(page)
const { data, isPending, isError, error } = query   // 模板里自动解 ref
</script>

<template>
  <div v-if="isPending">加载中…</div>
  <div v-else-if="isError">{{ error?.message }}</div>
  <Row v-for="o in data" :key="o.id" :order="o" @delete="remove.mutate(o.id)" />
</template>
```

::: warning 坑
`queryKey` 必须写成 `computed`，直接传 `['orders', page.value]` 只在初始化时取值，翻页不会重取。JS 里读 `data` / `isPending` 要 `.value`（它们是 ref），模板里才自动解包。`invalidateQueries` 的 key 要和查询 key 前缀一致，写错就不刷新。
:::

### 手写 fetch / ky {#d-ky}

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import ky from 'ky'

const page = ref(1)
const rows = ref<Order[]>([])
const loading = ref(false)

watch(page, async (p) => {
  loading.value = true
  try {
    rows.value = await ky.get('/api/orders', { searchParams: { page: p } }).json<Order[]>()
  } finally {
    loading.value = false
  }
}, { immediate: true })
</script>
```

::: warning 坑
手写要自己处理竞态：快速翻页时旧请求可能后返回覆盖新数据，用 `AbortController` 或请求序号拦掉过期结果。`ky` 非 2xx 会抛 `HTTPError`，`fetch` 不会——fetch 要自己判断 `res.ok`。这只是几个接口时的简化方案，跨组件共享缓存还是用 Query。
:::

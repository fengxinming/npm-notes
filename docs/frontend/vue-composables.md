# Vue 组合式工具

组合式函数（composable）是把响应式逻辑抽出来复用的方式。VueUse 是这类函数的集合库，覆盖状态、DOM、网络、时间等几百个函数。这一页讲清什么时候用库、什么时候自己写。

::: tip 同类怎么选
- **VueUse vs 手写**：VueUse 的函数都做了 SSR 安全、卸载自动清理监听、类型完整，覆盖 90% 的常见需求；只有高度定制的逻辑才自己写。自己写时务必在 `onScopeDispose` / `onUnmounted` 里清掉定时器和事件监听，否则内存泄漏。
- **VueUse vs React 的 ahooks**：两者定位类似，但 VueUse 基于响应式系统、返回 ref，ahooks 基于 hooks、返回状态值，不能互相搬代码。
- **按需引入**：VueUse 按函数分模块，支持 tree-shaking；`@vueuse/core` 是核心，还有 `@vueuse/integrations`（接第三方库）、`@vueuse/shared`。
- **怎么选**：常规需求（防抖、本地存储、交叉观察、鼠标位置、剪贴板）一律 VueUse；只要一两个简单函数又在意体积，可以只装对应函数或自己写十几行。
:::

- **`@vueuse/core`** <a href="https://www.npmjs.com/package/@vueuse/core" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@vueuse/core?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vueuse/vueuse" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vueuse/vueuse?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  组合式函数集合，SSR 安全、卸载自动清理（安装 `pnpm add @vueuse/core`）<br>
  示例：防抖搜索 + 触底加载 · [详细示例 →](#d-vueuse-core)

### `@vueuse/core` {#d-vueuse-core}

```ts
import { ref, watch } from 'vue'
import { useDebounceFn, useIntersectionObserver, useLocalStorage } from '@vueuse/core'

const keyword = useLocalStorage('search-keyword', '')   // 刷新后还在
const results = ref<Item[]>([])
const loading = ref(false)

const search = useDebounceFn(async () => {
  loading.value = true
  results.value = await api.search(keyword.value)
  loading.value = false
}, 300)

watch(keyword, search)

const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(
  sentinel,
  ([entry]) => {
    if (entry?.isIntersecting && !loading.value) loadMore()
  },
  { rootMargin: '200px' },   // 提前 200px 触发
)
```

```ts
import { useClipboard, useMouse, useDateFormat } from '@vueuse/core'

const { copy, copied } = useClipboard()
const { x, y } = useMouse()
const now = useDateFormat(new Date(), 'YYYY-MM-DD HH:mm:ss')
```

::: warning 坑
`useLocalStorage` 存对象走 JSON，`Date` / `Map` 会失真。`useClipboard` 在非 HTTPS 或非 localhost 下不可用，`copied` 一直是 false。VueUse 的函数会自动清理自身监听，但你在 `watch` / 回调里另起的定时器要自己用 `onScopeDispose` 清。SSR 下访问 DOM 相关函数要传 `ssrWidth` 之类参数或确保在客户端调用。
:::

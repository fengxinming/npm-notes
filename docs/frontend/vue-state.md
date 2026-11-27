# Vue 状态管理

Vue 3 的官方状态库是 Pinia，它取代了 Vuex。这一页讲清两者的差别，以及 Pinia 的持久化怎么做。

::: tip 同类怎么选
- **Pinia vs Vuex**：Pinia 是 Vuex 的官方继任者，去掉了 mutations（直接改 state）、没有嵌套 module（每个 store 独立）、typescript 推导更好、体积更小；Vuex 4 是 Vue 3 过渡期的兼容方案，新项目无需再用。
- **写法**：Pinia 支持选项式和组合式（setup store）两种写法，组合式和 `setup` 心智一致，推荐；Vuex 只有 options + mutation/action 分层。
- **持久化**：Pinia 默认不持久化，可以用 `pinia-plugin-persistedstate` 或直接用 `$subscribe` 手写（本页示例）。
- **怎么选**：Vue 3 新项目一律 `pinia`；老项目 Vuex 不用急着迁，能跑就留。跨组件共享的服务端数据交给 [Vue 数据请求](/frontend/vue-data)，别塞进 store。
:::

- **`pinia`** <a href="https://www.npmjs.com/package/pinia" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pinia?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vuejs/pinia" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vuejs/pinia?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 官方状态库，组合式写法、无 mutations、devtools 与 SSR 都支持（安装 `pnpm add pinia`）<br>
  示例：`storeToRefs` 保住响应性 · [详细示例 →](#d-pinia)
- **`pinia-plugin-persistedstate`** <a href="https://www.npmjs.com/package/pinia-plugin-persistedstate" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/pinia-plugin-persistedstate?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/prazdevs/pinia-plugin-persistedstate" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/prazdevs/pinia-plugin-persistedstate?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  声明式持久化插件，按 store 配置存哪些字段（安装 `pnpm add pinia-plugin-persistedstate`）<br>
  示例：`defineStore(..., { persist: true })` · [详细示例 →](#d-persistedstate)

### `pinia` {#d-pinia}

```ts
// stores/cart.ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', () => {
  const items = ref<{ id: string; price: number; qty: number }[]>([])
  const total = computed(() => items.value.reduce((s, i) => s + i.price * i.qty, 0))

  function add(id: string, price: number) {
    const hit = items.value.find((i) => i.id === id)
    hit ? hit.qty++ : items.value.push({ id, price, qty: 1 })
  }
  function clear() {
    items.value = []
  }

  return { items, total, add, clear }
})
```

```vue
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCartStore } from '@/stores/cart'

const cart = useCartStore()
const { items, total } = storeToRefs(cart)   // const { items } = cart 会丢响应性
const { add, clear } = cart                  // 函数可以直接解构
</script>
```

```ts
// 手写持久化，不额外装插件：store 实例上有 $subscribe
const cart = useCartStore()
cart.$subscribe((_mutation, state) => {
  localStorage.setItem('cart', JSON.stringify(state.items))
})
// 初始化时读回来
const saved = localStorage.getItem('cart')
if (saved) cart.items = JSON.parse(saved)
```

::: warning 坑
直接解构 store 的状态会丢响应性，必须 `storeToRefs`；函数和方法可以直接解构。SSR 下别直接碰 `localStorage`，要判断执行环境或用插件的 `storage` 配置。`$subscribe` 默认在 store 被修改后才触发，首屏要手动读回一次。
:::

### `pinia-plugin-persistedstate` {#d-persistedstate}

```ts
// main.ts
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)
```

```ts
// store 里声明持久化，默认存整个 store 到 localStorage
export const useCartStore = defineStore('cart', () => {
  // ...
}, {
  persist: {
    key: 'cart',
    storage: localStorage,
    pick: ['items'],   // 只存 items，不存函数 / 临时状态
  },
})
```

::: warning 坑
SSR 环境不要用 `localStorage`（服务端不存在），要把 `storage` 换成可在两端运行的方案，或开启 `persist` 的 SSR 配置。存的对象里别放 `Date` / `Map`，JSON 序列化会失真。多个 store 用了相同 `key` 会互相覆盖。
:::

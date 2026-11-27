# Vue 路由

路由这层 Vue 生态没有选择余地——`vue-router` 是官方实现，和 Vue 3 的响应式、组合式 API 深度契合。这里记下最容易踩的几个点：history 模式、守卫写法、参数取值。

::: tip 用哪个 history
- **`createWebHistory`**：URL 干净（`/order/1`），要服务端把所有路径回退到 `index.html`，否则刷新子路由 404；本地 dev server 已配好，生产 Nginx / 静态托管要手动配。
- **`createWebHashHistory`**：URL 带 `#`（`/#/order/1`），不依赖服务端配置，适合纯静态托管、无法改服务器的项目。
- **`createMemoryHistory`**：不碰地址栏，用于 SSR 和单测。
- **怎么选**：能控制服务端就 `createWebHistory`；纯静态托管又改不了配置就用 hash。
:::

- **`vue-router`** <a href="https://www.npmjs.com/package/vue-router" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vue-router?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vuejs/router" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vuejs/router?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · 官方路由（安装 `pnpm add vue-router`）<br>
  示例：守卫返回新 location · [详细示例 →](#d-vue-router)

### `vue-router` {#d-vue-router}

```ts
// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: () => import('@/views/Home.vue') },
    { path: '/order/:id', component: () => import('@/views/OrderDetail.vue'), props: true },
    { path: '/admin', component: () => import('@/views/Admin.vue'), meta: { requiresAuth: true } },
  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('token')) {
    // 返回新 location 即跳转；next('/login') 是 3.x 旧写法
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})
```

```vue
<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const id = String(route.params.id)          // params 一定是 string
const back = () => router.replace({ path: '/' })   // replace 不留历史栈
</script>
```

# React 状态管理

React 的状态库按"状态放在哪、怎么更新"分成三派：集中式 store（zustand、Redux Toolkit）、原子化（Jotai）、可变代理（Valtio）。这一页讲清什么时候用哪个。

::: tip 同类怎么选
- **模型**：`zustand` 是单个 store + selector 订阅，样板少、体积轻；`Redux Toolkit` 是集中式 + reducer + 不可变更新，强约定、devtools 与中间件生态最全；`Jotai` 是原子状态，依赖图自动追踪，按组件粒度订阅；`Valtio` 用 Proxy 让"改对象即改状态"，写法最像普通 JS。
- **心智负担**：zustand / Valtio 上手最快；Jotai 要理解 atom 派生；Redux Toolkit 概念最多但团队协作最可控。
- **体积**：zustand、Jotai、Valtio 都轻；Redux Toolkit 明显更重，换来的是 middleware 与成熟工具链。
- **怎么选**：中小型全局状态 → `zustand`；多组件共享、状态有依赖关系、想精细订阅 → `Jotai`；喜欢可变写法、状态结构复杂 → `Valtio`；大型团队、要时间旅行与严格规范 → `Redux Toolkit`。服务端数据（接口结果）不要放这些库，交给 [TanStack Query](/frontend/react-data)。
:::

- **`zustand`** <a href="https://www.npmjs.com/package/zustand" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/zustand?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/pmndrs/zustand" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/pmndrs/zustand?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  轻量全局 store，selector 订阅 + 中间件（安装 `pnpm add zustand`）<br>
  示例：`persist` + `useShallow` · [详细示例 →](#d-zustand)
- **`jotai`** <a href="https://www.npmjs.com/package/jotai" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/jotai?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/pmndrs/jotai" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/pmndrs/jotai?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  原子化状态，依赖自动追踪、按需订阅（安装 `pnpm add jotai`）<br>
  示例：`const count = atom(0)` + `useAtom(count)` · [详细示例 →](#d-jotai)
- **`valtio`** <a href="https://www.npmjs.com/package/valtio" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/valtio?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/pmndrs/valtio" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/pmndrs/valtio?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Proxy 驱动的可变状态，直接改对象就触发更新（安装 `pnpm add valtio`）<br>
  示例：`state.count++` + `useSnapshot(state)` · [详细示例 →](#d-valtio)
- **`@reduxjs/toolkit`** <a href="https://www.npmjs.com/package/@reduxjs/toolkit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@reduxjs/toolkit?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/reduxjs/redux-toolkit" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/reduxjs/redux-toolkit?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Redux 官方推荐写法，内置 immer、thunk 与 devtools（安装 `pnpm add @reduxjs/toolkit react-redux`）<br>
  示例：`createSlice` + `useSelector` · [详细示例 →](#d-rtk)

### `zustand` {#d-zustand}

```ts
// store/cart.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Item = { id: string; price: number; qty: number }
type CartState = {
  items: Item[]
  add: (id: string, price: number) => void
  clear: () => void
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (id, price) =>
        set((s) => {
          const hit = s.items.find((i) => i.id === id)
          return {
            items: hit
              ? s.items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i))
              : [...s.items, { id, price, qty: 1 }],
          }
        }),
      clear: () => set({ items: [] }),
    }),
    { name: 'cart', partialize: (s) => ({ items: s.items }) },   // 只存数据，不存函数
  ),
)
```

```tsx
import { useShallow } from 'zustand/react/shallow'
import { useCart } from '@/store/cart'

// 单个原始值：直接比
const total = useCart((s) => s.items.reduce((sum, i) => sum + i.price * i.qty, 0))

// 多个值：必须过 useShallow，否则每次渲染都是新对象，memo 全失效
const { items, clear } = useCart(useShallow((s) => ({ items: s.items, clear: s.clear })))

// 组件外读值用 getState，不要在渲染里直接调
const snapshot = useCart.getState().items
```

::: warning 坑
selector 返回对象时不加 `useShallow` 会导致每次渲染都重渲染。persist 默认存到 localStorage，SSR 下要配 `skipHydration` 或自定义 storage，否则服务端报错。
:::

### `jotai` {#d-jotai}

```tsx
import { atom, useAtom, useAtomValue } from 'jotai'

const countAtom = atom(0)
const doubleAtom = atom((get) => get(countAtom) * 2)   // 派生 atom，依赖自动追踪

function Counter() {
  const [count, setCount] = useAtom(countAtom)
  const double = useAtomValue(doubleAtom)
  return <button onClick={() => setCount((c) => c + 1)}>{count} → {double}</button>
}
```

```tsx
import { Provider } from 'jotai'

// 多实例 / SSR 时用 Provider 隔离 store；不写则全应用共享一个默认 store
<Provider><App /></Provider>
```

::: warning 坑
atom 定义在模块顶层是全局单例，所有用到它的组件共享；要每个列表项独立状态，得用 `atomFamily` 或 `useMemo(() => atom(...))`。派生 atom 依赖的 atom 变了会自动重算，别手动再存一份到 state 里。
:::

### `valtio` {#d-valtio}

```tsx
import { proxy, useSnapshot } from 'valtio'

const state = proxy({ count: 0, user: { name: 'a' } })

// 直接改，像普通对象
state.count++
state.user.name = 'b'

function Counter() {
  const snap = useSnapshot(state)   // 只能读 snap，不要写
  return <button onClick={() => state.count++}>{snap.count}</button>
}
```

::: warning 坑
组件里必须用 `useSnapshot` 读到的快照来渲染，直接读 `state` 不会触发重渲染。快照是只读的，写要走原始 `state`。Proxy 不支持 Map / Set 的深度追踪（要装 `proxy-compare` 的对应方案或改用普通对象）。
:::

### `@reduxjs/toolkit` {#d-rtk}

```ts
// store/counterSlice.ts
import { createSlice, configureStore } from '@reduxjs/toolkit'

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1 },   // 内部用 immer，可以"直接改"
  },
})

export const store = configureStore({ reducer: { counter: counterSlice.reducer } })
export const { increment } = counterSlice.actions
```

```tsx
import { useDispatch, useSelector } from 'react-redux'

const value = useSelector((s: RootState) => s.counter.value)
const dispatch = useDispatch()
<button onClick={() => dispatch(increment())}>{value}</button>
```

::: warning 坑
reducer 里"直接改 state"只在 RTK 的 createSlice 里成立（底层 immer），脱离它仍是不可变更新。`useSelector` 返回对象也会造成多余重渲染，配 `useShallow` 或 `react-redux` 的 equalityFn。异步逻辑用 `createAsyncThunk` 或 RTK Query，别在 reducer 里发请求。
:::

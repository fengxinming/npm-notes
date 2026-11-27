# Vue UI 组件

Vue 侧有三个组件库要选：按主题机制和按需引入方式定。图标另收 Iconify 和 lucide 两条。每个包各占一节，不在同一节里横向比。

- **`element-plus`** <a href="https://www.npmjs.com/package/element-plus" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/element-plus?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/element-plus/element-plus" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/element-plus/element-plus?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · CSS 变量主题 + resolver 按需引入（安装 `pnpm add element-plus`，另装 `unplugin-auto-import`、`unplugin-vue-components`）<br>
  示例：表单校验 + 分页表格 · [详细示例 →](#d-element-plus)

### `element-plus` {#d-element-plus}

```ts
// vite.config.ts
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  plugins: [
    AutoImport({ resolvers: [ElementPlusResolver()] }),   // ElMessage 这类函数
    Components({ resolvers: [ElementPlusResolver()] }),   // <el-xxx> 组件
  ],
})
```

```vue
<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

const formRef = ref<FormInstance>()
const form = reactive({ buyer: '' })
const rules: FormRules = { buyer: [{ required: true, trigger: 'blur' }] }

const page = ref(1)
const rows = ref<Order[]>([])
const total = ref(0)

async function load() {
  const res = await api.orders({ page: page.value, size: 20 })
  rows.value = res.list
  total.value = res.total
}
onMounted(load)

async function submit() {
  await formRef.value?.validate()     // 失败会 reject，异常在这里接住
  await api.createOrder(form)
  ElMessage.success('已创建')
  load()
}
</script>

<template>
  <el-form ref="formRef" :model="form" :rules="rules">
    <el-form-item label="收货人" prop="buyer"><el-input v-model="form.buyer" /></el-form-item>
    <el-button type="primary" @click="submit">提交</el-button>
  </el-form>

  <el-table :data="rows">
    <el-table-column prop="id" label="单号" width="160" />
    <el-table-column prop="amount" label="金额" width="120" />
  </el-table>
  <el-pagination v-model:current-page="page" :total="total" @current-change="load" />
</template>
```

```ts
// 深色只需切 <html class="dark">；主色覆盖变量即可，不用重新生成主题
import 'element-plus/theme-chalk/dark/css-vars.css'
// :root { --el-color-primary: #2f6fed; }
```

- **`naive-ui`** <a href="https://www.npmjs.com/package/naive-ui" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/naive-ui?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/tusen-ai/naive-ui" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/tusen-ai/naive-ui?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · 主题是 JS 对象，按组件名分组（安装 `pnpm add naive-ui`）<br>
  示例：themeOverrides + Provider 嵌套 · [详细示例 →](#d-naive-ui)

### `naive-ui` {#d-naive-ui}

```ts
// src/theme.ts
import type { GlobalThemeOverrides } from 'naive-ui'

export const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#2f6fed',
    primaryColorHover: '#4b83f0',
    borderRadius: '6px',
  },
}
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  NConfigProvider, NDialogProvider, NForm, NFormItem, NInput, NMessageProvider,
  darkTheme, dateZhCN, zhCN,
} from 'naive-ui'
import { themeOverrides } from './theme'

const isDark = ref(false)
const model = ref({ buyer: '' })
const rules = { buyer: { required: true, message: '请填收货人', trigger: 'blur' } }
</script>

<template>
  <n-config-provider
    :theme="isDark ? darkTheme : null"
    :theme-overrides="themeOverrides"
    :locale="zhCN"
    :date-locale="dateZhCN"
  >
    <n-dialog-provider>
      <n-message-provider>
        <n-form :model="model" :rules="rules">
          <n-form-item path="buyer" label="收货人">
            <n-input v-model:value="model.buyer" />
          </n-form-item>
        </n-form>
      </n-message-provider>
    </n-dialog-provider>
  </n-config-provider>
</template>

<!-- useMessage() 必须在 NMessageProvider 内调用，否则拿到 null；SSR 用 createDiscreteApi -->
```

- **`ant-design-vue`** <a href="https://www.npmjs.com/package/ant-design-vue" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ant-design-vue?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vueComponent/ant-design-vue" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vueComponent/ant-design-vue?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · Ant Design 体系的 Vue 实现，token 两级控制（安装 `pnpm add ant-design-vue`）<br>
  示例：`ConfigProvider` + 表单 + 表格 · [详细示例 →](#d-ant-design-vue)

### `ant-design-vue` {#d-ant-design-vue}

```vue
<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'

const theme = {
  token: { colorPrimary: '#1677ff', borderRadius: 6 },
  components: { Table: { headerBg: '#fafafa' } },
}

const form = reactive({ buyer: '' })
const rules = { buyer: [{ required: true, message: '请填收货人' }] }
const rows = ref<Order[]>([])
const pagination = reactive({ current: 1, pageSize: 20, total: 0 })

async function load() {
  const res = await api.orders({ page: pagination.current })
  rows.value = res.list
  pagination.total = res.total
}
onMounted(load)

const onFinish = (v: { buyer: string }) => api.createOrder(v)   // 校验通过才进来
</script>

<template>
  <a-config-provider :theme="theme">
    <a-form :model="form" :rules="rules" layout="inline" @finish="onFinish">
      <a-form-item name="buyer" label="收货人">
        <a-input v-model:value="form.buyer" />
      </a-form-item>
      <a-button type="primary" html-type="submit">提交</a-button>
    </a-form>

    <a-table
      row-key="id"
      :data-source="rows"
      :pagination="pagination"
      :columns="[
        { title: '单号', dataIndex: 'id' },
        { title: '金额', dataIndex: 'amount' },
      ]"
      @change="load"
    />
  </a-config-provider>
</template>
```

- **`@iconify/vue`** <a href="https://www.npmjs.com/package/@iconify/vue" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@iconify/vue?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/iconify/iconify" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/iconify/iconify?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue · 多图标集按名取，可联网也可离线（安装 `pnpm add @iconify/vue`）<br>
  示例：`<Icon icon="mdi:home" />` · [详细示例 →](#d--iconify-vue)

### `@iconify/vue` {#d--iconify-vue}

```ts
// 离线：把图标数据打进包，不再请求 Iconify API（另装 @iconify-json/mdi）
import { addCollection } from '@iconify/vue'
import mdi from '@iconify-json/mdi/icons.json'

addCollection(mdi as any)
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'

const expanded = ref(false)
</script>

<template>
  <Icon icon="mdi:home-outline" width="20" height="20" />
  <Icon icon="mdi:delete" :inline="true" class="text-red-500" />
  <!-- 动态名拼错不报错，只会渲染空白 -->
  <Icon :icon="`mdi:chevron-${expanded ? 'up' : 'down'}`" />
</template>
```

- **`lucide-vue-next`** <a href="https://www.npmjs.com/package/lucide-vue-next" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lucide-vue-next?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/lucide-icons/lucide" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lucide-icons/lucide?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue · 单风格线性图标，按名 import 才 tree-shake（安装 `pnpm add lucide-vue-next`）<br>
  示例：`<Camera :size="18" />` · [详细示例 →](#d-lucide-vue-next)

### `lucide-vue-next` {#d-lucide-vue-next}

```vue
<script setup lang="ts">
import { Camera, ChevronRight } from 'lucide-vue-next'
</script>

<template>
  <Camera :size="18" color="#2f6fed" :stroke-width="1.5" />
  <ChevronRight class="h-4 w-4 text-gray-400" />
</template>

<!-- import * as icons 会把整套打进包；size 与 class 同写时尺寸以 size 为准 -->
```

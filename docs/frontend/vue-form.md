# Vue 表单校验

字段多、规则互相依赖时值得；两三个必填用组件库自带 rules 就够。

- **`vee-validate`** <a href="https://www.npmjs.com/package/vee-validate" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vee-validate?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/logaretm/vee-validate" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/logaretm/vee-validate?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue / React 通用 · zod schema 当规则，类型自动推导（安装 `pnpm add vee-validate zod @vee-validate/zod`）<br>
  示例：`toTypedSchema(zodSchema)` · [详细示例 →](#d-vee-validate)

### `vee-validate` {#d-vee-validate}

```ts
// schema.ts
import { z } from 'zod'

export const signupSchema = z
  .object({
    email: z.string().email('邮箱格式不对'),
    password: z.string().min(8, '至少 8 位'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: '两次不一致', path: ['confirm'] })
```

```vue
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { signupSchema } from './schema'

const { handleSubmit, errors, defineField, isSubmitting } = useForm({
  validationSchema: toTypedSchema(signupSchema),
})

// 返回 [值, 绑定属性]，绑定属性里已含 onBlur/onInput
const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')
const [confirm, confirmAttrs] = defineField('confirm')

const onSubmit = handleSubmit(async (values) => {
  await api.signup(values)   // values 类型由 zod 推导
})
</script>

<template>
  <form @submit.prevent="onSubmit">
    <input v-model="email" v-bind="emailAttrs" />
    <p v-if="errors.email">{{ errors.email }}</p>
    <input v-model="password" v-bind="passwordAttrs" type="password" />
    <input v-model="confirm" v-bind="confirmAttrs" type="password" />
    <p v-if="errors.confirm">{{ errors.confirm }}</p>
    <button :disabled="isSubmitting">提交</button>
  </form>
</template>

<!-- 字段名必须和 schema 的 key 一致，写错不会报错也不会校验 -->
```

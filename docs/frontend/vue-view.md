# Vue 动效与展示

框架无关的放在前面：gsap 管时序，qrcode 出码；vue-i18n 管文案，vue-draggable-plus 管排序。

- **`gsap`** <a href="https://www.npmjs.com/package/gsap" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/gsap?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/greensock/GSAP" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/greensock/GSAP?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  通用 · 时间轴 + ScrollTrigger（安装 `pnpm add gsap`）<br>
  示例：`gsap.context` 保证卸载回收 · [详细示例 →](#d-gsap)

### `gsap` {#d-gsap}

```ts
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)   // 不注册，scrollTrigger 参数静默失效

const rootRef = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.6 } })
      .from('.hero-title', { y: 24, opacity: 0 })
      .from('.hero-cta', { y: 16, opacity: 0 }, '-=0.3')

    gsap.to('.parallax', {
      yPercent: -20,
      scrollTrigger: { trigger: '.section', start: 'top bottom', end: 'bottom top', scrub: true },
    })
  }, rootRef.value!)
})

onUnmounted(() => ctx?.revert())   // 不 revert 会留下滚动监听，HMR 时越叠越多
```

- **`vue-i18n`** <a href="https://www.npmjs.com/package/vue-i18n" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vue-i18n?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/intlify/vue-i18n" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/intlify/vue-i18n?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · 插值 / 复数 / 日期数字格式化（安装 `pnpm add vue-i18n`）<br>
  示例：`createI18n({ legacy: false })` · [详细示例 →](#d-vue-i18n)

### `vue-i18n` {#d-vue-i18n}

```ts
// i18n/index.ts
import { createI18n } from 'vue-i18n'
import en from './en.json'
import zhCN from './zh-CN.json'

export const i18n = createI18n({
  legacy: false,                 // 必须 false 才能 useI18n()
  locale: 'zh-CN',
  fallbackLocale: 'en',
  messages: { 'zh-CN': zhCN, en },
  numberFormats: {
    'zh-CN': { currency: { style: 'currency', currency: 'CNY' } },
    en: { currency: { style: 'currency', currency: 'USD' } },
  },
  datetimeFormats: {
    'zh-CN': { short: { year: 'numeric', month: '2-digit', day: '2-digit' } },
    en: { short: { year: 'numeric', month: 'short', day: '2-digit' } },
  },
})

// 懒加载语言包：切换时再 import，再 setLocaleMessage
export async function loadLocale(locale: 'zh-CN' | 'en') {
  const mod = await import(`./locales/${locale}.json`)
  i18n.global.setLocaleMessage(locale, mod.default)
  i18n.global.locale.value = locale
}
```

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t, n, d, locale } = useI18n()
</script>

<template>
  <p>{{ t('order.count', { n: 3 }) }}</p>       <!-- "共 3 条" / "3 items" -->
  <p>{{ n(1299, 'currency') }}</p>              <!-- ¥1,299.00 / $1,299.00 -->
  <p>{{ d(new Date(), 'short') }}</p>
</template>

<!-- 文案里要写字面花括号得转义：{'{'} -->
```

- **`vue-draggable-plus`** <a href="https://www.npmjs.com/package/vue-draggable-plus" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vue-draggable-plus?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/Alfred-Skyblue/vue-draggable-plus" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/Alfred-Skyblue/vue-draggable-plus?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · Sortablejs 封装，v-model 即最终顺序（安装 `pnpm add vue-draggable-plus sortablejs`）<br>
  示例：跨列表 + `group` 共享 · [详细示例 →](#d-vue-draggable-plus)

### `vue-draggable-plus` {#d-vue-draggable-plus}

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'

type Task = { id: number; text: string }
const todo = ref<Task[]>([{ id: 1, text: '写文档' }])
const done = ref<Task[]>([])

// 跨列表拖入时触发；两个列表 group 同名才能互拖
const onAdd = (e: { newIndex: number }) => {
  const moved = done.value[e.newIndex]
  if (moved) moved.text += ' · 完成'
}
</script>

<template>
  <div class="grid grid-cols-2 gap-4">
    <VueDraggable v-model="todo" group="task" :animation="150">
      <div v-for="t in todo" :key="t.id" class="cursor-move border p-2">{{ t.text }}</div>
    </VueDraggable>

    <VueDraggable v-model="done" group="task" :animation="150" @add="onAdd">
      <div v-for="t in done" :key="t.id" class="cursor-move border p-2">{{ t.text }}</div>
    </VueDraggable>
  </div>
</template>

<!-- items 必须有稳定 key；用 index 当 key 拖完会错位
     非组件场景：const { start, destroy } = useDraggable(el, list, { animation: 150 }) -->
```

- **`qrcode`** <a href="https://www.npmjs.com/package/qrcode" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/qrcode?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/soldair/node-qrcode" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/soldair/node-qrcode?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  通用 · 浏览器与 Node 都能出码（安装 `pnpm add qrcode`，TS 另装 `@types/qrcode`）<br>
  示例：`toDataURL` / `toCanvas` · [详细示例 →](#d-qrcode)

### `qrcode` {#d-qrcode}

```ts
import QRCode from 'qrcode'

// 屏幕上显示：出 dataURL 塞给 img
const dataUrl = await QRCode.toDataURL('https://example.com/order/123', {
  errorCorrectionLevel: 'M',   // L/M/Q/H，越高越抗污损，可编码内容越少
  margin: 1,                   // 白边，扫码枪需要
  width: 320,
  color: { dark: '#111827', light: '#ffffff' },
})

// 要下载：画到 canvas 再转 blob
const canvas = document.createElement('canvas')
await QRCode.toCanvas(canvas, text, { errorCorrectionLevel: 'H', width: 1024 })
const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
if (blob) saveAs(blob, 'qrcode.png')

// 终端调试：手机直接扫屏幕
console.log(await QRCode.toString('https://example.com', { type: 'terminal', small: true }))
```

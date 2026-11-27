# 样式方案

两个都是编译期原子类，框架无关，产物只含用到的类。

- **`tailwindcss`** <a href="https://www.npmjs.com/package/tailwindcss" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tailwindcss?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/tailwindlabs/tailwindcss" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/tailwindlabs/tailwindcss?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  通用 · v4 零配置，设计变量写 `@theme`（安装 `pnpm add -D tailwindcss @tailwindcss/vite`）<br>
  示例：`@theme` 定义色阶 · [详细示例 →](#d-tailwindcss)

### `tailwindcss` {#d-tailwindcss}

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [tailwindcss()] })
```

```css
/* src/style.css —— v4 没有 config 文件，设计变量写在 @theme */
@import "tailwindcss";

@theme {
  --color-brand-500: #2f6fed;   /* bg-brand-500 / text-brand-500 */
  --color-brand-600: #1f5ad4;
  --radius-card: 10px;          /* rounded-card */
}
```

```html
<div class="rounded-card border border-brand-500/20 bg-brand-500/5 p-4">
  <h2 class="text-brand-600">标题</h2>
</div>

<!-- 拼出来的类名扫不到：class="text-${c}-500" 无效 -->
```

- **`unocss`** <a href="https://www.npmjs.com/package/unocss" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/unocss?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/unocss/unocss" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unocss/unocss?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  通用 · 预设可换 + 自定义 rules/shortcuts + 图标类名（安装 `pnpm add -D unocss`）<br>
  示例：`shortcuts` + 自定义规则 · [详细示例 →](#d-unocss)

### `unocss` {#d-unocss}

```ts
// uno.config.ts
import { defineConfig, presetAttributify, presetIcons, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [presetWind3(), presetAttributify(), presetIcons({ scale: 1.2 })],
  shortcuts: {
    btn: 'px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700',
    card: 'rounded-lg border border-gray-200 bg-white p-4 dark:bg-gray-900',
  },
  rules: [
    [/^safe-top-(\d+)$/, ([, d]) => ({ paddingTop: `calc(${d}px + env(safe-area-inset-top))` })],
  ],
})
```

```ts
// vite.config.ts
import UnoCSS from 'unocss/vite'
export default defineConfig({ plugins: [UnoCSS()] })
```

```html
<div class="card">
  <button class="btn">保存</button>
  <i class="i-mdi-home text-xl" />          <!-- 需装 @iconify-json/mdi -->
</div>
```

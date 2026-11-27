# Vue 富文本

headless 编辑器，工具栏自绘；自带 UI 的编辑器（Quill、wangEditor）未收。

- **`@tiptap/vue-3`** <a href="https://www.npmjs.com/package/@tiptap/vue-3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@tiptap/vue-3?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/ueberdosis/tiptap" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ueberdosis/tiptap?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vue 3 · headless 编辑器，扩展制（安装 `pnpm add @tiptap/vue-3 @tiptap/starter-kit`）<br>
  示例：`useEditor` + `chain().focus()` · [详细示例 →](#d--tiptap-vue-3)

### `@tiptap/vue-3` {#d--tiptap-vue-3}

```ts
import { onBeforeUnmount, ref } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'

const html = ref('')
const editor = useEditor({
  content: '<p>开始写…</p>',
  extensions: [StarterKit],
  onUpdate: ({ editor }) => {
    html.value = editor.getHTML()   // 存 HTML；要 JSON 用 editor.getJSON()
  },
})

const bold = () => editor.value?.chain().focus().toggleBold().run()
const h2 = () => editor.value?.chain().focus().toggleHeading({ level: 2 }).run()
const isBold = () => editor.value?.isActive('bold') ?? false

onBeforeUnmount(() => editor.value?.destroy())   // 不销毁会留下扩展的 DOM 监听
```

```vue
<template>
  <div v-if="editor" class="flex gap-1 border-b pb-2">
    <button :class="{ 'bg-gray-200': isBold() }" @click="bold">B</button>
    <button @click="h2">H2</button>
  </div>
  <EditorContent :editor="editor" class="prose max-w-none" />
</template>

<!-- editor 是 ShallowRef<Editor | undefined>：模板直接用，JS 里要 .value -->
```

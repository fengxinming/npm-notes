<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

// 分类首页的卡片。
// 两个坑在这里一起处理：
//   1. 原始 <a href="/xxx"> 不会被 VitePress 补 base，部署在 /npm-notes/ 下会 404；
//   2. 生成的文件永远是 xxx.html，所以非目录页必须带 .html 才能被 GitHub Pages 命中
//      （GitHub Pages 不做 clean URL 重写，config 里 cleanUrls 已关）。
const props = defineProps<{
  href: string
  title: string
  desc?: string
  meta?: string
}>()

const { site } = useData()

const url = computed(() => {
  const base = site.value.base.replace(/\/$/, '')
  const path = props.href.startsWith('/') ? props.href : `/${props.href}`

  // 目录页（/utils/）保持原样，浏览器会取 index.html
  const isDir = path.endsWith('/')
  const hasExt = /\.[a-z0-9]+$/i.test(path)

  return `${base}${isDir || hasExt ? path : `${path}.html`}`
})
</script>

<template>
  <a class="pkg-card" :href="url">
    <div class="pkg-card-title">{{ title }}</div>
    <div v-if="desc" class="pkg-card-desc">{{ desc }}</div>
    <div v-if="meta" class="pkg-card-meta">{{ meta }}</div>
  </a>
</template>

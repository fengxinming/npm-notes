import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './tailwindcss.css'
import './custom.styl'
import PkgCard from './components/PkgCard.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 分类首页的卡片：内部会把 /xxx 补成 base + /xxx，别再用原始 <a href>
    app.component('PkgCard', PkgCard)
  },
} satisfies Theme

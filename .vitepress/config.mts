import { defineConfig } from 'vitepress'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

// 文件名 -> 侧栏显示名；未列出的文件自动回退为文件名，所以新增文档无需改这里
const TITLES: Record<string, string> = {
  base: '基础工具',
  cli: 'CLI 与工具开发',
  build: '构建',
  quality: '规范与质量',
  test: '测试',
  schema: '校验与类型',
  network: '请求与抓取',
  data: '数据处理',
  server: 'HTTP 服务框架',
  runtime: '运行时与部署',
  database: '数据库与 ORM',
  cache: '缓存',
  auth: '认证与安全',
  job: '任务与队列',
  observability: '日志与可观测性',
  'react-ui': 'UI 组件',
  'react-state': '状态管理',
  'react-data': '数据请求',
  'react-chart': '图表',
  'vue-ui': 'UI 组件',
  'vue-state': '状态管理',
  'vue-router': '路由',
  'vue-composables': '组合式工具',
  'vue-data': '数据请求',
  'vue-form': '表单校验',
  'vue-editor': '富文本',
  'vue-view': '动效与展示',
  'vue-chart': '图表',
  style: '样式方案',
  chart: '通用图表',
}

// 从 frontmatter 读标题与排序；没有 frontmatter 时回退到 TITLES 或文件名
function readMeta(file: string) {
  const block = readFileSync(file, 'utf-8').match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const body = block?.[1] ?? ''
  const title = body.match(/^title:\s*(.+)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, '')
  const order = Number(body.match(/^order:\s*(\d+)/m)?.[1])
  return { title, order: Number.isNaN(order) ? 999 : order }
}

// 扫描某个分类目录生成侧栏条目；可选 filter 用于前端按 React/Vue/通用拆分
function scan(dir: string, prefix: string, filter?: (name: string) => boolean) {
  return readdirSync(resolve(here, '..', 'docs', dir))
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => f.replace(/\.md$/, ''))
    .filter((name) => !filter || filter(name))
    .map((name) => {
      const meta = readMeta(resolve(here, '..', 'docs', dir, `${name}.md`))
      return { name, text: meta.title ?? TITLES[name] ?? name, order: meta.order }
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map(({ name, text }) => ({ text, link: `${prefix}${name}` }))
}

// 每个路径前缀一份独立 sidebar：进哪个分类就只看到那个分类的条目
const sidebar = {
  '/utils/': [
    { text: '基础库总览', link: '/utils/' },
    ...scan('utils', '/utils/'),
  ],
  '/cli/': [
    { text: '终端与 CLI 总览', link: '/cli/' },
    ...scan('cli', '/cli/'),
  ],
  '/engineering/': [
    { text: '工程化总览', link: '/engineering/' },
    ...scan('engineering', '/engineering/', (n) => n !== 'base' && n !== 'cli'),
  ],
  '/backend/': [
    { text: 'Node 服务端总览', link: '/backend/' },
    ...scan('backend', '/backend/'),
  ],
  '/frontend/': [
    { text: '界面总览', link: '/frontend/' },
    { text: 'React', items: scan('frontend', '/frontend/', (n) => n.startsWith('react-')) },
    { text: 'Vue', items: scan('frontend', '/frontend/', (n) => n.startsWith('vue-')) },
    {
      text: '通用',
      items: scan('frontend', '/frontend/', (n) => !n.startsWith('react-') && !n.startsWith('vue-')),
    },
  ],
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base: '/npm-notes/',
  srcDir: 'docs',

  vite: {
    plugins: [tailwindcss()],
  },

  title: 'npm 包备忘录',
  description: '按用途分类的 npm 包速查手册',
  lang: 'zh-CN',
  // GitHub Pages 不做 clean URL 重写：生成的 utils/functions.html 必须带后缀访问，
  // 所以这里必须是 false，否则线上所有内链全部 404。
  cleanUrls: false,

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '基础库', link: '/utils/' },
      { text: '终端与 CLI', link: '/cli/' },
      { text: '工程化', link: '/engineering/' },
      { text: 'Node 服务端', link: '/backend/' },
      { text: '界面', link: '/frontend/' },
    ],

    sidebar,

    outline: { level: [2, 3], label: '本页目录' },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索 npm 包', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询',
            displayDetails: '查看详情',
            backButtonTitle: '返回',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    editLink: {
      pattern: 'https://github.com/fengxinming/npm-notes/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页',
    },

    lastUpdated: {
      text: '最后更新于',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/fengxinming/npm-notes' },
    ],
  },
})

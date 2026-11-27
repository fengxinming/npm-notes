---
layout: home

hero:
  name: npm 包备忘录
  text: 一个用途一页，同类包横向对比
  tagline: 先看用途定位，再看同类怎么选，最后抄一段能跑的示例 —— 找包十秒钟

features:
  - title: 基础库
    details: 工具函数、日期、ID、类名、校验、结构化数据、HTTP、日志、压缩 —— 前后端都用的公共底座
    link: /utils/
  - title: 终端与 CLI
    details: 参数解析、终端着色、输出与进度、交互提问、文件与子进程、运行 TS、发版
    link: /cli/
  - title: 工程化
    details: 构建器、库构建、monorepo、Lint 与格式化、类型工具、单测与端到端、编辑器配置
    link: /engineering/
  - title: Node 服务端
    details: HTTP 框架、运行时与部署、数据库与 ORM、缓存、认证、任务队列、可观测性
    link: /backend/
  - title: 界面
    details: 组件库、状态管理、路由、数据请求、表单、富文本、动效、图表、样式
    link: /frontend/
---

## 这本书怎么分

分域只用了两个维度，其它维度都会被绕回来：

| 维度 | 回答的问题 | 域 |
|---|---|---|
| **运行环境** | 这段代码在哪跑 | 基础库（跨端）/ 服务端（Node）/ 界面（浏览器） |
| **生命周期** | 什么时候跑 | 终端与 CLI（写工具时）/ 工程化（构建、检查、测试） |

因为维度和维度之间不冲突，所以**一个包只会有一个主页**。`zod` 的主页在[运行时校验](/utils/validation)，写接口时只留一行指过去；`tsx` 的主页在[运行 TypeScript](/cli/run)，服务端的部署页只链接不重写。

## 每页是什么样

<div class="pkg-grid">
  <div class="pkg-card pkg-card-static">
    <div class="pkg-card-title">① 默认选择</div>
    <div class="pkg-card-desc">页面最上面一句话给答案。赶时间看完这行就能走。</div>
  </div>
  <div class="pkg-card pkg-card-static">
    <div class="pkg-card-title">② 对比表</div>
    <div class="pkg-card-desc">同类包一行一个，列出定位、依赖、体积、运行环境这些真正影响选型的差别。</div>
  </div>
  <div class="pkg-card pkg-card-static">
    <div class="pkg-card-title">③ 各包详解</div>
    <div class="pkg-card-desc">定位一句、安装命令、能直接抄的最小示例，再附一个真实踩过的坑。</div>
  </div>
  <div class="pkg-card pkg-card-static">
    <div class="pkg-card-title">④ 怎么选</div>
    <div class="pkg-card-desc">按「你的情况 → 用谁」收尾，把选择权交回给你。</div>
  </div>
</div>

## 三条写作原则

- **一页一个用途**。不做「工具函数 + 日期 + ID」这种大杂烩页——想找终端颜色，不用先猜它在哪篇里。
- **版本号和下载量不进正文**。那种数字三个月就过期，交给页面上的动态徽章；正文只写不会变的判断（依赖多少、是不是纯 ESM、还在不在 0.x）。
- **坑要写真的**。复述官方文档不算坑，写「不写这个判断会发生什么」才算。

## 找不到想要的包

先在右上角搜索里搜包名。搜不到说明确实还没收——`docs/` 下每个文件就是一个用途，新增一页只要在 frontmatter 写 `title` 和 `order`，侧栏会自动出现，不用改配置。

# 测试

单元测试统一用 Vitest，端到端用 Playwright，接口 mock 用 MSW。三者可独立上，也能串成一条链。

## 单元测试 {#unit}

::: tip 同类怎么选（DOM 模拟二选一）
- **依赖与体积**：`happy-dom` 依赖较少、更快；`jsdom` 依赖明显更多，换来更全的浏览器行为模拟。
- **能力**：`jsdom` 覆盖更全，`getComputedStyle`、事件冒泡这些边角行为更接近浏览器；`happy-dom` 只实现常用 API，跑得更快。
- **怎么选**：只用到 DOM API 的存在 → `happy-dom`；要测样式计算或更贴近浏览器的行为 → `jsdom`。
:::

- **`vitest`** <a href="https://www.npmjs.com/package/vitest" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vitest?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vitest-dev/vitest" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vitest-dev/vitest?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vite 同源的单测框架，零配置、快、API 兼容 jest（安装 `pnpm add -D vitest`）<br>
  示例：`vitest run --coverage` · [详细示例 →](#d-vitest)
- **`@vitest/coverage-v8`** <a href="https://www.npmjs.com/package/@vitest/coverage-v8" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@vitest/coverage-v8?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vitest-dev/vitest" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vitest-dev/vitest?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  基于 V8 的覆盖率，不用装 babel，配 Vitest 最省事（安装 `pnpm add -D @vitest/coverage-v8`）<br>
  示例：`coverage: { provider: 'v8' }` · [详细示例 →](#d-vitest-coverage-v8)
- **`happy-dom`** <a href="https://www.npmjs.com/package/happy-dom" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/happy-dom?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/capricorn86/happy-dom" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/capricorn86/happy-dom?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  轻量 DOM 实现，比 jsdom 快，日常组件测试够用（安装 `pnpm add -D happy-dom`）<br>
  示例：`environment: 'happy-dom'` · [详细示例 →](#d-happy-dom)
- **`jsdom`** <a href="https://www.npmjs.com/package/jsdom" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/jsdom?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/jsdom/jsdom" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/jsdom/jsdom?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  最接近浏览器行为的 DOM 实现，兼容性更好、也偏重（安装 `pnpm add -D jsdom`）<br>
  示例：`environment: 'jsdom'` · [详细示例 →](#d-jsdom)

### `vitest` {#d-vitest}

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'happy-dom',
    coverage: { provider: 'v8', reporter: ['text', 'html'] },
  },
})
```

### `@vitest/coverage-v8` {#d-vitest-coverage-v8}

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',            // 换掉默认的 istanbul，快很多
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/types/**'],
      thresholds: { lines: 80, functions: 80 },
    },
  },
})
```

### `happy-dom` {#d-happy-dom}

```ts
// vitest.config.ts —— 比 jsdom 快，多数组件测试够用
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'happy-dom' },
})

// 单个文件切换环境
// /** @vitest-environment happy-dom */
// import { render } from '@testing-library/vue'
```

### `jsdom` {#d-jsdom}

```ts
// vitest.config.ts —— 兼容性最全，某些依赖真浏览器 API 的库只能用它
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'jsdom', setupFiles: ['./test/setup.ts'] },
})

// test/setup.ts
import '@testing-library/jest-dom/vitest'
```

## 端到端 {#e2e}

::: tip 同类怎么选
- **跑法**：`@playwright/test` 在 Node 里驱动真浏览器，可无头、可多浏览器并行；`cypress` 在浏览器内跑，带交互式 runner。
- **体积与依赖**：`@playwright/test` 本体很轻，但浏览器要单独下载；`cypress` 依赖多、安装包重，换来内置的交互式 runner。
- **怎么选**：CI 无头、要多浏览器矩阵 → `playwright`；调试时要手动点、看重放 UI → `cypress`。
:::

- **`@playwright/test`** <a href="https://www.npmjs.com/package/@playwright/test" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@playwright/test?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/microsoft/playwright" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/microsoft/playwright?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  主流 E2E 框架，多浏览器、自动等待、trace 调试都好用（安装 `pnpm add -D @playwright/test`）<br>
  示例：`await page.goto('/')` · [详细示例 →](#d-playwright-test)
- **`cypress`** <a href="https://www.npmjs.com/package/cypress" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cypress?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/cypress-io/cypress" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cypress-io/cypress?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  交互式调试体验好，历史项目里最常见（安装 `pnpm add -D cypress`）<br>
  示例：`cypress open` · [详细示例 →](#d-cypress)

### `@playwright/test` {#d-playwright-test}

```ts
// e2e/home.spec.ts
import { expect, test } from '@playwright/test'

test('首页能打开', async ({ page }) => {
  await page.goto('http://localhost:5173')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
```

### `cypress` {#d-cypress}

```ts
// cypress.config.ts
import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: { baseUrl: 'http://localhost:5173', supportFile: 'cypress/support/e2e.ts' },
  viewport: { width: 1280, height: 800 },
})

// cypress/e2e/login.cy.ts
it('登录后进入首页', () => {
  cy.visit('/login')
  cy.findByLabelText('邮箱').type('a@b.com')
  cy.findByRole('button', { name: '登录' }).click()
  cy.url().should('include', '/dashboard')
})
```

## 接口 Mock {#mock}

- **`msw`** <a href="https://www.npmjs.com/package/msw" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/msw?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/mswjs/msw" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/mswjs/msw?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  在网络层拦截请求，单测、开发、浏览器共用一套 handler（安装 `pnpm add -D msw`）<br>
  示例：`http.get('/api/user', resolver)` · [详细示例 →](#d-msw)

### `msw` {#d-msw}

```ts
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const server = setupServer(
  http.get('https://api.example.com/user', () =>
    HttpResponse.json({ name: 'Jesse' }),
  ),
)
```

---
title: 交互提问
order: 40
---

# 交互提问

脚手架问用户几个问题：项目名、包管理器、要不要初始化 git。难点不在"怎么问"，在**取消**和**非交互环境**。

::: tip 默认选择
新 CLI 用 `@clack/prompts`——外观最现代、`group()` 能把多个问题串成一次交互、自带 spinner。只问两三个简单问题、不想背依赖，用 `prompts`。
:::

## 对比

| 包 | 外观 | 拆包 | 取消处理 | 依赖 | 适合 |
|---|---|---|---|---|---|
| `@clack/prompts` | 最现代 | 是 | `isCancel(result)` | 少 | 新项目 |
| `@inquirer/prompts` | 传统 | 每个 prompt 一个包 | 抛 `ExitPromptError` | 多 | 需要 inquirer 生态 |
| `prompts` | 朴素 | 否 | `onCancel` 回调 | 最少 | 问题固定的脚本 |

## `@clack/prompts`

<a href="https://www.npmjs.com/package/@clack/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@clack/prompts?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/bombshell-dev/clack" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/bombshell-dev/clack?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add @clack/prompts
```

```ts
import { intro, outro, text, select, confirm, group, spinner, isCancel, cancel } from '@clack/prompts'

intro('创建项目')

const result = await group(
  {
    name: () => text({ message: '项目名？', placeholder: 'my-app',
      validate: (v) => /^[a-z0-9-]+$/.test(v) ? undefined : '只能用小写字母、数字和短横线' }),
    pm: () => select({ message: '包管理器？', options: [
      { value: 'pnpm', label: 'pnpm' },
      { value: 'npm', label: 'npm' },
    ] }),
    git: () => confirm({ message: '初始化 git？', initialValue: true }),
  },
  { onCancel: () => { cancel('已取消'); process.exit(0) } },
)

if (isCancel(result)) process.exit(1)

const s = spinner()
s.start('安装依赖')
await install(result.name, result.pm)
s.stop('安装完成')

outro(`cd ${result.name} && ${result.pm} dev`)
```

::: warning 坑
**取消是返回一个 symbol，不是抛异常**。不写 `isCancel(result)` 判断，取消后 `result.name` 会是 `undefined`，一路传到 `fs.mkdir(undefined)` 才炸，报错位置离真实原因十万八千里。`group()` 里每个 prompt 都要经过这个判断。

`select` 的选项字段是 `options` + `{ value, label }`，`prompts` 用的是 `choices` + `{ title, value }`——两套字段名不通用，迁移时最容易漏。
:::

## `@inquirer/prompts`

<a href="https://www.npmjs.com/package/@inquirer/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@inquirer/prompts?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/SBoudrias/Inquirer.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/SBoudrias/Inquirer.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add @inquirer/prompts
```

```ts
import { input, select, confirm } from '@inquirer/prompts'

try {
  const name = await input({
    message: '项目名？',
    default: 'my-app',
    validate: (v) => /^[a-z0-9-]+$/.test(v) || '只能用小写字母、数字和短横线',
  })
  const pm = await select({
    message: '用哪个包管理器？',
    choices: [{ name: 'pnpm', value: 'pnpm' }, { name: 'npm', value: 'npm' }],
  })
  const git = await confirm({ message: '初始化 git？', default: true })
} catch (e) {
  if (e instanceof Error && e.name === 'ExitPromptError') process.exit(1)   // Ctrl+C
  throw e
}
```

`@inquirer/prompts` 是模块化的新入口，`input` / `select` / `confirm` 各自是一个包，按需安装时只装用到的。

::: warning 坑
新版**不导出 `isCancel`**，取消是以 `ExitPromptError` 异常抛出的。老代码里 `const answer = await confirm(...); if (isCancel(answer)) ...` 的写法迁移过来会直接运行时报 `isCancel is not a function`。
:::

## `prompts`

<a href="https://www.npmjs.com/package/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/prompts?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/terkelg/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/prompts/prompts?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add prompts
```

```ts
import prompts from 'prompts'

const answers = await prompts(
  [
    { type: 'text', name: 'name', message: '项目名', initial: 'my-app' },
    { type: 'select', name: 'pm', message: '包管理器', choices: [
      { title: 'pnpm', value: 'pnpm' },
      { title: 'npm', value: 'npm' },
    ] },
    { type: 'confirm', name: 'git', message: '初始化 git？', initial: true },
  ],
  { onCancel: () => process.exit(1) },
)
```

配置驱动、问题固定时最省代码。但项目已多年没有新版本，别再指望新特性。

::: warning 坑
用户在任一问题按 Ctrl+C，`prompts` 会**静默返回不完整的对象**（后面的字段直接缺失）。不传 `onCancel` 的话，后面读 `answers.git` 拿到 `undefined`。永远传 `onCancel`。
:::

## 非交互环境怎么处理

CI、`--yes`、管道输入（`echo | tool`）下不该弹问题。判断条件：

```ts
const interactive = process.stdin.isTTY && !flags.yes
```

不交互时用默认值，别让 `tool < /dev/null` 卡死——这类问题在 Docker 里 build 镜像时最常撞上，表现为构建永远不结束。

## 怎么选

| 情况 | 选择 |
|---|---|
| 新项目，想要好看的交互 | `@clack/prompts` |
| 需要 inquirer 的生态（自定义 prompt） | `@inquirer/prompts` |
| 两三个固定问题，依赖越少越好 | `prompts` |
| 已有 CLI 框架（cac/commander） | 用框架自带的，别再加一层 |

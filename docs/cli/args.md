---
title: 参数解析
order: 10
---

# 参数解析

先把一件事分清：`process.argv` 是 `['node', '/path/bin.js', 'build', '--watch']`，你要的永远是从第 3 个开始。所有库都假设你已经切过了（`cac`、`commander` 内部帮你切，其余要自己 `slice(2)`）。

::: tip 默认选择
要子命令 + 自动 help → `cac`（代码最短）；团队项目、要成熟文档 → `commander`；只有几个 flag、不想引入框架 → `mri`。
:::

## 对比

| 包 | 定位 | 子命令 | 自动 help | 类型推导 | 依赖 | 适合 |
|---|---|---|---|---|---|---|
| `cac` | 轻量框架 | 有 | 有 | 弱 | 0 | 绝大多数新 CLI |
| `commander` | 主流框架 | 有 | 有 | 弱 | 0 | 长期维护的项目 |
| `yargs` | 重量级框架 | 有 | 有 | 中 | 多 | 参数复杂、要校验/国际化 |
| `meow` | 文案驱动 | 弱 | README 式 | 弱 | 0 | 帮助文档想手写 |
| `mri` | 纯解析 | 无 | 无 | 无 | 0 | 简单脚本 |
| `minimist` | 纯解析 | 无 | 无 | 无 | 0 | 兼容老代码 |
| `arg` | 纯解析 | 无 | 无 | **强** | 0 | 参数固定的小工具 |

关键取舍：**框架 vs 纯解析器**。框架能生成 `--help`、处理 `--version`、把 `-abc` 拆成三个布尔；纯解析器只把 argv 变对象，help 得自己写。写给人用的命令选框架，写给自己用的脚本选解析器。

## `cac`

<a href="https://www.npmjs.com/package/cac" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cac?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/cacjs/cac" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cacjs/cac?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add cac
```

```ts
#!/usr/bin/env node
import { cac } from 'cac'

const cli = cac('mytool')

cli
  .command('build [dir]', '构建项目')
  .option('--watch', '监听文件变化')
  .option('-p, --port <n>', '端口', { type: [Number], default: 3000 })
  .action((dir = '.', options) => {
    console.log(dir, options.watch, options.port)
  })

cli.help()
cli.version('0.1.0')
cli.parse()
```

`cac` 的 `parse()` 会自动从 `process.argv` 里切掉前两项，不用自己 `slice`。

::: warning 坑
`cli.parse()` 之后如果没有任何命令命中，`cac` **不会报错退出**——命令名拼错时脚本静默结束、退出码 0，CI 里会当成成功。要显式判断有没有命中：

```ts
cli.parse()
if (!cli.matchedCommand) {
  cli.outputHelp()
  process.exit(1)
}
```
:::

## `commander`

<a href="https://www.npmjs.com/package/commander" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/commander?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/tj/commander.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/tj/commander.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add commander
```

```ts
#!/usr/bin/env node
import { Command } from 'commander'

const program = new Command()

program
  .name('mytool')
  .argument('<dir>', '目标目录')
  .option('-w, --watch', '监听模式')
  .option('-p, --port <n>', '端口', Number)      // 第三参是解析函数
  .action((dir, options) => {
    console.log(dir, options.watch, options.port)
  })

program.parse()
```

::: warning 坑
`<dir>` 是必填、`[dir]` 是可选——写成 `<dir>` 而用户没传，commander 会 `process.exit(1)`，你在 `action` 里加的 try/catch 根本执行不到。需要在测试里跑 CLI 时用 `.exitOverride()`。
:::

## `yargs`

<a href="https://www.npmjs.com/package/yargs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/yargs?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/yargs/yargs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/yargs/yargs?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add yargs
```

```ts
#!/usr/bin/env node
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

const argv = await yargs(hideBin(process.argv))
  .option('env', { choices: ['dev', 'prod'] as const, default: 'dev' })
  .option('port', { type: 'number', default: 3000 })
  .demandOption('name')
  .strict()                         // 未知参数直接报错
  .parse()

console.log(argv.name, argv.env, argv.port)
```

必须用 `hideBin(process.argv)`，直接传 `process.argv` 会把 `node`、脚本路径当成位置参数。

## 纯解析器

### `mri`

```ts
import mri from 'mri'

const argv = mri(process.argv.slice(2), {
  alias: { w: 'watch' },
  boolean: ['watch'],
  default: { port: 3000 },
  string: ['out'],
})

// node cli.mjs -w --out build
// => { _: [], w: true, watch: true, out: 'build', port: 3000 }
```

### `minimist`

```ts
import minimist from 'minimist'

const argv = minimist(process.argv.slice(2), {
  string: ['out'],
  boolean: ['watch'],
  alias: { w: 'watch', o: 'out' },
  default: { out: 'dist' },
})
```

::: warning 坑
`minimist` 有个历史包袱：`--no-foo` 会得到 `foo: false`，`--foo=1 --foo=2` 会变成数组 `[1, 2]`。不显式声明 `string` / `boolean` 时，`--port 3000` 直接给你 `port: 3000`（number），但 `--port 03000` 会变字符串。参数类型永远显式声明，别靠猜。

`mri` 的 API 与它几乎一致、体积更小，新代码没理由再用 `minimist`。
:::

### `arg`

```ts
import arg from 'arg'

const args = arg({
  '--watch': Boolean,
  '--port': Number,
  '-w': '--watch',      // 数组第一项是别名映射
  '-p': '--port',
})

const port = args['--port'] ?? 3000   // 类型自动推成 boolean / number
```

`arg` 是唯一一个**参数类型直接体现在 TS 类型上**的解析器，代价是必须提前把所有 flag 声明完（不允许未知参数）。

## 怎么选

| 情况 | 选择 |
|---|---|
| 有子命令（`tool build` / `tool dev`） | `cac` |
| 团队长期维护，别人要读文档 | `commander` |
| 参数多、要必填校验和 choices | `yargs` |
| 帮助文案想自己排版 | `meow` |
| 就三五个 flag 的内部脚本 | `mri` |
| 参数固定、要类型推导 | `arg` |

---
title: 输出与进度
order: 30
---

# 输出与进度

"输出"在 CLI 里其实有三件事，别混：

| 要什么 | 用什么 | 库 |
|---|---|---|
| 转圈 / 进度条，告诉用户"还在跑" | spinner | `ora`、`@clack/prompts` 的 spinner |
| 分级日志（info/success/warn/error） | logger | `consola`、`pino`（见[日志](/utils/log)） |
| 对齐的表格 / 任务清单 | table、task list | `cli-table3`、`listr2` |

::: tip 默认选择
spinner 用 `ora`；工具自己的日志用 `consola`；要打表格用 `cli-table3`；多个步骤串行执行用 `listr2`。
:::

## 对比

| 包 | 作用 | 依赖 | 适合 |
|---|---|---|---|
| `ora` | spinner + 状态符号 | 少 | 单步长任务 |
| `consola` | 分级日志 + 简易 prompt | 0 | 工具的统一输出层 |
| `cli-table3` | 终端表格 | 少 | 打对比结果 |
| `listr2` | 多任务清单 + 并发 | 中 | 脚手架的多步骤流程 |

## `ora`

<a href="https://www.npmjs.com/package/ora" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ora?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/sindresorhus/ora" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/ora?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add ora
```

```ts
import ora from 'ora'
import { execa } from 'execa'

const spinner = ora('正在安装依赖').start()

try {
  await execa('pnpm', ['install'], { stdio: 'ignore' })
  spinner.succeed('安装完成')
} catch (e) {
  spinner.fail('安装失败')
  throw e
}
```

::: warning 坑
`ora` 会**独占 stdout 的最后一行**。在 spinner 运行期间 `console.log` 任何东西，输出会和转圈动画叠在一起糊掉。要么先 `spinner.stop()` 再 log，要么改用 `consola`（它内部处理了这件事）。

另一个坑：`spinner.text = '...'` 只能更新文字，不能改变 spinner 的启动状态；任务结束忘了调 `succeed()` / `fail()`，进程退出时那行会残留一个转圈的残影。
:::

## `consola`

<a href="https://www.npmjs.com/package/consola" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/consola?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/unjs/consola" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unjs/consola?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add consola
```

```ts
import { createConsola } from 'consola'

const logger = createConsola({ level: 3 })   // 0 silent … 5 trace
const build = logger.withTag('build')

build.start('开始打包')
build.success('完成')
build.warn('有 2 个文件被跳过')
build.error(new Error('端口被占用'))
build.box('全部完成')
```

带图标、带等级、带 tag，输出比 `console.log` 好读得多，而且 `level` 一处控制全项目的日志量。

::: warning 坑
`consola` 的 `error()` 传 `Error` 实例才会打堆栈；传字符串只打一行。上线排查时少了堆栈就白打了。

它和 [pino](/utils/log) 不是一类东西：`consola` 面向**人读的终端输出**，`pino` 面向**机器读的 JSON 日志**。工具用 consola，服务用 pino，别在服务里用 consola。
:::

## `cli-table3`

<a href="https://www.npmjs.com/package/cli-table3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cli-table3?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/cli-table/cli-table3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cli-table/cli-table3?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add cli-table3
```

```ts
import Table from 'cli-table3'

const table = new Table({
  head: ['包名', '周下载', '版本'],
  colWidths: [20, 12, 10],
  style: { head: [], border: [] },
})

table.push(['vite', '288M', '8.3.8'], ['zod', '74M', '4.6.7'])
console.log(table.toString())
```

::: warning 坑
中文是**双宽字符**，`colWidths` 按字符数算，一列中文会撑破对齐。要么用 `wordWrap` + 更宽的列，要么干脆对齐英文/数字列、中文放最后一列。
:::

## `listr2`

<a href="https://www.npmjs.com/package/listr2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/listr2?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/listr2/listr2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/listr2/listr2?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```ts
import { Listr } from 'listr2'

await new Listr([
  { title: '校验参数', task: () => validate() },
  { title: '拷贝模板', task: () => copyTemplate() },
  { title: '安装依赖', task: () => execa('pnpm', ['install']) },
  {
    title: '初始化 git',
    enabled: (ctx) => ctx.git,
    task: () => execa('git', ['init']),
  },
], { concurrent: false }).run()
```

步骤多（5 步以上）时，`listr2` 比手写一串 `ora` 好维护：失败自动标红、后面的步骤自动跳过、支持并发与嵌套子任务。

## 怎么选

| 情况 | 选择 |
|---|---|
| 一个耗时操作，转个圈 | `ora` |
| 工具的统一输出层（分级 + 图标） | `consola` |
| 打一张对比表 | `cli-table3` |
| 脚手架有 5 个以上步骤 | `listr2` |
| 输出要进 ELK / 被采集 | 别用这些，用 [pino](/utils/log) 打 JSON |

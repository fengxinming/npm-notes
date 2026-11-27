# CLI 与工具开发

写命令行工具、脚手架、构建脚本时的全套零件。典型链路：解析命令 → 交互提问 → 输出美化 → 读文件/跑子进程 → 发布。发 npm 包的打包配置见[构建](/engineering/build)。

## 命令解析 {#args}

::: tip 同类怎么选
- **只解析 vs 带命令**：`minimist`、`mri`、`arg` 只把 argv 转成对象，不给子命令、不给 help（`arg` 还要先声明参数类型）；`cac`、`commander`、`yargs`、`meow` 带子命令、help 与版本输出。
- **体积与依赖**：`cac`、`commander`、`meow` 都零依赖，`yargs` 依赖较多；纯解析器 `mri`、`arg`、`minimist` 都极小、零依赖。
- **活跃度**：`cac` / `commander` / `yargs` 持续活跃；`minimist`、`mri`、`arg` 功能早已稳定、更新很少，但作为基础解析器仍被广泛使用，看npm 徽章便知。
- **怎么选**：只有三四个参数 → `mri`；要子命令 + help 又想代码短 → `cac`；团队长期维护、要成熟文档和自动 help → `commander`；`yargs` 的中间件与本地化用得上才选它。
:::

- **`cac`** <a href="https://www.npmjs.com/package/cac" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cac?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/cacjs/cac" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cacjs/cac?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  轻量 CLI 框架，子命令 + 选项写法极简，Vue CLI、unbuild 在用（安装 `pnpm add cac`）<br>
  示例：`cli.command('build [dir]').option('--watch')` · [详细示例 →](#d-cac)
- **`commander`** <a href="https://www.npmjs.com/package/commander" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/commander?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/tj/commander.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/tj/commander.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  最主流的 CLI 框架，帮助信息、参数校验、子命令最齐全（安装 `pnpm add commander`）<br>
  示例：`.option('-d, --debug')` · [详细示例 →](#d-commander)
- **`yargs`** <a href="https://www.npmjs.com/package/yargs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/yargs?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/yargs/yargs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/yargs/yargs?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  参数解析能力最强，参数多、需要必填/类型校验时用（安装 `pnpm add yargs`）<br>
  示例：`.demandOption('name')` · [详细示例 →](#d-yargs)
- **`minimist`** <a href="https://www.npmjs.com/package/minimist" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/minimist?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/minimistjs/minimist" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/minimistjs/minimist?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  极简 argv 解析，只把 `--flag`、`-abc` 转成对象，不管子命令和帮助文档，webpack、tsup 这类工具在用（安装 `pnpm add minimist`）<br>
  示例：`minimist(process.argv.slice(2))` · [详细示例 →](#d-minimist)
- **`mri`** <a href="https://www.npmjs.com/package/mri" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/mri?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/lukeed/mri" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lukeed/mri?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  minimist 的现代替代，体积更小、解析更快，API 几乎一样，还支持 alias（安装 `pnpm add mri`）<br>
  示例：`mri(argv, { alias: { w: 'watch' } })` · [详细示例 →](#d-mri)
- **`arg`** <a href="https://www.npmjs.com/package/arg" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/arg?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/vercel/arg" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/vercel/arg?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Vercel 出品，极简 + 类型推导，参数不多的小工具用它代码最短（安装 `pnpm add arg`）<br>
  示例：`await arg({ '--watch': Boolean })` · [详细示例 →](#d-arg)
- **`meow`** <a href="https://www.npmjs.com/package/meow" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/meow?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/meow" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/meow?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  把帮助文案、版本号、子命令一起打包的 CLI 框架，README 式帮助最省事（安装 `pnpm add meow`）<br>
  示例：`meow('帮助文案', { flags: { watch: { type: 'boolean' } } })` · [详细示例 →](#d-meow)

### `cac` {#d-cac}

```ts
#!/usr/bin/env node
import { cac } from 'cac'

const cli = cac('mytool')

cli
  .command('build [dir]', '构建项目')
  .option('--watch', '监听文件变化')
  .action((dir = '.', options) => {
    console.log('build', dir, options.watch)
  })

cli.help()
cli.version('0.1.0')
cli.parse()
```

### `commander` {#d-commander}

```ts
#!/usr/bin/env node
import { Command } from 'commander'

const program = new Command()

program
  .name('mytool')
  .argument('<dir>', '目标目录')
  .option('-w, --watch', '监听模式')
  .option('-p, --port <n>', '端口', Number)
  .action((dir, options) => {
    console.log(dir, options.watch, options.port)
  })

program.parse()
```

### `yargs` {#d-yargs}

```ts
#!/usr/bin/env node
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

const argv = await yargs(hideBin(process.argv))
  .option('env', { choices: ['dev', 'prod'] as const, default: 'dev' })
  .option('port', { type: 'number', default: 3000 })
  .demandOption('name')
  .strict()
  .parse()

console.log(argv.name, argv.env, argv.port)
```

### `minimist` {#d-minimist}

```ts
import minimist from 'minimist'

const argv = minimist(process.argv.slice(2), {
  string: ['out'],
  boolean: ['watch'],
  alias: { w: 'watch', o: 'out' },
  default: { out: 'dist' },
})

// node cli.mjs -w --out build
// => { _: [], w: true, watch: true, out: 'build', o: 'build' }
```

### `mri` {#d-mri}

```ts
import mri from 'mri'

const argv = mri(process.argv.slice(2), {
  alias: { w: 'watch' },
  boolean: ['watch'],
  default: { port: 3000 },
})

console.log(argv.watch, argv.port, argv._)
```

### `arg` {#d-arg}

```ts
import arg from 'arg'

const args = arg({
  '--watch': Boolean,
  '--port': Number,
  '-w': '--watch',
  '-p': '--port',
})

console.log(args['--watch'], args['--port'] ?? 3000) // 类型直接推导成 boolean / number
```

### `meow` {#d-meow}

```ts
#!/usr/bin/env node
import meow from 'meow'

const cli = meow(
  `
  用法
    $ mytool <dir>

  选项
    --watch, -w  监听文件变化
`,
  {
    importMeta: import.meta,
    flags: { watch: { type: 'boolean', shortFlag: 'w' } },
  },
)

console.log(cli.input[0], cli.flags.watch)
```

## 终端输出 {#output}

- **`consola`** <a href="https://www.npmjs.com/package/consola" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/consola?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/unjs/consola" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/unjs/consola?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  带等级、图标、前缀的日志，能顺带发交互提问，工具脚本很合适（安装 `pnpm add consola`）<br>
  示例：`consola.success('done')` · [详细示例 →](#d-consola)
- **`ora`** <a href="https://www.npmjs.com/package/ora" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/ora?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/ora" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/ora?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  转圈 loading，长任务进度提示，和 picocolors 一起用最顺（安装 `pnpm add ora`）<br>
  示例：`ora('building').start()` · [详细示例 →](#d-ora)
- **`picocolors`** <a href="https://www.npmjs.com/package/picocolors" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/picocolors?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/alexeyraspopov/picocolors" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/alexeyraspopov/picocolors?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  体积极小的终端着色，chalk 的常用替代（安装 `pnpm add picocolors`）<br>
  示例：`pc.green('ok')` · [详细示例 →](#d-picocolors)
- **`cli-table3`** <a href="https://www.npmjs.com/package/cli-table3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cli-table3?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/cli-table/cli-table3" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cli-table/cli-table3?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  终端表格输出，列宽自动计算，列清单/对比结果时好看（安装 `pnpm add cli-table3`）<br>
  示例：`new Table({ head: ['name', 'version'] })` · [详细示例 →](#d-cli-table3)

### `consola` {#d-consola}

```ts
import { createConsola } from 'consola'

const logger = createConsola()        // 默认 level 3；调试时 logger.level = 4
const build = logger.withTag('build')

build.start('开始打包')
build.success('完成')
build.warn('有 2 个文件被跳过')
build.error(new Error('端口被占用'))
build.box('全部完成')
```

### `ora` {#d-ora}

```ts
import ora from 'ora'
import pc from 'picocolors'

const spinner = ora('正在安装依赖').start()
try {
  await execa('pnpm', ['install'])
  spinner.succeed(pc.green('安装完成'))
} catch {
  spinner.fail(pc.red('安装失败'))
}
```

### `picocolors` {#d-picocolors}

```ts
import pc from 'picocolors'

console.log(pc.green('✔ 成功'), pc.gray('耗时 1.2s'))
console.log(pc.bold(pc.cyan('提示')), '按 Ctrl+C 退出')
console.log(pc.bgRed(pc.white(' ERROR ')), '构建失败')

// 关闭颜色（输出到文件 / CI 日志时）
import { createColors } from 'picocolors'
const plain = createColors(false)
console.log(plain.green('无颜色版本'))
```

### `cli-table3` {#d-cli-table3}

```ts
import Table from 'cli-table3'

const table = new Table({
  head: ['包名', '周下载', '版本'],
  colWidths: [20, 12, 10],
  style: { head: [], border: [] },
})

table.push(['vite', '288M', '7.1.0'], ['zod', '74M', '4.1.0'])
console.log(table.toString())
```

## 交互提问 {#prompt}

::: tip 同类怎么选
- **依赖与体积**：`@inquirer/prompts` 拆包最细（每个 prompt 一个包），装全套依赖最多；`@clack/prompts`、`prompts` 依赖都少。
- **交互能力**：`@clack/prompts` 有 `group` 串联、`spinner`、终端外观最现代；`@inquirer/prompts` 拆包后只装要用的 prompt，取消时抛 `ExitPromptError`（不导出 `isCancel`）；`prompts` 样式定制弱。
- **活跃度**：inquirer 与 clack 持续活跃；`prompts` 已多年没发新版本，功能够用但别指望新特性。
- **怎么选**：新 CLI → clack 或 inquirer；只要两三个简单 question、不想背 10 个依赖 → prompts。
:::

- **`@inquirer/prompts`** <a href="https://www.npmjs.com/package/@inquirer/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@inquirer/prompts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/SBoudrias/Inquirer.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/SBoudrias/Inquirer.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Inquirer 的模块化新包，按需引入 input / select / confirm（安装 `pnpm add @inquirer/prompts`）<br>
  示例：`await input({ message: '项目名？' })` · [详细示例 →](#d-inquirer-prompts)
- **`prompts`** <a href="https://www.npmjs.com/package/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/prompts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/terkelg/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/terkelg/prompts?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  更轻的提问库，配置驱动，适合提问项固定的脚手架（安装 `pnpm add prompts`）<br>
  示例：`await prompts([{ type: 'text', name: 'dir' }])` · [详细示例 →](#d-prompts)
- **`@clack/prompts`** <a href="https://www.npmjs.com/package/@clack/prompts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@clack/prompts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/bombshell-dev/clack" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/bombshell-dev/clack?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  终端交互的颜值担当：intro / outro、group 串联多个问题、spinner 一套齐全，还有 select / multiselect / confirm / path（安装 `pnpm add @clack/prompts`）<br>
  示例：`const name = await text({ message: '项目名？' })` · [详细示例 →](#d-clack-prompts)

### `@inquirer/prompts` {#d-inquirer-prompts}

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

  console.log(name, pm, git)
} catch (e) {
  // 用户按 Ctrl+C 时，@inquirer/prompts 会抛出 ExitPromptError，这里按取消处理
  if (e instanceof Error && e.name === 'ExitPromptError') process.exit(1)
  throw e
}
```

### `prompts` {#d-prompts}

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

console.log(answers)
```

### `@clack/prompts` {#d-clack-prompts}

```ts
import { intro, outro, text, confirm, group, spinner, isCancel, cancel } from '@clack/prompts'

intro('创建项目')

const result = await group(
  {
    name: () => text({ message: '项目名？', placeholder: 'my-app' }),
    git: () => confirm({ message: '初始化 git？' }),
  },
  {
    onCancel: () => {
      cancel('已取消')
      process.exit(0)
    },
  },
)

if (isCancel(result)) process.exit(1)

const s = spinner()
s.start('安装依赖')
await install(result.name)
s.stop('安装完成')

outro(`完成，cd ${result.name} 开始开发`)
```

## 进程与文件 {#process}

::: tip 同类怎么选（glob 三选一）
- **版本与体积**：`tinyglobby` 仍在 0.x 但依赖最少、最轻；`fast-glob`、`globby` 版本稳定但依赖渐多。三者体积都不大。
- **能力**：`tinyglobby` 只做匹配、API 最小；`fast-glob` 选项最全（braces、stream、followSymbolicLinks）；`globby` 在 fast-glob 上默认处理 gitignore 与多模式数组。
- **怎么选**：新项目优先 `tinyglobby`；需要 stream 或复杂选项 → `fast-glob`；要 gitignore 语义 → `globby`。
- **不同职责**：同节的 `execa`（子进程）、`fs-extra`（fs 增强）、`chokidar`（监听）不参与这个比较，各装各的。
:::

- **`execa`** <a href="https://www.npmjs.com/package/execa" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/execa?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/execa" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/execa?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  子进程执行，比原生 child_process 好用得多，输出、超时、stdio 都好控（安装 `pnpm add execa`）<br>
  示例：`await execa('git', ['status'])` · [详细示例 →](#d-execa)
- **`fs-extra`** <a href="https://www.npmjs.com/package/fs-extra" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/fs-extra?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/jprichardson/node-fs-extra" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/jprichardson/node-fs-extra?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  fs 增强：copy / move / remove / mkdirp / outputJson，脚手架拷模板必用（安装 `pnpm add fs-extra`）<br>
  示例：`await fs.copy(src, dest)` · [详细示例 →](#d-fs-extra)
- **`tinyglobby`** <a href="https://www.npmjs.com/package/tinyglobby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tinyglobby?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/SuperchupuDev/tinyglobby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/SuperchupuDev/tinyglobby?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  极快的 glob（fdir + picomatch），Vite 在用，新项目建议优先试（安装 `pnpm add tinyglobby`）<br>
  示例：`await glob(['src/**/*.ts'])` · [详细示例 →](#d-tinyglobby)
- **`fast-glob`** <a href="https://www.npmjs.com/package/fast-glob" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/fast-glob?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/mrmlnc/fast-glob" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/mrmlnc/fast-glob?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  老牌高速 glob，生态广，很多工具还在用它（安装 `pnpm add fast-glob`）<br>
  示例：`await fg('src/**/*.ts')` · [详细示例 →](#d-fast-glob)
- **`globby`** <a href="https://www.npmjs.com/package/globby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/globby?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/sindresorhus/globby" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/globby?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  在 fast-glob 上加 gitignore、目录展开等便利能力（安装 `pnpm add globby`）<br>
  示例：`await globby(['**'], { gitignore: true })` · [详细示例 →](#d-globby)
- **`chokidar`** <a href="https://www.npmjs.com/package/chokidar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/chokidar?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/paulmillr/chokidar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/paulmillr/chokidar?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  跨平台稳定的文件监听，做 watch 模式的基础（安装 `pnpm add chokidar`）<br>
  示例：`watch('src').on('change', onChange)` · [详细示例 →](#d-chokidar)

### `execa` {#d-execa}

```ts
import { execa } from 'execa'

const { stdout } = await execa('git', ['rev-parse', '--short', 'HEAD'])
await execa('pnpm', ['install'], { stdio: 'inherit', cwd: target })
```

### `fs-extra` {#d-fs-extra}

```ts
import fs from 'fs-extra'
import { glob } from 'tinyglobby'

await fs.copy('templates/base', 'my-app')
await fs.outputJson('my-app/package.json', pkg, { spaces: 2 })

const files = await glob(['src/**/*.ts'], { ignore: ['**/*.d.ts'] })
```

### `tinyglobby` {#d-tinyglobby}

```ts
import { glob, convertPathToPattern } from 'tinyglobby'

const files = await glob(['src/**/*.{ts,tsx}', '!src/**/*.test.ts'], {
  cwd: process.cwd(),
  absolute: true,
})

// Windows 路径要转成正则 / glob 安全的形式
const pattern = convertPathToPattern('C:\\my app\\src')
```

### `fast-glob` {#d-fast-glob}

```ts
import fg from 'fast-glob'

const entries = await fg('src/**/*.ts', {
  ignore: ['**/*.test.ts', '**/node_modules/**'],
  onlyFiles: true,
  dot: false,
})

for (const file of entries) console.log(file)
```

### `globby` {#d-globby}

```ts
import { globby } from 'globby'

// 自动遵守 .gitignore
const files = await globby(['**/*.md', '!node_modules'], {
  cwd: process.cwd(),
  gitignore: true,
})

// 目录会被展开成文件
const all = await globby(['src'], { expandDirectories: true })
```

### `chokidar` {#d-chokidar}

```ts
import chokidar from 'chokidar'

const watcher = chokidar.watch('src', {
  ignored: /node_modules/,
  ignoreInitial: true,
  awaitWriteFinish: { stabilityThreshold: 100 },
})

watcher
  .on('add', (p) => console.log('新增', p))
  .on('change', (p) => rebuild(p))
  .on('unlink', (p) => console.log('删除', p))

// 收尾
process.on('SIGINT', () => watcher.close())
```

## 压缩与解压 {#archive}

::: tip 同类怎么选
- **格式**：`tar` 只做 `.tar` / `.tar.gz`；`adm-zip` 只做 `.zip`；`archiver` 两种都能输出。
- **内存占用**：`adm-zip` 把整包读进内存，大文件会顶；`tar` 与 `archiver` 走流式。
- **体积与依赖**：`adm-zip` 零依赖；`tar` 与 `archiver` 依赖较多，但换来流式处理大文件的能力。
- **活跃度**：三者都在维护，`tar` 是 npm 自身的依赖，稳定性最有保障。
- **怎么选**：只出 tar.gz → `tar`；只处理 zip 且文件不大 → `adm-zip`；两种格式都要、文件又大 → `archiver`。
:::

- **`tar`** <a href="https://www.npmjs.com/package/tar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tar?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/isaacs/node-tar" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/isaacs/node-tar?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  tar / tgz 读写，npm 自身在用；跨平台发制品最稳（安装 `pnpm add tar`）<br>
  示例：`await tar.c({ gzip: true, file: 'a.tgz' }, ['dist'])` · [详细示例 →](#d-tar)
- **`adm-zip`** <a href="https://www.npmjs.com/package/adm-zip" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/adm-zip?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/cthackers/adm-zip" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/cthackers/adm-zip?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  纯 JS 的 zip，同步 API 简单直接，小文件打包够用（安装 `pnpm add adm-zip`）<br>
  示例：`new Zip().addLocalFolder('dist')` · [详细示例 →](#d-adm-zip)
- **`archiver`** <a href="https://www.npmjs.com/package/archiver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/archiver?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/archiverjs/node-archiver" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/archiverjs/node-archiver?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  流式打包 zip / tar，大目录不占内存（安装 `pnpm add archiver`）<br>
  示例：`archive.directory('dist', false)` · [详细示例 →](#d-archiver)

### `tar` {#d-tar}

```ts
import tar from 'tar'

// 打包：gzip 压缩 dist 目录
await tar.c({ gzip: true, file: 'dist.tgz', cwd: '.' }, ['dist'])

// 解压到指定目录
await tar.x({ file: 'dist.tgz', cwd: 'output' })

// 只看内容不落盘
await tar.t({ file: 'dist.tgz', onReadEntry: (e) => console.log(e.path) })
```

### `adm-zip` {#d-adm-zip}

```ts
import AdmZip from 'adm-zip'

const zip = new AdmZip()
zip.addLocalFolder('dist')            // 把整个目录塞进去
zip.addLocalFile('README.md')
zip.writeZip('dist.zip')              // 同步写盘

// 解压
const unzip = new AdmZip('dist.zip')
unzip.extractAllTo('output', true)

// 内存里读写条目
const entry = zip.getEntry('package.json')
console.log(entry?.getData().toString())
```

### `archiver` {#d-archiver}

```ts
import archiver from 'archiver'
import { createWriteStream } from 'node:fs'

const output = createWriteStream('release.zip')
const archive = archiver('zip', { zlib: { level: 9 } })

output.on('close', () => console.log(`${archive.pointer()} 字节`))

archive.pipe(output)
archive.directory('dist', false)   // dist 内容放在压缩包根目录
archive.file('README.md', { name: 'README.md' })
await archive.finalize()
```

## 运行与发布 {#publish}

::: tip 同类怎么选
- **范围**：`release-it` 管版本号、CHANGELOG、git tag、npm publish 全流程，22 个依赖；`bumpp` 只改版本号并提交、打 tag，9 个依赖。
- **交互**：`release-it` 有交互确认与插件体系；`bumpp` 是一条命令。
- **活跃度**：两者都在持续维护，`release-it` 功能与插件生态更完整。
- **怎么选**：要一站式发布（含 changelog 生成）→ `release-it`；CI 里自己发版、只缺改版本这一步 → `bumpp`。`tsx` 属于运行时工具，不在这个比较内。
:::

- **`tsx`** <a href="https://www.npmjs.com/package/tsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/tsx?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/privatenumber/tsx" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/privatenumber/tsx?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  直接运行 TS 不用预编译，还能当 Node 的 loader 用（`node --import tsx`），让 require/import 直接吃 `.ts`（安装 `pnpm add -D tsx`）<br>
  示例：`tsx src/cli.ts` · 加载 TS：`node --import tsx src/cli.ts` · [详细示例 →](#d-tsx)
- **`release-it`** <a href="https://www.npmjs.com/package/release-it" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/release-it?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/release-it/release-it" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/release-it/release-it?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  发布自动化：bump 版本、打 tag、生成 changelog、publish（安装 `pnpm add -D release-it`）<br>
  示例：`release-it` · [详细示例 →](#d-release-it)
- **`bumpp`** <a href="https://www.npmjs.com/package/bumpp" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/bumpp?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/antfu-collective/bumpp" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/antfu-collective/bumpp?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  只做版本号提升的小工具，交互式选 major/minor/patch（安装 `pnpm add -D bumpp`）<br>
  示例：`bumpp patch` · [详细示例 →](#d-bumpp)

### `tsx` {#d-tsx}

```bash
# 跑起来：三种姿势
tsx src/cli.ts                       # 替代 node，直接执行
tsx watch src/cli.ts                 # 监听重启
node --import tsx src/cli.ts          # 不换 node，把 tsx 当 loader
NODE_OPTIONS='--import tsx' node src/cli.ts

# CommonJS 项目：装上 require 钩子后，legacy.cjs 里的 require('./util.ts') 也能加载
node -r tsx/cjs src/legacy.cjs

# 换一份 tsconfig（脚本和源码的路径别名不同时）
tsx --tsconfig ./tsconfig.scripts.json src/cli.ts

# 排查「改了没生效」，关掉缓存
tsx --no-cache src/cli.ts
```

```ts
// 工具开发里最实际的用法：运行时加载用户写的 .ts 配置文件
import { pathToFileURL } from 'node:url'

const config = await import(pathToFileURL('./tool.config.ts').href)
// 没有注册 tsx 时会直接报 Unknown file extension ".ts"
// 有 tsx（tsx 运行 / node --import tsx）就能拿到对象，配置还能写类型和注释
```

两点边界：`--import tsx` 只负责解析 TS/ESM，watch 之类 CLI 能力用不上，要 watch 就直接 `tsx watch`；Node 26 已能原生跑带类型标注的 `.ts`，只有 tsconfig 路径别名、`enum`、装饰器这类需要真正转换的写法才离不开 tsx。

### `release-it` {#d-release-it}

```bash
# 交互式发版：跑测试、写 changelog、打 tag、推 GitHub、发 npm
release-it

# CI 里非交互
release-it --ci

# 只升版本并写 changelog，先不发
release-it minor --dry-run
```

### `bumpp` {#d-bumpp}

```bash
# 交互式选版本，自动改 package.json + 打 tag + 提交
bumpp

# 指定版本或指定增量
bumpp 1.2.3
bumpp --release patch

# 只要改版本号，不动 git
bumpp --no-commit --no-tag
```

---
title: 子进程
order: 80
---

# 子进程

在工具里跑 `git init`、`pnpm install`、`docker build`。原生 `child_process.exec` 有三个硬伤：**只有字符串输出、没有超时中断、shell 注入风险**。

::: tip 默认选择
`execa`——它就是把 `child_process` 重新包了一遍，补上 Promise、超时、信号中断、输出解析。零替代品的情况下没有理由自己封装。
:::

## 对比

| 方案 | Promise | 自动去掉尾部换行 | 超时可杀进程 | 跨平台 shell |
|---|---|---|---|---|
| `child_process.exec` | 回调 | 否 | 否 | 走 shell，有注入风险 |
| `child_process.spawn` | 事件 | 否 | 手动 | 不经 shell |
| `execa` | 是 | 是 | 是 | 默认不经 shell |

## `execa`

<a href="https://www.npmjs.com/package/execa" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/execa?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/sindresorhus/execa" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/sindresorhus/execa?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add execa
```

```ts
import { execa } from 'execa'

// 拿输出：stdout 已经 trim 过
const { stdout } = await execa('git', ['rev-parse', '--short', 'HEAD'])

// 让它接管终端：进度条、颜色、交互提问都能正常显示
await execa('pnpm', ['install'], { stdio: 'inherit', cwd: target })

// 超时后杀掉整个进程树（清理子进程，不留孤儿）
await execa('pnpm', ['install'], { timeout: 120_000, killSignal: 'SIGKILL' })

// 非零退出码默认抛错；某些命令用它表示"有差异"，要自己判
const res = await execa('git', ['diff', '--quiet'], { reject: false })
if (res.exitCode === 1) console.log('有改动')
```

::: warning 坑
`stdio: 'inherit'` 和 `{ stdout: 'pipe' }` **不能同时用**。想要子进程输出实时可见、又能拿到文本做判断，做不到——只能二选一，或者自己读 `subprocess.stdout` 流再同时 `process.stdout.write`。

第二个坑：`timeout` 只杀直接子进程。`pnpm install` 会再 spawn 一堆子进程，超时后那些孙进程可能还在跑、还占着端口。真正要清干净，`execa` 的 `cleanup: true`（默认开）会尝试杀进程组，但 Windows 上仍然不可靠——超时逻辑最好配合端口检查。
:::

## 需要 shell 语法的场景

管道、重定向、`&&` 这些必须走 shell：

```ts
// 字符串形式 = 走 shell，性能略差且有注入风险
await execa('git log --oneline | head -5', { shell: true })

// 用户输入拼进命令时，用 execa 的模板替换做转义
import { $ } from 'execa'
await $`git commit -m ${userMessage}`     // 参数被正确转义，不会注入
```

`$` 模板是 `execa` 最值得用的功能：`userMessage` 里有 `; rm -rf /` 也只会当成 commit message 的文本。

## 怎么选

| 情况 | 选择 |
|---|---|
| 跑任何外部命令 | `execa` |
| 需要实时看到子进程输出（安装依赖） | `execa` + `stdio: 'inherit'` |
| 要管道 / 重定向 / shell 语法 | `execa` + `shell: true`，或 `$` 模板 |
| 要在 Node 里跑 shell 脚本文件 | `execa('bash', ['script.sh'])`，别用 `sh -c` 拼字符串 |
| 要跑 TS 脚本 | 不是这个用途，见[运行 TypeScript](/cli/run) |

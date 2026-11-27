---
title: 终端着色
order: 20
---

# 终端着色

只做一件事：把 `'\x1b[32m成功\x1b[39m'` 这种转义序列包成 `green('成功')`。

::: tip 默认选择
`picocolors`——几 KB、零依赖、API 和 chalk 基本一致。除非你在用 chalk 的模板字面量或 256 色/真彩色链式组合，否则没有理由装 chalk。
:::

## 对比

| 包 | 体积 | 依赖 | API 风格 | 256 / 真彩色 | 链式组合 |
|---|---|---|---|---|---|
| `picocolors` | 极小 | 0 | `pc.red('x')` | 仅基础 16 色 | 嵌套调用 |
| `chalk` | 小 | 0 | `chalk.red.bold('x')` / 模板 | 有 | 有 |
| `kleur` | 极小 | 0 | `kleur.red('x')` | 无 | 链式属性 |

三者都**零依赖**，都自动检测 `NO_COLOR` / `FORCE_COLOR` / `isTTY`——输出被重定向到文件时自动降级成纯文本，不用自己判断。

## `picocolors`

<a href="https://www.npmjs.com/package/picocolors" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/picocolors?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/alexeyraspopov/picocolors" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/alexeyraspopov/picocolors?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add picocolors
```

```ts
import pc from 'picocolors'

console.log(pc.green('✔ 成功'), pc.gray('耗时 1.2s'))
console.log(pc.bold(pc.cyan('提示')), '按 Ctrl+C 退出')
console.log(pc.bgRed(pc.white(' ERROR ')), '构建失败')

// 强制关闭颜色（比如要写进日志文件）
import { createColors } from 'picocolors'
const plain = createColors(false)
console.log(plain.green('无颜色版本'))
```

::: warning 坑
`picocolors` 在**导入时**就决定了 `isColorSupported`。你在测试里 `process.env.FORCE_COLOR = '0'` 之后再 import 是有效的，但如果模块已经被 import 过（比如被别的包先加载），再改环境变量不会生效。要可控就用 `createColors(false)` 显式建一个。
:::

## `chalk`

<a href="https://www.npmjs.com/package/chalk" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/chalk?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/chalk/chalk" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/chalk/chalk?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add chalk
```

```ts
import chalk from 'chalk'

console.log(chalk.green('✔'), chalk.dim('done'))
console.log(chalk.bgHex('#ff8800').white(' WARN '))

// 模板字面量（chalk 5 起）：嵌变量不用手动拼
console.log(chalk`{green ✔} 构建 {bold ${count}} 个文件`)

// 自定义主题，给同一套样式起名字
const theme = new chalk.Instance({ level: 3 })
console.log(theme.hex('#00d1b2')('brand'))
```

::: warning 坑
chalk 5 起是**纯 ESM**，`require('chalk')` 直接抛 `ERR_REQUIRE_ESM`。CJS 老项目要么留在 chalk 4，要么改 ESM。`picocolors` 没有这个问题（CJS + ESM 双格式）。
:::

## `kleur`

<a href="https://www.npmjs.com/package/kleur" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/kleur?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/lukeed/kleur" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lukeed/kleur?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```ts
import kleur from 'kleur'

console.log(kleur.green().bold('ok'))   // 链式属性，返回函数
console.log(kleur.red('fail'))
```

API 是 `kleur.red().bold(text)` 而不是 `kleur.red.bold(text)`，从 chalk 迁过来最容易写错的地方。

## 怎么选

| 情况 | 选择 |
|---|---|
| 只要红绿黄、体积敏感 | `picocolors` |
| 要真彩色、模板字面量、主题实例 | `chalk` |
| 想要链式调用、极小体积 | `kleur` |
| 输出到 CI 日志 / 文件 | 都行，三者都会自动降级 |

## 顺带说一句

**不要自己写 `\x1b[32m`**，也不要自己判断 `process.stdout.isTTY`——Windows 的 Git Bash、VS Code 集成终端、CI 的伪终端行为各不相同，这些库已经把这些坑趟平了。

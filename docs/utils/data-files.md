---
title: 结构化数据
order: 80
---

# 结构化数据

读"别人写的文件"：YAML 配置、带注释的 JSON、CSV 报表、Excel。难点从来不是解析，而是**格式不干净**。

::: tip 默认选择
配置用 `yaml`；CSV 小文件用 `papaparse`、大文件用 `csv-parse`；Excel 只有 `exceljs` 一个像样的选择。
:::

## 对比

| 包 | 格式 | 方向 | 运行环境 | 什么时候用 |
|---|---|---|---|---|
| `yaml` | YAML | 读 + 写 | 两端 | 配置文件，要保留注释 |
| `json5` | JSON5 | 读 + 写 | 两端 | 人手写的 JSON（注释、尾逗号） |
| `csv-parse` | CSV | 读（流式） | Node | 大文件、按行处理 |
| `papaparse` | CSV | 读（流式）+ 写 | 两端 | 浏览器上传、格式脏 |
| `exceljs` | xlsx | 读 + 写 | 两端 | 多 sheet、样式、公式 |

## `yaml`

<a href="https://www.npmjs.com/package/yaml" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/yaml?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/eemeli/yaml" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/eemeli/yaml?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add yaml
```

```ts
import { parse, stringify } from 'yaml'
import fs from 'node:fs/promises'

const config = parse(await fs.readFile('config.yml', 'utf8'))
await fs.writeFile('config.yml', stringify({ ...config, debug: true }))
```

::: warning 坑
老项目里更常见的是 `js-yaml`，两者 API 不一样（`js-yaml` 是 `load` / `dump`），别混着抄。`yaml` 的优势是能保留注释与原始格式，回写配置文件时不会把用户注释冲掉。
:::

## `json5`

<a href="https://www.npmjs.com/package/json5" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/json5?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/json5/json5" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/json5/json5?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add json5
```

```ts
import JSON5 from 'json5'

const config = JSON5.parse(`{
  // 注释也能写
  port: 3000,
  hosts: ['a', 'b',],
}`)
```

::: warning 坑
JSON5 **不是标准 JSON**，解析出来的对象再 `JSON.stringify` 就丢注释了。只在"读人手写的配置"时用，别拿它当接口数据格式。
:::

## `csv-parse`

<a href="https://www.npmjs.com/package/csv-parse" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/csv-parse?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/adaltas/node-csv" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/adaltas/node-csv?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add csv-parse
```

```ts
import { parse } from 'csv-parse/sync'
import { stringify } from 'csv-stringify/sync'

const rows = parse(fs.readFileSync('data.csv'), {
  columns: true,          // 首行当表头，输出对象
  skip_empty_lines: true,
  cast: (v, ctx) => (ctx.column === 'age' ? Number(v) : v),
})

const csv = stringify(rows, { header: true })
```

::: warning 坑
`csv-parse/sync` 会把整个文件读进内存，**几十万行会直接 OOM**。大文件必须用流式 API（`parse(stream)` 配 `on('data')`），别图省事用 sync。
:::

## `papaparse`

<a href="https://www.npmjs.com/package/papaparse" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/papaparse?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/mholt/PapaParse" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/mholt/PapaParse?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add papaparse
```

```ts
import Papa from 'papaparse'

// 浏览器 / Node 都能跑，字符串直接解析
const { data, errors } = Papa.parse(text, { header: true, skipEmptyLines: true })

// 大文件：流式，逐行回调
Papa.parse(fileStream, {
  header: true,
  step: (row) => handle(row.data),
  complete: () => console.log('done'),
})
```

::: warning 坑
解析出错**不抛异常**，而是塞进 `errors` 数组。只取 `data` 不检查 `errors`，坏行会被静默跳过，最后少了几条数据都不知道。
:::

## `exceljs`

<a href="https://www.npmjs.com/package/exceljs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/exceljs?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/exceljs/exceljs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/exceljs/exceljs?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add exceljs
```

```ts
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('订单')

ws.columns = [
  { header: '订单号', key: 'id', width: 20 },
  { header: '金额', key: 'amount', width: 12 },
]
ws.addRow({ id: 'A001', amount: 299 })
ws.getCell('B2').numFmt = '¥#,##0.00'

await wb.xlsx.writeFile('orders.xlsx')
```

::: warning 坑
默认实现把整个工作簿放在内存里，几万行还行，几十万行会崩；超大表要用 `ExcelJS.stream.xlsx.WorkbookReader` 流式读。另外它包体不小，只在前端导出时建议动态 `import()`。
:::

## 怎么选

| 情况 | 选择 |
|---|---|
| 读写 YAML 配置，要保留注释 | `yaml` |
| 用户手写的 JSON（带注释/尾逗号） | `json5` |
| Node 处理大 CSV | `csv-parse` 流式 |
| 浏览器上传 CSV，格式可能脏 | `papaparse` |
| 导出带样式的 Excel | `exceljs` |
| 只是读一个小的标准 JSON | `JSON.parse`，别装库 |

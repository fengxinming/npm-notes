# 图表

四套通用图表，各有定位：`echarts` 类型最全，`@antv/g2` 图形语法，`@visactor/vchart` spec 驱动、多端复用，`lightweight-charts` 专攻金融 K 线、体积最小。框架封装见 React 图表、Vue 图表两页。

::: tip 同类怎么选
- **包体积量级**：`echarts` 最重、`@visactor/vchart` 次之、`@antv/g2` 中等、`lightweight-charts` 最轻；按需引入后实际打包会小很多，但量级顺序不变。精确数字看 npm 徽章，别记在正文里。
- **能力边界**：`echarts` 图型最全（地图、关系图、大数据量）；`@antv/g2` 用 mark 描述图形，换图型不改数据结构；`@visactor/vchart` 一份 spec 跑 H5 / 小程序 / Node；`lightweight-charts` 只做 K 线与分时。
- **活跃度**：四者都在持续维护，`echarts` 与 `@antv/g2` 是老牌项目，`vchart` 与 `lightweight-charts` 迭代也很稳。
- **怎么选**：大屏综合图 → `echarts`；跨端复用同一份 spec → `vchart`；要按图形语法自由组合 → `g2`；行情 K 线 → `lightweight-charts`。
:::

- **`echarts`** <a href="https://www.npmjs.com/package/echarts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/echarts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/apache/echarts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/apache/echarts?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  图表类型最全，地图、关系图、大数据量都能扛；从 `echarts/core` 按需注册，体积可控（安装 `pnpm add echarts`）<br>
  示例：`echarts.init(el).setOption(option)` · [详细示例 →](#d-echarts)
- **`@antv/g2`** <a href="https://www.npmjs.com/package/@antv/g2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@antv/g2?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/antvis/g2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/antvis/g2?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  图形语法：`mark + encode` 描述图表，换图形不换数据；AntV 体系，和 G6（关系图）、L7（地图）同源（安装 `pnpm add @antv/g2`）<br>
  示例：`chart.interval().data(rows).encode('x', 'month')` · [详细示例 →](#d-antv-g2)
- **`@visactor/vchart`** <a href="https://www.npmjs.com/package/@visactor/vchart" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@visactor/vchart?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/VisActor/VChart" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/VisActor/VChart?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  spec 驱动的配置式图表，同一份 spec 可跑 H5、小程序、Node 出图；React 侧有官方封装，Vue 侧直接用 core（安装 `pnpm add @visactor/vchart`）<br>
  示例：`new VChart(spec, { dom: 'chart' }).renderSync()` · [详细示例 →](#d-visactor-vchart)
- **`lightweight-charts`** <a href="https://www.npmjs.com/package/lightweight-charts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lightweight-charts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/tradingview/lightweight-charts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/tradingview/lightweight-charts?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  TradingView 出品，Canvas 画 K 线，自带缩放/十字光标/滚动；只做金融图表，通用图表类型它不覆盖（安装 `pnpm add lightweight-charts`）<br>
  示例：`chart.addSeries(CandlestickSeries)` · [详细示例 →](#d-lightweight-charts)

### `echarts` {#d-echarts}

```ts
// 只注册用到的模块，比 import * as echarts from 'echarts' 小很多
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  BarChart, LineChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer,
])
```

```ts
// useChart.ts —— 尺寸变化和卸载都在这里处理
import type { EChartsCoreOption, EChartsType } from 'echarts/core'

export function useChart(el: Ref<HTMLElement | null>) {
  let chart: EChartsType | null = null
  const ro = new ResizeObserver(() => chart?.resize())

  onMounted(() => {
    chart = echarts.init(el.value!, undefined, { renderer: 'canvas' })
    ro.observe(el.value!)
  })

  const setOption = (option: EChartsCoreOption) => {
    chart?.setOption(option, { notMerge: true })   // notMerge 避免旧系列残留
  }

  onUnmounted(() => {
    ro.disconnect()
    chart?.dispose()      // 不 dispose 会漏 Canvas 上下文
    chart = null
  })

  return { setOption }
}
```

### `@antv/g2` {#d-antv-g2}

```ts
import { Chart } from '@antv/g2'

// container 传 DOM 元素 id，autoFit 跟随容器宽度
const chart = new Chart({ container: 'chart', autoFit: true })

chart
  .interval()                   // 图形：柱
  .data(rows)                   // 数据
  .encode('x', 'month')         // 通道映射
  .encode('y', 'value')
  .encode('color', 'month')
  .label({ text: 'value', position: 'top' })

chart.render()

// 换数据不重建：chart.changeData(rows)
// 换图形只换 mark：chart.line().data(rows).encode('x', 'month').encode('y', 'value')
```

### `@visactor/vchart` {#d-visactor-vchart}

```ts
import { VChart } from '@visactor/vchart'

// spec 是纯 JSON，后端下发或给小程序复用同一份
const spec = {
  type: 'bar',
  data: [{ id: 'orders', values: rows }],
  xField: 'month',
  yField: 'value',
  bar: { style: { fill: '#2f6fed' } },
  axes: [{ orient: 'left', title: { text: '单量' } }],
}

const vchart = new VChart(spec, { dom: 'chart' })
vchart.renderSync()          // 同步渲染；要回调用 renderAsync()

// 轮询只换数据，不重建实例
vchart.updateData([{ id: 'orders', values: nextRows }])

// 销毁：vchart.release()
```

### `lightweight-charts` {#d-lightweight-charts}

```ts
import {
  CandlestickSeries, ColorType, HistogramSeries, createChart,
} from 'lightweight-charts'

// 容器自己给宽度，图表按容器尺寸画
const chart = createChart(el, {
  autoSize: true,
  layout: { background: { type: ColorType.Solid, color: '#0b0e11' }, textColor: '#d1d4dc' },
  grid: { vertLines: { visible: false }, horzLines: { color: '#232630' } },
  rightPriceScale: { borderVisible: false },
})

// v5 起按 series 定义加：先 addSeries(类型)，再 setData
const candles = chart.addSeries(CandlestickSeries, {
  upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
})
candles.setData([
  { time: '2026-11-20', open: 101.2, high: 104.6, low: 100.8, close: 103.9 },
  { time: '2026-11-21', open: 103.9, high: 105.1, low: 102.4, close: 102.7 },
])

// 成交量叠加在同一张图上，用独立 priceScale
const volume = chart.addSeries(HistogramSeries, {
  priceFormat: { type: 'volume' }, priceScaleId: '',
})
volume.setData([
  { time: '2026-11-20', value: 120000, color: '#26a69a' },
  { time: '2026-11-21', value: 98000, color: '#ef5350' },
])
volume.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })

chart.timeScale().fitContent()   // 数据加载完再 fit，否则视野停在 0 根

// 实时推送：只改最后一根，别整体重设
// candles.update({ time: '2026-11-21', open: 103.9, high: 106, low: 102, close: 105.3 })

// 坑：time 必须是 YYYY-MM-DD、{ year, month, day } 或 Unix 秒；
//     塞本地 Date 会按 UTC 解析错一天；卸载时 chart.remove()
```

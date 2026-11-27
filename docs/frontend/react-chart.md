# React 图表

React 侧三条路：`echarts-for-react` 包 echarts、`@ant-design/charts` 是 AntV 上层组件库、`@visactor/react-vchart` 是 VChart 官方封装。通用图表本身见[通用图表](/frontend/chart)页。

::: tip 同类怎么选
- **封装厚度**：`echarts-for-react` 只包一层，option 原样透传；`@ant-design/charts` 是 AntV 上层组件，一个图一个组件；`@visactor/react-vchart` 把 spec 当 props。
- **自定义空间**：第一和第三个能拿到完整 option / spec；第二个要自定义 mark 得绕到底层 G2。
- **体积**：后两者是完整图表体系，包体明显更大；`echarts-for-react` 只算封装本身，echarts 按需注册后体积可控。
- **怎么选**：手上已有 echarts option → `echarts-for-react`；只要标准图、想写得短 → `@ant-design/charts`；要和应用其他端共用 spec → `react-vchart`。
:::

- **`echarts-for-react`** <a href="https://www.npmjs.com/package/echarts-for-react" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/echarts-for-react?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/hustcc/echarts-for-react" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/hustcc/echarts-for-react?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  echarts 的 React 封装，option 原样透传，事件用 `onEvents`（安装 `pnpm add echarts echarts-for-react`）<br>
  示例：`<ReactECharts option={option} />` · [详细示例 →](#d-echarts-for-react)
- **`@ant-design/charts`** <a href="https://www.npmjs.com/package/@ant-design/charts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@ant-design/charts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/ant-design/ant-design-charts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ant-design/ant-design-charts?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  AntV 上层图表组件，每个图一个 React 组件，写起来是几行 props（安装 `pnpm add @ant-design/charts`）<br>
  示例：`<Column data={rows} xField="month" />` · [详细示例 →](#d-ant-design-charts)
- **`@visactor/react-vchart`** <a href="https://www.npmjs.com/package/@visactor/react-vchart" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@visactor/react-vchart?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/VisActor/VChart" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/VisActor/VChart?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  VChart 官方 React 封装，spec 当 props 传（安装 `pnpm add @visactor/react-vchart`）<br>
  示例：`<VChart spec={spec} />` · [详细示例 →](#d-visactor-react-vchart)

### `echarts-for-react` {#d-echarts-for-react}

```tsx
import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'

// 静态 option 提到模块顶层：每次渲染新建对象会触发重设
const option: EChartsOption = {
  xAxis: { type: 'category', data: ['Jan', 'Feb', 'Mar'] },
  yAxis: { type: 'value' },
  tooltip: { trigger: 'axis' },
  series: [{ type: 'bar', data: [120, 90, 150], name: '单量' }],
}

export default function OrdersChart() {
  return (
    <ReactECharts
      option={option}
      style={{ height: 320 }}
      notMerge          // 等价于 setOption(option, { notMerge: true })
      lazyUpdate        // 连续 setState 时合并渲染
      onEvents={{ click: (params) => console.log('点击', params.name) }}
    />
  )
}
```

::: warning 坑
数据变化时用 `notMerge` 避免旧系列残留；实时推送别整份 option 重传，拿 echarts 实例 `setOption` 局部更新。echarts 的图表类型要先 `echarts.use()` 注册（见通用图表页），否则只出空白坐标轴。
:::

### `@ant-design/charts` {#d-ant-design-charts}

```tsx
import { Column, Line } from '@ant-design/charts'

const data = [
  { month: 'Jan', value: 120 },
  { month: 'Feb', value: 90 },
]

export default function Dashboard() {
  return (
    <>
      <Column data={data} xField="month" yField="value" height={300} colorField="month" />
      <Line data={trend} xField="date" yField="pv" smooth />
    </>
  )
}
```

::: warning 坑
需要自定义 mark、联动、交互时，直接用底层 `@antv/g2` 写——这个组件库不给你留底层口子。想短平快就接受它的默认交互，别在它上面硬拧。
:::

### `@visactor/react-vchart` {#d-visactor-react-vchart}

```tsx
import { VChart } from '@visactor/react-vchart'

// spec 与 core 版完全一致，可以后端下发或给小程序复用
const spec = {
  type: 'bar',
  data: [{ id: 'orders', values: rows }],
  xField: 'month',
  yField: 'value',
}

export default function Chart() {
  return (
    <VChart
      spec={spec}
      style={{ height: 320 }}
      onReady={(instance) => console.log('ready', instance)}
    />
  )
}
```

::: warning 坑
spec 换对象会触发内部重建；轮询更新时拿实例调 `updateData`，别整份 spec 重传。卸载时组件会自行 release，手动持有了实例就要自己释放。
:::

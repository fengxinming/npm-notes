# Vue 图表

Vue 侧两条路：`vue-echarts` 包 echarts、`raychart` 做 3D 大屏。VChart 没有官方 Vue 封装，直接在 Vue 里用 `@visactor/vchart` 的实例（见「图表」页）。

- **`vue-echarts`** <a href="https://www.npmjs.com/package/vue-echarts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/vue-echarts?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/ecomfe/vue-echarts" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ecomfe/vue-echarts?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  echarts 的 Vue 组件，带 `autoresize`，option 仍是 echarts 的 option（安装 `pnpm add echarts vue-echarts`）<br>
  示例：`<VChart :option="option" autoresize />` · [详细示例 →](#d-vue-echarts)
- **`raychart`** <a href="https://www.npmjs.com/package/raychart" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/raychart?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><br>
  Vue 3 + Three.js 的 3D 图表，柱状/饼/雷达/曲面/3D 地图共 16+ 种（安装 `pnpm add raychart`）<br>
  示例：`<RayBar :option="option" />` · [详细示例 →](#d-raychart)

### `vue-echarts` {#d-vue-echarts}

```ts
// main.ts —— 先把用到的模块注册进 echarts/core，组件只负责渲染
import { use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([BarChart, GridComponent, TooltipComponent, CanvasRenderer])
app.component('VChart', VChart)
```

```vue
<script setup lang="ts">
import { computed } from 'vue'

const option = computed(() => ({
  xAxis: { type: 'category', data: ['Jan', 'Feb', 'Mar'] },
  yAxis: { type: 'value' },
  tooltip: { trigger: 'axis' },
  series: [{ type: 'bar', data: [120, 90, 150] }],
}))
</script>

<template>
  <!-- autoresize 监听容器尺寸，省掉手写 resize；容器必须给高度 -->
  <VChart :option="option" autoresize style="height: 320px" />
</template>

<!-- 坑：没 use() 注册图表类型时只有空白坐标轴，控制台不报错 -->
```

### `raychart` {#d-raychart}

```vue
<script setup lang="ts">
import { RayBar } from 'raychart'
import 'raychart/dist/raychart.css'   // 样式必须引，否则画布不显示

const option = {
  series: [{ type: 'bar', data: [120, 200, 150, 80, 70, 110, 130] }],
}
</script>

<template>
  <!-- 容器必须有明确高度，Three.js 画布按父元素高度算 -->
  <div style="height: 500px">
    <RayBar :option="option" />
  </div>
</template>

<!-- 全局注册 app.use(RayChart) 可省掉逐个 import；3D 吃 GPU，移动端先测帧率 -->
```

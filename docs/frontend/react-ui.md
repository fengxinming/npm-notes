# React UI 组件

React 的组件库两条路线：开箱即用的**全套组件库**（主题、表单、表格、日期一应俱全），和只给无样式组件 + 行为的 **headless 库**（样式自己写）。这一页把主流选择摆开，图标另收两条。

::: tip 同类怎么选
- **开箱 vs headless**：`antd`、`mui`、`chakra` 是全套组件，装了就能出完整后台；`shadcn/ui` 不是依赖而是"复制源码到项目"，底层用 Radix 的无障碍行为 + Tailwind 样式，改样式零成本但要自己维护代码。
- **主题机制**：`antd` 用 token + algorithm，`mui` 用 theme + sx，`chakra` 用 design token，`shadcn/ui` 直接改 CSS 变量。习惯 CSS 变量的现代方案选后两者。
- **体积与依赖**：全套组件库都偏大，按需引入才可控；`shadcn/ui` 只把你用到的组件源码和 Radix 原语打进包，理论最省，但样式要自己搭。
- **怎么选**：内部后台、要快 → `antd` 或 `mui`；设计定制强、团队愿意维护组件代码 → `shadcn/ui`；喜欢 CSS 变量 + 轻主题 → `chakra`。图标统一用 `lucide-react`（单风格）或 `@iconify/react`（多图标集）。
:::

- **`antd`** <a href="https://www.npmjs.com/package/antd" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/antd?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/ant-design/ant-design" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ant-design/ant-design?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Ant Design 官方 React 实现，组件最全、token + algorithm 主题（安装 `pnpm add antd`）<br>
  示例：`ConfigProvider` + `App` + `Form` · [详细示例 →](#d-antd)
- **`@mui/material`** <a href="https://www.npmjs.com/package/@mui/material" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@mui/material?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/mui/material-ui" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/mui/material-ui?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Material Design 实现，theme + sx 样式系统，生态与模板极多（安装 `pnpm add @mui/material @emotion/react @emotion/styled`）<br>
  示例：`ThemeProvider` + `sx` · [详细示例 →](#d-mui)
- **`@chakra-ui/react`** <a href="https://www.npmjs.com/package/@chakra-ui/react" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@chakra-ui/react?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/chakra-ui/chakra-ui" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/chakra-ui/chakra-ui?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  CSS 变量驱动的组件系统，主题改变量即可，v3 起基于 Panda（安装 `pnpm add @chakra-ui/react`）<br>
  示例：`<Box p={4} bg="brand.500">` · [详细示例 →](#d-chakra)
- **`shadcn/ui`** <a href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/shadcn-ui/ui?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  不是 npm 包而是 CLI：把组件源码生成到你的项目里，底层 Radix + Tailwind，样式完全可控（安装 `pnpm dlx shadcn@latest init`）<br>
  示例：`pnpm dlx shadcn@latest add button` · [详细示例 →](#d-shadcn)
- **`lucide-react`** <a href="https://www.npmjs.com/package/lucide-react" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lucide-react?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/lucide-icons/lucide" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lucide-icons/lucide?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  单风格线性图标，按名 import 才 tree-shake（安装 `pnpm add lucide-react`）<br>
  示例：`<Camera size={18} />` · [详细示例 →](#d-lucide-react)
- **`@iconify/react`** <a href="https://www.npmjs.com/package/@iconify/react" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@iconify/react?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/iconify/iconify" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/iconify/iconify?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  多图标集按名取，可联网也可离线打包（安装 `pnpm add @iconify/react`）<br>
  示例：`<Icon icon="mdi:home" />` · [详细示例 →](#d-iconify-react)

### `antd` {#d-antd}

```tsx
import { App as AntApp, Button, ConfigProvider, Form, Input, Table, theme } from 'antd'

// 主题只在这里定义：algorithm 管深浅色，token 管颜色圆角
const themeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { colorPrimary: '#1677ff', borderRadius: 6 },
}

export default function Orders() {
  const [form] = Form.useForm()

  return (
    <ConfigProvider theme={themeConfig}>
      {/* App 提供 message/modal 上下文，静态 message 拿不到主题 */}
      <AntApp>
        <Form form={form} layout="inline" onFinish={(v) => console.log(v)}>
          <Form.Item name="buyer" rules={[{ required: true, message: '请填收货人' }]}>
            <Input placeholder="收货人" />
          </Form.Item>
          <Button type="primary" htmlType="submit">提交</Button>
        </Form>

        <Table
          rowKey="id"
          dataSource={rows}
          columns={[
            { title: '单号', dataIndex: 'id' },
            { title: '金额', dataIndex: 'amount' },
          ]}
          pagination={{ pageSize: 20 }}
        />
      </AntApp>
    </ConfigProvider>
  )
}
```

::: warning 坑
静态调用 `message.success()` 拿不到 ConfigProvider 的主题和国际化，要用 `App` 上下文里的 `message`。表格的 `rowKey` 必须给稳定唯一值，省略会用 index，翻页排序后选中态会错乱。
:::

### `@mui/material` {#d-mui}

```tsx
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { Button, TextField } from '@mui/material'

const theme = createTheme({
  palette: { primary: { main: '#1677ff' } },
  shape: { borderRadius: 6 },
})

export default function FormPage() {
  return (
    <ThemeProvider theme={theme}>
      <TextField label="收货人" fullWidth />
      <Button variant="contained" sx={{ mt: 2 }}>提交</Button>
    </ThemeProvider>
  )
}
```

::: warning 坑
v5 起默认样式引擎是 emotion，要装 `@emotion/react` 和 `@emotion/styled`，少了会运行时报错。`sx` 里的属性名和 CSS 不完全一致（如 `mt` 而非 `margin-top`）。全局主题要放在 `ThemeProvider` 里，多个 MUI 版本共存会有样式冲突。
:::

### `@chakra-ui/react` {#d-chakra}

```tsx
import { ChakraProvider, extendTheme, Box, Button } from '@chakra-ui/react'

const theme = extendTheme({
  colors: { brand: { 500: '#2f6fed', 600: '#1f5ad4' } },
})

export default function Page() {
  return (
    <ChakraProvider value={theme}>
      <Box p={4} bg="brand.500" color="white">内容</Box>
      <Button colorPalette="brand">提交</Button>
    </ChakraProvider>
  )
}
```

::: warning 坑
v3 基于 Panda CSS，需要跑代码生成（`chakra typegen` 或构建插件），组件样式名不是运行时拼的。v2 到 v3 的 API 变化很大（`colorScheme` 改 `colorPalette`），升级前先查迁移文档，别照抄 v2 教程。
:::

### `shadcn/ui` {#d-shadcn}

```bash
# 初始化：写入 components.json、配好 Tailwind 和路径别名
pnpm dlx shadcn@latest init

# 按需生成组件源码到 components/ui/
pnpm dlx shadcn@latest add button form dialog
```

```tsx
// 生成后就是你自己项目里的普通组件，随便改
import { Button } from '@/components/ui/button'

export default function Page() {
  return <Button variant="outline">提交</Button>
}
```

::: warning 坑
`shadcn/ui` 不是依赖，生成的组件代码归你维护——上游更新不会自动同步，要手动 diff。init 依赖 Tailwind 和 `@/` 路径别名，两者没配好会生成失败。改主题是改 `globals.css` 里的 CSS 变量，不是改组件。
:::

### `lucide-react` {#d-lucide-react}

```tsx
import { Camera, ChevronRight } from 'lucide-react'

<Camera size={18} color="#2f6fed" strokeWidth={1.5} />
<ChevronRight className="h-4 w-4 text-gray-400" />
```

::: warning 坑
要按名 import，`import * as icons` 会把整套图标打进包。`size` 和 class 里的尺寸同写时以 `size` 为准，别指望 Tailwind 的 `h-4` 覆盖它。
:::

### `@iconify/react` {#d-iconify-react}

```tsx
// 离线：把图标数据打进包，不再请求 Iconify API
import { addCollection } from '@iconify/react'
import mdi from '@iconify-json/mdi/icons.json'
addCollection(mdi as any)

// 组件里按名引用
import { Icon } from '@iconify/react'
<Icon icon="mdi:home-outline" width="20" height="20" />
<Icon icon="mdi:delete" className="text-red-500" />
```

::: warning 坑
动态拼出来的图标名写错不会报错，只会渲染空白——上线前检查所有 `icon={`${prefix}:${name}`}`。默认走 Iconify 在线 API，内网或离线环境要按上面 `addCollection` 引入本地图标集，否则图标全空。
:::

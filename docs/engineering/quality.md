# 规范与质量

一条常见的流水线：类型检查 → lint → 格式化 → 提交前拦截 → 提交信息规范。Rust 系工具（oxc、biome）已经很成熟，速度差距明显。

## 类型 {#types}

- **`typescript`** <a href="https://www.npmjs.com/package/typescript" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/typescript?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/microsoft/TypeScript" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/microsoft/TypeScript?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  类型系统本体，`tsc --noEmit` 就是最可靠的类型检查（安装 `pnpm add -D typescript`）<br>
  示例：`tsc --noEmit` · [详细示例 →](#d-typescript)
- **`@types/node`** <a href="https://www.npmjs.com/package/@types/node" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@types/node?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/DefinitelyTyped/DefinitelyTyped" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/DefinitelyTyped/DefinitelyTyped?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Node API 的类型定义，写脚本、CLI 时必装（安装 `pnpm add -D @types/node`）<br>
  示例：`pnpm add -D @types/node` · [详细示例 →](#d-types-node)

### `typescript` {#d-typescript}

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}

// 只做类型检查、不产出文件：tsc --noEmit
```

### `@types/node` {#d-types-node}

```jsonc
// 装好后在 tsconfig 里显式声明，避免被其它 @types 顶掉
{
  "compilerOptions": {
    "types": ["node"]
  }
}

// 代码里直接拿到类型和常量
// import { readFile } from 'node:fs/promises'
// process.env.NODE_ENV
// __dirname
```

## Lint 与格式化 {#lint}

::: tip 同类怎么选
- **lint 三选一**：`oxlint` 与 `@biomejs/biome` 都是 Rust 实现、零依赖、极快；`eslint` 依赖多但生态无可替代。
- **规则范围**：`oxlint` 与 `biome` 规则集是各自挑的子集；`eslint` 规则与插件生态最大，查 TS 要配 `typescript-eslint`。
- **格式化**：`oxfmt` 仍在 0.x、走 Prettier 兼容风格；`prettier` 成熟稳定、零依赖、编辑器集成最广。
- **怎么选**：从零起、想快 → `biome` 一套；需要特定规则或插件 → `eslint` + `typescript-eslint` + `prettier`；已有 prettier、只想补 lint → `oxlint` 并行跑。
:::

- **`oxlint`** <a href="https://www.npmjs.com/package/oxlint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/oxlint?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/oxc-project/oxc" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/oxc-project/oxc?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  oxc 的 Rust linter，速度极快，主流规则覆盖已够日常用（安装 `pnpm add -D oxlint`）<br>
  示例：`oxlint --fix` · [详细示例 →](#d-oxlint)
- **`oxfmt`** <a href="https://www.npmjs.com/package/oxfmt" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/oxfmt?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/oxc-project/oxc" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/oxc-project/oxc?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  oxc 的格式化工具，Rust 实现、兼容 Prettier 风格（安装 `pnpm add -D oxfmt`）<br>
  示例：`oxfmt --check` · [详细示例 →](#d-oxfmt)
- **`eslint`** <a href="https://www.npmjs.com/package/eslint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/eslint?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/eslint/eslint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/eslint/eslint?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  规则生态最全，需要框架插件、自定义规则时仍然首选（安装 `pnpm add -D eslint`）<br>
  示例：`eslint . --fix` · [详细示例 →](#d-eslint)
- **`typescript-eslint`** <a href="https://www.npmjs.com/package/typescript-eslint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/typescript-eslint?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/typescript-eslint/typescript-eslint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/typescript-eslint/typescript-eslint?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  ESLint 的 TS 支持，配套 eslint 使用（安装 `pnpm add -D typescript-eslint`）<br>
  示例：`tseslint.configs.recommended` · [详细示例 →](#d-typescript-eslint)
- **`prettier`** <a href="https://www.npmjs.com/package/prettier" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/prettier?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/prettier/prettier" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/prettier/prettier?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  最普及的格式化，编辑器集成最成熟（安装 `pnpm add -D prettier`）<br>
  示例：`prettier --write .` · [详细示例 →](#d-prettier)
- **`@biomejs/biome`** <a href="https://www.npmjs.com/package/@biomejs/biome" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@biomejs/biome?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/biomejs/biome" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/biomejs/biome?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Rust 实现，lint + format 一体，只需一份配置（安装 `pnpm add -D @biomejs/biome`）<br>
  示例：`biome check --write` · [详细示例 →](#d-biomejs-biome)

### `oxlint` {#d-oxlint}

```jsonc
// .oxlintrc.json
{
  "rules": {
    "no-unused-vars": "error",
    "no-console": "warn"
  },
  "ignorePatterns": ["dist/**"]
}
```

### `oxfmt` {#d-oxfmt}

```bash
# 格式化全部文件
oxfmt

# CI 里只检查不写盘（退出码非 0 就失败）
oxfmt --check

# 只格式化改动过的文件
oxfmt $(git diff --name-only -- '*.ts' '*.md')
```

### `eslint` {#d-eslint}

```js
// eslint.config.mjs —— flat config
import js from '@eslint/js'

export default [
  js.configs.recommended,
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-console': ['warn', { allow: ['error'] }],
      eqeqeq: ['error', 'smart'],
    },
  },
  { ignores: ['dist/**', 'coverage/**'] },
]
```

### `typescript-eslint` {#d-typescript-eslint}

```js
// eslint.config.mjs
import tseslint from 'typescript-eslint'

export default tseslint.config(
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
)
```

### `prettier` {#d-prettier}

```jsonc
// .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "all"
}

// 用起来：prettier --write . / prettier --check .
// 和 eslint 共存时加 eslint-config-prettier，关掉重复的格式规则
```

### `@biomejs/biome` {#d-biomejs-biome}

```bash
# 一次搞定 lint + format + import 排序（Rust 实现，比 eslint+prettier 快一个量级）
biome check .

# 直接改文件
biome check --write .

# 初始化配置
biome init
```

## 提交拦截 {#commit}

::: tip 同类怎么选
- **hooks 安装二选一**：`husky` 把脚本放 `.husky/` 目录、版本化方便，是主流选择；`simple-git-hooks` 零依赖、配置直接写在 package.json，更轻。
- **职责不同**：`lint-staged`（17.6.2，只跑暂存文件）与 `@commitlint/cli`（21.2.4，校验提交信息格式）不是 hooks 安装工具的替代品。
- **怎么选**：多仓库长期维护、要版本化 hooks → `husky`；只想要两三行配置 → `simple-git-hooks`。
:::

- **`husky`** <a href="https://www.npmjs.com/package/husky" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/husky?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/typicode/husky" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/typicode/husky?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  git hooks 管理，生态最熟、踩坑资料最多（安装 `pnpm add -D husky`）<br>
  示例：`husky init` · [详细示例 →](#d-husky)
- **`simple-git-hooks`** <a href="https://www.npmjs.com/package/simple-git-hooks" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/simple-git-hooks?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/toplenboren/simple-git-hooks" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/toplenboren/simple-git-hooks?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  更轻的 hooks 方案，一条配置写进 package.json，不用额外目录（安装 `pnpm add -D simple-git-hooks`）<br>
  示例：`"pre-commit": "lint-staged"` · [详细示例 →](#d-simple-git-hooks)
- **`lint-staged`** <a href="https://www.npmjs.com/package/lint-staged" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/lint-staged?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/lint-staged/lint-staged" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/lint-staged/lint-staged?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  只对暂存文件跑 lint / format，提交变快、噪音变少（安装 `pnpm add -D lint-staged`）<br>
  示例：`lint-staged` · [详细示例 →](#d-lint-staged)
- **`@commitlint/cli`** <a href="https://www.npmjs.com/package/@commitlint/cli" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/@commitlint/cli?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/conventional-changelog/commitlint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/conventional-changelog/commitlint?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  提交信息规范校验，通常配 `@commitlint/config-conventional`（安装 `pnpm add -D @commitlint/cli @commitlint/config-conventional`）<br>
  示例：`commitlint --edit $1` · [详细示例 →](#d-commitlint-cli)

### `husky` {#d-husky}

```bash
# 装完初始化，生成 .husky/ 目录
husky init

# .husky/pre-commit
pnpm lint-staged

# .husky/commit-msg（配合 commitlint）
pnpm commitlint --edit "$1"

# 注意 husky 9 起不再需要 husky add，直接写文件 + chmod +x
```

### `simple-git-hooks` {#d-simple-git-hooks}

```jsonc
// package.json
{
  "simple-git-hooks": {
    "pre-commit": "pnpm lint-staged",
    "commit-msg": "pnpm commitlint --edit $1"
  }
}
```

### `lint-staged` {#d-lint-staged}

```jsonc
// package.json
{
  "lint-staged": {
    "*.{ts,tsx,vue,js}": ["oxlint --fix", "oxfmt"],
    "*.{md,json,yml}": ["oxfmt"]
  }
}
```

### `@commitlint/cli` {#d-commitlint-cli}

```js
// commitlint.config.js
export default {
  extends: ['@commitlint/config-conventional'],
}
```

## 依赖卫生 {#deps}

- **`knip`** <a href="https://www.npmjs.com/package/knip" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/knip?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/webpro-nl/knip" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/webpro-nl/knip?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  找出未使用的文件、依赖、导出，定期跑一次能清掉不少包袱（安装 `pnpm add -D knip`）<br>
  示例：`knip` · [详细示例 →](#d-knip)
- **`publint`** <a href="https://www.npmjs.com/package/publint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/publint?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/publint/publint" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/publint/publint?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  发布前检查 `exports`、文件路径是否写错，避免装完就报错（安装 `pnpm add -D publint`）<br>
  示例：`publint` · [详细示例 →](#d-publint)

### `knip` {#d-knip}

```bash
# 找出没被引用的文件、导出、依赖
knip

# 只看生产依赖里多余的
knip --production

# 自动修掉一部分（删多余依赖、补缺失依赖）
knip --fix
```

### `publint` {#d-publint}

```bash
# 构建之后跑，检查 package.json 的 exports / files 是否和产物一致
publint

# 同时检查类型声明能否被正确解析
publint --strict
```

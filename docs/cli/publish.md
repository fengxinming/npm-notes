---
title: 版本与发布
order: 100
---

# 版本与发布

发版这件事有四个动作：**改版本号 → 写 changelog → 打 tag → publish**。区别只在于谁来做、做几步。

::: tip 默认选择
单包发布用 `bumpp`（只管改号 + tag，其余交给 `npm publish` / CI）；要一站式（含 changelog 生成、GitHub Release）用 `release-it`；monorepo 多包用 `changesets`。
:::

## 对比

| 工具 | 改版本号 | 生成 changelog | 打 tag / 推送 | publish | 适合 |
|---|---|---|---|---|---|
| `npm version` | 有 | 无 | 有 | 无 | 最简单的单包 |
| `bumpp` | 有（交互式） | 无 | 有 | 无 | 想自己控制 publish |
| `release-it` | 有 | 有 | 有 | 有 | 一站式 |
| `changesets` | 有（多包） | 有 | 有 | 有 | monorepo |

**先想清楚一件事**：`bumpp` 和 `release-it` 都不替你决定"这次是 patch 还是 minor"——它们只是把这件事做得比手改 `package.json` 不容易出错。

## `bumpp`

<a href="https://www.npmjs.com/package/bumpp" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/bumpp?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/antfu-collective/bumpp" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/antfu-collective/bumpp?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add -D bumpp
```

```bash
# 交互式：选 major / minor / patch / prerelease
bumpp

# 跳过交互
bumpp patch
bumpp 1.2.3
bumpp --release beta        # 1.2.3 -> 1.2.4-beta.0

# 只改版本号，不动 git（自己 commit）
bumpp --no-commit --no-tag

# 什么都不问，CI 里用
bumpp patch --yes
```

配合 `package.json`：

```json
{
  "scripts": {
    "release": "bumpp --commit --tag --push && npm publish"
  }
}
```

::: warning 坑
`bumpp` 会**同时改 `package.json` 和 lockfile 里的版本**，但不会改 `README` 里手写的版本号、也不会改 `CHANGELOG.md`。项目里如果有多处硬编码版本，改完还要人工确认一遍。

另外它默认会 `git add` 所有已修改文件（不只是 `package.json`），工作区有未提交的改动时会一并进 commit。发版前先 `git status` 确认。
:::

## `release-it`

<a href="https://www.npmjs.com/package/release-it" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/release-it?label=npm" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a><a href="https://github.com/release-it/release-it" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/release-it/release-it?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a>

```bash
pnpm add -D release-it
```

```bash
# 交互式：跑测试 → 写 changelog → 打 tag → 推 GitHub → publish
release-it

# CI 非交互
release-it --ci

# 只演练，不真的推
release-it minor --dry-run
```

配置放在 `.release-it.json`：

```json
{
  "git": { "commitMessage": "chore: release v${version}", "tagName": "v${version}" },
  "github": { "release": true },
  "npm": { "publish": true },
  "hooks": {
    "before:init": ["pnpm lint", "pnpm test"]
  }
}
```

`hooks.before:init` 是关键：测试不过就不发版，比在 CI 里另配一道门更直接。

::: warning 坑
`release-it` 的 changelog 是从 **git commit message** 生成的，commit 写得乱（`fix`、`update`、`wip`）出来的 changelog 就没法看。用 conventional commits 才有意义。

另一个：它默认会**推送到远程**并且**立刻发 npm**，本地跑一次就收不回（npm 不允许覆盖已发布版本；只有在发布后 72 小时内、且没有别的包依赖它时才能 `npm unpublish`）。第一次用先加 `--dry-run`。
:::

## `changesets`

monorepo 才需要：

```bash
pnpm add -D @changesets/cli
pnpm changeset          # 记录这次改了哪些包、是 patch 还是 minor
pnpm changeset version  # 统一改所有包的版本号 + 生成 CHANGELOG
pnpm changeset publish  # 发布所有有变更的包
```

工作流是两段式：开发时先 `changeset` 记一笔（生成一个 md 文件随 PR 提交），发布时再 `version` + `publish`。**好处是版本号变更跟代码变更绑在同一个 PR 里**，不会出现"发布时才发现忘了谁改了"。

## 发布前该确认的四件事

| 检查 | 命令 | 为什么 |
|---|---|---|
| 包名没被占 | `npm view <name>` | 返回 404 才说明可用 |
| `files` 字段正确 | `npm pack --dry-run` | 少了 `dist` 发出去就是空包 |
| 入口指向存在的文件 | `publint` / `attw` | `main` / `exports` 写错，用户装上就报错 |
| 没有误发密钥 | `npm pack --dry-run` + 肉眼 | `.npmignore` 漏了 `.env` 就上公网了 |

`npm pack --dry-run` 会打出**将要发布的完整文件清单**，这是发布前唯一必须看的东西。

## 怎么选

| 情况 | 选择 |
|---|---|
| 单个包，自己控制 publish | `bumpp` + `npm publish` |
| 想一条命令全搞定（含 GitHub Release） | `release-it` |
| monorepo，多包独立版本 | `changesets` |
| 什么都不要，就改个号 | `npm version patch` |

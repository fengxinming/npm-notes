---
title: 编辑器与插件
order: 1000
---

# 编辑器与插件

本机 VS Code 实际装的 40 个扩展（去重后；`~/.vscode/extensions` 里有 61 个目录，多出来的是旧版本残留）。按「解决什么问题」分组，末尾是不该留的那几个。

::: tip 一句话
插件不是越多越好。**同一件事装两个，出问题时你连是谁在改你的文件都查不出来。**下面 40 个里有 8 个属于重复或残留。
:::

## 语言支持

| 扩展 | ID | 作用 |
|---|---|---|
| Vue - Official | `vue.volar` | Vue 3 官方语言服务，模板类型检查、格式化、SFC 全支持 |
| Go | `golang.go` | Go 语言服务 + 调试 + 测试 |
| Python | `ms-python.python` | Python 主扩展 |
| Pylance | `ms-python.vscode-pylance` | Python 类型检查（Python 扩展会自动装它） |
| Python Environments | `ms-python.vscode-python-envs` | 虚拟环境管理面板 |
| Python Debugger | `ms-python.debugpy` | `debugpy` 调试适配器 |
| Stylus | `sysoev.language-stylus` | `.styl` 语法高亮 |
| Stylus Supremacy | `thisismanta.stylus-supremacy` | `.styl` 格式化与排序 |
| 中文语言包 | `ms-ceintl.vscode-language-pack-zh-hans` | 界面中文化 |

Vue 这一行有个关键变化：**Volar 从 2.0 起改名叫 Vue - Official，并接管了 TypeScript 插件（`vue.volar` 一个包顶过去 Volar + Vetur 两个）**。下面「框架片段」里那三个 Vue 插件都是 Vetur 时代的东西。

## 框架片段

| 扩展 | ID | 作用 | 还需要吗 |
|---|---|---|---|
| Vue VSCode Snippets | `hollowtree.vue-snippets` | `vbase`、`vfor` 之类代码片段 | 可选，纯手速工具 |
| Vue Helper | `shenjiaolong.vue-helper` | Vue 2/3 文档提示、跳转 | 基本可删，Volar 已覆盖 |
| Vue Format | `febean.vue-format` | 老的 SFC 格式化 | **建议删**，与 Volar 的格式化冲突 |
| Simple React Snippets | `burkeholland.simple-react-snippets` | React 函数组件/ hooks 片段 | 看是否还写 React |
| JavaScript (ES6) code snippets | `xabikos.javascriptsnippets` | `imp`、`clg` 之类 | 可选 |

## HTML / JSX 编辑

| 扩展 | ID | 作用 |
|---|---|---|
| Auto Close Tag | `formulahendry.auto-close-tag` | 输入 `<div>` 自动补 `</div>` |
| Auto Rename Tag | `formulahendry.auto-rename-tag` | 改开标签同步改闭标签 |
| Auto Complete Tag | `formulahendry.auto-complete-tag` | **上面两个的合集** |

::: warning 重复安装
这三个是同一个作者，`auto-complete-tag` 的功能就是 `auto-close-tag` + `auto-rename-tag`。装三个 = 同一份输入被两个扩展同时插入补全，偶发的"标签被补两遍"就是这么来的。**只留 `auto-complete-tag` 一个**。
:::

## 路径与包名提示

| 扩展 | ID | 作用 |
|---|---|---|
| Path Intellisense | `christian-kohler.path-intellisense` | `import './` 时补全文件路径 |
| Path Autocomplete | `ionutvmi.path-autocomplete` | 同上，另一个实现 |
| npm Intellisense | `christian-kohler.npm-intellisense` | `import '` 时补全 `node_modules` 里的包名 |
| Search node_modules | `jasonnutter.search-node-modules` | 快速跳到某个依赖的源码 |

前两个**功能重叠**，留一个即可（`path-intellisense` 更主流）。后两个不冲突：一个补包名、一个跳源码。

## 质量与可读性

| 扩展 | ID | 作用 |
|---|---|---|
| ESLint | `dbaeumer.vscode-eslint` | 按项目 `.eslintrc` 实时报错 + 保存修复 |
| Oxc | `oxc.oxc-vscode` | oxlint / oxfmt 的语言服务 |
| Error Lens | `usernamehw.errorlens` | 把错误直接显示在行尾 |
| Code Spell Checker | `streetsidesoftware.code-spell-checker` | 拼写检查（变量名/注释） |

::: warning ESLint 与 Oxc 并存
两个都会在保存时"修复"同一份代码，规则不一致时会出现**改一次存一次、两边来回覆盖**。项目用 eslint 就关掉 Oxc 的 fix-on-save，反之亦然。别让两个格式化器抢同一个文件。

这也是 `.vscode/settings.json` 里 `"source.fixAll.eslint": "explicit"` 这类配置要写清楚的原因——它决定了保存时到底谁动手。
:::

## Git 与远程

| 扩展 | ID | 作用 |
|---|---|---|
| GitLens | `eamodio.gitlens` | 行内 blame、历史、分支对比 |
| GitHub Actions | `github.vscode-github-actions` | workflow 语法与运行状态 |
| GitHub Repositories | `ms-vscode.remote-repositories` | 直接浏览 GitHub 仓库，不用 clone |
| Remote Repositories | `ms-vscode.remote-repositories` 的旧入口 | 已合并进上一个 |
| Remote Explorer | `ms-vscode.remote-explorer` | SSH / 容器 / WSL 远程面板 |
| Remote - SSH | `ms-vscode-remote.remote-ssh` | 连远程服务器开发 |
| Remote - SSH: Editing Configuration | `ms-vscode-remote.remote-ssh-edit` | 编辑 `~/.ssh/config` 的语法支持 |
| GitHub RemoteHub | `github.remotehub` | **已废弃**，被 GitHub Repositories 取代 |
| Azure Repos | `ms-vscode.azure-repos` | Azure DevOps 仓库 |

`github.remotehub` 是明确被官方标记 deprecated 的那个，装它只会在打开 GitHub 仓库时多一个重复入口。

## 数据

| 扩展 | ID | 作用 |
|---|---|---|
| MySQL | `cweijan.vscode-mysql-client2` | 连 MySQL / MariaDB / SQLite / Redis 的客户端 |
| DB Client JDBC | `cweijan.dbclient-jdbc` | 给上面那个加 JDBC 驱动（Oracle、达梦等） |

第二个是第一个的插件式补充，只有连非 MySQL 系的库才需要。

## AI 与效率

| 扩展 | ID | 作用 |
|---|---|---|
| Cline | `saoudrizwan.claude-dev` | 自主改代码的 AI agent |
| 腾讯云 AI 代码助手 | `tencent-cloud.coding-copilot` | 补全 + 对话 |
| DeepSeek | `colourafredi.vscode-deepseek` | DeepSeek 对话面板 |
| Color Highlight | `naumovs.color-highlight` | `#ff8800` 直接显示色块 |
| CodeSandbox | `codesandbox-io.codesandbox-projects` | 把项目同步到 CodeSandbox |

三个 AI 插件同时装，补全请求会互相抢——**内联补全只留一个**，其他改成手动唤起。

## 该清理的

| 类型 | 具体 | 原因 |
|---|---|---|
| 功能重复 | `auto-close-tag` + `auto-rename-tag` → 留 `auto-complete-tag` | 同一作者，功能包含 |
| 功能重复 | `path-autocomplete` → 留 `path-intellisense` | 同一件事两套实现 |
| 已被取代 | `github.remotehub` → 用 `remote-repositories` | 官方 deprecated |
| 时代错位 | `febean.vue-format`、`shenjiaolong.vue-helper` | Vetur 时代产物，与 Volar 冲突 |
| 旧版本残留 | `stylus-supremacy`（2.17 / 4.0 / 5.0 三代）、`gitlens`（6 个版本）、`volar`（3 个版本） | 每个扩展目录几十到几百 MB，纯占空间 |
| 可能用不上 | `azure-repos`、`codesandbox-projects` | 不在你的工作流里就是负担 |

清理旧版本不用逐个点卸载——VS Code 在扩展更新时**不会自动删旧目录**，直接删 `~/.vscode/extensions` 下带旧版本号后缀的文件夹即可（先退出 VS Code，否则会写回索引）。

## 怎么判断某个插件还有没有用

```bash
# 看哪些扩展目录体积最大（旧版本通常最占地方）
du -sh ~/.vscode/extensions/* | sort -rh | head -20
```

比逐个试更快的办法：**禁用全部，按需打开**。VS Code 支持工作区级启用（`.vscode/extensions.json` 里的 `recommendations`），把插件跟项目绑定，换项目就不加载，启动也快。

```json
// .vscode/extensions.json
{
  "recommendations": ["vue.volar", "dbaeumer.vscode-eslint", "eamodio.gitlens"]
}
```

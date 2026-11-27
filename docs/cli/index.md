---
title: 终端与 CLI
order: 20
---

# 终端与 CLI

只在写命令行工具、脚手架、构建脚本时用得上的一层。跑在 Node 里，产出的是**给人看的终端界面**和**能装到全局的命令**。

| 用途 | 收录 | 默认选谁 |
|---|---|---|
| [参数解析](/cli/args) | cac、commander、yargs、meow、mri、arg、minimist | `cac` |
| [终端着色](/cli/color) | picocolors、chalk、kleur | `picocolors` |
| [输出与进度](/cli/output) | ora、consola、cli-table3、listr2 | `ora` + `consola` |
| [交互提问](/cli/prompt) | @clack/prompts、@inquirer/prompts、prompts | `@clack/prompts` |
| [文件与目录](/cli/fs) | fs-extra | `fs-extra` |
| [路径匹配](/cli/glob) | tinyglobby、fast-glob、globby | `tinyglobby` |
| [文件监听](/cli/watch) | chokidar、@parcel/watcher | `chokidar` |
| [子进程](/cli/process) | execa | `execa` |
| [运行 TypeScript](/cli/run) | tsx、ts-node、jiti | `tsx` |
| [版本与发布](/cli/publish) | release-it、bumpp | `bumpp` |

::: tip 这一层的边界
工具里要用的**通用能力**（日期、ID、校验、HTTP、日志、压缩）不在这一层，去[基础库](/utils/)取。这里只放"只有终端工具才需要"的东西：解析 argv、画 spinner、问用户问题。

压缩归基础库，因为服务端也要打制品：[压缩与解压](/utils/archive)。
:::

## 一条典型链路

```
bin.ts
 ├─ 解析参数        cac
 ├─ 问用户几个问题   @clack/prompts
 ├─ 读模板 / 拷文件  fs-extra + tinyglobby
 ├─ 跑安装命令       execa
 ├─ 转圈 + 打日志    ora + consola
 └─ 出包 / 发版      tar + bumpp
```

写脚手架时按这个顺序组织代码，每块都能单独换实现，不用推倒重来。

---
title: 基础库
order: 10
---

# 基础库

前后端都会用、跟运行环境无关的一层。共同特点：装一个就够、按需引入、几乎零依赖。

| 用途 | 收录 | 默认选谁 |
|---|---|---|
| [工具函数](/utils/functions) | es-toolkit、lodash-es、radash | `es-toolkit` |
| [日期时间](/utils/datetime) | dayjs、date-fns、luxon、moment | `dayjs` |
| [ID 生成](/utils/id) | nanoid、uuid、ulid、cuid2 | `nanoid` |
| [类名拼接](/utils/classname) | clsx、classnames、tailwind-merge | `clsx` |
| [运行时校验](/utils/validation) | zod、valibot、arktype、yup | `zod` |
| [时长与容量](/utils/units) | ms、bytes、pretty-bytes | `ms` / `bytes` |
| [版本号](/utils/version) | semver、compare-versions | `semver` |
| [结构化数据](/utils/data-files) | yaml、json5、csv-parse、papaparse、exceljs | 按格式选 |
| [HTTP 客户端](/utils/http) | fetch、axios、ky、ofetch、undici | `axios` / 内置 `fetch` |
| [日志](/utils/log) | pino、winston、consola | `pino` |
| [压缩与解压](/utils/archive) | tar、archiver、adm-zip、fflate | 按格式选 |

::: tip 为什么这一层单独拿出来
这几个能力在浏览器、Node 服务、CLI 脚本里都要用。放在任何一端都会导致另一端重复记录，所以统一放这里当公共底座，各端只写一行指过来。
:::

# 认证与安全

认证要解决两件事：密码怎么存、登录态怎么传。`bcryptjs` / `argon2` 负责前者，`jose` 签发的 JWT 负责后者。剩下的是平台层的安全头与跨域：`helmet`、`cors`。输入校验不在这层做，但也不能漏——放在这一页末尾统一说清边界。

::: tip 同类怎么选
- **密码哈希**：`argon2` 抗 GPU / 侧信道攻击更强，是 OWASP 首推，但它是原生模块；`bcryptjs` 纯 JS、免编译、部署最省心，安全性够用。要极致安全选 argon2，要省事选 bcryptjs。别用 MD5 / SHA 存密码。
- **JWT**：`jose` 基于 Web 标准、支持 JWS / JWE / JWK、浏览器和 Node 都能跑；`jsonwebtoken` 是 Node 老牌、生态大但偏重。新项目用 `jose`。
- **安全头 / 跨域**：`helmet` 一把梭设置 `Content-Security-Policy` 等安全响应头；`cors` 处理跨域白名单。这俩是 Express / Koa middleware，Hono / Fastify 有内建或对应插件。
- **怎么选**：新项目 `argon2` + `jose` + `helmet` + `cors`；不想装原生模块就把 `argon2` 换成 `bcryptjs`。所有外部输入（body / query / params / header）统一用 `zod` 在路由边界校验。
:::

- **`jose`** <a href="https://www.npmjs.com/package/jose" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/jose?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/panva/jose" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/panva/jose?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  符合 JOSE 标准的 JWT / JWK / JWE 库，跨运行时（安装 `pnpm add jose`）<br>
  示例：`await new SignJWT({ sub }).setProtectedHeader(...).sign(key)` · [详细示例 →](#d-jose)
- **`argon2`** <a href="https://www.npmjs.com/package/argon2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/argon2?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/ranisalt/node-argon2" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/ranisalt/node-argon2?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Argon2id 密码哈希，抗 GPU 破解，OWASP 推荐（安装 `pnpm add argon2`）<br>
  示例：`await argon2.hash(password)` · [详细示例 →](#d-argon2)
- **`bcryptjs`** <a href="https://www.npmjs.com/package/bcryptjs" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/bcryptjs?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/dcodeIO/bcrypt.js" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/dcodeIO/bcrypt.js?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  纯 JS 的 bcrypt，免编译、部署简单（安装 `pnpm add bcryptjs`）<br>
  示例：`await bcrypt.hash(pwd, 12)` · [详细示例 →](#d-bcryptjs)
- **`helmet`** <a href="https://www.npmjs.com/package/helmet" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/helmet?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/helmetjs/helmet" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/helmetjs/helmet?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  一键设置多项安全响应头（CSP、HSTS、X-Frame-Options 等）（安装 `pnpm add helmet`）<br>
  示例：`app.use(helmet())` · [详细示例 →](#d-helmet)
- **`cors`** <a href="https://www.npmjs.com/package/cors" target="_blank" rel="noreferrer"><img src="https://img.shields.io/npm/dw/cors?label=npm&color=blue" alt="npm" class="inline-block! my-0! align-middle h-5 mr-1"></a> <a href="https://github.com/expressjs/cors" target="_blank" rel="noreferrer"><img src="https://img.shields.io/github/stars/expressjs/cors?label=star" alt="GitHub" class="inline-block! my-0! align-middle h-5"></a><br>
  Express / Connect 的 CORS 中间件，配置白名单与凭证（安装 `pnpm add cors`）<br>
  示例：`app.use(cors({ origin: whitelist, credentials: true }))` · [详细示例 →](#d-cors)

### `jose` {#d-jose}

```ts
import { SignJWT, jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET!)

// 签发：sub 放用户 id，设置过期
const token = await new SignJWT({ role: 'user' })
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject(userId)
  .setIssuedAt()
  .setExpirationTime('2h')
  .sign(secret)

// 校验：失败直接抛错
const { payload } = await jwtVerify(token, secret)
console.log(payload.sub)
```

::: warning 坑
`jwtVerify` 会自动校验 exp / nbf，过期就抛，不用自己比时间。密钥是 `Uint8Array`，要用 `TextEncoder` 编码，直接传字符串会报类型错。生产密钥从环境变量读，别硬编码；要支持吊销就在 payload 里放版本号，校验时查库或查 Redis 黑名单。
:::

### `argon2` {#d-argon2}

```ts
import * as argon2 from 'argon2'

const hash = await argon2.hash(password, { type: argon2.argon2id })   // 存这个
const ok = await argon2.verify(hash, password)                        // 登录时比对

// 登录成功后，若参数已落后于当前推荐值，顺手升级哈希
if (argon2.verify(hash, password) && argon2.needsRehash(hash, { type: argon2.argon2id })) {
  await saveHash(userId, await argon2.hash(password, { type: argon2.argon2id }))
}
```

::: warning 坑
它是原生模块，Docker 镜像里要装构建工具链或用预编译产物，换 Node 大版本要重装。数据库字段留够长度（至少 100 字符），别用 `varchar(64)` 截断哈希。`verify` 拿到的哈希来自数据库，永远不要信任未校验的输入。
:::

### `bcryptjs` {#d-bcryptjs}

```ts
import bcrypt from 'bcryptjs'

const hash = await bcrypt.hash(password, 12)   // cost 12，按机器性能调
const ok = await bcrypt.compare(password, hash)
```

::: warning 坑
bcrypt 只取密码前 72 字节，超长的部分被忽略——注册时限长或在前面加一层 SHA-256。cost 每加 1，耗时翻倍，上线前压测一下别把登录接口拖垮。`bcrypt` 是原生版，`bcryptjs` 是纯 JS 版，两者哈希格式兼容，但别混着装。
:::

### `helmet` {#d-helmet}

```ts
import express from 'express'
import helmet from 'helmet'

const app = express()
app.use(helmet())   // 等价于挂上十来个安全头中间件

// 单独调 CSP：允许自己的静态资源域名
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'img-src': ["'self'", 'https://cdn.example.com'],
    },
  },
}))
```

::: warning 坑
默认开启的 CSP 很严，内联脚本和第三方 CDN 会被挡——页面白屏先看控制台的 CSP 报错，别急着关掉 `helmet`。它不是认证机制，只管响应头，别以为挂了就安全。
:::

### `cors` {#d-cors}

```ts
import cors from 'cors'

const whitelist = ['https://app.example.com']

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || whitelist.includes(origin)) cb(null, true)
    else cb(new Error('CORS not allowed'))
  },
  credentials: true,   // 允许带 cookie / Authorization
}))
```

::: warning 坑
`origin: '*'` 和 `credentials: true` 不能同时用，浏览器会拒绝。带凭证时必须回显具体来源。CORS 是浏览器策略，服务端之间的请求（curl / 服务互调）根本不看它——真正的鉴权还是要靠 token 或签名，别把 CORS 当安全边界。
:::

## 输入校验的边界

认证管"你是谁"，但**每个外部输入都不可信**。body / query / params / header 在进业务逻辑前统一用 `zod`（见[校验与类型](/engineering/schema)）校验，校验失败返回 400，不要等到写库时才炸。JWT 里的 `sub`、`role` 也要当作外部数据——校验了签名只能证明令牌没被篡改，不能证明里面的角色还有权限，涉及权限的动作每次都要查当前状态。

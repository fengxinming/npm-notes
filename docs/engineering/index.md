# 工程化

半成品和半成品之间的差别，全在这一层。这里只放**生命周期阶段**的东西——构建、检查、测试，没人会在运行时 `require('vite')`。

另外两块已经独立成顶部入口，不在这里重复：跨端的运行时能力见 [基础库](/utils/)，写命令行工具的零件见 [终端与 CLI](/cli/)。

<div class="pkg-grid">
  <PkgCard href="/engineering/build" title="构建" desc="应用构建、库构建、底层打包器、monorepo 编排。" meta="10 个包" />
  <PkgCard href="/engineering/quality" title="规范与质量" desc="类型检查、Lint 与格式化、提交拦截、依赖卫生。" meta="14 个包" />
  <PkgCard href="/engineering/test" title="测试" desc="单元测试、端到端、接口 Mock、覆盖率。" meta="7 个包" />
  <PkgCard href="/engineering/schema" title="类型工具" desc="类型集合与模式匹配；运行时校验已迁至基础库。" meta="2 个包" />
  <PkgCard href="/engineering/network" title="抓取与并发" desc="HTML 解析、并发限流、失败重试；HTTP 客户端已迁至基础库。" meta="3 个包" />
  <PkgCard href="/engineering/data" title="配置与数据库" desc="环境变量加载、ORM、SQLite/Redis/JSON 存储；结构化文件与日志已迁至基础库。" meta="7 个包" />
  <PkgCard href="/engineering/editor" title="编辑器与插件" desc="本机 VS Code 的 40 个扩展，按用途分组，标出重复的、已废弃的、该删的。" meta="40 个扩展" />
</div>

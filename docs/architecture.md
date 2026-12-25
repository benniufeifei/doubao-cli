# 架构与真实入口

以下为 0.23.5 公开 main `abbf2c5957d958438647ffed19c4cf8c997730b5` 的只读盘点。仅确认可见的 package 元数据、入口和目录，不声称完整运行时审计。当前产品 P3 BACKLOG / PAUSED。

| 分层 | 已确认源码和状态 | 测试或证据 |
|---|---|---|
| CLI 入口 | [package.json](../package.json) 注册 `bin/doubao.mjs`；[bin/doubao.mjs](../bin/doubao.mjs) 导入 `src/cli.mjs` 的 main，并处理失败退出。实际运行未验。 | 现有 test/cli.test.mjs 等文件存在；本次未执行 |
| 指令与模块 | src/command/ 下有解析、命令、帮助、参数定义；src/ 有会话、状态、权限、存储和不同运行模式相关模块。仅目录事实，调用关系及真实授权尚未核。 | 现有 test/ 下有对应测试文件；不推断实际服务能力 |
| 构建和制品 | package.json 的 Node 要求 >=22，scripts/build.mjs 与 scripts/verify-package.mjs 存在。 | PR workflow 的 Node22/24 配置；本次未构建、打包或运行 |
| DCLI-01 候选（未合） | Draft #2 增加 src/safe-scheduler/cli.mjs、policy.mjs、state.mjs，另两项测试文件。公开说明限定单个内存实例的 synthetic fixture，未接实际运行时。 | #2 的历史 scoped 证据；CI NOT_RUN；不在 main |
| 后续候选（未合） | #1 的持久回执设计与本地 artifact 合成候选属于后续依赖，不是主线功能。 | 仅历史设计/测试记录，当前暂停 |

已有 README/文档是上游说明，保留原文。新增协作规范不改变实现、生成物、依赖、兼容性及外部服务行为。下一次获准产品开发前，按工作范围逐段核入口、调用链和依赖，不从此表推断未核行为。真实账户、运行、网络和私有协议不属于本次迁移。

# 项目现状

## 资源门治理后续（2026-12-25 UTC）

- 实际主线 `3c45e15b5ac84fd52f737fbc855658746b096eee`，原治理 [#4](https://github.com/benniufeifei/doubao-cli/pull/4) 已合、[#3](https://github.com/benniufeifei/doubao-cli/issues/3) 已关闭；以下为历史迁移快照，不将“候选”解释为当前分支状态。
- 仅新增 [#5](https://github.com/benniufeifei/doubao-cli/issues/5) 资源关治理文档与独立复核；[资源就绪台账](docs/resource_readiness.md) 按 S1/S3 实际资源核验生效。产品仍 P3 / BACKLOG / PAUSED，无产品有效派单；[#1](https://github.com/benniufeifei/doubao-cli/issues/1) 和 [Draft #2](https://github.com/benniufeifei/doubao-cli/pull/2) 保持不动。真实服务、账号、权限、费用、配置、发布及上游行为继续禁用。
- 历史 #2、#4 的 head 及合并主线实际 Actions 查询无运行，CI NOT_RUN；不把治理文档审核或当前资源登记当作产品验收。依赖缺口只阻塞对应工包；执行状态以实际平台读回和最新有效授权为准。

## 原治理迁移历史快照

协议目标版本 1.1.0 · 初始治理迁移候选。产品维护 P3 / BACKLOG（PAUSED），不因治理同步而恢复；无有效产品派单。仅 Dot 维护经审定的里程碑快照。

- 快照核对：2026-12-25 UTC；默认分支 `main`，盘点时基线 `abbf2c5957d958438647ffed19c4cf8c997730b5`（0.23.5），与公开上游 main 一致。此为迁移起点，不是迁移合入后的提交。
- 产品目标/边界见 [Issue #1](https://github.com/benniufeifei/doubao-cli/issues/1)；保留现有设计与离线证据。未获明确恢复前不继续实现、合并产品 PR、发布、运行真实服务或配置访问。治理任务与产品任务分开。
- [Draft PR #2](https://github.com/benniufeifei/doubao-cli/pull/2) 仅五个新增源码/测试路径，head `ef49ec8df3109e53dececa4a680ebf3830906aa5`。公开历史记录为 Linux Node 22/24 和 Windows Node 24 各 30 项 scoped offline PASS，独审另 10 项 PASS；全 GitHub CI 尚无运行记录，NOT_RUN。Windows 原基线已有 9 项 OS 特定失败，故不宣称完整跨平台验收。无真实服务验证或合并。

| 里程碑 / 任务 ID | Issue / 记录 | 阶段、状态 | 唯一执行者 / 复核者 | 依赖、下一行动 |
|---|---|---|---|---|
| DCLI-01 | #1 / Draft #2 | S4 / PAUSED · P3 BACKLOG | 未派有效任务 | 保留现状；恢复后方可核原候选、正式 CI 与独立验收 |
| DCLI-02 / DCLI-03 / DCLI-04 | #1 的历史评论 | PAUSED · P3 BACKLOG | 未派有效任务 | 设计/合成候选不是主线功能；先满足 #1 所列依赖 |

| 风险及触发信号 | 影响范围 | 谁处置 | 恢复点或限制 |
|---|---|---|---|
| 默认分支元数据显示 protected=false；正式审批/必需检查的强制配置未核 | 治理及未来产品 PR | Dot 读回平台 | 本次不改设置、不豁免平台审批 |
| 声称服务能力、权限或结果不明 | 实际服务 | Dot 停止该路径 | 不启用真实接入；单独核授权及公开支持范围 |
| 历史测试或评审不是当前候选 | 产品 #2 与后续任务 | Dot 独立核对候选 | 必需验证未跑为 NOT_RUN，不以旧证据替代 |

本页不授予权限。Issue 最新有效事件管派单与进度，PR 管变更和审查，Checks 管运行结果，部署记录管实际版本。分歧按字段回源；用户暂停优先；此文档的迁移自身审批与产品审批分离。

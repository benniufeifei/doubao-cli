# 项目扩展和目录所有权

协议版本 1.1.0 · 公共 fork · 原治理 #4 已合；资源关 #5 文档候选。默认只读，产品 P3 BACKLOG / PAUSED。根 [AGENTS.md](../AGENTS.md) 是本协作流程入口，不取代上游许可或平台规则。

- 仓库：`benniufeifei/doubao-cli`，默认分支 main；公开上游 `Fullstop000/doubao-cli`。迁移前双方 main 基线 `abbf2c5957d958438647ffed19c4cf8c997730b5`，版本 0.23.5。原治理实际合入主线 `3c45e15b5ac84fd52f737fbc855658746b096eee`；资源关版本以自身验收与实际合入为准。
- 仅 Dot 维护派单、验收及归档；身份或权限不能核对时暂停。公开 fork 仅处理公开材料和脱敏证据，默认不允许实际服务访问、真实账户、凭据、配置、发布及向上游提交。
- main 的分支接口显示 protected=false；既有 [.github/CODEOWNERS](../.github/CODEOWNERS) 保留，不据此推定审批资格。实际批准人和强制检查配置待核。单账号逻辑独审不等于第二名平台审批人。

| 路径或逻辑资源 | 负责角色 | 写入边界与锁 |
|---|---|---|
| PROJECT_STATUS.md、派单与汇总 | Dot | 单写，产品暂停保持 |
| AGENTS.md、docs/协作规则、GitHub Markdown 模板 | 治理负责人 | 独立文档任务、独审，不混入产品 |
| bin/、src/、test/、scripts/、skills/、package*.json | 产品和依赖负责人 | 当前冻结，未经明确恢复没有写权限；#2 的范围独立保留 |
| README.md、LICENSE、.github/CODEOWNERS、.github/workflows/ | 上游现有规范与发布/配置相关资源 | 当前保持原件；不得由治理任务修改 |
| 其余路径 | Dot | 默认拒绝写入 |

| 范围 | 已核的公开文件证据 | 当前验证及限制 |
|---|---|---|
| 治理文档 | 新增 Markdown、模板；无业务行为改变 | 逐路径白名单、来源版本、相对链接、公开信息脱敏、停工状态、独立审查；不运行 CLI |
| 既有 PR CI（非本次指令） | [.github/workflows/pr-tests.yml](../.github/workflows/pr-tests.yml)：pull_request、Node 22/24、contents: read | 现有自动化可能触发；实际 Checks 按事实核，不手动启动、重跑或修改 CI；没有回执即 NOT_RUN |
| 产品入口与集成 | [package.json](../package.json) 和 [README.md](../README.md) | 仅记录已见公开入口；本次不安装依赖、不启动 CLI/服务、不调用真实接口、不登录、不测试真实账户；产品恢复时另批 |
| 发布、真实服务、回退 | 未验证实际配置/部署 | 当前均不启用；只允许文档粒度回退，产品合并/发布另行授权 |

不将仓库文档和软件中的功能声明当作实际服务授权。许可证和上游规范保持不变；未知权限/身份/前置条件即停止相应路径。

资源登记统一见 [资源就绪台账](resource_readiness.md)。每个工包在 S1 引用所需资源及状态、证据版本/时间、依赖、具体责任、验收和需用户决策，S3 按实际当前资格复核。优先已有环境与公开合成工具；缺口只阻塞相关工包，不自行采购、暴露凭据或变更权限。产品暂停不变，资源说明不替代实际检查或领域审批。

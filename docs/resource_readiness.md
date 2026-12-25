# 资源就绪台账 · #5

截至 2026-12-25 UTC，固定本次治理前公开主线 [3c45e15b5ac84fd52f737fbc855658746b096eee](https://github.com/benniufeifei/doubao-cli/tree/3c45e15b5ac84fd52f737fbc855658746b096eee)。初始治理 [#4](https://github.com/benniufeifei/doubao-cli/pull/4) 已合，产品 [#1](https://github.com/benniufeifei/doubao-cli/issues/1) P3 / BACKLOG / PAUSED，[Draft #2](https://github.com/benniufeifei/doubao-cli/pull/2) 未合。当前 [#5](https://github.com/benniufeifei/doubao-cli/issues/5) 只覆盖公开资源盘点、治理 Markdown 和独立复核，不恢复产品；任何实现须用户明确恢复、满足适用资源条件和有效 GO。实际服务、账号、凭据、费用、配置、发布与上游提交未经授权均禁止。

本轮只读核仓库当前声明和已保存的公开证据；没有新安装、运行 CLI/产品测试、访问实际服务、登录或调用外部模型。以下为资源状态而非运行保证。表中责任均为后续候选角色，不代表已派单。

## 1. 状态与证据

| 状态 | 含义 |
|---|---|
| AVAILABLE（READY） | 指定用途有直接证据，仍须核当前适用性 |
| AVAILABLE_NOT_VALIDATED | 已有资源或接口声明，实际运行/适用范围待验 |
| NEEDS_DEVELOPMENT | 当前缺能力、需另行设计或实现 |
| NEEDS_OWNER_DECISION | 需要用户、适格平台或服务权利决定 |
| BLOCKED | 欠前置，禁止执行对应工作包 |
| NOT_APPLICABLE | 当前范围不适用（须注明原因） |

## 2. 资源清单

| 资源 ID / 用途 | 状态、固定证据 | 依赖、验收与下一步 | 责任 |
|---|---|---|---|
| R01 仓库管理 | AVAILABLE（公开 GitHub 仓库读取、#4 已合）；主线与 Issue/PR 查询实证见文首 | 查最新 main、实际权限、Issue/PR 与写集；只在独立治理单使用，不动产品 #1/#2 | Dot |
| R02 分支与正式批准 | AVAILABLE_NOT_VALIDATED，当前 main 分支元数据显示 protected=false；现有 [.github/CODEOWNERS](../.github/CODEOWNERS) 保留 | 核适格批准、实际 Checks 与平台门禁；配置需单独授权；不声称逻辑独审等同平台批准 | Dot / 平台负责人 |
| R03 上游源与许可 | AVAILABLE（公开源码及 [MIT LICENSE](../LICENSE)）；package.json 的版本 0.23.5，原上游固定基线 abbf2c5957d958438647ffed19c4cf8c997730b5 | 复核实际使用依赖许可和上游变更；不把公开源码许可视为实际服务访问许可，不向上游提交 | Dot / 维护者 |
| R04 构建和离线验证 | AVAILABLE_NOT_VALIDATED（当前执行环境未重验）。[package.json](../package.json) Node >=22、锁文件、构建与测试声明；既有 #2 公开记录 Linux Node22/24、Windows Node24 各 30 项 scoped synthetic PASS，独审另 10 项 PASS；原 Windows 基线有 9 项失败 | 产品恢复后才核隔离无秘密环境、锁文件、依赖来源、确切候选；不重用旧 PASS 作为新候选证据，不执行需要实际服务的测试。原失败必须保留核验 | 工程验证者 |
| R05 GitHub CI | AVAILABLE_NOT_VALIDATED；既有 [.github/workflows/pr-tests.yml](../.github/workflows/pr-tests.yml) 声明 pull_request、Node22/24 与只读权限。截至本轮读回，#2、#4 head 与治理 merge 查询均无运行，NOT_RUN | 不修改或手动启动 CI；若后续候选触发既有 Checks，记录真实结果和 SHA；CI 无记录不得声称成功 | Dot / 验证者 |
| R06 DCLI-01 合成候选 | AVAILABLE_NOT_VALIDATED，#2 Draft head ef49ec8df3109e53dececa4a680ebf3830906aa5（五新增文件，未合），旧 scoped 证据见 PR | 产品明确恢复后才能重新评审和执行离线 fixture，限制单个内存实例；未知接受不重复派发，不当作实际服务能力 | 产品负责人（暂停） |
| R07 后续持久回执与本地产物验证 | NEEDS_DEVELOPMENT / BLOCKED，#1 的 DCLI-02/03/04 为历史候选与设计 | 先满足 DCLI-01 实际验收、接口合同与隔离；独立工作包设计、合成重启与并发回执、存储权限、身份与摘要验证。当前不得启动 | 产品负责人（暂停） |
| R08 真实服务、身份与权利 | NEEDS_OWNER_DECISION / BLOCKED；仅可公开验证的接口声明与产品能力不证明实际账户可用和授权 | 必须独立核公开支持范围、权限及费用，再获书面执行授权；当前不得登录、读取或写凭据、实际请求、逆向私有接口或变更配置。实际软件认证与本 fork 使用权无自动等同关系 | Dot / 适格授权者 |
| R09 发布、部署及上游行为 | BLOCKED，既有公开工作流声明不是发布权限 | 独立批准与实际平台证据；当前不触发发布、上游提交或配置变更。治理文档无需产品部署 | Dot |
| R10 自动资源检查器、额外服务/硬件 | NOT_APPLICABLE，治理采用人工实际核验；可选校验器未接入 | 当前不添加或安装脚本、服务、付费 API 或硬件；确有已证明缺口再单独评估 | Dot |

## 3. 派工和最小处置

S1 引用适用资源 ID、状态、证据版本与 UTC 时间、责任、依赖和验收；S3 按最新平台/环境复核。不满足的必需资源只阻塞对应工作包；其他仅在既有授权下继续。现成公开资源与既有合成证据优先；不重复采购、不虚构可用性、未经批准不增加服务。

公开仓库仅保存公开事实和脱敏证据。账户和私人设备不是可公开登记对象，不在本仓保存凭据、实际账号状态、私人路径或非公开材料。任务恢复、真实服务访问、权限变更及费用需单独批准。资源就绪不代替批准、有效 GO、独立审查与真实版本验收。

---
name: mle-workflow
description: Production machine-learning engineering workflow for data contracts, reproducible training, model evaluation, deployment, monitoring, and rollback. Use when building, reviewing, or hardening ML systems beyond one-off notebooks.
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
---

# Machine Learning Engineering Workflow

使用此技能将模型工作转化为具有明确数据契约、可重复训练、可衡量质量门、可部署工件和操作监控的生产 ML 系统。

## 何时激活

- 规划或审查生产 ML 功能、模型刷新、排序系统、推荐器、分类器、嵌入工作流或预测流水线
- 将 notebook 代码转换为可重用的训练、评估、批量推理或在线推理流水线
- 设计模型提升标准、离线/在线评估、实验跟踪或回滚路径
- 调试由数据漂移、标签泄漏、过时特征、工件不匹配或训练和服务逻辑不一致引起的失败
- 添加模型监控、金丝雀推出、影子流量或部署后质量检查

## 范围校准

仅使用适合你面前系统的通道。此技能对排序、搜索、推荐、分类器、预测、嵌入、LLM 工作流、异常检测和批量分析有用，但不应将一种架构强加于所有它们。

- 不要假设每个模型都有监督标签、在线服务、特征存储、PyTorch、GPU、人工审查、A/B 测试或实时反馈。
- 当数据契约、基线、评估脚本和回滚笔记可以使更改可审查时，不要添加重量级 MLOps 机制。
- 当项目缺少标签、延迟结果、切片定义、生产流量或监控所有权时，要使假设明确。
- 将示例视为可互换的脚手架。用项目原生的等效物替换指标、服务模式、数据存储和推出机制。

## 相关技能

- `python-patterns` 和 `python-testing` 用于 Python 实现和 pytest 覆盖
- `pytorch-patterns` 用于深度学习模型、数据加载器、设备处理和训练循环
- `eval-harness` 和 `ai-regression-testing` 用于提升门和 agent 辅助回归检查
- `database-migrations`、`postgres-patterns` 和 `clickhouse-io` 用于数据存储和分析表面
- `deployment-patterns`、`docker-patterns` 和 `security-review` 用于服务、密钥、容器和生产加固

## 重用 SWE 表面

不要将 MLE 视为与软件工程分离。大多数 ECC SWE 工作流直接适用于 ML 系统，通常具有更严格的失败模式：

推荐的 `minimal --with capability:machine-learning` 安装保持核心 agent 表面与此技能一起可用。对于仅限技能或 agent 受限的 harness，在目标支持 agent 时将 `skill:mle-workflow` 与 `agent:mle-reviewer` 配对。

| SWE surface | MLE use |
|-------------|---------|
| `product-capability` / `architecture-decision-records` | 将模型工作转化为明确的产品契约并记录不可逆的数据、模型和推出选择 |
| `repo-scan` / `codebase-onboarding` / `code-tour` | 在引入并行 ML 栈之前找到现有的训练、特征、服务、评估和监控路径 |
| `plan` / `feature-dev` | 将模型更改范围限定为具有数据、评估、服务和回滚阶段的产品能力 |
| `tdd-workflow` / `python-testing` | 在实现之前测试特征转换、拆分逻辑、指标计算、工件加载和推理模式 |
| `code-reviewer` / `mle-reviewer` | 审查代码质量以及 ML 特定的泄漏、可重复性、提升和监控风险 |
| `build-fix` / `pr-test-analyzer` | 诊断损坏的 CI、不稳定的评估、缺失的夹具和特定于环境的模型或依赖失败 |
| `quality-gate` / `test-coverage` | 要求转换、指标、推理契约、提升门和回滚行为的自动化证据 |
| `eval-harness` / `verification-loop` | 将离线指标、切片检查、延迟预算和回滚演练转化为可重复的门 |
| `ai-regression-testing` | 将每个生产 bug 保留为回归：缺失特征、过时标签、错误工件、模式漂移或服务不匹配 |
| `api-design` / `backend-patterns` | 设计预测 API、批量作业、幂等重新训练端点和响应信封 |
| `database-migrations` / `postgres-patterns` / `clickhouse-io` | 版本化标签、特征快照、预测日志、实验指标和漂移分析 |
| `deployment-patterns` / `docker-patterns` | 打包可重复的训练和服务镜像，带有健康检查、资源限制和回滚 |
| `canary-watch` / `dashboard-builder` | 使用模型版本、切片、漂移、延迟、成本和延迟标签仪表板使推出健康可见 |
| `security-review` / `security-scan` | 检查模型工件、notebook、提示、数据集和日志是否存在密钥、PII、不安全反序列化和供应链风险 |
| `e2e-testing` / `browser-qa` / `accessibility` | 测试消耗预测的关键产品流程，包括可解释性和回退 UI 状态 |
| `benchmark` / `performance-optimizer` | 测量吞吐量、p95 延迟、内存、GPU 利用率和每次预测或重新训练的成本 |
| `cost-aware-llm-pipeline` / `token-budget-advisor` | 按质量、延迟和预算路由 LLM/嵌入工作负载，而不是默认使用最大模型 |
| `documentation-lookup` / `search-first` | 在编码之前验证模型服务、特征存储、向量数据库和评估工具的当前库行为 |
| `git-workflow` / `github-ops` / `opensource-pipeline` | 以清晰的范围打包 MLE 更改进行审查，排除生成的工件，以及可重复的测试证据 |
| `strategic-compact` / `dmux-workflows` | 将长 ML 工作拆分为并行轨道：数据契约、评估 harness、服务路径、监控和文档 |

## 十个 MLE 任务模拟

在规划或审查 MLE 工作时使用这些模拟作为覆盖检查。强大的 MLE 工作流应将每个任务减少为明确的契约、可重用的 SWE 表面、自动化证据和可审查的工件。

| ID | Common MLE task | Streamlined ECC path | Required output | Pipeline lanes covered |
|----|-----------------|----------------------|-----------------|------------------------|
| MLE-01 | 框定模糊的预测、排序、推荐器、分类器、嵌入或预测能力 | `product-capability`, `plan`, `architecture-decision-records`, `mle-workflow` | Iteration Compact naming who cares, decision owner, success metric, unacceptable mistakes, assumptions, constraints, and first experiment | product contract, stakeholder loss, risk, rollout |
| MLE-02 | 定义指标目标、标签、数据源和错误预算 | `repo-scan`, `database-reviewer`, `database-migrations`, `postgres-patterns`, `clickhouse-io` | Data and metric contract with entity grain, label timing, label confidence, feature timing, point-in-time joins, split policy, and dataset snapshot | data contract, metric design, leakage, reproducibility |
| MLE-03 | 在添加复杂性之前构建基线模型和评分路径 | `tdd-workflow`, `python-testing`, `python-patterns`, `code-reviewer` | Baseline scorer with confusion matrix, calibration notes, latency/cost estimate, known weaknesses, and tests for score shape and determinism | baseline, scoring, testing, serving parity |
| MLE-04 | 从关于什么区分结果的假设生成特征 | `python-patterns`, `pytorch-patterns`, `docker-patterns`, `deployment-patterns` | Feature plan and transform module covering signal source, missing values, outliers, correlations, leakage checks, and train/serve equivalence | feature pipeline, leakage, training, artifacts |
| MLE-05 | 在权衡下调整阈值、配置和模型复杂性 | `eval-harness`, `ai-regression-testing`, `quality-gate`, `test-coverage` | Threshold/config report comparing precision, recall, F1, AUC, calibration, group slices, latency, cost, complexity, and acceptable error classes | evaluation, threshold, promotion, regression |
| MLE-06 | 运行错误分析并将错误转化为下一个实验 | `eval-harness`, `ai-regression-testing`, `mle-reviewer`, `silent-failure-hunter` | Error cluster report for false positives, false negatives, ambiguous labels, stale features, missing signals, and bug traces with lessons captured | error analysis, bug trace, iteration, regression |
| MLE-07 | 为批量或在线推理打包模型工件 | `api-design`, `backend-patterns`, `security-review`, `security-scan` | Versioned artifact bundle with preprocessing, config, dependency constraints, schema validation, safe loading, and PII-safe logs | artifact, security, inference contract |
| MLE-08 | 通过反馈捕获发布在线服务或批量评分 | `api-design`, `backend-patterns`, `e2e-testing`, `browser-qa`, `accessibility` | Prediction endpoint or batch job with response envelope, timeout, batching, fallback, model version, confidence, feedback logging, and product-flow tests | serving, batch inference, fallback, user workflow |
| MLE-09 | 使用影子流量、金丝雀、A/B 测试或回滚推出模型 | `canary-watch`, `dashboard-builder`, `verification-loop`, `performance-optimizer` | Rollout plan naming traffic split, dashboards, p95 latency, cost, quality guardrails, rollback artifact, and rollback trigger | deployment, canary, rollback |
| MLE-10 | 启动后操作、调试和刷新生产模型 | `silent-failure-hunter`, `dashboard-builder`, `mle-reviewer`, `doc-updater`, `github-ops` | Observation ledger and refresh plan with drift checks, delayed-label health, alert owners, runbook updates, retrain criteria, and PR evidence | monitoring, incident response, retraining |

## Iteration Compact

在接触模型代码之前，将工作压缩为一个可审查的工件。这应该短到适合 PR 描述，精确到另一个工程师可以挑战权衡。

```text
Goal:
Who cares:
Decision owner:
User or system action changed by the model:
Success metric:
Guardrail metrics:
Mistake budget:
Unacceptable mistakes:
Acceptable mistakes:
Assumptions:
Constraints:
Labels and data snapshot:
Baseline:
Candidate signals:
Threshold or config plan:
Eval slices:
Known risks:
Next experiment:
Rollback or fallback:
```

这个紧凑是 MLE 等效的强大 SWE 设计笔记。它防止团队优化没人信任的指标、添加不解决实际错误模式的特征、或在没有回滚的情况下发布复杂性。

## Decision Brain

当任务模糊、高影响或重指标时使用此循环：

1. 从决策开始，而不是模型。命名改变下游行为的动作。
2. 命名谁关心以及为什么。不同的利益相关者为假阳性、假阴性、延迟、计算支出、不透明性或错失机会支付不同的成本。
3. 将歧义转化为假设。询问什么信号可以区分结果、什么证据可以反驳它、以及什么简单基线应该难以击败。
4. 在发明定制系统之前研究现有技术或附近的已知问题。
5. 用 `(概率, 置信度) x (成本, 严重性, 重要性, 影响)` 评分选择。
6. 考虑对抗行为、激励、选择性披露、分布偏移和反馈循环。
7. 优先选择减少最重要错误的最简单更改。简单不是懒惰；它是一种在保持迭代速度的同时最大限度减少错误的方法。
8. 捕获决策、证据、反驳和下一个可逆步骤。

## 指标和错误经济学

从失败成本中选择指标，而不是习惯：

- 早期使用混淆矩阵，以便团队可以讨论具体的假阳性和假阴性，而不是抽象的准确性。
- 当不正确阳性决策的成本占主导地位时优先选择精确率。
- 当错过阳性的成本占主导地位时优先选择召回率。
- 仅在精确率/召回率权衡真正平衡且可解释时使用 F1。
- 当排序质量比单个阈值更重要时使用 AUC 或排序指标。
- 将延迟、吞吐量、内存和成本作为一等指标跟踪，因为它们决定了可行的模型复杂性。
- 在庆祝离线增益之前与基线和当前生产模型进行比较。
- 将真实世界反馈信号视为带有偏差、延迟和覆盖差距的延迟标签；不要在没有分析的情况下将它们视为基本事实。

每个指标选择都应说明它使哪个错误更便宜、使哪个错误更可能、以及谁承担该成本。

## 数据和特征假设

特征应来自分离理论：

- 文本、分类字段、数字历史、图关系、近期性、频率和聚合是候选信号族，而非自动特征。
- 对于每个特征族，说明为什么它应该区分结果以及它如何可能泄漏未来信息。
- 对于嘈杂的标签，考虑裁决、标签置信度、软目标或置信度加权。
- 对于类别不平衡，比较加权损失、重采样、阈值移动和校准决策规则。
- 对于缺失值，决定缺失是信息性的、可估算的还是放弃的理由。
- 对于异常值，决定是裁剪、分桶、调查还是将它们保留为稀有但重要的信号。
- 对于相关特征，检查它们是否冗余、不稳定或不可用未来状态的代理。

在错误分析显示基线因额外信号或容量可能合理修复的原因而失败之前，不要添加模型复杂性。

## 错误分析循环

在每个基线、训练运行、阈值更改或配置更改之后：

1. 将错误分为假阳性、假阴性、弃权、低置信度案例和系统失败。
2. 按共享特征聚类错误：语言、实体类型、来源、时间、地理、设备、稀疏性、近期性、特征新鲜度、标签来源或模型版本。
3. 将模型错误与数据 bug、标签歧义、产品歧义、仪器差距和服务不匹配分开。
4. 将每个主要集群追溯到四个动作之一：更好的标签、更好的特征、更好的阈值/配置或更好的产品回退。
5. 将每个重要错误保留为回归测试、评估切片、仪表板面板或运行手册条目。
6. 将下一次迭代写为可证伪的实验，而不是模糊的"改进模型"任务。

最强大的 MLE 循环不是 train -> metric -> ship。它是 mistake -> cluster -> hypothesis -> experiment -> evidence -> simpler system。

## Observation Ledger

在代码、PR、实验报告或运行手册旁边保留紧凑的决策和证据跟踪：

```text
Iteration:
Change:
Why this mattered:
Metric movement:
Slice movement:
False positives:
False negatives:
Unexpected errors:
Decision:
Tradeoff accepted:
Lesson captured:
Regression added:
Debt created:
Next iteration:
```

使用分类帐使模型工作累积。目标是每次迭代使下一个决策更容易，而不仅仅是生成另一个工件。

## 核心工作流

### 1. 定义预测契约

在编写模型代码之前捕获产品级契约：

- 预测目标和决策所有者
- 输入实体、输出模式、置信度/校准字段和允许的延迟
- 批量、在线、流式或混合服务模式
- 当模型、特征存储或依赖不可用时的回退行为
- 高影响决策的人工审查或覆盖路径
- 输入、预测和标签的隐私、保留和审计要求

不要接受"改进模型"作为要求。将模型与可观察的产品行为和可衡量的接受门联系起来。

### 2. 锁定数据契约

每个 ML 任务都需要明确的数据契约：

- 实体粒度和主键
- 标签定义、标签时间戳和标签可用性延迟
- 特征时间戳、新鲜度 SLA 和时间点连接规则
- 训练、验证、测试和回测拆分策略
- 所需列、允许的 null 值、范围、类别和单位
- 不得进入训练工件或日志的 PII 或敏感字段
- 用于可重复性的数据集版本或快照 ID

首先防范泄漏。如果特征在预测时不可用，或使用未来信息连接，则删除它或将其移动到仅分析路径。

### 3. 构建可重复的流水线

训练代码应该可以由另一个工程师在没有隐藏 notebook 状态的情况下运行：

- 对所有超参数和路径使用类型化配置文件或数据类
- 固定包和模型依赖
- 设置随机种子并记录任何非确定性 GPU 行为
- 记录数据集版本、代码 SHA、配置哈希、指标和工件 URI
- 将预处理逻辑与模型工件一起保存，而不是单独保存在 notebook 中
- 保持训练、评估和推理转换共享或从一个源生成
- 使每个步骤幂等，以便重试不会损坏工件或指标

优先使用不可变值和纯转换函数。避免在特征生成期间改变共享数据帧或全局配置。

```python
import hashlib
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class TrainingConfig:
    dataset_uri: str
    model_dir: Path
    seed: int
    learning_rate: float
    batch_size: int


def artifact_name(config: TrainingConfig, code_sha: str) -> str:
    config_key = f"{config.dataset_uri}:{config.seed}:{config.learning_rate}:{config.batch_size}"
    config_hash = hashlib.sha256(config_key.encode("utf-8")).hexdigest()[:12]
    return f"{code_sha[:12]}-{config_hash}"
```

### 4. 提升前评估

提升标准应在训练完成之前声明：

- 基线模型和当前生产模型比较
- 与产品行为一致的主要指标
- 延迟、校准、公平切片、成本和错误集中的护栏指标
- 重要群体、地理、设备、语言或数据源的切片指标
- 当指标嘈杂时的置信区间或重复运行方差
- 高影响模型的人工审查失败示例
- 明确的"不要发布"阈值

```python
PROMOTION_GATES = {
    "auc": ("min", 0.82),
    "calibration_error": ("max", 0.04),
    "p95_latency_ms": ("max", 80),
}


def assert_promotion_ready(metrics: dict[str, float]) -> None:
    missing = sorted(name for name in PROMOTION_GATES if name not in metrics)
    if missing:
        raise ValueError(f"Model promotion metrics missing required gates: {missing}")

    failures = {
        name: value
        for name, (direction, threshold) in PROMOTION_GATES.items()
        for value in [metrics[name]]
        if (direction == "min" and value < threshold)
        or (direction == "max" and value > threshold)
    }
    if failures:
        raise ValueError(f"Model failed promotion gates: {failures}")
```

将离线指标用作门，而非保证。当模型改变产品行为时，在完全推出之前计划影子评估、金丝雀推出或 A/B 测试。

### 5. 打包用于服务

仅当服务契约可测试时，ML 工件才适合生产：

- 模型工件包括版本、训练数据引用、配置和预处理
- 输入模式拒绝无效、过时或超出范围的特征
- 输出模式在有用时包括模型版本和置信度或解释字段
- 服务路径具有超时、批处理、资源限制和回退行为
- CPU/GPU 要求明确且经过测试
- 预测日志避免 PII 并包含足够的标识符用于调试和标签连接
- 集成测试覆盖缺失特征、过时特征、错误类型、空批次和回退路径

永远不要让仅训练的特征代码在没有证明等效性的测试的情况下与服务特征代码分歧。

### 6. 操作模型

模型监控需要系统和质量信号：

- 可用性、错误率、超时率、队列深度和 p50/p95/p99 延迟
- 特征 null 率、范围漂移、分类漂移和新鲜度漂移
- 预测分布漂移和置信度分布漂移
- 标签到达健康和延迟质量指标
- 业务 KPI 护栏和回滚触发器
- 每个版本的仪表板用于金丝雀和回滚

每个部署都应有一个回滚计划，命名先前的工件、配置、数据依赖和流量切换机制。

## 审查清单

- [ ] 预测契约明确且可测试
- [ ] 数据契约定义实体粒度、标签时间、特征时间和快照/版本
- [ ] 针对预测时可用的泄漏风险进行了检查
- [ ] 训练可从代码、配置、数据版本和种子重现
- [ ] 指标与基线和当前生产模型进行比较
- [ ] 高风险群体包含切片指标和护栏
- [ ] 提升门已自动化且失败时关闭
- [ ] 训练和服务转换共享或等效测试
- [ ] 模型工件携带版本、配置、数据集引用和预处理
- [ ] 服务路径验证输入并具有超时、回退和回滚行为
- [ ] 监控系统健康、特征漂移、预测漂移和延迟标签
- [ ] 敏感数据从工件、日志、提示和示例中排除

## 反模式

- 需要 notebook 状态来重现模型
- 随机拆分将未来数据泄漏到验证或测试集
- 特征连接忽略事件时间和标签可用性
- 离线指标改善而重要切片退化
- 在测试集上反复调整阈值
- 训练预处理手动复制到服务代码
- 预测日志中缺少模型版本
- 监控仅检查服务运行时间，而非数据或预测质量
- 回滚需要重新训练而不是切换到已知良好的工件

## 输出期望

使用此技能时，返回具体工件：数据契约、提升门、流水线步骤、测试计划、部署计划或审查发现。指出阻塞生产就绪性的未知数，而不是用假设填充它们。

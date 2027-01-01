// Agent Atlas · 每日简报 2027-01-01
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2027-01-01'] = {
  date: '2027-01-01',
  generatedAt: '2027-01-01T08:12:00+08:00',
  focus: '给随机的 LLM Agent 补上确定性工程护栏：用多方会话类型把多 Agent 协作拉升至 98.9% 完成率、批量工具半成超时后的零重复事务恢复、用独立执行真值揭穿假阳性评测与记忆污染、更省钱的编码树搜索，以及亚秒启动的 WebAssembly Linux 沙箱。',
  headline: '形式化协议、事务级工具恢复与亚秒 WASM 沙箱',
  items: [
    {
      id: '2027-01-01-01',
      type: 'research',
      pick: true,
      title: 'ProtoGuard: Safe and Token-Efficient LLM Agent Interaction Through Formal Protocols',
      source: 'arXiv (ICLR 2027)',
      url: 'https://arxiv.org/abs/2612.48936',
      published: '2026-12-30',
      summary: '指出常见的多 Agent 工作流图即便做了结构与 I/O 类型检查，仍无法防止死锁、决策漏传、抢跑与运行期偏航。论文提出 ProtoGuard（ICLR 2027 录用），基于多方会话类型（MPST）先由 LLM 起草全局交互协议、经形式化校验与精修后导出各角色契约，并在运行期通过确定性监控、投递前门控和协议感知调度强制执行；跨基准与模型宏平均目标完成率（GCR）从仅靠角色指令（skills-only）的 4.1% 跃升至 98.9%（三套外部工作流基线最高仅 22.6%），协议违规降至 0，平均耗时从 249.6s 降至 47.6s，单次试验运行期 token 成本直降 91.5%。',
      why: '非常适合指导你的多子代理编码与数据任务编排：别指望靠 prompt 约定「A 审完再让 B 写」，把交接状态机抽成确定性的协议门控层，既能把多 Agent 扯皮消耗的 token 砍掉九成，又能从构造上杜绝抢跑和漏步。',
      nodes: ['l4-multi', 'l2-workflow', 'l5-security'],
      fresh: 'pattern',
      level: 3,
      minutes: 18
    },
    {
      id: '2027-01-01-02',
      type: 'research',
      pick: true,
      title: 'What Must an Agent Know Before Switching Tools? Certified Recovery after Partial Batch Execution',
      source: 'arXiv (Microsoft)',
      url: 'https://arxiv.org/abs/2612.47799',
      published: '2026-12-30',
      summary: '微软研究聚焦 Agent 批量工具调用半途超时、原端点不可用而必须切到去重范围与粒度都不同的备选工具时的「至多一次/恰好一次」副作用保障。论文将备选动作划分为无条件追加集（U）与跨历史幂等守卫集（G），证明固定写计划合法性仅取决于信念集的交并投影 (L(B), H(B))，从而无需还原精确故障历史就能把 2^(2^|E|) 信念格压缩到至多 3^|E| 对；配套开源综合器 ATOS-K0、零共享代码校验器与 SQLite WAL 运行时（agent-transaction-os），在 git update-ref 等基准及 291 次实时 LLM 调用（gpt-5.3-codex、grok-4.7）中对 100% 可解实例实现 0% 重复副作用，胜过早停基线 +8.3%（n=8 时快 11.4 倍），(U, G) 归一化带来 +14.6% 的开环增益。',
      why: '直击数据 pipeline 写入和 Claude Code 自动化运维最棘手的故障场景：当批量入库、改配置或 git 推送在半路超时时，盲目重试会造脏数据；按「无条件追加 vs 幂等守卫」给工具建契约，并在切工具前先核对最小确定边界，才能把 Agent 的写操作做到事务级可靠。',
      nodes: ['l2-tools', 'l2-workflow', 'l5-security'],
      fresh: 'principle',
      level: 3,
      minutes: 20
    },
    {
      id: '2027-01-01-03',
      type: 'research',
      pick: false,
      title: 'Claims Are Not Evidence: How the Grade of Evidence Shapes Repair, Learning and Monitoring in LLM Agent Systems',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.47646',
      published: '2026-12-30',
      summary: '汇总 6 项 Oracle 到 PostgreSQL 迁移 Agent 实证研究，揭示「目标库跑通 ≠ 业务结果等价」的隐蔽陷阱：三个 LLM-as-Judge 与真实执行结果仅在 28–35/45 个案例上一致；引入 Postgres 执行反馈可将成功率从首轮 71/87 提至 84/87，而额外叠加自诊断情景记忆只微增到 85/87 却多花约 23% token；仅靠 Postgres 测试沉淀的 28 条经验规则中有 7 条存在偏差，经 Oracle 对照核验后 6 条被删除、1 条被改写；某次 prompt 调优让开发集通过数中位数从 17/80 暴涨到 46/80，但在 36 个留出单元上仅从 10 挪到 11。',
      why: '对做数据迁移/ETL 与 Claude Code 记忆沉淀的开发者极具警示价值：不要把「SQL 不报错」或「LLM 裁判说通过」当真值写进 CLAUDE.md / 记忆库，否则错误规则会持续污染后续任务，且 prompt 调优必须用独立留出集与源端差分对比做硬验收。',
      nodes: ['l2-evals', 'l3-memory', 'l5-observe'],
      fresh: 'principle',
      level: 2,
      minutes: 15
    },
    {
      id: '2027-01-01-04',
      type: 'research',
      pick: false,
      title: 'SWE-Xplorer: Scaling Coding Agents through Iterative Tree Search',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.44936',
      published: '2026-12-28',
      summary: '针对编码 Agent 推理期扩容（test-time scaling）里「单纯加步数或乱开分支并不总能提分」的问题，提出并开源迭代树搜索框架 SWE-Xplorer：每轮探索多条候选修复路径、合并抵达同一代码状态的路径信息并按路径分筛选下一轮扩展对象，最后用锦标赛选出最佳补丁。在 SWE-bench Verified（gpt-5-mini）上，迭代从 3 轮增至 5 轮时解决率从 54.6% 提升到 61.4%（同期 SWE-Search 几乎停滞在 54.2%→54.8%），API 成本比 SWE-Search 低 64.9%、平均耗时低 32.2%，且以更低成本在解决率上超过 Claude Code 与 OpenHands，并在 SWE-bench Verified 与 Multilingual 的三个模型上稳定领先单轨迹基线 mini-SWE-agent。',
      why: '当你在做复杂 bug 修复或跨仓库自动化重构时，与其让单条 Claude Code 会话死磕几十轮把上下文聊脏，不如借鉴「多轮短探索 + 同状态合并去重 + 终局交叉评选」的模式，把算力真正花在高质量候选解上。',
      nodes: ['l4-coding', 'l0-reasoning', 'l5-cost'],
      fresh: 'pattern',
      level: 2,
      minutes: 15
    },
    {
      id: '2027-01-01-05',
      type: 'news',
      pick: false,
      title: 'unkernel: A real Linux kernel compiled to WebAssembly',
      source: 'Simon Willison\'s Weblog',
      url: 'https://simonwillison.net/2026/Dec/31/unkernel/',
      published: '2026-12-31',
      summary: 'Simon Willison 介绍开源项目 unkernel（由 Nitro/UnJS 作者 Pooya Parsa 发起，GitHub 已获 8.1k Star）：它将真实的 Linux 7.x 内核直接编译为 WebAssembly，通过原生 WASM 处理系统调用而非像 v86 那样模拟整套硬件，不到 1 秒即可启动至 Shell。社区已基于 Wasmtime 推出支持 Rust 与 Python 的 unkernel-rs（一行 uv 命令即可拉起 Linux 微虚机执行命令），以及将其嵌入 Cloudflare Durable Objects 实现超低成本完整 Linux 实例的 computerplease。',
      why: '为 Agent 代码执行沙箱提供了脱离重型 Docker 的新选项：在数据脚本试跑、Claude Code 自动化验证或 CI 隔离环境中，用 Wasmtime 亚秒级拉起真 Linux 微虚机，能以极低内存与冷启动开销把不受信任代码的破坏半径关进沙箱。',
      nodes: ['l5-security', 'l2-tools', 'l4-coding'],
      fresh: 'tool',
      level: 1,
      minutes: 6
    }
  ]
};

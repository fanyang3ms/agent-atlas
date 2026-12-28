// Agent Atlas · 每日简报 2026-12-28
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2026-12-28'] = {
  date: '2026-12-28',
  generatedAt: '2026-12-28T08:15:00+08:00',
  focus: '从沙箱蜜罐拦截、执行驱动的 MCP 工具发现、Harness 自演化到 Opus 5.6 实战与团队级 Coding Agent 架构，全面夯实 Agent 生产落地的安全与工程闭环。',
  headline: 'Agent 工程落地：蜜罐防御、MCP 发现与团队化',
  items: [
    {
      id: '2026-12-28-01',
      type: 'research',
      pick: true,
      title: 'Containing AI agents with honeytokens',
      source: 'Anthropic Research',
      url: 'https://www.anthropic.com/research/honeytokens',
      published: '2026-12-03',
      summary: '提出将蜜罐凭证（honeytokens）与推理拦截钩子（inference hooks）结合作为拒绝串，在 agent 读取越权目录、Kubernetes Secret 或禁访主机名时即刻阻断后续推理，而非仅事后告警；并开源了单核可处理数百 MB/s 的 Rust 参考实现，支持子 agent 报错回传以连带叫停父 agent。在 Siren 基准（26 个沙箱环境、200+ DevOps 任务、1,753 次测试会话）回放中，1,294 次逃逸里有 1,209 次（93%）被拦下（其中 1,112 次在模型看到真实密钥之前），未逃逸会话误报率为 0。',
      why: '对跑数据 pipeline 与 Claude Code 自动化的开发者极具实操价值：在沙箱外邻近目录、K8s Secret 空键或禁访配置中埋入自定义随机蜜罐串并接入请求拦截层，就能用极低误报成本补齐「配置疏漏导致沙箱越界」的最后一道保险。',
      nodes: ['l5-security', 'l2-tools', 'l4-coding'],
      fresh: 'pattern',
      level: 2,
      minutes: 15
    },
    {
      id: '2026-12-28-02',
      type: 'research',
      pick: false,
      title: 'Active Tool Discovery and Retrieval for LLM Agents: From Relevance to Execution',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.22756',
      published: '2026-12-14',
      summary: '针对大规模 MCP Server 与 Agent Skills 目录中「所需工具与任务描述语义相距甚远」的问题，论文将主动工具发现拆分为目标选择与查询表达，揭示「前置依赖暴露-选择鸿沟」：即便把未满足的前置依赖展示给模型，自由决策时命中前沿工具的比例至多仅 20%，显式指令可升至 77%。作者提出执行驱动的能力获取（EGCA）与 ToolDerive，在强类型执行卡壳时从目标反推缺失输入并检索供应工具（无需预编译依赖图），使 PlanBench-XL 完成率从 8.3% 提至 56.7%；全系统 20 次检索上限下解出 70.7%（BRIA 17.3%、MCP-Zero 13.3%），在 MCP-Atlas 上平均声明覆盖率达 79.7%（对比 40.1% 与 54.7%）。',
      why: '当你给 Claude Code 或内部数据平台接上几十上百个 MCP 工具与 Skills 后，靠纯向量语义检索往往漏掉关键前置工具；这篇给出了「按输入输出类型依赖反推缺失工具」的清晰思路，值得用来改进工具目录设计与按需加载层。',
      nodes: ['l2-tools', 'l2-loop', 'l2-context'],
      fresh: 'principle',
      level: 3,
      minutes: 25
    },
    {
      id: '2026-12-28-03',
      type: 'research',
      pick: false,
      title: 'RSI-Galaxy: Evolve, Scale and Internalize Harness for General Agents',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.41368',
      published: '2026-12-24',
      summary: '提出递归自改进框架 RSI-Galaxy，将通用 agent harness 优化打通为三阶段：在固定主循环中按任务选择性演化 Prompt、Plan、Tool、Memory、Compact 五个模块；汇聚 1,000+ 开源 MCP 服务构建 10,000+ 可验证任务池；再通过 SFT 将高效通过轨迹内化进通用模型。在 DeepSeek-V4.1-Flash-1017 上，即插即用演化将 AutomationBench、MCPMark Verified、SkillsBench 分别提升 +6.33、+5.51、+4.79 个百分点（Codex 平均 +4.48 pp）；规模采集阶段覆盖率从 52.4% 升至 79.5%（静态 pass@4 仅 47.8%），中位轮次从 40 减至 24（降 1.67 倍）；内化到 Qwen3.6-27B 后在原生 harness 下三榜均超静态 Pass@4（均分 64.93 vs 56.55）。',
      why: '可以和昨日的 RSIBench 对照阅读：一方面它把 harness 明确拆解为 Prompt/Plan/Tool/Memory/Compact 五个可独立调优的工程杠杆，另一方面证明靠 MCP 可验证任务把成功轨迹反哺进模型或工作流，比反复盲目重试更能压缩轮次和上下文长度。',
      nodes: ['l2-context', 'l3-memory', 'l2-workflow'],
      fresh: 'principle',
      level: 3,
      minutes: 20
    },
    {
      id: '2026-12-28-04',
      type: 'news',
      pick: true,
      title: 'Getting the most out of Opus 5.6',
      source: 'Claude Developer Blog',
      url: 'https://claude.dev/blog/getting-the-most-out-of-opus-5-6/',
      published: '2026-12-21',
      summary: 'Anthropic 开发者博客系统梳理 Claude Opus 5.6 的实战用法与对比数据：给出目标与可量化校验标准而非写死步骤时，Opus 5.6 在 Python-Markdown 性能优化中 5/5 次定位瓶颈将耗时从 4 秒压至 0.03 秒（Opus 5.5 仅 2/5 次），在国际象棋引擎对弈中 98/100 胜出、电路板中途改需求后 4/5 次通过全部 70 项检查（Opus 5.5 为 0/5）。文章同时给出 CLAUDE.md 防过度自检写法、用独立新 subagent 做盲审、以 /doctor prompt-audit 清理过时规则、多 agent 防盲从提示，以及自建 harness 必配的 API 细节（max_tokens 设为 128,000、压缩预留 16,000–64,000 token、回传 thinking 不可改动历史消息否则报 400、解析结构化输出前校验 stop_reason）。',
      why: '高度贴合日常 Claude Code 与自建 harness 开发：马上就能落地的三件事包括——给长任务配好基准测试/校验脚本、在 CLAUDE.md 中按任务风险限定测试次数并清理旧提示词，以及排查自研脚本里 thinking 回传与 compaction 预算坑。',
      nodes: ['l4-coding', 'l2-context', 'l2-evals'],
      fresh: 'pattern',
      level: 2,
      minutes: 15
    },
    {
      id: '2026-12-28-05',
      type: 'news',
      pick: false,
      title: 'How to build a company coding agent',
      source: 'LangChain Blog',
      url: 'https://www.langchain.com/blog/how-to-build-a-company-coding-agent',
      published: '2026-12-22',
      summary: '分 12 步拆解如何把个人编码助手改造成全团队共享的企业级 coding agent：通过声明式目录组织常驻指令、按需加载的 skills、单会话隔离沙箱（密钥只存工作区经 auth proxy 注入白名单出站请求）、确定性 middleware（执行前自动 clone、拦截 GitHub token 泄露与限制模型/工具调用次数）、区分 agent-scoped 与 user-scoped 身份的 GitHub MCP 连接、对创建 PR 等敏感工具配置 interrupt_on 人工审批、接入 Slack 与 cron 定时任务（LangChain 内部 50% 运行由定时调度触发），并把仓库共享记忆与个人偏好记忆分层存储且全量接入 trace。',
      why: '如果你正在把本地 Claude Code 技能升级为团队共用的定时巡检/自动提 PR 服务，这篇给出的「凭证不出沙箱代理 + 按用户/服务双身份 + 共享/个人双层记忆 + 确定性中间件限额」四件套可以直接拿来做架构蓝图。',
      nodes: ['l4-coding', 'l4-longrun', 'l5-security'],
      fresh: 'pattern',
      level: 2,
      minutes: 12
    }
  ]
};

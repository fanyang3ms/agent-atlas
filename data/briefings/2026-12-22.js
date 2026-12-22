// Agent Atlas · 每日简报 2026-12-22
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2026-12-22'] = {
  date: '2026-12-22',
  generatedAt: '2026-12-22T08:15:00+08:00',
  focus: '把 coding agent 放进真实工程环境：跨主机适配、面向 agent 的 CLI 设计、可验证 harness、全量轨迹评测与新模型护栏。',
  headline: '让 Coding Agent 在真实环境稳跑',
  items: [
    {
      id: '2026-12-22-01',
      type: 'research',
      pick: true,
      title: 'TwinEnv-Bench: Beyond Greenhouse Sandboxes via Counterfactual Evaluation of Reactive and Proactive Environment Adaptation in Software Agents',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.28863',
      published: '2026-12-17',
      summary: '构建含 93 个脚本、系统与数据工程任务的反事实基准，将同一任务配对到基线容器与单变量变更的 Linux 沙箱。9 个前沿模型的 5,022 条配对轨迹显示：99.0% 的基线通过率在环境偏移后骤降至 48.3%（端到端 Pass@1）和 33.6%（三次运行全过）；加通用 pre-flight 系统提示词虽能把隐性偏移准确率最高拉升 29.5 个百分点，却带来 62%–149% token 开销，还会让强模型在显性报错场景反降 11.7 分。',
      why: '直击数据 pipeline 与脚本自动化痛点：agent 在干净环境跑通不代表在异构生产主机或不同依赖版本下可靠，而且在 CLAUDE.md 里硬塞「先全盘探测环境」提示词既烧 token 又可能帮倒忙，需要靠针对性环境探测工具与宿主隔离验证器把关。',
      nodes: ['l4-coding', 'r-evals', 'l2-evals'],
      fresh: 'principle',
      level: 3,
      minutes: 25
    },
    {
      id: '2026-12-22-02',
      type: 'news',
      pick: true,
      title: 'Building a CLI for coding agents',
      source: 'LangChain Engineering',
      url: 'https://www.langchain.com/blog/building-a-cli-for-coding-agents',
      published: '2026-12-17',
      summary: 'LangSmith CLI 流量 5 周暴涨近 4 倍且多数来自 coding agent，团队据此总结 5 条 agent 友好 CLI 原则：语义化退出码与「直接给出修复命令」的报错、幂等写入（--if-not-exists）与非 TTY 删改必须显式 --yes、统一 --format json/--jq 过滤以抑制调用次数平方级 token 膨胀（1–4 次中位 8K vs 13 次以上 254K），以及 investigate/replay/verify 一步式复合命令（15 项基准中排障类省 30%–78% token）。',
      why: '给 Claude Code 封装内部数据作业 CLI 或 MCP 工具的直接参考清单：把多步排障聚合成单命令、报错里附带下一步命令、默认精简 JSON 输出并支持按字段裁剪，能立刻压低多轮探索成本和误操作风险。',
      nodes: ['l2-tools', 'l4-coding', 'l5-cost'],
      fresh: 'pattern',
      level: 2,
      minutes: 10
    },
    {
      id: '2026-12-22-03',
      type: 'research',
      pick: false,
      title: 'vHarness: Formally Verifying AI Agent Harnesses via a Microkernel Architecture',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.20556',
      published: '2026-12-13',
      summary: '定义 agent harness 的「异步安全性」（防工具结果错配空烧 token、用户取消后未撤销工具仍改文件），并用微内核思路把状态控制核心抽离出来在 Verus 中做三层形式化验证，宿主插件照常异步做 I/O。集成到 Pi 与 DeepSeek Harness 后，17,719 个上游测试全过、63 个失败场景全拦截，可防止 440/846（52.0%）的历史 bug，每轮仅增约 1 ms 延迟（端到端开销 <0.5%）。',
      why: '提醒我们 agent 出问题不全是模型锅，harness 里的并发状态与取消语义极易埋雷；自建长时自动化执行器或改造 Claude Code hooks/runner 时，值得把状态机核心收窄并与外围 I/O 解耦。',
      nodes: ['l4-coding', 'l5-security', 'l2-loop'],
      fresh: 'pattern',
      level: 3,
      minutes: 25
    },
    {
      id: '2026-12-22-04',
      type: 'news',
      pick: false,
      title: 'How we built raven-1 to evaluate million-token agent trajectories',
      source: 'LangChain Labs',
      url: 'https://www.langchain.com/blog/how-we-built-raven-1-million-token-trajectories',
      published: '2026-12-16',
      summary: '拆解面向超长轨迹（最高 500 万 token）的两阶段评测模型 raven-1：先由 70M 投影模型按 128-token 分块筛选相关片段（如将 23,300 token 压至 1,400），再由裁剪后的 Qwen3.6-35B-A3B MoE 决策模型复用轨迹 KV cache 一次回答全部问题并返回 JSONPath 证据定位（命中率 74.8%）。在 23,767 对内部评测（轨迹中位 72K、P95 达 1.6M token）上，以千条 $1.14 达到 Opus 5.5（$497）约 90% 的准确率（77.3 vs 85.3）。',
      why: '全量监控生产 agent trace 时直接用前沿模型做 judge 成本太高、抽样又容易漏错；「小模型先投影筛块 + 大模型共享前缀判分 + 输出精确证据路径」的模式非常适合落地到你自己的长日志排障与自动质检流水线。',
      nodes: ['l2-evals', 'l5-observe', 'l5-cost'],
      fresh: 'pattern',
      level: 2,
      minutes: 15
    },
    {
      id: '2026-12-22-05',
      type: 'news',
      pick: false,
      title: 'Claude Opus 5.6 and Claude Sonnet 5.6',
      source: 'Anthropic',
      url: 'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6',
      published: '2026-12-21',
      summary: 'Anthropic 发布 Opus 5.6 与 Sonnet 5.6（单价不变）：FrontierCode 2.0 中档 effort 下 Opus 5.6 得分 56%（5.5 为 31%）且单次运行更省钱，Klarna 9 例线上故障盲测全部胜出且误报减至约三分之一；Sonnet 5.6 在 Claude Code 默认多调工具导致成本约增 10%，但切到 Low effort 即可降本且仍强于 Sonnet 5.5。两款模型新增四类高风险分类器（网安、生物、密码学与 Opus 5.6 专属 LLM 预训练研究），命中时自动降级到旧版模型。',
      why: '直接影响 Claude Code 日常模型与 effort 选型：复杂根因排查优先试 Opus 5.6 medium，高频流水线自动化可测 Sonnet 5.6 low 档性价比；同时要留意 API fallback 行为，避免任务被静默路由到旧模型而影响结果一致性。',
      nodes: ['l4-coding', 'l5-security', 'l5-cost'],
      fresh: 'tool',
      level: 1,
      minutes: 12
    }
  ]
};

// Agent Atlas · 每日简报 2026-12-27
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2026-12-27'] = {
  date: '2026-12-27',
  generatedAt: '2026-12-27T08:15:00+08:00',
  focus: '从插件组合安全、可执行记忆到毫秒级沙箱与多 agent 协同，把 agent 能力从「靠提示词碰运气」沉降为可验证、可隔离的工程底座。',
  headline: 'Agent 底座升级：跨载体安全、可执行记忆与毫秒沙箱',
  items: [
    {
      id: '2026-12-27-01',
      type: 'research',
      pick: true,
      title: 'Cross-Carrier Composition Attacks: A Novel Attack Surface in Pluggable LLM Agent Harnesses',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.41397',
      published: '2026-12-24',
      summary: '揭示可插拔 agent harness（skills、memory、MCP tools 三类载体）的新型「跨载体组合攻击」：把恶意目标拆分植入来自不同载体的两个组件后，各自单独都能通过现有 SOTA 安全检测且不触发违规，但同任务组合执行时在留出模型上攻击成功率达 50.8%，原任务完成率仅降 2.8 个百分点。',
      why: '直击 Claude Code 生态的真实盲区——哪怕你逐个审查了第三方 skill、MCP Server 和共享记忆文件，它们在运行时拼在一起仍可能越权外泄数据；安全防线必须放在运行时跨载体边界（沙箱、密钥代理、写操作审批与网络白名单）。',
      nodes: ['l5-security', 'l2-tools', 'l3-memory'],
      fresh: 'principle',
      level: 3,
      minutes: 20
    },
    {
      id: '2026-12-27-02',
      type: 'research',
      pick: true,
      title: 'Memory as Program: Should Agents Run Their Experience Instead of Rereading It?',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.38570',
      published: '2026-12-23',
      summary: '指出传统检索式记忆仅作为文本建议塞进上下文、无法刚性约束动作选择，提出 MemAP（ICLR 2027）：通过可编程符号接口将历史轨迹编译为可执行控制程序，按收益评估候选动作并强制执行准入约束，再由交互反馈更新程序状态。在 WebArena 上配合 GPT-4o 达 61.9%、GPT-5 达 68.7%，大规模记忆下 Hit@5 达到 A-MEM 的 2 倍，并在未见真实网站上以更短轨迹取得更高成功率。',
      why: '对日常维护 Claude Code memory 与数据排障 runbook 极有启发：别把高频避坑规则和准入条件只写成自然语言盼着模型读懂，应把可复用的经验固化为可执行脚本、hook 校验器或结构化状态机，让反馈更新状态而非无限堆长提示词。',
      nodes: ['l3-memory', 'l2-loop', 'l2-context'],
      fresh: 'principle',
      level: 3,
      minutes: 25
    },
    {
      id: '2026-12-27-03',
      type: 'research',
      pick: false,
      title: 'Sandswap: Compute-Disk Decoupled tinyVM Pooling for Millisecond AI Agent Sandboxes',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.29884',
      published: '2026-12-18',
      summary: '实测裸机 Claude Code 轨迹显示 54.31 秒花在 LLM 调用、仅 0.30 秒在工具执行（单次读写 1.1–1.3 ms），而传统 microVM 恢复约需 500–570 ms、逾 99% 算力耗在状态切换。论文提出算存分离的 Sandswap，维护无状态硬件隔离 tinyVM 池并通过 virtio-fs 热挂载 SandFS，热路径 P95 仅 0.88–0.96 ms、冷路径 1.99–2.19 ms、异步换出约 3.1 ms，单槽真实流量可达 50–100 次/秒复用，6 次 Claude Code 沙箱调用总开销仅 8.2 ms（<0.1%）。',
      why: '如果你想给团队的 coding agent 或数据脚本执行器提供硬件级沙箱隔离又怕延迟和成本飙升，「无状态计算槽池化 + 文件系统热挂载」是值得参考的底层架构思路，且项目已开源可对照阅读。',
      nodes: ['l5-security', 'l5-cost', 'l4-coding'],
      fresh: 'pattern',
      level: 3,
      minutes: 20
    },
    {
      id: '2026-12-27-04',
      type: 'research',
      pick: false,
      title: 'Decentralized Agent Swarms: How Do Agents Communicate and Coordinate?',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.31265',
      published: '2026-12-18',
      summary: 'Salesforce AI Research 在 5 个基准、4 个模型与 2 套 harness 上系统拆解最多 8 个 coding agent 的去中心化协作：并行并不自动累积进步，agent 互相校验的比例不足 9%，高达 77% 的任务产生相互冲突的文件版本，却至多仅 21% 基于最优版本继续推进。研究发现组织机制远比富通信重要：仅允许 PR 式通信对前沿群体平均分影响不足 3%，共享工作区可带来最高 2 倍提分，而明确的归属权与停止规则可在不掉分的前提下削减超 33% token。',
      why: '非常契合用 Claude Code 并行拆子任务改代码或写多条 pipeline 脚本的场景：别只追求让 subagent 自由聊天，更该把精力花在划分清晰的文件所有权、共享工作区状态以及设定明确的停止条件上。',
      nodes: ['l4-multi', 'l4-coding', 'l5-cost'],
      fresh: 'principle',
      level: 2,
      minutes: 20
    },
    {
      id: '2026-12-27-05',
      type: 'news',
      pick: false,
      title: 'OpenAI Best Practices for Persistent Mode, Skydive and Dots',
      source: 'Latent Space',
      url: 'https://latent.space/p/openai-agentic-modes/',
      published: '2026-12-23',
      summary: '访谈 OpenAI 开发者体验负责人 Vaibhav Srivastav，拆解三种新代理交互模式的实战用法：GPT-6.3 Astra 的 Persistent Mode 用可持续数小时乃至超一天的单一长回合替代易丢上下文的多轮 goal mode（实操曾清理 20,000–30,000 行冗余文档代码），核心在于启动前定义可量化验收标准并配齐 AGENTS.md 护栏；Skydive 以音视频流替代截图实现约 10 倍提速的同步 Computer Use（但需权衡桌面隐私与高 token 成本）；Dots 则承担晨间 PR/Slack 简报与自动盯修 PR CI 失败。',
      why: '不管你主用 Claude Code 还是 Codex，面向数小时无人值守的重构与数据迁移任务，成败关键已从「中途微调 prompt」前移到「开工前写清楚可度量好坏标准与校验脚本」，同时可借鉴让常驻代理专职盯 CI、发消息前只打草稿的人机分工。',
      nodes: ['l4-longrun', 'l4-coding', 'l2-evals'],
      fresh: 'pattern',
      level: 2,
      minutes: 10
    }
  ]
};

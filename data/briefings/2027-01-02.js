// Agent Atlas · 每日简报 2027-01-02
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2027-01-02'] = {
  date: '2027-01-02',
  generatedAt: '2027-01-02T08:10:00+08:00',
  focus: '多 Agent 系统走向生产化的硬工程命题：跨代理信息流安全隔离、防 mock 骗分的跨层端到端全栈评测、兼顾速度与精确原文回溯的混合记忆、面向前缀缓存与 MoE 亲和的多 Agent 推理编排，以及年末闭源与开源超大规模新架构动态。',
  headline: '防多代理提示感染、全栈黑盒评测与混合记忆加速',
  items: [
    {
      id: '2027-01-02-01',
      type: 'research',
      pick: true,
      title: 'Beyond a Single Agent: Information-Flow Control Against Prompt Infection in Multi-Agent LLM Systems',
      source: 'arXiv (IEEE SaTML 2027)',
      url: 'https://arxiv.org/abs/2612.37946',
      published: '2026-12-22',
      summary: '揭示 FIDES、CaMeL 等单 Agent 信息流控制（IFC）在多 Agent 系统中会失效——不可信数据一旦跨 Agent 传递就会丢失污点标签，使单点提示注入演变为横向扩散的「提示感染（prompt infection）」；若把所有跨 Agent 消息一律视作不可信，FIDES-Conservative 在 Travel/Medical 基准上的正常任务可用性分别暴跌至 45.3% 与 1.9%，且 token 消耗激增 8.0–13.9 倍。论文（IEEE SaTML 2027 录用）提出 MASIF，通过全局不透明变量存储、全局污点追踪与属性访问控制（ABAC）以及信任分级通信（不可信 Agent 须经仅放行安全基础类型的 Schema 边界），在基于 AgentDojo 改造、可跨 4 层 Agent 传播的 Massette 基准与三款开源模型上，将攻击成功率压至 ≤ 0.6%（配合单工具参数规则可降至 0%），token 开销比全隔离低 2.6–4.3 倍。',
      why: '非常适合指导多子代理协作的数据抓取、工单/PR 处理与 Claude Code 自动化安全设计：只要让读外部脏数据的低权子代理与握有写权限/Shell 权限的主代理之间改用「不透明句柄 + 强类型 Schema 边界」交接，就能在不牺牲协作能力的前提下截断跨代理提权链路。',
      nodes: ['l5-security', 'l4-multi', 'l2-tools'],
      fresh: 'pattern',
      level: 3,
      minutes: 18
    },
    {
      id: '2027-01-02-02',
      type: 'research',
      pick: true,
      title: 'webProgramBench: Can Coding Agents Reconstruct Live Applications from Scratch via Black-Box Interaction?',
      source: 'arXiv (ICLR 2027)',
      url: 'https://arxiv.org/abs/2612.44359',
      published: '2026-12-28',
      summary: '南京大学等提出 ICLR 2027 录用的首个基于真实执行的黑盒全栈应用重建基准 webProgramBench：涵盖 6 个领域共 40 个真实生产级应用（参考实现总计 18,510,582 行代码），仅向 Coding Agent 暴露在线运行实例及接口与数据库契约、不提供源码，要求其从零独立设计架构并构建可部署系统；自动化流水线生成 14,302 个已验证可执行测试与 526,229 条断言，采用跨界面层、服务层、持久化层的联合校验协议彻底封堵纯前端 mock 骗分。实测五款前沿模型无一能在任何单个应用上达到近完整重建所需的 95% 测试通过率。',
      why: '不仅校准了对当前 Coding Agent「从零复刻完整生产系统」能力的真实预期，更给你的数据服务与 Claude Code 自动化评测提供了硬核蓝图：验收绝不能只看前端截图或 LLM-as-Judge，而要把接口契约和数据库持久化结果串联进同一套可执行端到端断言。',
      nodes: ['l4-coding', 'l2-evals', 'r-evals'],
      fresh: 'principle',
      level: 2,
      minutes: 16
    },
    {
      id: '2027-01-02-03',
      type: 'research',
      pick: false,
      title: 'MemGist: Towards Autonomous Hybrid Memory for Large Language Models',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.45943',
      published: '2026-12-29',
      summary: '针对现有原生潜空间记忆容易丢失日期、数值、原话等精确细节且存取策略固定的短板，提出原生混合记忆架构 MemGist：在 prefill 阶段通过专用 <store> token 将历史压缩为上下文感知的隐藏态，使其既充当轻量工作记忆，又直接作为原生检索索引锚定对应原始文本；解码阶段模型自主决定何时输出 <recall> 召回潜记忆、何时按需回查精确原文，并经三阶段渐进 SFT 与强化学习细化策略。在 128K-token 历史长度下，MemGist 相比全量 KV Cache 基线降低 38% 端到端延迟、实现 3.66 倍解码加速，并在多项记忆密集基准上优于现有原生记忆架构。',
      why: '即便眼下还没切换到原生混合记忆模型，它提出的「浓缩语义作导航索引 + 按需回溯精确原文」模式可直接落地到长时 Agent 记忆与上下文压缩里：摘要负责检索定位，遇到 SQL 字段名、报错堆栈或指标口径等刚性事实时必须保留一键回读原始片段的指针。',
      nodes: ['l3-memory', 'l2-context', 'l5-cost'],
      fresh: 'principle',
      level: 3,
      minutes: 16
    },
    {
      id: '2027-01-02-04',
      type: 'research',
      pick: false,
      title: 'Cast: Locality-Aware Co-location for Efficient Multi-Agent LLM Serving',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.46239',
      published: '2026-12-29',
      summary: 'KAIST 研究指出多 Agent 工作流反复调用角色固定、上下文递增的 Agent，本应带来极高的 KV 前缀复用与 MoE 专家权重共享收益，但单纯做缓存亲和路由往往适得其反——同机其他 Agent 的 KV 流量会驱逐前缀，且 chunked prefill 下的未命中重算会拖慢同批解码。论文在 vLLM 上构建调度系统 Cast，基于 Agent 画像代价模型联合预测前缀留存、未命中 prefill 需求与 MoE 专家重叠，将 Agent 编组为服务级 Agent Group，并配 DP 路由器、动态重排监控与前缀缓存垃圾回收；在 SWE-bench、AppWorld、GDPval、GAIA 四套 AutoGen 工作流（Qwen3-30B-A3B）上，相对 Agentix 分别降低 11–44% 平均调用延迟、29–64% P99 延迟与 11–42% 平均任务完成时间。',
      why: '直击多 Agent 并发推理与 Prompt Caching 调优的底层根因：若在自托管开源模型或高并发数据 Agent 池里发现缓存命中率忽高忽低、尾延迟陡增，可借鉴 Cast 的思路按角色画像与调用节奏分组调度，并显式清理不再复用的长前缀。',
      nodes: ['l1-cache', 'l4-multi', 'l5-cost'],
      fresh: 'pattern',
      level: 3,
      minutes: 15
    },
    {
      id: '2027-01-02-05',
      type: 'news',
      pick: false,
      title: 'Grok 5 and River-1-Base',
      source: 'Simon Willison\'s Weblog',
      url: 'https://simonwillison.net/2026/Dec/31/grok-5-river-1/',
      published: '2026-12-31',
      summary: 'Simon Willison 梳理 2026 年最后一天同日亮相、且罕见公开训练算力细节的两款重量级模型：SpaceXSI 发布采用 1.8T 参数 Looped Transformer 架构的 Grok 5，在 22 万张 NVIDIA GPU 上耗时 11 天训练 100T token，Artificial Analysis 综合评分达 60（较 Grok 4.7 跃升 25 分，与 Gemini 4 Neon 持平）；前 xAI 联合创始人领衔的 River 开源 2.66T 参数（52.8B 激活、1M 上下文）MoE 基座 River-1-Base，仅由 4 人团队耗时约 60 天、消耗约 138 万 GB300 GPU 小时（约 750 万美元）端到端训成。',
      why: '兼顾 2027 年初闭源主力路由评估与开源长上下文基座风向：Looped Transformer 已进入超大规模生产验证，而 4 人小团队用约 750 万美元就能端到端训出百万上下文开源 MoE，意味着未来数据自动化与长文档 Agent 的推理成本与自托管选择将进一步拓宽。',
      nodes: ['l0-transformer', 'l0-reasoning', 'l5-cost'],
      fresh: 'tool',
      level: 1,
      minutes: 6
    }
  ]
};

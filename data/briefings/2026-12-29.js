// Agent Atlas · 每日简报 2026-12-29
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2026-12-29'] = {
  date: '2026-12-29',
  generatedAt: '2026-12-29T08:15:00+08:00',
  focus: '从「报错拦截」走向「纠偏引导与可验证闭环」：数据-时序策略护栏、可执行评测自动构建、需求变更回归防线、带溯源的数据抽取流水线与高信噪比代码审查循环。',
  headline: '可纠偏可验收：Agent 策略引导、回归评测与自动审查',
  items: [
    {
      id: '2026-12-29-01',
      type: 'research',
      pick: true,
      title: 'Don\'t Just Flag Errors, Show Models a Way Forward - SteerGen: Steering LLM agents with data-temporal policies',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.39241',
      published: '2026-12-23',
      summary: '针对现有 agent 护栏只报错不指路、导致模型反复碰壁或放弃任务的问题，UIUC 团队提出声明式策略语言 WO-TDL（写一次时序数据逻辑），用于刻画多步工具调用的先后顺序与事务固定字段约束，并预计算在线检查以判定候选动作是否仍保留合规完工的可能。当动作被拒时，SteerGen 不只返回错误，而是自动生成可执行的纠偏反馈（替代参数、最短前置步骤序列或不可行说明），同时扩展至对抗性工具响应场景；在 τ²-bench 与 MANTRA 上覆盖前沿 GPT 与开源权重模型，任务完成准确率较最强基线最高提升 18.4 个百分点。',
      why: '非常适合优化你的 Claude Code hooks 与数据 pipeline 安全拦截层：与其在写表、发版或调用 MCP 失败时只抛一句冷冰冰的拒绝报错，不如把前置条件与合法参数范围做成确定性检查并返回「下一步该如何补齐前置步骤」，能显著减少 agent 死循环和半途而废。',
      nodes: ['l2-tools', 'l5-security', 'l2-loop'],
      fresh: 'pattern',
      level: 3,
      minutes: 20
    },
    {
      id: '2026-12-29-02',
      type: 'research',
      pick: true,
      title: 'BenchSage: Building Executable Agent Benchmarks from Plain-Language Requests',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.40707',
      published: '2026-12-24',
      summary: '提出自动化评测构建流水线 BenchSage，可将自然语言需求转化为经过执行验证的可运行 agent 基准：团队将 15 个领域的 1,167 篇既有基准论文与代码库蒸馏为 269 个可复用 skills，配合「先独立评审方案、再构造任务并执行校验」的四角色流水线。在 Coding 与 Scientific Discovery 的 30 个生成基准、14 个求解模型评测中，基线方法产出的题目过于简单（多数模型超 81% 且排名信度趋近于 0），而 BenchSage 在任务区分度、折半信度与有效性上均领先；轨迹分析还揭示两大隐蔽失败——编码任务中模型一旦跑过现有单测就收手（漏掉边界条件或破坏旧功能），科学计算任务中脚本虽顺利跑通却跳过数据清洗或写出与自身输出矛盾的结论。',
      why: '直击数据工程与 Claude Code 自动化中最头疼的「如何低成本建靠谱 eval」及「静默数据错误」问题：文中「先审题再建题 + 执行验证」的四角色流程可以直接借鉴来构建内部任务回归集，同时提醒你给数据脚本验收加上清洗断言与输出一致性校验，不能只看退出码为 0。',
      nodes: ['l2-evals', 'r-evals', 'l4-coding'],
      fresh: 'pattern',
      level: 2,
      minutes: 20
    },
    {
      id: '2026-12-29-03',
      type: 'research',
      pick: false,
      title: '3DGameAgentBench: Evaluating Coding Agents under Changing Game Requirements',
      source: 'arXiv',
      url: 'https://arxiv.org/abs/2612.41291',
      published: '2026-12-24',
      summary: '聚焦多轮迭代中「用户持续新增、修改或撤回需求」的真实开发场景，追踪 65 款浏览器 3D 游戏在 529 条历史请求下的演进，并依据请求历史动态确定当前仍生效的测试与预期。在 25 组 agent 配置中，补上「历史仍生效需求」的回归测试后榜首与第二名直接互换；对 1,525 个构建版本同时跑历史与末轮测试发现，通过全部末轮测试的 53 个版本里竟有 25 个（47%）破坏了至少一项历史需求，而在 19 项规则变更专项测试中，76 次运行有 72 次在生效时及后续直至交付全程保持符合。',
      why: '写数据口径调整或长会话 Claude Code 重构时极易踩中同款回归坑：只测最后一次改动的行为几乎有一半概率悄悄打坏旧约束；把「需求变更历史」映射到可执行的回归断言清单，比在长对话末尾再强调一遍旧规则可靠得多。',
      nodes: ['l4-coding', 'l2-evals', 'l4-longrun'],
      fresh: 'principle',
      level: 2,
      minutes: 20
    },
    {
      id: '2026-12-29-04',
      type: 'research',
      pick: false,
      title: 'Accurate scientific data curation and citation verification with Google Antigravity',
      source: 'Google DeepMind',
      url: 'https://deepmind.google/blog/scientific-data-curation-citation-verification-with-google-antigravity/',
      published: '2026-12-01',
      summary: 'Google DeepMind 披露 Antigravity 科学文献工作台的三套可组合技能与双白皮书评测：Dataset Curator 先由人机共同敲定目标 JSON Schema，再派发并行 subagent 从 PDF、图表与多标签 Excel 附件中提取标准化数值及原文逐字坐标，并用确定性校验器回溯源文档高亮框；在 12 个专家手工基准（1,036 篇论文、无 LLM 自动裁判）上 Gemini 4 Carbon 达 0.65 F1（约 $1.05/篇），Neon 达 0.63 F1（约 $0.38/篇）。Citation Checker 则按「文献存在性核验 + 全文蕴含验证」两层审计（17 篇论文 969 条引文存在性精确率 90.2%、召回率 70.1%，声明核验精确率 95.1%、准确率 86.0%），Paper Finder 则采用「脚本流水线优先、仅在必要时才唤起 agent」的混合抓取策略控速省 token。',
      why: '给非结构化数据入库 pipeline 提供了极佳的工程样板：「先对齐 Schema → 并行子代理抽取并强制附带原文坐标 → 确定性溯源核验 + 脚本优先按需调用 agent」这套范式能直接迁移到报表解析、工单归档与知识库构建，兼顾准确率与单条处理成本。',
      nodes: ['l2-workflow', 'l1-structured', 'l4-multi'],
      fresh: 'pattern',
      level: 2,
      minutes: 15
    },
    {
      id: '2026-12-29-05',
      type: 'news',
      pick: false,
      title: 'The Death of Human Code Review? — Greptile CEO Daksh Gupta',
      source: 'Latent Space',
      url: 'https://latent.space/p/greptile/',
      published: '2026-12-24',
      summary: '访谈 Greptile 联合创始人兼 CEO Daksh Gupta，复盘代码审查代理演进到「审查→修复→再审」自动闭环（Grep Loop）后的核心工程权衡。文章指出，人类看到吹毛求疵的误报评论可以一笑置之，但下游 coding agent 往往会照单全收并改坏原本正常的逻辑，因此评测审查代理必须同时紧盯精确率（Precision）、降本调低推理预算后的漏报风险（Recall）以及与编写者解耦的独立性（Independence）；Greptile 同期发布的 v6 版本在其 Validation Bench 上以 $1 基础档检出 69.8% 的严重与高危 bug。',
      why: '如果你正准备把自动化 review 接入 Claude Code 或 CI 提 PR 闭环，这篇点破了最关键的设计原则：面向 agent 消费的审查评论宁缺毋滥，必须压高精确率、按变更风险（如账单/核心数据链路）分级控成本，并坚持由独立审查上下文而非原编写会话自审。',
      nodes: ['l4-coding', 'l2-evals', 'l2-loop'],
      fresh: 'pattern',
      level: 1,
      minutes: 15
    }
  ]
};

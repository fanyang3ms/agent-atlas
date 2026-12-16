// Agent Atlas · 课程（v1：前 2 周 / 14 天）
// fresh: principle | pattern | tool    verified: 最后一次核实的年月
// 说明：verified 取 2026-06（内容作者的知识截止）。工具层 3 个月后会自动变成"需复核"。
window.ATLAS = window.ATLAS || {};
ATLAS.weeks = [
  { week: 1, title: 'Agent 循环与 Workflow 模式', color: '#22d3ee', goal: '分清 workflow 和 agent，掌握 5 种经典编排模式' },
  { week: 2, title: '工具、MCP 与 Context 工程', color: '#14b8a6', goal: '会设计工具、理解 MCP，学会管理上下文这个稀缺资源' }
];

ATLAS.days = [
  // ================= Week 1 =================
  { day: 1, week: 1, node: 'l2-loop',
    card: { title: 'Workflow vs Agent', fresh: 'pattern', published: '2024-12', verified: '2026-06',
      front: '预定义路径，还是让模型自己决定？',
      back: ['Workflow：代码写好流程，LLM 填空', 'Agent：LLM 动态决定下一步和用哪个工具', '原则：能用简单方案就别上 agent'] },
    reading: { title: 'Building Effective Agents', source: 'Anthropic Engineering', url: 'https://www.anthropic.com/engineering/building-effective-agents', minutes: 20, level: 1,
      why: '业界引用最多的 agent 设计文章，这两周的骨架都来自它。' },
    quiz: [
      { q: '下面哪个更像 "workflow" 而不是 "agent"？', o: ['模型自己决定先查日志还是先查代码', '固定步骤：翻译 → 校对 → 排版，每步一次 LLM 调用', '模型循环调用工具直到问题解决', '模型自己决定何时停止'], a: 1, e: '步骤由代码预先确定。' },
      { q: '什么时候值得用 agent？', o: ['任何任务', '步骤数难以预知、需要根据中间结果灵活决策的开放问题', '格式转换', '固定模板填空'], a: 1, e: '开放性越高越适合 agent，代价是成本与不可控性。' },
      { q: '"增强型 LLM"（augmented LLM）指？', o: ['参数更多的 LLM', '配备检索、工具、记忆等能力的 LLM，是 agent 的基础构件', '微调过的 LLM', '多模态 LLM'], a: 1, e: '文章中所有模式的基本单元。' }
    ] },
  { day: 2, week: 1, node: 'l2-loop',
    card: { title: 'ReAct：思考 → 行动 → 观察', fresh: 'pattern', published: '2022-10', verified: '2026-06',
      front: '为什么"边想边做"比"想好再做"更稳？',
      back: ['Thought：根据目前信息推理', 'Action：调用工具', 'Observation：读结果，进入下一轮', '观察结果能纠正错误推理'],
      thenNow: { then: '用 prompt 让模型输出 "Action: xxx"，再用正则解析', now: '原生 tool calling 返回结构化调用', lesson: '模式留下，实现被模型和 API 吸收' } },
    reading: { title: 'ReAct: Synergizing Reasoning and Acting in Language Models', source: 'arXiv 2210.03629', url: 'https://arxiv.org/abs/2210.03629', minutes: 25, level: 2,
      why: '几乎所有 agent 循环的源头论文，读摘要 + 图 1 + 实验结论即可。' },
    quiz: [
      { q: 'ReAct 相比"只推理不行动"（纯 CoT）的优势是？', o: ['更便宜', '能用外部观察纠正推理中的事实错误', '不需要工具', '输出更短'], a: 1, e: '行动带来真实反馈，减少幻觉。' },
      { q: '今天实现 ReAct 风格 agent，"Action" 通常通过什么实现？', o: ['正则解析文本', '原生 tool calling', '人工输入', '数据库触发器'], a: 1, e: '这正是一张 Then vs Now 卡。' },
      { q: 'agent 循环中"观察"的内容过长时，应该？', o: ['原样全部塞回上下文', '截断或摘要，只保留对下一步有用的部分', '丢弃', '换模型'], a: 1, e: '这是 context engineering 的伏笔。' }
    ] },
  { day: 3, week: 1, node: 'l2-workflow',
    card: { title: 'Prompt Chaining & Routing', fresh: 'pattern', published: '2024-12', verified: '2026-06',
      front: '串起来，还是分出去？',
      back: ['Chaining：A 的输出 → B 的输入，中间可加检查点（gate）', 'Routing：先分类，再交给专门的处理流程', '用准确率换延迟：拆分让每步更简单'] },
    reading: { title: 'A Practical Guide to Building Agents', source: 'OpenAI', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf', minutes: 25, level: 1,
      why: '另一家视角：何时用 agent、单 agent 与多 agent、护栏设计。和昨天的文章对照读。' },
    quiz: [
      { q: 'Prompt chaining 中的 "gate" 是？', o: ['API 网关', '步骤之间的程序化检查，不通过就不进入下一步', '登录验证', '缓存'], a: 1, e: '让错误尽早暴露。' },
      { q: '客服系统把"退款 / 技术问题 / 一般咨询"分给不同流程，是？', o: ['Chaining', 'Routing', 'Parallelization', 'Orchestrator-workers'], a: 1, e: '典型路由。' },
      { q: 'Routing 还能用来做什么省钱的事？', o: ['压缩图片', '简单问题路由到小模型，难题给大模型', '删除日志', '跳过测试'], a: 1, e: '与 L1 的模型路由呼应。' }
    ] },
  { day: 4, week: 1, node: 'l2-workflow',
    card: { title: 'Parallelization & Orchestrator-Workers', fresh: 'pattern', published: '2024-12', verified: '2026-06',
      front: '子任务能提前列出来吗？',
      back: ['能 → Parallelization：分段并行 / 多次投票', '不能 → Orchestrator-workers：中心模型动态拆分并汇总', '并行省时间，但不省 token'] },
    reading: { title: 'How we built our multi-agent research system', source: 'Anthropic Engineering', url: 'https://www.anthropic.com/engineering/multi-agent-research-system', minutes: 25, level: 2,
      why: 'Orchestrator-workers 的真实生产案例，包含 token 成本和 prompt 设计经验。' },
    quiz: [
      { q: '让 3 个模型独立判断一段代码是否有漏洞，再投票，属于？', o: ['Sectioning（分段）', 'Voting（投票）', 'Routing', 'Chaining'], a: 1, e: 'Parallelization 的两种形式：sectioning 和 voting。' },
      { q: '修改一个大型代码库、事先不知道要改哪些文件，适合？', o: ['Parallelization', 'Orchestrator-workers', 'Routing', '单次调用'], a: 1, e: '子任务需要动态决定。' },
      { q: 'Anthropic 的多 agent 研究系统提到的主要代价是？', o: ['准确率下降', 'token 消耗远高于单 agent 对话', '无法并行', '无法使用工具'], a: 1, e: '适合价值高、可并行的任务。' }
    ] },
  { day: 5, week: 1, node: 'l2-workflow',
    card: { title: 'Evaluator-Optimizer & Reflection', fresh: 'pattern', published: '2023-03', verified: '2026-06',
      front: '一个写，一个评，循环到满意。',
      back: ['Generator 产出 → Evaluator 按标准打分并给反馈 → 修改', '前提：有清晰的评价标准', 'Reflexion：把失败反思写进记忆，下次避免'] },
    reading: { title: 'Reflexion: Language Agents with Verbal Reinforcement Learning', source: 'arXiv 2303.11366', url: 'https://arxiv.org/abs/2303.11366', minutes: 25, level: 2,
      why: '"用语言反思代替权重更新"，也是 agentic memory 的早期形态。' },
    quiz: [
      { q: 'Evaluator-optimizer 模式最适合什么情况？', o: ['没有任何评价标准', '有清晰评价标准，且迭代反馈能显著提升结果', '需要极低延迟', '只调用一次模型'], a: 1, e: '没有标准就无法有效评审。' },
      { q: 'Reflexion 中，agent 失败后会？', o: ['重新训练权重', '用自然语言总结失败原因，存入记忆，下次尝试时参考', '直接放弃', '换一个模型'], a: 1, e: 'verbal reinforcement。' },
      { q: '让同一个模型自评自改的风险是？', o: ['没有风险', '可能"自我感觉良好"，需要外部信号（测试、工具结果）辅助', '速度太快', 'token 太少'], a: 1, e: '最好的 evaluator 往往是可执行的检查，比如测试。' }
    ] },
  { day: 6, week: 1, node: 'l2-loop',
    card: { title: 'Plan-and-Execute', fresh: 'pattern', published: '2023-06', verified: '2026-06',
      front: '先列计划，还是走一步看一步？',
      back: ['先生成多步计划，再逐步执行，必要时重新规划', '优点：全局视角、可审阅', '缺点：计划可能脱离现实，需要 replan'],
      thenNow: { then: '复杂的 planner 模块 + 手写任务队列', now: '推理模型内置较强规划，常用"待办清单"工具让模型自己维护计划', lesson: '规划能力被模型吸收，外部只需提供记录计划的地方' } },
    reading: { title: 'LLM Powered Autonomous Agents', source: 'Lilian Weng', url: 'https://lilianweng.github.io/posts/2023-06-23-agent/', minutes: 30, level: 2,
      why: '经典综述：规划、记忆、工具三大组件。写于 2023 年，正好练习"哪些已过时"。' },
    quiz: [
      { q: 'Plan-and-Execute 中 "replan" 的作用是？', o: ['重启服务', '执行中发现新情况时更新计划', '删除计划', '换模型'], a: 1, e: '计划要随观察调整。' },
      { q: '让 agent 维护一个可见的待办清单，主要好处是？', o: ['更省 token', '进度可追踪、长任务不易迷失，用户也能看懂', '更快', '不需要工具'], a: 1, e: '很多 coding agent 都采用这个做法。' },
      { q: 'Lilian Weng 的综述把 agent 分为哪三大组件？', o: ['模型、GPU、数据', '规划、记忆、工具使用', '前端、后端、数据库', '训练、推理、部署'], a: 1, e: 'Planning, Memory, Tool use。' }
    ] },
  { day: 7, week: 1, node: 'l2-evals', review: true,
    card: { title: '为什么 Evals 要前置', fresh: 'principle', published: '2024-03', verified: '2026-06',
      front: '你怎么知道改完 prompt 变好了？',
      back: ['三层：单元断言 → 人工 / LLM 评审 → 线上 A/B', '先看数据（看 trace），再写评测', '没有 eval 的迭代 = 凭感觉'] },
    reading: { title: 'Your AI Product Needs Evals', source: 'Hamel Husain', url: 'https://hamel.dev/blog/posts/evals/', minutes: 25, level: 1,
      why: 'AI 工程界最常被推荐的 evals 入门文章，务实、有案例。' },
    quiz: [
      { q: 'Hamel 强调做 evals 的第一步通常是？', o: ['买评测平台', '大量查看真实数据和 trace，找出失败模式', '训练 judge 模型', '写论文'], a: 1, e: 'look at your data。' },
      { q: '最便宜、最先该写的 eval 是？', o: ['人工评审', '断言式单元测试（格式、关键字、规则）', '线上 A/B 实验', 'LLM-as-judge'], a: 1, e: '先用代码能检查的就用代码检查。' },
      { q: '本周学的 evaluator-optimizer 和 evals 的关系是？', o: ['无关', 'evaluator 本质上就是一个嵌入流程的 eval', 'evaluator 用于训练', 'eval 只用于上线后'], a: 1, e: '会写 eval 的人才能写好 evaluator。' }
    ] },

  // ================= Week 2 =================
  { day: 8, week: 2, node: 'l2-tools',
    card: { title: '为 Agent 设计工具', fresh: 'pattern', published: '2025-09', verified: '2026-06',
      front: '工具是给模型用的 API，不是给人用的。',
      back: ['少而精：按任务设计，不按底层接口一比一暴露', '返回有意义、精简的结果，可带分页 / 截断', '名字和描述就是文档；用 eval 迭代工具'] },
    reading: { title: 'Writing effective tools for agents — with agents', source: 'Anthropic Engineering', url: 'https://www.anthropic.com/engineering/writing-tools-for-agents', minutes: 25, level: 2,
      why: '工具设计的一手经验，包括用 agent 来评测和改进工具。' },
    quiz: [
      { q: '有 list_users、list_events、create_event 三个底层接口，为日程 agent 更好的工具设计是？', o: ['全部原样暴露', '提供一个 schedule_event：查空闲时间并创建事件', '只暴露 list_users', '让模型直接写 SQL'], a: 1, e: '围绕任务设计高层工具。' },
      { q: '工具返回 5000 行日志，更好的做法是？', o: ['全部返回', '默认返回摘要 / 前 N 条，并支持过滤和分页', '返回空', '返回随机 10 行'], a: 1, e: '工具结果会占用上下文。' },
      { q: '工具名 "search" 和 "jira_search_issues"，哪个更好？', o: ['search，越短越好', 'jira_search_issues，清楚表明范围，减少混淆', '一样', '都不好'], a: 1, e: '工具多时，命名空间能减少误用。' }
    ] },
  { day: 9, week: 2, node: 'l2-tools',
    card: { title: 'MCP 架构', fresh: 'tool', published: '2024-11', verified: '2026-06',
      front: 'Host · Client · Server，三者如何连接？',
      back: ['Host：AI 应用（如 Claude Code）', 'Client：Host 内与某个 server 一对一的连接', 'Server：暴露 tools / resources / prompts', '传输：本地 stdio 或远程 HTTP'] },
    reading: { title: 'Model Context Protocol 官方文档', source: 'modelcontextprotocol.io', url: 'https://modelcontextprotocol.io', minutes: 20, level: 1,
      why: '协议还在快速演进，直接看官方文档最可靠。这张卡是工具层，会较快过期。' },
    quiz: [
      { q: '在 MCP 里，Claude Code 扮演的角色是？', o: ['Server', 'Host（内含 client）', '模型', '数据库'], a: 1, e: 'Host 管理多个 client，每个连一个 server。' },
      { q: '本地运行的 MCP server 通常通过什么与 host 通信？', o: ['邮件', 'stdio（标准输入输出）', 'FTP', '蓝牙'], a: 1, e: '远程 server 则用 HTTP 类传输。' },
      { q: 'MCP 带来的最大工程价值是？', o: ['模型更聪明', '一次实现 server，可被多个支持 MCP 的应用复用', '免费 GPU', '不需要鉴权'], a: 1, e: 'M×N 集成变成 M+N。' }
    ] },
  { day: 10, week: 2, node: 'l1-structured',
    card: { title: 'Tool Calling 的一次往返', fresh: 'tool', published: '2024-05', verified: '2026-06',
      front: '模型从来不"执行"工具。',
      back: ['① 你发送 消息 + 工具定义', '② 模型返回 tool_use（名字 + 参数）', '③ 你的代码执行，回传 tool_result', '④ 模型继续，直到给出最终回答'] },
    reading: { title: 'Tool use 概览', source: 'Anthropic 文档', url: 'https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview', minutes: 15, level: 1,
      why: '把 Day 2 的 Then vs Now 落到实际 API 上。' },
    quiz: [
      { q: 'tool_result 由谁产生？', o: ['模型', '你的应用代码执行工具后产生', 'API 服务器自动产生', '用户手动输入'], a: 1, e: '执行发生在你这边（服务端工具除外）。' },
      { q: '一次回答中模型可以请求多个工具调用吗？', o: ['绝不可以', '可以，常见于互不依赖的并行调用', '只能在第一轮', '只能调用同一个工具'], a: 1, e: '并行工具调用能减少往返。' },
      { q: '工具执行出错时，较好的做法是？', o: ['直接抛异常终止', '把清晰的错误信息作为 tool_result 返回，让模型调整', '假装成功', '重启进程'], a: 1, e: '可操作的错误信息能帮助模型自我修正。' }
    ] },
  { day: 11, week: 2, node: 'l2-context',
    card: { title: 'Context Engineering', fresh: 'pattern', published: '2025-09', verified: '2026-06',
      front: '上下文是有限的"注意力预算"。',
      back: ['目标：用最少的高信号 token 达成目标', 'system prompt：在太死板和太模糊之间找"合适高度"', '工具精简、示例精选、按需检索（just-in-time）'] },
    reading: { title: 'Effective context engineering for AI agents', source: 'Anthropic Engineering', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', minutes: 25, level: 2,
      why: '2025 年以来 agent 工程最核心的概念之一。' },
    quiz: [
      { q: '"context rot" 描述的现象是？', o: ['上下文文件损坏', '上下文越长，模型准确取用信息的能力越下降', '缓存过期', '模型版本更新'], a: 1, e: '所以上下文不是越多越好。' },
      { q: '"just-in-time" 上下文策略是？', o: ['一次性加载所有文件', '只保存文件路径 / 查询等引用，需要时再用工具加载', '不使用文件', '每次清空'], a: 1, e: '像人一样，用时再查。' },
      { q: 'system prompt 写成大量 if-else 规则的问题是？', o: ['没问题', '脆弱、难维护，模型遇到未覆盖的情况表现差', '太短', '不能用中文'], a: 1, e: '给出原则和启发式，而不是穷举规则。' }
    ] },
  { day: 12, week: 2, node: 'l0-limits',
    card: { title: 'Lost in the Middle', fresh: 'principle', published: '2023-07', verified: '2026-06',
      front: '关键信息放在哪里最安全？',
      back: ['信息位于长上下文开头或结尾时，模型利用得更好', '中段信息更容易被忽略', '新模型已有改善，但"重要的放显眼处"仍是好习惯'],
      thenNow: { then: '把所有检索结果一股脑塞进 prompt', now: '少而精的检索 + rerank，关键指令放开头 / 结尾', lesson: '长上下文不等于用好上下文' } },
    reading: { title: 'Lost in the Middle: How Language Models Use Long Contexts', source: 'arXiv 2307.03172', url: 'https://arxiv.org/abs/2307.03172', minutes: 20, level: 2,
      why: 'context engineering 的实证基础之一，看图 1 的 U 形曲线即可。' },
    quiz: [
      { q: '论文中性能随关键信息位置变化的曲线大致呈？', o: ['直线上升', 'U 形：两端高、中间低', '直线下降', '完全平坦'], a: 1, e: '首因效应 + 近因效应。' },
      { q: '对 RAG 的启示是？', o: ['检索结果越多越好', '控制数量、把最相关的放在显眼位置', '只放一条', '随机排序'], a: 1, e: '配合 rerank 使用。' },
      { q: '这张卡为什么标为"原理层"？', o: ['因为很新', '它描述的是注意力 / 长上下文利用的普遍规律，具体数字会变，但原则长期有用', '因为来自 Anthropic', '因为有代码'], a: 1, e: '区分原则和具体数字。' }
    ] },
  { day: 13, week: 2, node: 'l2-context',
    card: { title: '子 Agent 与压缩：两派观点', fresh: 'pattern', published: '2025-06', verified: '2026-06',
      front: '拆给子 agent，还是一个 agent 走到底？',
      back: ['拆：子 agent 隔离上下文，适合可并行探索', '不拆：共享完整上下文，决策更一致（Cognition 观点）', '共同点：都需要压缩 / 摘要长历史'] },
    reading: { title: "Don't Build Multi-Agents", source: 'Cognition', url: 'https://cognition.ai/blog/dont-build-multi-agents', minutes: 15, level: 2,
      why: '和 Day 4 的 Anthropic 文章观点相反，正好练习独立判断。' },
    quiz: [
      { q: 'Cognition 提出的两条原则之一是？', o: ['越多 agent 越好', '共享上下文（完整轨迹，而不只是单条消息）', '禁止使用工具', '只用小模型'], a: 1, e: 'Share context；另一条是"行动隐含决策"。' },
      { q: '两派观点其实在什么问题上一致？', o: ['都反对 agent', '上下文管理是核心难题', '都推荐无限上下文', '都不需要 eval'], a: 1, e: '分歧在解法，不在问题。' },
      { q: '编码任务（步骤强耦合）更适合？', o: ['多个子 agent 各写一部分、互不沟通', '单一主线 agent，必要时用子 agent 做只读的探索', '完全不用 agent', '随机分配'], a: 1, e: '写操作要一致，探索可以外包。' }
    ] },
  { day: 14, week: 2, node: 'l1-cache', review: true,
    card: { title: 'Prompt Caching 的账', fresh: 'tool', published: '2024-08', verified: '2026-06',
      front: 'agent 的每一轮都在重发历史。',
      back: ['相同前缀可被缓存，命中部分更便宜、更快', '稳定内容（system、工具定义、文档）放前面', '多轮 agent 是缓存的最大受益者'] },
    reading: { title: 'Prompt caching', source: 'Anthropic 文档', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching', minutes: 15, level: 1,
      why: '价格、TTL 等细节变化快（工具层），以官方文档为准。' },
    quiz: [
      { q: '为什么多轮 agent 特别适合 prompt caching？', o: ['因为轮数少', '每轮请求都包含大量与上一轮相同的前缀', '因为不用工具', '因为输出短'], a: 1, e: '历史是累积的。' },
      { q: '在 system prompt 开头放"当前时间（精确到秒）"会？', o: ['提高命中率', '让前缀每次都变，破坏缓存', '没有影响', '降低延迟'], a: 1, e: '易变内容要放到后面。' },
      { q: '这两周学到的哪个概念和缓存关系最密切？', o: ['Routing', 'Context engineering：上下文结构决定缓存效率', 'Reflexion', 'GraphRAG'], a: 1, e: '好的上下文结构既省注意力又省钱。' }
    ] }
];

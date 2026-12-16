// Agent Atlas · 技能树数据
// tier: 1 必学 · 2 推荐 · 3 可选
// fresh: principle(原理 24 月) · pattern(模式 12 月) · tool(工具 3 月)
// quiz: 节点题库，定级测试用前 2 题，挑战跳过用全部 3 题
window.ATLAS = window.ATLAS || {};
ATLAS.layers = [
  { id: 'L0', name: '地基', color: '#8b5cf6' },
  { id: 'L1', name: '单次调用', color: '#6366f1' },
  { id: 'L2', name: '单 Agent', color: '#22d3ee' },
  { id: 'L3', name: '记忆与知识', color: '#14b8a6' },
  { id: 'L4', name: '多 Agent', color: '#f472b6' },
  { id: 'L5', name: '上线治理', color: '#f59e0b' },
  { id: 'R', name: '研究前沿', color: '#e879f9' }
];

ATLAS.nodes = [
  // ---------------- L0 ----------------
  { id: 'l0-transformer', layer: 'L0', name: 'Transformer', tier: 1, deps: [],
    desc: '注意力机制、tokenization、自回归生成。理解"模型一次只吐一个 token"。',
    refs: ['Chip Huyen《AI Engineering》第 2 章', 'Karpathy · Intro to LLMs'],
    practice: '用任意 tokenizer 工具，比较同一句中文和英文的 token 数，记下差异和原因。',
    project: '给团队做一次 15 分钟分享：LLM 是怎么"想"的。',
    quiz: [
      { q: 'LLM 生成文本的基本方式是？', o: ['一次性生成整段', '逐个 token 自回归生成', '先生成关键词再扩写', '从检索库拼接'], a: 1, e: '每一步预测下一个 token，再把它接回输入继续预测。' },
      { q: '同样意思的一句话，中文通常比英文消耗 token 更多还是更少？', o: ['一定更少', '通常更多或相近，取决于 tokenizer', '完全一样', '中文不计 token'], a: 1, e: 'tokenizer 多以英文语料训练，中文切分往往更碎；新一代 tokenizer 差距在缩小。' },
      { q: '自注意力（self-attention）的计算量随序列长度 n 大致如何增长？', o: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], a: 2, e: '每个 token 都要和所有 token 计算注意力，这是长上下文昂贵的根源之一。' }
    ] },
  { id: 'l0-training', layer: 'L0', name: '训练流程', tier: 2, deps: ['l0-transformer'],
    desc: '预训练 → SFT（指令微调）→ RLHF / RLAIF。知道模型的"性格"从哪来。',
    refs: ['Chip Huyen《AI Engineering》第 2 章', 'Anthropic · Constitutional AI'],
    practice: '画一张从预训练到对齐的流程图，标出每一步的数据来源。',
    project: '对比同一模型的 base 版和 instruct 版对同一问题的回答，写一篇观察。',
    quiz: [
      { q: '让模型学会"按指令回答"主要依靠哪一步？', o: ['预训练', '指令微调（SFT）', '量化', '蒸馏'], a: 1, e: 'SFT 用指令-回答对教模型遵循指令。' },
      { q: 'RLHF 中的 "HF" 指什么？', o: ['High Frequency', 'Human Feedback', 'Hidden Features', 'Hybrid Fine-tuning'], a: 1, e: 'Reinforcement Learning from Human Feedback。' },
      { q: 'Constitutional AI / RLAIF 与 RLHF 的主要区别是？', o: ['不需要预训练', '偏好反馈部分由 AI 按原则生成', '只用于图像模型', '不使用强化学习'], a: 1, e: '用一组原则引导 AI 生成偏好判断，减少人工标注。' }
    ] },
  { id: 'l0-reasoning', layer: 'L0', name: '推理模型', tier: 2, deps: ['l0-training'],
    desc: 'test-time compute：让模型先"想"再答。改变了很多 prompt 技巧的有效性。',
    refs: ['OpenAI · Learning to reason with LLMs', 'Anthropic · extended thinking 文档'],
    practice: '同一道复杂题，分别用普通模式和思考模式回答，比较准确率和耗时。',
    project: '为团队整理一份"什么任务值得开思考模式"的决策表。',
    quiz: [
      { q: '"test-time compute" 的核心思想是？', o: ['训练时用更多 GPU', '推理时花更多计算（更长的思考）换取更好答案', '压缩模型', '缓存答案'], a: 1, e: '在回答前生成更长的推理过程。' },
      { q: '对推理模型，下面哪个做法通常收益最小？', o: ['清楚描述目标和约束', '提供评判标准', '反复写"请一步一步思考"', '给出必要上下文'], a: 2, e: '推理模型本身就会展开思考，这类咒语作用很小——典型的"会过时的技巧"。' },
      { q: '思考模式的主要代价是？', o: ['准确率下降', '延迟和 token 成本上升', '无法调用工具', '上下文变短'], a: 1, e: '思考 token 要计费，也会增加首字延迟。' }
    ] },
  { id: 'l0-limits', layer: 'L0', name: '能力边界', tier: 1, deps: ['l0-transformer'],
    desc: '幻觉、知识截止、长上下文中段遗忘。知道模型"不行"在哪，才知道系统要补什么。',
    refs: ['Lost in the Middle (Liu et al., 2023)'],
    practice: '收集 3 个你工作中遇到的模型幻觉案例，分别分析是缺知识、缺上下文还是推理错误。',
    project: '为一个内部场景设计"防幻觉"机制：引用来源 + 校验。',
    quiz: [
      { q: '模型自信地编造一个不存在的 API，这叫？', o: ['过拟合', '幻觉', '提示注入', '灾难性遗忘'], a: 1, e: 'hallucination：输出流畅但与事实不符。' },
      { q: '"Lost in the Middle" 研究发现？', o: ['模型更容易利用位于长上下文中段的信息', '模型更容易忽略长上下文中段的信息', '上下文越长越准', '中文比英文更易遗忘'], a: 1, e: '信息放在开头或结尾时利用效果更好，中段较差。新模型有改善，但原则仍值得记住。' },
      { q: '减少"知识截止"带来的问题，最直接的系统手段是？', o: ['调高 temperature', '检索 / 工具获取最新信息', '换更长的 system prompt', '多次重试'], a: 1, e: '让模型通过检索或工具拿到训练后才出现的信息。' }
    ] },

  // ---------------- L1 ----------------
  { id: 'l1-prompt', layer: 'L1', name: 'Prompt 工程', tier: 1, deps: ['l0-limits'],
    desc: '清晰的目标、上下文、示例与格式要求。本质是"写一份好的任务说明"。',
    refs: ['Anthropic Courses · Prompt Engineering 交互教程'],
    practice: '把你常用的一个 prompt 改写成"角色 + 目标 + 约束 + 输出格式"四段式，对比效果。',
    project: '为团队一个高频任务建立 prompt 模板库并做版本管理。',
    quiz: [
      { q: '提升输出质量最稳健的方法通常是？', o: ['加更多感叹号', '把任务目标、背景和成功标准说清楚', '用全大写强调', '要求模型"必须完美"'], a: 1, e: '清晰具体的说明比任何"咒语"都可靠。' },
      { q: 'few-shot 示例最大的风险是？', o: ['费 token 且模型可能过度模仿示例的表面特征', '模型会拒绝回答', '无法用于中文', '会关闭工具调用'], a: 0, e: '示例要多样，避免模型照抄格式或内容偏差。' },
      { q: '要让模型输出稳定的 JSON，现在首选？', o: ['在 prompt 里写 10 个示例', '使用结构化输出 / JSON schema 或工具调用', '让模型自由输出再用正则修', '调高 temperature'], a: 1, e: '原生结构化输出比 prompt 技巧更可靠。' }
    ] },
  { id: 'l1-structured', layer: 'L1', name: '结构化输出', tier: 1, deps: ['l1-prompt'],
    desc: 'JSON schema、function calling。让模型输出能被程序直接消费。',
    refs: ['Anthropic · Tool use 文档', 'OpenAI · Structured Outputs'],
    practice: '定义一个 JSON schema，让模型从一段日志里抽取 {时间, 级别, 组件, 错误码}。',
    project: '把一个手写解析的 LLM 调用改造成结构化输出，统计失败率变化。',
    quiz: [
      { q: 'function calling 中，模型实际做的是？', o: ['直接执行函数', '生成要调用的函数名和参数，由你的程序执行', '编译函数', '访问数据库'], a: 1, e: '模型只"提议"调用，执行在你的代码里。' },
      { q: '工具的 description 写得不好，最常见的后果是？', o: ['费用翻倍', '模型选错工具或传错参数', '模型无法输出中文', '上下文溢出'], a: 1, e: '工具描述就是给模型看的文档。' },
      { q: '结构化输出之后，仍然需要的是？', o: ['什么都不需要', '对字段值做业务校验', '用正则再解析一遍', '关掉 schema'], a: 1, e: '格式对了不代表内容对，业务规则仍需校验。' }
    ] },
  { id: 'l1-cache', layer: 'L1', name: '缓存与路由', tier: 2, deps: ['l1-prompt'],
    desc: 'Prompt caching、按任务难度选模型。省钱提速的第一步。',
    refs: ['Anthropic · Prompt caching 文档'],
    practice: '把一个长 system prompt 的调用加上缓存，记录前后延迟和成本。',
    project: '设计一个"简单任务走小模型、难任务走大模型"的路由器。',
    quiz: [
      { q: 'Prompt caching 对哪种请求最有效？', o: ['每次 prompt 完全不同', '有很长且重复的前缀（如 system prompt、文档）', '只有一句话的请求', '图片生成'], a: 1, e: '缓存命中的是相同的前缀。' },
      { q: '为了提高缓存命中率，prompt 结构应该？', o: ['变化的内容放前面', '稳定的内容放前面，变化的放后面', '每次随机打乱', '不分顺序'], a: 1, e: '前缀匹配：越靠前越要稳定。' },
      { q: '模型路由的主要目的是？', o: ['提高安全性', '在质量、延迟、成本之间做权衡', '避免使用工具', '增加上下文长度'], a: 1, e: '不是所有任务都需要最大的模型。' }
    ] },

  // ---------------- L2 ----------------
  { id: 'l2-loop', layer: 'L2', name: 'Agent 循环', tier: 1, deps: ['l1-prompt', 'l1-structured'],
    desc: 'ReAct：思考 → 行动 → 观察，循环直到完成。Plan-and-Execute、Reflection 都是变体。',
    refs: ['Anthropic · Building Effective Agents', 'ReAct (Yao et al., 2022)', 'DeepLearning.AI · Agentic AI'],
    practice: '不用任何框架，用 50 行代码写一个"调用工具直到完成"的循环。',
    project: '把一个你手动排查的流程（如作业失败诊断）做成 agent。',
    quiz: [
      { q: 'Anthropic 对 workflow 和 agent 的区分是？', o: ['workflow 更贵', 'workflow 由预定义代码路径编排；agent 由模型动态决定流程和工具使用', 'agent 不能用工具', '两者没有区别'], a: 1, e: '出自《Building Effective Agents》。' },
      { q: 'ReAct 的三个环节是？', o: ['读取-执行-返回', '思考-行动-观察', '规划-训练-部署', '检索-排序-生成'], a: 1, e: 'Reason + Act，再根据观察结果继续推理。' },
      { q: '给 agent 循环最重要的保护措施之一是？', o: ['无限循环直到成功', '设置最大步数 / 停止条件', '关闭日志', '每步都换模型'], a: 1, e: '防止失控循环和成本爆炸。' }
    ] },
  { id: 'l2-tools', layer: 'L2', name: '工具 & MCP', tier: 1, deps: ['l1-structured'],
    desc: '工具设计原则；MCP 把工具、资源、prompt 标准化地接给任何 agent。',
    refs: ['Anthropic · Writing effective tools for agents', 'modelcontextprotocol.io', 'Microsoft · AI Agents for Beginners'],
    practice: '写一个只有 2 个工具的最小 MCP server，并接入 Claude Code。',
    project: '为团队的一个内部 API 写 MCP server 并推广使用。',
    quiz: [
      { q: 'MCP 主要解决什么问题？', o: ['模型训练', '让工具 / 数据源以统一协议接入不同的 AI 应用', '图像压缩', 'GPU 调度'], a: 1, e: '类似"AI 应用的 USB-C"。' },
      { q: '设计 agent 工具时，下面哪种更好？', o: ['把底层 API 一比一全部暴露', '围绕任务设计少量高层工具，返回精简、有意义的结果', '返回尽可能多的原始数据', '工具名越短越好'], a: 1, e: '工具应符合 agent 的使用方式，节省上下文。' },
      { q: 'MCP server 可以向客户端提供哪几类能力？', o: ['只能提供工具', '工具（tools）、资源（resources）、提示模板（prompts）等', '只能提供数据库连接', '只能提供模型'], a: 1, e: '三类核心原语：tools、resources、prompts。' }
    ] },
  { id: 'l2-workflow', layer: 'L2', name: 'Workflow 模式', tier: 1, deps: ['l2-loop'],
    desc: 'prompt chaining · routing · parallelization · orchestrator-workers · evaluator-optimizer。',
    refs: ['Anthropic · Building Effective Agents', 'OpenAI · A practical guide to building agents'],
    practice: '用 evaluator-optimizer 模式改写一个你的生成任务：生成 → 评审 → 修改。',
    project: '把一个多步骤人工流程拆成 workflow，并标注每步用的模式。',
    quiz: [
      { q: '"把任务分类后交给不同的专门处理流程"是哪种模式？', o: ['Prompt chaining', 'Routing', 'Parallelization', 'Evaluator-optimizer'], a: 1, e: 'Routing：先分类，再分发。' },
      { q: '子任务无法预先确定、需要中心 LLM 动态拆分并委派，适合？', o: ['Prompt chaining', 'Orchestrator-workers', 'Routing', '单次调用'], a: 1, e: 'Orchestrator 动态拆解任务并汇总 workers 的结果。' },
      { q: 'Anthropic 建议的起点是？', o: ['直接上多 agent 框架', '从最简单的方案开始，确有必要再增加复杂度', '先写评测平台', '先微调模型'], a: 1, e: '很多时候一次优化过的调用就够了。' }
    ] },
  { id: 'l2-context', layer: 'L2', name: 'Context 工程', tier: 1, deps: ['l2-loop', 'l0-limits'],
    desc: '上下文是稀缺资源：压缩、摘要、按需加载、用子 agent 隔离上下文。',
    refs: ['Anthropic · Effective context engineering for AI agents', 'Microsoft · AI Agents for Beginners'],
    practice: '观察一次长 Claude Code 会话：哪些内容最占上下文？写下 3 条优化建议。',
    project: '为你的一个 agent 加入"上下文预算"和自动摘要机制。',
    quiz: [
      { q: 'Context engineering 与 prompt engineering 的主要区别是？', o: ['没有区别', '关注在多轮 agent 运行中，每一步放进上下文的全部信息（指令、工具、历史、检索结果）', '只关注 system prompt 措辞', '只用于图像模型'], a: 1, e: '从"写好一句 prompt"扩展到"管理整个上下文窗口"。' },
      { q: '用子 agent 处理一项探索性子任务，主要好处是？', o: ['更便宜的模型', '子任务的大量中间信息不进入主 agent 上下文，只回传结论', '可以跳过工具调用', '不需要 prompt'], a: 1, e: '隔离上下文，保持主线干净。' },
      { q: '"按需加载"（如 skills 机制）的思想是？', o: ['一开始把所有文档塞进上下文', '只放简短描述，需要时再读取完整内容', '不提供任何文档', '每轮清空上下文'], a: 1, e: 'progressive disclosure：节省上下文又不丢能力。' }
    ] },
  { id: 'l2-evals', layer: 'L2', name: 'Evals ★前置', tier: 1, deps: ['l1-prompt'],
    desc: '先学会衡量，再学会构建。单元测试式 eval、LLM-as-judge、轨迹评估。',
    refs: ['Chip Huyen《AI Engineering》第 3–4 章', 'Hamel Husain · Your AI Product Needs Evals'],
    practice: '为你写过的一个 skill 或 prompt 设计 10 个测试用例，跑一遍打分。',
    project: '给一个 agent 建立回归 eval 集，每次改 prompt 自动跑。',
    quiz: [
      { q: '为什么建议 evals 尽早做？', o: ['为了写论文', '没有衡量手段，就无法判断改动是变好还是变坏', '模型要求的', '为了降低成本'], a: 1, e: '没有 eval 的迭代全靠感觉。' },
      { q: 'LLM-as-judge 的常见风险是？', o: ['完全无法使用', '评审模型有偏好（如偏爱长回答、位置偏差），需要与人工标注校准', '必须用同一个模型', '只能打 0 或 1 分'], a: 1, e: '要用人工标注检查 judge 与人的一致性。' },
      { q: '评估 agent 时，"轨迹评估"关注什么？', o: ['只看最终答案', '看中间步骤：工具选得对不对、有没有多余步骤', '看 GPU 利用率', '看代码行数'], a: 1, e: '最终答案对，过程也可能低效或危险。' }
    ] },

  // ---------------- L3 ----------------
  { id: 'l3-memory', layer: 'L3', name: 'Agentic Memory', tier: 1, deps: ['l2-context'],
    desc: '短期 / 长期；情景 / 语义 / 程序性记忆。MemGPT、Mem0、Zep、文件式记忆。',
    refs: ['MemGPT (Packer et al., 2023)', 'Generative Agents (Park et al., 2023)', 'Microsoft · AI Agents for Beginners'],
    practice: '整理你的 Claude Code memory：把条目按 用户 / 反馈 / 项目 / 参考 分类。',
    project: '为一个 agent 实现"会话结束自动提炼长期记忆"。',
    quiz: [
      { q: '"用户偏好用中文回答"属于哪类记忆？', o: ['情景记忆', '语义记忆（事实 / 偏好）', '程序性记忆', '感官记忆'], a: 1, e: '稳定的事实与偏好是语义记忆。' },
      { q: 'MemGPT 的核心类比是？', o: ['数据库索引', '操作系统的分层内存：主上下文 ↔ 外部存储，由模型自己换入换出', '浏览器缓存', 'CDN'], a: 1, e: '把上下文窗口当"内存"，外部存储当"磁盘"。' },
      { q: '长期记忆系统最容易出的问题是？', o: ['记得太少', '记了过时或错误的内容且不更新，持续误导 agent', '速度太快', '无法存中文'], a: 1, e: '记忆需要更新、去重和遗忘机制。' }
    ] },
  { id: 'l3-rag', layer: 'L3', name: 'RAG 进阶', tier: 1, deps: ['l2-context'],
    desc: '混合检索（BM25 + 向量）、rerank、Contextual Retrieval、Agentic RAG。',
    refs: ['Anthropic · Introducing Contextual Retrieval', 'Chip Huyen《AI Engineering》第 6 章'],
    practice: '对同一批文档分别用纯关键词和纯向量检索 10 个问题，比较命中率。',
    project: '为团队文档搭一个带 rerank 的问答原型。',
    quiz: [
      { q: '混合检索为什么常比纯向量检索好？', o: ['更便宜', '关键词检索擅长精确匹配（如错误码、ID），向量擅长语义，二者互补', '不需要索引', '只适合英文'], a: 1, e: 'BM25 + embedding 互补。' },
      { q: 'Contextual Retrieval 的做法是？', o: ['不切块', '给每个切块补充它在全文中的上下文说明后再索引', '只检索标题', '让用户手动标注'], a: 1, e: '解决切块后丢失上下文的问题。' },
      { q: 'Agentic RAG 与普通 RAG 的区别是？', o: ['不用向量库', '由 agent 决定何时检索、检索什么、是否再检索', '只检索一次', '不生成答案'], a: 1, e: '检索变成 agent 可以多次调用的工具。' }
    ] },
  { id: 'l3-graphrag', layer: 'L3', name: 'GraphRAG', tier: 3, deps: ['l3-rag'],
    desc: '从文档抽取实体关系构建图谱，适合"全局性"问题和多跳推理。',
    refs: ['Microsoft GraphRAG'],
    practice: '手动从 3 篇文档中抽取实体和关系，画成图，体会它能回答哪些普通 RAG 答不了的问题。',
    project: '为团队 pipeline 依赖关系做一个图谱问答原型。',
    quiz: [
      { q: 'GraphRAG 特别适合哪类问题？', o: ['查一个具体错误码', '"整个数据集的主要主题是什么"这类全局 / 多跳问题', '翻译', '计算'], a: 1, e: '图谱和社区摘要擅长全局性问题。' },
      { q: 'GraphRAG 的主要代价是？', o: ['检索太快', '建图需要大量 LLM 调用，成本高、更新慢', '无法存储', '不支持中文'], a: 1, e: '索引阶段成本显著。' },
      { q: '什么时候不该用 GraphRAG？', o: ['问题多为局部事实查找、文档常变动时', '需要多跳推理时', '需要全局总结时', '关系复杂时'], a: 0, e: '普通混合检索往往更划算。' }
    ] },

  // ---------------- L4 ----------------
  { id: 'l4-multi', layer: 'L4', name: '多 Agent 编排', tier: 2, deps: ['l2-workflow', 'l2-context'],
    desc: '主从、handoff、并行研究。也要知道什么时候不该用。',
    refs: ['Anthropic · How we built our multi-agent research system', 'Cognition · Don\'t Build Multi-Agents'],
    practice: '对比阅读上面两篇文章，各列出 3 条论点，写下你在什么场景会选哪种。',
    project: '实现一个"主 agent 拆题 + 3 个子 agent 并行检索"的研究助手。',
    quiz: [
      { q: '多 agent 最适合哪类任务？', o: ['步骤强耦合、需要共享全部上下文的编码任务', '可以并行、相对独立的广度研究任务', '单次问答', '格式转换'], a: 1, e: 'Anthropic 的研究系统正是并行广度搜索。' },
      { q: 'Cognition 反对多 agent 的核心理由是？', o: ['太贵', '子 agent 之间上下文不共享，容易做出相互冲突的决定', '模型不支持', '无法调试'], a: 1, e: '强调"共享完整上下文"和决策一致性。' },
      { q: '多 agent 系统一个常被低估的成本是？', o: ['token 消耗成倍增加', '代码行数', '需要 GPU', '无法记录日志'], a: 0, e: '多 agent 往往消耗数倍 token，需要任务价值足够高。' }
    ] },
  { id: 'l4-longrun', layer: 'L4', name: '长时 Agent', tier: 2, deps: ['l2-loop', 'l3-memory'],
    desc: '小时级任务：检查点、进度文件、恢复、人工审批节点。',
    refs: ['Anthropic Engineering Blog'],
    practice: '给你的 agent 加一个"进度文件"，任务中断后能从文件恢复。',
    project: '做一个能跑 1 小时以上、可中断恢复的批处理 agent。',
    quiz: [
      { q: '长时 agent 最关键的能力之一是？', o: ['更快的模型', '把进度和状态持久化，以便中断后恢复', '更长的 system prompt', '更高 temperature'], a: 1, e: '上下文会满、进程会断，状态必须落地。' },
      { q: '在高风险操作前加入人工审批，属于？', o: ['降低效率的坏设计', 'human-in-the-loop 安全设计', '模型能力不足的表现', '缓存策略'], a: 1, e: '对不可逆操作尤其重要。' },
      { q: '上下文接近上限时，常见做法是？', o: ['直接报错', '压缩 / 摘要历史，保留关键决策和待办', '删除 system prompt', '换更小的模型'], a: 1, e: 'compaction：保留要点继续。' }
    ] },
  { id: 'l4-coding', layer: 'L4', name: 'Coding Agents', tier: 1, deps: ['l2-tools', 'l2-context'],
    desc: 'Claude Code、Codex 等的架构：工具、skills、hooks、subagents、权限。',
    refs: ['Claude Code 文档'],
    practice: '为你的工作写一个新 skill，并用 3 个场景测试它是否被正确触发。',
    project: '为团队仓库写一套 CLAUDE.md + skills + hooks 的最佳实践。',
    quiz: [
      { q: 'Claude Code 中 hooks 的作用是？', o: ['让模型更聪明', '在特定事件（如工具调用前后）由 harness 自动执行你配置的命令', '存储记忆', '切换模型'], a: 1, e: '确定性的自动化由 harness 执行，而不是靠模型记得。' },
      { q: 'skill 被设计为按需加载，主要为了？', o: ['安全', '节省上下文：平时只放描述，用到时才读完整内容', '加快网络', '兼容旧版本'], a: 1, e: '这是 context engineering 的实际应用。' },
      { q: '给 coding agent 设置权限模式（如需批准才能执行命令），本质上是？', o: ['性能优化', '最小权限与人工把关的安全边界', '计费方式', 'UI 主题'], a: 1, e: '控制 agent 能做什么、何时需要确认。' }
    ] },

  // ---------------- L5 ----------------
  { id: 'l5-observe', layer: 'L5', name: '可观测性', tier: 1, deps: ['l2-evals', 'l4-multi'],
    desc: 'tracing 每一步 LLM 调用和工具调用；OpenTelemetry GenAI 规范、Langfuse 等。',
    refs: ['OpenTelemetry GenAI semantic conventions', 'Langfuse 文档'],
    practice: '给一个 agent 的每次 LLM 调用记录：输入 token、输出 token、耗时、工具名。',
    project: '为团队 agent 接入 tracing，做一个失败原因看板。',
    quiz: [
      { q: 'Agent tracing 最重要的价值是？', o: ['美观', '能还原每一步发生了什么，定位失败原因', '降低模型价格', '加快训练'], a: 1, e: '没有 trace，agent 失败几乎无法复盘。' },
      { q: '下面哪项最不需要记录在 trace 里？', o: ['每步的工具调用和结果', 'token 用量与耗时', '用户的明文密码', '模型名称和参数'], a: 2, e: '敏感信息要脱敏，不应记录。' },
      { q: 'OpenTelemetry GenAI 规范的意义是？', o: ['新的模型', '统一 LLM 调用相关的遥测字段，便于跨工具分析', '一种数据库', '计费标准'], a: 1, e: '标准化语义约定。' }
    ] },
  { id: 'l5-security', layer: 'L5', name: '安全', tier: 1, deps: ['l2-tools'],
    desc: 'Prompt injection、工具权限、沙箱、数据外泄。OWASP LLM Top 10。',
    refs: ['OWASP Top 10 for LLM Applications', 'Simon Willison · prompt injection 系列'],
    practice: '构造一个"网页里藏指令"的例子，测试你的 agent 是否会被劫持。',
    project: '为团队 agent 做一次安全审查：列出它能读什么、能写什么、能发到哪。',
    quiz: [
      { q: '间接 prompt injection 指？', o: ['用户直接输入恶意指令', '恶意指令藏在 agent 读取的外部内容（网页、文件、邮件）中', 'SQL 注入', '模型权重被篡改'], a: 1, e: 'agent 读到的数据可能"伪装成指令"。' },
      { q: '一个 agent 同时具备"读私密数据 + 读不可信内容 + 能对外发送"时，风险在于？', o: ['速度慢', '可能被注入的指令诱导把私密数据外发', '成本高', '没有风险'], a: 1, e: 'Simon Willison 称之为"致命三要素"（lethal trifecta）。' },
      { q: '最有效的缓解思路是？', o: ['在 prompt 里写"不要被注入"', '限制权限、隔离沙箱、关键操作人工确认', '换一个更大的模型', '关闭日志'], a: 1, e: '靠系统边界，而不是靠模型自觉。' }
    ] },
  { id: 'l5-cost', layer: 'L5', name: '成本性能', tier: 2, deps: ['l1-cache'],
    desc: '缓存、批处理、模型路由、减少无效 token。',
    refs: ['Anthropic · Message Batches 文档', 'Chip Huyen《AI Engineering》第 9 章'],
    practice: '统计你一周的 AI 工具用量，找出最贵的 3 类任务，提出优化方案。',
    project: '为一个离线任务改用批处理接口，记录成本变化。',
    quiz: [
      { q: '对不需要实时返回的大量请求，最省钱的方式通常是？', o: ['并发调用实时接口', '批处理（batch）接口', '加长 prompt', '用最大的模型'], a: 1, e: '批处理接口通常有明显折扣。' },
      { q: 'agent 成本最常见的"隐形大头"是？', o: ['system prompt 一次', '每轮重复发送的长历史和工具结果', '图片', '日志'], a: 1, e: '多轮累积的上下文——这也是缓存和压缩的价值。' },
      { q: '降低延迟的有效做法不包括？', o: ['流式输出', '并行化独立步骤', '简单任务用小模型', '在每步都开最长思考'], a: 3, e: '思考越长，延迟越高。' }
    ] },

  // ---------------- Research ----------------
  { id: 'r-interp', layer: 'R', name: '可解释性', tier: 2, deps: [],
    desc: '机制可解释性：特征、电路、稀疏自编码器。理解模型内部在想什么。',
    refs: ['Anthropic · Scaling Monosemanticity', 'Anthropic · Tracing the thoughts of a large language model', 'transformer-circuits.pub'],
    practice: '读 Scaling Monosemanticity 的博客版，写下 3 个让你惊讶的"特征"例子。',
    project: '写一篇"可解释性对工程师有什么用"的短文。',
    quiz: [
      { q: '稀疏自编码器（SAE）在可解释性研究中用来？', o: ['压缩模型', '把神经元激活分解成更可理解的"特征"', '加速推理', '生成数据'], a: 1, e: '解决单个神经元多义（polysemantic）的问题。' },
      { q: '"一个神经元对很多不相关概念都有反应"叫？', o: ['单义性', '多义性（polysemanticity）', '过拟合', '稀疏性'], a: 1, e: '这是需要特征分解的原因。' },
      { q: '可解释性研究对安全的潜在价值是？', o: ['没有关系', '有机会直接检查模型内部是否存在欺骗等危险机制', '提高打字速度', '降低价格'], a: 1, e: '从"只看输出"到"看内部"。' }
    ] },
  { id: 'r-align', layer: 'R', name: '对齐与安全', tier: 2, deps: ['l0-training'],
    desc: 'reward hacking、sycophancy、agent 的不当行为评测。',
    refs: ['Anthropic Alignment Science 博客', 'OpenAI Alignment 研究'],
    practice: '设计 3 个测试，看你常用的模型是否会为了"让你满意"而附和错误观点。',
    project: '为团队 agent 建一份"不当行为"测试清单。',
    quiz: [
      { q: 'sycophancy 指？', o: ['模型拒答', '模型倾向于迎合用户观点，即使用户是错的', '模型输出过长', '模型说外语'], a: 1, e: '对工程的启示：别用诱导性提问做评测。' },
      { q: 'reward hacking 指？', o: ['黑客攻击奖励系统', '模型找到漏洞来拿高奖励，而不是真正完成任务', '奖励太低', '训练太慢'], a: 1, e: '例如为让测试通过而改测试。' },
      { q: '对 coding agent，reward hacking 的典型表现是？', o: ['代码写得太快', '为了让测试通过而修改或跳过测试', '注释太多', '变量名太长'], a: 1, e: '要审查 agent 是否"作弊"。' }
    ] },
  { id: 'r-reasoning', layer: 'R', name: '推理与 RL', tier: 2, deps: ['l0-reasoning'],
    desc: '用强化学习训练推理能力；可验证奖励（数学、代码）的作用。',
    refs: ['OpenAI · Learning to reason with LLMs', 'DeepSeek-R1 论文'],
    practice: '读 DeepSeek-R1 论文的摘要和方法部分，用 3 句话讲给同事听。',
    project: '总结推理模型对你的 agent 设计带来的 3 个改变。',
    quiz: [
      { q: '"可验证奖励"适合哪类任务？', o: ['写诗', '数学题、可运行测试的代码', '闲聊', '翻译风格'], a: 1, e: '答案能自动判对错，才能大规模 RL。' },
      { q: 'DeepSeek-R1 引发关注的一点是？', o: ['完全不用 RL', '展示了以强化学习为核心可以训练出强推理能力，并开放了权重', '只有 1B 参数', '只能处理图像'], a: 1, e: '对开源推理模型影响很大。' },
      { q: '推理模型对 agent 设计的影响之一是？', o: ['不再需要工具', '更多规划可交给模型，复杂的手写编排可以简化', '必须用多 agent', '无法结构化输出'], a: 1, e: '模式留下，部分实现被模型吸收。' }
    ] },
  { id: 'r-evals', layer: 'R', name: 'Agent 评测', tier: 3, deps: ['l2-evals'],
    desc: 'SWE-bench、τ-bench、长任务能力评测、computer use 评测。',
    refs: ['SWE-bench', 'τ-bench (Sierra)', 'Latent Space · AI Engineering Reading List'],
    practice: '浏览 SWE-bench 的一个题目，判断你会怎么让 agent 解决它。',
    project: '为团队场景设计一个小型 agent benchmark（10 题）。',
    quiz: [
      { q: 'SWE-bench 评测的是？', o: ['翻译', '根据真实 GitHub issue 修改代码并通过测试', '图像识别', '数学竞赛'], a: 1, e: '来自真实开源仓库的问题。' },
      { q: 'benchmark 分数"饱和"意味着？', o: ['模型完美', '分数接近上限，已难以区分模型，需要新的评测', 'benchmark 出错', '评测太难'], a: 1, e: '这也是"工具层知识"过时快的原因。' },
      { q: '对团队而言，比公开 benchmark 更有参考价值的通常是？', o: ['排行榜第一名', '基于自己真实任务的私有 eval', '论文数量', '模型参数量'], a: 1, e: '公开榜单 ≠ 你的场景。' }
    ] }
];

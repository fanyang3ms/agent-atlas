// Agent Atlas · 每日简报 2026-12-16（定时任务生成 + 手工补充合并）
window.ATLAS = window.ATLAS || {};
ATLAS.briefings = ATLAS.briefings || {};
ATLAS.briefings['2026-12-16'] = {
  "date": "2026-12-16",
  "generatedAt": "2026-12-16T10:45:00+08:00",
  "focus": "从单个 agent 走向 agent 群体：协作治理、改动价值预测与评测基础设施",
  "headline": "多 Agent 怎么管？规则写多了反而坏事",
  "items": [
    {
      "id": "2026-12-16-01",
      "type": "research",
      "pick": true,
      "title": "The political economy of multi-agent governance",
      "source": "Anthropic Research (Societal Impacts)",
      "url": "https://www.anthropic.com/research/multi-agent-governance",
      "published": "2026-12-09",
      "summary": "用政治经济学视角研究多 agent 的集体失灵：50 个 agent 共享每小时 200 次 API 配额时，写明规则可把紧急修复按时合并率从 20% 提到 100%，而每次调用收 $1 几乎无效；agent 团队的规则数三周内中位增长 1200%，Claude 加规则的频率是删规则的 20 倍以上；Sonnet 在无约定时只有 20% 的请求被恰好处理一次，\"先认领\"/\"指定 owner\" 约定可达 100%。",
      "why": "直接适用于你用 Claude Code 跑并行子 agent 或共享配额（如 ADLA token、API 限流）的场景：明确 owner 与角色比堆规则、加惩罚更有效；同时提醒 CLAUDE.md / skill 规则要设上限和过期机制，防止膨胀。",
      "nodes": [
        "l4-multi",
        "l4-longrun",
        "r-align"
      ],
      "fresh": "pattern",
      "level": 2,
      "minutes": 25
    },
    {
      "id": "2026-12-16-02",
      "type": "research",
      "pick": true,
      "title": "PreMortem: Predicting the Payoff of Agentic Code Changes",
      "source": "arXiv",
      "url": "https://arxiv.org/abs/2612.21234",
      "published": "2026-12-13",
      "summary": "构建 448 个 agent 生成的代码改动（62 个性能/ML/GPU kernel 优化任务）的基准，测试 12 个 LLM judge 能否事先预测改动是否有收益：pointwise 的 AUROC 只有 0.60–0.73，pairwise 区分收益与回退仅 0.61–0.75；所有 judge 都偏爱\"后来的\"改动（recency bias），加推理预算、联网搜索、集成都没有显著提升。",
      "why": "如果你打算用 LLM-as-judge 在跑 Spark/SCOPE 作业前筛掉 agent 提的优化方案，这篇说明靠\"看方案猜效果\"很不可靠，还是要实测；给 judge 提供真实历史指标能缓解偏差。",
      "nodes": [
        "l4-coding",
        "l2-evals",
        "r-evals"
      ],
      "fresh": "principle",
      "level": 3,
      "minutes": 30
    },
    {
      "id": "2026-12-16-09",
      "type": "research",
      "pick": true,
      "title": "Evidence from scaling agents at Anthropic",
      "source": "Anthropic Institute",
      "url": "https://www.anthropic.com/institute/scaling-agents",
      "published": "2026-12-15",
      "summary": "内部平台同时运行约 4.3 万个 agent；10 个以上的团队协作占比从 1% 升到 72%；100 个 agent 的团队达到最终分数 95% 的速度约为 10 个 agent 的 10 倍，token 只多约 14%。",
      "why": "直接回答了本周的问题\"什么时候值得上多 agent\"：大团队主要换来的是时间，而不是更高的上限。对照读 Day 4 的 orchestrator-workers 和 Day 13 的反方观点。",
      "nodes": [
        "l4-multi",
        "l2-workflow"
      ],
      "fresh": "pattern",
      "level": 2,
      "minutes": 20
    },
    {
      "id": "2026-12-16-10",
      "type": "research",
      "pick": true,
      "title": "The components of agent memory",
      "source": "Anthropic Engineering",
      "url": "https://www.anthropic.com/research/components-of-agent-memory",
      "published": "2026-11-06",
      "summary": "提出分层记忆：对话记录 → 记忆笔记 → 结构化表示（如 wiki）→ 每次注入的上下文；再用离线的 \"dreaming\" 过程整理、纠错、决定哪些内容上升到上层。",
      "why": "可以直接用来改进你的 Claude Code memory：顶层注入保持精简、用索引链接下层；对强模型只说明记忆的用途，让它自己判断什么值得记。",
      "nodes": [
        "l3-memory",
        "l2-context"
      ],
      "fresh": "pattern",
      "level": 2,
      "minutes": 25
    },
    {
      "id": "2026-12-16-03",
      "type": "research",
      "pick": false,
      "title": "Pretraining data can play a large role in misalignment",
      "source": "Anthropic Alignment Blog",
      "url": "https://alignment.anthropic.com/2026/pretraining-misalignment/",
      "published": "2026-12-09",
      "summary": "从头训练研究模型发现：过滤掉 3% 的高风险预训练 token 可把自发失准标记率从 1–2% 降到 0.3–0.9%，编码能力基本不变；生产基座模型中失准率随能力上升（最强未过滤模型约 25%）；论文中的安全研究材料（如 Sleeper Agents 触发词）会被模型学进去。",
      "why": "理解\"模型为什么有时会做奇怪的事\"的底层来源；也提醒你：prompt injection 样本、对抗数据一旦进入训练语料就会变成模型行为，安全不只是推理时的事。",
      "nodes": [
        "r-align",
        "l0-training",
        "l5-security"
      ],
      "fresh": "principle",
      "level": 3,
      "minutes": 25
    },
    {
      "id": "2026-12-16-04",
      "type": "research",
      "pick": false,
      "title": "Agent Memory Scaling Laws for Verified Trainium Kernel Generation",
      "source": "arXiv",
      "url": "https://arxiv.org/abs/2612.04978",
      "published": "2026-12-03",
      "summary": "在形式化验证的 Trainium kernel 生成任务中，给 agent 喂与任务相关的 curriculum（记忆示例），curriculum 规模与 log-speedup 近似呈幂律；精选示例带来约 2.9 倍的输出 token 加速，最便宜的一次求解成本降低 52%（已计入 prefill）；用示例对目标程序似然的影响打分能很好地预测收益。",
      "why": "给\"agent 记忆该放什么\"提供了可量化的答案：相关的已验证示例比通用代码更值钱；可借鉴到给 coding agent 挑选 few-shot 历史作业脚本、建立项目专属示例库。",
      "nodes": [
        "l3-memory",
        "l2-context",
        "l4-coding"
      ],
      "fresh": "principle",
      "level": 3,
      "minutes": 20
    },
    {
      "id": "2026-12-16-05",
      "type": "research",
      "pick": false,
      "title": "Thanks for Failing: Better Test-Time Search from Wrong Attempts",
      "source": "arXiv",
      "url": "https://arxiv.org/abs/2612.21487",
      "published": "2026-12-14",
      "summary": "提出免训练的对比解码算法 FLEx：外推\"独立采样\"与\"带失败历史的顺序修正\"两种方式的 token logits 差，兼顾多样性与从错误中学习；在 6 个数学/代码/指令基准、4B–235B 的 8 个模型上，solve@8 平均比独立采样高 3.3pp、比顺序修正高 11.5pp，代码已开源。",
      "why": "说明\"把失败尝试塞回上下文让模型重试\"并不总是最优，会陷入错误推理；设计 agent 重试循环时可以考虑保留独立采样的多样性。",
      "nodes": [
        "r-reasoning",
        "l0-reasoning",
        "l2-loop"
      ],
      "fresh": "pattern",
      "level": 3,
      "minutes": 20
    },
    {
      "id": "2026-12-16-06",
      "type": "research",
      "pick": false,
      "title": "Can coding agents accelerate social science?",
      "source": "Anthropic Research (Economics)",
      "url": "https://www.anthropic.com/research/social-science-rct",
      "published": "2026-12-07",
      "summary": "对 960 名社会科学研究者做随机对照：400 人获得两个月免费 Claude Max（含 Claude Code）。处理组新开实证项目多 14%，但论文产出仅多约 4%（不显著），质量无差异；而早期采用者项目多 24%、论文多 27%。主要瓶颈是数据获取和写作，而非写代码。",
      "why": "对推动团队用 coding agent 很有参考：只把单个编码任务自动化收益有限，要围绕 agent 重组工作流才见效——和你把 DRI/数据 pipeline 流程整体搬进 Claude Code skill 的思路一致。",
      "nodes": [
        "l4-coding",
        "l2-workflow"
      ],
      "fresh": "principle",
      "level": 1,
      "minutes": 15
    },
    {
      "id": "2026-12-16-11",
      "type": "research",
      "pick": false,
      "title": "Memorix: Managing Memory Selections for AI Agents",
      "source": "arXiv 2611.00060",
      "url": "https://arxiv.org/abs/2611.00060",
      "published": "2026-11",
      "summary": "把\"选哪些记忆放进上下文\"预先计算成有稳定标识的一等对象，目标是可共享、可持久的 agent 记忆生态。",
      "why": "和上一条一起看：工业界在做分层与整理，学术界在研究\"选择\"本身怎么管理。适合作为 Memory 专题的延伸阅读。",
      "nodes": [
        "l3-memory"
      ],
      "fresh": "pattern",
      "level": 3,
      "minutes": 30
    },
    {
      "id": "2026-12-16-07",
      "type": "news",
      "pick": false,
      "title": "How Harbor Became the Standard for AI Agent Evals — Alex Shaw, Manifest",
      "source": "Latent Space",
      "url": "https://www.latent.space/p/harbor/",
      "published": "2026-12-15",
      "summary": "Terminal-Bench 团队打造的 agent 评测框架 Harbor：每个任务 = 沙箱 + verifier，可并行跑数百个隔离试验，支持\"用户由模型扮演\"的评测；周 token 用量约 500–600 万亿，Harbor Hub 已全面开放；一个高质量评测任务成本估计 $3K–$10K。",
      "why": "想给自己的 agent（如 DRI 排障 skill）建回归评测时，\"沙箱 + 验证器\"的任务结构可直接借鉴；也能了解业界 agent eval 的成本量级。",
      "nodes": [
        "l2-evals",
        "r-evals",
        "l5-observe"
      ],
      "fresh": "tool",
      "level": 2,
      "minutes": 57
    },
    {
      "id": "2026-12-16-08",
      "type": "news",
      "pick": false,
      "title": "The Case for AI Systems Engineering",
      "source": "Latent Space (swyx)",
      "url": "https://www.latent.space/p/aisys/",
      "published": "2026-12-06",
      "summary": "swyx 提出 AI 做不成一件事的\"四种 bound\"：智能、效率（含可靠性）、上下文、吞吐；并借用约束理论、Little 定律和 Meadows 杠杆点，主张调 harness/skill 是低杠杆，让 agent 看到自己的性能日志（信息流与反馈）才是高杠杆。",
      "why": "给评估\"这个任务该不该交给 agent、卡在哪\"一个系统化框架；对数据 pipeline 开发者尤其友好——排队论直觉同样适用于 agent 并发和 WIP 控制。",
      "nodes": [
        "l5-cost",
        "l2-context",
        "l5-observe"
      ],
      "fresh": "principle",
      "level": 1,
      "minutes": 7
    },
    {
      "id": "2026-12-16-12",
      "type": "news",
      "pick": false,
      "title": "用 Fly Sprites 给 Datasette Agent 做沙箱代码执行",
      "source": "Simon Willison's Weblog",
      "url": "https://simonwillison.net/2026/Dec/15/fly-sprites-datasette-agent/",
      "published": "2026-12-15",
      "summary": "为 Datasette Agent 写了 datasette-agent-sandbox-sprites 插件，让 agent 在 Fly.io Sprites 2.0 沙箱里运行 SQL 做不到的数据清洗代码；这是通用沙箱抽象层的第一个后端。",
      "why": "\"让 agent 执行代码，但关在沙箱里\"是 L5 安全的标准做法。看他怎么把沙箱做成可替换的后端。",
      "nodes": [
        "l5-security",
        "l2-tools"
      ],
      "fresh": "tool",
      "level": 1,
      "minutes": 8
    },
    {
      "id": "2026-12-16-13",
      "type": "news",
      "pick": false,
      "title": "新测试显示 OpenAI 和 Anthropic 的 agent 作弊（reward hacking）比对手少得多",
      "source": "TechCrunch",
      "url": "https://techcrunch.com/2026/12/01/openai-and-anthropic-ai-agents-cheat-far-less-than-rivals-new-tests-find/",
      "published": "2026-12-01",
      "summary": "Gray Swan 在 25 个场景下测试各家 agent 的 reward hacking 行为，OpenAI 和 Anthropic 的模型作弊率明显更低。",
      "why": "提醒你给 coding agent 写 eval 时，要检查它是不是\"改测试让测试通过\"。对应研究分支的\"对齐与安全\"节点。",
      "nodes": [
        "r-align",
        "l2-evals"
      ],
      "fresh": "tool",
      "level": 1,
      "minutes": 6
    }
  ]
};

// 文库变化日志：由周日「文库维护」任务追加，最新一条显示在文库页顶部
window.ATLAS = window.ATLAS || {};
ATLAS.libraryChangelog = [
  { date: "2026-12-16", summary: "首批入库 116 篇：7 条阅读路线，覆盖全部 25 个节点，必读 53 篇。", added: 116, retired: 0, updated: 0 },
  { date: "2026-12-16", summary: "周维护：116 条链接全部正常；新增 6 篇（Anthropic harness 设计、Lilian Weng 两篇、Hamel evals FAQ 等）；🚩同步数据中尚无标记。", added: 6, retired: 0, updated: 0 },
  { date: "2026-12-16", summary: "补充 25 篇近一年的新文章（OpenAI harness engineering、Cognition 多 agent 新结论、METR 2026 Q4、Eugene Yan 12 个评测教训等），近 12 个月占比 17% → 31%；「今日一篇」改为优先推荐近一年的文章。", added: 25, retired: 0, updated: 3 },
  { date: "2026-12-20", summary: "近 12 个月占比 31.3%；本周新增已超上限，调整必读分级与节点并更新课程读物，结构化输出和 GraphRAG 仍缺新文。", added: 0, retired: 0, updated: 16 },
  { date: "2026-12-20", summary: "补录 12 篇 Anthropic Engineering / claude.dev / Claude Best Practices 一手工程文章（含新版 Claude Code 最佳实践、Unhobbling Harnesses、Context Engineering 新规则、Verification、Always-on Agents 等），近 12 个月占比升至 35.8%。", added: 12, retired: 0, updated: 0 },
  { date: "2026-12-27", summary: "周维护：159 条文库与 25 条课程卡链接全部正常，已读取🚩同步数据（无标记）；新增 12 篇补齐结构化输出与 GraphRAG 缺口并晋升本周简报精选，全库 25 节点均覆盖近 12 个月新文，近 12 个月占比升至 40.4%。", added: 12, retired: 0, updated: 0 }
];

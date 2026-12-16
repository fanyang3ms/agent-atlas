# Agent Atlas · 智能星图（v1）

每天 25 分钟的 AI 工程学习站。纯静态，无需构建。

## 线上地址
https://fanyang3ms.github.io/agent-atlas/ （GitHub Pages，main 分支根目录；定时任务每天推送新简报后约 1 分钟更新）

## 打开方式
- 直接双击 `index.html`（Edge / Chrome）。
- 或本地预览：在上一级目录运行 `node serve.js agent-atlas 5174`，然后打开 http://127.0.0.1:5174

## 数据
- ☁️ 云同步：⚙️ → 云同步，粘贴只有 gist 权限的 classic token，进度存到你 GitHub 账号的一个 secret gist（agent-atlas-state.json）。手机打开「复制手机同步链接」生成的链接即可连接。按字段合并：掌握度取高、步骤取并集、笔记按更新时间、删除有墓碑。
- 进度、XP、笔记都存在浏览器 localStorage，**只在当前浏览器有效**。
- 右上角 ⚙️ → 导出备份 JSON / 导入备份 / 导出笔记 Markdown。
- `file://` 和 `http://127.0.0.1` 是两个不同的存储空间，请固定用一种方式打开。

## 目录
```
index.html
assets/  style.css · fx.js（粒子/彩纸）· app.js（全部逻辑）
data/    skilltree.js（25 节点 + 题库）· curriculum.js（14 天课程）· quotes.js · briefings/（每日简报）
```

## v1 包含
今日 4 步（概念卡 / 精读 / 测验 / 笔记）· 技能星图 · 四级掌握度 · 定级测试 · 挑战跳级 ·
保鲜标签 + Then vs Now · XP / 称号 / 连续天数 / 免签卡 · 热力图 · 笔记 · 成就页

## v2 已加入
- 📰 简报页 · 研究频道：按日期时间线展示，可按 新闻 / 研究 / 未读 / 稍后读 / 节点 / 日期 筛选，读一条 +5 XP
- 今日页的「今日简报」步骤（加分项，不影响打卡）
- 简报文件：`data/briefings/YYYY-MM-DD.js`，网站自动加载最近 14 天
- 定时任务「Agent Atlas 每日简报」：每天 08:07 联网抓取、逐条核实后写入当天文件

## 📚 经典文库
- 文库页 `#library`：🧭 7 条阅读路线 / 🌌 按技能节点 / 📋 全部，按级别·类型·关键词筛选，⭐ 稍后读，🚩 标记过时
- 首批 116 篇（必读 53），全部链接于 2026-12-16 打开核实；数据在 `data/library.js`，变化日志 `data/library-changelog.js`
- 读完 必读 +30 / 推荐 +20 / 延伸 +10 XP；读完一条路线 +100 XP 徽章；节点必读读完 → 📚✓，挑战跳级奖励翻倍
- 今日页「⭐ 今日一篇经典」（加分项）；技能树侧栏显示该节点的必读/推荐
- 定时任务「Agent Atlas · 周日文库维护」：每周日 09:13 查链接、复核保鲜期、处理 🚩、从简报晋升、扫描权威来源、复核课程卡（主读物超过 18 个月就换新）、写变化日志并推送

## 课程（2026-12 重排）
- 14 天主读物全部换成 2025-09 之后的一手文章（多数为 2026 年）；ReAct、Reflexion、Lost in the Middle、Building Effective Agents 等老经典改为卡片上的 THEN → NOW 和读物下方的「📜 经典出处」

## 待做
- 周日自动生成下周课程、复核到期课程卡
- v3：周回顾、徽章、间隔复习、教学卡 / 复核员

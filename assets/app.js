// Agent Atlas · 应用逻辑（v1）
(function () {
  'use strict';
  const D = window.ATLAS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nodeById = Object.fromEntries(D.nodes.map(n => [n.id, n]));
  const layerById = Object.fromEntries(D.layers.map(l => [l.id, l]));
  const weekById = Object.fromEntries(D.weeks.map(w => [w.week, w]));
  const TOTAL_DAYS = D.days.length;

  // ---------------- constants ----------------
  const XP = { brief: 5, card: 10, reading: 30, quizRight: 10, note: 30, feynman: 20, challenge: 80, practice: 120, project: 300 };
  const RANKS = [
    { min: 0, lv: '新手', title: 'Prompt 学徒', c: '#6366f1' },
    { min: 300, lv: '进阶新手', title: 'Tool Caller', c: '#22d3ee' },
    { min: 900, lv: '胜任者', title: 'Context Engineer', c: '#14b8a6' },
    { min: 2000, lv: '精通者', title: 'Workflow Architect', c: '#f472b6' },
    { min: 4000, lv: '专家', title: 'Agent Master', c: '#f59e0b' }
  ];
  const MLV = [
    { n: '○', name: '未开始', how: '' },
    { n: '①', name: '知道', how: '每日测验答对 ≥ 2 题，或挑战通过' },
    { n: '②', name: '理解', how: '写一段 ≥ 40 字的费曼解释' },
    { n: '③', name: '应用', how: '完成节点练习，或挑战通过' },
    { n: '④', name: '创造', how: '完成实践项目 / 用到工作里' }
  ];
  const HALF = { principle: 24, pattern: 12, tool: 3 };
  const FRESH_NAME = { principle: '原理层', pattern: '模式层', tool: '工具层' };
  const FREEZES_PER_MONTH = 2;
  const KEY = 'agent-atlas-v1';

  // ---------------- state ----------------
  const blank = () => ({ v: 1, xp: 0, mastery: {}, days: {}, completed: [], skipped: [], notes: [], flags: {}, frozen: [], placement: { done: false, dismissed: false }, settings: { motion: true }, bread: {}, bstar: {}, deleted: {}, lread: {}, lstar: {}, lflag: {}, lpath: {}, lclassic: null });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
  let pushTimer = null;
  const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); if (SYNC.cfg()) { clearTimeout(pushTimer); pushTimer = setTimeout(() => SYNC.run(), 3000); } };
  const isStar = id => { const v = S.bstar[id]; return !!v && (typeof v !== 'object' || v.on); };

  // ---------------- date helpers ----------------
  const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  const TODAY = key();

  // ---------------- derived ----------------
  const mastery = id => S.mastery[id] || 0;
  function raise(id, lv) { if (mastery(id) < lv) { S.mastery[id] = lv; return true; } return false; }
  function rankOf(xp) { let i = 0; RANKS.forEach((r, j) => { if (xp >= r.min) i = j; }); return i; }
  function isDone(k) { return !!(S.days[k] && S.days[k].done); }
  function streak() {
    let k = isDone(TODAY) ? TODAY : addDays(TODAY, -1), n = 0;
    while (isDone(k) || S.frozen.includes(k)) { if (isDone(k)) n++; k = addDays(k, -1); }
    return n;
  }
  function longest() {
    const ks = Object.keys(S.days).filter(isDone).sort();
    let best = 0, cur = 0, prev = null;
    for (const k of ks) {
      if (prev) { let g = addDays(prev, 1); while (g < k && S.frozen.includes(g)) g = addDays(g, 1); cur = g === k ? cur + 1 : 1; } else cur = 1;
      best = Math.max(best, cur); prev = k;
    }
    return best;
  }
  function freezesLeft() { const m = TODAY.slice(0, 7); return FREEZES_PER_MONTH - S.frozen.filter(k => k.startsWith(m)).length; }
  function monthsSince(ym) { const [y, m] = ym.split('-').map(Number); const t = parse(TODAY); return (t.getFullYear() - y) * 12 + (t.getMonth() + 1 - m); }
  function freshOf(dayObj) {
    const c = dayObj.card;
    if (c.historical) return { cls: 'old', label: '🕰️ 已成历史' };
    if (S.flags[dayObj.day]) return { cls: 'warn', label: '⚠️ 需复核（你标记的）' };
    if (monthsSince(c.verified) > HALF[c.fresh]) return { cls: 'warn', label: '⚠️ 需复核（已过保鲜期）' };
    return { cls: 'ok', label: '✅ 当前有效' };
  }
  const dayObj = n => D.days.find(d => d.day === n);

  // pick today's lesson (sticky for the calendar day)
  function todayLog() {
    if (S.days[TODAY] && S.days[TODAY].day) return S.days[TODAY];
    const newlySkipped = [];
    let pick = null;
    for (const d of D.days) {
      if (S.completed.includes(d.day) || S.skipped.includes(d.day)) continue;
      if (mastery(d.node) >= 3) { S.skipped.push(d.day); newlySkipped.push(d.day); continue; }
      pick = d.day; break;
    }
    if (!pick) { save(); return null; }
    const prevXp = S.days[TODAY] ? S.days[TODAY].xp || 0 : 0;
    S.days[TODAY] = { day: pick, steps: {}, xp: prevXp, done: false, skippedNow: newlySkipped };
    save();
    return S.days[TODAY];
  }

  // ---------------- XP ----------------
  function addXP(n, ev) {
    const before = rankOf(S.xp);
    S.xp += n;
    if (S.days[TODAY]) S.days[TODAY].xp = (S.days[TODAY].xp || 0) + n;
    else S.days[TODAY] = { day: null, steps: {}, xp: n, done: false };
    save();
    FX.xp(n, ev ? ev.clientX : undefined, ev ? ev.clientY - 20 : undefined);
    const after = rankOf(S.xp);
    renderMe();
    if (after > before) { FX.burst(null, null, 120, true); FX.toast(`⚡ 升级！<b>${RANKS[after].lv} · ${RANKS[after].title}</b>`); }
  }

  // ---------------- header ----------------
  function renderMe() {
    const r = rankOf(S.xp), cur = RANKS[r], nxt = RANKS[r + 1];
    const pct = nxt ? ((S.xp - cur.min) / (nxt.min - cur.min)) * 100 : 100;
    const st = streak();
    $('#me').innerHTML = `
      <span title="连续天数 · 本月免签卡剩 ${freezesLeft()} 张"><span class="flame ${isDone(TODAY) ? '' : 'cold'}">🔥</span> <b>${st}</b> 天</span>
      <span class="chip" style="border-color:${cur.c}66">⚡ ${cur.title}</span>
      <span title="${S.xp} XP"><span class="xpbar"><i style="width:${pct}%"></i></span></span>
      <span class="mono small mute">${S.xp}${nxt ? ' / ' + nxt.min : ''}</span>
      <span id="syncDot" class="syncdot" title="云同步">${SYNC.badge()}</span>
      <button class="gear" id="gear" title="设置">⚙️</button>`;
    $('#gear').onclick = openSettings;
  }

  // ---------------- router ----------------
  const PAGES = { today: renderToday, tree: renderTree, journal: renderJournal, library: renderLibrary, briefing: renderBriefing, weekly: renderWeekly, stats: renderStats };
  function route() {
    const p = (location.hash || '#today').slice(1).split('/')[0];
    const fn = PAGES[p] || renderToday;
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.p === (PAGES[p] ? p : 'today')));
    $('#app').innerHTML = '';
    fn();
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);

  // ================================================================
  // TODAY
  // ================================================================
  let openStep = null;
  function renderToday() {
    const log = todayLog();
    const quote = D.quotes[(parse(TODAY).getTime() / 864e5 | 0) % D.quotes.length];
    let html = `<div class="page"><div class="quote mono">「${esc(quote)}」</div>`;

    if (!S.placement.done && !S.placement.dismissed) {
      html += `<div class="banner glass"><div class="e">🧭</div><div class="t"><b>第一次来？先做定级测试</b><div class="mute small">约 10 分钟 · 已会的节点直接点亮，每日课程会自动跳过它们</div></div>
        <button class="btn primary" data-act="placement">开始定级</button><button class="btn ghost sm" data-act="dismissPlacement">以后再说</button></div>`;
    }
    if (!log) {
      html += `<div class="glass locked-page"><div class="e">🌌</div><h2>前 ${TOTAL_DAYS} 天的课程都学完了</h2>
        <p class="mute">v2 会由每周定时任务自动生成新课程。现在可以去技能树挑战更高掌握度。</p>
        <div class="feat"><a class="btn primary" href="#tree">去技能树</a><a class="btn" href="#journal">回顾笔记</a></div></div>`;
      html += heatmapHTML() + '</div>';
      $('#app').innerHTML = html; bindToday(); return;
    }
    const d = dayObj(log.day), wk = weekById[d.week], node = nodeById[d.node], lc = layerById[node.layer].color;
    if (log.skippedNow && log.skippedNow.length) {
      html += `<div class="banner glass" style="border-color:rgba(52,211,153,.4);background:rgba(52,211,153,.07)"><div class="e">⏭️</div><div class="t"><b>已为你跳过 ${log.skippedNow.length} 天课程</b><div class="mute small">${log.skippedNow.map(n => 'Day ' + n + ' · ' + esc(dayObj(n).card.title)).join('　')} —— 对应节点你已掌握到 ③ 应用</div></div></div>`;
    }
    const doneN = ['card', 'reading', 'quiz', 'note'].filter(s => log.steps[s]).length;
    html += `<div class="topicbar glass" style="--wk:${wk.color}">
      <div><div class="small mute mono">第 ${d.week} 周 · Day ${d.day} / ${TOTAL_DAYS}${d.review ? ' · 周复习日' : ''}</div><h2>${esc(wk.title)}</h2><div class="goal">${esc(wk.goal)}</div></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="chip" style="border-color:${lc}88">🌌 ${esc(node.name)} · ${MLV[mastery(node.id)].n} ${MLV[mastery(node.id)].name}</span><a class="btn sm" href="#tree/${node.id}">看节点</a></div>
    </div>
    <div class="today-grid">
      <div class="flip ${log.steps.card ? 'flipped' : ''}" id="flip" style="--nc:${lc}">
        <div class="flip-in">
          <div class="face front"><div class="k mono">TODAY'S CARD</div><h3>${esc(d.card.title)}</h3><div class="q">${esc(d.card.front)}</div><div class="hint">点击翻开 · +${XP.card} XP</div></div>
          <div class="face back"><h4>${esc(d.card.title)}</h4><ul>${d.card.back.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
            <div class="foot"><span class="fresh ${freshOf(d).cls}">${freshOf(d).label}</span><span class="chip">${FRESH_NAME[d.card.fresh]}</span><span class="chip mono">核实于 ${d.card.verified}</span></div></div>
        </div>
      </div>
      <div>
        <div class="progress-ring glass">${ringSVG(doneN, 4)}<div><b>${log.done ? '今日已完成 🎉' : `今日进度 ${doneN} / 4`}</b><div class="mute small">${log.done ? '明天见，星星已点亮' : '做完 4 步点亮今天的星星'}</div></div></div>
        <div class="tasks">
          ${briefTaskHTML()}
          ${taskHTML('card', '🃏 概念卡', '翻开今天的卡片', XP.card, log)}
          ${taskHTML('reading', '📖 精读', `${esc(d.reading.title)} · ${d.reading.minutes} min · ${'★'.repeat(d.reading.level)}${'☆'.repeat(3 - d.reading.level)}`, XP.reading, log)}
          ${taskHTML('quiz', '🎯 3 道测验', log.steps.quiz ? `答对 ${log.quizScore} / 3` : '答对 ≥ 2 题，节点升到 ① 知道', XP.quizRight * 3, log)}
          ${taskHTML('note', '✍️ 3 行笔记', '核心观点 · 关联概念 · 能用在哪（可加费曼解释）', XP.note, log)}
        </div>
      </div>
    </div>
    <div id="panel"></div>
    ${classicHTML()}
    ${heatmapHTML()}</div>`;
    $('#app').innerHTML = html;
    bindToday(d, log);
    if (openStep) openPanel(openStep, d, log);
  }
  function latestBrief() { const ks = Object.keys(D.briefings || {}).filter(k => k <= TODAY).sort(); return ks.length ? D.briefings[ks[ks.length - 1]] : null; }
  function briefTaskHTML() {
    const b = latestBrief();
    if (!b) return '<div class="task locked"><div class="ck">⏳</div><div class="tt">📰 今日简报<small>还没有生成。每天早上定时任务会自动抓取（加分项，不影响打卡）</small></div></div>';
    const n = b.items.length, r = b.items.filter(i => S.bread[i.id]).length, all = r === n;
    const old = b.date !== TODAY ? ' · ' + b.date + ' 的简报' : '';
    return '<div class="task ' + (all ? 'done' : '') + '" data-step="brief"><div class="ck">' + (all ? '✓' : '') + '</div><div class="tt">📰 今日简报 <span class="chip" style="margin-left:4px">加分项</span><small>' + n + ' 条 · 已读 ' + r + old + '</small></div><em>' + (all ? '✓' : '+' + XP.brief + '/条') + '</em></div>';
  }
  function classicHTML() {
    const x = classicOfDay(); if (!x) return '';
    return '<div class="glass" id="classic" style="margin-top:18px;padding:16px 18px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap"><b>⭐ 今日一篇' + (isRecent(x) ? '新作' : '经典') + ' <span class="chip" style="margin-left:4px">加分项</span>' + (isRecent(x) ? '' : ' <span class="mute small" style="font-weight:400">近一年的文章你都读完了，来一篇原理仍然有效的老经典</span>') + '</b><a class="btn sm" href="#library">📚 去文库 →</a></div>' + libItemHTML(x, { compact: true }) + '</div>';
  }
  function sideLibHTML(id) {
    const xs = LIB.filter(x => x.nodes.includes(id) && !x.retired).sort((a, b) => (a.nodes[0] === id ? 0 : 1) - (b.nodes[0] === id ? 0 : 1) || a.tier - b.tier || b.heat - a.heat);
    if (!xs.length) return '';
    const must = nodeMust(id), done = must.filter(x => libRead(x.id)).length;
    return '<div style="margin-top:16px"><b class="small">📚 文库 · 必读 ' + done + '/' + must.length + (nodeMustDone(id) ? ' ✓ 挑战奖励翻倍' : '') + '</b>'
      + xs.slice(0, 8).map(x => '<div class="side-lib"><span class="pill ' + TIER[x.tier].cls + '">' + TIER[x.tier].n + '</span><a href="' + esc(x.url) + '" target="_blank" rel="noopener" data-lopen="' + x.id + '">' + esc(x.title) + '</a>' + (getGuide(x) ? '<button class="btn sm outline-btn" data-lguide="' + x.id + '" title="打开中文提纲">📖</button>' : '') + (libRead(x.id) ? '<span style="color:var(--ok)">✓</span>' : '<button class="btn sm" data-lread="' + x.id + '">+' + TIER[x.tier].xp + '</button>') + '</div>').join('')
      + (xs.length > 8 ? '<a class="small" href="#library" style="color:var(--c2)">… 还有 ' + (xs.length - 8) + ' 篇，去文库看</a>' : '') + '</div>';
  }
  function taskHTML(step, title, sub, xp, log) {
    return `<div class="task ${log.steps[step] ? 'done' : ''}" data-step="${step}"><div class="ck">${log.steps[step] ? '✓' : ''}</div><div class="tt">${title}<small>${sub}</small></div><em>${log.steps[step] ? '✓' : '+' + xp}</em></div>`;
  }
  function ringSVG(n, t) {
    const r = 22, c = 2 * Math.PI * r, off = c * (1 - n / t);
    return `<svg width="56" height="56" viewBox="0 0 56 56"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
      <circle cx="28" cy="28" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>
      <circle cx="28" cy="28" r="${r}" fill="none" stroke="url(#rg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 28 28)" style="transition:stroke-dashoffset .8s"/>
      <text x="28" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#e8eaf6">${n}/${t}</text></svg>`;
  }
  function bindToday(d, log) {
    $$('[data-act="placement"]').forEach(b => b.onclick = startPlacement);
    $$('[data-act="dismissPlacement"]').forEach(b => b.onclick = () => { S.placement.dismissed = true; save(); renderToday(); });
    const cl = $('#classic'); if (cl) bindLib(cl, () => renderToday());
    if (!d) return;
    const flip = $('#flip');
    flip.onmousemove = e => { const r = flip.getBoundingClientRect(); flip.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); flip.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); };
    flip.onclick = e => {
      flip.classList.toggle('flipped');
      if (!log.steps.card) { log.steps.card = true; addXP(XP.card, e); checkDayDone(log); setTimeout(() => refreshTasks(d, log), 850); }
      openPanel('card', d, log);
    };
    $$('.task[data-step]').forEach(t => t.onclick = () => {
      const s = t.dataset.step;
      if (s === 'card') { flip.click(); return; }
      if (s === 'brief' && !latestBrief()) return;
      openPanel(s, d, log);
    });
  }
  function refreshTasks(d, log) {
    // re-render only the right column to keep animations smooth
    const keepPanel = openStep;
    renderToday(); openStep = keepPanel;
  }
  function openPanel(step, d, log) {
    openStep = step;
    const p = $('#panel'); if (!p) return;
    $$('.task[data-step]').forEach(t => t.style.borderColor = t.dataset.step === step ? 'rgba(34,211,238,.6)' : '');
    if (step === 'card') {
      const f = freshOf(d);
      p.innerHTML = `<div class="panel glass"><h3>🃏 ${esc(d.card.title)}</h3>
        <div class="reading-meta"><span class="fresh ${f.cls}">${f.label}</span><span class="chip">${FRESH_NAME[d.card.fresh]} · 保鲜 ${HALF[d.card.fresh]} 个月</span><span class="chip mono">发布 ${d.card.published}</span><span class="chip mono">核实 ${d.card.verified}</span></div>
        ${d.card.thenNow ? `<div class="tvn glass"><div class="then"><h5>THEN</h5>🕰️ ${esc(d.card.thenNow.then)}</div><div class="now"><h5>NOW</h5>✅ ${esc(d.card.thenNow.now)}</div><div class="lesson" style="padding:12px 18px"><h5>LESSON</h5>${esc(d.card.thenNow.lesson)}</div></div>` : ''}
        <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="flag">${S.flags[d.day] ? '✓ 已标记过时' : '🚩 这条过时了'}</button></div></div>`;
      $('#flag').onclick = () => { S.flags[d.day] = !S.flags[d.day]; save(); FX.toast(S.flags[d.day] ? '已标记为需复核，v2 的周日任务会优先查证' : '已取消标记'); openStep = 'card'; renderToday(); };
    }
    if (step === 'brief') {
      const b = latestBrief(); if (!b) return;
      p.innerHTML = '<div class="panel glass"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3>📰 ' + esc(b.headline || '今日简报') + '</h3><a class="btn sm" href="#briefing">全部简报 →</a></div>'
        + '<p class="mute small" style="margin-bottom:12px">' + b.date + ' · ' + esc(b.focus || '') + '</p>' + b.items.map(briefItemHTML).join('') + '</div>';
      bindBriefItems(p, () => renderToday());
      return;
    }
    if (step === 'reading') {
      const r = d.reading;
      p.innerHTML = `<div class="panel glass"><h3>📖 ${esc(r.title)}</h3>
        <div class="reading-meta"><span class="chip">${esc(r.source)}</span><span class="chip">⏱ ${r.minutes} min</span><span class="chip">难度 ${'★'.repeat(r.level)}${'☆'.repeat(3 - r.level)}</span></div>
        <div class="why">💡 ${esc(r.why)}</div>
        ${(r.classic || []).length ? `<div class="classic small"><b>📜 经典出处（可选）</b>${r.classic.map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)} <span class="mono mute">${esc(c.year)}</span> ↗</a>`).join("")}</div>` : ""}
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">打开原文 ↗</a>
        <button class="btn primary" id="readDone" ${log.steps.reading ? 'disabled' : ''}>${log.steps.reading ? '✓ 已读完' : '✓ 读完了 +' + XP.reading}</button></div></div>`;
      $('#readDone').onclick = e => { log.steps.reading = true; addXP(XP.reading, e); checkDayDone(log); refreshTasks(d, log); };
    }
    if (step === 'quiz') {
      if (log.steps.quiz) {
        p.innerHTML = `<div class="panel glass"><h3>🎯 今日测验已完成</h3><p class="mute">答对 ${log.quizScore} / 3。下面是题目回顾：</p>${d.quiz.map((q, i) => `<div style="margin-top:12px"><b>${i + 1}. ${esc(q.q)}</b><div class="explain r">✓ ${esc(q.o[q.a])} —— ${esc(q.e)}</div></div>`).join('')}</div>`;
        return;
      }
      p.innerHTML = `<div class="panel glass"><div id="qbox" class="qwrap"></div></div>`;
      runQuiz($('#qbox'), d.quiz, {
        title: '今日测验',
        onRight: e => addXP(XP.quizRight, e),
        onDone: score => {
          log.steps.quiz = true; log.quizScore = score;
          if (score >= 2 && raise(d.node, 1)) FX.toast(`🌌 ${nodeById[d.node].name} 升到 ① 知道`);
          save(); checkDayDone(log); setTimeout(() => refreshTasks(d, log), 900);
        }
      });
    }
    if (step === 'note') {
      const ex = S.notes.find(n => n.date === TODAY && n.day === d.day) || {};
      p.innerHTML = `<div class="panel glass"><h3>✍️ 3 行笔记 <span class="mute small">· ${esc(d.card.title)}</span></h3>
        <label class="f">💡 核心观点是什么</label><textarea id="n1" rows="2">${esc(ex.core)}</textarea>
        <label class="f">🔗 和我已知的哪个概念有关</label><textarea id="n2" rows="2">${esc(ex.link)}</textarea>
        <label class="f">🛠️ 能用在我工作的哪里</label><textarea id="n3" rows="2">${esc(ex.use)}</textarea>
        <label class="f">🎓 （可选）费曼解释：用大白话讲给新人听 · ≥ 40 字可把节点升到 ② 理解 · +${XP.feynman} XP</label><textarea id="n4" rows="3">${esc(ex.feynman)}</textarea>
        <div style="margin-top:14px;display:flex;gap:10px;align-items:center"><button class="btn primary" id="saveNote">保存笔记</button><span class="mute small" id="nmsg"></span></div></div>`;
      $('#saveNote').onclick = e => {
        const core = $('#n1').value.trim(), link = $('#n2').value.trim(), use = $('#n3').value.trim(), fey = $('#n4').value.trim();
        if (!core) { $('#nmsg').textContent = '至少写下核心观点'; return; }
        const had = !!log.steps.note, hadFey = !!(ex.feynman && ex.feynman.length >= 40);
        upsertNote({ id: ex.id, date: TODAY, day: d.day, node: d.node, title: d.card.title, core, link, use, feynman: fey });
        if (!had) { log.steps.note = true; addXP(XP.note, e); }
        if (fey.length >= 40 && !hadFey) { addXP(XP.feynman, e); if (raise(d.node, 2)) FX.toast(`🌌 ${nodeById[d.node].name} 升到 ② 理解`); }
        save(); checkDayDone(log); FX.toast('📓 笔记已保存'); refreshTasks(d, log);
      };
    }
  }
  function upsertNote(n) {
    n.updatedAt = Date.now();
    if (n.id) { const i = S.notes.findIndex(x => x.id === n.id); if (i >= 0) S.notes[i] = { ...S.notes[i], ...n }; }
    else S.notes.push({ ...n, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
    save();
  }
  function checkDayDone(log) {
    if (log.done || !['card', 'reading', 'quiz', 'note'].every(s => log.steps[s])) return;
    log.done = true;
    if (!S.completed.includes(log.day)) S.completed.push(log.day);
    // auto-use streak freezes for small gaps
    const prev = Object.keys(S.days).filter(k => k < TODAY && isDone(k)).sort().pop();
    let used = 0;
    if (prev) {
      const gap = []; let g = addDays(prev, 1); while (g < TODAY) { if (!S.frozen.includes(g)) gap.push(g); g = addDays(g, 1); }
      if (gap.length && gap.length <= freezesLeft()) { S.frozen.push(...gap); used = gap.length; }
    }
    save();
    setTimeout(() => settle(log, used), 500);
  }
  function settle(log, used) {
    renderMe();
    const r = RANKS[rankOf(S.xp)];
    FX.burst(innerWidth / 2, innerHeight / 3, 140, true);
    openModal(`<div class="settle"><div class="big">🌟</div><h2>今天的星星点亮了</h2><p class="mute">Day ${log.day} · ${esc(dayObj(log.day).card.title)}</p>
      <div class="gain"><div class="glass"><b style="color:var(--c5)">+${log.xp}</b><span class="mute small">今日 XP</span></div>
      <div class="glass"><b>🔥 ${streak()}</b><span class="mute small">连续天数</span></div>
      <div class="glass"><b style="color:${r.c};font-size:18px">${r.title}</b><span class="mute small">${r.lv}</span></div></div>
      ${used ? `<div class="levelup">🎟️ 自动使用了 ${used} 张免签卡，连续天数没有断</div><br>` : ''}
      <button class="btn primary" data-close>明天见 ✦</button></div>`);
  }

  // ---------------- heatmap ----------------
  function heatmapHTML() {
    const weeks = 20, end = parse(TODAY);
    // columns are weeks starting Monday, last column = this week
    const s = new Date(end); s.setDate(s.getDate() - ((end.getDay() + 6) % 7) - (weeks - 1) * 7);
    let cells = '', total = 0;
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(s); d.setDate(s.getDate() + i); const k = key(d);
      if (k > TODAY) { cells += `<i style="opacity:.25"></i>`; continue; }
      const log = S.days[k]; const xp = log ? log.xp || 0 : 0; if (log && log.done) total++;
      const lv = !xp ? '' : xp < 40 ? 'l1' : xp < 80 ? 'l2' : xp < 120 ? 'l3' : 'l4';
      cells += `<i class="${lv} ${S.frozen.includes(k) && !xp ? 'frz' : ''} ${k === TODAY ? 'today' : ''}" title="${k}${xp ? ' · ' + xp + ' XP' : ''}${S.frozen.includes(k) ? ' · 免签' : ''}"></i>`;
    }
    return `<div class="heat-wrap glass"><div class="heat-head"><b>✦ 星光记录 · 近 ${weeks} 周</b><span class="mute">已点亮 ${total} 天 · 本月免签卡剩 ${freezesLeft()} 张 🎟️</span></div><div class="heat">${cells}</div></div>`;
  }

  // ================================================================
  // QUIZ ENGINE
  // ================================================================
  function runQuiz(box, qs, opt) {
    let i = 0, score = 0; const res = [];
    function draw() {
      const q = qs[i];
      box.innerHTML = `<div class="qhead"><span>${esc(opt.title)}${opt.subtitle ? ' · ' + esc(opt.subtitle(i)) : ''}</span><span class="qdots">${qs.map((_, j) => `<i class="${res[j] === true ? 'r' : res[j] === false ? 'w' : j === i ? 'c' : ''}"></i>`).join('')}</span></div>
        <div class="qtext">${esc(q.q)}</div>
        <div class="opts">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><b>${'ABCD'[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>
        <div id="qex"></div>${opt.extraBtn ? '<div style="margin-top:12px">' + opt.extraBtn(i) + '</div>' : ''}`;
      opt.bindExtra && opt.bindExtra();
      $$('.opt', box).forEach(b => b.onclick = e => {
        const j = +b.dataset.j, ok = j === q.a;
        $$('.opt', box).forEach(x => x.disabled = true);
        b.classList.add(ok ? 'right' : 'wrong'); $$('.opt', box)[q.a].classList.add('right');
        res[i] = ok; if (ok) { score++; opt.onRight && opt.onRight(e); FX.burst(e.clientX, e.clientY, 24); }
        opt.onAnswer && opt.onAnswer(i, ok);
        const last = i === qs.length - 1 || (opt.stopEarly && opt.stopEarly(i, ok));
        $('#qex', box).innerHTML = `<div class="explain ${ok ? 'r' : 'w'}">${ok ? '✓ 正确' : '✗ 正确答案是 ' + 'ABCD'[q.a]} —— ${esc(q.e)}</div>
          <div style="margin-top:12px;display:flex;gap:8px"><button class="btn primary" id="qnext">${last ? '完成' : '下一题 →'}</button></div>`;
        $('#qnext', box).onclick = () => { if (last) opt.onDone(score, res); else { i++; draw(); } };
      });
    }
    draw();
  }

  // ---------------- placement test ----------------
  function startPlacement() {
    // sequence: per node, Q1; if right, Q2. Option to skip the rest of a layer.
    const order = D.nodes.slice();
    let ni = 0, stage = 0; const got = {};
    openModal(`<h2 style="margin-bottom:4px">🧭 定级测试</h2><p class="mute small" style="margin-bottom:16px">每个节点 1–2 题：两题全对 → ③ 应用 · 对一题 → ① 知道。只会升级，不会降级。</p><div id="pbox" class="qwrap"></div>`);
    function next() {
      if (ni >= order.length) return finish();
      const n = order[ni], L = layerById[n.layer];
      const q = n.quiz[stage];
      runQuiz($('#pbox'), [q], {
        title: `${L.id} · ${L.name}`, subtitle: () => `${n.name}（${ni + 1}/${order.length}）`,
        extraBtn: () => `<button class="btn ghost sm" id="skipLayer">这一层都不会，跳过</button>`,
        bindExtra: () => { const b = $('#skipLayer'); if (b) b.onclick = () => { while (ni < order.length && order[ni].layer === n.layer) ni++; stage = 0; next(); }; },
        onDone: (score) => {
          got[n.id] = (got[n.id] || 0) + score;
          if (stage === 0 && score === 1) { stage = 1; }
          else { stage = 0; ni++; }
          next();
        }
      });
    }
    function finish() {
      const up = [];
      for (const [id, s] of Object.entries(got)) { const lv = s >= 2 ? 3 : s === 1 ? 1 : 0; if (lv && raise(id, lv)) up.push([id, lv]); }
      S.placement.done = true;
      // re-pick today's lesson if it hasn't been started
      const log = S.days[TODAY];
      if (log && !Object.keys(log.steps).length) log.day = null;
      save();
      FX.burst(null, null, 160, true);
      $('#modalBox').innerHTML = `<div class="settle"><div class="big">🌌</div><h2>定级完成，点亮了 ${up.length} 颗星</h2>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px 0">${up.map(([id, lv]) => `<span class="chip" style="border-color:${layerById[nodeById[id].layer].color}">${MLV[lv].n} ${esc(nodeById[id].name)}</span>`).join('') || '<span class="mute">没关系，从第一颗星开始</span>'}</div>
        <p class="mute small">已掌握到 ③ 的节点，每日课程会自动跳过。</p><br><a class="btn primary" href="#tree" data-close>去看我的星图</a></div>`;
      bindClose(); renderMe();
    }
    next();
  }

  // ---------------- node challenge ----------------
  function startChallenge(id) {
    const n = nodeById[id];
    openModal(`<h2 style="margin-bottom:4px">⚔️ 挑战跳级 · ${esc(n.name)}</h2><p class="mute small" style="margin-bottom:16px">3 题全对 → 直接升到 ③ 应用 · +${XP.challenge * (nodeMustDone(id) ? 2 : 1)} XP${nodeMustDone(id) ? '（📚✓ 必读读完，奖励翻倍）' : ''}</p><div id="cbox" class="qwrap"></div>`);
    runQuiz($('#cbox'), n.quiz, {
      title: n.name,
      onDone: (score, res) => {
        if (score === n.quiz.length) {
          raise(id, 3); addXP(XP.challenge * (nodeMustDone(id) ? 2 : 1)); FX.burst(null, null, 160, true);
          $('#modalBox').innerHTML = `<div class="settle"><div class="big">⚔️</div><h2>挑战成功！</h2><p class="mute">${esc(n.name)} 已升到 ③ 应用，切换到"只看增量"模式</p><br><button class="btn primary" data-close>好</button></div>`;
        } else {
          const miss = n.quiz.filter((_, i) => !res[i]);
          const rel = D.days.filter(d => d.node === id);
          $('#modalBox').innerHTML = `<div class="settle"><div class="big">🎯</div><h2>答对 ${score} / ${n.quiz.length}，补补盲点</h2></div>
            ${miss.map(q => `<div class="explain w" style="margin-top:10px"><b>${esc(q.q)}</b><br>✓ ${esc(q.o[q.a])} —— ${esc(q.e)}</div>`).join('')}
            ${rel.length ? `<p class="mute small" style="margin-top:14px">相关课程：${rel.map(d => `Day ${d.day} · ${esc(d.card.title)}`).join('　')}</p>` : ''}
            <div style="text-align:center;margin-top:18px"><button class="btn primary" data-close>知道了</button></div>`;
        }
        bindClose(); if (location.hash.startsWith('#tree')) renderTree();
      }
    });
  }

  // ================================================================
  // SKILL TREE
  // ================================================================
  let selNode = null;
  function renderTree() {
    const parts = location.hash.split('/'); if (parts[1] && nodeById[parts[1]]) selNode = parts[1];
    const todayNode = S.days[TODAY] && S.days[TODAY].day ? dayObj(S.days[TODAY].day).node : null;
    const bars = D.layers.map(L => {
      const ns = D.nodes.filter(n => n.layer === L.id); const pct = ns.reduce((a, n) => a + mastery(n.id), 0) / (ns.length * 4) * 100;
      return `<div class="lb glass"><b style="color:${L.color}">${L.id === 'R' ? '🔬' : L.id}</b> ${L.name}<div class="bar"><i style="width:${pct}%;background:${L.color}"></i></div></div>`;
    }).join('');
    $('#app').innerHTML = `<div class="page">
      <div style="display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;margin-bottom:14px">
        <div><div class="section-title">🌌 技能星图</div><div class="sub" style="margin:0">Engineer 路线 · Evals 前置 · 点击节点查看详情 · 亮度 = 掌握度</div></div>
        <div style="display:flex;gap:8px"><button class="btn" id="ptest">🧭 ${S.placement.done ? '重新定级' : '定级测试'}</button></div></div>
      <div class="layer-bars">${bars}</div>
      <div class="tree-layout"><div class="tree-box glass"><svg id="treeSvg" viewBox="0 0 1100 640"></svg>
        <div class="tree-legend" style="padding:0 10px 8px">
          <span class="chip"><svg width="16" height="16"><circle cx="8" cy="8" r="6" fill="none" stroke="#fff" stroke-width="2.5"/></svg>必学</span>
          <span class="chip"><svg width="16" height="16"><circle cx="8" cy="8" r="6" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 2"/></svg>推荐</span>
          <span class="chip"><svg width="16" height="16"><circle cx="8" cy="8" r="6" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="1 3"/></svg>可选</span>
          <span class="chip">○ 未开始</span><span class="chip">① 知道</span><span class="chip">② 理解</span><span class="chip">③ 应用</span><span class="chip">✦ ④ 创造</span><span class="chip">◎ 今日课程</span></div></div>
        <div class="side glass" id="side"></div></div></div>`;
    $('#ptest').onclick = startPlacement;
    drawTree(todayNode);
    renderSide();
  }
  function drawTree(todayNode) {
    const svg = $('#treeSvg'), NS = 'http://www.w3.org/2000/svg';
    const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
    const defs = el('defs', {}); const f = el('filter', { id: 'glow', x: '-80%', y: '-80%', width: '260%', height: '260%' }, defs);
    el('feGaussianBlur', { stdDeviation: '5', result: 'b' }, f); const fm = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);
    const main = D.layers.filter(l => l.id !== 'R'), colW = 1100 / main.length, pos = {};
    main.forEach((L, li) => {
      const x = colW * li + colW / 2;
      el('rect', { x: colW * li + 8, y: 16, width: colW - 16, height: 450, rx: 16, fill: L.color, 'fill-opacity': .05, stroke: L.color, 'stroke-opacity': .2 });
      el('text', { x, y: 42, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: L.color }).textContent = `${L.id} · ${L.name}`;
      const ns = D.nodes.filter(n => n.layer === L.id);
      ns.forEach((n, i) => pos[n.id] = { x, y: 80 + (i + .5) * (370 / ns.length) });
    });
    const R = layerById.R, rn = D.nodes.filter(n => n.layer === 'R');
    el('rect', { x: 8, y: 490, width: 1084, height: 136, rx: 16, fill: R.color, 'fill-opacity': .05, stroke: R.color, 'stroke-opacity': .3, 'stroke-dasharray': '6 6' });
    el('text', { x: 24, y: 514, 'font-size': 13, 'font-weight': 700, fill: R.color }).textContent = '🔬 研究前沿 · 贯穿各层';
    rn.forEach((n, i) => pos[n.id] = { x: 170 + i * 255, y: 566 });
    const eg = el('g', {});
    D.nodes.forEach(n => n.deps.forEach(dep => {
      const p = pos[dep], q = pos[n.id]; if (!p || !q) return;
      const lit = mastery(dep) >= 1 && mastery(n.id) >= 1;
      const d = p.x === q.x ? `M${p.x},${p.y} C${p.x + 70},${p.y} ${q.x + 70},${q.y} ${q.x},${q.y}` : `M${p.x},${p.y} C${(p.x + q.x) / 2},${p.y} ${(p.x + q.x) / 2},${q.y} ${q.x},${q.y}`;
      el('path', { d, fill: 'none', stroke: lit ? layerById[n.layer].color : 'rgba(160,175,255,.22)', 'stroke-opacity': lit ? .7 : 1, 'stroke-width': lit ? 2 : 1.4 }, eg);
    }));
    const dash = { 1: '', 2: '5 3', 3: '1.5 4' }, glyph = ['○', '①', '②', '③', '✦'], tierName = { 1: '必学', 2: '推荐', 3: '可选' };
    const tip = $('#tip');
    D.nodes.forEach(n => {
      const p = pos[n.id], c = layerById[n.layer].color, m = mastery(n.id);
      const g = el('g', { class: 'node' + (selNode === n.id ? ' sel' : ''), transform: `translate(${p.x},${p.y})` });
      if (m >= 3) { const h = el('circle', { r: 26, fill: c, opacity: m === 4 ? .3 : .16 }, g); el('animate', { attributeName: 'r', values: '22;32;22', dur: m === 4 ? '1.8s' : '2.8s', repeatCount: 'indefinite' }, h); }
      if (n.id === todayNode) { const t = el('circle', { r: 30, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '3 4', opacity: .8 }, g); el('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0', to: '360', dur: '8s', repeatCount: 'indefinite' }, t); }
      el('circle', { class: 'ring', r: 25, fill: 'none', stroke: c, opacity: 0 }, g);
      const core = el('circle', { class: 'core', r: 20, fill: c, 'fill-opacity': [.1, .3, .5, .8, 1][m], stroke: c, 'stroke-width': 2.5, 'stroke-dasharray': dash[n.tier] }, g);
      if (m >= 1) core.setAttribute('filter', 'url(#glow)');
      el('text', { y: 5, 'text-anchor': 'middle', 'font-size': 14, fill: m >= 3 ? '#081018' : '#dfe2f5', 'font-weight': 800 }, g).textContent = glyph[m];
      el('text', { y: 40, 'text-anchor': 'middle' }, g).textContent = n.name + (nodeMustDone(n.id) ? ' 📚✓' : '');
      g.onmousemove = e => { tip.style.opacity = 1; tip.style.left = e.clientX + 16 + 'px'; tip.style.top = e.clientY + 12 + 'px'; tip.innerHTML = `<b style="color:${c}">${esc(n.name)}</b><br><span class="mute">${layerById[n.layer].name} · ${tierName[n.tier]} · ${MLV[m].n} ${MLV[m].name}</span><br>${esc(n.desc)}`; };
      g.onmouseleave = () => tip.style.opacity = 0;
      g.onclick = () => { selNode = n.id; tip.style.opacity = 0; history.replaceState(null, '', '#tree/' + n.id); $$('.node', svg).forEach(x => x.classList.remove('sel')); g.classList.add('sel'); renderSide(); };
    });
  }
  function renderSide() {
    const side = $('#side');
    if (!selNode) {
      const tot = D.nodes.length, lit = D.nodes.filter(n => mastery(n.id) >= 1).length, app = D.nodes.filter(n => mastery(n.id) >= 3).length;
      side.innerHTML = `<div class="mono small mute">OVERVIEW</div><h3>你的星图</h3>
        <div class="kpis" style="grid-template-columns:1fr 1fr;margin:14px 0"><div class="kpi glass"><b style="color:var(--c2)">${lit}</b><span>已点亮 / ${tot}</span></div><div class="kpi glass"><b style="color:var(--c3)">${app}</b><span>掌握到 ③ 以上</span></div></div>
        <p class="mute small">👈 点击任意节点：查看内容、挑战跳级、提交费曼解释 / 练习 / 项目来升级。</p>`;
      return;
    }
    const n = nodeById[selNode], L = layerById[n.layer], m = mastery(n.id);
    const rel = D.days.filter(d => d.node === n.id);
    side.style.setProperty('--nc', L.color);
    side.innerHTML = `<div class="mono small" style="color:${L.color}">${L.id} · ${L.name}</div><h3>${esc(n.name)}</h3>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px"><span class="chip">${{ 1: '必学', 2: '推荐', 3: '可选' }[n.tier]}</span>${m >= 3 ? '<span class="chip" style="border-color:var(--cr)">🔁 只看增量模式</span>' : ''}</div>
      <p style="font-size:14px">${esc(n.desc)}</p>
      <div class="mlevels">${[1, 2, 3, 4].map(lv => `<div class="ml ${m >= lv ? 'got' : ''}"><div class="n">${MLV[lv].n}</div><div class="d"><b>${MLV[lv].name}</b><small>${lv === 3 ? esc(n.practice) : lv === 4 ? esc(n.project) : MLV[lv].how}</small></div>${actBtn(lv, m)}</div>`).join('')}</div>
      ${m < 3 ? `<button class="btn primary" style="width:100%;justify-content:center" id="chal">⚔️ 我会了，挑战跳级（3 题）</button>` : ''}
      ${rel.length ? `<div style="margin-top:16px"><b class="small">📚 相关课程卡</b>${rel.map(d => { const f = freshOf(d); return `<div style="display:flex;justify-content:space-between;gap:6px;margin-top:6px;font-size:13px"><span>Day ${d.day} · ${esc(d.card.title)}</span><span class="fresh ${f.cls}" title="${f.label}">${f.label.split(' ')[0]}</span></div>`; }).join('')}</div>` : ''}
      ${sideLibHTML(n.id)}
      <div style="margin-top:16px"><b class="small">📎 出处</b><ul class="refs">${n.refs.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>`;
    const c = $('#chal'); if (c) c.onclick = () => startChallenge(n.id);
    bindLib(side, renderSide);
    $$('[data-lv]', side).forEach(b => b.onclick = () => evidence(n.id, +b.dataset.lv));
  }
  function actBtn(lv, m) {
    if (m >= lv) return '<span style="color:var(--ok)">✓</span>';
    if (lv === 1) return '';
    return `<button class="btn sm" data-lv="${lv}">${lv === 2 ? '写解释' : '提交'}</button>`;
  }
  function evidence(id, lv) {
    const n = nodeById[id];
    const cfg = { 2: { t: '🎓 费曼解释', p: '用大白话把「' + n.name + '」讲给一个新人听（≥ 40 字）', min: 40, xp: XP.feynman },
      3: { t: '💻 节点练习', p: n.practice + '\n\n简单写下你做了什么、发现了什么（≥ 15 字）', min: 15, xp: XP.practice },
      4: { t: '🛠️ 实践项目', p: n.project + '\n\n写下项目内容、链接或成果（≥ 20 字）', min: 20, xp: XP.project } }[lv];
    openModal(`<h2>${cfg.t} · ${esc(n.name)}</h2><p class="mute small" style="white-space:pre-line;margin:8px 0 12px">${esc(cfg.p)}</p>
      <textarea id="ev" rows="6"></textarea><div style="margin-top:12px;display:flex;gap:10px;align-items:center"><button class="btn primary" id="evok">提交 +${cfg.xp} XP</button><span class="mute small" id="evmsg"></span></div>`);
    $('#evok').onclick = e => {
      const v = $('#ev').value.trim();
      if (v.length < cfg.min) { $('#evmsg').textContent = `再多写一点（${v.length}/${cfg.min}）`; return; }
      upsertNote({ date: TODAY, day: null, node: id, title: `${cfg.t.slice(2)} · ${n.name}`, core: lv === 2 ? '' : v, link: '', use: '', feynman: lv === 2 ? v : '', kind: lv });
      raise(id, lv); addXP(cfg.xp, e); FX.burst(e.clientX, e.clientY, 90, true);
      closeModal(); FX.toast(`🌌 ${n.name} 升到 ${MLV[lv].n} ${MLV[lv].name}`); renderTree();
    };
  }

  // ================================================================
  // JOURNAL
  // ================================================================
  function renderJournal() {
    const opts = D.nodes.filter(n => S.notes.some(x => x.node === n.id)).map(n => `<option value="${n.id}">${esc(n.name)}</option>`).join('');
    $('#app').innerHTML = `<div class="page"><div class="section-title">📓 笔记</div><div class="sub">三栏笔记 + 费曼解释 · 共 ${S.notes.length} 条</div>
      <div class="j-tools"><input type="search" id="q" placeholder="🔍 搜索笔记…"><select id="fn" class="btn"><option value="">全部节点</option>${opts}</select>
      <button class="btn" id="newNote">＋ 随手记</button><button class="btn" id="exp">⬇ 导出 Markdown</button></div><div class="j-list" id="jl"></div></div>`;
    const draw = () => {
      const q = $('#q').value.trim().toLowerCase(), fn = $('#fn').value;
      const list = S.notes.slice().reverse().filter(n => (!fn || n.node === fn) && (!q || JSON.stringify(n).toLowerCase().includes(q)));
      $('#jl').innerHTML = list.length ? list.map(n => {
        const node = nodeById[n.node], c = node ? layerById[node.layer].color : '#8a90b2';
        return `<div class="entry glass tilt" style="border-top:3px solid ${c}"><div class="h"><b>${esc(n.title || '随手记')}</b><span class="mono small mute">${n.date}</span></div>
          <div style="margin-bottom:8px">${node ? `<span class="chip" style="border-color:${c}88">${esc(node.name)}</span>` : ''}${n.day ? ` <span class="chip">Day ${n.day}</span>` : ''}</div>
          ${n.core ? `<div class="row"><span>💡</span><span>${esc(n.core)}</span></div>` : ''}${n.link ? `<div class="row"><span>🔗</span><span>${esc(n.link)}</span></div>` : ''}${n.use ? `<div class="row"><span>🛠️</span><span>${esc(n.use)}</span></div>` : ''}
          ${n.feynman ? `<div class="fey">🎓 ${esc(n.feynman)}</div>` : ''}
          <div style="margin-top:10px;text-align:right"><button class="btn sm ghost" data-del="${n.id}">删除</button></div></div>`;
      }).join('') : `<div class="empty" style="grid-column:1/-1"><div class="e">📓</div>还没有笔记。完成今天的 3 行笔记，第一条就会出现在这里。</div>`;
      $$('[data-del]').forEach(b => b.onclick = () => { if (confirm('删除这条笔记？')) { S.notes = S.notes.filter(x => x.id !== b.dataset.del); S.deleted[b.dataset.del] = Date.now(); save(); draw(); } });
    };
    $('#q').oninput = draw; $('#fn').onchange = draw; draw();
    $('#exp').onclick = exportMD;
    $('#newNote').onclick = () => {
      openModal(`<h2>＋ 随手记</h2><label class="f">标题</label><input type="text" id="t0"><label class="f">💡 核心观点</label><textarea id="t1" rows="3"></textarea><label class="f">🛠️ 能用在哪</label><textarea id="t2" rows="2"></textarea>
        <label class="f">关联节点</label><select id="t3" class="btn"><option value="">（无）</option>${D.nodes.map(n => `<option value="${n.id}">${esc(n.name)}</option>`).join('')}</select>
        <div style="margin-top:14px"><button class="btn primary" id="t4">保存</button></div>`);
      $('#t4').onclick = () => { if (!$('#t1').value.trim()) return; upsertNote({ date: TODAY, day: null, node: $('#t3').value || null, title: $('#t0').value.trim() || '随手记', core: $('#t1').value.trim(), link: '', use: $('#t2').value.trim(), feynman: '' }); closeModal(); renderJournal(); };
    };
  }
  function exportMD() {
    const md = ['# Agent Atlas 笔记', ''].concat(S.notes.slice().sort((a, b) => a.date.localeCompare(b.date)).map(n => {
      const node = nodeById[n.node];
      return [`## ${n.date} · ${n.title || '随手记'}`, node ? `> 节点：${node.name}` : '', n.core ? `- 💡 ${n.core}` : '', n.link ? `- 🔗 ${n.link}` : '', n.use ? `- 🛠️ ${n.use}` : '', n.feynman ? `\n🎓 ${n.feynman}` : '', ''].filter(Boolean).join('\n');
    })).join('\n');
    download(`agent-atlas-notes-${TODAY}.md`, md, 'text/markdown');
  }
  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ================================================================
  // LIBRARY (经典文库)
  // ================================================================
  const LIB = D.library || [], LPATHS = D.paths || [];
  const libById = Object.fromEntries(LIB.map(x => [x.id, x]));
  const TIER = { 1: { n: '必读', cls: 'must', xp: 30 }, 2: { n: '推荐', cls: 'rec', xp: 20 }, 3: { n: '延伸', cls: 'ext', xp: 10 } };
  const TYPE = { paper: '📄 论文', article: '✍️ 文章', guide: '📘 指南', talk: '🎙️ 演讲', course: '🎓 课程' };
  const tog = v => !v ? false : (typeof v === 'object' ? !!v.on : true);
  const libRead = id => !!S.lread[id];
  const libStar = id => tog(S.lstar[id]);
  const libFlag = id => tog(S.lflag[id]);
  const isNew = x => x.added && (parse(TODAY) - parse(x.added)) / 864e5 <= 14;
  function libFresh(x) {
    if (x.retired) return { cls: 'old', label: '🕰️ 已被取代' };
    if (libFlag(x.id)) return { cls: 'warn', label: '⚠️ 你标记了需复核' };
    if (x.status === 'warn') return { cls: 'warn', label: '⚠️ 需复核' };
    if (monthsSince((x.verified || x.added).slice(0, 7)) > HALF[x.fresh]) return { cls: 'warn', label: '⚠️ 过保鲜期' };
    return { cls: 'ok', label: '✅ 当前有效' };
  }
  const normYM = d => /^\d{4}-\d{2}/.test(d) ? d.slice(0, 7) : d.slice(0, 4) + '-06';
  const ageMo = x => monthsSince(normYM(x.date));
  const isRecent = x => ageMo(x) <= 12;
  function ageHTML(x) {
    const m = Math.max(0, ageMo(x));
    const t = m < 1 ? '本月' : m < 12 ? m + ' 个月前' : Math.floor(m / 12) + ' 年' + (m % 12 >= 6 ? '半' : '') + '前';
    const cls = m <= 6 ? 'a-new' : m <= 12 ? 'a-mid' : m <= 24 ? 'a-old' : 'a-older';
    return '<span class="age ' + cls + '" title="发布于 ' + esc(x.date) + '">🕐 ' + t + '</span>';
  }
  const nodeMust = id => LIB.filter(x => x.tier === 1 && x.nodes[0] === id && !x.retired);
  const nodeMustDone = id => { const m = nodeMust(id); return m.length > 0 && m.every(x => libRead(x.id)); };
  const pathDone = p => p.items.every(libRead);
  function markLibRead(id, e) {
    if (libRead(id)) return false;
    const x = libById[id]; S.lread[id] = TODAY;
    addXP(TIER[x.tier].xp, e);
    for (const p of LPATHS) if (p.items.includes(id) && pathDone(p) && !S.lpath[p.id]) {
      S.lpath[p.id] = TODAY; save(); setTimeout(() => { addXP(100); FX.burst(null, null, 160, true); FX.toast(p.emoji + ' 读完路线「' + esc(p.name) + '」+100 XP'); }, 600);
    }
    const n = x.nodes[0]; if (n && nodeMustDone(n)) setTimeout(() => FX.toast('📚✓ ' + esc(nodeById[n].name) + ' 的必读全部读完，挑战奖励翻倍'), 900);
    save(); return true;
  }
  function libItemHTML(x, opt = {}) {
    const read = libRead(x.id), f = libFresh(x), t = TIER[x.tier];
    const nodes = x.nodes.filter(id => nodeById[id]).map(id => { const n = nodeById[id]; return '<a class="chip" href="#tree/' + id + '" style="border-color:' + layerById[n.layer].color + '88;text-decoration:none">🌌 ' + esc(n.name) + '</a>'; }).join('');
    const paths = LPATHS.filter(p => p.items.includes(x.id)).map(p => '<span class="chip" style="border-color:' + p.color + '88">' + p.emoji + ' ' + esc(p.name) + ' #' + (p.items.indexOf(x.id) + 1) + '</span>').join('');
    const compact = opt.compact;
    return '<div class="bitem glass lib ' + (read ? 'read ' : '') + (f.cls === 'old' ? 'stale' : '') + '">'
      + '<div class="bi-type">' + (TYPE[x.type] || '📄').split(' ')[0] + '</div><div class="bi-body">'
      + '<div class="bi-head"><a href="' + esc(x.url) + '" target="_blank" rel="noopener" class="bi-title" data-lopen="' + x.id + '">' + esc(x.title) + ' ↗</a>'
      + '<span class="pill ' + t.cls + '">' + t.n + '</span>' + (isNew(x) ? '<span class="chip pick">🆕 新入库</span>' : '') + '<span class="lheat" title="热度">' + '🔥'.repeat(x.heat || 1) + '</span></div>'
      + '<div class="bi-meta"><span>' + esc(x.source) + '</span><span>·</span><span class="mono">' + esc(x.date) + '</span>' + ageHTML(x) + '<span class="chip">' + (TYPE[x.type] || '') + '</span><span class="fresh ' + f.cls + '">' + f.label + '</span><span class="chip">⏱ ' + x.minutes + ' min</span><span class="chip">' + '★'.repeat(x.level) + '☆'.repeat(3 - x.level) + '</span></div>'
      + '<div class="bi-sum">' + esc(x.summary) + '</div>' + (compact ? '' : '<div class="why">💡 为什么读：' + esc(x.why) + '</div>')
      + (x.retired && x.supersededBy && libById[x.supersededBy] ? '<div class="why" style="background:rgba(148,163,184,.1);color:#cbd5e1">➡️ 已被取代，改读：' + esc(libById[x.supersededBy].title) + '</div>' : '')
      + '<div class="bi-foot">' + (compact ? '' : nodes + paths) + '<span style="flex:1"></span>'
      + (getGuide(x) ? '<button class="btn sm outline-btn" data-lguide="' + x.id + '">📖 中文提纲</button>' : '')
      + '<button class="btn sm ghost" data-lprompt="' + x.id + '" title="复制 AI 精读深挖 Prompt">🤖 深挖</button>'
      + '<button class="btn sm ghost" data-lflag="' + x.id + '" title="内容过时或链接失效">' + (libFlag(x.id) ? '🚩 已标记' : '🚩') + '</button>'
      + '<button class="btn sm ghost" data-lstar="' + x.id + '">' + (libStar(x.id) ? '★ 已收藏' : '☆ 稍后读') + '</button>'
      + '<button class="btn sm ' + (read ? '' : 'primary') + '" data-lread="' + x.id + '" ' + (read ? 'disabled' : '') + '>' + (read ? '✓ 已读' : '✓ 读过了 +' + t.xp) + '</button></div></div></div>';
  }
  function bindLib(root, redraw) {
    $$('[data-lread]', root).forEach(b => b.onclick = e => { if (markLibRead(b.dataset.lread, e)) redraw(); });
    $$('[data-lopen]', root).forEach(a => a.addEventListener('click', e => { if (markLibRead(a.dataset.lopen, e)) setTimeout(redraw, 300); }));
    $$('[data-lstar]', root).forEach(b => b.onclick = () => { const id = b.dataset.lstar; S.lstar[id] = { on: !libStar(id), t: Date.now() }; save(); redraw(); });
    $$('[data-lflag]', root).forEach(b => b.onclick = () => { const id = b.dataset.lflag; const on = !libFlag(id); S.lflag[id] = { on, t: Date.now() }; save(); FX.toast(on ? '🚩 已标记，周日的文库维护会优先复核' : '已取消标记'); redraw(); });
    $$('[data-lguide]', root).forEach(b => b.onclick = () => { const x = libById[b.dataset.lguide]; if (x) openGuide(x, 'lib', redraw); });
    $$('[data-lprompt]', root).forEach(b => b.onclick = () => { const x = libById[b.dataset.lprompt]; if (x) copyDeepPrompt(x); });
  }
  // 今日一篇新作/经典：提高日期权重，先推较新的好文章（必读/推荐），读完再逐步推更早的
  function classicOfDay() {
    const log = S.days[TODAY]; const node = log && log.day ? dayObj(log.day).node : null;
    if (S.lclassic && S.lclassic.date === TODAY && libById[S.lclassic.id] && (S.lclassic.v === 3 || libRead(S.lclassic.id))) return libById[S.lclassic.id];
    const unread = LIB.filter(x => !libRead(x.id) && !x.retired), recent = unread.filter(isRecent);
    const score = x => {
      const m = Math.max(0, ageMo(x));
      const recency = m <= 12 ? 120 - m * 10 : -((m - 12) * 2);
      const tier = x.tier === 1 ? 18 : x.tier === 2 ? 10 : 0;
      const heat = (x.heat || 1) * 4;
      const rel = node && x.nodes.includes(node) ? 6 : 0;
      return recency + tier + heat + rel;
    };
    const rank = (a, b) => score(b) - score(a) || normYM(b.date).localeCompare(normYM(a.date)) || a.tier - b.tier || (b.heat || 1) - (a.heat || 1);
    const pick = recent.filter(x => x.tier <= 2).sort(rank)[0]
      || recent.sort(rank)[0]
      || unread.filter(x => x.tier <= 2).sort(rank)[0]
      || unread.sort(rank)[0];
    if (!pick) return null;
    S.lclassic = { date: TODAY, id: pick.id, v: 3 }; return pick;
  }
  let lTab = 'paths', lTier = 0, lType = '', lQ = '', lOpen = null, lSort = 'rank';
  function renderLibrary() {
    const total = LIB.length, read = LIB.filter(x => libRead(x.id)).length, must = LIB.filter(x => x.tier === 1), mustRead = must.filter(x => libRead(x.id)).length;
    const log = (D.libraryChangelog || []).slice(-1)[0];
    const tab = (k, t) => '<button class="btn sm ' + (lTab === k ? 'primary' : '') + '" data-ltab="' + k + '">' + t + '</button>';
    let body = '';
    if (lTab === 'paths') {
      body = LPATHS.map(p => {
        const n = p.items.filter(libRead).length, open = lOpen === p.id;
        const dots = p.items.map((id, i) => '<span class="st ' + (libRead(id) ? 'd' : '') + '" title="' + esc(libById[id].title) + '">' + (i + 1) + '</span>').join('<span class="ln"></span>');
        return '<div class="lpath glass" style="--c:' + p.color + '"><div class="lp-head" data-lpath="' + p.id + '"><span class="lp-e">' + p.emoji + '</span><div class="lp-t"><b>' + esc(p.name) + (S.lpath[p.id] ? ' <span class="chip" style="border-color:' + p.color + '">🏅 已完成</span>' : '') + '</b><span class="mute small">' + esc(p.desc) + '</span></div>'
          + '<div class="lp-dots">' + dots + '</div><span class="mono small mute">' + n + '/' + p.items.length + '</span><span class="mute">' + (open ? '▾' : '▸') + '</span></div>'
          + (open ? '<div class="lp-body">' + p.items.map(id => libItemHTML(libById[id])).join('') + '</div>' : '') + '</div>';
      }).join('');
    } else {
      const q = lQ.toLowerCase();
      const list = LIB.filter(x => (!lTier || x.tier === lTier) && (!lType || x.type === lType) && (lTab !== 'star' || libStar(x.id)) && (lTab !== 'unread' || !libRead(x.id)) && (lTab !== 'new' || isNew(x)) && (lTab !== 'recent' || isRecent(x)) && (lTab !== 'guide' || !!getGuide(x))
        && (!q || (x.title + x.summary + x.why + x.source).toLowerCase().includes(q)));
      if (lTab === 'nodes') {
        body = D.layers.map(L => {
          const groups = D.nodes.filter(n => n.layer === L.id).map(n => {
            const xs = list.filter(x => x.nodes[0] === n.id).sort((a, b) => a.tier - b.tier || b.heat - a.heat);
            if (!xs.length) return '';
            return '<div class="lnode"><div class="lnode-h"><a href="#tree/' + n.id + '" style="color:' + L.color + ';text-decoration:none"><b>' + esc(n.name) + '</b></a>' + (nodeMustDone(n.id) ? ' <span class="chip" style="border-color:var(--ok)">📚✓ 必读读完</span>' : '') + ' <span class="mute small">' + xs.length + ' 篇</span></div>' + xs.map(x => libItemHTML(x)).join('') + '</div>';
          }).join('');
          return groups ? '<div class="llayer"><div class="llayer-h" style="color:' + L.color + '">' + (L.id === 'R' ? '🔬' : L.id) + ' · ' + L.name + '</div>' + groups + '</div>' : '';
        }).join('');
        const misc = list.filter(x => !x.nodes.length);
        if (misc.length) body += '<div class="llayer"><div class="llayer-h" style="color:var(--mute)">🧭 综合 · 路线图 / 课程 / 清单</div>' + misc.map(x => libItemHTML(x)).join('') + '</div>';
      } else {
        body = list.sort((a, b) => (lSort === 'new' || lTab === 'recent') ? b.date.localeCompare(a.date) || a.tier - b.tier : a.tier - b.tier || b.heat - a.heat || b.date.localeCompare(a.date)).map(x => libItemHTML(x)).join('');
      }
      if (!body) body = '<div class="empty"><div class="e">🔭</div>这个筛选下没有内容</div>';
    }
    $('#app').innerHTML = '<div class="page"><div class="section-title">📚 经典文库</div><div class="sub">业界公认值得读的文章 · 已读 ' + read + ' / ' + total + ' · 必读 ' + mustRead + ' / ' + must.length + ' · 必读 +30 / 推荐 +20 / 延伸 +10 XP</div>'
      + (log ? '<div class="banner glass" style="border-color:rgba(34,211,238,.35);background:rgba(34,211,238,.06)"><div class="e">📜</div><div class="t"><b>本周文库变化 · ' + esc(log.date) + '</b><div class="mute small">' + esc(log.summary) + '</div></div></div>' : '')
      + '<div class="j-tools">' + tab('paths', '🧭 阅读路线') + tab('guide', '📖 有提纲 ' + LIB.filter(x => !!getGuide(x)).length) + tab('nodes', '🌌 按节点') + tab('all', '📋 全部') + tab('unread', '未读') + tab('star', '⭐ 稍后读') + tab('recent', '🕐 近一年 ' + LIB.filter(isRecent).length) + tab('new', '🆕 新入库')
      + (lTab !== 'paths' ? '<select id="ltier" class="btn sm"><option value="0">全部级别</option><option value="1" ' + (lTier === 1 ? 'selected' : '') + '>必读</option><option value="2" ' + (lTier === 2 ? 'selected' : '') + '>推荐</option><option value="3" ' + (lTier === 3 ? 'selected' : '') + '>延伸</option></select>'
        + '<select id="ltype" class="btn sm"><option value="">全部类型</option>' + Object.entries(TYPE).map(([k, v]) => '<option value="' + k + '" ' + (lType === k ? 'selected' : '') + '>' + v + '</option>').join('') + '</select>'
        + (lTab !== 'nodes' && lTab !== 'recent' ? '<select id="lsort" class="btn sm"><option value="rank">推荐排序</option><option value="new" ' + (lSort === 'new' ? 'selected' : '') + '>最新优先</option></select>' : '')
        + '<input type="search" id="lq" placeholder="🔍 搜索标题 / 摘要" value="' + esc(lQ) + '" style="max-width:240px">' : '')
      + '</div><div id="ll">' + body + '</div></div>';
    $$('[data-ltab]').forEach(b => b.onclick = () => { lTab = b.dataset.ltab; renderLibrary(); });
    $$('[data-lpath]').forEach(h => h.onclick = () => { lOpen = lOpen === h.dataset.lpath ? null : h.dataset.lpath; renderLibrary(); });
    const lt = $('#ltier'); if (lt) lt.onchange = e => { lTier = +e.target.value; renderLibrary(); };
    const ly = $('#ltype'); if (ly) ly.onchange = e => { lType = e.target.value; renderLibrary(); };
    const ls = $('#lsort'); if (ls) ls.onchange = e => { lSort = e.target.value; renderLibrary(); };
    const lq = $('#lq'); if (lq) lq.oninput = e => { lQ = e.target.value; const pos = e.target.selectionStart; renderLibrary(); const n = $('#lq'); n.focus(); n.setSelectionRange(pos, pos); };
    bindLib($('#ll'), renderLibrary);
  }

  // ================================================================
  // STATS / LOCKED PAGES
  // ================================================================
  function renderStats() {
    const r = rankOf(S.xp);
    const doneDays = Object.keys(S.days).filter(isDone).length;
    const quizzes = Object.values(S.days).filter(d => d.steps && d.steps.quiz);
    const acc = quizzes.length ? Math.round(quizzes.reduce((a, d) => a + (d.quizScore || 0), 0) / (quizzes.length * 3) * 100) : 0;
    $('#app').innerHTML = `<div class="page"><div class="section-title">🏆 成就</div><div class="sub">Dreyfus 五级称号 · 徽章墙在 v3 开放</div>
      <div class="kpis"><div class="kpi glass tilt"><b style="color:var(--c2)">${doneDays}</b><span>点亮天数</span></div><div class="kpi glass tilt"><b style="color:var(--c4)">🔥 ${streak()}</b><span>当前连续 · 最长 ${longest()}</span></div>
      <div class="kpi glass tilt"><b style="color:var(--c5)">${S.xp}</b><span>总 XP</span></div><div class="kpi glass tilt"><b style="color:var(--c3)">${acc}%</b><span>每日测验正确率</span></div></div>
      <div class="glass" style="padding:20px;margin-bottom:18px"><b>⚡ 称号阶梯</b><div class="ranks" style="margin-top:12px">${RANKS.map((x, i) => `<div class="rank glass ${i === r ? 'cur' : i < r ? 'done' : ''}" style="border-color:${x.c}"><div class="mute small">Lv.${i + 1} · ${x.lv}</div><b style="color:${x.c}">${x.title}</b><div class="mono small mute">${x.min} XP</div></div>${i < RANKS.length - 1 ? '<span class="mute">›</span>' : ''}`).join('')}</div></div>
      <div class="glass" style="padding:20px"><b>🌌 各层掌握度</b>${radarSVG()}</div></div>`;
  }
  function radarSVG() {
    const L = D.layers, cx = 200, cy = 170, R = 130, N = L.length;
    const pt = (i, f) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; };
    const vals = L.map(l => { const ns = D.nodes.filter(n => n.layer === l.id); return ns.reduce((a, n) => a + mastery(n.id), 0) / (ns.length * 4); });
    let s = `<svg viewBox="0 0 400 340" style="max-width:460px;display:block;margin:10px auto">`;
    [.25, .5, .75, 1].forEach(f => s += `<polygon points="${L.map((_, i) => pt(i, f).join(',')).join(' ')}" fill="none" stroke="rgba(255,255,255,.08)"/>`);
    L.forEach((l, i) => { const [x, y] = pt(i, 1); const [tx, ty] = pt(i, 1.17); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,.08)"/><text x="${tx}" y="${ty + 4}" text-anchor="middle" font-size="12" fill="${l.color}">${l.id === 'R' ? '研究' : l.id + ' ' + l.name}</text>`; });
    s += `<polygon points="${vals.map((v, i) => pt(i, Math.max(v, .03)).join(',')).join(' ')}" fill="rgba(34,211,238,.25)" stroke="#22d3ee" stroke-width="2"/>`;
    vals.forEach((v, i) => { const [x, y] = pt(i, Math.max(v, .03)); s += `<circle cx="${x}" cy="${y}" r="4" fill="${L[i].color}"/>`; });
    return s + '</svg>';
  }
  function lockedPage(e, title, ver, desc, feats) {
    $('#app').innerHTML = `<div class="page glass locked-page"><div class="e">${e}</div><h2>${title}</h2><span class="chip" style="border-color:var(--cr)">🔒 ${ver} 开放</span><p class="mute" style="margin-top:14px">${desc}</p><div class="feat">${feats.map(f => `<span class="chip">${f}</span>`).join('')}</div></div>`;
  }
  // ================================================================
  // BRIEFING (v2)
  // ================================================================
  function itemFresh(it) {
    if (it.type === 'news' && it.published && monthsSince(it.published.slice(0, 7)) > 3) return { cls: 'old', label: '🕰️ 超过 90 天' };
    if (it.fresh === 'tool') return { cls: 'warn', label: '🔧 工具层 · 时效短' };
    return { cls: 'ok', label: it.fresh === 'principle' ? '🏛️ 原理层' : '🧩 模式层' };
  }
  function briefItemHTML(it) {
    const read = !!S.bread[it.id], star = isStar(it.id), f = itemFresh(it), lv = it.level || 1;
    const nodes = (it.nodes || []).filter(id => nodeById[id]).map(id => { const n = nodeById[id]; return '<a class="chip" href="#tree/' + id + '" style="border-color:' + layerById[n.layer].color + '88;text-decoration:none">🌌 ' + esc(n.name) + '</a>'; }).join('');
    return '<div class="bitem glass ' + (read ? 'read ' : '') + (f.cls === 'old' ? 'stale' : '') + '" data-id="' + it.id + '">'
      + '<div class="bi-type">' + (it.type === 'research' ? '📄' : '📰') + '</div>'
      + '<div class="bi-body"><div class="bi-head"><a href="' + esc(it.url) + '" target="_blank" rel="noopener" class="bi-title" data-open="' + it.id + '">' + esc(it.title) + ' ↗</a>' + (it.pick ? '<span class="chip pick">⭐ 推荐精读</span>' : '') + '</div>'
      + '<div class="bi-meta"><span>' + esc(it.source) + '</span><span>·</span><span class="mono">' + esc(it.published || '') + '</span><span class="fresh ' + f.cls + '">' + f.label + '</span><span class="chip">⏱ ' + (it.minutes || 5) + ' min</span><span class="chip">' + '★'.repeat(lv) + '☆'.repeat(3 - lv) + '</span></div>'
      + '<div class="bi-sum">' + esc(it.summary) + '</div><div class="why">💡 对我有什么用：' + esc(it.why) + '</div>'
      + '<div class="bi-foot">' + nodes + '<span style="flex:1"></span>'
      + (getGuide(it) ? '<button class="btn sm outline-btn" data-bguide="' + it.id + '">📖 中文提纲</button>' : '')
      + '<button class="btn sm ghost" data-bprompt="' + it.id + '" title="复制 AI 精读深挖 Prompt">🤖 深挖</button>'
      + '<button class="btn sm ghost" data-star="' + it.id + '">' + (star ? '★ 已收藏' : '☆ 稍后读') + '</button>'
      + '<button class="btn sm ' + (read ? '' : 'primary') + '" data-read="' + it.id + '" ' + (read ? 'disabled' : '') + '>' + (read ? '✓ 已读' : '✓ 读过了 +' + XP.brief) + '</button></div></div></div>';
  }
  function briefItemById(id) {
    for (const k of Object.keys(D.briefings || {})) {
      const hit = (D.briefings[k].items || []).find(i => i.id === id);
      if (hit) return hit;
    }
    return null;
  }
  function markRead(id, e) { if (S.bread[id]) return false; S.bread[id] = TODAY; addXP(XP.brief, e); return true; }
  function bindBriefItems(root, redraw) {
    $$('[data-read]', root).forEach(b => b.onclick = e => { if (markRead(b.dataset.read, e)) redraw(); });
    $$('[data-open]', root).forEach(a => a.addEventListener('click', e => { if (markRead(a.dataset.open, e)) setTimeout(redraw, 300); }));
    $$('[data-star]', root).forEach(b => b.onclick = () => { const id = b.dataset.star; S.bstar[id] = { on: !isStar(id), t: Date.now() }; save(); redraw(); });
    $$('[data-bguide]', root).forEach(b => b.onclick = () => { const it = briefItemById(b.dataset.bguide); if (it) openGuide(it, 'brief', redraw); });
    $$('[data-bprompt]', root).forEach(b => b.onclick = () => { const it = briefItemById(b.dataset.bprompt); if (it) copyDeepPrompt(it); });
  }
  let bTab = 'all', bNode = '', bDate = '';
  function renderBriefing() {
    const dates = Object.keys(D.briefings || {}).filter(k => k <= TODAY).sort().reverse();
    if (!dates.length) {
      $('#app').innerHTML = '<div class="page glass locked-page"><div class="e">📰</div><h2>还没有简报</h2><p class="mute" style="margin-top:10px">每天早上的定时任务会联网抓取并写入 <span class="mono">data/briefings/</span>。<br>如果今天的还没出现，可能是任务还没运行（需要 app 打开、电脑联网）。</p></div>';
      return;
    }
    const all = dates.flatMap(k => D.briefings[k].items.map(it => Object.assign({}, it, { _date: k })));
    const nodesUsed = [...new Set(all.flatMap(i => i.nodes || []))].filter(id => nodeById[id]);
    const list = all.filter(i => (bTab === 'all' || (bTab === 'star' ? isStar(i.id) : bTab === 'unread' ? !S.bread[i.id] : i.type === bTab)) && (!bNode || (i.nodes || []).includes(bNode)) && (!bDate || i._date === bDate));
    const unread = all.filter(i => !S.bread[i.id]).length;
    const tab = (k, t) => '<button class="btn sm ' + (bTab === k ? 'primary' : '') + '" data-tab="' + k + '">' + t + '</button>';
    const groups = {}; list.forEach(i => (groups[i._date] = groups[i._date] || []).push(i));
    const body = Object.keys(groups).sort().reverse().map(k => '<div class="bday"><div class="bday-h"><span class="bdot"></span><b class="mono">' + k + '</b>' + (k === TODAY ? '<span class="chip" style="border-color:var(--c2)">今天</span>' : '') + '<span class="mute small">' + esc(D.briefings[k].headline || '') + '</span></div>' + groups[k].map(briefItemHTML).join('') + '</div>').join('');
    $('#app').innerHTML = '<div class="page"><div class="section-title">📰 简报 · 研究频道</div><div class="sub">每天自动抓取 · 共 ' + all.length + ' 条 · 未读 ' + unread + ' · 读一条 +' + XP.brief + ' XP</div>'
      + '<div class="j-tools">' + tab('all', '全部') + tab('news', '📰 新闻') + tab('research', '📄 研究') + tab('unread', '未读') + tab('star', '⭐ 稍后读')
      + '<select id="bn" class="btn sm"><option value="">全部节点</option>' + nodesUsed.map(id => '<option value="' + id + '" ' + (bNode === id ? 'selected' : '') + '>' + esc(nodeById[id].name) + '</option>').join('') + '</select>'
      + '<select id="bd" class="btn sm"><option value="">全部日期</option>' + dates.map(k => '<option ' + (bDate === k ? 'selected' : '') + '>' + k + '</option>').join('') + '</select></div>'
      + '<div id="bl">' + (body || '<div class="empty"><div class="e">🔭</div>这个筛选下没有内容</div>') + '</div></div>';
    $$('[data-tab]').forEach(b => b.onclick = () => { bTab = b.dataset.tab; renderBriefing(); });
    $('#bn').onchange = e => { bNode = e.target.value; renderBriefing(); };
    $('#bd').onchange = e => { bDate = e.target.value; renderBriefing(); };
    bindBriefItems($('#bl'), renderBriefing);
  }
  function loadBriefings(days) {
    D.briefings = D.briefings || {};
    const jobs = [];
    for (let i = 0; i < days; i++) {
      const k = addDays(TODAY, -i);
      jobs.push(new Promise(res => { const sc = document.createElement('script'); sc.src = 'data/briefings/' + k + '.js'; sc.onload = sc.onerror = () => res(); document.head.appendChild(sc); }));
    }
    return Promise.all(jobs);
  }
  function renderWeekly() { lockedPage('📅', '周回顾', 'v3', '每周日解锁：汇总 7 张卡、测验正确率和笔记，引导写 300 字周总结。', ['🧩 本周知识串联', '❌ 错题复习', '🔁 间隔复习', '🔮 下周预告']); }

  // ================================================================
  // GUIDE READER (中文提纲 + 图解 + 深挖 Prompt + 30 秒自测)
  // ================================================================
  function getGuide(item) { return (item && item.guide) || (D.guides && item && D.guides[item.id]) || null; }
  function copyText(txt, msg) {
    const done = () => FX.toast(msg || '📋 已复制到剪贴板');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(() => fallbackCopy(txt, done));
    } else fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, done) {
    const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); done();
  }
  function copyDeepPrompt(item) {
    const ns = (item.nodes || []).filter(id => nodeById[id]).map(id => nodeById[id].name).join('、');
    const prompt = [
      '请帮我用中文深度精读这篇文章，少写大段文字，多用结构化要点、对比表和 ASCII/流程图讲清：',
      '标题：' + item.title,
      '来源：' + item.source + (item.published || item.date ? '（' + (item.published || item.date) + '）' : ''),
      '链接：' + item.url,
      ns ? '关联知识节点：' + ns : '',
      '',
      '我的背景：有工程背景，日常做数据 pipeline 与 Claude Code 自动化开发。',
      '请按以下结构输出：',
      '1. 一句话核心结论（解决什么痛点）',
      '2. 核心机制图解（画流程图或分层架构图，标出关键输入/输出与边界）',
      '3. 最有价值的 3–5 个实证数据或反直觉发现（带基线对比）',
      '4. 适用边界与常见踩坑点',
      '5. 对我写数据 pipeline / Claude Code skills & hooks 的 2–3 条可直接落地建议',
      '最后留出 2 个启发追问，方便我继续针对细节向你发问。'
    ].filter(Boolean).join('\n');
    copyText(prompt, '🤖 已复制深挖 Prompt，直接粘到 Claude / Copilot 即可');
  }
  function renderDiagram(dg) {
    if (!dg) return '';
    const colors = ['#22d3ee', '#6366f1', '#14b8a6', '#f472b6', '#f59e0b', '#e879f9'];
    let inner = '';
    if (dg.type === 'flow' && dg.steps) {
      inner = '<div class="g-flow">' + dg.steps.map((s, i) => {
        const c = s.c || colors[i % colors.length];
        return (i ? '<div class="g-arr">→</div>' : '')
          + '<div class="g-step" style="--sc:' + c + '"><span class="sn">' + String(i + 1).padStart(2, '0') + (s.tag ? ' · ' + esc(s.tag) : '') + '</span><b>' + esc(s.t) + '</b>' + (s.d ? '<small>' + esc(s.d) + '</small>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (dg.type === 'layers' && dg.layers) {
      inner = '<div class="g-layers">' + dg.layers.map((l, i) => {
        const c = l.c || colors[i % colors.length];
        const items = (l.items || []).map(x => '<span class="g-badge">' + esc(x) + '</span>').join('');
        return '<div class="g-layer" style="--lc:' + c + '"><div class="g-layer-l"><b>' + esc(l.t) + '</b>' + (l.sub ? '<small>' + esc(l.sub) + '</small>' : '') + '</div><div class="g-layer-r">' + items + '</div></div>';
      }).join('') + '</div>';
    } else if (dg.type === 'compare' && dg.left && dg.right) {
      inner = '<div class="g-cmp">'
        + '<div class="g-cmp-col left"><h5>' + esc(dg.left.t) + '</h5><ul>' + (dg.left.items || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>'
        + '<div class="g-cmp-col right"><h5>' + esc(dg.right.t) + '</h5><ul>' + (dg.right.items || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>'
        + '</div>';
    } else if (dg.ascii) {
      inner = '<pre class="g-pre">' + esc(dg.ascii) + '</pre>';
    }
    return '<div class="g-sec"><div class="g-sec-h">🗺️ ' + esc(dg.title || '核心图解') + '</div><div class="g-diag">' + inner + (dg.note ? '<div class="g-diag-note">💡 ' + esc(dg.note) + '</div>' : '') + '</div></div>';
  }
  function openGuide(item, kind, redraw) {
    const g = getGuide(item); if (!g) return;
    const isLib = kind === 'lib';
    const read = isLib ? libRead(item.id) : !!S.bread[item.id];
    const star = isLib ? libStar(item.id) : isStar(item.id);
    const xp = isLib ? TIER[item.tier].xp : XP.brief;
    const date = item.published || item.date || '';
    const nodes = (item.nodes || []).filter(id => nodeById[id]).map(id => {
      const n = nodeById[id];
      return '<a class="chip" href="#tree/' + id + '" data-close style="border-color:' + layerById[n.layer].color + '88;text-decoration:none">🌌 ' + esc(n.name) + '</a>';
    }).join('');
    const ptsHTML = g.points && g.points.length
      ? '<div class="g-sec"><div class="g-sec-h">🔑 核心要点</div><div class="g-pts">' + g.points.map(p => '<div class="g-pt"><b>' + esc(p.k) + '</b><span>' + esc(p.v) + '</span></div>').join('') + '</div></div>' : '';
    const tblHTML = g.table && g.table.rows && g.table.rows.length
      ? '<div class="g-sec"><div class="g-sec-h">📊 ' + esc(g.table.title || '关键对比') + '</div><div class="g-tbl-wrap"><table class="g-tbl"><thead><tr>' + g.table.headers.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>'
        + g.table.rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></div>' : '';
    const exHTML = g.example && g.example.items && g.example.items.length
      ? '<div class="g-sec"><div class="g-sec-h">🔍 ' + esc(g.example.title || '具体案例') + '</div><div class="g-ex"><ol>' + g.example.items.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol></div></div>' : '';
    const dualHTML = (g.limits && g.limits.length) || (g.actions && g.actions.length)
      ? '<div class="g-sec"><div class="g-dual">'
        + (g.limits && g.limits.length ? '<div class="g-box lim"><h5>⚠️ 边界与局限</h5><ul>' + g.limits.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' : '')
        + (g.actions && g.actions.length ? '<div class="g-box act"><h5>🛠️ 工程落地建议</h5><ul>' + g.actions.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' : '')
        + '</div></div>' : '';
    const quizHTML = g.quiz && g.quiz.length
      ? '<div class="g-sec"><div class="g-sec-h">🧠 30 秒自测（防看过就忘）</div><div class="g-quiz">' + g.quiz.map((q, i) => '<details class="g-qa"><summary>' + (i + 1) + '. ' + esc(q.q) + '</summary><div class="ans">' + esc(q.a) + '</div></details>').join('') + '</div></div>' : '';

    openModal('<div class="g-head"><h2>📖 ' + esc(item.title) + '</h2>'
      + '<div class="bi-meta"><span>' + esc(item.source) + '</span>' + (date ? '<span>·</span><span class="mono">' + esc(date) + '</span>' : '') + '<span class="chip">⏱ 原文 ' + (item.minutes || 10) + ' min · 提纲 2 min</span>' + nodes + '</div></div>'
      + '<div class="g-tldr">📌 ' + esc(g.tldr || item.summary) + '</div>'
      + renderDiagram(g.diagram) + ptsHTML + tblHTML + exHTML + dualHTML + quizHTML
      + '<div class="g-foot"><a class="btn sm" href="' + esc(item.url) + '" target="_blank" rel="noopener">打开原文 ↗</a>'
      + '<button class="btn sm outline-btn" id="gPrompt">🤖 复制深挖 Prompt</button>'
      + '<span style="flex:1"></span>'
      + '<button class="btn sm ghost" id="gStar">' + (star ? '★ 已收藏' : '☆ 稍后读') + '</button>'
      + '<button class="btn sm ' + (read ? '' : 'primary') + '" id="gRead" ' + (read ? 'disabled' : '') + '>' + (read ? '✓ 已读' : '✓ 读完提纲 +' + xp) + '</button></div>', 'guide-modal');

    $('#gPrompt').onclick = () => copyDeepPrompt(item);
    $('#gStar').onclick = () => {
      if (isLib) S.lstar[item.id] = { on: !libStar(item.id), t: Date.now() };
      else S.bstar[item.id] = { on: !isStar(item.id), t: Date.now() };
      save();
      const nowStar = isLib ? libStar(item.id) : isStar(item.id);
      $('#gStar').textContent = nowStar ? '★ 已收藏' : '☆ 稍后读';
      if (redraw) redraw();
    };
    $('#gRead').onclick = e => {
      const ok = isLib ? markLibRead(item.id, e) : markRead(item.id, e);
      if (ok) { $('#gRead').textContent = '✓ 已读'; $('#gRead').disabled = true; $('#gRead').classList.remove('primary'); if (redraw) redraw(); }
    };
  }

  // ================================================================
  // MODAL / SETTINGS
  // ================================================================
  function openModal(html, cls) { $('#modalBox').className = 'modal glass' + (cls ? ' ' + cls : ''); $('#modalBox').innerHTML = `<button class="x" data-close>×</button>` + html; $('#modal').classList.add('show'); bindClose(); }
  function closeModal() { $('#modal').classList.remove('show'); }
  function bindClose() { $$('[data-close]', $('#modalBox')).forEach(b => b.addEventListener('click', closeModal)); }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  function openSettings() {
    openModal(`<h2>⚙️ 设置</h2>
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:18px">
        <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="mo" ${S.settings.motion ? 'checked' : ''}> 动效（粒子、彩纸、翻卡动画）</label>
        <div id="syncBox"></div>
        <div><b>💾 备份</b><p class="mute small">数据只存在本浏览器。换浏览器或清缓存前请导出。</p>
          <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap"><button class="btn" id="bk">⬇ 导出备份 JSON</button><label class="btn">⬆ 导入备份<input type="file" id="im" accept=".json" hidden></label><button class="btn" id="md">⬇ 导出笔记 Markdown</button></div></div>
        <div><b style="color:var(--bad)">⚠️ 重置</b><p class="mute small">清空所有进度、XP 和笔记。</p><button class="btn" id="rs" style="border-color:rgba(248,113,113,.5)">重置全部数据</button></div>
      </div>`);
    SYNC.drawSettings($('#syncBox'));
    $('#mo').onchange = e => { S.settings.motion = e.target.checked; save(); applySettings(); };
    $('#bk').onclick = () => download(`agent-atlas-backup-${TODAY}.json`, JSON.stringify(S, null, 2), 'application/json');
    $('#md').onclick = exportMD;
    $('#im').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); if (o.v !== 1) throw 0; S = Object.assign(blank(), o); save(); closeModal(); FX.toast('✅ 已导入备份'); renderMe(); route(); } catch { FX.toast('❌ 文件格式不对'); } }); };
    $('#rs').onclick = () => { if (confirm(SYNC.cfg() ? '确定清空全部数据？云端进度也会一起清空，所有设备都会受影响，不可撤销。' : '确定清空全部数据？此操作不可撤销。')) { S = blank(); localStorage.setItem(KEY, JSON.stringify(S)); if (SYNC.cfg()) SYNC.run({ force: true }); closeModal(); renderMe(); location.hash = '#today'; route(); } };
  }
  function applySettings() { document.body.classList.toggle('nomotion', !S.settings.motion); }

  // ================================================================
  // CLOUD SYNC (GitHub Gist)
  // ================================================================
  function mergeState(a, b) {
    a = Object.assign(blank(), a); b = Object.assign(blank(), b);
    const m = blank();
    m.settings = a.settings;
    const keys = (x, y) => [...new Set([...Object.keys(x || {}), ...Object.keys(y || {})])];
    for (const k of keys(a.mastery, b.mastery)) m.mastery[k] = Math.max(a.mastery[k] || 0, b.mastery[k] || 0);
    for (const k of keys(a.days, b.days)) {
      const x = a.days[k], y = b.days[k];
      if (!x || !y) { m.days[k] = JSON.parse(JSON.stringify(x || y)); continue; }
      const nx = Object.keys(x.steps || {}).length, ny = Object.keys(y.steps || {}).length;
      const base = (x.day && y.day && x.day !== y.day) ? (ny > nx ? y : x) : (x.day ? x : y);
      const d = JSON.parse(JSON.stringify(base));
      if (!(x.day && y.day && x.day !== y.day)) d.steps = Object.assign({}, x.steps, y.steps);
      d.xp = Math.max(x.xp || 0, y.xp || 0);
      d.done = !!(x.done || y.done);
      if (x.quizScore != null || y.quizScore != null) d.quizScore = Math.max(x.quizScore || 0, y.quizScore || 0);
      m.days[k] = d;
    }
    const uni = (p, q) => [...new Set([...(p || []), ...(q || [])])];
    m.completed = uni(a.completed, b.completed).sort((p, q) => p - q);
    m.skipped = uni(a.skipped, b.skipped).filter(x => !m.completed.includes(x)).sort((p, q) => p - q);
    m.frozen = uni(a.frozen, b.frozen).sort();
    for (const k of keys(a.flags, b.flags)) m.flags[k] = !!(a.flags[k] || b.flags[k]);
    for (const k of keys(a.bread, b.bread)) m.bread[k] = [a.bread[k], b.bread[k]].filter(Boolean).sort()[0];
    const st = v => !v ? { on: false, t: 0 } : typeof v === 'object' ? v : { on: true, t: 1 };
    for (const k of keys(a.bstar, b.bstar)) { const x = st(a.bstar[k]), y = st(b.bstar[k]); m.bstar[k] = y.t > x.t ? y : x; }
    for (const k of keys(a.deleted, b.deleted)) m.deleted[k] = Math.max(a.deleted[k] || 0, b.deleted[k] || 0);
    for (const k of keys(a.lread, b.lread)) m.lread[k] = [a.lread[k], b.lread[k]].filter(Boolean).sort()[0];
    for (const k of keys(a.lpath, b.lpath)) m.lpath[k] = [a.lpath[k], b.lpath[k]].filter(Boolean).sort()[0];
    for (const f of ['lstar', 'lflag']) for (const k of keys(a[f], b[f])) { const x = st(a[f][k]), y = st(b[f][k]); m[f][k] = y.t > x.t ? y : x; }
    m.lclassic = a.lclassic || b.lclassic;
    const notes = {};
    for (const n of [...a.notes, ...b.notes]) { const o = notes[n.id]; if (!o || (n.updatedAt || 0) > (o.updatedAt || 0)) notes[n.id] = n; }
    m.notes = Object.values(notes).filter(n => !m.deleted[n.id]).sort((p, q) => (p.date + p.id).localeCompare(q.date + q.id));
    m.placement = { done: !!(a.placement.done || b.placement.done), dismissed: !!(a.placement.dismissed || b.placement.dismissed) };
    m.xp = Object.values(m.days).reduce((t, d) => t + (d.xp || 0), 0);
    return m;
  }
  const SYNC = (function () {
    const CK = 'agent-atlas-sync', FILE = 'agent-atlas-state.json', DESC = 'Agent Atlas · progress sync (do not edit)';
    let st = { busy: false, again: false, err: '', last: 0 };
    const cfg = () => { try { const c = JSON.parse(localStorage.getItem(CK) || 'null'); return c && c.token ? c : null; } catch { return null; } };
    const setCfg = c => c ? localStorage.setItem(CK, JSON.stringify(c)) : localStorage.removeItem(CK);
    async function api(path, opt = {}) {
      const c = cfg();
      const r = await fetch('https://api.github.com' + path, Object.assign({}, opt, { headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } }));
      if (!r.ok) { const e = new Error(r.status === 401 ? 'token 无效或已过期' : r.status === 404 ? '找不到同步用的 gist' : r.status === 403 ? 'token 没有 gist 权限，或请求太频繁' : 'GitHub 返回 ' + r.status); e.status = r.status; throw e; }
      return r.status === 204 ? null : r.json();
    }
    async function findOrCreate() {
      for (let page = 1; page <= 5; page++) {
        const list = await api('/gists?per_page=100&page=' + page);
        const hit = list.find(g => g.files && g.files[FILE]);
        if (hit) return hit.id;
        if (list.length < 100) break;
      }
      const g = await api('/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, files: { [FILE]: { content: JSON.stringify(blank()) } } }) });
      return g.id;
    }
    async function pull(id) {
      const g = await api('/gists/' + id);
      const f = g.files[FILE]; if (!f) return blank();
      let txt = f.content;
      if (f.truncated) txt = await (await fetch(f.raw_url)).text();
      try { return JSON.parse(txt); } catch { return blank(); }
    }
    // keep object identity (today's page holds references to S.days[...] objects)
    function applyInPlace(m) {
      for (const k of Object.keys(m)) if (k !== 'days' && k !== 'settings') S[k] = m[k];
      for (const k of Object.keys(m.days)) {
        const cur = S.days[k];
        if (cur) { for (const p of Object.keys(cur)) delete cur[p]; Object.assign(cur, m.days[k]); } else S.days[k] = m.days[k];
      }
      for (const k of Object.keys(S.days)) if (!m.days[k]) delete S.days[k];
    }
    const push = (id, state) => api('/gists/' + id, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: JSON.stringify(state) } } }) });
    const strip = o => { const c = JSON.parse(JSON.stringify(o)); delete c.settings; return JSON.stringify(c); };
    function paint() { const d = document.getElementById('syncDot'); if (d) d.innerHTML = badge(); const b = document.getElementById('syncBox'); if (b && b.dataset.live) drawSettings(b); }
    function badge() {
      if (!cfg()) return '';
      if (st.busy) return '<span title="同步中">☁️⟳</span>';
      if (st.err) return '<span title="同步失败：' + esc(st.err) + '" style="color:var(--warn)">☁️⚠</span>';
      return '<span title="已同步 ' + (st.last ? new Date(st.last).toLocaleTimeString() : '') + '" style="color:var(--ok)">☁️✓</span>';
    }
    async function run(opt = {}) {
      const c = cfg(); if (!c) return;
      if (st.busy) { st.again = true; return; }
      st.busy = true; st.err = ''; paint();
      try {
        if (!c.gistId) { c.gistId = await findOrCreate(); setCfg(c); }
        const before = strip(S);
        let merged;
        if (opt.force) merged = S;
        else { const remote = await pull(c.gistId); merged = mergeState(S, remote); merged.settings = S.settings; if (strip(merged) !== strip(remote)) await push(c.gistId, merged); }
        if (opt.force) await push(c.gistId, merged);
        if (merged !== S) applyInPlace(merged);
        localStorage.setItem(KEY, JSON.stringify(S));
        st.last = Date.now();
        const changed = strip(S) !== before;
        const typing = document.activeElement && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName);
        if (changed && !typing && !document.getElementById('modal').classList.contains('show')) { renderMe(); route(); }
        else renderMe();
      } catch (e) { st.err = e.message || String(e); }
      st.busy = false; paint();
      if (st.again) { st.again = false; run(); }
    }
    function link() {
      const c = cfg(); if (!c) return '';
      const code = btoa(JSON.stringify({ t: c.token, g: c.gistId })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return location.origin + location.pathname + '#sync=' + code;
    }
    function fromHash() {
      const m = location.hash.match(/^#sync=([A-Za-z0-9_-]+)/); if (!m) return false;
      try {
        const o = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')));
        if (o.t) { setCfg({ token: o.t, gistId: o.g || null }); FX.toast('☁️ 已连接云同步'); }
      } catch { FX.toast('❌ 同步链接无效'); }
      history.replaceState(null, '', location.pathname + '#today');
      return true;
    }
    function drawSettings(box) {
      box.dataset.live = '1';
      const c = cfg();
      if (!c) {
        box.innerHTML = '<b>☁️ 云同步</b><p class="mute small">把进度存到你 GitHub 账号的一个 secret gist，电脑和手机自动同步。需要一个只勾了 <span class="mono">gist</span> 权限的 classic token。</p>'
          + '<div style="display:flex;gap:8px;margin-top:6px"><input type="text" id="tk" placeholder="ghp_… 粘贴 token" autocomplete="off" spellcheck="false"><button class="btn primary" id="tkok">连接</button></div>'
          + '<p class="mute small" style="margin-top:6px"><a href="https://github.com/settings/tokens/new?scopes=gist&description=Agent%20Atlas%20sync" target="_blank" rel="noopener">→ 去 GitHub 建 token（已预选 gist 权限）</a> · 手机上直接打开电脑生成的同步链接即可</p>';
        box.querySelector('#tkok').onclick = () => { const t = box.querySelector('#tk').value.trim(); if (!/^(ghp_|github_pat_|gho_)/.test(t)) { FX.toast('这看起来不像 GitHub token'); return; } setCfg({ token: t, gistId: null }); drawSettings(box); run(); };
        return;
      }
      box.innerHTML = '<b>☁️ 云同步</b> <span class="small">' + badge() + '</span>'
        + '<p class="mute small">' + (st.err ? '<span style="color:var(--warn)">⚠ ' + esc(st.err) + '</span>' : st.busy ? '同步中…' : st.last ? '上次同步：' + new Date(st.last).toLocaleString() : '已连接') + (c.gistId ? ' · gist <span class="mono">' + c.gistId.slice(0, 8) + '…</span>' : '') + '</p>'
        + '<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap"><button class="btn" id="snow">⟳ 立即同步</button><button class="btn" id="slink">🔗 复制手机同步链接</button><button class="btn ghost" id="soff">断开</button></div>'
        + '<p class="mute small" style="margin-top:6px">同步链接里含 token，只发给你自己。</p>';
      box.querySelector('#snow').onclick = () => run();
      box.querySelector('#slink').onclick = async () => { const l = link(); if (!c.gistId) { FX.toast('先等第一次同步完成'); return; } try { await navigator.clipboard.writeText(l); FX.toast('🔗 已复制，发给自己后用手机打开'); } catch { prompt('复制这个链接，用手机打开：', l); } };
      box.querySelector('#soff').onclick = () => { if (confirm('断开云同步？本设备的进度会保留，云端数据不会删除。')) { setCfg(null); st = { busy: false, again: false, err: '', last: 0 }; drawSettings(box); renderMe(); } };
    }
    return { cfg, run, badge, drawSettings, fromHash, merge: mergeState };
  })();
  window.ATLAS_SYNC = SYNC;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && SYNC.cfg() && Date.now() - (window.__lastVis || 0) > 30000) { window.__lastVis = Date.now(); SYNC.run(); } });

  // ---------------- boot ----------------
  SYNC.fromHash();
  applySettings();
  renderMe();
  route();
  SYNC.run();
  loadBriefings(14).then(() => { const p = (location.hash || '#today').slice(1).split('/')[0]; if (p === 'today' || p === 'briefing' || !PAGES[p]) route(); });
})();

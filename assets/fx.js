// Agent Atlas · 视觉效果：粒子网络、彩纸、XP 飘字
(function () {
  const FX = {};
  window.FX = FX;
  const reduce = () => document.body.classList.contains('nomotion');

  // ---- particle network (mouse attracted) ----
  const cv = document.getElementById('net'), cx = cv.getContext('2d');
  let W, H, P = [], mouse = { x: -999, y: -999 };
  function rs() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  rs(); addEventListener('resize', rs);
  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  for (let i = 0; i < 70; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 });
  (function loop() {
    cx.clearRect(0, 0, W, H);
    if (!reduce()) {
      for (const p of P) {
        const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
        if (d < 160 && d > 1) { p.vx += dx / d * .012; p.vy += dy / d * .012; }
        p.vx *= .99; p.vy *= .99; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      }
    }
    cx.fillStyle = 'rgba(180,200,255,.5)';
    for (const p of P) { cx.beginPath(); cx.arc(p.x, p.y, 1.4, 0, 7); cx.fill(); }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
      if (d < 120) { cx.strokeStyle = `rgba(150,170,255,${.14 * (1 - d / 120)})`; cx.beginPath(); cx.moveTo(P[i].x, P[i].y); cx.lineTo(P[j].x, P[j].y); cx.stroke(); }
    }
    requestAnimationFrame(loop);
  })();

  // ---- confetti / star burst ----
  const cc = document.getElementById('confetti'), c2 = cc.getContext('2d');
  let bits = [], running = false;
  function rs2() { cc.width = innerWidth; cc.height = innerHeight; } rs2(); addEventListener('resize', rs2);
  const COLORS = ['#22d3ee', '#8b5cf6', '#f472b6', '#f59e0b', '#34d399', '#e879f9'];
  FX.burst = function (x, y, n = 80, star = false) {
    if (reduce()) return;
    x = x ?? innerWidth / 2; y = y ?? innerHeight / 3;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 7;
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, r: 2 + Math.random() * 4, c: COLORS[i % COLORS.length], life: 1, rot: Math.random() * 6, star });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  };
  function tick() {
    c2.clearRect(0, 0, cc.width, cc.height);
    bits = bits.filter(b => b.life > 0);
    for (const b of bits) {
      b.vy += .15; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.life -= .012; b.rot += .1;
      c2.globalAlpha = Math.max(0, b.life); c2.fillStyle = b.c;
      c2.save(); c2.translate(b.x, b.y); c2.rotate(b.rot);
      if (b.star) { c2.font = (b.r * 4) + 'px serif'; c2.fillText('✦', 0, 0); }
      else c2.fillRect(-b.r, -b.r / 2, b.r * 2, b.r);
      c2.restore();
    }
    c2.globalAlpha = 1;
    if (bits.length) requestAnimationFrame(tick); else running = false;
  }

  // ---- floating +XP ----
  FX.xp = function (amount, x, y) {
    const d = document.createElement('div');
    d.className = 'xpfloat'; d.textContent = '+' + amount + ' XP';
    d.style.left = (x ?? innerWidth / 2) + 'px'; d.style.top = (y ?? innerHeight / 2) + 'px';
    document.body.appendChild(d); setTimeout(() => d.remove(), 1200);
  };

  // ---- toast ----
  let tt;
  FX.toast = function (msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.innerHTML = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  };
})();

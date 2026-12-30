/* 蔚藍海底王國 — 真實海賊人物拿武器對戰與浮誇必殺技特效引擎 */
(function () {
  'use strict';

  // 繪製拿著武器的全身卡通海賊 SVG（武器手臂獨立分層，答錯時會高舉揮砍！）
  function renderPirateSVG(p, armId) {
    let weaponSvg = '';
    if (p.weapon === 'trident') {
      weaponSvg = `
        <line x1="22" y1="54" x2="8" y2="10" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
        <path d="M2 16 L8 2 L14 16 M8 2 L8 22" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M1 14 Q8 22 15 14" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>`;
    } else if (p.weapon === 'anchor') {
      weaponSvg = `
        <line x1="22" y1="54" x2="10" y2="14" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
        <circle cx="10" cy="14" r="5" fill="none" stroke="#fbbf24" stroke-width="3.5"/>
        <path d="M2 24 Q10 34 18 24" fill="none" stroke="#fbbf24" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="10" y1="18" x2="10" y2="30" stroke="#fbbf24" stroke-width="4"/>`;
    } else {
      // 彎月海賊大砍刀（Cutlass）
      weaponSvg = `
        <path d="M21 52 Q6 36 4 12 Q14 22 20 44 Z" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
        <path d="M6 16 Q11 26 16 40" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="21" cy="52" rx="7" ry="3.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5" transform="rotate(-25 21 52)"/>
        <line x1="22" y1="54" x2="26" y2="62" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>`;
    }

    return `
      <svg class="pirate-svg" viewBox="0 0 110 110" width="96" height="96" aria-label="${p.name}">
        <!-- 影子 -->
        <ellipse cx="62" cy="102" rx="28" ry="6" fill="rgba(0,0,0,.32)"/>
        <!-- 雙腿與海盜靴 -->
        <rect x="47" y="78" width="11" height="18" rx="4" fill="#1e293b"/>
        <rect x="64" y="78" width="11" height="18" rx="4" fill="#1e293b"/>
        <ellipse cx="50" cy="97" rx="9" ry="5" fill="#451a03"/>
        <ellipse cx="71" cy="97" rx="9" ry="5" fill="#451a03"/>
        <!-- 海盜大衣與條紋衫 -->
        <path d="M40 52 Q61 46 82 52 L86 84 Q61 88 36 84 Z" fill="${p.coat}" stroke="#111827" stroke-width="2.2"/>
        <rect x="52" y="54" width="18" height="28" rx="3" fill="#f8fafc"/>
        <line x1="52" y1="60" x2="70" y2="60" stroke="#ef4444" stroke-width="3"/>
        <line x1="52" y1="68" x2="70" y2="68" stroke="#ef4444" stroke-width="3"/>
        <line x1="52" y1="76" x2="70" y2="76" stroke="#ef4444" stroke-width="3"/>
        <!-- 金色腰帶與扣環 -->
        <rect x="40" y="73" width="42" height="7" rx="2" fill="#1f2937"/>
        <rect x="56" y="71.5" width="10" height="10" rx="2" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
        <!-- 右手（腰側） -->
        <path d="M80 56 Q92 64 88 76" fill="none" stroke="${p.coat}" stroke-width="9" stroke-linecap="round"/>
        <circle cx="88" cy="77" r="5.5" fill="#fed7aa" stroke="#7c2d12" stroke-width="1.5"/>
        <!-- 頭部 -->
        <circle cx="61" cy="37" r="18" fill="#fed7aa" stroke="#7c2d12" stroke-width="2"/>
        <!-- 大鬍子 -->
        <path d="M44 41 Q45 58 61 60 Q77 58 78 41 Q69 47 61 45 Q53 47 44 41 Z" fill="${p.beard}"/>
        <!-- 兇兇眉毛、獨眼罩與壞笑 -->
        <line x1="46" y1="30" x2="76" y2="38" stroke="#111827" stroke-width="2.4"/>
        <circle cx="54" cy="35" r="4.5" fill="#111827"/>
        <circle cx="68" cy="35" r="3" fill="#111827"/>
        <circle cx="67.2" cy="34" r="1" fill="#ffffff"/>
        <line x1="63" y1="28" x2="73" y2="31" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M55 47 Q61 52 68 46" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
        <!-- 海賊三角大帽子與骷髏標誌 -->
        <path d="M35 25 Q61 4 88 25 Q61 29 35 25 Z" fill="#111827" stroke="#fbbf24" stroke-width="2"/>
        <path d="M44 23 Q61 12 78 23" fill="none" stroke="#ef4444" stroke-width="3"/>
        <circle cx="61" cy="17" r="4.2" fill="#f8fafc"/>
        <circle cx="59.5" cy="16.5" r="1" fill="#111827"/>
        <circle cx="62.5" cy="16.5" r="1" fill="#111827"/>
        <!-- 獨立可動的武器手臂（揮砍動畫核心！） -->
        <g class="pirate-arm" id="${armId || 'btl-pirate-arm'}">
          <path d="M44 58 Q30 56 23 52" fill="none" stroke="${p.coat}" stroke-width="9.5" stroke-linecap="round"/>
          ${weaponSvg}
          <circle cx="22" cy="53" r="5.5" fill="#fed7aa" stroke="#7c2d12" stroke-width="1.5"/>
        </g>
      </svg>`;
  }

  function createBattle(opts) {
    const hero = window.G1Heroes.getByAvatar(opts.avatar);
    const pirate = window.G1Heroes.getPirate(opts.seed || 0);
    const totalQ = Math.max(1, opts.totalQ || 8);
    const baseDmg = Math.ceil(100 / Math.max(4, totalQ - 2));

    let heroHp = 100;
    let pirateHp = 100;
    let combo = 0;
    let defeated = false;
    let fxRaf = null;
    let arenaRaf = null;
    let arenaTimers = [];

    function clearArena() {
      arenaTimers.forEach((id) => clearTimeout(id));
      arenaTimers = [];
      if (arenaRaf) { cancelAnimationFrame(arenaRaf); arenaRaf = null; }
      const old = document.getElementById('btl-arena-overlay');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    function later(fn, ms) {
      const id = setTimeout(fn, ms);
      arenaTimers.push(id);
      return id;
    }

    function renderHTML() {
      const hPct = Math.max(0, Math.min(100, heroHp));
      const pPct = Math.max(0, Math.min(100, pirateHp));
      return `
        <div class="btl-stage" id="btl-stage">
          <canvas class="btl-fx-canvas" id="btl-fx-canvas"></canvas>
          <div class="btl-cutin" id="btl-cutin"></div>
          <div class="btl-side btl-hero-side">
            <div class="btl-fighter" id="btl-hero">
              <span class="btl-avatar">${hero.e}</span>
              <span class="btl-shield" id="btl-shield">🛡️</span>
              <span class="btl-dizzy" id="btl-dizzy">💫</span>
            </div>
            <div class="btl-meta">
              <div class="btl-name">${hero.n}</div>
              <div class="btl-hp-bar"><div class="btl-hp-fill hero" id="btl-hero-hp" style="width:${hPct}%"></div></div>
              <div class="btl-hp-row">
                <span class="btl-hp-num" id="btl-hero-num">HP ${hPct} / 100</span>
                <span class="btl-skill-tag">⚡${hero.skill}</span>
              </div>
            </div>
          </div>
          <div class="btl-vs">
            <div class="btl-vs-badge">⚔️</div>
            <div class="btl-combo" id="btl-combo">${combo >= 2 ? `🔥 ${combo} 連擊！` : 'VS'}</div>
          </div>
          <div class="btl-side btl-pirate-side">
            <div class="btl-meta right">
              <div class="btl-name">${pirate.name}</div>
              <div class="btl-hp-bar"><div class="btl-hp-fill pirate" id="btl-pirate-hp" style="width:${pPct}%"></div></div>
              <div class="btl-hp-row right">
                <span class="btl-wpn-tag">🗡️${pirate.weaponName}</span>
                <span class="btl-hp-num" id="btl-pirate-num">${defeated ? '💥 已被打飛！' : `HP ${pPct} / 100`}</span>
              </div>
            </div>
            <div class="btl-pirate-char${defeated ? ' ko' : ''}" id="btl-pirate">
              ${renderPirateSVG(pirate)}
            </div>
          </div>
          <div class="btl-pop-layer" id="btl-pop-layer"></div>
        </div>`;
    }

    function updateBars() {
      const hh = document.getElementById('btl-hero-hp');
      const hn = document.getElementById('btl-hero-num');
      const ph = document.getElementById('btl-pirate-hp');
      const pn = document.getElementById('btl-pirate-num');
      const cb = document.getElementById('btl-combo');
      const pe = document.getElementById('btl-pirate');
      if (hh) hh.style.width = Math.max(0, heroHp) + '%';
      if (hn) hn.textContent = `HP ${Math.max(0, heroHp)} / 100`;
      if (ph) ph.style.width = Math.max(0, pirateHp) + '%';
      if (pn) pn.textContent = defeated ? '💥 已被打飛！' : `HP ${Math.max(0, pirateHp)} / 100`;
      if (cb) {
        cb.textContent = combo >= 2 ? `🔥 ${combo} 連擊！` : 'VS';
        cb.classList.toggle('hot', combo >= 2);
      }
      if (pe && defeated) pe.classList.add('ko');
    }

    function showCutIn(text, isHero) {
      const el = document.getElementById('btl-cutin');
      if (!el) return;
      el.className = 'btl-cutin show ' + (isHero ? 'hero-cut' : 'pirate-cut');
      el.style.setProperty('--fx1', hero.c1);
      el.style.setProperty('--fx2', hero.c2);
      el.textContent = text;
      clearTimeout(showCutIn._t);
      showCutIn._t = setTimeout(() => { el.className = 'btl-cutin'; }, 1250);
    }

    function spawnFloatText(text, side, cls) {
      const layer = document.getElementById('btl-pop-layer');
      if (!layer) return;
      const d = document.createElement('div');
      d.className = 'btl-dmg ' + cls;
      d.style.left = side === 'right' ? '82%' : '18%';
      d.textContent = text;
      layer.appendChild(d);
      setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 1100);
    }

    function flashScreen(cls) {
      const app = document.getElementById('app');
      if (!app) return;
      app.classList.remove('fx-shake-hard', 'fx-shake-soft');
      void app.offsetWidth;
      app.classList.add(cls);
      setTimeout(() => app.classList.remove(cls), 520);
    }

    function flashVignette(color) {
      let v = document.getElementById('btl-vignette');
      if (!v) {
        v = document.createElement('div');
        v.id = 'btl-vignette';
        v.className = 'btl-vignette';
        document.body.appendChild(v);
      }
      v.style.setProperty('--vig', color);
      v.classList.remove('show');
      void v.offsetWidth;
      v.classList.add('show');
      setTimeout(() => v.classList.remove('show'), 520);
    }

    /* ---------- 螢幕中央放大對決舞台（答對／答錯放大至中間施放特效再縮回原位） ---------- */
    function runCanvasFX(mode, c1, c2, canvasId, isArena) {
      const cvs = document.getElementById(canvasId || 'btl-fx-canvas');
      if (!cvs) return;
      const rect = cvs.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, rect.width);
      const H = Math.max(1, rect.height);
      cvs.width = Math.round(W * dpr);
      cvs.height = Math.round(H * dpr);
      const ctx = cvs.getContext('2d');

      if (isArena) {
        if (arenaRaf) cancelAnimationFrame(arenaRaf);
      } else {
        if (fxRaf) cancelAnimationFrame(fxRaf);
      }

      const startX = mode === 'pirate_slash' ? W * (isArena ? 0.72 : 0.84) : W * (isArena ? 0.28 : 0.14);
      const endX = mode === 'pirate_slash' ? W * (isArena ? 0.26 : 0.12) : W * (isArena ? 0.74 : 0.86);
      const midY = H * 0.5;
      const scaleMul = isArena ? 2.15 : 1;
      const particles = [];
      const shockwaves = [];
      let t = 0;
      const dur = isArena ? 0.96 : 0.88;
      let impacted = false;
      const startTime = performance.now();
      let last = startTime;

      for (let i = 0; i < (isArena ? 46 : 30); i++) {
        particles.push({
          x: startX,
          y: midY + (Math.random() - 0.5) * 44 * scaleMul,
          vx: (endX - startX) * (1.7 + Math.random() * 1.4),
          vy: (Math.random() - 0.5) * 140 * scaleMul,
          r: (4 + Math.random() * 8) * (isArena ? 1.55 : 1),
          c: i % 2 === 0 ? c1 : c2,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85
        });
      }

      function spawnImpact() {
        impacted = true;
        shockwaves.push({ x: endX, y: midY, r: 14, maxR: Math.min(W * 0.34, 155 * scaleMul), c: c1, life: 1 });
        shockwaves.push({ x: endX, y: midY, r: 6, maxR: Math.min(W * 0.24, 108 * scaleMul), c: '#ffffff', life: 1 });
        for (let i = 0; i < (isArena ? 72 : 46); i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (105 + Math.random() * 290) * (isArena ? 1.35 : 1);
          particles.push({
            x: endX,
            y: midY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: (3.5 + Math.random() * 8) * (isArena ? 1.6 : 1),
            c: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? c1 : c2,
            life: 0.45 + Math.random() * 0.48,
            maxLife: 0.92
          });
        }
      }

      function frame(now) {
        const dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000));
        last = now;
        t = (now - startTime) / 1000;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, W, H);

        if (t < 0.52) {
          const p = Math.min(1, t / 0.28);
          const curX = startX + (endX - startX) * p;
          const fade = Math.max(0.18, 1 - t * 1.15);

          if (mode === 'pirate_slash') {
            // 海賊揮舞武器斬出的巨大新月火焰劍氣
            ctx.save();
            ctx.translate(curX, midY);
            ctx.shadowColor = c1;
            ctx.shadowBlur = 34 * scaleMul;
            ctx.strokeStyle = c1;
            ctx.lineWidth = 20 * scaleMul * fade;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(28 * scaleMul, 0, 56 * scaleMul, Math.PI * 0.62, Math.PI * 1.38);
            ctx.stroke();
            ctx.strokeStyle = '#fff9db';
            ctx.lineWidth = 8 * scaleMul * fade;
            ctx.beginPath();
            ctx.arc(28 * scaleMul, 0, 56 * scaleMul, Math.PI * 0.70, Math.PI * 1.30);
            ctx.stroke();
            if (p >= 0.85) {
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 7 * scaleMul;
              ctx.beginPath();
              ctx.moveTo(-34 * scaleMul, -34 * scaleMul); ctx.lineTo(34 * scaleMul, 34 * scaleMul);
              ctx.moveTo(34 * scaleMul, -34 * scaleMul); ctx.lineTo(-34 * scaleMul, 34 * scaleMul);
              ctx.stroke();
            }
            ctx.restore();
          } else if (mode === 'wave') {
            // 🌊 巨浪水柱砲：奔騰波浪雙層高壓水柱＋白色浪花飛濺
            ctx.save();
            ctx.shadowColor = c1;
            ctx.shadowBlur = 28 * scaleMul;
            const segs = 18;
            const drawWaveLine = (amp, freq, width, color, phase) => {
              ctx.strokeStyle = color;
              ctx.lineWidth = width * scaleMul * fade;
              ctx.lineCap = 'round';
              ctx.beginPath();
              for (let s = 0; s <= segs; s++) {
                const frac = s / segs;
                const wx = startX + (curX - startX) * frac;
                const wy = midY + Math.sin(frac * freq - t * 26 + phase) * amp * scaleMul;
                if (s === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
              }
              ctx.stroke();
            };
            drawWaveLine(16, 12, 26, c2, 0);
            drawWaveLine(11, 14, 16, c1, 1.4);
            drawWaveLine(6, 16, 8, '#e0f7ff', 2.8);
            // 水柱前端噴濺泡沫球
            for (let b = 0; b < 7; b++) {
              const bx = curX - (b * 10 * scaleMul);
              const by = midY + Math.sin(t * 20 + b * 1.9) * 26 * scaleMul;
              ctx.fillStyle = b % 2 === 0 ? '#ffffff' : c1;
              ctx.beginPath();
              ctx.arc(bx, by, (6 + (b % 3) * 3) * scaleMul * fade, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          } else if (mode === 'lightning') {
            // ⚡ 雷擊風暴：三道狂暴分岔閃電＋天降落雷電網
            ctx.save();
            ctx.shadowColor = c1;
            ctx.shadowBlur = 32 * scaleMul;
            for (let bolt = 0; bolt < 3; bolt++) {
              const offY = (bolt - 1) * 26 * scaleMul;
              ctx.strokeStyle = bolt === 1 ? '#ffffff' : c1;
              ctx.lineWidth = (bolt === 1 ? 5 : 8.5) * scaleMul * fade;
              ctx.beginPath();
              ctx.moveTo(startX, midY + offY * 0.4);
              const steps = 10;
              for (let s = 1; s <= steps; s++) {
                const lx = startX + (curX - startX) * (s / steps);
                const ly = midY + (s === steps ? 0 : offY + (Math.random() - 0.5) * 54 * scaleMul);
                ctx.lineTo(lx, ly);
              }
              ctx.stroke();
            }
            // 命中時從天而降一道超粗落雷！
            if (p >= 0.72) {
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 10 * scaleMul * fade;
              ctx.beginPath();
              ctx.moveTo(endX + (Math.random() - 0.5) * 24, 0);
              for (let k = 1; k <= 6; k++) {
                ctx.lineTo(endX + (Math.random() - 0.5) * 32 * scaleMul, midY * (k / 6));
              }
              ctx.stroke();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 4 * scaleMul * fade;
              ctx.stroke();
            }
            ctx.restore();
          } else if (mode === 'fire') {
            // 🔥 烈焰噴射：層層滾動大火球＋紅橙黃白炙熱火龍焰尾
            ctx.save();
            for (let f = 0; f < 11; f++) {
              const frac = f / 10;
              const fx = startX + (curX - startX) * frac;
              const fy = midY + Math.sin(t * 24 + f * 1.4) * 18 * scaleMul;
              const rad = (14 + frac * 24) * scaleMul * fade;
              const g = ctx.createRadialGradient(fx, fy, rad * 0.12, fx, fy, rad);
              g.addColorStop(0, '#ffffff');
              g.addColorStop(0.32, '#fde047');
              g.addColorStop(0.68, c1);
              g.addColorStop(1, 'rgba(185, 28, 28, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(fx, fy, rad, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          } else if (mode === 'vortex') {
            // 🌪️ 巨型龍捲旋風：高速旋轉的立體漏斗風環橫掃全場！
            ctx.save();
            ctx.shadowColor = c1;
            ctx.shadowBlur = 24 * scaleMul;
            const rings = 9;
            for (let r = 0; r < rings; r++) {
              const frac = r / (rings - 1); // 0=底 1=頂
              const ry = midY + (0.5 - frac) * 118 * scaleMul;
              const rx = curX + Math.sin(t * 28 + r * 0.9) * 14 * scaleMul;
              const radX = (14 + frac * 42) * scaleMul;
              const radY = (6 + frac * 11) * scaleMul;
              ctx.strokeStyle = r % 2 === 0 ? c1 : '#ffffff';
              ctx.lineWidth = (5.5 - frac * 1.5) * scaleMul * fade;
              ctx.beginPath();
              ctx.ellipse(rx, ry, radX, radY, Math.sin(t * 15 + r) * 0.15, 0, Math.PI * 2);
              ctx.stroke();
            }
            // 旋風尾流弧線
            ctx.strokeStyle = c2;
            ctx.lineWidth = 4 * scaleMul * fade;
            ctx.beginPath();
            ctx.moveTo(startX, midY);
            ctx.quadraticCurveTo((startX + curX) * 0.5, midY - 45 * scaleMul, curX, midY);
            ctx.stroke();
            ctx.restore();
          } else if (mode === 'ice') {
            // ❄️ 冰晶雪球連發：旋轉六角雪花＋尖銳冰柱齊射
            ctx.save();
            ctx.shadowColor = '#e0f2fe';
            ctx.shadowBlur = 22 * scaleMul;
            for (let k = 0; k < 4; k++) {
              const delay = k * 0.14;
              const kp = Math.max(0, Math.min(1, (p - delay) / (1 - delay * 0.5)));
              const ix = startX + (endX - startX) * kp;
              const iy = midY + (k - 1.5) * 26 * scaleMul;
              const sz = 18 * scaleMul * fade;
              ctx.save();
              ctx.translate(ix, iy);
              ctx.rotate(t * 10 + k);
              ctx.strokeStyle = k % 2 === 0 ? '#ffffff' : c1;
              ctx.lineWidth = 3.5 * scaleMul;
              for (let a = 0; a < 3; a++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.lineTo(sz, 0); ctx.stroke();
              }
              ctx.fillStyle = c1;
              ctx.beginPath(); ctx.arc(0, 0, 5 * scaleMul, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          } else if (mode === 'slash') {
            // 🗡️ 旋風尾鰭三連斬：三道青綠發光月牙風刃高速劈斬
            ctx.save();
            ctx.shadowColor = c1;
            ctx.shadowBlur = 26 * scaleMul;
            for (let s = 0; s < 3; s++) {
              const sx = curX - s * 34 * scaleMul;
              const sy = midY + (s - 1) * 22 * scaleMul;
              ctx.strokeStyle = s === 0 ? '#ffffff' : c1;
              ctx.lineWidth = (12 - s * 2) * scaleMul * fade;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(sx - 20 * scaleMul, sy, 42 * scaleMul, -Math.PI * 0.36, Math.PI * 0.36);
              ctx.stroke();
            }
            ctx.restore();
          } else if (mode === 'bubble') {
            // 🫧 霓虹泡泡風暴：大量七彩反光大泡泡群蜂擁爆破
            ctx.save();
            for (let b = 0; b < 14; b++) {
              const frac = ((b / 14) + p) * 0.85;
              const bx = startX + (endX - startX) * Math.min(1, frac);
              const by = midY + Math.sin(b * 2.3 + t * 14) * 52 * scaleMul;
              const br = (10 + (b % 4) * 6) * scaleMul * fade;
              ctx.strokeStyle = b % 2 === 0 ? c1 : '#ffffff';
              ctx.lineWidth = 3 * scaleMul;
              ctx.fillStyle = 'rgba(255,255,255,0.22)';
              ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.24, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          } else if (mode === 'meteor') {
            // 🌟 流星迴旋鏢：巨大旋轉金星＋長尾彗星光芒
            ctx.save();
            const grad = ctx.createLinearGradient(startX, midY, curX, midY);
            grad.addColorStop(0, 'rgba(253,224,71,0)');
            grad.addColorStop(1, c1);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 18 * scaleMul * fade;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(startX, midY); ctx.lineTo(curX, midY); ctx.stroke();
            ctx.translate(curX, midY);
            ctx.rotate(t * 18);
            ctx.shadowColor = c1;
            ctx.shadowBlur = 28 * scaleMul;
            ctx.fillStyle = '#fef08a';
            ctx.strokeStyle = c2;
            ctx.lineWidth = 3 * scaleMul;
            ctx.beginPath();
            const outerR = 30 * scaleMul;
            const innerR = 13 * scaleMul;
            for (let i = 0; i < 10; i++) {
              const r = i % 2 === 0 ? outerR : innerR;
              const a = (i * Math.PI) / 5;
              if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          } else if (mode === 'ink') {
            // 🟣 彩虹墨汁八連彈：多色發光墨汁彈拋物線齊射
            ctx.save();
            const cols = ['#c084fc', '#f472b6', '#38bdf8', '#fde047', '#4ade80'];
            for (let i = 0; i < 8; i++) {
              const ip = Math.max(0, Math.min(1, p * 1.25 - i * 0.06));
              const ix = startX + (endX - startX) * ip;
              const arc = Math.sin(ip * Math.PI) * ((i % 2 === 0 ? -1 : 1) * (24 + i * 7)) * scaleMul;
              const iy = midY + arc;
              ctx.fillStyle = cols[i % cols.length];
              ctx.shadowColor = cols[i % cols.length];
              ctx.shadowBlur = 16 * scaleMul;
              ctx.beginPath(); ctx.arc(ix, iy, (11 + (i % 3) * 3) * scaleMul * fade, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          } else if (mode === 'shell') {
            // 🛡️ 黃金龜殼高速旋轉衝撞＋紅色速度線
            ctx.save();
            ctx.strokeStyle = c1;
            ctx.lineWidth = 4 * scaleMul * fade;
            for (let l = -2; l <= 2; l++) {
              ctx.beginPath();
              ctx.moveTo(startX, midY + l * 16 * scaleMul);
              ctx.lineTo(curX - 18 * scaleMul, midY + l * 12 * scaleMul);
              ctx.stroke();
            }
            ctx.translate(curX, midY);
            ctx.rotate(t * 24);
            ctx.shadowColor = c1;
            ctx.shadowBlur = 26 * scaleMul;
            ctx.fillStyle = c1;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4 * scaleMul;
            ctx.beginPath(); ctx.arc(0, 0, 26 * scaleMul, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = c2;
            ctx.beginPath();
            ctx.moveTo(-22 * scaleMul, 0); ctx.lineTo(22 * scaleMul, 0);
            ctx.moveTo(0, -22 * scaleMul); ctx.lineTo(0, 22 * scaleMul);
            ctx.stroke();
            ctx.restore();
          } else if (mode === 'petal') {
            // 🌸 繽紛珊瑚花雨：漫天旋轉發光粉紅花瓣浪潮
            ctx.save();
            for (let k = 0; k < 16; k++) {
              const kp = Math.max(0, Math.min(1, p * 1.2 - (k % 5) * 0.06));
              const px = startX + (endX - startX) * kp;
              const py = midY + Math.sin(t * 14 + k * 1.1) * 58 * scaleMul;
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(t * 9 + k);
              ctx.fillStyle = k % 3 === 0 ? '#ffffff' : k % 2 === 0 ? c1 : '#f472b6';
              ctx.shadowColor = c1;
              ctx.shadowBlur = 12 * scaleMul;
              ctx.beginPath();
              ctx.ellipse(0, 0, 12 * scaleMul * fade, 6 * scaleMul * fade, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          } else if (mode === 'torpedo') {
            // 🚀 超級聲納魚雷：雙發黃金魚雷＋綠色聲納鎖定環
            ctx.save();
            for (let m = -1; m <= 1; m += 2) {
              const ty = midY + m * 28 * scaleMul;
              ctx.strokeStyle = 'rgba(255,255,255,0.65)';
              ctx.lineWidth = 6 * scaleMul * fade;
              ctx.setLineDash([8 * scaleMul, 8 * scaleMul]);
              ctx.beginPath(); ctx.moveTo(startX, ty); ctx.lineTo(curX - 24 * scaleMul, ty); ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = c1;
              ctx.strokeStyle = c2;
              ctx.lineWidth = 3 * scaleMul;
              ctx.beginPath();
              ctx.ellipse(curX, ty, 24 * scaleMul, 9 * scaleMul, 0, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
            }
            // 聲納擴散波環
            for (let r = 0; r < 3; r++) {
              const rr = ((t * 180 + r * 32) % 90) * scaleMul;
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 3 * scaleMul * fade;
              ctx.beginPath();
              ctx.arc(curX, midY, rr, -Math.PI * 0.35, Math.PI * 0.35);
              ctx.stroke();
            }
            ctx.restore();
          } else {
            // 💫 超音波光波 / 彩虹雷射：極光光束＋脈衝音波環
            ctx.save();
            const grad = ctx.createLinearGradient(startX, midY, curX, midY);
            grad.addColorStop(0, c2);
            grad.addColorStop(0.55, c1);
            grad.addColorStop(1, '#ffffff');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 26 * scaleMul * fade;
            ctx.lineCap = 'round';
            ctx.shadowColor = c1;
            ctx.shadowBlur = 30 * scaleMul;
            ctx.beginPath(); ctx.moveTo(startX, midY); ctx.lineTo(curX, midY); ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 9 * scaleMul * fade;
            ctx.beginPath(); ctx.moveTo(startX, midY); ctx.lineTo(curX, midY); ctx.stroke();
            // 沿光束前進的音波環
            for (let ring = 1; ring <= 4; ring++) {
              const rx = startX + (curX - startX) * (ring / 4.2);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3 * scaleMul * fade;
              ctx.beginPath();
              ctx.ellipse(rx, midY, 8 * scaleMul, (22 + ring * 6) * scaleMul, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
          }
        }

        if (t >= 0.22 && !impacted) spawnImpact();

        shockwaves.forEach((sw) => {
          sw.r += (sw.maxR - sw.r) * 10 * dt;
          sw.life -= 2.1 * dt;
          if (sw.life > 0) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, sw.life);
            ctx.strokeStyle = sw.c;
            ctx.lineWidth = 7 * scaleMul * sw.life;
            ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        });

        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= 0.94;
          pt.vy *= 0.94;
          pt.life -= dt;
          if (pt.life <= 0) { particles.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.c;
          ctx.shadowColor = pt.c;
          ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (pt.life / pt.maxLife), 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        ctx.restore();
        if (t < dur || particles.length > 0) {
          const next = requestAnimationFrame(frame);
          if (isArena) arenaRaf = next; else fxRaf = next;
        } else {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          if (isArena) arenaRaf = null; else fxRaf = null;
        }
      }
      const first = requestAnimationFrame(frame);
      if (isArena) arenaRaf = first; else fxRaf = first;
    }

    function playCenterClash(opts) {
      clearArena();
      const overlay = document.createElement('div');
      overlay.id = 'btl-arena-overlay';
      overlay.className = 'btl-arena-overlay ' + (opts.isHero ? 'hero-turn' : 'pirate-turn');
      overlay.style.setProperty('--fx1', opts.c1);
      overlay.style.setProperty('--fx2', opts.c2);

      overlay.innerHTML = `
        <div class="arena-backdrop"></div>
        <div class="arena-stage">
          <canvas class="arena-canvas" id="btl-arena-canvas"></canvas>
          <div class="arena-banner ${opts.isHero ? 'hero-cut' : 'pirate-cut'}" id="btl-arena-banner">${opts.banner}</div>
          <div class="arena-fighters">
            <div class="arena-fighter arena-hero" id="btl-arena-hero" style="background:linear-gradient(135deg,${hero.c1},${hero.c2})">
              <span class="arena-hero-emoji">${hero.e}</span>
              <span class="arena-shield" id="btl-arena-shield">🛡️</span>
              <span class="arena-dizzy" id="btl-arena-dizzy">💫</span>
              <div class="arena-label">${hero.n}</div>
            </div>
            <div class="arena-fighter arena-pirate" id="btl-arena-pirate">
              ${renderPirateSVG(pirate, 'btl-arena-pirate-arm')}
              <div class="arena-label pirate-lbl">${pirate.name}</div>
            </div>
          </div>
          <div class="arena-pop-layer" id="btl-arena-pop"></div>
        </div>`;

      document.body.appendChild(overlay);
      if (window.G1Zhuyin && window.G1Zhuyin.annotateDOM && document.querySelector('#btl-stage .zy-bpm')) {
        window.G1Zhuyin.annotateDOM(overlay);
      }

      // 點擊畫面可在攻擊動畫後提早返回
      let canDismiss = false;
      overlay.addEventListener('click', () => { if (canDismiss) closeArena(); });

      function closeArena() {
        if (!overlay.parentNode || overlay.classList.contains('leaving')) return;
        overlay.classList.remove('active');
        overlay.classList.add('leaving');
        later(() => clearArena(), 340);
      }

      // 1. 放大滑入螢幕正中央
      requestAnimationFrame(() => {
        requestAnimationFrame(() => overlay.classList.add('active'));
      });

      // 2. 雙方就定位後使出浮誇大絕招或揮舞武器！
      later(() => {
        canDismiss = true;
        const aHero = document.getElementById('btl-arena-hero');
        const aPirate = document.getElementById('btl-arena-pirate');
        const aArm = document.getElementById('btl-arena-pirate-arm');
        const aShield = document.getElementById('btl-arena-shield');
        const aDizzy = document.getElementById('btl-arena-dizzy');
        const aPop = document.getElementById('btl-arena-pop');

        if (opts.isHero) {
          if (aHero) aHero.classList.add('arena-hero-lunge');
          runCanvasFX(opts.fxMode, opts.c1, opts.c2, 'btl-arena-canvas', true);
          if (window.G1Audio && window.G1Audio.playUltimate) window.G1Audio.playUltimate();
        } else {
          if (aPirate) aPirate.classList.add('arena-pirate-dash');
          if (aArm) aArm.classList.add('swing');
          runCanvasFX('pirate_slash', opts.c1, opts.c2, 'btl-arena-canvas', true);
          if (window.G1Audio && window.G1Audio.playCannonHit) window.G1Audio.playCannonHit();
        }

        // 3. 命中瞬間：大爆炸、震撼震動、大傷害數字、同步扣血條
        later(() => {
          if (opts.isHero) {
            if (aPirate) aPirate.classList.add(opts.justDefeated ? 'ko' : 'hit');
            flashScreen('fx-shake-soft');
            flashVignette(opts.c1);
          } else {
            if (aHero) aHero.classList.add('hero-hit');
            if (aShield) aShield.classList.add('pop');
            if (aDizzy) aDizzy.classList.add('spin');
            flashScreen('fx-shake-hard');
            flashVignette('rgba(255, 59, 48, 0.72)');
          }

          if (aPop) {
            const d = document.createElement('div');
            d.className = 'arena-dmg ' + opts.dmgCls;
            d.style.left = opts.isHero ? '72%' : '28%';
            d.textContent = opts.dmgText;
            aPop.appendChild(d);
          }

          updateBars();
          spawnFloatText(opts.dmgText, opts.isHero ? 'right' : 'left', opts.dmgCls);

          if (opts.justDefeated) {
            later(() => {
              const b = document.getElementById('btl-arena-banner');
              if (b) b.textContent = '🏆 海賊被打飛啦！寶藏掉滿地！';
              if (aPop) {
                const tr = document.createElement('div');
                tr.className = 'arena-dmg crit';
                tr.style.left = '72%';
                tr.style.top = '32%';
                tr.textContent = '💰💎⭐';
                aPop.appendChild(tr);
              }
            }, 260);
          }
        }, 230);

        // 4. 攻擊演出結束，縮回原本頂部戰鬥列的位置
        later(() => closeArena(), opts.justDefeated ? 1480 : 1120);
      }, 250);
    }

    function triggerHeroAttack() {
      combo++;
      const isCrit = combo >= 3;
      const dmg = baseDmg + (isCrit ? 10 : 0);
      pirateHp = Math.max(0, pirateHp - dmg);
      const justDefeated = pirateHp === 0 && !defeated;
      if (justDefeated) defeated = true;

      playCenterClash({
        isHero: true,
        fxMode: hero.fx,
        c1: hero.c1,
        c2: hero.c2,
        banner: `${hero.proj} ${hero.skill}！！${isCrit ? ' 🔥爆擊！' : ''}`,
        dmgText: isCrit ? `💥 -${dmg} 爆擊！` : `⚡ -${dmg}`,
        dmgCls: isCrit ? 'crit' : 'hero-dmg',
        justDefeated
      });
    }

    function triggerPirateAttack() {
      combo = 0;
      const dmg = 18;
      heroHp = Math.max(15, heroHp - dmg);

      playCenterClash({
        isHero: false,
        fxMode: 'pirate_slash',
        c1: pirate.slashC || '#ff4d4f',
        c2: '#ffd43b',
        banner: `⚔️ ${pirate.name} 揮出「${pirate.weaponName}」！！`,
        dmgText: `💥 -${dmg}`,
        dmgCls: 'pirate-dmg',
        justDefeated: false
      });
    }

    function destroy() {
      clearArena();
      if (fxRaf) cancelAnimationFrame(fxRaf);
    }

    return { renderHTML, triggerHeroAttack, triggerPirateAttack, updateBars, destroy };
  }

  window.G1Battle = { createBattle };
})();

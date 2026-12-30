/* 蔚藍海底王國 — 震撼海賊對戰與浮誇必殺技特效引擎（Canvas 粒子＋畫面震動＋必殺特寫） */
(function () {
  'use strict';

  function createBattle(opts) {
    const hero = window.G1Heroes.getByAvatar(opts.avatar);
    const pirate = window.G1Heroes.getPirate(opts.seed || 0);
    const totalQ = Math.max(1, opts.totalQ || 8);
    // 讓答對約 6 題就能把海賊血量打爆（超有成就感！）
    const baseDmg = Math.ceil(100 / Math.max(4, totalQ - 2));

    let heroHp = 100;
    let pirateHp = 100;
    let combo = 0;
    let defeated = false;
    let fxRaf = null;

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
            </div>
            <div class="btl-meta">
              <div class="btl-name">${hero.n} <span class="btl-skill-tag">⚡${hero.skill}</span></div>
              <div class="btl-hp-bar"><div class="btl-hp-fill hero" id="btl-hero-hp" style="width:${hPct}%"></div></div>
              <div class="btl-hp-num" id="btl-hero-num">HP ${hPct} / 100</div>
            </div>
          </div>
          <div class="btl-vs">
            <div class="btl-vs-badge">⚔️</div>
            <div class="btl-combo" id="btl-combo">${combo >= 2 ? `🔥 ${combo} 連擊！` : 'VS'}</div>
          </div>
          <div class="btl-side btl-pirate-side">
            <div class="btl-meta right">
              <div class="btl-name">${pirate.name} ${pirate.e}</div>
              <div class="btl-hp-bar"><div class="btl-hp-fill pirate" id="btl-pirate-hp" style="width:${pPct}%"></div></div>
              <div class="btl-hp-num" id="btl-pirate-num">${defeated ? '💥 已被打跑！' : `HP ${pPct} / 100`}</div>
            </div>
            <div class="btl-fighter pirate${defeated ? ' ko' : ''}" id="btl-pirate">
              <span class="btl-avatar">${pirate.boss}</span>
              <span class="btl-hat">🏴‍☠️</span>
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
      if (pn) pn.textContent = defeated ? '💥 已被打跑！' : `HP ${Math.max(0, pirateHp)} / 100`;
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

    /* ---------- 浮誇 Canvas 必殺技粒子特效 ---------- */
    function runCanvasFX(mode, c1, c2) {
      const cvs = document.getElementById('btl-fx-canvas');
      if (!cvs) return;
      const rect = cvs.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, rect.width);
      const H = Math.max(1, rect.height);
      cvs.width = Math.round(W * dpr);
      cvs.height = Math.round(H * dpr);
      const ctx = cvs.getContext('2d');

      if (fxRaf) cancelAnimationFrame(fxRaf);

      const startX = mode === 'pirate' ? W * 0.86 : W * 0.14;
      const endX = mode === 'pirate' ? W * 0.14 : W * 0.86;
      const midY = H * 0.5;
      const particles = [];
      const shockwaves = [];
      let t = 0;
      const dur = 0.85;
      let impacted = false;
      let last = performance.now();

      // 發射拖尾粒子
      for (let i = 0; i < 28; i++) {
        particles.push({
          x: startX,
          y: midY + (Math.random() - 0.5) * 26,
          vx: (endX - startX) * (1.8 + Math.random() * 1.4),
          vy: (Math.random() - 0.5) * 90,
          r: 4 + Math.random() * 8,
          c: i % 2 === 0 ? c1 : c2,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }

      function spawnImpact() {
        impacted = true;
        shockwaves.push({ x: endX, y: midY, r: 10, maxR: Math.min(W * 0.28, 150), c: c1, life: 1 });
        shockwaves.push({ x: endX, y: midY, r: 4, maxR: Math.min(W * 0.2, 105), c: '#ffffff', life: 1 });
        for (let i = 0; i < 42; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 90 + Math.random() * 260;
          particles.push({
            x: endX,
            y: midY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 3.5 + Math.random() * 7.5,
            c: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? c1 : c2,
            life: 0.4 + Math.random() * 0.45,
            maxLife: 0.85
          });
        }
      }

      function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        t += dt;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, W, H);

        // 0 ~ 0.35s：華麗主光束／雷電／大砲彈飛過去
        if (t < 0.38) {
          const p = Math.min(1, t / 0.26);
          const curX = startX + (endX - startX) * p;

          if (mode === 'laser' || mode === 'wave' || mode === 'ice') {
            // 超粗能量光束 / 水柱砲
            const grad = ctx.createLinearGradient(startX, midY, curX, midY);
            grad.addColorStop(0, c2);
            grad.addColorStop(0.6, c1);
            grad.addColorStop(1, '#ffffff');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 22 * (1 - t * 1.2);
            ctx.lineCap = 'round';
            ctx.shadowColor = c1;
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.moveTo(startX, midY);
            ctx.lineTo(curX, midY);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 8 * (1 - t * 1.2);
            ctx.beginPath();
            ctx.moveTo(startX, midY);
            ctx.lineTo(curX, midY);
            ctx.stroke();
          } else if (mode === 'lightning') {
            // 鋸齒閃電鏈
            ctx.strokeStyle = c1;
            ctx.lineWidth = 7;
            ctx.shadowColor = '#fff';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(startX, midY);
            const steps = 9;
            for (let s = 1; s <= steps; s++) {
              const lx = startX + (curX - startX) * (s / steps);
              const ly = midY + (s === steps ? 0 : (Math.random() - 0.5) * 44);
              ctx.lineTo(lx, ly);
            }
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          } else if (mode === 'pirate') {
            // 海賊大黑砲彈＋火焰尾焰
            ctx.fillStyle = '#ff5252';
            ctx.shadowColor = '#ff3b30';
            ctx.shadowBlur = 22;
            ctx.beginPath(); ctx.arc(curX + 12, midY, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1f2937';
            ctx.beginPath(); ctx.arc(curX, midY, 14, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffd43b';
            ctx.beginPath(); ctx.arc(curX + 5, midY - 5, 4.5, 0, Math.PI * 2); ctx.fill();
          } else {
            // 旋轉能量球／火球／漩渦／斬擊光弧
            ctx.shadowColor = c1;
            ctx.shadowBlur = 26;
            const g = ctx.createRadialGradient(curX, midY, 2, curX, midY, 26);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.5, c1);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(curX, midY, 26, 0, Math.PI * 2); ctx.fill();
          }
        }

        if (t >= 0.22 && !impacted) spawnImpact();

        // 衝擊波光環
        shockwaves.forEach((sw) => {
          sw.r += (sw.maxR - sw.r) * 11 * dt;
          sw.life -= 2.2 * dt;
          if (sw.life > 0) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, sw.life);
            ctx.strokeStyle = sw.c;
            ctx.lineWidth = 6 * sw.life;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        });

        // 爆發火花粒子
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
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * (pt.life / pt.maxLife), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
        if (t < dur || particles.length > 0) {
          fxRaf = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          fxRaf = null;
        }
      }
      fxRaf = requestAnimationFrame(frame);
    }

    function triggerHeroAttack() {
      combo++;
      const isCrit = combo >= 3;
      const dmg = baseDmg + (isCrit ? 10 : 0);
      pirateHp = Math.max(0, pirateHp - dmg);
      const justDefeated = pirateHp === 0 && !defeated;
      if (justDefeated) defeated = true;

      const heroEl = document.getElementById('btl-hero');
      const pirateEl = document.getElementById('btl-pirate');
      if (heroEl) {
        heroEl.classList.remove('lunge');
        void heroEl.offsetWidth;
        heroEl.classList.add('lunge');
      }

      showCutIn(`${hero.proj} ${hero.skill}！！${isCrit ? ' 🔥爆擊！' : ''}`, true);
      runCanvasFX(hero.fx, hero.c1, hero.c2);
      if (window.G1Audio && window.G1Audio.playUltimate) window.G1Audio.playUltimate();

      setTimeout(() => {
        if (pirateEl) {
          pirateEl.classList.remove('hit');
          void pirateEl.offsetWidth;
          pirateEl.classList.add('hit');
        }
        flashScreen('fx-shake-soft');
        flashVignette(hero.c1);
        spawnFloatText(isCrit ? `💥 -${dmg} 爆擊！` : `⚡ -${dmg}`, 'right', isCrit ? 'crit' : 'hero-dmg');
        updateBars();
        if (justDefeated) {
          setTimeout(() => {
            showCutIn('🏆 海賊被打飛啦！寶藏掉滿地！', true);
            spawnFloatText('💰💎⭐', 'right', 'crit');
          }, 420);
        }
      }, 210);
    }

    function triggerPirateAttack() {
      combo = 0;
      const dmg = 18;
      heroHp = Math.max(15, heroHp - dmg); // 保留最低 15 HP 啟動愛心護盾，保護小一自信心！

      const heroEl = document.getElementById('btl-hero');
      const pirateEl = document.getElementById('btl-pirate');
      const shieldEl = document.getElementById('btl-shield');
      if (pirateEl) {
        pirateEl.classList.remove('pirate-lunge');
        void pirateEl.offsetWidth;
        pirateEl.classList.add('pirate-lunge');
      }

      showCutIn(`🏴‍☠️ ${pirate.name} 發射海賊大砲！💣`, false);
      runCanvasFX('pirate', '#ff5252', '#ffd43b');
      if (window.G1Audio && window.G1Audio.playCannonHit) window.G1Audio.playCannonHit();

      setTimeout(() => {
        if (heroEl) {
          heroEl.classList.remove('hero-hit');
          void heroEl.offsetWidth;
          heroEl.classList.add('hero-hit');
        }
        if (shieldEl) {
          shieldEl.classList.remove('pop');
          void shieldEl.offsetWidth;
          shieldEl.classList.add('pop');
        }
        flashScreen('fx-shake-hard');
        flashVignette('rgba(255, 59, 48, 0.72)');
        spawnFloatText(`💥 -${dmg}`, 'left', 'pirate-dmg');
        updateBars();
      }, 220);
    }

    function destroy() {
      if (fxRaf) cancelAnimationFrame(fxRaf);
    }

    return { renderHTML, triggerHeroAttack, triggerPirateAttack, updateBars, destroy };
  }

  window.G1Battle = { createBattle };
})();

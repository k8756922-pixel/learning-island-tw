/* 蔚藍海底王國 — 4 種不同風格海底小遊戲（戳泡泡、貝殼翻翻樂、餵小鯨魚、海底尋寶釣魚） */
(function () {
  'use strict';

  const GAME_MODES = [
    { id: 'bubble',  icon: '🫧', name: '戳泡泡',   fullName: '戳泡泡大作戰',   desc: '點破正確答案的彩色泡泡！' },
    { id: 'match',   icon: '🐚', name: '翻翻樂',   fullName: '貝殼記憶翻翻樂', desc: '翻開貝殼配對題目和答案！' },
    { id: 'whale',   icon: '🐳', name: '餵小鯨魚', fullName: '餵小鯨魚吃點心', desc: '餵正確餅乾讓小鯨魚長大！' },
    { id: 'fishing', icon: '⚓', name: '尋寶釣魚', fullName: '海底尋寶釣魚樂', desc: '開潛水艇釣起正確寶箱！' }
  ];

  // 依科目推薦最適合的遊戲風格
  const SUBJECT_DEFAULT_GAME = {
    math: 'bubble',
    chinese: 'bubble',
    art: 'match',
    minnan: 'match',
    health: 'whale',
    life: 'whale',
    pe: 'fishing',
    music: 'fishing'
  };

  function getDefaultGame(stationId, levelIdx) {
    // 同一科目不同關卡也輪流變化，保持新鮮感！
    const base = SUBJECT_DEFAULT_GAME[stationId] || 'bubble';
    const order = ['bubble', 'whale', 'fishing', 'match'];
    const start = order.indexOf(base);
    return order[(start + (levelIdx % 4)) % 4];
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function applyZy(el, showZy) {
    if (showZy && window.G1Zhuyin) window.G1Zhuyin.annotateDOM(el);
  }

  function renderCompactVisual(v) {
    if (!v) return '';
    if (v.startsWith('svg:clock:')) {
      const parts = v.split(':');
      const h = Number(parts[2]) || 12;
      const m = Number(parts[3]) || 0;
      const hAngle = ((h % 12) + m / 60) * 30;
      const mAngle = m * 6;
      let nums = '';
      for (let k = 1; k <= 12; k++) {
        const rad = ((k * 30) - 90) * Math.PI / 180;
        const nx = 50 + Math.cos(rad) * 34;
        const ny = 50 + Math.sin(rad) * 34;
        nums += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="800" fill="#4e3016">${k}</text>`;
      }
      return `<span class="gm-vis-svg"><svg width="86" height="86" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fffaf0" stroke="#c88135" stroke-width="5"/>${nums}<line x1="50" y1="50" x2="50" y2="20" stroke="#3c2a1e" stroke-width="3.2" stroke-linecap="round" transform="rotate(${mAngle} 50 50)"/><line x1="50" y1="50" x2="50" y2="29" stroke="#e85a4f" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hAngle} 50 50)"/><circle cx="50" cy="50" r="4" fill="#e85a4f"/></svg></span>`;
    }
    if (v === 'svg:triangle') return `<span class="gm-vis-svg"><svg width="64" height="58" viewBox="0 0 120 106"><polygon points="60,10 110,96 10,96" fill="#ffd166" stroke="#c97b16" stroke-width="6"/></svg></span>`;
    if (v === 'svg:circle') return `<span class="gm-vis-svg"><svg width="58" height="58" viewBox="0 0 110 110"><circle cx="55" cy="55" r="44" fill="#7bd3f6" stroke="#2c7fb8" stroke-width="6"/></svg></span>`;
    if (v === 'svg:square') return `<span class="gm-vis-svg"><svg width="58" height="58" viewBox="0 0 110 110"><rect x="14" y="14" width="82" height="82" rx="6" fill="#ff8a7a" stroke="#c03d33" stroke-width="6"/></svg></span>`;
    return `<span class="gm-vis-emoji">${v}</span>`;
  }

  /* =========================================================
     1. 🫧 戳泡泡大作戰（動作反應風）
     ========================================================= */
  function mountBubbleGame(container, ctx) {
    let qi = 0;
    let locked = false;
    const results = [];
    let rafId = null;

    function renderQ() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (qi >= ctx.qs.length) { ctx.onFinish(results); return; }
      locked = false;
      const q = ctx.qs[qi];
      const colors = ['bbl-c1', 'bbl-c2', 'bbl-c3', 'bbl-c4'];
      const starts = [
        { x: 14, y: 58, dx: 0.22, dy: -0.14 },
        { x: 38, y: 24, dx: -0.18, dy: 0.16 },
        { x: 63, y: 56, dx: 0.2, dy: -0.16 },
        { x: 85, y: 26, dx: -0.22, dy: 0.14 }
      ];

      container.innerHTML = `
        <div class="gm-header">
          <span class="gm-badge">🫧 戳泡泡大作戰</span>
          <span class="gm-prog">第 ${qi + 1} / ${ctx.qs.length} 題</span>
        </div>
        <div class="gm-qbar">
          ${renderCompactVisual(q.visual)}
          <div class="gm-qtext"${q.noZyChars ? ` data-skip-chars="${esc(q.noZyChars)}"` : ''}>${esc(q.q)}</div>
          <button class="speak-btn sm" data-gm="speak">🔊</button>
        </div>
        <div class="gm-arena gm-bubble-arena" id="bbl-arena">
          ${q.options.map((opt, i) => `
            <button class="gm-bubble ${colors[i % 4]}${q.noZyOptions ? ' no-zy' : ''}" data-gm="pop" data-i="${i}" style="left:${starts[i].x}%;top:${starts[i].y}%">
              <span class="gm-bbl-shine"></span>
              <span class="gm-bbl-txt">${esc(opt)}</span>
            </button>`).join('')}
        </div>
        <div class="gm-fb" id="gm-fb"></div>`;

      applyZy(container, ctx.showZhuyin);
      if (ctx.autoSpeak && window.G1Audio) window.G1Audio.speak(q.q);

      const els = Array.from(container.querySelectorAll('.gm-bubble'));
      const pos = starts.map((s) => ({ ...s }));

      function anim() {
        pos.forEach((p, i) => {
          if (!els[i] || els[i].classList.contains('popped')) return;
          p.x += p.dx;
          p.y += p.dy;
          if (p.x < 12 || p.x > 88) p.dx *= -1;
          if (p.y < 19 || p.y > 76) p.dy *= -1;
          els[i].style.left = p.x.toFixed(2) + '%';
          els[i].style.top = p.y.toFixed(2) + '%';
        });
        rafId = requestAnimationFrame(anim);
      }
      rafId = requestAnimationFrame(anim);

      container.onclick = (e) => {
        const btn = e.target.closest('[data-gm]');
        if (!btn) return;
        if (btn.dataset.gm === 'speak') {
          if (window.G1Audio) window.G1Audio.speak(q.q);
          return;
        }
        if (btn.dataset.gm === 'next') { qi++; renderQ(); return; }
        if (btn.dataset.gm === 'pop' && !locked) {
          locked = true;
          const pick = Number(btn.dataset.i);
          const ok = pick === q.answer;
          results[qi] = ok;
          ctx.onAnswer(q, ok);

          if (ok) {
            btn.classList.add('popped', 'ok');
          } else {
            btn.classList.add('wrong');
            els[q.answer].classList.add('reveal-ok');
          }

          const fb = container.querySelector('#gm-fb');
          fb.innerHTML = `
            <div class="gm-fb-box ${ok ? 'ok' : 'bad'}">
              <span>${ok ? '🎉 啵！戳對泡泡囉！' : `🫧 正確泡泡是「${esc(q.options[q.answer])}」！`} ${esc(q.explain)}</span>
              <button class="wood-btn honey sm" data-gm="next">${qi + 1 < ctx.qs.length ? '下一題 ➜' : '看成績 🏁'}</button>
            </div>`;
          applyZy(fb, ctx.showZhuyin);
        }
      };
    }

    renderQ();
    return () => { if (rafId) cancelAnimationFrame(rafId); container.onclick = null; };
  }

  /* =========================================================
     2. 🐚 貝殼記憶翻翻樂（配對益智風）
     ========================================================= */
  function mountMatchGame(container, ctx) {
    // 支援 8 題自動分成 2 回合（每回合 4 組配對），保持單屏免捲動！
    const totalRounds = Math.max(1, Math.ceil(ctx.qs.length / 4));
    let round = 0;
    let totalMistakes = 0;
    let pairs = [];
    let cards = [];
    let flipped = [];
    let matched = new Set();
    let peeking = true;
    let lock = false;
    let peekTimer = null;

    function setupRound(r) {
      round = r;
      const slice = ctx.qs.slice(r * 4, r * 4 + 4);
      pairs = slice.map((q, idx) => ({
        pairId: idx,
        q,
        qShort: q.q.length > 20 ? q.q.slice(0, 20) + '…' : q.q,
        ans: q.options[q.answer]
      }));
      cards = shuffle([
        ...pairs.map((p) => ({ id: 'q-' + p.pairId, pairId: p.pairId, kind: 'q', text: p.qShort, full: p.q.q, vis: p.q.visual, skip: p.q.noZyChars || '' })),
        ...pairs.map((p) => ({ id: 'a-' + p.pairId, pairId: p.pairId, kind: 'a', text: p.ans, full: p.ans, vis: '', noZy: !!p.q.noZyOptions }))
      ]);
      flipped = [];
      matched = new Set();
      lock = false;
      startPeek();
    }

    function renderBoard(msg) {
      container.innerHTML = `
        <div class="gm-header">
          <span class="gm-badge">🐚 貝殼記憶翻翻樂${totalRounds > 1 ? `（第 ${round + 1}/${totalRounds} 回合）` : ''}</span>
          <span class="gm-prog">已配對 ${matched.size} / ${pairs.length} 組</span>
          <button class="wood-btn paper sm" data-gm="peek">👀 偷看 2 秒</button>
        </div>
        <div class="gm-match-tip">${esc(msg || (peeking ? '先記住貝殼裡的題目和答案，馬上要蓋起來囉！' : '點兩顆貝殼，把「題目」和「正確答案」配對起來！'))}</div>
        <div class="gm-match-grid">
          ${cards.map((c, i) => {
            const isOpen = peeking || matched.has(c.pairId) || flipped.includes(i);
            const isDone = matched.has(c.pairId);
            return `
              <button class="gm-shell ${isOpen ? 'open' : 'closed'} ${c.kind === 'q' ? 'is-q' : 'is-a'} ${isDone ? 'done' : ''}${isOpen && c.noZy ? ' no-zy' : ''}" data-gm="flip" data-i="${i}" ${isDone ? 'disabled' : ''}>
                ${isOpen
                  ? `<span class="sh-tag">${c.kind === 'q' ? '🪸 題目' : '🫧 答案'}</span>${c.vis && c.vis.startsWith('svg:') ? renderCompactVisual(c.vis) : ''}<span class="sh-txt"${c.skip ? ` data-skip-chars="${esc(c.skip)}"` : ''}>${esc(c.text)}</span>`
                  : `<span class="sh-cover">${c.kind === 'q' ? '🐚' : '🦪'}</span><span class="sh-sub">${c.kind === 'q' ? '題目貝殼' : '答案珍珠'}</span>`
                }
              </button>`;
          }).join('')}
        </div>`;
      applyZy(container, ctx.showZhuyin);
    }

    function startPeek() {
      peeking = true;
      renderBoard();
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => {
        peeking = false;
        renderBoard();
      }, 2400);
    }

    container.onclick = (e) => {
      const btn = e.target.closest('[data-gm]');
      if (!btn) return;
      if (btn.dataset.gm === 'peek' && !lock) { startPeek(); return; }
      if (btn.dataset.gm === 'flip' && !lock && !peeking) {
        const idx = Number(btn.dataset.i);
        if (flipped.includes(idx) || matched.has(cards[idx].pairId)) return;
        flipped.push(idx);
        if (window.G1Audio) window.G1Audio.speak(cards[idx].full);
        renderBoard();

        if (flipped.length === 2) {
          const [i1, i2] = flipped;
          const c1 = cards[i1], c2 = cards[i2];
          if (c1.pairId === c2.pairId && c1.kind !== c2.kind) {
            matched.add(c1.pairId);
            flipped = [];
            ctx.onAnswer(pairs[c1.pairId].q, true);
            renderBoard('🎉 配對成功！太厲害了！');
            if (matched.size === pairs.length) {
              lock = true;
              setTimeout(() => {
                if (round + 1 < totalRounds) {
                  setupRound(round + 1);
                } else {
                  const wrongPenalty = Math.min(Math.floor(ctx.qs.length / 2), Math.floor(totalMistakes / 4));
                  const res = ctx.qs.map((_, k) => k >= wrongPenalty);
                  ctx.onFinish(res);
                }
              }, 900);
            }
          } else {
            totalMistakes++;
            lock = true;
            if (window.G1Audio) window.G1Audio.playWrong();
            renderBoard('🫧 這兩顆不是好朋友，再找找看喔！');
            setTimeout(() => {
              flipped = [];
              lock = false;
              renderBoard();
            }, 1100);
          }
        }
      }
    };

    setupRound(0);
    return () => { clearTimeout(peekTimer); container.onclick = null; };
  }

  /* =========================================================
     3. 🐳 餵小鯨魚吃點心（互動養成風）
     ========================================================= */
  function mountWhaleGame(container, ctx) {
    let qi = 0;
    let fedCount = 0;
    let locked = false;
    const results = [];

    function renderQ() {
      if (qi >= ctx.qs.length) { ctx.onFinish(results); return; }
      locked = false;
      const q = ctx.qs[qi];
      const scale = 1 + fedCount * 0.14;
      const snacks = ['🍪', '🧁', '🍤', '🍰'];

      container.innerHTML = `
        <div class="gm-header">
          <span class="gm-badge">🐳 餵小鯨魚吃點心</span>
          <span class="gm-prog">小鯨魚飽食度：${'❤️'.repeat(fedCount)}${'🤍'.repeat(ctx.qs.length - fedCount)}</span>
        </div>
        <div class="gm-qbar">
          ${renderCompactVisual(q.visual)}
          <div class="gm-qtext"${q.noZyChars ? ` data-skip-chars="${esc(q.noZyChars)}"` : ''}>${esc(q.q)}</div>
          <button class="speak-btn sm" data-gm="speak">🔊</button>
        </div>
        <div class="gm-arena gm-whale-arena">
          <div class="gm-whale-pet" id="gm-whale" style="transform:scale(${scale.toFixed(2)})">
            <img src="assets/whale.png" alt="小鯨魚" />
            <div class="gm-whale-mood" id="gm-mood">「好餓喔～把對的點心餵給我吃！」</div>
          </div>
          <div class="gm-snacks">
            ${q.options.map((opt, i) => `
              <button class="gm-snack${q.noZyOptions ? ' no-zy' : ''}" data-gm="feed" data-i="${i}">
                <span class="sn-ico">${snacks[i % 4]}</span>
                <span class="sn-txt">${esc(opt)}</span>
              </button>`).join('')}
          </div>
        </div>
        <div class="gm-fb" id="gm-fb"></div>`;

      applyZy(container, ctx.showZhuyin);
      if (ctx.autoSpeak && window.G1Audio) window.G1Audio.speak(q.q);

      container.onclick = (e) => {
        const btn = e.target.closest('[data-gm]');
        if (!btn) return;
        if (btn.dataset.gm === 'speak') { if (window.G1Audio) window.G1Audio.speak(q.q); return; }
        if (btn.dataset.gm === 'next') { qi++; renderQ(); return; }
        if (btn.dataset.gm === 'feed' && !locked) {
          locked = true;
          const pick = Number(btn.dataset.i);
          const ok = pick === q.answer;
          results[qi] = ok;
          ctx.onAnswer(q, ok);

          const whaleEl = container.querySelector('#gm-whale');
          const moodEl = container.querySelector('#gm-mood');
          const btns = container.querySelectorAll('.gm-snack');

          if (ok) {
            fedCount++;
            btn.classList.add('ok');
            whaleEl.classList.add('happy');
            whaleEl.style.transform = `scale(${(1 + fedCount * 0.14).toFixed(2)})`;
            moodEl.textContent = '💖 好好吃！我又長大一點了！';
          } else {
            btn.classList.add('wrong');
            btns[q.answer].classList.add('reveal-ok');
            whaleEl.classList.add('shy');
            moodEl.textContent = '💦 哎呀，這個點心不對喔～';
          }

          const fb = container.querySelector('#gm-fb');
          fb.innerHTML = `
            <div class="gm-fb-box ${ok ? 'ok' : 'bad'}">
              <span>${ok ? '🎉 小鯨魚開心轉圈！' : `🐳 正確答案是「${esc(q.options[q.answer])}」！`} ${esc(q.explain)}</span>
              <button class="wood-btn honey sm" data-gm="next">${qi + 1 < ctx.qs.length ? '下一題 ➜' : '看成績 🏁'}</button>
            </div>`;
          applyZy(fb, ctx.showZhuyin);
          applyZy(moodEl, ctx.showZhuyin);
        }
      };
    }

    renderQ();
    return () => { container.onclick = null; };
  }

  /* =========================================================
     4. ⚓ 海底尋寶釣魚樂（釣魚闖關風）
     ========================================================= */
  function mountFishingGame(container, ctx) {
    let qi = 0;
    let locked = false;
    const results = [];

    function renderQ() {
      if (qi >= ctx.qs.length) { ctx.onFinish(results); return; }
      locked = false;
      const q = ctx.qs[qi];
      const chestIcons = ['🧰', '🐚', '💎', '🏺'];

      container.innerHTML = `
        <div class="gm-header">
          <span class="gm-badge">⚓ 海底尋寶釣魚樂</span>
          <span class="gm-prog">第 ${qi + 1} / ${ctx.qs.length} 個寶藏</span>
        </div>
        <div class="gm-qbar">
          ${renderCompactVisual(q.visual)}
          <div class="gm-qtext"${q.noZyChars ? ` data-skip-chars="${esc(q.noZyChars)}"` : ''}>${esc(q.q)}</div>
          <button class="speak-btn sm" data-gm="speak">🔊</button>
        </div>
        <div class="gm-arena gm-fish-arena" id="fish-arena">
          <div class="gm-sub" id="gm-sub" style="left:50%">
            <span class="sub-body">🚤</span>
            <div class="sub-line" id="sub-line"></div>
          </div>
          <div class="gm-chests">
            ${q.options.map((opt, i) => `
              <button class="gm-chest${q.noZyOptions ? ' no-zy' : ''}" data-gm="hook" data-i="${i}">
                <span class="ch-ico">${chestIcons[i % 4]}</span>
                <span class="ch-txt">${esc(opt)}</span>
              </button>`).join('')}
          </div>
        </div>
        <div class="gm-fb" id="gm-fb"></div>`;

      applyZy(container, ctx.showZhuyin);
      if (ctx.autoSpeak && window.G1Audio) window.G1Audio.speak(q.q);

      container.onclick = (e) => {
        const btn = e.target.closest('[data-gm]');
        if (!btn) return;
        if (btn.dataset.gm === 'speak') { if (window.G1Audio) window.G1Audio.speak(q.q); return; }
        if (btn.dataset.gm === 'next') { qi++; renderQ(); return; }
        if (btn.dataset.gm === 'hook' && !locked) {
          locked = true;
          const pick = Number(btn.dataset.i);
          const ok = pick === q.answer;
          results[qi] = ok;

          // 潛水艇游到該寶箱上方並放下釣線
          const sub = container.querySelector('#gm-sub');
          const line = container.querySelector('#sub-line');
          const targets = [12.5, 37.5, 62.5, 87.5];
          sub.style.left = targets[pick] + '%';
          if (window.G1Audio) window.G1Audio.playWhistle();

          setTimeout(() => {
            line.classList.add('drop');
            setTimeout(() => {
              ctx.onAnswer(q, ok);
              const chests = container.querySelectorAll('.gm-chest');
              if (ok) {
                btn.classList.add('hooked', 'ok');
              } else {
                btn.classList.add('wrong');
                chests[q.answer].classList.add('reveal-ok');
              }
              const fb = container.querySelector('#gm-fb');
              fb.innerHTML = `
                <div class="gm-fb-box ${ok ? 'ok' : 'bad'}">
                  <span>${ok ? '💰 釣到閃亮大寶藏啦！' : `🦀 跑出一隻小螃蟹！正確寶箱是「${esc(q.options[q.answer])}」！`} ${esc(q.explain)}</span>
                  <button class="wood-btn honey sm" data-gm="next">${qi + 1 < ctx.qs.length ? '下一題 ➜' : '看成績 🏁'}</button>
                </div>`;
              applyZy(fb, ctx.showZhuyin);
            }, 340);
          }, 260);
        }
      };
    }

    renderQ();
    return () => { container.onclick = null; };
  }

  function mountGame(mode, container, ctx) {
    if (mode === 'bubble') return mountBubbleGame(container, ctx);
    if (mode === 'match') return mountMatchGame(container, ctx);
    if (mode === 'whale') return mountWhaleGame(container, ctx);
    if (mode === 'fishing') return mountFishingGame(container, ctx);
    return mountBubbleGame(container, ctx);
  }

  window.G1Games = { GAME_MODES, getDefaultGame, mountGame };
})();

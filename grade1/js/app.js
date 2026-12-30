/* 森林小火車｜一年級學習島 — 主程式（完全獨立於六年級進度） */
(function () {
  'use strict';

  const STATIONS = window.G1_STATIONS || [];
  const STORE_KEY = 'grade1-forest-express-v1';
  const CONDUCTORS = window.G1Heroes ? window.G1Heroes.HEROES : [
    { e: '🐳', n: '大翅鯨', skill: '巨浪水柱砲' }
  ];

  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');
  const $confetti = document.getElementById('confetti');

  let store = loadStore();
  let worldCtrl = null;
  let gameCleanup = null;
  let battleCtrl = null;
  let quiz = null;
  let modal = null; // 'stickers' | 'owl' | 'heroes' | null
  let draftConductor = CONDUCTORS[0].e;

  function loadStore() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && typeof s === 'object') {
        return {
          player: s.player || null,
          stars: s.stars || {},
          done: s.done || {},
          wrongs: s.wrongs || {},
          lastPlace: s.lastPlace || null,
          inProgress: s.inProgress || null,
          lastStation: typeof s.lastStation === 'number' ? s.lastStation : 0,
          autoSpeak: !!s.autoSpeak,
          showZhuyin: s.showZhuyin !== false,
          fontSize: s.fontSize || 'lg'
        };
      }
    } catch (e) { /* ignore */ }
    return { player: null, stars: {}, done: {}, wrongs: {}, lastPlace: null, inProgress: null, lastStation: 0, autoSpeak: false, showZhuyin: true, fontSize: 'lg' };
  }

  function saveStore(skipCloud, immediate) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
    if (!skipCloud && window.GCloud) {
      if (immediate && window.GCloud.pushNow) window.GCloud.pushNow();
      else window.GCloud.pushSoon();
    }
  }

  function applyFontSize() {
    document.documentElement.classList.remove('font-md', 'font-lg', 'font-xl');
    document.documentElement.classList.add('font-' + (store.fontSize || 'lg'));
  }
  applyFontSize();
  if (window.G1Audio) window.G1Audio.setAutoSpeak(store.autoSpeak);
  if (window.GCloud) {
    window.GCloud.init({
      grade: 'g1',
      getStore: () => store,
      applyStore(next) {
        store = Object.assign({ player: null, stars: {}, done: {}, wrongs: {}, lastPlace: null, inProgress: null, lastStation: 0, autoSpeak: false, showZhuyin: true, fontSize: 'lg' }, next);
        saveStore(true);
        applyFontSize();
        render();
      },
      onStatusChange() {
        const el = document.querySelector('[data-act="open-cloud"]');
        if (el && window.GCloud) {
          const st = window.GCloud.getStatus();
          el.textContent = st.syncing ? '☁️ 同步中…' : st.connected ? '☁️ 已同步' : '☁️ 雲端存檔';
          el.classList.toggle('active', st.connected);
        }
      }
    });
  }

  /* ---------- 統計工具 ---------- */
  const getStation = (id) => STATIONS.find((s) => s.id === id);
  const starsOf = (sid, li) => store.stars[sid + '-' + li] || 0;
  function getStationStats(st) {
    const stars = st.levels.reduce((sum, _, li) => sum + starsOf(st.id, li), 0);
    const max = st.levels.length * 3;
    const cleared = st.levels.filter((_, li) => starsOf(st.id, li) > 0).length;
    const hasCar = stars >= 3; // 拿滿 3 顆星就能掛上該站車廂，讓小一很快有成就感！
    const hasBadge = cleared === st.levels.length;
    return { stars, max, cleared, total: st.levels.length, hasCar, hasBadge };
  }
  const totalStars = () => STATIONS.reduce((s, st) => s + getStationStats(st).stars, 0);
  const maxStars = () => STATIONS.reduce((s, st) => s + getStationStats(st).max, 0);
  const totalBadges = () => STATIONS.filter((st) => getStationStats(st).hasBadge).length;
  const totalCars = () => STATIONS.filter((st) => getStationStats(st).hasCar).length;
  const wrongList = () => Object.values(store.wrongs || {});

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function starStr(n) { return '⭐'.repeat(n) + '☆'.repeat(3 - n); }

  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => $toast.classList.remove('show'), 2600);
  }

  function burstConfetti() {
    const icons = ['🫧', '⭐', '🐚', '🐠', '✨', '🌊'];
    $confetti.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement('span');
      sp.textContent = icons[i % icons.length];
      sp.style.left = (6 + Math.random() * 88) + '%';
      sp.style.animationDelay = (Math.random() * 0.35) + 's';
      $confetti.appendChild(sp);
    }
    setTimeout(() => { $confetti.innerHTML = ''; }, 2100);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- 動態圖示（時鐘 / 形狀 / Emoji） ---------- */
  function renderVisual(v) {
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
        const nx = 70 + Math.cos(rad) * 48;
        const ny = 70 + Math.sin(rad) * 48;
        nums += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="#4e3016">${k}</text>`;
      }
      return `<div class="visual-stage">
        <svg width="140" height="140" viewBox="0 0 140 140" aria-label="時鐘">
          <circle cx="70" cy="70" r="64" fill="#fffaf0" stroke="#c88135" stroke-width="6"/>
          <circle cx="70" cy="70" r="58" fill="none" stroke="#f0d9ae" stroke-width="2"/>
          ${nums}
          <line x1="70" y1="70" x2="70" y2="28" stroke="#3c2a1e" stroke-width="4" stroke-linecap="round" transform="rotate(${mAngle} 70 70)"/>
          <line x1="70" y1="70" x2="70" y2="40" stroke="#e85a4f" stroke-width="5.5" stroke-linecap="round" transform="rotate(${hAngle} 70 70)"/>
          <circle cx="70" cy="70" r="5" fill="#e85a4f"/>
        </svg>
      </div>`;
    }
    if (v === 'svg:triangle') {
      return `<div class="visual-stage"><svg width="120" height="106" viewBox="0 0 120 106"><polygon points="60,10 110,96 10,96" fill="#ffd166" stroke="#c97b16" stroke-width="5" stroke-linejoin="round"/></svg></div>`;
    }
    if (v === 'svg:circle') {
      return `<div class="visual-stage"><svg width="110" height="110" viewBox="0 0 110 110"><circle cx="55" cy="55" r="44" fill="#7bd3f6" stroke="#2c7fb8" stroke-width="5"/></svg></div>`;
    }
    if (v === 'svg:square') {
      return `<div class="visual-stage"><svg width="110" height="110" viewBox="0 0 110 110"><rect x="14" y="14" width="82" height="82" rx="6" fill="#ff8a7a" stroke="#c03d33" stroke-width="5"/></svg></div>`;
    }
    return `<div class="visual-stage">${v}</div>`;
  }

  /* ---------- 路由 ---------- */
  function go(hash) {
    if (window.G1Audio) window.G1Audio.stopSpeak();
    if (location.hash === hash) render();
    else location.hash = hash;
  }
  window.addEventListener('hashchange', render);

  function cleanupWorld() {
    if (worldCtrl) {
      worldCtrl.destroy();
      worldCtrl = null;
    }
    if (gameCleanup) {
      gameCleanup();
      gameCleanup = null;
    }
  }

  function render() {
    cleanupWorld();
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

    if (!store.player) {
      $app.innerHTML = viewCover();
      if (store.showZhuyin && window.G1Zhuyin) window.G1Zhuyin.annotateDOM($app);
      const inp = document.getElementById('name-input');
      if (inp) {
        inp.focus();
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') startAdventure(); });
      }
      return;
    }

    let html = '';
    let isWorld = false;

    if (parts[0] === 'station' && getStation(parts[1])) {
      quiz = null;
      html = viewStation(getStation(parts[1]));
    } else if (parts[0] === 'quiz' && getStation(parts[1])) {
      const st = getStation(parts[1]);
      const li = Number(parts[2]);
      if (!st.levels[li]) { go('#/station/' + st.id); return; }
      if (!quiz || quiz.sid !== st.id || quiz.li !== li) initQuiz(st, li);
      html = viewQuiz(st);
    } else if (parts[0] === 'treehouse') {
      quiz = null;
      if (totalBadges() < STATIONS.length) { go('#/'); return; }
      html = viewTreehouse();
    } else {
      quiz = null;
      isWorld = true;
      html = viewWorld();
    }

    $app.innerHTML = html + (
      modal === 'stickers' ? viewStickersModal()
      : modal === 'owl' ? viewOwlModal()
      : modal === 'heroes' ? viewHeroesModal()
      : ''
    );
    if (store.showZhuyin && window.G1Zhuyin) window.G1Zhuyin.annotateDOM($app);

    if (isWorld) mountWorld();

    if (quiz && quiz.phase === 'game' && window.G1Games) {
      const root = document.getElementById('game-root');
      if (root) {
        const st = getStation(quiz.sid);
        gameCleanup = window.G1Games.mountGame(quiz.gameMode, root, {
          qs: quiz.qs,
          showZhuyin: store.showZhuyin,
          autoSpeak: store.autoSpeak,
          onAnswer(q, ok) {
            const wKey = `${quiz.sid}-${quiz.li}-${q.origIdx}`;
            if (ok) {
              if (store.wrongs[wKey]) { delete store.wrongs[wKey]; saveStore(); }
              burstConfetti();
              if (battleCtrl) battleCtrl.triggerHeroAttack();
              else if (window.G1Audio) window.G1Audio.playCorrect();
            } else {
              store.wrongs[wKey] = {
                sid: st.id,
                li: quiz.li,
                stationName: st.name,
                stationEmoji: st.emoji,
                levelName: st.levels[quiz.li].name,
                q: q.q,
                answerText: q.options[q.answer],
                explain: q.explain
              };
              saveStore();
              if (battleCtrl) battleCtrl.triggerPirateAttack();
              else if (window.G1Audio) window.G1Audio.playWrong();
            }
          },
          onFinish(results) {
            quiz.results = results;
            finishQuiz();
          }
        });
      }
    }

    if (quiz && quiz.phase === 'q' && !quiz.answered && store.autoSpeak && window.G1Audio) {
      const q = quiz.qs[quiz.qi];
      window.G1Audio.speak(q.q);
    }
  }

  /* ---------- 共用頂部木質導覽列 ---------- */
  function renderTopbar(title, backHash) {
    const p = store.player;
    const wrongs = wrongList().length;
    const muted = window.G1Audio && window.G1Audio.isMuted();
    return `
      <header class="topbar">
        ${backHash ? `<button class="back-btn" data-act="nav" data-to="${backHash}">⬅️ 返回</button>` : ''}
        <div class="brand">
          <span>${title}</span>
          <small>一年級上學期</small>
        </div>
        <span class="pill">⭐ ${totalStars()} / ${maxStars()}</span>
        <button class="pill" data-act="open-stickers">🐚 貝殼章 ${totalBadges()}/${STATIONS.length}</button>
        <button class="pill ${wrongs ? 'alert' : ''}" data-act="open-owl">🐢 複習角${wrongs ? ` (${wrongs})` : ''}</button>
        <button class="pill ${store.showZhuyin ? 'active' : ''}" data-act="toggle-zhuyin" title="切換國字注音">${store.showZhuyin ? 'ㄅㄆㄇ 注音開' : 'ㄅㄆㄇ 注音關'}</button>
        <button class="pill active" data-act="cycle-font" title="切換字體大小">${store.fontSize === 'xl' ? '🔍 特大字' : store.fontSize === 'md' ? '🔍 標準字' : '🔍 大字'}</button>
        <button class="pill ${store.autoSpeak ? 'active' : ''}" data-act="toggle-autospeak" title="切換自動朗讀題目">${store.autoSpeak ? '🔊 自動唸題' : '🔈 點擊唸題'}</button>
        <button class="pill" data-act="toggle-mute" title="音效開關">${muted ? '🔇' : '🎵'}</button>
        <button class="pill ${window.GCloud && window.GCloud.getStatus().connected ? 'active' : ''}" data-act="open-cloud" title="跨裝置雲端同步與備份">${window.GCloud && window.GCloud.getStatus().connected ? '☁️ 已同步' : '☁️ 雲端存檔'}</button>
        <a class="pill" href="../index.html" title="前往六年級學習島">🏝️ 六年級島</a>
        <button class="pill active" data-act="open-heroes" title="點擊更換 21 種海洋英雄頭像">${p.avatar} ${esc(p.name)} ▾</button>
      </header>`;
  }

  /* ---------- 1. 出發車站（繪本封面） ---------- */
  function viewCover() {
    return `
      <div class="cover-wrap">
        <div class="cover-book">
          <div class="cover-train">🐳</div>
          <h1>蔚藍海底王國學習島</h1>
          <p class="sub">歡迎小一小探險家！開著黃色小潛水艇，和鯨魚、鯊魚、魟魚、水母與海馬一起巡游 8 座海底站，解鎖中央的珊瑚水晶宮吧！</p>
          <div class="field-label">✏️ 請輸入你的名字</div>
          <input id="name-input" class="name-input" maxlength="10" placeholder="例如：小花、阿寶" autocomplete="off" />
          <div class="field-label">🌊 選一位海洋英雄頭像（共 ${CONDUCTORS.length} 種，答對會放專屬絕招！）</div>
          <div class="conductor-grid hero-20-grid">
            ${CONDUCTORS.map((c) => `
              <button type="button" class="conductor-btn ${c.e === draftConductor ? 'selected' : ''}" data-act="pick-conductor" data-v="${c.e}">
                <span class="ce">${c.e}</span>
                <span class="cn">${c.n}</span>
              </button>`).join('')}
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="wood-btn" data-act="start-adventure">🫧 潛水出發！</button>
            <button class="wood-btn paper" data-act="open-cloud">☁️ 載入雲端紀錄</button>
          </div>
          <div class="cover-footer">
            想找六年級的哥哥姊姊？ <a href="../index.html">前往六年級學習島 →</a>
          </div>
        </div>
      </div>`;
  }

  function startAdventure() {
    const inp = document.getElementById('name-input');
    const name = inp ? inp.value.trim() : '';
    if (!name) { toast('請先輸入你的名字喔！'); return; }
    store.player = { name, avatar: draftConductor };
    saveStore();
    if (window.G1Audio) window.G1Audio.playWhistle();
    go('#/');
  }

  /* ---------- 2. 互動繪本王國地圖 ---------- */
  function viewWorld() {
    const idx = Math.max(0, Math.min(STATIONS.length - 1, store.lastStation || 0));
    const cur = STATIONS[idx];
    const stStats = getStationStats(cur);

    const carChips = STATIONS.map((s, i) => {
      const st = getStationStats(s);
      return `<button class="car-chip ${st.hasCar ? 'unlocked' : ''}" data-act="drive-to" data-i="${i}" title="開往${s.name}">
        ${s.emoji} ${st.hasCar ? s.carName : s.name} ${st.hasBadge ? '🚩' : ''}
      </button>`;
    }).join('');

    return `
      ${renderTopbar('🐳 蔚藍海底王國')}
      <main class="world-stage">
        <div class="canvas-frame">
          <canvas id="world-canvas" aria-label="一年級蔚藍海底王國地圖"></canvas>
        </div>
        <div class="station-dock" id="station-dock">
          ${renderDockInner(cur, idx, stStats)}
        </div>
        <div class="train-bar">
          <span class="tb-label">🫧 潛水泡泡艙 (${totalCars()}/${STATIONS.length})：</span>
          ${carChips}
        </div>
      </main>`;
  }

  function renderDockInner(st, idx, stats) {
    let resumeBtn = '';
    if (store.inProgress && getStation(store.inProgress.sid)) {
      const rSt = getStation(store.inProgress.sid);
      resumeBtn = `<button class="wood-btn leaf sm" data-act="nav" data-to="#/quiz/${rSt.id}/${store.inProgress.li}" title="接續上次未答完的題目">▶ 繼續第 ${store.inProgress.qi + 1} 題</button>`;
    } else if (store.lastPlace && getStation(store.lastPlace.sid)) {
      const lp = store.lastPlace;
      resumeBtn = `<button class="wood-btn leaf sm" data-act="nav" data-to="#/quiz/${lp.sid}/${lp.nextLi}" title="直接接著上次完成的範圍繼續闖關">▶ 繼續上次進度</button>`;
    }
    return `
      <div class="sd-icon">${st.emoji}</div>
      <div class="sd-info">
        <div class="sd-title">
          <span>${st.name}・${st.stationName}</span>
          <span class="sd-ver">${st.version}</span>
          <span style="font-size:.9rem;color:#b87400">⭐ ${stats.stars}/${stats.max}</span>
        </div>
        <div class="sd-desc">${st.desc}（點地圖上的海底泡泡站就能開潛水艇過去喔！）</div>
      </div>
      <div class="sd-actions">
        ${resumeBtn}
        <button class="wood-btn paper sm" data-act="drive-next" data-i="${idx}">🫧 下一站</button>
        <button class="wood-btn honey sm" data-act="nav" data-to="#/station/${st.id}">🐚 進站探險</button>
      </div>`;
  }

  function mountWorld() {
    const canvas = document.getElementById('world-canvas');
    if (!canvas || !window.G1World) return;
    worldCtrl = window.G1World.createWorld(canvas, {
      stations: STATIONS,
      initialIndex: store.lastStation || 0,
      getHero: () => (window.G1Heroes && store.player ? window.G1Heroes.getByAvatar(store.player.avatar) : null),
      getStationStats,
      getAllBadgesCount: totalBadges,
      onSelectStation(st, idx) {
        store.lastStation = idx;
        saveStore();
        const dock = document.getElementById('station-dock');
        if (dock) {
          dock.innerHTML = renderDockInner(st, idx, getStationStats(st));
          if (store.showZhuyin && window.G1Zhuyin) window.G1Zhuyin.annotateDOM(dock);
        }
      },
      onEnterStation(st, idx) {
        store.lastStation = idx;
        saveStore();
        go('#/station/' + st.id);
      },
      onTreehouse() {
        if (totalBadges() >= STATIONS.length) {
          go('#/treehouse');
        } else {
          toast(`🏰 還差 ${STATIONS.length - totalBadges()} 個海底貝殼章就能進入珊瑚水晶宮囉！`);
        }
      }
    });
  }

  /* ---------- 3. 翻開繪本車站頁 ---------- */
  function viewStation(st) {
    const stats = getStationStats(st);
    const stops = st.levels.map((lv, li) => {
      const s = starsOf(st.id, li);
      const dKey = st.id + '-' + li;
      const doneRec = store.done && store.done[dKey];
      const isResuming = store.inProgress && store.inProgress.sid === st.id && store.inProgress.li === li && store.inProgress.qi > 0;
      const gmId = window.G1Games ? window.G1Games.getDefaultGame(st.id, li) : 'bubble';
      const gm = window.G1Games ? window.G1Games.GAME_MODES.find((m) => m.id === gmId) : null;
      const statusText = isResuming
        ? `📌 續玩第 ${store.inProgress.qi + 1}/${lv.questions.length} 題 →`
        : s > 0
          ? (doneRec ? `✅ 最佳 ${doneRec.correct}/${doneRec.total}・再玩 →` : '✅ 已完成・再玩 →')
          : doneRec
            ? `📝 已練習 ${doneRec.correct}/${doneRec.total}・再挑戰 →`
            : '出發闖關 →';
      return `
        <button class="stop-card ${s > 0 || doneRec ? 'cleared' : ''}" style="--accent:${st.color}" data-act="nav" data-to="#/quiz/${st.id}/${li}">
          <div class="sc-top">
            <span class="sc-icon">${lv.icon}</span>
            <span class="sc-stars">${starStr(s)}</span>
          </div>
          <div class="sc-name">第 ${li + 1} 站・${esc(lv.name)}</div>
          <div class="sc-unit">${esc(lv.unit)}</div>
          <div class="sc-meta">
            <span>${gm ? `${gm.icon} ${gm.name}` : `共 ${lv.questions.length} 題`}</span>
            <span>${statusText}</span>
          </div>
        </button>`;
    }).join('');

    return `
      ${renderTopbar(`${st.emoji} ${st.name}`, '#/')}
      <main class="storybook-wrap">
        <div class="open-book" style="--accent:${st.color}">
          <aside class="book-left">
            <div class="station-emblem">${st.emoji}</div>
            <div>
              <h2>${st.stationName}</h2>
              <div style="margin-top:6px"><span class="pill" style="font-size:.85rem">📚 ${st.version}</span></div>
            </div>
            <p class="story-quote">${st.desc}</p>
            <div class="stat-row">
              <span class="pill">⭐ ${stats.stars} / ${stats.max}</span>
              <span class="pill">${stats.hasCar ? `🫧 已掛上${st.carName}` : '🫧 滿 3 星送泡泡艙'}</span>
              <span class="pill">${stats.hasBadge ? '🚩 已拿貝殼章' : `🚩 完成 ${stats.cleared}/${stats.total} 站`}</span>
            </div>
            <div style="margin-top:auto">
              <button class="wood-btn paper sm" style="width:100%" data-act="nav" data-to="#/">🐳 回到海底王國</button>
            </div>
          </aside>
          <section class="book-right">
            <div class="section-title">
              <span>🗺️ 課本單元泡泡站（任選一站出發！）</span>
            </div>
            <div class="stop-list">${stops}</div>
          </section>
        </div>
      </main>`;
  }

  /* ---------- 4. 繪本闖關答題頁 ---------- */
  function initQuiz(st, li) {
    const lv = st.levels[li];
    const qs = lv.questions.map((q, origIdx) => {
      const order = shuffle(q.options.map((_, i) => i));
      return {
        ...q,
        origIdx,
        options: order.map((i) => q.options[i]),
        answer: order.indexOf(q.answer)
      };
    });
    const defGame = window.G1Games ? window.G1Games.getDefaultGame(st.id, li) : 'bubble';
    if (battleCtrl) { battleCtrl.destroy(); battleCtrl = null; }
    if (window.G1Battle && store.player) {
      battleCtrl = window.G1Battle.createBattle({
        avatar: store.player.avatar,
        seed: STATIONS.indexOf(st) * 7 + li,
        totalQ: qs.length
      });
    }
    const savedProg = store.inProgress && store.inProgress.sid === st.id && store.inProgress.li === li && store.inProgress.qi > 0 && store.inProgress.qi < qs.length
      ? store.inProgress
      : null;
    quiz = {
      sid: st.id,
      li,
      phase: savedProg ? 'q' : 'intro',
      gameMode: defGame,
      qi: savedProg ? savedProg.qi : 0,
      qs,
      results: savedProg && Array.isArray(savedProg.results) ? savedProg.results.slice(0, savedProg.qi) : [],
      answered: false,
      picked: null,
      earned: 0
    };
    if (savedProg) {
      setTimeout(() => toast(`📌 已自動接續上次進度：第 ${savedProg.qi + 1} / ${qs.length} 題！`), 120);
    }
  }

  function viewQuiz(st) {
    const lv = st.levels[quiz.li];
    const back = '#/station/' + st.id;
    let inner = '';

    if (quiz.phase === 'intro') {
      const modes = window.G1Games ? window.G1Games.GAME_MODES : [];
      const recId = window.G1Games ? window.G1Games.getDefaultGame(st.id, quiz.li) : 'bubble';
      inner = `
        ${battleCtrl ? battleCtrl.renderHTML() : ''}
        <div class="quiz-head">
          <span class="quiz-tag">${st.emoji} ${st.name}・${esc(lv.unit)}</span>
          <button class="speak-btn sm" data-act="speak-summary" title="唸出重點">🔊</button>
        </div>
        <h2 style="margin:4px 0;font-size:1.5rem;color:var(--reef-dark)">${lv.icon} ${esc(lv.name)}</h2>
        <div class="summary-box" style="margin:10px 0 12px;padding:12px 14px">
          <strong style="color:var(--reef-dark)">🌟 出發前先看小秘笈：</strong>
          <ul>${lv.summary.map((line) => `<li>💡 ${esc(line)}</li>`).join('')}</ul>
        </div>
        <div class="mode-picker">
          <div class="mode-picker-title">🎮 選一種喜歡的玩法出發闖關吧！</div>
          <div class="mode-grid">
            ${modes.map((m) => `
              <button class="mode-btn ${m.id === recId ? 'rec' : ''}" data-act="start-game" data-mode="${m.id}">
                <span class="mi">${m.icon}</span>
                <span>${m.name}</span>
                ${m.id === recId ? '<span class="mtag">推薦</span>' : ''}
              </button>`).join('')}
            <button class="mode-btn" data-act="quiz-begin">
              <span class="mi">📖</span>
              <span>繪本答題</span>
            </button>
          </div>
        </div>`;
    } else if (quiz.phase === 'game') {
      inner = `${battleCtrl ? battleCtrl.renderHTML() : ''}<div id="game-root"></div>`;
    } else if (quiz.phase === 'q') {
      const q = quiz.qs[quiz.qi];
      const total = quiz.qs.length;
      const pct = ((quiz.qi + (quiz.answered ? 1 : 0)) / total) * 100;
      const ok = quiz.results[quiz.qi];

      const choicesHtml = q.options.map((opt, i) => {
        let cls = '';
        if (quiz.answered) {
          if (i === q.answer) cls = 'correct';
          else if (i === quiz.picked) cls = 'wrong';
        }
        return `
          <div class="choice-wrap">
            <button class="choice-btn ${cls}${q.noZyOptions ? ' no-zy' : ''}" data-act="quiz-pick" data-i="${i}" ${quiz.answered ? 'disabled' : ''}>
              <span class="badge-num">${i + 1}</span>
              <span>${esc(opt)}</span>
            </button>
            <button class="speak-btn sm" data-act="speak-opt" data-i="${i}" title="聽這個選項">🔊</button>
          </div>`;
      }).join('');

      const feedbackHtml = quiz.answered ? `
        <div class="feedback-card ${ok ? 'ok' : 'bad'}">
          <div class="fb-title">
            <span>${ok ? '🎉 太棒了，答對囉！' : '🐢 沒關係，海龜船長陪你看看答案！'}</span>
            <button class="speak-btn sm" data-act="speak-explain" title="聽解析">🔊</button>
          </div>
          ${ok ? '' : `<div>正確答案是：<b>${esc(q.options[q.answer])}</b></div>`}
          <div>📝 ${esc(q.explain)}</div>
        </div>
        <div class="quiz-actions">
          <button class="wood-btn honey" data-act="quiz-next">${quiz.qi + 1 < total ? '下一題 ➜' : '看看成績 🏁'}</button>
        </div>` : '';

      inner = `
        ${battleCtrl ? battleCtrl.renderHTML() : ''}
        <div class="quiz-head">
          <span class="quiz-tag">${lv.icon} ${esc(lv.name)}</span>
          <span class="pill" style="font-size:.88rem">第 ${quiz.qi + 1} / ${total} 題</span>
        </div>
        <div class="track-bar"><div class="track-fill" style="width:${pct}%"></div></div>
        ${renderVisual(q.visual)}
        <div class="q-row">
          <div class="q-text"${q.noZyChars ? ` data-skip-chars="${esc(q.noZyChars)}"` : ''}>${esc(q.q)}</div>
          <button class="speak-btn" data-act="speak-q" title="唸題目">🔊</button>
        </div>
        <div class="choices">${choicesHtml}</div>
        ${feedbackHtml}`;
    } else {
      const correct = quiz.results.filter(Boolean).length;
      const total = quiz.qs.length;
      const s = quiz.earned;
      const hasNext = quiz.li + 1 < st.levels.length;
      inner = `
        <div class="result-box">
          <div style="font-size:3.5rem">${s === 3 ? '🏆' : s > 0 ? '🎉' : '🐳'}</div>
          <h2 style="margin:6px 0;color:var(--wood-dark)">${s === 3 ? '滿分通關！超級厲害！' : s > 0 ? '闖關成功！繼續加油！' : '差一點點，再挑戰一次吧！'}</h2>
          <div class="result-stars">${[0, 1, 2].map((k) => `<span>${k < s ? '⭐' : '☆'}</span>`).join('')}</div>
          <p style="font-size:1.15rem;font-weight:800">答對 ${correct} / ${total} 題</p>
          <div class="quiz-actions" style="justify-content:center">
            <button class="wood-btn paper" data-act="quiz-retry">🔁 再玩一次</button>
            <button class="wood-btn paper" data-act="nav" data-to="${back}">📖 回車站</button>
            ${hasNext ? `<button class="wood-btn leaf" data-act="nav" data-to="#/quiz/${st.id}/${quiz.li + 1}">下一站 ➜</button>` : ''}
          </div>
        </div>`;
    }

    return `${renderTopbar(`${st.emoji} ${st.name}`, back)}<main class="quiz-wrap"><div class="quiz-book">${inner}</div></main>`;
  }

  function finishQuiz() {
    const st = getStation(quiz.sid);
    const before = getStationStats(st);
    const hadAll = totalBadges() === STATIONS.length;

    const correct = quiz.results.filter(Boolean).length;
    const ratio = correct / quiz.qs.length;
    const s = ratio === 1 ? 3 : ratio >= 0.75 ? 2 : ratio >= 0.5 ? 1 : 0;

    const key = st.id + '-' + quiz.li;
    store.stars[key] = Math.max(store.stars[key] || 0, s);
    store.done = store.done || {};
    const prevDone = store.done[key];
    store.done[key] = {
      correct: Math.max((prevDone && prevDone.correct) || 0, correct),
      total: quiz.qs.length,
      stars: store.stars[key],
      at: Date.now()
    };
    store.lastPlace = {
      sid: st.id,
      li: quiz.li,
      nextLi: quiz.li + 1 < st.levels.length ? quiz.li + 1 : quiz.li,
      stationName: st.name,
      stationEmoji: st.emoji,
      levelName: st.levels[quiz.li].name
    };
    store.inProgress = null;
    saveStore(false, true);

    quiz.earned = s;
    quiz.phase = 'result';
    render();

    if (s > 0) {
      burstConfetti();
      if (window.G1Audio) window.G1Audio.playFanfare();
    }
    const after = getStationStats(st);
    if (!before.hasCar && after.hasCar) {
      setTimeout(() => toast(`🫧 解鎖「${st.carName}」！小潛水艇隊伍變長囉！`), 500);
    }
    if (!before.hasBadge && after.hasBadge) {
      setTimeout(() => toast(`🚩 獲得「${st.name}」閃亮貝殼章！`), 2200);
    }
    if (!hadAll && totalBadges() === STATIONS.length) {
      setTimeout(() => toast('🏰 珊瑚水晶宮解鎖了！快回海底地圖看看！'), 4000);
    }
  }

  /* ---------- 5. 貼紙簿 / 貓頭鷹複習角 / 彩虹樹屋獎狀 ---------- */
  function viewStickersModal() {
    const p = store.player;
    return `
      <div class="modal-bg" data-act="close-bg">
        <div class="modal-book">
          <div class="modal-head">
            <h2>🐚 ${esc(p.name)} 的海底貝殼收藏冊</h2>
            <button class="back-btn" data-act="close-modal">✖️ 關閉</button>
          </div>
          <p style="margin:0;color:var(--ink-soft)">每個海底站滿 3 顆星就能掛上彩色泡泡艙，把站裡每一關都拿到星星就能收集到閃亮貝殼章喔！</p>
          <div class="sticker-grid">
            ${STATIONS.map((s) => {
              const st = getStationStats(s);
              return `<div class="sticker-card ${st.hasBadge ? 'got' : ''}">
                <span class="se">${s.sticker}</span>
                <div>${s.name}</div>
                <small>⭐ ${st.stars}/${st.max}</small><br>
                <small style="color:var(--reef)">${st.hasCar ? '🫧 有泡泡艙' : '🔒 未解鎖泡泡艙'}</small>
              </div>`;
            }).join('')}
          </div>
          <div class="quiz-actions" style="justify-content:space-between;margin-top:20px">
            <button class="wood-btn paper sm" data-act="reset-player">🔄 換人／重新開始</button>
            <button class="wood-btn honey sm" data-act="close-modal">繼續海底探險</button>
          </div>
        </div>
      </div>`;
  }

  function viewOwlModal() {
    const items = wrongList();
    return `
      <div class="modal-bg" data-act="close-bg">
        <div class="modal-book">
          <div class="modal-head">
            <h2>🐢 海龜親子複習角</h2>
            <button class="back-btn" data-act="close-modal">✖️ 關閉</button>
          </div>
          ${items.length === 0
            ? `<p style="text-align:center;padding:24px 0;color:var(--ink-soft);font-weight:800">🎉 太厲害了！目前沒有需要複習的錯題喔！</p>`
            : `<p style="margin:0 0 12px;color:var(--ink-soft)">這裡會記錄答錯過的題目，爸媽可以陪孩子一起看提示，回到原單元答對就會自動飛走喔！</p>
               ${items.map((w) => `
                 <div class="wrong-item">
                   <div class="wi-head">${w.stationEmoji} ${esc(w.stationName)}・${esc(w.levelName)}</div>
                   <div class="wi-q">${esc(w.q)}</div>
                   <div style="color:#2b7a43;font-weight:800;margin-bottom:4px">✅ 正確答案：${esc(w.answerText)}</div>
                   <div style="font-size:.92rem;color:var(--ink-soft);margin-bottom:10px">📝 ${esc(w.explain)}</div>
                   <button class="wood-btn leaf sm" data-act="nav" data-to="#/quiz/${w.sid}/${w.li}">🫧 去這一站重練</button>
                 </div>`).join('')}`
          }
        </div>
      </div>`;
  }

  function viewHeroesModal() {
    const cur = store.player ? store.player.avatar : CONDUCTORS[0].e;
    const curHero = window.G1Heroes ? window.G1Heroes.getByAvatar(cur) : CONDUCTORS[0];
    return `
      <div class="modal-bg" data-act="close-bg">
        <div class="modal-book hero-modal">
          <div class="modal-head">
            <h2>🌊 切換海洋英雄頭像（共 ${CONDUCTORS.length} 種）</h2>
            <button class="back-btn" data-act="close-modal">✖️ 關閉</button>
          </div>
          <p style="margin:0 0 10px;color:var(--ink-soft)">目前角色：<b>${curHero.e} ${curHero.n}</b>（專屬絕招：<b>⚡ ${curHero.skill}</b>）。點任一隻海洋生物就能立刻變身，地圖上的角色也會一起變喔！</p>
          <div class="hero-picker-grid">
            ${CONDUCTORS.map((h) => `
              <button type="button" class="hero-pick-card ${h.e === cur ? 'selected' : ''}" data-act="switch-hero" data-v="${h.e}">
                <span class="hp-e">${h.e}</span>
                <span class="hp-n">${h.n}</span>
                <span class="hp-sk">⚡${h.skill}</span>
              </button>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function viewTreehouse() {
    const d = new Date();
    return `
      ${renderTopbar('🏰 珊瑚水晶宮', '#/')}
      <main class="quiz-wrap">
        <div class="quiz-book cert-card">
          <div style="font-size:4.2rem">🏰🐳🏆</div>
          <h1>一年級海底王國探險獎狀</h1>
          <p style="font-size:1.3rem">恭喜 <b>${store.player.avatar} ${esc(store.player.name)}</b> 小船長</p>
          <p style="font-size:1.08rem">成功駕駛黃色小潛水艇，征服一年級全部 ${STATIONS.length} 座海底學習站！</p>
          <p style="font-size:1.6rem;font-weight:900;color:#b87400">⭐ ${totalStars()} / ${maxStars()}</p>
          <p style="font-size:2rem;letter-spacing:6px">${STATIONS.map((s) => s.sticker).join('')}</p>
          <p style="color:var(--ink-soft)">${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日</p>
          <div class="quiz-actions" style="justify-content:center">
            <button class="wood-btn honey" onclick="window.print()">🖨️ 列印獎狀</button>
            <button class="wood-btn paper" data-act="nav" data-to="#/">🐳 回海底地圖</button>
          </div>
        </div>
      </main>`;
  }

  /* ---------- 事件處理 ---------- */
  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'close-bg' && e.target !== el) return;

    switch (act) {
      case 'pick-conductor':
        draftConductor = el.dataset.v;
        $app.querySelectorAll('.conductor-btn').forEach((b) => b.classList.toggle('selected', b === el));
        break;
      case 'start-adventure':
        startAdventure();
        break;
      case 'nav':
        modal = null;
        go(el.dataset.to);
        break;
      case 'drive-to':
        if (worldCtrl) worldCtrl.driveTo(Number(el.dataset.i), false);
        break;
      case 'drive-next':
        if (worldCtrl) worldCtrl.driveTo((Number(el.dataset.i) + 1) % STATIONS.length, false);
        break;
      case 'open-heroes':
        modal = 'heroes';
        render();
        break;
      case 'switch-hero': {
        if (store.player) {
          store.player.avatar = el.dataset.v;
          saveStore();
          const h = window.G1Heroes ? window.G1Heroes.getByAvatar(store.player.avatar) : null;
          toast(h ? `${h.e} 變身成「${h.n}」！絕招：${h.skill}` : '✨ 已更換海洋頭像！');
        }
        modal = null;
        render();
        break;
      }
      case 'open-cloud':
        if (window.GCloud) window.GCloud.openModal();
        break;
      case 'open-stickers':
        modal = 'stickers';
        render();
        break;
      case 'open-owl':
        modal = 'owl';
        render();
        break;
      case 'close-modal':
      case 'close-bg':
        modal = null;
        render();
        break;
      case 'cycle-font': {
        const order = ['lg', 'xl', 'md'];
        store.fontSize = order[(order.indexOf(store.fontSize || 'lg') + 1) % order.length];
        applyFontSize();
        saveStore();
        toast(store.fontSize === 'xl' ? '🔍 已切換為「特大字」' : store.fontSize === 'lg' ? '🔍 已切換為「大字」' : '🔍 已切換為「標準字」');
        render();
        break;
      }
      case 'toggle-zhuyin':
        store.showZhuyin = !store.showZhuyin;
        saveStore();
        toast(store.showZhuyin ? 'ㄅㄆㄇ 已開啟注音符號' : '已隱藏注音符號');
        render();
        break;
      case 'toggle-autospeak':
        store.autoSpeak = !store.autoSpeak;
        function applyFontSize() {
    document.documentElement.classList.remove('font-md', 'font-lg', 'font-xl');
    document.documentElement.classList.add('font-' + (store.fontSize || 'lg'));
  }
  applyFontSize();
  if (window.G1Audio) window.G1Audio.setAutoSpeak(store.autoSpeak);
        saveStore();
        toast(store.autoSpeak ? '🔊 已開啟自動唸題' : '🔈 改為手動點擊小喇叭唸題');
        render();
        break;
      case 'toggle-mute':
        if (window.G1Audio) {
          window.G1Audio.setMuted(!window.G1Audio.isMuted());
          toast(window.G1Audio.isMuted() ? '🔇 已靜音' : '🎵 已開啟音效與朗讀');
          render();
        }
        break;
      case 'reset-player':
        if (confirm('確定要換一位小朋友或重新開始嗎？只會清除本機一年級進度並登出雲端帳號，六年級進度會完整保留！')) {
          if (window.GCloud) window.GCloud.logout();
          store = { player: null, stars: {}, done: {}, wrongs: {}, lastPlace: null, inProgress: null, lastStation: 0, autoSpeak: store.autoSpeak, showZhuyin: store.showZhuyin, fontSize: store.fontSize };
          saveStore(true);
          modal = null;
          quiz = null;
          go('#/');
        }
        break;
      case 'start-game':
        quiz.gameMode = el.dataset.mode || 'bubble';
        quiz.lastWasGame = true;
        quiz.phase = 'game';
        render();
        break;
      case 'quiz-begin':
        quiz.lastWasGame = false;
        quiz.phase = 'q';
        render();
        break;
      case 'quiz-pick': {
        if (!quiz || quiz.answered) break;
        const pick = Number(el.dataset.i);
        const q = quiz.qs[quiz.qi];
        const ok = pick === q.answer;
        quiz.picked = pick;
        quiz.results[quiz.qi] = ok;
        quiz.answered = true;

        const wKey = `${quiz.sid}-${quiz.li}-${q.origIdx}`;
        if (ok) {
          if (store.wrongs[wKey]) {
            delete store.wrongs[wKey];
          }
          burstConfetti();
        } else {
          const st = getStation(quiz.sid);
          store.wrongs[wKey] = {
            sid: st.id,
            li: quiz.li,
            stationName: st.name,
            stationEmoji: st.emoji,
            levelName: st.levels[quiz.li].name,
            q: q.q,
            answerText: q.options[q.answer],
            explain: q.explain
          };
        }
        // 每答一題就立刻自動存檔當前進度，關掉網頁下次也能從下一題接著玩！
        store.inProgress = {
          sid: quiz.sid,
          li: quiz.li,
          qi: Math.min(quiz.qs.length - 1, quiz.qi + 1),
          results: quiz.results.slice()
        };
        saveStore();
        render();
        if (battleCtrl) {
          if (ok) battleCtrl.triggerHeroAttack();
          else battleCtrl.triggerPirateAttack();
        } else if (window.G1Audio) {
          if (ok) window.G1Audio.playCorrect();
          else window.G1Audio.playWrong();
        }
        break;
      }
      case 'quiz-next':
        if (window.G1Audio) window.G1Audio.stopSpeak();
        if (quiz.qi + 1 < quiz.qs.length) {
          quiz.qi++;
          quiz.answered = false;
          quiz.picked = null;
          render();
        } else {
          finishQuiz();
        }
        break;
      case 'quiz-retry': {
        const st = getStation(quiz.sid);
        const prevMode = quiz.gameMode;
        const wasGame = !!prevMode && quiz.lastWasGame;
        store.inProgress = null;
        saveStore();
        initQuiz(st, quiz.li);
        quiz.gameMode = prevMode;
        quiz.phase = wasGame ? 'game' : 'q';
        render();
        break;
      }
      case 'speak-summary': {
        const st = getStation(quiz.sid);
        const lv = st.levels[quiz.li];
        if (window.G1Audio) window.G1Audio.speak(lv.name + '。' + lv.summary.join(' '));
        break;
      }
      case 'speak-q': {
        const q = quiz.qs[quiz.qi];
        if (window.G1Audio) window.G1Audio.speak(q.q);
        break;
      }
      case 'speak-opt': {
        const q = quiz.qs[quiz.qi];
        const opt = q.options[Number(el.dataset.i)];
        if (window.G1Audio) window.G1Audio.speak(opt);
        break;
      }
      case 'speak-explain': {
        const q = quiz.qs[quiz.qi];
        if (window.G1Audio) window.G1Audio.speak(q.explain);
        break;
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal) {
      modal = null;
      render();
    }
  });

  render();
})();

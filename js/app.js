/* 六年級學習島 — 主程式（純 HTML/CSS/JS，不需安裝任何套件） */
(function () {
  'use strict';

  const ISLANDS = window.ISLANDS;
  const art = window.Islanders;
  const AVATARS = window.AVATARS;
  const STORE_KEY = 'learning-island-v1';
  const LANDMARK_POS = [
    { x: 20, y: 66 },
    { x: 50, y: 34 },
    { x: 80, y: 62 },
    { x: 62, y: 82 },
    { x: 34, y: 82 }
  ];
  const DECOS = [
    { e: '🌴', x: 8, y: 30 }, { e: '🌳', x: 88, y: 28 }, { e: '🌺', x: 36, y: 56 },
    { e: '🪨', x: 66, y: 44 }, { e: '🌴', x: 92, y: 74 }, { e: '🍄', x: 12, y: 82 }
  ];

  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');

  /* ---------- 狀態 ---------- */
  let store = load();
  let quiz = null;      // 進行中的關卡
  let modal = null;     // 'bag' | null

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && typeof s === 'object') return { player: s.player || null, stars: s.stars || {}, stop: s.stop, visited: s.visited || [] };
    } catch (e) { /* ignore */ }
    return { player: null, stars: {} };
  }
  function save(skipCloud, immediate) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
    if (!skipCloud && window.GCloud) {
      if (immediate && window.GCloud.pushNow) window.GCloud.pushNow();
      else window.GCloud.pushSoon();
    }
  }

  if (window.GCloud) {
    window.GCloud.init({
      grade: 'g6',
      getStore: () => store,
      applyStore(next) {
        store = Object.assign({ player: null, stars: {}, visited: [] }, next);
        save(true);
        render();
      },
      onStatusChange() {
        const el = document.querySelector && document.querySelector('[data-act="open-cloud"]');
        if (el && window.GCloud) {
          const st = window.GCloud.getStatus();
          el.textContent = st.syncing ? '☁️ 同步中…' : st.connected ? '☁️ 已同步' : '☁️ 雲端存檔';
        }
      }
    });
  }

  const getIsland = (id) => ISLANDS.find((i) => i.id === id);
  const quizLevels = (isl, practice) => practice ? isl.lessons : isl.levels;
  const starsOf = (id, li) => store.stars[id + '-' + li] || 0;
  const islandStars = (isl) => isl.levels.reduce((s, _, li) => s + starsOf(isl.id, li), 0);
  const islandMax = (isl) => isl.levels.length * 3;
  const hasBadge = (isl) => isl.levels.every((_, li) => starsOf(isl.id, li) > 0);
  const badgeCount = () => ISLANDS.filter(hasBadge).length;
  const totalStars = () => ISLANDS.reduce((s, i) => s + islandStars(i), 0);
  const maxStars = () => ISLANDS.reduce((s, i) => s + islandMax(i), 0);
  const isUnlocked = (isl, li) => li === 0 || starsOf(isl.id, li - 1) > 0;
  const starStr = (n, max = 3) => '⭐'.repeat(n) + '☆'.repeat(max - n);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => $toast.classList.remove('show'), 2600);
  }
  window.SkyToast = toast;
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function themeVars(isl) { return `--c1:${isl.color};--c2:${isl.color2};`; }

  /* ---------- 路由 ---------- */
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  window.addEventListener('hashchange', render);

  let leaveMap;
  function render() {
    leaveMap?.();
    leaveMap = null;
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!store.player) { $app.innerHTML = viewPort(); afterPort(); return; }

    let html;
    if (parts[0] === 'island' && getIsland(parts[1])) {
      html = viewIsland(getIsland(parts[1]));
    } else if (['level', 'book'].includes(parts[0]) && getIsland(parts[1])) {
      const isl = getIsland(parts[1]);
      const li = Number(parts[2]);
      const practice = parts[0] === 'book';
      if (!quizLevels(isl, practice)[li] || (!practice && !isUnlocked(isl, li))) { go('#/island/' + isl.id); return; }
      const topic = practice && parts[3] !== undefined ? Number(parts[3]) : null;
      if (topic !== null && !isl.lessons[li].topics[topic]) { go('#/book/'+isl.id+'/'+li); return; }
      if (!quiz || quiz.islandId !== isl.id || quiz.li !== li || quiz.practice !== practice || quiz.topic !== topic)
        startQuiz(isl, li, practice, topic);
      html = viewQuiz(isl);
    } else if (parts[0] === 'family') {
      html = familyReview();
    } else if (parts[0] === 'treasure') {
      if (badgeCount() < ISLANDS.length) { go('#/'); return; }
      html = viewTreasure();
    } else {
      html = viewMap();
    }
    if (!['level', 'book'].includes(parts[0])) quiz = null;
    $app.innerHTML = '<div class="sea-deco"></div>' + html + (modal === 'bag' ? viewBag() : '');
    const tour = $app.querySelector('.tour');
    if (tour && !modal) {
      leaveMap = window.Walk.mount(tour, store, save, badgeCount(), isl =>
        Math.max(0, isl.levels.findIndex((_, li) => !starsOf(isl.id, li))));
    }
    const input = $app.querySelector('#fill-input');
    if (input) input.focus();
  }

  /* ---------- 出發港口 ---------- */
  let draftAvatar = AVATARS[0];
  function viewPort() {
    return `
      <div class="sea-deco"></div>
      <div class="port">
        <div class="card">
          <div class="boat">${art.avatar(draftAvatar)}</div>
          <h1>天空冒險者</h1>
          <p class="sub">六上學習島 · 答對四道不同的題目，孵出你的第一隻龍！</p>
          <div class="label">✍️ 探險家的名字</div>
          <input id="name-input" maxlength="12" placeholder="輸入你的名字" autocomplete="off" />
          <div class="label">選擇職業或原有角色</div>
          <div class="avatar-grid">
            ${AVATARS.map((a) => `<button type="button" data-act="avatar" data-v="${a}" class="${a === draftAvatar ? 'selected' : ''}">${art.avatar(a,{portrait:true})}<small>${art.name(a)}</small></button>`).join('')}
          </div>
          <button class="btn" data-act="start">前往天空之城 ➜</button>
        </div>
      </div>`;
  }
  function afterPort() {
    const input = document.getElementById('name-input');
    input.focus();
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); });
  }
  function startGame() {
    const name = document.getElementById('name-input').value.trim();
    if (!name) { toast('請先輸入你的名字喔！'); return; }
    store.player = { name, avatar: draftAvatar };
    save();
    go('#/');
  }

  function topbar(title, back) {
    const p = store.player;
    const lv = window.SkyRPG ? window.SkyRPG.getLevelInfo(p).level : 1;
    const cry = window.SkyRPG ? window.SkyRPG.ensure(p).crystals : 0;
    return `
      <div class="topbar">
        ${back ? `<button class="icon-btn" data-act="nav" data-to="${back}" aria-label="返回">⬅️</button>` : ''}
        <div class="title">${title}</div>
        <span class="chip" data-lv-chip title="冒險者等級（最高 99 級）">⚡ Lv.${lv}</span>
        <span class="chip" data-cry-chip title="星耀晶石（商店與神獸蛋貨幣）">💎 ${cry}</span>
        <span class="chip">⭐ ${totalStars()} / ${maxStars()}</span>
        <button class="chip" style="border:none" data-act="bag">🎒 ${badgeCount()}/${ISLANDS.length}</button>
        <button class="chip" style="border:none" data-act="open-cloud">${window.GCloud && window.GCloud.getStatus().connected ? '☁️ 已同步' : '☁️ 雲端存檔'}</button>
        <a class="chip" href="grade1/index.html" style="text-decoration:none;color:inherit" title="前往一年級海底世界">🐳 一年級島</a>
        <span class="chip">${art.avatar(p.avatar,{portrait:true})} ${esc(p.name)}</span>
      </div>`;
  }

  /* ---------- 群島地圖 ---------- */
  function viewMap() {
    return topbar('天空冒險者 · 六上') + window.Walk.map(store.player, badgeCount());
  }

  /* ---------- 島嶼頁 ---------- */
  function viewIsland(isl) {
    const n = isl.levels.length;
    const pos = LANDMARK_POS.slice(0, n);
    const currentLi = isl.levels.findIndex((_, li) => isUnlocked(isl, li) && starsOf(isl.id, li) === 0);

    let trail = '';
    for (let k = 0; k < n - 1; k++) {
      const a = pos[k], b = pos[k + 1];
      const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) + (k % 2 ? 18 : -6);
      const done = starsOf(isl.id, k) > 0;
      trail += `<path vector-effect="non-scaling-stroke" class="${done ? 'done' : ''}" d="M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}" />`;
    }

    const landmarks = isl.levels.map((lv, li) => {
      const unlocked = isUnlocked(isl, li);
      const s = starsOf(isl.id, li);
      const p = pos[li];
      return `
        <button class="landmark ${unlocked ? '' : 'locked'} ${li === currentLi ? 'current' : ''}"
          style="left:${p.x}%;top:${p.y}%" data-act="${unlocked ? 'nav' : 'locked'}" data-to="#/level/${isl.id}/${li}">
          ${li === currentLi ? `<span class="you">${art.avatar(store.player.avatar,{shirt:store.player.shirt})}</span>` : ''}
          <div class="disc">${lv.icon}${unlocked ? '' : '<span class="lock">🔒</span>'}</div>
          <span class="lname">第 ${li + 1} 關．${lv.name}</span>
          <span class="lstars">${unlocked ? starStr(s) : ''}</span>
        </button>`;
    }).join('');

    return `
      ${topbar(`${isl.emoji} ${isl.name}`, '#/')}
      <div class="island-page" style="${themeVars(isl)}">
        <div class="island-hero">
          <div class="big">${isl.emoji}</div>
          <div>
            <h2>${isl.name}</h2>
            <p>${isl.desc}</p>
          </div>
          <div class="meta">
            <span class="chip">📚 ${isl.version}</span>
            <span class="chip">⭐ ${islandStars(isl)} / ${islandMax(isl)}</span>
            <span class="chip">${hasBadge(isl) ? '🏅 已獲得徽章' : '🏅 尚未獲得徽章'}</span>
          </div>
        </div>
        <section class="books">
          <h3>📖 六上目次・自由練習</h3>
          <p>每個重點可練 4 題，也能挑戰整個單元。整單元星星另計，不影響探險徽章。依公開課程整理，學年度可能有差異。</p>
          <div class="book-grid">${isl.lessons.map((lesson, i) => `
            <button data-act="nav" data-to="#/book/${isl.id}/${i}">
              <b>${lesson.number}. ${esc(lesson.name)}${isl.id === 'hakka' && i === 4 ? '（課名待核對）' : ''}<small> · ${lesson.questions.length} 題</small></b>
              <span>${starStr(starsOf(isl.id + '-book', i))}</span>
            </button>`).join('')}</div>
        </section>
        <h3>🏝️ 探險關卡</h3>
        <div class="island-land">
          <div class="ground"></div>
          ${DECOS.map((d) => `<span class="deco" style="left:${d.x}%;top:${d.y}%">${d.e}</span>`).join('')}
          <svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none">${trail}</svg>
          ${landmarks}
        </div>
      </div>`;
  }

  /* ---------- 關卡 ---------- */
  function startQuiz(isl, li, practice, topic = null) {
    const level = quizLevels(isl,practice)[li];
    const offset = topic === null ? 0 : level.topics[topic].start;
    const end = topic === null ? level.questions.length : offset + 4;
    const qs = level.questions.slice(offset,end).map((q) => {
      if (q.type !== 'mc') return { ...q };
      const order = shuffle(q.options.map((_, i) => i));
      return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
    });
    quiz = { practice, topic, offset, islandId: isl.id, li, phase: topic === null ? 'intro' : 'q', qi: 0, qs, results: [], answered: false, picked: null, typed: '' };
  }

  function normalize(s) {
    return String(s)
      .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/\s+/g, '')
      .toLowerCase();
  }
  // 以整數交叉相乘比對正分數、帶分數與小數；最簡整數比仍須按題意約分。
  function rational(text) {
    if(text.length>48) return null;
    const fraction = /^(?:(\d+)又)?(\d+)\/(\d+)$/.exec(text);
    if(fraction){
      const [,whole='0',num,den]=fraction;
      if(BigInt(den)===0n) return null;
      return [BigInt(whole)*BigInt(den)+BigInt(num),BigInt(den)];
    }
    if(!/^(?:\d+\.?\d*|\.\d+)$/.test(text)) return null;
    const [integer,decimal='']=text.split('.');
    return [BigInt(integer+decimal),10n**BigInt(decimal.length)];
  }
  function checkFill(q, raw) {
    const input = String(raw).normalize('NFKC').trim().replace(/⁄/g,'/');
    if (/\d\s+\d/.test(input) && !/^\d+\s+\d+\s*\/\s*\d+$/.test(input)) return false;
    let v = normalize(input.replace(/^(\d+)\s+(\d+\s*\/)/, '$1又$2'));
    if (q.unit && v.endsWith(normalize(q.unit))) v = v.slice(0, -normalize(q.unit).length);
    return q.answer.some((a) => {
      const t = normalize(a);
      if (v === t) return true;
      const nv = rational(v), nt = rational(t);
      return !!(nv && nt && nv[0]*nt[1] === nt[0]*nv[1]);
    });
  }

  function viewQuiz(isl) {
    const levels = quizLevels(isl, quiz.practice);
    const lv = levels[quiz.li];
    const short = quiz.topic !== null;
    const back = short ? '#/book/'+isl.id+'/'+quiz.li : '#/island/' + isl.id;
    let body;

    if (quiz.phase === 'intro') {
      body = `
        <div class="card">
          <div class="qmeta"><span>${isl.emoji} ${isl.name}・${quiz.practice?'第 '+(quiz.li+1)+' 單元':'第 '+(quiz.li+1)+' 關'}</span><span>${lv.questions.length} 題</span></div>
          <h2>${lv.icon} ${lv.name}</h2>
          <p style="color:#5b6b82;margin:0">出發前，先看看這一關的重點整理：</p>
          <ul class="summary-list">${lv.summary.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          ${quiz.practice ? `<h3>選一個重點練 4 題 · ⚡ 挑戰進階</h3>
          <div class="book-grid">${lv.topics.map(({name,advanced},i)=>`<button data-act="nav" data-to="#/book/${isl.id}/${quiz.li}/${i}">${advanced?'⚡ ':''}${esc(name)}
            <span>${starStr(starsOf(isl.id+'-topic-'+quiz.li,i))}</span></button>`).join('')}</div>` :
            `<p>練習重點 · ${lv.topics.map(t=>esc(t.name)).join('、')}</p>`}
          <div class="actions">
            <button class="btn secondary" data-act="nav" data-to="${back}">回島上</button>
            <button class="btn" data-act="begin">挑戰全部 ${lv.questions.length} 題 ➜</button>
          </div>
        </div>`;
    } else if (quiz.phase === 'q') {
      const q = quiz.qs[quiz.qi];
      const group = lv.topics[Math.floor((quiz.offset + quiz.qi)/4)];
      const total = quiz.qs.length;
      const pct = ((quiz.qi + (quiz.answered ? 1 : 0)) / total) * 100;
      let answerArea;
      if (q.type === 'mc') {
        answerArea = `<div class="options">${q.options.map((o, i) => {
          let cls = '';
          if (quiz.answered) {
            if (i === q.answer) cls = 'correct';
            else if (i === quiz.picked) cls = 'wrong';
          }
          return `<button class="option ${cls}" data-act="pick" data-i="${i}" ${quiz.answered ? 'disabled' : ''}>
            <span class="key">${'ABCD'[i] || i + 1}</span><span>${esc(o)}</span></button>`;
        }).join('')}</div>`;
      } else {
        answerArea = `
          <div class="fill-row">
            <input id="fill-input" inputmode="${/^[\d.]+$/.test(q.answer[0]) ? 'decimal' : 'text'}" autocomplete="off"
              placeholder="${q.answer[0].includes('/')?'輸入分數，如 2/3':q.answer[0].includes(':')?'輸入最簡整數比，如 2:3':'在這裡輸入答案'}" value="${esc(quiz.typed)}" ${quiz.answered ? 'disabled' : ''} />
            ${q.unit ? `<span class="unit">${esc(q.unit)}</span>` : ''}
            ${quiz.answered ? '' : '<button class="btn small" data-act="submit">送出</button>'}
          </div>`;
      }
      const ok = quiz.results[quiz.qi];
      const correctText = q.type === 'mc' ? q.options[q.answer] : q.answer[0] + (q.unit ? ' ' + q.unit : '');
      const feedback = quiz.answered ? `
        <div class="feedback ${ok ? 'ok' : 'bad'}">
          <b>${ok ? '🎉 答對了！' : '💪 再接再厲！'}</b>
          ${ok ? '' : `<div>正確答案：<b>${esc(correctText)}</b></div>`}
          <div>📝 ${esc(q.explain)}</div>
          ${quiz.reward ? `<div class="reward">${esc(quiz.reward)}</div>` : ''}
        </div>
        <div class="actions"><button class="btn" data-act="next">${quiz.qi + 1 < total ? '下一題 ➜' : '看結果 🏁'}</button></div>` : '';

      body = `
        <div class="card">
          <div class="qmeta"><span>${lv.icon} ${lv.name}</span><span>第 ${quiz.qi + 1} / ${total} 題</span></div>
          <div class="progress"><div style="width:${pct}%"></div></div>
          ${q.hint ? `<details><summary>解題提示</summary>${esc(q.hint)}</details>` : ''}
          ${q.context || lv.passage ? `<div class="passage">📜 ${esc(q.context || lv.passage)}</div>` : ''}
          <div class="study-topic">${esc(group.name)}</div>
          <div class="question">${esc(q.q)}</div>
          ${answerArea}
          ${feedback}
        </div>`;
    } else {
      const correct = quiz.results.filter(Boolean).length;
      const total = quiz.qs.length;
      const s = quiz.earned;
      const wrongs = quiz.qs.map((q, i) => ({ q, ok: quiz.results[i] })).filter((x) => !x.ok);
      const next = !short && quiz.li + 1 < levels.length && s > 0;
      body = `
        <div class="card result">
          <div style="font-size:3rem">${s === 3 ? '🏆' : s > 0 ? '🎉' : '🌊'}</div>
          <h2>${s === 3 ? '完美通關！' : s > 0 ? '闖關成功！' : '差一點點，再試一次！'}</h2>
          <div class="big-stars">${[0, 1, 2].map((k) => `<span>${k < s ? '⭐' : '☆'}</span>`).join('')}</div>
          <div class="score">答對 ${correct} / ${total} 題</div>
          ${quiz.clearReward ? `<div class="rpg-clear-box">
            <div>💎 獲得通關獎勵 <b>+${quiz.clearReward.earnedCrystals} 星耀晶石</b>${quiz.clearReward.isFirst ? '（含首通加碼！）' : ''}（目前共 ${quiz.clearReward.totalCrystals} 💎）</div>
            <div>${quiz.clearReward.leveledUp ? `🆙 <b>等級提升！Lv.${quiz.clearReward.beforeLv} ➜ Lv.${quiz.clearReward.level}</b>（${esc(quiz.clearReward.rankName)}）` : `⚡ 目前等級：<b>Lv.${quiz.clearReward.level} / 99</b>（${esc(quiz.clearReward.rankName)}）`}</div>
            ${quiz.clearReward.hatchedNames && quiz.clearReward.hatchedNames.length ? `<div style="color:#ffe066;font-weight:900">🐉 神獸蛋破殼覺醒：${quiz.clearReward.hatchedNames.map(esc).join('、')} 降臨！！</div>` : ''}
          </div>` : ''}
          ${s === 0 && !quiz.practice ? '<p>答對一半以上就能拿到星星、解鎖下一關喔！</p>' : ''}
          ${wrongs.length ? `<div class="review"><b>📌 再複習一下：</b><ul>${wrongs.map((x) => `<li>${x.q.context || lv.passage ? esc(x.q.context || lv.passage)+'<br>' : ''}${esc(x.q.q)}<br>答案　${esc(x.q.type==='mc'?x.q.options[x.q.answer]:x.q.answer[0])}<br><small>➜ ${esc(x.q.explain)}</small></li>`).join('')}</ul></div>` : ''}
          <div class="actions" style="justify-content:center">
            ${wrongs.length?'<button class="btn secondary" data-act="nav" data-to="#/family">一起看錯題</button>':''}
            <button class="btn secondary" data-act="retry">🔁 再挑戰</button>
            <button class="btn secondary" data-act="nav" data-to="${back}">${short?"選其他重點":"🏝️ 回島上"}</button>
            ${short && quiz.topic+1<lv.topics.length ? `<button class="btn" data-act="nav" data-to="#/book/${isl.id}/${quiz.li}/${quiz.topic+1}">下一組 ➜</button>`:''}
            ${next ? `<button class="btn" data-act="nav" data-to="#/${quiz.practice ? 'book' : 'level'}/${isl.id}/${quiz.li + 1}">下一關 ➜</button>` : ''}
          </div>
        </div>`;
    }

    return `${topbar(`${isl.emoji} ${isl.name}`, back)}<div class="quiz" style="${themeVars(isl)}">${body}</div>`;
  }

  function familyReview() {
    const cards = Object.values(store.player.review || {}).reverse().map(({id,practice,li,qi})=>{
      const island = getIsland(id);
      const level = island && quizLevels(island,practice)[li];
      const item = level?.questions[qi];
      if (!item) return '';
      const solution = item.type==='mc' ? item.options[item.answer] : item.answer[0]+(item.unit||'');
      return `<article class="family-card">
        <small>${island.emoji} ${island.name} · ${esc(level.name)}</small>
        ${item.context || level.passage?`<details><summary>查看題組資料</summary><p>${esc(item.context || level.passage)}</p></details>`:''}
        <p>${esc(level.topics[Math.floor(qi/4)].name)}</p>
        <h3>${esc(item.q)}</h3>
        ${item.options?`<ol type="A">${item.options.map(o=>`<li>${esc(o)}</li>`).join('')}</ol>`:''}
        <details><summary>找線索</summary><p>${item.hint ? esc(item.hint) : level.summary.map(esc).join(' ')}</p></details>
        <details><summary>核對答案與解說</summary><p><b>${esc(solution)}</b>　${esc(item.explain)}</p></details>
        <button class="btn small" data-act="nav" data-to="#/${practice?'book':'level'}/${id}/${li}${practice?"/"+Math.floor(qi/4):""}">再練這一組</button>
      </article>`;
    }).filter(Boolean);
    return `${topbar('親子複習','#/')}<main class="family">
      <section class="family-card"><h2>${cards.length?'一起想想這 '+cards.length+' 題':'目前沒有待複習的題目'}</h2>
        <p>${cards.length?'先挑一題，請孩子說說「你先注意到哪個線索？」再一起看解說。回原單元答對這一題，就會從清單移除。':'從一組四題開始，請孩子選一題當小老師，教你怎麼做。課本練習和探險關卡中答錯的題目會留在這裡。'}</p>
        <button class="btn secondary" data-act="nav" data-to="#/">回學習島</button></section>
      ${cards.join('')}</main>`;
  }

  function answer(ok) {
    const {islandId:id,practice,li} = quiz;
    const qi = quiz.offset + quiz.qi;
    const review = store.player.review ||= {};
    const key = [id,practice,li,qi].join('-');
    quiz.reward = window.Sky.reward(store.player,key,ok,!!review[key],id,
      !!quizLevels(getIsland(id),practice)[li].passage);
    delete review[key];
    if (!ok) review[key] = {id,practice,li,qi};
    save();
    quiz.results[quiz.qi] = ok;
    quiz.answered = true;
    render();
  }

  function finishQuiz() {
    const isl = getIsland(quiz.islandId);
    const correct = quiz.results.filter(Boolean).length;
    const ratio = correct / quiz.qs.length;
    const s = ratio === 1 ? 3 : ratio >= 0.75 ? 2 : ratio >= 0.5 ? 1 : 0;
    const key = quiz.topic === null ? isl.id + (quiz.practice ? '-book-' : '-') + quiz.li :
      isl.id+'-topic-'+quiz.li+'-'+quiz.topic;
    const hadBadge = hasBadge(isl);
    const hadAll = badgeCount() === ISLANDS.length;
    store.stars[key] = Math.max(store.stars[key] || 0, s);
    quiz.clearReward = (s > 0 && window.SkyRPG) ? window.SkyRPG.onLevelClear(store.player, key, s) : null;
    save(false, true);
    quiz.earned = s;
    quiz.phase = 'result';
    render();
    if (quiz.clearReward && quiz.clearReward.leveledUp) {
      setTimeout(() => toast(`🆙 升級啦！Lv.${quiz.clearReward.level} ${quiz.clearReward.rankName}（+${quiz.clearReward.earnedCrystals} 💎）`), 300);
    }
    if (quiz.clearReward && quiz.clearReward.hatchedNames && quiz.clearReward.hatchedNames.length) {
      setTimeout(() => toast(`🐉 傳說神獸覺醒：${quiz.clearReward.hatchedNames[0]} 降臨天空島！`), 1800);
    }
    if (!hadBadge && hasBadge(isl)) setTimeout(() => toast(`🏅 獲得「${isl.name}」徽章！`), 600);
    if (!hadAll && badgeCount() === ISLANDS.length) setTimeout(() => toast('🏆 寶藏島解鎖了！快回地圖看看！'), 3400);
  }

  /* ---------- 寶物袋 ---------- */
  function viewBag() {
    return `
      <div class="modal-bg" data-act="close-bg">
        <div class="card modal">
          <div style="display:flex;align-items:center;gap:10px">
            <h2 style="margin:0;flex:1">🎒 ${esc(store.player.name)} 的寶物袋</h2>
            <button class="icon-btn" data-act="close" aria-label="關閉">✖️</button>
          </div>
          <p style="color:#5b6b82">每座島的所有關卡都拿到星星，就能獲得該島的徽章。</p>
          <div class="badge-grid">
            ${ISLANDS.map((i) => `
              <div class="badge ${hasBadge(i) ? 'got' : ''}">
                <span class="b-emoji">${i.emoji}</span>${i.name}<br><small>⭐ ${islandStars(i)}/${islandMax(i)}</small>
              </div>`).join('')}
          </div>
          <div class="actions" style="justify-content:space-between">
            <button class="btn secondary small" data-act="reset">🔄 換人／重新開始</button>
            <button class="btn small" data-act="close">繼續探險</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------- 寶藏島 ---------- */
  function viewTreasure() {
    const d = new Date();
    return `
      ${topbar('🏆 寶藏島', '#/')}
      <div class="quiz">
        <div class="card certificate">
          <div style="font-size:4rem">🏆</div>
          <h1>學習島探險證書</h1>
          <p style="font-size:1.2rem">恭喜 <b>${art.avatar(store.player.avatar,{shirt:store.player.shirt})} ${esc(store.player.name)}</b></p>
          <p>成功征服六年級學習島全部 ${ISLANDS.length} 座島嶼！</p>
          <p style="font-size:1.6rem">⭐ ${totalStars()} / ${maxStars()}</p>
          <p style="font-size:2rem;letter-spacing:4px">${ISLANDS.map((i) => i.emoji).join('')}</p>
          <p style="color:#8a7a50">${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日</p>
          <div class="actions" style="justify-content:center">
            <button class="btn" onclick="window.print()">🖨️ 列印證書</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------- 事件 ---------- */
  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'close-bg' && e.target !== el) return;

    switch (act) {
      case 'avatar':
        draftAvatar = el.dataset.v;
        $app.querySelector(".boat").innerHTML = art.avatar(draftAvatar);
        $app.querySelectorAll('.avatar-grid button').forEach((b) => b.classList.toggle('selected', b === el));
        break;
      case 'start': startGame(); break;
      case 'nav': modal = null; go(el.dataset.to); break;
      case 'locked': toast('🔒 先完成前一關才能解鎖喔！'); break;
      case 'treasure':
        if (badgeCount() === ISLANDS.length) go('#/treasure');
        else toast(`🔒 還差 ${ISLANDS.length - badgeCount()} 枚島嶼徽章才能登上寶藏島！`);
        break;
      case 'open-cloud':
        if (window.GCloud) window.GCloud.openModal();
        break;
      case 'bag': modal = 'bag'; render(); break;
      case 'close': case 'close-bg': modal = null; render(); break;
      case 'reset':
        if (confirm('確定要換人或重新開始嗎？目前的本機星星和徽章都會清除並登出雲端。')) {
          if (window.GCloud) window.GCloud.logout();
          store = { player: null, stars: {} }; save(true); modal = null; quiz = null; go('#/');
        }
        break;
      case 'begin': quiz.phase = 'q'; render(); break;
      case 'pick': {
        if (quiz.answered) break;
        quiz.picked = Number(el.dataset.i);
        answer(quiz.picked === quiz.qs[quiz.qi].answer);
        break;
      }
      case 'submit': submitFill(); break;
      case 'next':
        if (quiz.qi + 1 < quiz.qs.length) {
          quiz.qi++; quiz.answered = false; quiz.picked = null; quiz.typed = ''; render();
        } else finishQuiz();
        break;
      case 'retry': {
        const isl = getIsland(quiz.islandId);
        startQuiz(isl, quiz.li, quiz.practice, quiz.topic); quiz.phase = 'q'; render();
        break;
      }
    }
  });

  function submitFill() {
    const input = document.getElementById('fill-input');
    if (!input || quiz.answered) return;
    if (!input.value.trim()) { toast('請先輸入答案喔！'); return; }
    quiz.typed = input.value;
    answer(checkFill(quiz.qs[quiz.qi], input.value));
  }

  $app.addEventListener('keydown', (e) => {
    if (e.target.id === 'fill-input' && e.key === 'Enter') { e.preventDefault(); submitFill(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal) { modal = null; render(); }
    if (e.key === 'Enter' && quiz && quiz.answered && quiz.phase === 'q' && e.target.id !== 'fill-input') {
      const btn = $app.querySelector('[data-act="next"]');
      if (btn) { e.preventDefault(); btn.click(); }
    }
  });

  render();
})();

/* 學習島共用雲端同步與進度備份模組（支援一年級 g1 與六年級 g6） */
(function () {
  'use strict';

  let cfg = null;
  let creds = null; // { name, pin }
  let state = { syncing: false, lastSync: 0, error: '' };
  let pushTimer = null;
  let dirty = false;
  let modalEl = null;

  function credKey() {
    return 'learning-island-cloud-' + (cfg ? cfg.grade : 'g6');
  }

  function storageWorks() {
    try {
      const k = '__li_test__';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadCreds() {
    try {
      const raw = localStorage.getItem(credKey());
      if (raw) {
        const c = JSON.parse(raw);
        if (c && c.name && c.pin) return c;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function saveCreds(c) {
    creds = c;
    try {
      if (c) localStorage.setItem(credKey(), JSON.stringify(c));
      else localStorage.removeItem(credKey());
    } catch (e) { /* ignore */ }
  }

  function notify() {
    if (cfg && typeof cfg.onStatusChange === 'function') {
      try { cfg.onStatusChange(getStatus()); } catch (e) { /* ignore */ }
    }
  }

  function getStatus() {
    return {
      connected: !!(creds && creds.name),
      name: creds ? creds.name : '',
      syncing: state.syncing,
      lastSync: state.lastSync,
      error: state.error,
      storageOk: storageWorks()
    };
  }

  // 合併兩份進度，永遠保留較高的星星數與較完整的紀錄，避免誤覆蓋
  function mergeData(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    if (!local || typeof local !== 'object') return remote;
    const out = Object.assign({}, local, remote);
    out.player = remote.player || local.player || null;
    // 合併 stars（取最大值）
    const stars = Object.assign({}, local.stars || {});
    const rStars = remote.stars || {};
    Object.keys(rStars).forEach((k) => {
      stars[k] = Math.max(Number(stars[k] || 0), Number(rStars[k] || 0));
    });
    out.stars = stars;
    // 合併 visited（六年級）
    if (Array.isArray(local.visited) || Array.isArray(remote.visited)) {
      const set = new Set([...(local.visited || []), ...(remote.visited || [])]);
      out.visited = Array.from(set);
    }
    // 合併 done（一年級每關最佳紀錄）
    if (local.done || remote.done) {
      const done = Object.assign({}, local.done || {});
      const rDone = remote.done || {};
      Object.keys(rDone).forEach((k) => {
        const a = done[k];
        const b = rDone[k];
        if (!a || (b && ((b.correct || 0) > (a.correct || 0) || (b.at || 0) > (a.at || 0)))) {
          done[k] = b;
        }
      });
      out.done = done;
    }
    // 保留最新的 wrongs（一年級）
    if (remote.wrongs || local.wrongs) {
      out.wrongs = Object.assign({}, local.wrongs || {}, remote.wrongs || {});
    }
    return out;
  }

  async function apiCall(payload) {
    if (typeof fetch !== 'function') throw new Error('此環境不支援網路請求');
    if (location.protocol === 'file:') {
      throw new Error('目前是本機檔案模式（file://），請打開線上網址 https://learning-island-tw.netlify.app 才能使用雲端同步喔！');
    }
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.status === 404) {
      throw new Error('雲端同步 API 尚未啟用（目前是純靜態或本機預覽，需透過 GitHub 或 Netlify CLI 部署才能啟用雲端功能；下方「進度碼備份」現在就能直接用喔！）');
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `連線失敗（${res.status}）`);
    return json;
  }

  async function loginAndSync(name, pin) {
    if (!cfg) return;
    const cleanName = String(name || '').trim();
    const cleanPin = String(pin || '').trim();
    if (!cleanName || cleanPin.length < 4) {
      throw new Error('請輸入小朋友名字，以及至少 4 碼的專屬密碼喔！');
    }

    state.syncing = true;
    state.error = '';
    notify();

    try {
      const loaded = await apiCall({
        action: 'load',
        grade: cfg.grade,
        name: cleanName,
        pin: cleanPin
      });

      let current = cfg.getStore();
      const defaultAvatar = cfg.grade === 'g1' ? '🐳' : '🧒';
      if (loaded.found && loaded.data) {
        current = mergeData(current, loaded.data);
      }
      // 永遠將角色顯示名稱與雲端記錄檔帳號名稱同步（保留已選頭像）
      const prevAvatar = (current.player && current.player.avatar) || defaultAvatar;
      current = Object.assign({}, current, {
        player: Object.assign({}, current.player || {}, {
          name: cleanName,
          avatar: prevAvatar
        })
      });
      cfg.applyStore(current);

      // 把合併後的最新進度寫回雲端
      const saved = await apiCall({
        action: 'save',
        grade: cfg.grade,
        name: cleanName,
        pin: cleanPin,
        data: cfg.getStore()
      });

      saveCreds({ name: cleanName, pin: cleanPin });
      state.lastSync = saved.updatedAt || Date.now();
      state.syncing = false;
      state.error = '';
      notify();
      return { restored: !!loaded.found, updatedAt: state.lastSync };
    } catch (err) {
      state.syncing = false;
      state.error = err.message || '同步失敗';
      notify();
      throw err;
    }
  }

  async function pushNow() {
    if (!cfg || !creds || !creds.name || !creds.pin) return;
    clearTimeout(pushTimer);
    dirty = false;
    state.syncing = true;
    notify();
    try {
      const saved = await apiCall({
        action: 'save',
        grade: cfg.grade,
        name: creds.name,
        pin: creds.pin,
        data: cfg.getStore()
      });
      state.lastSync = saved.updatedAt || Date.now();
      state.error = '';
    } catch (err) {
      state.error = err.message || '同步失敗';
      dirty = true;
    } finally {
      state.syncing = false;
      notify();
    }
  }

  function pushSoon() {
    if (!creds || !creds.name) return;
    dirty = true;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushNow(); }, 600);
  }

  function flushKeepalive() {
    if (!dirty || !cfg || !creds || !creds.name || !creds.pin) return;
    if (typeof fetch !== 'function' || location.protocol === 'file:') return;
    clearTimeout(pushTimer);
    dirty = false;
    try {
      fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          action: 'save',
          grade: cfg.grade,
          name: creds.name,
          pin: creds.pin,
          data: cfg.getStore()
        })
      }).catch(() => {});
    } catch (e) { /* ignore */ }
  }

  function logout() {
    saveCreds(null);
    state = { syncing: false, lastSync: 0, error: '' };
    notify();
  }

  /* ---------- 進度碼備份／還原（免伺服器、離線也能跨裝置） ---------- */
  function exportCode() {
    if (!cfg) return '';
    const payload = { v: 1, g: cfg.grade, d: cfg.getStore() };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return 'LI1-' + btoa(bin);
  }

  function importCode(code) {
    if (!cfg) throw new Error('尚未初始化');
    const clean = String(code || '').trim();
    if (!clean.startsWith('LI1-')) throw new Error('進度碼格式不對喔！請確認完整貼上（開頭是 LI1-）。');
    const bin = atob(clean.slice(4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (!payload || payload.g !== cfg.grade || !payload.d) {
      throw new Error(payload && payload.g !== cfg.grade
        ? '這組進度碼是另一個年級的喔！請切到對應年級再匯入。'
        : '進度碼內容不完整。');
    }
    const merged = mergeData(cfg.getStore(), payload.d);
    cfg.applyStore(merged);
    if (creds) pushSoon();
    return merged;
  }

  /* ---------- 獨立樣式與雲端同步彈窗 ---------- */
  function injectStyle() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('li-cloud-css')) return;
    const st = document.createElement('style');
    st.id = 'li-cloud-css';
    st.textContent = `
      .lic-bg{position:fixed;inset:0;z-index:200;background:rgba(10,32,58,.62);display:grid;place-items:center;padding:16px;font-family:"PingFang TC","Noto Sans TC",sans-serif}
      .lic-box{width:100%;max-width:520px;max-height:90vh;overflow-y:auto;background:#f8fdff;color:#123654;border:4px solid #59c6ee;border-radius:22px;padding:20px 22px;box-shadow:0 20px 48px rgba(4,24,52,.38);font-size:16px;line-height:1.6}
      .lic-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
      .lic-head h3{margin:0;font-size:20px;color:#0e4a78}
      .lic-close{border:2px solid #88d3f2;background:#fff;border-radius:10px;padding:4px 11px;font-weight:800;cursor:pointer;font-size:15px}
      .lic-sec{background:#fff;border:2px solid #bce8fa;border-radius:16px;padding:14px 16px;margin-top:12px}
      .lic-sec h4{margin:0 0 8px;font-size:16px;color:#0e4a78}
      .lic-row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
      .lic-inp{flex:1;min-width:130px;padding:10px 12px;border:2px solid #96daf5;border-radius:12px;font-size:16px;font-family:inherit;outline:none}
      .lic-inp:focus{border-color:#ff715b}
      .lic-btn{border:none;border-radius:12px;padding:10px 16px;font-size:15px;font-weight:800;cursor:pointer;background:#1f95d4;color:#fff}
      .lic-btn.coral{background:#ff715b}
      .lic-btn.soft{background:#e3f5fc;color:#123654;border:1.5px solid #96daf5}
      .lic-msg{margin-top:10px;padding:9px 12px;border-radius:10px;font-size:14px;font-weight:700}
      .lic-msg.ok{background:#e9fbf2;color:#166b41;border:1.5px solid #7cd9aa}
      .lic-msg.err{background:#fff0ee;color:#b53a30;border:1.5px solid #f0a49e}
      .lic-warn{background:#fff6d6;color:#7a4d00;border:1.5px solid #f0c24b;border-radius:12px;padding:9px 12px;font-size:14px;font-weight:700;margin-bottom:8px}
      .lic-ta{width:100%;height:68px;padding:8px 10px;border:2px solid #96daf5;border-radius:10px;font-size:13px;font-family:monospace;resize:none}
    `;
    document.head.appendChild(st);
  }

  function closeModal() {
    if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl);
    modalEl = null;
  }

  function fmtTime(ts) {
    if (!ts) return '剛剛';
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function openModal() {
    if (typeof document === 'undefined' || !document.body) return;
    injectStyle();
    closeModal();

    const s = getStatus();
    const curPlayer = (cfg && cfg.getStore().player && cfg.getStore().player.name) || '';
    const gradeLabel = cfg && cfg.grade === 'g1' ? '一年級海底世界' : '六年級天空冒險者';

    const wrap = document.createElement('div');
    wrap.className = 'lic-bg no-zy';
    wrap.innerHTML = `
      <div class="lic-box">
        <div class="lic-head">
          <h3>☁️ 雲端同步與進度備份（${gradeLabel}）</h3>
          <button type="button" class="lic-close" data-lic="close">✖ 關閉</button>
        </div>
        ${!s.storageOk ? '<div class="lic-warn">⚠️ 目前瀏覽器封鎖了本機存檔（可能開啟了「無痕／私密瀏覽」或使用 LINE 內建瀏覽器）。請改用 Safari／Chrome 一般分頁開啟，並登入下方雲端同步！</div>' : ''}
        <div class="lic-sec">
          <h4>☁️ 跨裝置自動雲端存檔</h4>
          ${s.connected
            ? `<div>目前連線帳號：<b>${s.name}</b>（最後同步：${fmtTime(s.lastSync)}）</div>
               <div class="lic-row">
                 <button type="button" class="lic-btn" data-lic="sync-now">🔄 立即同步</button>
                 <button type="button" class="lic-btn soft" data-lic="logout">切換帳號／登出雲端</button>
               </div>`
            : `<div style="font-size:14px;color:#436c8a">設定一組「名字＋4 碼以上密碼」，之後在手機、平板、電腦輸入同一組就會自動同步所有星星、徽章和錯題！</div>
               <div class="lic-row">
                 <input id="lic-name" class="lic-inp" maxlength="16" placeholder="小朋友名字" value="${(curPlayer || '').replace(/"/g, '&quot;')}" />
                 <input id="lic-pin" class="lic-inp" type="password" inputmode="numeric" maxlength="16" placeholder="專屬密碼（至少4碼）" />
               </div>
               <div class="lic-row">
                 <button type="button" class="lic-btn coral" data-lic="login">☁️ 登入並同步</button>
               </div>`
          }
          <div id="lic-status"></div>
        </div>
        <div class="lic-sec">
          <h4>📋 進度碼備份／還原（換瀏覽器免伺服器也能用）</h4>
          <div class="lic-row" style="margin-bottom:8px">
            <button type="button" class="lic-btn soft" data-lic="copy-code">📋 複製我的進度碼</button>
            <button type="button" class="lic-btn soft" data-lic="import-code">📥 貼上並還原進度</button>
          </div>
          <textarea id="lic-code" class="lic-ta" placeholder="點「複製我的進度碼」產生備份，或把別台裝置的進度碼貼在這裡按「還原進度」"></textarea>
          <div id="lic-code-msg"></div>
        </div>
      </div>`;

    wrap.addEventListener('click', async (e) => {
      if (e.target === wrap) { closeModal(); return; }
      const btn = e.target.closest('[data-lic]');
      if (!btn) return;
      const act = btn.dataset.lic;
      const statusBox = wrap.querySelector('#lic-status');
      const codeBox = wrap.querySelector('#lic-code-msg');

      if (act === 'close') { closeModal(); return; }
      if (act === 'login') {
        const name = wrap.querySelector('#lic-name').value;
        const pin = wrap.querySelector('#lic-pin').value;
        btn.disabled = true;
        statusBox.innerHTML = '<div class="lic-msg ok">☁️ 連線同步中…</div>';
        try {
          const r = await loginAndSync(name, pin);
          statusBox.innerHTML = `<div class="lic-msg ok">🎉 ${r.restored ? '已載入雲端進度並同步完成！' : '已建立雲端存檔，之後闖關會自動備份！'}</div>`;
          setTimeout(() => { openModal(); }, 900);
        } catch (err) {
          statusBox.innerHTML = `<div class="lic-msg err">⚠️ ${err.message}</div>`;
          btn.disabled = false;
        }
        return;
      }
      if (act === 'sync-now') {
        btn.disabled = true;
        statusBox.innerHTML = '<div class="lic-msg ok">☁️ 正在雙向同步…</div>';
        try {
          await loginAndSync(creds.name, creds.pin);
          statusBox.innerHTML = '<div class="lic-msg ok">✅ 雲端進度已是最新！</div>';
          setTimeout(() => { openModal(); }, 700);
        } catch (err) {
          statusBox.innerHTML = `<div class="lic-msg err">⚠️ ${err.message}</div>`;
          btn.disabled = false;
        }
        return;
      }
      if (act === 'logout') {
        logout();
        openModal();
        return;
      }
      if (act === 'copy-code') {
        const code = exportCode();
        const ta = wrap.querySelector('#lic-code');
        ta.value = code;
        ta.select();
        try { await navigator.clipboard.writeText(code); } catch (ex) { /* ignore */ }
        codeBox.innerHTML = '<div class="lic-msg ok">✅ 已產生並複製進度碼！貼到 LINE 或記事本就能帶去別台平板還原。</div>';
        return;
      }
      if (act === 'import-code') {
        const ta = wrap.querySelector('#lic-code');
        try {
          importCode(ta.value);
          codeBox.innerHTML = '<div class="lic-msg ok">🎉 進度已成功還原！</div>';
          setTimeout(() => closeModal(), 900);
        } catch (err) {
          codeBox.innerHTML = `<div class="lic-msg err">⚠️ ${err.message}</div>`;
        }
      }
    });

    document.body.appendChild(wrap);
    modalEl = wrap;
  }

  function init(options) {
    cfg = options;
    creds = loadCreds();
    notify();
    if (typeof window !== 'undefined' && !window.__liCloudLifecycleBound) {
      window.__liCloudLifecycleBound = true;
      window.addEventListener('pagehide', flushKeepalive);
      window.addEventListener('beforeunload', flushKeepalive);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flushKeepalive();
      });
    }
    // 若先前已登入過雲端帳號，啟動時自動拉取並合併最新進度
    if (creds && creds.name && creds.pin && typeof location !== 'undefined' && location.protocol !== 'file:') {
      loginAndSync(creds.name, creds.pin).catch(() => { /* 靜默降級本機 */ });
    }
  }

  window.GCloud = {
    init,
    loginAndSync,
    pushNow,
    pushSoon,
    logout,
    exportCode,
    importCode,
    getStatus,
    openModal
  };
})();

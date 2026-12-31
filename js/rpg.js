/* 天空冒險者（六年級）— 商店系統、4 大神獸寵物蛋（遊戲王三幻神級霸氣風格）、Lv.1～99 升級系統 */
window.SkyRPG = (() => {
  'use strict';

  /* ---------- 1. 新貨幣：星耀晶石 (💎) 與 Lv.1～99 等級 ---------- */
  const MAX_LEVEL = 99;

  const RANKS = [
    [1,  '見習冒險者', '#7eeeff'],
    [5,  '浮空見習騎士', '#64fbe0'],
    [12, '星辰巡島者', '#60a5fa'],
    [22, '雷霆魔導士', '#c084fc'],
    [35, '神域決鬥者', '#fbbf24'],
    [50, '龍翼大統帥', '#fb923c'],
    [70, '蒼穹神獸使', '#f472b6'],
    [90, '天界傳說帝王', '#ffe066'],
    [99, '滿級創世神皇', '#fff3a1']
  ];

  /* ---------- 2. 商店商品（武器 / 防具 / 特殊道具） ---------- */
  const SHOP = {
    weapon: [
      { id: 'w1', name: '星辰雙刃',     icon: '⚔️', cost: 40,  atk: 20,  def: 0,  bonus: 0,    desc: '注入星光魔力的雙手輕刃，攻擊力 +20' },
      { id: 'w2', name: '雷霆破空槍',   icon: '⚡', cost: 95,  atk: 48,  def: 8,  bonus: 0,    desc: '貫穿雷雲的長槍，攻擊 +48、防禦 +8' },
      { id: 'w3', name: '炎煌龍牙巨劍', icon: '🔥', cost: 180, atk: 95,  def: 15, bonus: 0.10, desc: '古龍炎晶鑄成，攻擊 +95、晶石 +10%' },
      { id: 'w4', name: '創世天界聖劍', icon: '🌟', cost: 320, atk: 180, def: 30, bonus: 0.20, desc: '傳說神劍，攻擊 +180、防禦 +30、晶石 +20%' }
    ],
    armor: [
      { id: 'a1', name: '銀翼輕甲',     icon: '🛡️', cost: 40,  atk: 0,  def: 22,  bonus: 0,    desc: '輕盈堅固的天空騎士護甲，防禦力 +22' },
      { id: 'a2', name: '冰晶魔導戰袍', icon: '💠', cost: 95,  atk: 12, def: 52,  bonus: 0,    desc: '永凍結晶織成，防禦 +52、攻擊 +12' },
      { id: 'a3', name: '黃金龍鱗聖鎧', icon: '👑', cost: 180, atk: 24, def: 100, bonus: 0.10, desc: '神龍金鱗護體，防禦 +100、晶石 +10%' },
      { id: 'a4', name: '蒼穹神域神甲', icon: '🌌', cost: 320, atk: 45, def: 185, bonus: 0.20, desc: '星界神鎧，防禦 +185、攻擊 +45、晶石 +20%' }
    ],
    item: [
      { id: 'i1', name: '晶石共鳴羅盤', icon: '🧭', cost: 60,  atk: 10,  def: 10,  bonus: 0.25, hatchMul: 1, desc: '通關獲得的星耀晶石 +25%，雙攻防 +10' },
      { id: 'i2', name: '千年時光沙漏', icon: '⏳', cost: 130, atk: 30,  def: 30,  bonus: 0.40, hatchMul: 1, desc: '通關晶石 +40%，雙攻防 +30' },
      { id: 'i3', name: '千年神域聖環', icon: '📿', cost: 220, atk: 65,  def: 65,  bonus: 0.45, hatchMul: 2, desc: '神獸蛋孵化速度 ×2！通關晶石 +45%' },
      { id: 'i4', name: '天空之王權杖', icon: '🔱', cost: 380, atk: 130, def: 130, bonus: 0.65, hatchMul: 2, desc: '終極神具！雙攻防 +130、晶石 +65%、孵化 ×2' }
    ]
  };

  /* ---------- 3. 四大神獸寵物蛋（遊戲王三幻神級巨大霸氣神獸！） ---------- */
  const PETS = [
    {
      id: 'sky_dragon',
      eggName: '緋紅天龍蛋',
      name: '緋紅天空神龍・奧斯里亞',
      title: '天空雷霆主宰',
      cost: 80,
      needClears: 3,
      atk: 140,
      def: 80,
      bonus: 0.10,
      aura: '#ff3b3b',
      glow: '#ff922b',
      skill: '超導雷彈・天龍降臨',
      desc: '身披緋紅神鱗與雙顎的巨型天空龍，駕馭萬丈紅雷震懾全島！'
    },
    {
      id: 'titan_god',
      eggName: '蒼藍巨神蛋',
      name: '蒼藍破滅巨神兵・奧貝利翁',
      title: '無敵神拳戰神',
      cost: 120,
      needClears: 3,
      atk: 120,
      def: 170,
      bonus: 0.10,
      aura: '#38bdf8',
      glow: '#2563eb',
      skill: '神拳粉碎・蒼藍衝擊',
      desc: '宛如山嶽般巨大的蒼藍神鐵巨人，揮動神拳即可震碎一切難題！'
    },
    {
      id: 'sun_phoenix',
      eggName: '黃金太陽蛋',
      name: '黃金太陽翼神龍・拉神皇',
      title: '不滅太陽神焰',
      cost: 180,
      needClears: 4,
      atk: 165,
      def: 135,
      bonus: 0.25,
      aura: '#ffd43b',
      glow: '#f59e0b',
      skill: '神焰不死鳥・烈日裁決',
      desc: '綻放耀眼黃金日輪的太陽翼神龍，展翅照耀整片天空群島！'
    },
    {
      id: 'void_emperor',
      eggName: '混沌星神蛋',
      name: '混沌蒼穹星神王・赫拉克',
      title: '九天星界創世神',
      cost: 260,
      needClears: 4,
      atk: 220,
      def: 200,
      bonus: 0.35,
      aura: '#c084fc',
      glow: '#7c3aed',
      skill: '星界創世光・萬象歸一',
      desc: '統御星河與四翼神光的終極蒼穹神王，擁有最強神力與晶石祝福！'
    }
  ];

  function allShopItems() {
    return [...SHOP.weapon, ...SHOP.armor, ...SHOP.item];
  }

  function findItem(id) {
    return allShopItems().find((x) => x.id === id) || null;
  }

  function findPet(id) {
    return PETS.find((p) => p.id === id) || null;
  }

  /* ---------- 狀態初始化（完全相容舊存檔） ---------- */
  function ensure(player) {
    const s = window.Sky ? window.Sky.state(player) : (player.sky ||= { xp: 0, coins: 0, learned: [], days: [], gear: [] });
    if (typeof s.crystals !== 'number') s.crystals = 0;
    if (!Array.isArray(s.cleared)) s.cleared = [];
    if (typeof s.clearCount !== 'number') s.clearCount = s.cleared.length;
    if (!Array.isArray(s.ownedItems)) s.ownedItems = [];
    if (!s.equip || typeof s.equip !== 'object') s.equip = { weapon: null, armor: null, item: null };
    if (!s.pets || typeof s.pets !== 'object') s.pets = {};
    if (s.activePet === undefined) s.activePet = null;
    return s;
  }

  /* ---------- Lv.1 ～ Lv.99 等級計算 ---------- */
  function getLevelInfo(player) {
    const s = ensure(player);
    // 每通過 1 關（首次通關 +1 級，重複挑戰滿分也能累積升級）最多到 99 級
    const rawLevel = 1 + s.clearCount;
    const level = Math.min(MAX_LEVEL, Math.max(1, rawLevel));
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (level >= r[0]) rank = r;
    }
    return {
      level,
      maxLevel: MAX_LEVEL,
      clearCount: s.clearCount,
      uniqueCleared: s.cleared.length,
      rankName: rank[1],
      rankColor: rank[2],
      nextNeed: level >= MAX_LEVEL ? 0 : 1
    };
  }

  /* ---------- 綜合戰力與晶石加成 ---------- */
  function getStats(player) {
    const s = ensure(player);
    const lv = getLevelInfo(player).level;
    let atk = 10 + lv * 6;
    let def = 10 + lv * 5;
    let bonus = 0;
    let hatchMul = 1;

    ['weapon', 'armor', 'item'].forEach((slot) => {
      const it = findItem(s.equip[slot]);
      if (it) {
        atk += it.atk || 0;
        def += it.def || 0;
        bonus += it.bonus || 0;
        if (it.hatchMul && it.hatchMul > hatchMul) hatchMul = it.hatchMul;
      }
    });

    const active = s.activePet && s.pets[s.activePet];
    const petDef = active && active.hatched ? findPet(s.activePet) : null;
    if (petDef) {
      atk += petDef.atk;
      def += petDef.def;
      bonus += petDef.bonus || 0;
    }

    return { atk, def, power: atk + def, bonus, hatchMul, activePetDef: petDef };
  }

  /* ---------- 通關發放星耀晶石、升級、孵化神獸蛋 ---------- */
  function onLevelClear(player, levelKey, stars) {
    const s = ensure(player);
    if (!stars || stars <= 0) return null;

    const beforeLv = getLevelInfo(player).level;
    const isFirst = !s.cleared.includes(levelKey);
    if (isFirst) s.cleared.push(levelKey);
    s.clearCount = (s.clearCount || 0) + 1;

    const st = getStats(player);
    const baseMap = { 1: 25, 2: 45, 3: 75 };
    const firstMap = { 1: 15, 2: 25, 3: 45 };
    const rawCrystals = (baseMap[stars] || 25) + (isFirst ? (firstMap[stars] || 15) : 0);
    const earnedCrystals = Math.round(rawCrystals * (1 + st.bonus));
    s.crystals += earnedCrystals;

    // 同步推進所有已擁有但未孵化的神獸蛋！
    const hatchedNames = [];
    Object.keys(s.pets).forEach((pid) => {
      const rec = s.pets[pid];
      const def = findPet(pid);
      if (!rec || !def || rec.hatched) return;
      rec.progress = (rec.progress || 0) + st.hatchMul;
      if (rec.progress >= def.needClears) {
        rec.hatched = true;
        rec.progress = def.needClears;
        s.activePet = pid;
        hatchedNames.push(def.name);
      }
    });

    const afterInfo = getLevelInfo(player);
    return {
      earnedCrystals,
      totalCrystals: s.crystals,
      isFirst,
      leveledUp: afterInfo.level > beforeLv,
      beforeLv,
      level: afterInfo.level,
      rankName: afterInfo.rankName,
      hatchedNames
    };
  }

  /* ---------- 商店購買／裝備切換 ---------- */
  function buyOrEquip(player, slot, itemId) {
    const s = ensure(player);
    const it = findItem(itemId);
    if (!it) return { ok: false, msg: '找不到這個裝備' };

    if (!s.ownedItems.includes(itemId)) {
      if (s.crystals < it.cost) {
        return { ok: false, msg: `星耀晶石不足！還差 ${it.cost - s.crystals} 💎` };
      }
      s.crystals -= it.cost;
      s.ownedItems.push(itemId);
      s.equip[slot] = itemId;
      return { ok: true, msg: `🎉 購買並裝備「${it.name}」！戰力大幅提升！` };
    }

    if (s.equip[slot] === itemId) {
      s.equip[slot] = null;
      return { ok: true, msg: `已卸下「${it.name}」` };
    }
    s.equip[slot] = itemId;
    return { ok: true, msg: `⚔️ 已裝備「${it.name}」！` };
  }

  /* ---------- 寵物蛋購買／召喚出戰 ---------- */
  function buyOrSummonPet(player, petId) {
    const s = ensure(player);
    const def = findPet(petId);
    if (!def) return { ok: false, msg: '找不到這顆神獸蛋' };

    const rec = s.pets[petId];
    if (!rec) {
      if (s.crystals < def.cost) {
        return { ok: false, msg: `星耀晶石不足！還差 ${def.cost - s.crystals} 💎` };
      }
      s.crystals -= def.cost;
      s.pets[petId] = { progress: 0, hatched: false };
      if (!s.activePet) s.activePet = petId;
      return { ok: true, msg: `🥚 獲得「${def.eggName}」！再通過 ${def.needClears} 個關卡就能覺醒成「${def.name}」！` };
    }

    s.activePet = s.activePet === petId ? null : petId;
    if (s.activePet === petId) {
      return { ok: true, msg: rec.hatched ? `🐉 召喚「${def.name}」降臨天空島！` : `🥚 已帶上「${def.eggName}」同行！` };
    }
    return { ok: true, msg: '已收回神獸夥伴' };
  }

  /* ---------- 巨型霸氣神獸 SVG 繪圖引擎（三幻神級氣場！） ---------- */
  function renderEggSVG(def) {
    return `
      <svg class="god-svg god-egg" viewBox="0 0 140 140" aria-label="${def.eggName}" role="img">
        <defs>
          <radialGradient id="eg-${def.id}" cx="45%" cy="35%" r="60%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="${def.aura}"/>
            <stop offset="100%" stop-color="#141838"/>
          </radialGradient>
        </defs>
        <ellipse cx="70" cy="126" rx="40" ry="9" fill="rgba(0,0,0,.45)"/>
        <circle cx="70" cy="72" r="56" fill="none" stroke="${def.aura}" stroke-width="2.5" stroke-dasharray="8 6" opacity=".75"/>
        <path d="M70 16 C100 16 114 54 112 86 C110 112 94 124 70 124 C46 124 30 112 28 86 C26 54 40 16 70 16 Z"
              fill="url(#eg-${def.id})" stroke="#ffe066" stroke-width="3.5"/>
        <path d="M40 62 L58 52 L70 68 L84 50 L102 64" fill="none" stroke="#fff3a1" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M46 92 L64 80 L76 96 L94 84" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linejoin="round" opacity=".9"/>
        <polygon points="70,34 80,50 70,66 60,50" fill="#fff9db" stroke="${def.glow}" stroke-width="2.5"/>
      </svg>`;
  }

  function renderGodBeastSVG(id, sizeClass) {
    const def = findPet(id);
    const label = def ? def.name : '傳說神獸';
    const cls = `god-img ${sizeClass || ''}`.trim();
    return `<img class="${cls}" src="assets/gods/${id}.png" alt="${label}" loading="lazy" />`;
  }

  function renderPetVisual(player, sizeClass) {
    const s = ensure(player);
    if (!s.activePet) return '';
    const def = findPet(s.activePet);
    const rec = s.pets[s.activePet];
    if (!def || !rec) return '';
    return rec.hatched ? renderGodBeastSVG(def.id, sizeClass) : renderEggSVG(def);
  }

  /* ---------- RPG 角色裝備 / 商店 / 神獸蛋 大面板（分頁式） ---------- */
  function renderModal(player, tab, previewPetId) {
    const activeTab = tab || 'shop';
    const s = ensure(player);
    const lv = getLevelInfo(player);
    const st = getStats(player);

    const wItem = findItem(s.equip.weapon);
    const aItem = findItem(s.equip.armor);
    const iItem = findItem(s.equip.item);
    const activeDef = s.activePet ? findPet(s.activePet) : null;
    const activeRec = s.activePet ? s.pets[s.activePet] : null;

    let body = '';
    if (activeTab === 'shop') {
      const renderGroup = (title, slot, items) => `
        <h3 class="rpg-sec-title">${title}</h3>
        <div class="rpg-grid">
          ${items.map((it) => {
            const owned = s.ownedItems.includes(it.id);
            const worn = s.equip[slot] === it.id;
            const canBuy = s.crystals >= it.cost;
            return `
              <div class="rpg-card ${worn ? 'equipped' : owned ? 'owned' : ''}">
                <div class="rc-top">
                  <span class="rc-ico">${it.icon}</span>
                  <div>
                    <div class="rc-name">${it.name}</div>
                    <div class="rc-cost">${owned ? (worn ? '✨ 裝備中' : '🎒 已擁有') : `💎 ${it.cost} 晶石`}</div>
                  </div>
                </div>
                <div class="rc-desc">${it.desc}</div>
                <button class="rpg-btn ${worn ? 'soft' : owned ? 'gold' : canBuy ? 'primary' : 'disabled'}"
                        data-rpg-buy="${slot}:${it.id}" ${!owned && !canBuy ? 'disabled' : ''}>
                  ${worn ? '卸下裝備' : owned ? '裝備上身' : canBuy ? `💎 ${it.cost} 購買` : `還差 ${it.cost - s.crystals} 💎`}
                </button>
              </div>`;
          }).join('')}
        </div>`;
      body = `
        <div class="rpg-tip">💡 每次通關（拿到 1～3 顆星）都能獲得 <b>💎 星耀晶石</b> 額外獎勵！購買武器、防具、特殊道具可大幅強化角色戰力與獎勵加成。</div>
        ${renderGroup('⚔️ 神域武器', 'weapon', SHOP.weapon)}
        ${renderGroup('🛡️ 天空防具', 'armor', SHOP.armor)}
        ${renderGroup('🔮 特殊道具', 'item', SHOP.item)}
      `;
    } else if (activeTab === 'pets') {
      body = `
        <div class="rpg-tip">🐉 收集 4 顆傳說神獸蛋！帶上神獸蛋去闖關，達成通關次數即可破殼覺醒成<b>巨大神獸</b>，與你一同翱翔天空群島！</div>
        <div class="rpg-pet-grid">
          ${PETS.map((p) => {
            const rec = s.pets[p.id];
            const owned = !!rec;
            const hatched = !!(rec && rec.hatched);
            const active = s.activePet === p.id;
            const prog = rec ? Math.min(rec.progress || 0, p.needClears) : 0;
            const canBuy = s.crystals >= p.cost;
            const showGod = hatched || previewPetId === p.id;
            return `
              <div class="rpg-pet-card ${active ? 'active-pet' : ''}" style="--aura:${p.aura}">
                <div class="rpc-stage">
                  ${showGod ? renderGodBeastSVG(p.id, 'card-god') : renderEggSVG(p)}
                  ${!hatched ? `<button type="button" class="rpc-peek" data-rpg-preview="${previewPetId === p.id ? '' : p.id}">${previewPetId === p.id ? '🥚 看回神獸蛋' : '👁️ 預覽覺醒神獸'}</button>` : ''}
                </div>
                <div class="rpc-badge">${hatched ? `🔥 ${p.title}` : `🥚 ${p.eggName}`}</div>
                <div class="rpc-name">${hatched ? p.name : `${p.eggName} → ${p.name}`}</div>
                <div class="rpc-stats">⚔️ 攻 +${p.atk} · 🛡️ 防 +${p.def} · 💎 +${Math.round(p.bonus * 100)}%</div>
                <div class="rpc-desc">${p.desc}</div>
                ${owned && !hatched ? `<div class="rpc-prog">孵化進度：${prog} / ${p.needClears} 關<progress max="${p.needClears}" value="${prog}"></progress></div>` : ''}
                <button class="rpg-btn ${active ? 'soft' : owned ? 'gold' : canBuy ? 'primary' : 'disabled'}"
                        data-rpg-pet="${p.id}" ${!owned && !canBuy ? 'disabled' : ''}>
                  ${active ? (hatched ? '✨ 出戰中（點擊收回）' : '🥚 攜帶孵化中') : owned ? (hatched ? '🐉 召喚出戰！' : '🥚 帶上同行') : canBuy ? `💎 ${p.cost} 購買神獸蛋` : `還差 ${p.cost - s.crystals} 💎`}
                </button>
              </div>`;
          }).join('')}
        </div>
      `;
    } else {
      // 角色戰力與等級總覽
      const nextPct = lv.level >= MAX_LEVEL ? 100 : 100;
      body = `
        <div class="rpg-hero-card">
          <div class="rhc-left">
            <div class="rhc-lv">Lv.${lv.level} <small>/ ${MAX_LEVEL}</small></div>
            <div class="rhc-rank" style="color:${lv.rankColor}">👑 ${lv.rankName}</div>
            <div class="rhc-meta">已通關 <b>${lv.clearCount}</b> 次（解鎖 ${lv.uniqueCleared} 個不同關卡）</div>
            <div class="rhc-meta">每通過 1 個關卡就會升級（1 級 → 2 級 → 3 級 … 最高 99 級）！</div>
          </div>
          <div class="rhc-right">
            <div class="rhc-stat"><span>⚔️ 總攻擊力</span><b>${st.atk}</b></div>
            <div class="rhc-stat"><span>🛡️ 總防禦力</span><b>${st.def}</b></div>
            <div class="rhc-stat"><span>💥 綜合戰力</span><b style="color:#ffe066">${st.power}</b></div>
            <div class="rhc-stat"><span>💎 晶石加成</span><b style="color:#64fbe0">+${Math.round(st.bonus * 100)}%</b></div>
          </div>
        </div>
        <h3 class="rpg-sec-title">🎒 目前裝備欄</h3>
        <div class="rpg-slots">
          <div class="rpg-slot"><span>⚔️ 武器</span><b>${wItem ? `${wItem.icon} ${wItem.name}` : '未裝備'}</b></div>
          <div class="rpg-slot"><span>🛡️ 防具</span><b>${aItem ? `${aItem.icon} ${aItem.name}` : '未裝備'}</b></div>
          <div class="rpg-slot"><span>🔮 特殊道具</span><b>${iItem ? `${iItem.icon} ${iItem.name}` : '未裝備'}</b></div>
          <div class="rpg-slot"><span>🐉 守護神獸</span><b>${activeDef ? (activeRec.hatched ? activeDef.name : `${activeDef.eggName}（孵化中）`) : '尚未召喚'}</b></div>
        </div>
        <div style="margin-top:12px">
          ${window.Sky ? window.Sky.journal(player) : ''}
        </div>
      `;
    }

    return `
      <div class="rpg-head">
        <div>
          <h2 style="margin:0;color:#ffe066">🏰 天空冒險者・神域商店與神獸殿</h2>
          <div class="rpg-sub">Lv.${lv.level} ${lv.rankName} ｜ 💎 <b>${s.crystals}</b> 星耀晶石 ｜ 🪙 ${s.coins} 金幣 ｜ 💥 戰力 ${st.power}</div>
        </div>
        <button class="btn secondary" data-close>✖ 關閉</button>
      </div>
      <div class="rpg-tabs">
        <button class="rpg-tab ${activeTab === 'shop' ? 'on' : ''}" data-rpg-tab="shop">🛒 裝備商店</button>
        <button class="rpg-tab ${activeTab === 'pets' ? 'on' : ''}" data-rpg-tab="pets">🥚 神獸寵物蛋 (4)</button>
        <button class="rpg-tab ${activeTab === 'hero' ? 'on' : ''}" data-rpg-tab="hero">⭐ 等級與任務 (Lv.${lv.level})</button>
      </div>
      <div class="rpg-body">${body}</div>
    `;
  }

  return {
    SHOP,
    PETS,
    MAX_LEVEL,
    ensure,
    getLevelInfo,
    getStats,
    onLevelClear,
    buyOrEquip,
    buyOrSummonPet,
    renderEggSVG,
    renderGodBeastSVG,
    renderPetVisual,
    renderModal
  };
})();

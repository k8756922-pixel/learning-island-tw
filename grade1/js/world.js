/* 蔚藍海底王國 — 寫實海底珊瑚礁實景＋動態海洋生物（鯨魚、鯊魚、魟魚、小丑魚、藍倒吊、發光水母、海馬） */
(function () {
  'use strict';

  const LOGICAL_W = 1120;
  const LOGICAL_H = 700;

  const TRACK_ANCHORS = [
    { x: 560, y: 128 }, // 0: 數學（北）
    { x: 842, y: 178 }, // 1: 國語（東北）
    { x: 960, y: 345 }, // 2: 生活（東）
    { x: 848, y: 516 }, // 3: 健康（東南）
    { x: 560, y: 564 }, // 4: 體育（南）
    { x: 272, y: 516 }, // 5: 音樂（西南）
    { x: 160, y: 345 }, // 6: 美勞（西）
    { x: 278, y: 178 }  // 7: 閩南語（西北）
  ];

  const PALACE = { x: 560, y: 345 };

  // 載入寫實海底圖片資源
  const ASSET_URLS = {
    bg: 'assets/ocean-bg.jpg',
    whale: 'assets/whale.png',
    shark: 'assets/shark.png',
    manta: 'assets/manta.png',
    clownfish: 'assets/clownfish.png',
    tang: 'assets/tang.png',
    jellyfish: 'assets/jellyfish.png',
    seahorse: 'assets/seahorse.png'
  };

  const IMGS = {};
  Object.keys(ASSET_URLS).forEach((k) => {
    const img = new Image();
    img.src = ASSET_URLS[k];
    IMGS[k] = img;
  });

  function imgReady(k) {
    const im = IMGS[k];
    return im && im.complete && im.naturalWidth > 0;
  }

  function buildTrackSamples(pts, stepsPerSeg) {
    const samples = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      for (let s = 0; s < stepsPerSeg; s++) {
        const t = s / stepsPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          (2 * p1.x) +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
        );
        const y = 0.5 * (
          (2 * p1.y) +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
        );
        samples.push({ x, y });
      }
    }
    for (let i = 0; i < samples.length; i++) {
      const a = samples[i];
      const b = samples[(i + 1) % samples.length];
      a.angle = Math.atan2(b.y - a.y, b.x - a.x);
    }
    return { samples, stepsPerSeg };
  }

  const TRACK = buildTrackSamples(TRACK_ANCHORS, 42);

  function sampleAt(pos) {
    const N = TRACK.samples.length;
    const w = ((pos % N) + N) % N;
    const i = Math.floor(w);
    const f = w - i;
    const a = TRACK.samples[i];
    const b = TRACK.samples[(i + 1) % N];
    let da = b.angle - a.angle;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    return {
      x: a.x + (b.x - a.x) * f,
      y: a.y + (b.y - a.y) * f,
      angle: a.angle + da * f
    };
  }

  function createWorld(canvas, opts) {
    const ctx = canvas.getContext('2d');
    const stations = opts.stations;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    let lastTs = 0;
    let time = 0;
    let hoverIdx = -1;

    let currentIdx = Math.max(0, Math.min(stations.length - 1, opts.initialIndex || 0));
    let subPos = currentIdx * TRACK.stepsPerSeg;
    let targetPos = subPos;
    let moving = false;
    let pendingEnter = false;

    // 氣泡與海底浮游微光
    const bubbles = [];
    for (let i = 0; i < 34; i++) {
      bubbles.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        r: 2 + Math.random() * 4.5,
        vy: 15 + Math.random() * 24,
        wobble: Math.random() * Math.PI * 2,
        ambient: true
      });
    }
    const motes = [];
    for (let i = 0; i < 42; i++) {
      motes.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        r: 0.9 + Math.random() * 1.5,
        a: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2
      });
    }

    // 寫實熱帶魚群
    const tropicalFish = [
      { x: 205, y: 266, vx: 30, img: 'clownfish', w: 58, phase: 0.2 },
      { x: 248, y: 292, vx: 26, img: 'clownfish', w: 44, phase: 1.5 },
      { x: 825, y: 424, vx: -34, img: 'tang', w: 66, phase: 0.9 },
      { x: 874, y: 448, vx: -29, img: 'tang', w: 48, phase: 2.3 },
      { x: 422, y: 448, vx: 27, img: 'tang', w: 54, phase: 1.1 },
      { x: 695, y: 244, vx: -28, img: 'clownfish', w: 52, phase: 2.8 },
      { x: 118, y: 458, vx: 24, img: 'clownfish', w: 46, phase: 0.5 }
    ];

    // 發光水母
    const jellies = [
      { x: 82, y: 220, h: 92, phase: 0.3, alpha: 0.92 },
      { x: 1036, y: 218, h: 86, phase: 2.1, alpha: 0.9 },
      { x: 416, y: 230, h: 68, phase: 4.0, alpha: 0.78 }
    ];

    // 海馬（在左右海草珊瑚旁輕輕漂浮）
    const seahorses = [
      { x: 92, y: 486, dir: 1, h: 74, phase: 0.4 },
      { x: 1026, y: 472, dir: -1, h: 68, phase: 2.2 }
    ];

    // 大型海洋生物：大翅鯨、灰礁鯊、鬼蝠魟
    const whale = { x: 215, y: 80, vx: 20, w: 215 };
    const shark = { x: 892, y: 608, vx: -34, w: 168 };
    const manta = { x: 684, y: 440, vx: -24, w: 148 };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    }

    function toLogical(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
        y: ((clientY - rect.top) / rect.height) * LOGICAL_H
      };
    }

    function hitTest(lx, ly) {
      if (Math.hypot(lx - PALACE.x, ly - PALACE.y) < 62) return 'treehouse';
      for (let i = 0; i < stations.length; i++) {
        const a = TRACK_ANCHORS[i];
        if (Math.hypot(lx - a.x, ly - (a.y - 4)) < 56) return i;
      }
      return -1;
    }

    function driveTo(idx, autoEnter) {
      const N = TRACK.samples.length;
      const dest = idx * TRACK.stepsPerSeg;
      const cur = ((subPos % N) + N) % N;
      let diff = dest - cur;
      if (diff > N / 2) diff -= N;
      if (diff < -N / 2) diff += N;

      if (Math.abs(diff) < 1) {
        currentIdx = idx;
        if (autoEnter && opts.onEnterStation) opts.onEnterStation(stations[idx], idx);
        return;
      }
      currentIdx = idx;
      subPos = cur;
      targetPos = cur + diff;
      moving = true;
      pendingEnter = !!autoEnter;
      if (window.G1Audio) window.G1Audio.playWhistle();
      if (opts.onSelectStation) opts.onSelectStation(stations[idx], idx);
    }

    function onClick(e) {
      const p = toLogical(e.clientX, e.clientY);
      const hit = hitTest(p.x, p.y);
      if (hit === 'treehouse') {
        if (opts.onTreehouse) opts.onTreehouse();
      } else if (typeof hit === 'number' && hit >= 0) {
        if (hit === currentIdx && !moving) {
          if (opts.onEnterStation) opts.onEnterStation(stations[hit], hit);
        } else {
          driveTo(hit, false);
        }
      }
    }

    function onMove(e) {
      const p = toLogical(e.clientX, e.clientY);
      hoverIdx = hitTest(p.x, p.y);
      canvas.style.cursor = hoverIdx !== -1 ? 'pointer' : 'default';
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    /* ---------- 1. 寫實海底實景＋動態水波光束 ---------- */
    function drawOceanBackground() {
      if (imgReady('bg')) {
        ctx.drawImage(IMGS.bg, 0, 0, LOGICAL_W, LOGICAL_H);
      } else {
        const sea = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        sea.addColorStop(0, '#4ed2f2');
        sea.addColorStop(0.5, '#126da8');
        sea.addColorStop(1, '#083761');
        ctx.fillStyle = sea;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // 柔和動態陽光光束疊加，讓實景海水有呼吸感
      ctx.save();
      const rays = [
        { x: 180, w: 95, skew: 70 },
        { x: 500, w: 120, skew: 85 },
        { x: 820, w: 95, skew: 65 }
      ];
      rays.forEach((r, idx) => {
        const a = 0.045 + Math.sin(time * 0.9 + idx * 1.4) * 0.02;
        const g = ctx.createLinearGradient(r.x, 0, r.x + r.skew, 480);
        g.addColorStop(0, `rgba(220, 253, 255, ${a * 2.5})`);
        g.addColorStop(1, 'rgba(220, 253, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(r.x, 0);
        ctx.lineTo(r.x + r.w, 0);
        ctx.lineTo(r.x + r.w + r.skew + 60, 520);
        ctx.lineTo(r.x + r.skew - 30, 520);
        ctx.closePath();
        ctx.fill();
      });

      // 浮游微光粒子
      motes.forEach((m) => {
        const mx = (m.x + Math.sin(time * 0.45 + m.phase) * 14 + LOGICAL_W) % LOGICAL_W;
        const my = (m.y + Math.cos(time * 0.35 + m.phase) * 10 + LOGICAL_H) % LOGICAL_H;
        ctx.fillStyle = `rgba(225, 252, 255, ${m.a})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    /* ---------- 2. 寫實海洋生物精靈動態繪製 ---------- */
    function drawSprite(key, x, y, drawW, drawH, dir, rot, alpha, blend) {
      if (!imgReady(key)) return;
      const im = IMGS[key];
      const w = drawW || (drawH * im.naturalWidth / im.naturalHeight);
      const h = drawH || (drawW * im.naturalHeight / im.naturalWidth);
      ctx.save();
      ctx.translate(x, y);
      if (rot) ctx.rotate(rot);
      if (dir < 0) ctx.scale(-1, 1);
      if (alpha !== undefined) ctx.globalAlpha = alpha;
      if (blend) ctx.globalCompositeOperation = blend;
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      ctx.restore();
    }

    function drawWhale() {
      const y = whale.y + Math.sin(time * 1.1) * 8;
      const pitch = Math.cos(time * 1.1) * 0.04;
      const dir = whale.vx >= 0 ? 1 : -1;
      drawSprite('whale', whale.x, y, whale.w, 0, dir, pitch, 0.94);
    }

    function drawShark() {
      const y = shark.y + Math.sin(time * 1.7 + 1) * 6;
      const pitch = Math.cos(time * 1.7 + 1) * 0.035;
      const dir = shark.vx >= 0 ? 1 : -1;
      drawSprite('shark', shark.x, y, shark.w, 0, dir, pitch, 0.96);
    }

    function drawManta() {
      const y = manta.y + Math.sin(time * 1.6) * 10;
      const pitch = Math.cos(time * 1.6) * 0.06;
      const dir = manta.vx >= 0 ? 1 : -1;
      // 輕微垂直彈性模擬展翅波浪
      if (!imgReady('manta')) return;
      const im = IMGS.manta;
      const w = manta.w;
      const h = (w * im.naturalHeight / im.naturalWidth) * (1 + Math.sin(time * 3.0) * 0.07);
      drawSprite('manta', manta.x, y, w, h, dir, pitch, 0.94);
    }

    function drawTropicalFish(f) {
      const y = f.y + Math.sin(time * 2.5 + f.phase) * 7;
      const pitch = Math.cos(time * 2.5 + f.phase) * 0.06;
      const dir = f.vx >= 0 ? 1 : -1;
      drawSprite(f.img, f.x, y, f.w, 0, dir, pitch, 0.97);
    }

    function drawJellyfish(j) {
      if (!imgReady('jellyfish')) return;
      const im = IMGS.jellyfish;
      const pulse = Math.sin(time * 2.3 + j.phase);
      const y = j.y + Math.sin(time * 1.3 + j.phase) * 14;
      const h = j.h * (1 - pulse * 0.06);
      const w = (j.h * im.naturalWidth / im.naturalHeight) * (1 + pulse * 0.08);
      // 先畫微光底再疊 screen 讓水母通透發光
      drawSprite('jellyfish', j.x, y, w, h, 1, Math.sin(time + j.phase) * 0.05, j.alpha * 0.72);
      drawSprite('jellyfish', j.x, y, w, h, 1, Math.sin(time + j.phase) * 0.05, j.alpha * 0.75, 'screen');
    }

    function drawSeahorse(sh) {
      const y = sh.y + Math.sin(time * 2.0 + sh.phase) * 8;
      const tilt = Math.sin(time * 1.6 + sh.phase) * 0.07;
      drawSprite('seahorse', sh.x, y, 0, sh.h, sh.dir, tilt, 0.97);
    }

    /* ---------- 3. 珍珠海流航道、水晶宮、海底泡泡站、黃色小潛水艇 ---------- */
    function drawCurrentTrack() {
      const pts = TRACK.samples;
      ctx.save();
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.strokeStyle = 'rgba(180, 245, 255, .26)';
      ctx.lineWidth = 13;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, .75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 12]);
      ctx.lineDashOffset = -time * 16;
      ctx.stroke();
      ctx.restore();
    }

    function drawPalace() {
      const unlocked = opts.getAllBadgesCount() >= stations.length;
      const isHover = hoverIdx === 'treehouse';
      const scale = isHover ? 1.07 : 1;

      ctx.save();
      ctx.translate(PALACE.x, PALACE.y);
      ctx.scale(scale, scale);

      if (unlocked) {
        const colors = ['#ff7b89', '#ffd166', '#58e0b0', '#70d6ff', '#c78cff'];
        colors.forEach((c, idx) => {
          ctx.beginPath();
          ctx.arc(0, 4, 70 - idx * 4.5, Math.PI * 1.05, Math.PI * 1.95);
          ctx.strokeStyle = c;
          ctx.lineWidth = 4;
          ctx.stroke();
        });
      }

      ctx.fillStyle = unlocked ? '#fff0b8' : 'rgba(210, 244, 255, .86)';
      ctx.beginPath(); ctx.ellipse(0, 28, 62, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = unlocked ? '#e09a00' : '#66bde0';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = unlocked ? 'rgba(255, 248, 220, .92)' : 'rgba(225, 246, 255, .76)';
      ctx.strokeStyle = unlocked ? '#f0a800' : '#79d0f2';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -6, 40, Math.PI, 0);
      ctx.lineTo(40, 22);
      ctx.lineTo(-40, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = unlocked ? '#ff7b89' : '#6aa6c7';
      ctx.beginPath();
      ctx.moveTo(-16, -42); ctx.lineTo(0, -64); ctx.lineTo(16, -42);
      ctx.closePath();
      ctx.fill();

      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(unlocked ? '🏰' : '🔒', 0, -4);

      ctx.fillStyle = '#f7fdff';
      ctx.strokeStyle = unlocked ? '#e09a00' : '#58b4db';
      ctx.lineWidth = 3;
      roundRect(-84, 18, 168, 36, 18);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#123654';
      ctx.font = '900 20px "PingFang TC", sans-serif';
      ctx.fillText(unlocked ? '🏰 珊瑚水晶宮' : `🏰 水晶宮 ${opts.getAllBadgesCount()}/${stations.length}`, 0, 36.5);

      ctx.restore();
    }

    function drawStation(st, idx) {
      const a = TRACK_ANCHORS[idx];
      const isHover = hoverIdx === idx;
      const isCurrent = currentIdx === idx && !moving;
      const stats = opts.getStationStats(st);
      const bob = Math.sin(time * 2.4 + idx) * (isCurrent ? 4 : 2);
      const sc = isHover ? 1.09 : 1;

      ctx.save();
      ctx.translate(a.x, a.y - 4 + bob);
      ctx.scale(sc, sc);

      ctx.fillStyle = isCurrent ? 'rgba(255, 230, 115, .45)' : 'rgba(180, 240, 255, .3)';
      ctx.beginPath(); ctx.ellipse(0, 18, 44, 15, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = 'rgba(247, 253, 255, .95)';
      ctx.strokeStyle = isCurrent ? '#ffd43b' : st.color;
      ctx.lineWidth = isCurrent ? 4 : 3;
      ctx.beginPath();
      ctx.arc(0, -6, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(0, -14, 27, Math.PI * 1.08, Math.PI * 1.92);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(-12, -16, 6, 3.5, -0.6, 0, Math.PI * 2); ctx.fill();

      if (stats.hasBadge) {
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚩', 24, -30);
      }

      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.emoji, 0, -1);

      const labelW = 128;
      ctx.fillStyle = '#f8fdff';
      ctx.strokeStyle = stats.hasBadge ? '#e09a00' : '#6cc7ea';
      ctx.lineWidth = 3;
      roundRect(-labelW / 2, 18, labelW, 34, 17);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#123654';
      ctx.font = '900 20px "PingFang TC", sans-serif';
      ctx.fillText(st.name, 0, 35.5);

      ctx.fillStyle = 'rgba(9, 44, 78, .9)';
      roundRect(-48, 54, 96, 24, 11);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.font = '800 15px "PingFang TC", sans-serif';
      ctx.fillText(`⭐ ${stats.stars}/${stats.max}`, 0, 66.5);

      ctx.restore();
    }

    function drawSubmarine() {
      const unlockedPods = stations.filter((s) => opts.getStationStats(s).hasCar);
      const spacing = 11;

      for (let i = unlockedPods.length - 1; i >= 0; i--) {
        const podSt = unlockedPods[i];
        const pt = sampleAt(subPos - (i + 1) * spacing);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.fillStyle = podSt.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e5f9ff';
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      const head = sampleAt(subPos);
      const hero = opts.getHero ? opts.getHero() : null;
      ctx.save();
      ctx.translate(head.x, head.y);

      if (hero && hero.id !== 'sub') {
        // 海洋英雄親自出航：閃耀金色海流光環＋活潑游動頭像
        const bobY = Math.sin(time * 5) * 3.5;
        ctx.translate(0, bobY);
        const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 32);
        aura.addColorStop(0, hero.c1 || '#38bdf8');
        aura.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#fffdf2';
        ctx.strokeStyle = '#ffd43b';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.font = '27px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hero.e, 0, 2);
        ctx.restore();
        return;
      }

      const flip = Math.cos(head.angle) < 0 ? -1 : 1;
      ctx.scale(flip, 1);

      const spin = Math.sin(time * 22) * 5;
      ctx.fillStyle = '#ff715b';
      ctx.fillRect(-26, -3, 6, 6);
      ctx.beginPath();
      ctx.ellipse(-27, -spin, 3, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(-27, spin, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#d48a00';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(0, -23); ctx.lineTo(7, -23);
      ctx.stroke();

      const subG = ctx.createLinearGradient(0, -13, 0, 13);
      subG.addColorStop(0, '#ffe875');
      subG.addColorStop(0.55, '#ffc928');
      subG.addColorStop(1, '#d98f00');
      ctx.fillStyle = subG;
      ctx.strokeStyle = '#a36400';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff715b';
      ctx.fillRect(-10, -12, 6, 24);

      ctx.fillStyle = '#d9f7ff';
      ctx.strokeStyle = '#1b6ca8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(8, -1, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(10, -3, 1.8, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
    }

    function drawBubbles() {
      bubbles.forEach((b) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, .72)';
        ctx.fillStyle = 'rgba(220, 250, 255, .24)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!reduced) {
        time += dt;

        whale.x += whale.vx * dt;
        if (whale.x > LOGICAL_W + 150) whale.x = -150;

        shark.x += shark.vx * dt;
        if (shark.x < -120) shark.x = LOGICAL_W + 120;

        manta.x += manta.vx * dt;
        if (manta.x < -110) manta.x = LOGICAL_W + 110;

        tropicalFish.forEach((f) => {
          f.x += f.vx * dt;
          if (f.vx > 0 && f.x > LOGICAL_W + 45) f.x = -45;
          if (f.vx < 0 && f.x < -45) f.x = LOGICAL_W + 45;
        });

        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.y -= b.vy * dt;
          b.x += Math.sin(time * 2.5 + b.wobble) * 8 * dt;
          if (b.y < -12) {
            if (b.ambient) {
              b.y = LOGICAL_H + 10;
              b.x = Math.random() * LOGICAL_W;
            } else {
              bubbles.splice(i, 1);
            }
          }
        }
      }

      if (moving) {
        const speed = 135;
        const diff = targetPos - subPos;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
        subPos += step;
        if (Math.random() < 0.45) {
          const h = sampleAt(subPos);
          bubbles.push({ x: h.x, y: h.y, r: 3 + Math.random() * 4, vy: 34, wobble: Math.random() * 6, ambient: false });
        }
        if (Math.abs(targetPos - subPos) < 0.2) {
          const N = TRACK.samples.length;
          subPos = ((targetPos % N) + N) % N;
          moving = false;
          if (pendingEnter) {
            pendingEnter = false;
            if (opts.onEnterStation) opts.onEnterStation(stations[currentIdx], currentIdx);
          }
        }
      }

      ctx.save();
      ctx.scale(canvas.width / LOGICAL_W, canvas.height / LOGICAL_H);
      drawOceanBackground();
      drawWhale();
      drawManta();
      tropicalFish.forEach(drawTropicalFish);
      drawCurrentTrack();
      drawPalace();
      stations.forEach((st, idx) => drawStation(st, idx));
      drawSubmarine();
      drawShark();
      jellies.forEach(drawJellyfish);
      seahorses.forEach(drawSeahorse);
      drawBubbles();
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('mousemove', onMove);
    rafId = requestAnimationFrame(tick);

    return {
      driveTo,
      getCurrentIndex: () => currentIdx,
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('click', onClick);
        canvas.removeEventListener('mousemove', onMove);
      }
    };
  }

  window.G1World = { createWorld };
})();

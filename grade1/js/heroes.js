/* 蔚藍海底王國 — 20 種海洋生物英雄 + 黃色潛水艇（頭像、地圖造型與專屬必殺技） */
(function () {
  'use strict';

  const HEROES = [
    { id: 'whale',    e: '🐳', n: '大翅鯨',   skill: '巨浪水柱砲',     fx: 'wave',      c1: '#38bdf8', c2: '#0284c7', proj: '🌊', cry: '接招吧！巨浪水柱砲！！' },
    { id: 'dolphin',  e: '🐬', n: '海豚',     skill: '超音波光波',     fx: 'laser',     c1: '#60a5fa', c2: '#2563eb', proj: '💫', cry: '看我的超音波光波！！' },
    { id: 'shark',    e: '🦈', n: '小礁鯊',   skill: '旋風尾鰭斬',     fx: 'slash',     c1: '#38d9a9', c2: '#0f766e', proj: '⚡', cry: '旋風尾鰭斬！衝啊！！' },
    { id: 'octopus',  e: '🐙', n: '章魚',     skill: '彩虹墨汁連彈',   fx: 'ink',       c1: '#c084fc', c2: '#7e22ce', proj: '🟣', cry: '彩虹墨汁八連發！！' },
    { id: 'turtle',   e: '🐢', n: '大海龜',   skill: '黃金龜殼衝撞',   fx: 'shell',     c1: '#facc15', c2: '#ca8a04', proj: '🛡️', cry: '黃金龜殼超級衝撞！！' },
    { id: 'clown',    e: '🐠', n: '小丑魚',   skill: '霓虹泡泡風暴',   fx: 'bubble',    c1: '#fb923c', c2: '#ea580c', proj: '🫧', cry: '霓虹泡泡大風暴！！' },
    { id: 'puffer',   e: '🐡', n: '河豚',     skill: '超級刺刺氣球彈', fx: 'meteor',    c1: '#fde047', c2: '#d97706', proj: '💥', cry: '變大變圓！刺刺氣球彈！！' },
    { id: 'crab',     e: '🦀', n: '大螃蟹',   skill: '雙螯剪刀光束',   fx: 'laser',     c1: '#f87171', c2: '#dc2626', proj: '✂️', cry: '喀擦！雙螯剪刀光束！！' },
    { id: 'lobster',  e: '🦞', n: '大龍蝦',   skill: '火焰巨鉗重擊',   fx: 'fire',      c1: '#ff6b4a', c2: '#b91c1c', proj: '🔥', cry: '燃燒吧！火焰巨鉗重擊！！' },
    { id: 'shrimp',   e: '🦐', n: '小海蝦',   skill: '閃電跳躍踢',     fx: 'lightning', c1: '#fb7185', c2: '#e11d48', proj: '✨', cry: '咻咻！閃電跳躍連環踢！！' },
    { id: 'squid',    e: '🦑', n: '小魷魚',   skill: '噴射水箭衝刺',   fx: 'wave',      c1: '#f472b6', c2: '#be185d', proj: '🚀', cry: '全速前進！噴射水箭！！' },
    { id: 'seal',     e: '🦭', n: '小海豹',   skill: '冰晶雪球連發',   fx: 'ice',       c1: '#bae6fd', c2: '#0284c7', proj: '❄️', cry: '咻咻咻！冰晶雪球連發！！' },
    { id: 'penguin',  e: '🐧', n: '企鵝',     skill: '滑冰龍捲風',     fx: 'vortex',    c1: '#7dd3fc', c2: '#1d4ed8', proj: '🌪️', cry: '冰凍吧！滑冰龍捲風！！' },
    { id: 'jelly',    e: '🪼', n: '發光水母', skill: '夢幻電光網',     fx: 'lightning', c1: '#e879f9', c2: '#9333ea', proj: '⚡', cry: '閃亮登場！夢幻電光網！！' },
    { id: 'coral',    e: '🪸', n: '珊瑚精靈', skill: '繽紛珊瑚花雨',   fx: 'petal',     c1: '#fda4af', c2: '#e11d48', proj: '🌸', cry: '綻放吧！繽紛珊瑚花雨！！' },
    { id: 'shell',    e: '🐚', n: '珍珠貝',   skill: '閃亮珍珠雷射',   fx: 'laser',     c1: '#fef08a', c2: '#eab308', proj: '💎', cry: '閃耀吧！珍珠彩虹雷射！！' },
    { id: 'star',     e: '⭐', n: '小海星',   skill: '流星迴旋鏢',     fx: 'meteor',    c1: '#fcd34d', c2: '#f59e0b', proj: '🌟', cry: '飛吧！超級流星迴旋鏢！！' },
    { id: 'orca',     e: '🐋', n: '虎鯨',     skill: '深海大漩渦',     fx: 'vortex',    c1: '#38bdf8', c2: '#1e3a8a', proj: '🌀', cry: '轟隆！深海大漩渦！！' },
    { id: 'croc',     e: '🐊', n: '小海鱷',   skill: '水龍捲咬擊',     fx: 'vortex',    c1: '#4ade80', c2: '#15803d', proj: '🌪️', cry: '超強水龍捲咬擊！！' },
    { id: 'otter',    e: '🦦', n: '小海獺',   skill: '幸運貝殼飛彈',   fx: 'shell',     c1: '#fdba74', c2: '#c2410c', proj: '🪨', cry: '發射！幸運貝殼飛彈！！' },
    { id: 'sub',      e: '🚤', n: '黃色潛水艇', skill: '超級聲納魚雷', fx: 'torpedo',   c1: '#ffd43b', c2: '#e85a4f', proj: '🚀', cry: '全彈發射！超級聲納魚雷！！' }
  ];

  const PIRATES = [
    { id: 'blackbeard', name: '黑鬍子海賊王', coat: '#991b1b', beard: '#1f2937', weapon: 'cutlass', weaponName: '彎月大砍刀', slashC: '#ff4d4f' },
    { id: 'redbeard',   name: '紅鬍子海盜',   coat: '#1e3a8a', beard: '#b45309', weapon: 'trident', weaponName: '海神三叉戟', slashC: '#38bdf8' },
    { id: 'ironhook',   name: '鐵鉤海賊船長', coat: '#0f766e', beard: '#374151', weapon: 'anchor',  weaponName: '黃金巨錨錘', slashC: '#fbbf24' },
    { id: 'flame',      name: '烈焰彎刀海賊', coat: '#7c2d12', beard: '#451a03', weapon: 'cutlass', weaponName: '烈焰大彎刀', slashC: '#fb923c' },
    { id: 'ghost',      name: '幽靈沉船船長', coat: '#4c1d95', beard: '#475569', weapon: 'trident', weaponName: '閃電三叉戟', slashC: '#c084fc' }
  ];

  function getByAvatar(emoji) {
    return HEROES.find((h) => h.e === emoji) || HEROES[0];
  }

  function getPirate(seed) {
    return PIRATES[Math.abs(Number(seed) || 0) % PIRATES.length];
  }

  window.G1Heroes = { HEROES, PIRATES, getByAvatar, getPirate };
})();

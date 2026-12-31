// 天空冒險者：舊角色代碼與存檔保持相容。
window.Sky = (() => {
  const roles=['暗影忍者','神聖騎士','元素法師','機甲技師','馴龍師'];
  const keys=roles.map((_,i)=>'sky-'+i);
  const original=window.Islanders;
  const palette=[
    ['#33386d','#9464ff','#5bffed'],['#689bd9','#e1f4ff','#ffda54'],
    ['#684dc4','#b892ff','#63faff'],['#e56337','#ffba46','#86faff'],
    ['#126b68','#42db96','#ffce53']
  ];
  const helmets=[
    'M9 37V22H20V14H67V20H80V32H91V43H74V35H33V41H9Z',
    'M12 47V21H25V13H39V5H61V13H75V21H88V47H60V57H40V47Z',
    'M2 43V32H20V23H31V13H44V3H78V13H65V24H78V32H96V43Z',
    'M7 58V19H21V28H32V14H68V28H79V19H93V58H80V42H20V58Z',
    'M10 41V21H20V29H30V11H43V20H57V11H70V29H80V21H90V41L72 50H28Z'
  ];
  function armor(i,{shirt,portrait}={}){
    const [base,bright,light]=palette[i];
    const cloth=/^#[0-9a-f]{6}$/i.test(shirt)?shirt:base;
    return `<svg class="islander" aria-hidden="true" viewBox="0 0 100 ${portrait?82:118}" stroke="#171c41" stroke-width="4" stroke-linejoin="round">
      ${portrait?'':`<g fill="#263059"><path class="foot-a" d="M26 94H45V113H21V104H26Z"/><path class="foot-b" d="M55 94H74V104H79V113H55Z"/></g>`}
      <g class="body">${portrait?'':`<path fill="${cloth}" d="M19 68H81V100H19Z"/><path fill="${bright}" d="M8 71H29V94H8ZM71 71H92V94H71Z"/><path fill="${light}" d="M38 80L50 74L62 80L50 95Z"/>`}
      <g class="head"><path fill="${base}" d="M14 32H86V65H77V75H23V65H14Z"/>
      <path fill="#171832" d="M19 37H81V60H19Z"/>
      <path class="spark-eyes" fill="${light}" stroke="none" d="M25 45L44 49V56H31L25 52ZM75 45L56 49V56H69L75 52Z"/>
      <path fill="${bright}" d="${helmets[i]}"/>
      <path fill="${light}" stroke-width="2" d="M43 26L50 18L57 26L50 34Z"/>
      <path stroke="#fff" opacity=".55" d="M22 33H36M27 66H45"/></g></g></svg>`;
  }
  window.Islanders={...original,
    avatar:(a,o)=>keys.includes(a)?armor(keys.indexOf(a),o):original.avatar(a,o),
    name:a=>keys.includes(a)?roles[keys.indexOf(a)]:original.name(a)
  };
  window.AVATARS.unshift(...keys);
  const stages=['星紋蛋','幼年龍','飛翼龍','傳說神龍'];
  const thresholds=[0,4,16,40];
  const stage=s=>thresholds.filter(n=>s.learned.length>=n).length-1;
  function pet(s){
    const k=stage(s);
    const fill=['#9a8bf8','#82e7aa','#51def6','#ffd359'][k];
    return `<svg class="dragon" viewBox="0 0 80 72" aria-label="${stages[k]}" role="img" stroke="#192050" stroke-width="3.5" stroke-linejoin="round">
      ${!k?`<path fill="#f6f0ff" d="M29 7H51V14H58V26H64V55H56V63H24V55H16V26H22V14H29Z"/>
      <path fill="${fill}" d="M16 34H29V42H37V30H50V38H64V55H56V63H24V55H16Z"/><path fill="#ffc553" d="M32 22L39 14L46 22L39 30Z"/>`:
      `<path fill="${fill}" d="M22 34H58V58H70V47H78V65H26Z"/>
       ${k>1?'<path fill="#ac86ff" d="M24 42L2 25V54L24 49M56 42L78 25V54L56 49"/>':''}
       <path fill="${fill}" d="M15 12L29 20H48L60 12V44H52V51H23V44H15Z"/>
       <path stroke="none" fill="#192050" d="M22 29H30V38H22ZM45 29H53V38H45Z"/><path fill="#fff2a5" d="M30 43H44V51H30Z"/>
       ${k===3?'<path fill="#ffe077" d="M21 20V4L31 11L39 1L47 11L56 4V20Z"/>':''}`}
    </svg>`;
  }
  function state(p){
    const s=p.sky ||= {xp:0,coins:0,learned:[],days:[],gear:[]};
    const d=new Date(),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
    if(s.day!==day)Object.assign(s,{day,today:[],math:0,reading:0,fixed:0});
    return s;
  }
  function reward(player,key,ok,correction,subject,reading){
    const s=state(player);
    if(!ok || s.today.includes(key))return '';
    const before=stage(s);
    const gains=[];
    if(!s.days.includes(s.day))s.days.push(s.day);
    s.today.push(key);
    if(!s.learned.includes(key))s.learned.push(key);
    s.xp+=10;s.coins+=5;
    gains.push('+10 XP','+5 金幣');
    if(subject==='math'&&++s.math===5){s.coins+=100;gains.push('數學獎勵 +100 金幣')}
    if(reading&&++s.reading===4){s.coins+=40;gains.push('閱讀獎勵 +40 金幣')}
    if(correction){
      s.xp+=5;gains.push('訂正 +5 XP');
      if(++s.fixed===3){s.xp+=150;gains.push('訂正任務 +150 XP')}
    }
    if(s.today.length===4){s.coins+=30;gains.push('今日寶箱 +30 金幣')}
    if(s.days.length===7&&s.today.length===1){s.coins+=100;gains.push('七日探索 +100 金幣')}
    if(stage(s)>before)gains.push('夥伴進化了！'+stages[stage(s)]);
    return gains.join('　');
  }
  function buddy(player){
    if(window.SkyRPG){
      const god=window.SkyRPG.renderPetVisual(player,'map-god');
      if(god)return `<span class="pet-follower god-follower">${god}</span>`;
    }
    const s=state(player);
    return `<span class="pet-follower">${pet(s)}</span>`;
  }
  function status(player){
    const s=state(player);
    const lv=window.SkyRPG?window.SkyRPG.getLevelInfo(player).level:(1+Math.floor(s.xp/100));
    const cry=window.SkyRPG?window.SkyRPG.ensure(player).crystals:0;
    return `<button class="sky-status" data-sky>${pet(s)} Lv.${lv} · 💎 ${cry} · 🪙 ${s.coins}　冒險殿堂</button>`;
  }
  const gear=[['晨星披風',40],['極光羽翼',100],['雷雲坐騎',180]];
  function journal(player){
    const s=state(player),k=stage(s);
    const lv=window.SkyRPG?window.SkyRPG.getLevelInfo(player).level:(1+Math.floor(s.xp/100));
    const bar=(label,n,total)=>`<div class="quest"><span>${label}</span> ${Math.min(n,total)}/${total}<progress max="${total}" value="${Math.min(n,total)}"></progress></div>`;
    return `<h2>冒險紀錄　Lv.${lv}</h2>
      <div class="sky-pet">${pet(s)}<div><b>${stages[k]}</b><br>${k===3?'已達最終形態':'再答對 '+(thresholds[k+1]-s.learned.length)+' 道不同題目就能進化'}</div></div>
      <p>${s.xp} XP　🪙 ${s.coins} 金幣　探索 ${s.days.length} 天</p>
      <h3>今日任務</h3>
      ${bar('答對四題 · 寶箱 30 金幣',s.today.length,4)}
      ${bar('數學 · 100 金幣',s.math,5)}
      ${bar('附文閱讀 · 40 金幣',s.reading,4)}
      ${bar('訂正錯題 · 150 XP',s.fixed,3)}
      <p>每題每日首次答對自動領獎。答錯不扣分，隔天保留等級與夥伴。</p>
      <h3>裝備鋪</h3>${gear.map(([name,cost],i)=>`<button class="choice" data-gear="${i}" ${!s.gear.includes(i)&&s.coins<cost?'disabled':''}>${name} · ${s.worn===i?'卸下':s.gear.includes(i)?'穿戴':cost+' 金幣'}</button>`).join('')}
      <button class="btn" data-close>回地圖</button>`;
  }
  function equip(player,i){
    const s=state(player);
    if(!s.gear.includes(i)){
      if(s.coins<gear[i][1])return;
      s.coins-=gear[i][1];s.gear.push(i);
    }
    s.worn=s.worn===i?null:i;
  }
  return {reward,buddy,status,journal,equip,state};
})();

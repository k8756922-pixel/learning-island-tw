// 以相鄰小島為移動單位，點選遠方目的地會依序走完每一段。
window.Walk = (() => {
  const stops = [
    ['chinese','古代遺跡','「山在招手」讓山做出人的動作，這就是擬人。'],
    ['math','蒸汽機械城','鐘面分成十二大格，每格的圓心角是 30 度。'],
    ['science','恐龍研究基地','看見風向標指向北方，表示風從北方吹來。'],
    ['english','星際發射台','在港邊問路時，可以說 Where is the café?'],
    ['minnan','復古夜市','臺語的「講古」就是說故事。想聽哪一段傳說呢？'],
    ['port','天空之城','點選島嶼或用方向鍵、WASD 漫遊。走訪十座學習島，收集紀念章！'],
    ['treasure','神龍殿','每座島的三個探險關卡都拿到星星，就能取得該島徽章。'],
    ['social','中世紀城堡','看看港邊的船，想想港口如何讓不同地方的人交換商品。'],
    ['hakka','山林忍者村','客語的「屋下」是家。走了一圈，回到屋下喝杯茶吧！'],
    ['arts','霓虹藝術城','把紅色與黃色顏料混合，就能調出橘色。'],
    ['integrated','荒野營地','搭帳篷前，試著把工作分成整理場地、清點材料和搭設。'],
    ['health','極限運動場','籃球員把球送到空檔隊友手中，這個動作叫傳球。']
  ];
  const point = i => [i%4*304 + (i>=4 && i<8 ? 152 : 0), Math.floor(i/4)*264];
  const stories = [
    '遺跡守護者想替步道做一塊新招牌，希望樹木也能開口邀請小讀者。',
    '機械城的報時器壞了。請看指針，幫忙校對廣場的報時說明。',
    '研究船準備前往恐龍島，先確認港邊風向。先看風從哪裡來，再想旗子會飄向哪裡。',
    '太空基地的咖啡館開了單車補給站。外國旅客正好想問你的交通方式。',
    '夜市的說書人要演出新故事，請幫忙把臺語邀請寫進行事曆。',
    '跨越浮空橋，完成任務點亮水晶。到各科練習或闖關，答對四道不同題目就能孵龍！',
    '收藏全島的闖關徽章，在這裡領取你的探險證書。',
    '中世紀城堡要辦港口特展，策展人正在挑選一幅畫家的作品。',
    '忍者村的採茶體驗結束了，茶農用客語邀請你喝茶。聽懂地點才能找到他。',
    '街頭畫室要為橘子節印海報，桌上卻只剩三原色。你能調出需要的顏色嗎？',
    '露營隊要在開幕前集合。請分配工作，讓每個人都能準時出發。',
    '天空盃進入最後一回合，請幫忙記錄場上球員做出的動作。'
  ];
  const routes = [
    ['自然研究員', [2,1,10,11]],
    ['文化旅行家', [4,8,7,0]],
    ['創意設計師', [9,3,0,1]],
    ['全島自由行', [0,1,2,3,7,11,10,9,8,4]]
  ];
  // 情境、兩個選項、答案索引、解說
  const hints = {
    chinese:'如果你是大樹，你會用哪一個人的動作打招呼？',
    math:'長針指著 12，短針指著 3。中間有幾大格？每格是 30 度。',
    science:'把自己想成從北邊吹過來的風，你會把旗尾往哪邊推？',
    english:'旅客想知道你用什麼交通工具，還是想知道幾點鐘？',
    minnan:'「今仔日」是今天，「明仔載」的「明」讓你想到哪一天？',
    social:'假如你是畫家，你希望別人展出你的作品前先問你什麼？',
    hakka:'「屋下」裡有個「屋」字，想一想，哪裡有屋頂？',
    arts:'黃和藍調在一起會變成綠色。想讓顏色更像夕陽，可以換哪一色？',
    integrated:'想提醒大家還剩幾分鐘，哪個人需要一直看著鐘？',
    health:'想想球是從隊友手中送出去，還是從籃框彈回來？'
  };
  const tasks = {
    chinese:['替森林步道寫一句擬人的招牌文案。','樹葉像小船','大樹向你揮手',1,'「揮手」讓大樹有人的動作。像小船則是譬喻。'],
    math:['鐘樓敲三下，剛好下午三點。兩根指針的較小夾角是多少？','90 度','120 度',0,'時針與分針相隔三大格，3 × 30° ＝ 90°。'],
    science:['港口吹北風，船桅上的旗尾會飄往哪一邊？','北方','南方',1,'北風從北方吹來，旗尾順風向南飄。'],
    english:['遊客問 How do you get to the café? 你騎腳踏車來，怎麼回答？','By bike.','At noon.',0,'How 詢問交通方式，At noon 則是回答時間。'],
    minnan:['阿公說「明仔載來聽講古」，你該哪一天到夜市？','昨天','明天',1,'明仔載是明天，昨昏才是昨天。'],
    social:['港口展覽要使用畫家的插圖，第一步該做什麼？','確認授權範圍','直接裁掉簽名',0,'先確認創作者同意的使用方式，並依約標示出處。'],
    hakka:['茶農招呼你「來𠊎屋下食茶」，他邀你去哪裡？','茶園裡','他家裡',1,'𠊎是我，屋下指家裡，食茶就是喝茶。'],
    arts:['要替橘子節的海報調橘色，手上有黃顏料，該加什麼？','紅色','藍色',0,'黃和紅能調成橘色，黃和藍則能調成綠色。'],
    integrated:['營隊只剩十分鐘要集合，誰該提醒大家剩餘時間？','紀錄員','計時員',1,'計時員留意時間，紀錄員負責留下討論結果。'],
    health:['隊友已跑到籃下空檔，你想把球交給他，這個動作叫什麼？','傳球','搶籃板',0,'傳球是將球送到隊友手中，搶籃板是爭取投籃未進後彈出的球。']
  };
  // 依序為題目、兩個選項、正解索引、解說、提示。
  const bonus = {
    chinese:['守護者想把樹冠比喻成雨傘，該選哪一句？','樹冠向我招手','樹冠像一把大傘',1,'用「像」連結形狀相似的樹冠與傘，是譬喻。','找出同時提到樹冠和傘的句子。'],
    math:['鐘樓每 15 分鐘報時，從 3:00 到 4:00 之間，不含兩端，會響幾次？','4 次','3 次',1,'只有 3:15、3:30、3:45 三次。','把中間的時刻依序列出，兩個整點都不算。'],
    science:['研究員想知道昨晚累積下了多少雨，今天應讀哪個儀器？','雨量筒','風向標',0,'雨量筒可收集雨水並讀取降雨量。','想想哪件器材能接住水。'],
    english:['旅客問 What time does the café open?，該如何回答？','On foot.','At nine.',1,'What time 問時刻，At nine 表示九點。','旅客問的是幾點，還是怎麼去？'],
    minnan:['說書人說「今仔日落雨」，意思是什麼？','今天下雨','昨天放晴',0,'「今仔日」是今天，「落雨」是下雨。','留意「今」和「雨」兩個字。'],
    social:['展覽問卷只訪問館內員工，能代表全市居民的看法嗎？','一定能','未必能',1,'員工的經驗未必能代表所有居民。','想想哪些人沒有被訪問。'],
    hakka:['茶農說「天光日見」，要約哪一天？','明天','昨天',0,'天光日是明天，昨晡日是昨天。','是約下一次見面，還是回想過去？'],
    arts:['橘色海報想用色相對比突出標題，傳統色環中哪個顏色與橘色相對？','黃色','藍色',1,'傳統色環中藍與橘互補，黃與橘相鄰。','找出和暖橘色差異較大的冷色。'],
    integrated:['活動結束想知道營員的感受，哪種資料較直接？','訪談營員的紀錄','帳篷數量',0,'參與者的描述能呈現他們的感受。','哪一份資料讓營員親自說話？'],
    health:['球沒投進，隊友跳起來接住彈回的球，這叫做什麼？','運球','搶籃板',1,'投籃未進後，爭取彈回的球就是搶籃板。','留意球是從哪裡彈回來的。']
  };
  function map(player, badges) {
    return `<main class="tour">
      <div class="tour-info">${window.Sky.status(player)}<button class="rpg-quick shop" data-open-rpg="shop">🛒 裝備商店</button><button class="rpg-quick pets" data-open-rpg="pets">🥚 神獸蛋</button><button class="identity" data-edit>我的角色</button>
        <select class="route" aria-label="巡島路線">${routes.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select>
        <button class="follow"></button>
        <button class="match">角色測驗</button>
        <button class="family-link" data-act="nav" data-to="#/family">親子複習 ${Object.keys(player.review||{}).length || ''}</button>
        <label><select class="dest" aria-label="選擇目的地">${stops.map(([id,title],i) =>
          `<option value="${i}">${window.ISLANDS.find(a=>a.id===id)?.name || title}</option>`).join('')}</select></label>
      </div>
      <div class="viewport"><div class="world">
        <canvas aria-label="立體學習島，左右拖曳旋轉"></canvas>
        <div class="neighbors" aria-hidden="true"></div>
        <div class="camera" aria-label="拖曳地圖可旋轉"><button data-cam="turn" aria-label="旋轉">↻</button><button data-cam="in" aria-label="放大">＋</button><button data-cam="out" aria-label="縮小">−</button><button data-cam="home">復位</button><button data-neighbors>暫停散步</button></div>
        ${stops.map(([id,title],i) => {
          const a = window.ISLANDS.find(s=>s.id===id);
          return `<button class="stop" data-stop="${i}">
            <span>${a?.emoji || (i===5?'⚓':badges===10?'🏆':'🔒')} ${a?.name || title}<i></i></span>
          </button>`;
        }).join('')}
        <div class="walker"></div>
      </div>
      <aside class="directory"><strong>天空群島</strong><p>選擇目的地，點亮十座島</p>
        <input type="search" placeholder="搜尋科目、地標或課名" aria-label="搜尋科目、地標或課名">
        <div class="entries"></div></aside></div>
      <dialog class="field"></dialog>
      <section class="guide" aria-live="polite"></section>
    </main>`;
  }

  function mount(root, store, save, badges, nextLevel) {
    const world = root.querySelector('.world');
    const walker = root.querySelector('.walker');
    const guide = root.querySelector('.guide');
    const select = root.querySelector('.dest');
    const route = root.querySelector('.route');
    const follow = root.querySelector('.follow');
    const panel = root.querySelector('.field');
    const player = store.player;
    const done = player.tasks ||= [];
    const colors = ['#ff754f','#2861bb','#008275','#e55799','#edb525'];
    route.value = player.route ?? 3;
    function dress() {
      const sprite=window.Islanders.avatar(player.avatar,{shirt:player.shirt});
      walker.innerHTML=sprite+window.Sky.buddy(player);
      walker.dataset.gear=window.Sky.state(player).worn ?? '';
      const preview=panel.querySelector('.costume');
      if(preview)preview.innerHTML=sprite+'<strong>'+window.Islanders.name(player.avatar)+'</strong>';
    }
    dress();
    root.querySelector('[data-edit]').onclick = ()=>{
      panel.innerHTML = `<h2>我的角色</h2><div class="costume"></div><p>選擇造型</p>
        <div class="looks">${window.AVATARS.map((a,i)=>`<button data-face="${i}" aria-pressed="${a===player.avatar}" aria-label="${window.Islanders.name(a)}">${window.Islanders.avatar(a,{portrait:true})}</button>`).join('')}</div>
        <p>上衣顏色</p><div class="looks">${colors.map((c,i)=>`<button aria-label="${['橘','藍','綠','粉紅','黃'][i]}色" style="background:${c}" data-color="${i}" aria-pressed="${c===(player.shirt||colors[0])}"></button>`).join('')}</div>
        <p>點選地標，或用方向鍵、WASD 移動。</p><button class="btn" data-close>完成</button>`;
      dress();
      panel.showModal();
    };
    let rpgTab = 'hero';
    let rpgPreview = '';
    function openRPG(tab) {
      if (tab) rpgTab = tab;
      panel.classList.add('rpg-dialog');
      panel.innerHTML = window.SkyRPG ? window.SkyRPG.renderModal(player, rpgTab, rpgPreview) : window.Sky.journal(player);
      if (!panel.open) panel.showModal();
    }
    function refreshSkyBar() {
      const btn = root.querySelector('[data-sky]');
      if (btn) {
        btn.outerHTML = window.Sky.status(player);
        root.querySelector('[data-sky]').onclick = () => openRPG('hero');
      }
      const lvChip = document.querySelector && document.querySelector('.topbar [data-lv-chip]');
      if (lvChip && window.SkyRPG) {
        const info = window.SkyRPG.getLevelInfo(player);
        lvChip.textContent = `⚡ Lv.${info.level}`;
      }
      const cryChip = document.querySelector && document.querySelector('.topbar [data-cry-chip]');
      if (cryChip && window.SkyRPG) {
        cryChip.textContent = `💎 ${window.SkyRPG.ensure(player).crystals}`;
      }
    }
    function journal(){ openRPG('hero'); }
    root.querySelector('[data-sky]').onclick = () => openRPG('hero');
    root.querySelectorAll('[data-open-rpg]').forEach((b) => {
      b.onclick = () => openRPG(b.dataset.openRpg);
    });
    function updateRoute() {
      const path = routes[route.value][1];
      directory();
      follow.title = path.map(n=>stops[n][1]).join(" → ");
      follow.textContent = (path.every(n=>done.includes(stops[n][0]))?'完成 ':'巡島 ') +
        path.filter(n=>done.includes(stops[n][0])).length + '/' + path.length;
      buttons.forEach((b,n)=>b.classList.toggle('target',path.includes(n)&&!done.includes(stops[n][0])));
    }
    route.onchange = ()=>{
      player.route = Number(route.value);
      save();
      updateRoute();
    };
    follow.onclick = ()=>{
      const path = routes[route.value][1];
      const next = path.find(n=>!done.includes(stops[n][0]));
      if(next===undefined) {
        panel.innerHTML = `<h2>完成巡島！</h2><p>${path.map(n=>stops[n][1]).join(' → ')}</p><p>全島已完成 ${done.length} / 10 個任務。可換一條路線繼續旅行。</p><button data-close class="btn">回地圖</button>`;
        panel.showModal();
      } else if (!timer && current===next) mission();
      else travel(next);
    };
    let activeTask;
    function mission(second=false) {
      const [id,title] = stops[current];
      activeTask = second ? bonus[id] : tasks[id];
      const [q,a,b] = activeTask;
      panel.innerHTML = `<small>小島任務 · ${second?'延伸題':'第一題'} · 已完成 ${done.length}/10 島</small><h2>${title}</h2>
        <p>${stories[current]}</p><b>${q}</b>
        <button class="choice" data-answer="0">${a}</button>
        <button class="choice" data-answer="1">${b}</button>
        <p aria-live="polite"></p><button class="btn secondary" data-close>回地圖</button>
        <button class="btn secondary" data-switch="${second?0:1}">${second?'回第一題':'試試延伸題'}</button>`;
      if(!panel.open)panel.showModal();
    }
    panel.onclick = e=>{
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if ('switch' in d) {mission(d.switch==='1');return}
      if ('rpgTab' in d) {
        openRPG(d.rpgTab);
        return;
      }
      if ('rpgPreview' in d) {
        rpgPreview = d.rpgPreview || '';
        openRPG('pets');
        return;
      }
      if ('rpgBuy' in d && window.SkyRPG) {
        const [slot, id] = d.rpgBuy.split(':');
        const res = window.SkyRPG.buyOrEquip(player, slot, id);
        if (res.ok) { save(); dress(); refreshSkyBar(); openRPG('shop'); }
        if (res.msg && window.SkyToast) window.SkyToast(res.msg);
        return;
      }
      if ('rpgPet' in d && window.SkyRPG) {
        const res = window.SkyRPG.buyOrSummonPet(player, d.rpgPet);
        if (res.ok) { save(); dress(); refreshSkyBar(); openRPG('pets'); }
        if (res.msg && window.SkyToast) window.SkyToast(res.msg);
        return;
      }
      if ('gear' in d) {
        window.Sky.equip(player,Number(d.gear));
        save(); dress(); openRPG('hero');
        refreshSkyBar();
        return;
      }
      if ('vote' in d) {
        votes.push(Number(d.vote));
        if(votes.length<3){ask();return}
        const best=votes.find(n=>votes.filter(v=>v===n).length>=2) ?? votes[0];
        const [title,path]=routes[best];
        panel.innerHTML=`<small>推薦巡島身分</small><h2>${title}</h2><p>${path.map(n=>stops[n][1]).join(' → ')}</p><button class="btn" data-start="${best}">沿這條路出發</button> <button class="btn secondary" data-close>稍後</button>`;
        return;
      }
      if ('start' in d) {
        route.value=d.start;route.onchange();panel.close();follow.click();return;
      }
      if ('continue' in d) {panel.close();follow.click();return}
      if ('close' in d) { panel.classList.remove('rpg-dialog'); panel.close(); return; }
      if ('answer' in d) {
        const id = stops[current][0];
        const correct = Number(d.answer)===activeTask[3];
        panel.querySelector('[aria-live]').textContent = correct ? '答對了！'+activeTask[4] : '一起想想，'+(activeTask[5]||hints[id]);
        if(correct) {
          panel.querySelectorAll('.choice').forEach(el=>el.disabled=true);
          b.classList.add('right');
          if(!done.includes(id)) done.push(id);
          progress[current]=true; town.place(current);
          arrive();
          panel.insertAdjacentHTML('beforeend',' <button class="btn" data-continue>繼續巡島</button>');
        }
        return;
      }
      if ('face' in d) {
        player.avatar = window.AVATARS[d.face];
        document.querySelector('.topbar .chip:last-child .islander').outerHTML=window.Islanders.avatar(player.avatar,{portrait:true});
      }
      if ('color' in d) player.shirt = colors[d.color];
      b.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b));
      dress();
      save();
    };
    const buttons = [...root.querySelectorAll('.stop')];
    const progress=stops.map(([id])=>done.includes(id)||window.Sky.state(player).learned.some(key=>key.startsWith(id+'-')));
    const town = window.createTown(world,buttons,walker,point,progress);
    const field = root.querySelector('.directory input');
    const list = root.querySelector('.entries');
    function directory(){
      const needle = field.value.trim().toLowerCase();
      const path = routes[route.value][1];
      const order = [...new Set([...path,...routes[3][1]])];
      list.innerHTML = order.map(i=>{
        const [id,name] = stops[i];
        const island = window.ISLANDS.find(a=>a.id===id);
        const lesson = needle && island.lessons.find(l=>l.name.toLowerCase().includes(needle));
        if(!lesson && !(name+island.name+stories[i]).toLowerCase().includes(needle)) return '';
        return `<button data-go="${i}" class="${i===current?'at':''}"><b>${island.emoji} ${name}</b>
          <small>${lesson ? lesson.name : island.name+' · '+island.lessons.length+' 單元'} ${done.includes(id)?'✓ 已完成':path.includes(i)?'● 路線內':''}</small></button>`;
      }).join('') || '<p>沒有符合的站點，試試「分數」。</p>';
    }
    field.oninput=directory;
    list.onclick=e=>{
      const b=e.target.closest('[data-go]');
      if(b) travel(Number(b.dataset.go));
    };
    const survey=[
      ['抵達陌生小鎮，你先去哪裡？','觀測站看天氣','老街聽故事','廣場看表演'],
      ['天空慶典缺人手，你想負責什麼？','量場地、算費用','訪問在地居民','設計活動海報'],
      ['你會帶走什麼紀念品？','觀察筆記','方言錄音','手繪明信片']
    ];
    let votes;
    function ask(){
      const [q,...opts]=survey[votes.length];
      panel.innerHTML=`<small>我的角色 · ${votes.length+1}/3</small><h2>${q}</h2>${opts.map((o,i)=>`<button class="choice" data-vote="${i}">${o}</button>`).join('')}<button class="btn secondary" data-close>離開</button>`;
    }
    root.querySelector('.match').onclick=()=>{votes=[];ask();panel.showModal()};
    const visited = store.visited ||= [];
    let current = stops[store.stop] ? store.stop : 5;
    let destination = current, timer;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function place(i) { town.place(i, timer && !reduced ? 450 : 0); }
    function arrive() {
      const [id,title,tip] = stops[current];
      const island = window.ISLANDS.find(a=>a.id===id);
      if (island && !visited.includes(id)) visited.push(id);
      store.stop = current;
      save();
      buttons.forEach((b,i)=>{
        b.classList.toggle('here',i===current);
        b.querySelector('i').textContent = done.includes(stops[i][0]) ? ' ★' : visited.includes(stops[i][0]) ? ' ✓' : '';
      });
      updateRoute();
      select.value = current;
      walker.classList.remove('moving');
      guide.innerHTML = `<div><strong>${title}</strong> <small>參訪紀念章 ${visited.length}/10</small>
        <p>${visited.length===10 && !island && current===5 ? '全島參訪完成！' : ''}${current===6?tip:stories[current]}</p></div>
        ${island ? `<button class="btn" data-mission>${done.includes(id)?'重玩任務':'現場任務'}</button>
        <button class="btn secondary" data-act="nav" data-to="#/island/${id}">進島參觀</button>
        <button class="btn" data-act="nav" data-to="#/level/${id}/${nextLevel(island)}">挑戰關卡</button>` :
        current===6 ? `<button class="btn" data-act="treasure">${badges===10?'開啟寶藏':'徽章 '+badges+'/10'}</button>` :
        '<button class="btn" data-trip>出發過橋</button>'}`;
    }
    function step() {
      if (current === destination) { arrive(); return; }
      const dx = destination%4-current%4;
      const next = current + (dx ? Math.sign(dx) : 4*Math.sign(destination-current));
      walker.classList.add('moving');
      guide.textContent = '正在前往 '+stops[destination][1]+'…';
      timer = setTimeout(()=>{
        timer = null;
        current = next;
        step();
      }, reduced ? 10 : 460);
      place(next);
    }
    function travel(i) {
      if (!stops[i]) return;
      destination = i;
      select.value = i;
      if (!timer) step();
    }
    buttons.forEach((b,i)=>b.onclick=()=>travel(i));
    select.onchange = ()=>travel(Number(select.value));
    guide.onclick = e=>{
      if (e.target.closest('[data-mission]')) mission();
      if (e.target.closest('[data-trip]')) {
        const i = stops.findIndex(([id],n)=>n!==5 && n!==6 && !visited.includes(id));
        travel(i<0 ? 6 : i);
      }
    };
    function key(e) {
      if (e.target.tagName==='INPUT' || panel.open || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName==='SELECT') return;
      const k = e.key.toLowerCase();
      if (k==='enter' && (e.target.tagName!=='BUTTON' || e.target.matches('.stop.here')) && !timer) {
        e.preventDefault();
        (guide.querySelector('[data-act]') || guide.querySelector('button'))?.click();
        return;
      }
      const move = {arrowup:-4,w:-4,arrowdown:4,s:4,arrowleft:-1,a:-1,arrowright:1,d:1}[k];
      if (!move) return;
      e.preventDefault();
      if (e.target.tagName==='BUTTON') e.target.blur();
      if (timer && e.repeat) return;
      const base = timer ? destination : current;
      if (Math.abs(move)===1 && Math.floor(base/4)!==Math.floor((base+move)/4)) return;
      travel(base+move);
    }
    function resize() { if (!timer) place(current); }
    window.addEventListener('keydown',key);
    window.addEventListener('resize',resize);
    place(current);
    arrive();
    return ()=>{
      town.destroy();
      clearTimeout(timer);
      window.removeEventListener('keydown',key);
      window.removeEventListener('resize',resize);
    };
  }
  return {map,mount};
})();

// 執行 node tests/bank.js。使用記憶體模擬儲存與 DOM，不讀寫孩子的進度。
function verify(scripts,verifyMath) {
  function assert(ok,message){ if(!ok) throw Error(message); }
  const location={hash:'#/island/math'}, input={focus(){}};
  const app={querySelector(){return null},addEventListener(k,f){this[k]=f}};
  const document={getElementById:id=>id==='fill-input'?input:app,addEventListener(){}};
  const window={addEventListener(k,f){this[k]=f}};
  let json=JSON.stringify({player:{name:'試玩',avatar:'🧒'},stars:{}});
  const storage={getItem:()=>json,setItem:(_,v)=>{json=v}};
  for(const [file,src] of scripts){
    // 只在測試環境取出內部狀態。
    const code=file==='js/app.js'?src.replace(/render\(\);\s*\}\)\(\);\s*$/, 'window.test={checkFill,get quiz(){return quiz},get store(){return store}};render();})();'):src;
    new Function('window','document','localStorage','location','setTimeout','matchMedia','clearTimeout',code)(window,document,storage,location,()=>0,()=>({matches:true}),()=>{});
  }
  const test=window.test;
  const go=path=>{location.hash='#/'+path;window.hashchange()};
  const click=(act,i)=>app.click({target:{closest:()=>({dataset:{act,i}})}});
  const submit=(q,ok)=>{
    const item=test.quiz.qs[test.quiz.qi];
    if(q.context)assert(app.innerHTML.includes(q.context),'題組資料 '+q.q);
    assert(item.q===q.q,'題序 '+q.q);
    if(q.type==='mc'){
      const index=item.options.indexOf(q.options[q.answer]);
      assert(index===item.answer,'洗牌失敗 '+q.q);
      click('pick',ok?index:(index+1)%4);
    }else{
      input.value=ok?q.answer[0]:'wrong';
      click('submit');
    }
    assert(test.quiz.results[test.quiz.qi]===ok,'判分 '+q.q);
    click('next');
  };
  const unique=new Set(), totals={};
  let count=0, groups=0, mc=0;
  for(const s of window.ISLANDS){
    const stat=totals[s.id]=[0,0];
    for(const [type,levels] of [['book',s.lessons],['level',s.levels]]){
      levels.forEach((lv,li)=>{
        const path=type+'/'+s.id+'/'+li;
        assert(lv.questions.length===lv.topics.length*4&&lv.topics.every((t,i)=>t.start===4*i&&t.name),'分組 '+path);
        go(path);click('begin');
        for(const q of lv.questions){
          const key=q.q.replace(/\s+/g,'');
          assert(key&&!unique.has(key),'重複 '+key);
          unique.add(key);
          assert(q.explain&& !/undefined|NaN/.test(JSON.stringify(q)),'解析 '+key);
          if(q.type==='mc'){
            assert(q.options.length===4&&new Set(q.options.map(o=>o.trim())).size===4&&q.options.every(o=>!!o.trim())&&Number.isInteger(q.answer)&&q.options[q.answer],'選項 '+key);
            mc++;
          }else assert(q.type==='fill'&&q.answer.every(a=>a.trim()&&test.checkFill(q,a)),'填空 '+key);
          submit(q,true);count++;stat[type==='book'?0:1]++;
        }
        assert(test.quiz.earned===3,'整組成績 '+path);
      });
    }
  }
  assert(window.ISLANDS.length===10&&count===1564&&test.store.player.sky.learned.length===count,'題量或獎勵編號錯誤');
  for(const s of window.ISLANDS){
    for(const [type,levels] of [['book',s.lessons],['level',s.levels]]){
      levels.forEach((lv,i)=>{
        go(type+'/'+s.id+'/'+i);
        if(test.quiz.phase==='result')click('retry');else click('begin');
        lv.questions.forEach(q=>submit(q,false));
        assert(test.quiz.earned===0,'錯答分數');
        click('retry');
        lv.questions.forEach(q=>submit(q,true));
        assert(!Object.keys(test.store.player.review).length,'重答訂正');
      });
    }
  }
  const coins=test.store.player.sky.coins;
  for(const s of window.ISLANDS){
    s.lessons.forEach((lv,li)=>lv.topics.forEach(({start},i)=>{
      go('book/'+s.id+'/'+li+'/'+i);
      assert(test.quiz.qs.length===4,'短練習');
      lv.questions.slice(start,start+4).forEach(q=>submit(q,true));
      assert(test.store.stars[s.id+'-topic-'+li+'-'+i]===3,'重點星星');
      groups++;
    }));
  }
  assert(coins===test.store.player.sky.coins,'重複發獎');
  go('book/math/1/1');
  const q=window.ISLANDS.find(a=>a.id==='math').lessons[1].questions[4];
  submit(q,false);
  go('family');
  assert(app.innerHTML.includes(q.q)&&app.innerHTML.includes('#/book/math/1/1'),'錯題連結');
  go('book/math/1/1');submit(q,true);
  assert(!Object.keys(test.store.player.review).length,'訂正未移除');
  for(const [target,value,ok] of [['1/2','２／４',true],['3/2','１ １／２',true],['1/2','0.5',true],['1/2','1/0',false],['3:4','３：４',true],['3:4','6:8',false],['1','1e0',false],['2','0x2',false],['Monday','MONDAY',true],['31.4','31.40',true],['12','1 2',false]]){
    assert(test.checkFill({answer:[target]},value)===ok,'輸入 '+value);
  }
  let missions=0;
  window.removeEventListener=()=>{};
  window.createTown=()=>({place(){},destroy(){}});
  const keys=[[0,1,1],[1,0,1],[2,1,0],[3,0,1],[4,1,0],[7,0,1],[8,1,0],[9,0,1],[10,1,0],[11,0,1]];
  for(const [stop,first,second] of keys){
    const nodes={};
    const node=key=>nodes[key]||=( {
      value:'',dataset:{},classList:{toggle(){},add(){},remove(){}},
      querySelector:node,querySelectorAll:()=>[],insertAdjacentHTML(){},showModal(){this.open=true}
    });
    const root={querySelector:node,querySelectorAll:()=>Array.from({length:12},(_,i)=>node('s'+i))};
    const player={avatar:'sky-0'};
    const leave=window.Walk.mount(root,{player,stop},()=>{},0,()=>0);
    node('.guide').onclick({target:{closest:s=>s==='[data-mission]'}});
    const panel=node('.field');
    const press=dataset=>panel.onclick({target:{closest:()=>({dataset,classList:{add(){}}})}});
    for(const [i,key] of [first,second].entries()){
      if(i)press({switch:'1'});
      assert((panel.innerHTML.match(/data-answer="[01]">[^<]+<\/button>/g)||[]).length===2,'現場題顯示 '+stop);
      press({answer:1-key});assert(node('[aria-live]').textContent.startsWith('一起想想'),'現場提示');
      press({answer:key});assert(node('[aria-live]').textContent.startsWith('答對了'),'現場正解');
      missions++;
    }
    assert(player.tasks.length===1,'重複計算參訪');
    leave();
  }
  return {count,mc,fill:count-mc,groups,missions,totals,math:verifyMath(window.ISLANDS.find(s=>s.id==="math"))};
}
if(typeof require!=='undefined'){
  const fs=require('fs');
  const scripts=Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),m=>[m[1],fs.readFileSync(m[1],'utf8')]);
  const math=new Function(fs.readFileSync('tests/math.js','utf8')+';return verifyMath')();
  console.log(verify(scripts,math));
}

// 島民和動物共用地圖座標。只移動小圖層，不必為每一步重畫整座島。
window.createNeighbors = function (world, sites) {
  const random = (min, max) => min + Math.random() * (max - min);
  const layer = world.querySelector('.neighbors');
  const toggle = world.querySelector('[data-neighbors]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = world.closest('.tour').querySelector('dialog');
  const person=(shirt,hat,skin)=>window.Islanders.draw('visitor',{shirt,hat,skin});
  const animal=kind=>window.Islanders.draw(kind,{pet:true,shirt:{
    cat:'#3bbcb8',rabbit:'#fc7f9c',duck:'#649bea',dog:'#ff704f'
  }[kind]});
  const residents=[];
  function add(i,kind,art,path,speed) {
    const el=document.createElement('div');
    el.className='neighbor '+kind;
    el.innerHTML=art;
    layer.append(el);
    const pos=random(.05,.95);
    residents.push({el,i,path,speed,pos,target:pos<.5?1:0,rest:random(0,1.7),face:1});
  }
  // 水平橋各留一小段岸邊，避免走進建物。
  const clothes=[
    ['#4ca2ff','#ffe069','#ffdfb2'],['#fc907a','#8ce2b7','#d69870'],
    ['#9c7ae8','#fff4ce','#ffcb95'],['#ffe059','#ee7368','#f7c696'],
    ['#58c2ae','#ffb562','#bc8058']
  ];
  [0,2,4,6,9].forEach((i,k)=>add(i,'person',person(...clothes[k]),t=>[80+141*t,20],.23));
  // 岸邊的短弧保持在草地上，避開樹叢與建物。
  const animals={1:'cat',3:'duck',5:'dog',7:'rabbit',8:'rabbit',10:'cat',11:'duck'};
  for(const [i,kind] of Object.entries(animals)){
    add(Number(i),kind,animal(kind),t=>{
      const a=kind==='dog' ? Math.PI+.05+t*.59 : -.09+t*.98;
      return [91*Math.cos(a),91*Math.sin(a)];
    },kind==='rabbit' ? .42 : .27);
  }

  let view,frame,last=0,paused=motion.matches;
  try { paused ||= sessionStorage.getItem('island-pause')==='yes'; } catch {}
  function paint(dt) {
    if(!view)return;
    const {screen,scale,hero}=view;
    const size=Math.max(.7,Math.min(1.14,scale));
    for(const r of residents){
      const old=r.pos;
      if(dt>0){
        if(r.rest>0)r.rest-=dt;
        else {
          const delta=r.target-r.pos;
          r.pos+=Math.sign(delta)*Math.min(Math.abs(delta),r.speed*dt);
          if(r.pos===r.target){
            r.rest=random(.7,3.4);
            r.target=r.pos>.5?random(0,.28):random(.72,1);
            r.speed=random(.18,.34);
          }
        }
      }
      const [x,y]=sites[r.i];
      const at=t=>{const [a,b]=r.path(t);return screen(x+a,y+b)};
      const [u,v]=at(r.pos);
      const shift=u-at(old)[0];
      if(Math.abs(shift)>.01)r.face=Math.sign(shift);
      const style=r.el.style;
      style.transform=`translate3d(${u}px,${v}px,0) scale(${size*r.face},${size})`;
      const [cx,cy]=screen(x,y);
      const behind=v<cy && Math.abs(u-cx)<50*scale;
      style.opacity=behind||Math.hypot(u-hero[0],v-hero[1])<33?0:1;
      r.el.classList.toggle('walking',r.rest<=0);
    }
  }
  function tick(now){
    if(now-last>=40){
      paint(last?Math.min(.1,(now-last)/1000):0);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    const stop=paused||document.hidden||dialog.open;
    layer.classList.toggle('still',stop);
    toggle.textContent=paused?'繼續散步':'暫停散步';
    toggle.setAttribute('aria-pressed',String(paused));
    if(!stop)frame=requestAnimationFrame(tick);
  }
  toggle.onclick=()=>{
    paused=!paused;
    try { sessionStorage.setItem('island-pause',paused?'yes':'no'); } catch {}
    sync();
  };
  const preference=()=>{paused=motion.matches;sync()};
  motion.addEventListener('change',preference);
  document.addEventListener('visibilitychange',sync);
  const observer=new MutationObserver(sync);
  observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  sync();
  return {
    update(camera){view=camera;paint(0)},
    destroy(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change',preference);
      document.removeEventListener('visibilitychange',sync);
    }
  };
};

// 舊存檔仍以 AVATARS 的符號辨識造型，畫面統一使用原創向量角色。
window.Islanders = (() => {
  const kinds=['sprout','peach','space','hero','wizard','cat','dog','panda','fox','frog'];
  const names=['小芽','蜜桃','星星船長','閃電俠客','月亮法師','布丁貓','奶茶狗','糯米熊貓','楓糖狐','青豆蛙'];
  const ink='#493245', milk='#fff9e9';
  const pair=shape=>shape+'<g transform="translate(100 0) scale(-1 1)">'+shape+'</g>';
  const star=(x,y)=>`<path transform="translate(${x} ${y})" fill="#ffe276" stroke-width="2" d="M0 -10L3 -4L10 -3L5 2L6 9L0 6L-6 9L-5 2L-10 -3L-3 -4Z"/>`;
  function face(kind,skin,hat) {
    const fur={cat:'#ffbd62',dog:'#f8d5a0',rabbit:'#fff8ed',panda:milk,fox:'#ff9955',frog:'#93dc7f',duck:'#ffe36a'};
    const color=fur[kind]||skin;
    const hair=kind==='peach'?'#914e4c':'#68403e';
    const ears={
      cat:pair('<path fill="#ffbd62" d="M14 44Q10 6 23 12L42 27"/><path fill="#ff998d" stroke="none" d="M19 34L21 18L33 28Z"/>'),
      fox:pair('<path fill="#fa8945" d="M16 48Q1 0 16 9L40 28"/><path fill="#fff2ce" stroke="none" d="M18 36L14 17L31 31Z"/>'),
      panda:pair('<circle cx="21" cy="26" r="15" fill="#473947"/>'),
      rabbit:pair('<path fill="#fff8ed" d="M25 37Q2 -5 23 2Q38 4 42 32"/><path stroke="#ffafbb" stroke-width="7" d="M22 11L32 30"/>'),
      frog:pair('<circle fill="#93dc7f" cx="28" cy="28" r="16"/>'),
      peach:pair('<circle cx="18" cy="41" r="16" fill="#914e4c"/><circle cx="13" cy="36" r="5" fill="#ff9ba0"/>'),
      space:'<circle cx="50" cy="46" r="43" fill="#e0f9ff"/>'+pair('<rect x="3" y="39" width="12" height="22" rx="6" fill="#68c3f3"/>'),
      duck:'<path fill="#ffc948" d="M45 27Q28 4 49 15Q67 0 56 28Z"/>'
    };
    let out=ears[kind]||'';
    out+=`<path fill="${color}" d="M12 53C12 9 87 9 88 53C98 93 3 93 12 53Z"/>`;
    if(!fur[kind]){
      out+=`<path fill="${hair}" d="M12 57C-1 5 98 1 88 57L76 39Q70 46 52 42L55 34Q46 46 23 45L19 56Z"/>`;
      if(kind==='space')out+='<path fill="#274475" d="M12 53C12 13 88 13 88 53C88 88 12 88 12 53Z"/><path stroke="#93d9fa" d="M23 44Q27 35 39 34"/>';
      if(kind==='hero')out+='<path fill="#54b1e8" d="M12 41L32 47Q50 41 68 47L88 41L81 63Q64 74 50 60Q36 74 19 63Z"/>'+star(67,31);
      if(kind==='wizard')out+='<path fill="#9377dc" d="M13 35Q46 -16 78 10L64 15L85 35Z"/><rect x="5" y="29" width="90" height="12" rx="6" fill="#b69bfd"/>'+star(39,21);
      if(kind==='peach')out+='<path fill="#ff81a0" d="M66 29Q38 7 51 37L66 32Q96 49 81 19Z"/><circle cx="66" cy="31" r="6" fill="#ffcf6c"/>';
      if(kind==='sprout'||kind==='visitor'){
        out+=`<path fill="${hat}" d="M13 34C16 0 81 1 86 34Z"/><rect x="8" y="29" width="84" height="11" rx="5" fill="${hat}"/><path d="M25 24Q31 16 41 16" stroke="white" opacity=".8"/>`;
        out+=kind==='sprout'?'<path fill="#92dc6c" d="M50 13Q29 14 31 1Q44 -2 50 13Q56 -4 70 2Q69 16 50 13Z"/>':star(65,24);
      }
    }
    if(kind==='panda')out+=pair('<ellipse cx="32" cy="53" rx="13" ry="15" fill="#473947" stroke="none" transform="rotate(23 32 53)"/>');
    if(kind==='dog')out+=pair('<path fill="#bb7548" d="M29 27Q8 19 4 55Q7 70 20 59Q31 42 29 27Z"/>');
    if(kind==='cat')out+='<path d="M40 27l2 6m8 -7v10m10 -9l-2 6" stroke="#e78a3c" stroke-width="5"/>';
    if(kind==='fox'||kind==='cat'||kind==='dog'||kind==='frog')out+='<path fill="#fff9e9" stroke="none" d="M14 55Q31 56 50 61Q70 55 86 55C87 86 13 86 14 55"/>';
    const bright=kind==='space'||kind==='panda';
    out+=pair('<ellipse cx="24" cy="63" rx="7" ry="4.5" fill="#ff8995" opacity=".84" stroke="none"/>');
    out+=`<g class="spark-eyes" stroke="none">${pair(`<ellipse cx="34" cy="54" rx="6.1" ry="7.8" fill="${ink}" stroke="${bright?'#fff':'none'}" stroke-width="2.7"/><circle cx="32" cy="51" r="2.5" fill="white"/><circle cx="36" cy="57" r="1.3" fill="#ffd7ae"/>`)}</g>`;
    if(kind==='duck')out+='<ellipse cx="50" cy="64" rx="11" ry="5" fill="#ff993a"/>';
    else if(fur[kind]&&kind!=='frog')out+='<path fill="#493245" d="M47 60H53L50 63Z"/><path fill="none" d="M42 65Q46 70 50 64Q54 70 58 65" stroke-width="2.6"/>';
    else out+='<path fill="#ff8b95" stroke-width="2.6" d="M44 62Q50 65 56 62Q50 75 44 62Z"/>';
    return out;
  }
  function draw(kind,{shirt='#fc735d',skin='#ffdbac',hat='#ffce55',portrait=false,pet=false}={}){
    if(!/^#[a-f0-9]{6}$/i.test(shirt))shirt='#fc735d';
    const feet=`<g fill="${pet?'#fff3d5':'#62435b'}"><ellipse class="foot-a" cx="38" cy="105" rx="10" ry="7"/><ellipse class="foot-b" cx="62" cy="105" rx="10" ry="7"/></g>`;
    const body=pet?`<path class="tail" fill="none" d="M26 94Q4 98 10 73" stroke="${kind==='cat'?'#f89839':'#b07650'}" stroke-width="${['cat','dog'].includes(kind)?10:0}"/>
      <rect x="23" y="60" width="54" height="44" rx="22" fill="${kind==='duck'?'#ffe36a':'#fff6e5'}"/>
      <path d="M24 72L76 72L48 94Z" fill="${shirt}"/>`:
      `<rect x="18" y="69" width="64" height="30" rx="11" fill="#c4824f"/>
      ${pair(`<circle cx="22" cy="90" r="7" fill="${skin}"/>`)}
      <path fill="${shirt}" d="M30 67H70Q85 104 65 104H35Q15 104 30 67Z"/>
      <path fill="#fff5dc" d="M29 77L43 88L50 80L57 88L71 77Z" stroke-width="2"/>
      <circle fill="#ffe37a" cx="50" cy="93" r="4" stroke-width="2"/>`;
    return `<svg class="islander" aria-hidden="true" viewBox="${portrait?'0 -3 100 91':'0 -4 100 120'}" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      ${portrait?'':feet}<g class="body">${portrait?'':body}<g class="head">${face(kind,skin,hat)}</g></g></svg>`;
  }
  const index=a=>Math.max(0,window.AVATARS.indexOf(a));
  return {draw,name:a=>names[index(a)],avatar:(a,opts)=>draw(kinds[index(a)],opts)};
})();

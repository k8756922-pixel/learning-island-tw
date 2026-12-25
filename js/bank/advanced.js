// 每組四題。格式為題幹｜正解及干擾選項（分號分隔，單值為填空）｜解法。
// 小組共讀的材料放在題目層，讓親子複習和單獨練習都能取得完整條件。
window.addChallenges = function(subject,source,adventure=false){
  const island=window.ISLANDS.find(s=>s.id===subject);
  for(const block of source.trim().split(/\n\s*\n/)){
    const [head,...rows]=block.split('\n');
    const [n,title,context,hint]=head.split('|');
    const level=(adventure?island.levels:island.lessons)[Number(n)-1];
    if(!level||rows.length!==4||!title)throw Error(subject+' 題組格式錯誤 '+head);
    const name='進階 · '+title;
    level.topics.push({name,start:level.questions.length,advanced:true});
    for(const line of rows){
      const [q,choices,why,...extra]=line.split('|');
      const options=choices.split(';');
      if(!q||!why||extra.length||![1,4].includes(options.length))throw Error(line);
      const data={q,context,hint,advanced:true,explain:why};
      // 親子複習使用原始選項順序，分散正答位置。正式作答另會洗牌。
      const answer=level.questions.length%4;
      if(options.length===4)options.splice(answer,0,options.shift());
      level.questions.push(options.length===1 ?
        {...data,type:'fill',answer:options} :
        {...data,type:'mc',options,answer});
    }
  }
};
// 同一份材料搭配四個選項。每題完整顯示材料，可獨立訂正。
window.caseSets=function(id,source,adventure=false){
  source.trim().split('\n').forEach((line,index)=>{
    const [title,context,...items]=line.split('|');
    const rows=items.map(item=>item.split('／'));
    const choices=rows.map(row=>row[0]);
    const prompts=rows.map(([answer,prompt,reason],i)=>{
      if(!reason||!prompt)throw Error(line);
      return ['【'+title+'】'+prompt,[answer,...choices.filter((_,j)=>i!==j)].join(';'),reason].join('|');
    });
    window.addChallenges(id,[[index+1,title,context].join('|'),...prompts].join('\n'),adventure);
  });
};

// 追加而不重排舊題，保留既有錯題及每日任務使用的索引。
// 每行是一個重點。各欄格式為「答案／題幹／理由」；同列答案互為選項。
window.extendBank = function(id, number, rows, adventure=false){
  const island=window.ISLANDS.find(s=>s.id===id);
  const level=(adventure?island.levels:island.lessons)[number-1];
  level.topics ||= [{start:0,name:'基礎練習'}];
  for(const row of rows.trim().split('\n')){
    const [name,...fields]=row.trim().split('|');
    const start=level.questions.length;
    level.topics.push({start,name});
    if(name.startsWith('#')){
      level.topics[level.topics.length-1].name=name.slice(1);
      for(const field of fields){
        const [answer,q,explain]=field.split('／');
        const note=name.includes('圓周率取') ? '（圓周率取 3.14）' : '';
        level.questions.push({type:'fill',q:q+note,answer:answer.split('、'),explain});
      }
    }else{
      const items=fields.map(f=>f.split('／'));
      const options=items.map(item=>item[0]);
      items.forEach(([value,q,reason],answer)=>{
        level.questions.push({type:'mc',q,options,answer,explain:value+'。'+reason+'。'});
      });
    }
  }
};

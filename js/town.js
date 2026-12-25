// 正交投影。地形、道路、建物依序繪製，建物按鏡頭深度排序。
window.createTown = function(world, buttons, walker, point, progress) {
  const canvas = world.querySelector('canvas'), ctx = canvas.getContext('2d');
  const sites = buttons.map((_,i)=>point(i));
  const neighbors=window.createNeighbors(world,sites);
  const tau = Math.PI*2;
  let angle = -.26, zoom = 1, focus = sites[5], drag, panX=0, panY=0;
  const ring = (x,y,r,n=6,start=Math.PI/2)=>Array.from({length:n},(_,k)=>
    [x+r*Math.cos(start+k*tau/n),y+r*Math.sin(start+k*tau/n)]);
  const rect = (x,y,w,d)=>[[x-w,y-d],[x+w,y-d],[x+w,y+d],[x-w,y+d]];
  function render(){
    const w=world.clientWidth,h=world.clientHeight;
    if(!w||!h) return;
    const dpi=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
      canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
    }
    ctx.setTransform(dpi,0,0,dpi,0,0);
    ctx.clearRect(0,0,w,h);
    const c=Math.cos(angle),s=Math.sin(angle);
    const depth=(x,y)=>x*s+y*c;
    const project=([x,y],z=0)=>[x*c-y*s,depth(x,y)*.73-z*.684];
    const bounds=sites.flatMap(([x,y])=>ring(x,y,136).map(p=>project(p)));
    const range=k=>[Math.min(...bounds.map(p=>p[k])),Math.max(...bounds.map(p=>p[k]))];
    const [l,r]=range(0),[t,b]=range(1);
    const scale=Math.max(w < 720 ? .73 : .51,Math.min((w-30)/(r-l),(h-85)/(b-t)))*zoom;
    const [fx,fy]=project(focus);
    const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
    const ox=w/2+panX-scale*(scale*(r-l)>w ? clamp(fx,l+w/2/scale,r-w/2/scale):(l+r)/2);
    const oy=h/2+panY-scale*(scale*(b-t)>h ? clamp(fy,t+h/2/scale,b-h/2/scale):(t+b)/2);
    // 夜空、星群與遠景雲層
    for(let i=1;i<145;i++){
      const x=(i*317.123%409)/409*w,y=(i*71.543%263)/263*h;
      ctx.fillStyle=i%4?'#d5faff99':'#fff';
      ctx.fillRect(x,y,i%3+1,i%3+1);
      if(i%9===0){ctx.fillRect(x-3,y,8,1);ctx.fillRect(x,y-3,1,8)}
    }
    for(let n=0;n<14;n++){
      const x=(n*173%397)/397*w-50,y=h*(.25+(n*47%93)/115);
      ctx.fillStyle='#c1cbff26';
      ctx.beginPath();
      for(let k=-3;k<=3;k++)ctx.rect(x+k*24,y,25,-(4-Math.abs(k))*6);
      ctx.fill();
    }
    ctx.translate(ox,oy);ctx.scale(scale,scale);
    function poly(points,color,stroke,width=1){
      ctx.beginPath();
      points.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
      if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
    }
    function prism(base,z,height,color,ratio=1,edge){
      const avg=k=>base.reduce((sum,p)=>sum+p[k],0)/base.length;
      const x=avg(0),y=avg(1);
      const lo=base.map(p=>project(p,z));
      const hi=base.map(([u,v])=>project([x+(u-x)*ratio,y+(v-y)*ratio],z+height));
      base.forEach((a,i)=>{
        const j=(i+1)%base.length, q=base[j];
        const dx=q[0]-a[0],dy=q[1]-a[1];
        if(dy*s-dx*c < 0 && ratio===1) return;
        const face=[lo[i],lo[j],hi[j],hi[i]];
        poly(face,color);
        poly(face,'rgba(15,51,72,'+(.21+.15*dy/Math.hypot(dx,dy))+')');
      });
      if(ratio) poly(hi,color,edge,2.5);
    }
    const colors=['#91db70','#eaaa55','#6bd99f','#89c9ff','#f28686','#83e6d9','#b692f2','#a7cb71','#6aba9d','#eb89dd','#9acc64','#6dacf6'];
    const sorted=sites.map(([x,y],i)=>({x,y,i,d:depth(x,y)})).sort((a,b)=>a.d-b.d);
    const crystal=(x,y,z,h,col)=>{
      prism(rect(x,y,8,8),z,h,col);
      prism(rect(x,y,8,8),z+h,10,col,0);
    };
    for(const {x,y,i} of sorted){
      const block=(size,z,h,col)=>prism(rect(x,y,size,size),z,h,col);
      block(30,-94,26,'#383474');
      block(57,-70,24,'#53418a');
      block(85,-48,23,'#66528c');
      for(const side of [-1,1]){
        prism(rect(x+side*94,y+side*74,13,22),-51,36,'#68568b');
        prism(rect(x+side*77,y-side*96,15,10),-36,21,'#5d4c85');
      }
      block(98,-26,13,'#41d7f9');
      block(104,-14,12,'#aa805d');
      block(106,-4,4,colors[i]);
      for(let k=0;k<18;k++){
        const u=x+(k*71%12-6)*15,v=y+(k*k*7+i*k%11)%12*15-90;
        poly(rect(u,v,7,7).map(a=>project(a)),k%2?'#ffffff1e':'#29178010');
      }
      // 解開任務或在該科學習後，島角升起一對發光晶柱。
      if(progress[i]){
        crystal(x-82,y-76,0,42,'#50faef');
        crystal(x-65,y-80,0,24,'#ffe275');
      }
    }
    function line(a,b,color,width){
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;
      ctx.strokeStyle=color;ctx.stroke();
    }
    // 沿主角的路徑找出兩座方塊島的邊界。
    function bridge(x,y,u,v){
      const length=Math.hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
      const edge=(a,b)=>Math.min(a?(Math.sign(a)*100-44)/a:Infinity,b?(Math.sign(b)*100-20)/b:Infinity);
      const a=edge(dx,dy),b=length-edge(-dx,-dy);
      const p=(t,w=0,z=0)=>project([x+44+t*dx-w*dy,y+20+t*dy+w*dx],z);
      ctx.lineCap='round';
      line(p(0),p(a),'#ffecbd',13);line(p(b),p(length),'#ffecbd',13);
      ctx.lineCap='butt';
      line(p(a,0,-22),p(b,0,-22),'#10597648',18);
      const count=Math.ceil((b-a)/12);
      for(let k=0;k<count;k++){
        const f=a+(b-a)*k/count,g=a+(b-a)*(k+1)/count;
        poly([p(f,-14),p(f,14),p(g,14),p(g,-14)],k%2?'#d7a16d':'#ffe1a7','#654058',1.6);
      }
      for(const side of [-14,14]){
        for(let k=0;k<=4;k++){
          const t=a+(b-a)*k/4;
          line(p(t,side,-6),p(t,side,13),'#3b356b',4.5);
          line(p(t,side,11),p(t,side,15),'#fff3c2',4.5);
        }
        line(p(a,side,9),p(b,side,9),'#9bf6ff',2.2);
      }
    }
    for(const {x,y,i} of sorted){
      if(i%4<3)bridge(x,y,...sites[i+1]);
      if(i<8)bridge(x,y,...sites[i+4]);
    }
    for(const [x,y] of [[-38,280],[1080,10],[1090,540],[588,654]]){
      prism(rect(x,y,21,21),-32,24,'#7061a2');
      prism(rect(x,y,25,25),-10,9,'#7ccccc');
      crystal(x,y,0,26,'#64edff');
    }
    const objects=[];
    function model(x,y,draw){objects.push({d:depth(x,y),draw})}
    for(const {x,y,i} of sorted){
      for(const [u,v,size] of [[-76,22,17],[-60,45,13],[60,-47,19],[79,-25,12],[-48,-66,12]]){
        const a=x+u,f=y+v;
        poly(ring(a+5,f+4,size,9).map(p=>project(p)),'#236b5438');
        model(a,f,()=>{
          prism(rect(a,f,3,3),0,19,'#bb8054');
          prism(rect(a,f,size*.82,size*.82),12,size*1.4,i===9?'#965cc8':'#1e9c80');
          prism(rect(a,f,size*.57,size*.57),12+size*1.4,size,i===9?'#fa98ed':'#89df72');
        });
      }
      const X=x-12,Y=y-13;
      const box=(z,w,d,h,col,ratio)=>prism(rect(X,Y,w,d),z,h,col,ratio);
      const cube=(a,b,z,w,d,h,col)=>prism(rect(X+a,Y+b,w,d),z,h,col);
      const stone='#dadcf5',deep='#363361', gold='#ffd362',neon='#70fbff';
      const antenna=(a,b,h)=>{cube(a,b,5,3,3,h,deep);cube(a,b,h,5,5,9,neon)};
      poly(rect(X+10,Y+8,43,32).map(p=>project(p)),'#22556930');
      model(X,Y,()=>{
        box(0,48,38,7,deep);box(7,46,36,4,stone);
        switch(i){
          case 0: // 遺跡
            for(let n=0;n<4;n++)box(11+n*10,44-n*7,33-n*5,10,n%2?'#c39863':'#ffe09f');
            for(const a of [-16,16])cube(a,0,51,6,12,29,stone);
            box(80,27,17,8,gold);crystal(X,Y,52,15,neon);
            break;
          case 1: // 齒輪工坊
            box(11,39,29,38,'#cf713e');box(49,42,31,7,deep);
            for(const a of [-20,20]){
              cube(a,-8,56,10,11,a<0?57:39,'#885665');
              cube(a,-8,a<0?105:87,13,14,10,gold);
            }
            for(let n=0;n<8;n++)cube(16*Math.cos(n*Math.PI/4),31,35+16*Math.sin(n*Math.PI/4),6,4,12,gold);
            cube(0,32,35,7,6,10,neon);break;
          case 2: // 恐龍研究所
            box(11,40,30,32,'#458497');box(43,42,32,7,neon);
            box(50,22,14,23,'#65c766');cube(15,0,68,8,10,25,'#65c766');
            cube(23,0,87,17,13,18,'#9ee469');cube(24,14,96,3,1,5,deep);
            cube(-30,0,62,15,6,7,'#95dc66');break;
          case 3: // 火箭
            box(11,27,24,9,deep);box(20,16,16,64,stone);
            for(const a of [-24,24])cube(a,0,17,7,11,37,'#ff685f');
            box(84,17,17,10,'#f35463');box(94,12,12,11,'#ff8567');box(105,6,6,12,gold);
            cube(0,16,57,9,2,15,'#2b6198');antenna(-39,-18,63);break;
          case 4: case 8: // 夜市、山城
            for(let n=0;n<(i===8?2:1);n++){
              const z=11+n*42;
              box(z,32-n*7,22,32,i===8?'#485585':'#c03a50');
              box(z+32,48-n*7,34,6,i===8?'#273866':'#ec573e');
              box(z+38,33-n*7,22,6,gold);
              for(const a of [-21,0,21])cube(a,24,z+10,4,4,14,'#ffe98b');
            }
            break;
          case 5: case 6: // 浮空傳送陣
            box(11,36,26,8,deep);box(19,32,23,5,i===5?neon:gold);
            for(const a of [-31,31]){
              cube(a,0,24,7,10,55,deep);cube(a,0,79,10,13,9,gold);
              cube(a,0,88,5,6,12,neon);
            }
            prism(rect(X,Y,17,17),34,25,i===5?neon:'#ff79cf',0);
            prism(rect(X,Y,17,17),34,-15,'#8c67ff',0);
            if(i===6){box(74,36,13,9,'#ffe58e');box(83,20,10,9,deep)}
            break;
          case 7: // 城堡
            box(11,37,24,45,stone);
            for(const a of [-30,30]){
              cube(a,17,11,12,12,60,'#a6b6de');cube(a,17,71,14,14,10,'#6974c6');
              cube(a,17,81,9,9,13,'#5560c0');
            }
            cube(0,24,11,10,3,26,deep);antenna(0,-10,100);cube(13,-10,85,12,3,16,'#ff556b');break;
          case 9:
            for(let n=0;n<4;n++){
              const z=[50,82,65,37][n],a=n*20-30;
              cube(a,0,11,9,19,z,deep);cube(a,0,z+11,10,20,7,[neon,'#ff6ac8',gold,'#77ff84'][n]);
              cube(a,20,20,4,1,z-14,[neon,'#ff6ac8',gold,'#77ff84'][n]);
            }
            break;
          case 10:
            for(let n=0;n<6;n++)box(11+n*10,39-n*6,25,10,n%2?'#ff934d':'#ffbb48');
            antenna(34,-22,79);cube(46,-22,68,12,2,13,'#ff6544');break;
          case 11:
            for(const a of [-1,1])for(let n=0;n<5;n++)cube(a*(10+n*8),0,11,4,29,5+n*n*2,'#596299');
            for(const a of [-42,42])cube(a,0,48,4,29,5,neon);
            cube(0,0,11,7,28,4,gold);break;
        }
      });
      const [u,v]=project([x,y]);
      const label=buttons[i];
      label.style.left=(ox+u*scale)+'px';label.style.top=(oy+v*scale+32*scale)+'px';
    }
    objects.sort((a,b)=>a.d-b.d).forEach(o=>o.draw());
    const [x,y]=focus, [u,v]=project([x+44,y+20]);
    const screen=(x,y)=>{
      const [a,b]=project([x,y]);
      return [ox+a*scale,oy+b*scale];
    };
    walker.style.left=ox+u*scale+'px';walker.style.top=oy+v*scale+'px';
    neighbors.update({screen,scale,hero:screen(x+44,y+20)});
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY,angle,panX,panY,e.shiftKey];
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const [x,y,a,px,py,pan]=drag;
    if(pan){panX=px+e.clientX-x;panY=py+e.clientY-y}
    else angle=a+(e.clientX-x)*.008;
    render();
  };
  canvas.onlostpointercapture=()=>drag=null;
  world.querySelector('.camera').onclick=e=>{
    const cmd=e.target.dataset.cam;
    if(!cmd)return;
    if(cmd==='home'){angle=-.26;zoom=1;panX=panY=0}
    if(cmd==='turn')angle+=Math.PI/6;
    if(cmd==='in'||cmd==='out')zoom=Math.max(.52,Math.min(2.1,zoom*(cmd==='in'?1.2:1/1.2)));
    render();
  };
  const observer=new ResizeObserver(render);observer.observe(world);
  let frame;
  function place(i,duration=0){
    cancelAnimationFrame(frame);
    const from=focus,start=performance.now();
    panX=panY=0;
    function tick(now){
      const fraction=duration?Math.min(1,(now-start)/duration):1;
      focus=from.map((v,k)=>v+(sites[i][k]-v)*fraction);
      render();
      if(fraction<1)frame=requestAnimationFrame(tick);
    }
    tick(start);
  }
  return {place,destroy(){neighbors.destroy();cancelAnimationFrame(frame);observer.disconnect()}};
};

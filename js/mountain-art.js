'use strict';
const MountainArt = (() => {
  const width = [100,91,98,99,126,95,116,117,88,101,129,139,107,97,93,126,101,110,114,98,148,175,209,117];
  function sprite(c,key,i,cols,w,h,x,y,size,scale=1){
    const height = Math.round(size*h/w*scale);
    c.drawImage(art[key],(i%cols)*w,Math.floor(i/cols)*h,w,h,
      Math.round(x-size/2),Math.round(y-height),Math.round(size),height);
  }
  const tool=(c,i,x,y,w)=>sprite(c,'ridgeTools',i,4,130,114,x,y,w);
  const site=(c,i,x,y,w)=>sprite(c,'ridgeSites',i,5,204,180,x,y,w);
  function foe(c,i,x,y,t,scale=1,moving=0,wind=0,flip=false){
    c.save();
    const flying=[1,3,13,18,19].includes(i), w=width[i]*scale;
    c.translate(Math.round(x),Math.round(y));
    c.fillStyle='#20182969';
    c.beginPath();
    c.ellipse(0,-3*scale,w*.36,w*.073,0,0,Math.PI*2);
    c.fill();
    if(flip)c.scale(-1,1);
    const phase=t/(flying?171:306)+i;
    c.translate(0,Math.round(scale*(flying?-14+6*Math.sin(phase):-moving*12)));
    if(wind)c.rotate(wind*.12);
    sprite(c,'ridgeFoes',i,6,200,180,0,1,w,1+Math.sin(phase)*.02-wind*.08);
    c.restore();
  }
  // The walking anchor stays on the road. The footprint sits alongside it.
  const offsets=[-176,174,-178,154,161,-163,0,175,147,0,151,156,155,-152,151,154,-156,-151,-151,0,0,153,145,0,-148,0];
  function landmark(n){
    const i=n.kind==='site'?n.index:n.link===5 && n.upper?21:-1;
    return {x:n.x+(offsets[i]||0),y:n.y-(i===20?54:i===9?60:27)};
  }
  // Register the two bridges and staircase landings to the path coordinates.
  function terrain(c,map) {
    const img=art[{woods:'mountWoods',trail:'mountTrail',vents:'mountVents'}[map]];
    const [xs,ys]=map==='trail'?
      [[[0,0],[24,198],[47,410],[95,825],[133,1088],[182,1440],[219,1708],[253,2030],[310,2510],[335,2690],[360,2880]],
       [[0,0],[29,210],[58,480],[85,700],[107,904],[152,1220],[185,1502],[208,1708],[241,1970],[266,2160],[300,2400]]]:
      map==='vents'?[[[0,0],[29,245],[65,560],[117,940],[139,1150],[164,1320],[222,1790],[266,2140],[294,2350],[334,2630],[360,2880]],
      [[0,0],[42,335],[87,700],[110,860],[147,1190],[210,1700],[249,1990],[270,2150],[300,2400]]]:
      [[[0,0],[360,2880]],[[0,0],[300,2400]]];
    for (let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
      const [a,x]=xs[i-1],[b,y]=ys[j-1],[u,r]=xs[i],[v,s]=ys[j];
      c.drawImage(img,a*img.width/360,b*img.height/300,(u-a)*img.width/360,(v-b)*img.height/300,x,y,r-x,s-y);
    }
  }
  function build(q){
    const canvas=document.createElement('canvas');
    [canvas.width,canvas.height]=Mountain.zones[q.map];
    const c=canvas.getContext('2d'), area=Ridges[q.map];
    c.imageSmoothingEnabled=false;
    const room=Mountain.rooms[q.map];
    if(room){
      const i=room.index;
      c.drawImage(art['ridgeHide'+Math.floor(i/4)],768*(i%2)+4,512*(Math.floor(i/2)%2)+4,760,504,0,0,1056,704);
    }else if(!area){
      c.drawImage(art.ridgeRooms,0,q.map==='lodge'?0:627,1254,627,0,0,1120,560);
    }else{
      terrain(c,q.map);
      for (const [id,,x,y,i] of area.sites) {
        const w=({inn:323,shop:206,athletic:249,slide:246,oak:255,dump:219,fish:186,mill:221,pipe:170,lift:294,camp:245})[id]||208;
        const p=landmark({kind:'site',index:i,x,y});
        c.fillStyle='#3821264d';c.beginPath();
        c.ellipse(p.x,p.y-4,w*.47,21,0,0,Math.PI*2);c.fill();
        site(c,i,p.x,p.y,w);
      }
      if(q.map==='woods') site(c,26,1690,2010,124);
      if(q.map==='trail')for(const x of [1240,1642])for(const y of [860,1452])FieldArt.prop(c,4,x,y,42,69);
    }
    if(Mountain.night()){
      c.fillStyle='#161b58a1';c.fillRect(0,0,canvas.width,canvas.height);
      for(const [,,x,y] of area?.sites||[]){
        const glow=c.createRadialGradient(x,y-55,5,x,y-55,152);
        glow.addColorStop(0,'#ffcf744c');glow.addColorStop(1,'#ffad4400');
        c.fillStyle=glow;c.fillRect(x-152,y-207,304,304);
      }
    }
    return canvas;
  }
  function object(c,q,n,t,person){
    if(Math.abs(n.x-q.x)>1050||Math.abs(n.y-q.y)>700)return;
    const x=(n.x+(offsets[n.index]||0))/2,y=n.y/2;
    if(n.kind==='robot')foe(c,n.species,x,y,t,.5,0,0,n.x<q.x);
    if(n.kind==='chest')FieldArt.prop(c,1,x,y,35,30);
    if(n.kind==='visitor')person(n.who,x,y,q.x>n.x?1:3,1.52);
    if(n.kind==='link' && n.link!==5)tool(c,11,x,y,42);
    if(n.kind==='ledger')FieldArt.prop(c,1,x,y,36,30);
    if((n.kind==='hidden'||n.kind==='find')&&!n.found){
      const r=(n.kind==='find'?8:4)+2*Math.sin(t/205);
      c.fillStyle='#fff7bf';
      c.fillRect(x-1,y-r-8,2,2*r); c.fillRect(x-r,y-9,2*r,2);
    }
    if(n.id==='geyser'||n.id==='steam'||n.id==='eggs'){
      for(let j=0;j<5;j++){
        const a=(t/1870+j/5)%1;
        c.fillStyle='rgba(255,255,245,'+(.45*(1-a))+')';c.beginPath();
        c.ellipse(x+8*Math.sin(a*8),y-72-a*39,5+13*a,8+11*a,0,0,Math.PI*2);c.fill();
      }
    }
  }
  function label(q,n,t,plaque,marker){
    const x=(n.x+(offsets[n.index]||0))/2,y=n.y/2,d=dist(q,n);
    if(d>700)return;
    if(n.kind==='robot' && (d<232||n.optional))plaque(x,y-width[n.species]*.46-10,n.label.slice(0,-3),'#ffa580');
    if(n.kind==='find'&&!n.found)plaque(x,y-31,n.label,'#ffde86');
    if(n.kind==='visitor')plaque(x,y-55,n.label,'#a3ffe1');
    if(n.main||n.kind==='exit'||n.kind==='stairs'){
      plaque(x,y-29,n.label,n.main?'#ffe173':'#fff');
      if(n.main && d>n.r)marker(x,y-16,t);
    }
    if(n.kind==='site' && d<360)plaque(x,y-77,n.label,'#ffedb7');
    if(n.kind==='link' && d<300){
      const title=Mountain.shortcuts[n.link][0];
      plaque(n.upper&&n.link===5?x+52:x,y-(n.link===5?73:52),title+(n.unlocked?'':'・未開通'),'#99eafa');
    }
  }
  function map(canvas,bg,q,objects,move){
    const c=canvas.getContext('2d'),scale=350/2400,area=Ridges[q.map],m=Mountain.state();
    c.fillStyle='#142439';c.fillRect(0,0,764,350);
    c.drawImage(bg,0,0,420,350);
    c.fillStyle='#15172962';c.fillRect(0,0,420,350);
    c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#f3d490bd';
    for(const lane of area.lanes){
      c.beginPath();for(const [x,y] of lane)c.lineTo(x*scale,y*scale);c.stroke();
    }
    function mark(n,icon,color,size=14){
      const x=n.x*scale,y=n.y*scale;
      c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=3;c.strokeStyle='#17223b';c.strokeText(icon,x,y);c.fillStyle=color;c.fillText(icon,x,y);
    }
    for(const n of objects){
      if(n.kind==='link')mark(n,'↔',n.unlocked?'#59ffd3':'#ddd');
      if(n.kind==='chest')mark(n,'●','#ffae4a',11);
      if(n.kind==='visitor')mark(n,'人','#c2ffde',12);
      if(n.kind==='robot')mark(n,n.optional?'★':'▲',n.optional?'#ffe156':'#ff706e',n.optional?17:11);
      if(n.kind==='stairs'||n.kind==='exit')mark(n,n.main?'◆':'■',n.main?'#fff283':'#fff');
    }
    const stops=area.sites.map(([id])=>objects.find(n=>n.id===id||(id==='lift'&&n.link===5)));
    stops.forEach((n,i)=>mark(n,String(i+1),'#fff',16));
    mark(q,'●','#6efffd',17);
    function line(text,x,y,col='#fff4cf',size=15){
      c.fillStyle=col;c.font='bold '+size+'px sans-serif';c.textAlign='left';c.fillText(text,x,y);
    }
    const exits=[objects.find(n=>n.id==='north'),objects.find(n=>n.id==='south')];
    const rows=[...exits,...stops];
    rows.forEach((n,i)=>{
      c.fillStyle=i%2?'#21354b':'#263e55';c.fillRect(430,5+24*i,325,22);
      line((i<2?['↑ ','↓ '][i]:(i-1)+'　')+n.label,442,16+i*24,i<2?'#ffe581':'#fbfbfc');
    });
    line('宝箱 '+m.loot.length+'/27　隠し場所 '+m.secrets.length+'/12　近道 '+m.links.length+'/6',434,285);
    line('★ 任意ボス '+m.bosses.length+'/2　↔ 近道　人 訪問者',434,310,'#96f4e8');
    line('地図か行き先を押して移動',434,334,'#ffda84');
    canvas.style.cursor='pointer';
    canvas.onclick=e=>{
      const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)*764/box.width,y=(e.clientY-box.top)*350/box.height;
      if(x>420){
        const n=rows[Math.floor((y-5)/24)];
        if(n)move(n,n);
        return;
      }
      const p={x:x/scale,y:y/scale},n=objects.filter(o=>o.kind!=='hidden').sort((a,b)=>dist(p,a)-dist(p,b))[0];
      if(n && dist(n,p)<64)move(n,n);
      else move(p,null);
    };
  }
  return {landmark,build,object,label,map,foe,tool,width};
})();

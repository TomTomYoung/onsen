'use strict';
const MountainArt = (() => {
  const width = [100,91,98,99,126,95,116,117,88,101,129,139,107,97,93,126,101,110,114,98,148,175,209,117];
  function sprite(c,key,i,cols,w,h,x,y,size,scale=1){
    const height = Math.round(size*h/w*scale);
    c.drawImage(art[key],(i%cols)*w,Math.floor(i/cols)*h,w,h,
      Math.round(x-size/2),Math.round(y-height),Math.round(size),height);
  }
  const tool=(c,i,x,y,w)=>sprite(c,'ridgeTools',i,4,130,114,x,y,w);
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
  // All sizes here are in world pixels, independent of the size of a map.
  // The combat renderer continues to use its own portrait scale.
  const fieldWidth=[56,42,48,45,86,89,101,68,39,47,83,119,94,58,51,73,50,65,70,55,121,132,163,103];
  const sites=[
    [-175,-59,312],[190,-28,298],[-190,-44,296],[192,-18,292],[199,-18,340],[-180,-54,245],
    [-116,-25,236],[210,-80,306],[185,-24,298],[0,17,227],[107,-39,214],[183,-47,274],
    [183,-23,273],[-175,-31,268],[181,-23,247],[174,-59,272],[-175,-45,253],[-154,-44,229],
    [-171,-22,228],[0,-64,232],[0,4,338],[-108,-12,237],[175,-65,212],[0,-55,251],
    [-157,-46,220],[0,-5,251], [13,5,237]
  ];
  const station=i=>i===21||i===26;
  function landmark(n){
    const i=n.kind==='site'?n.index:n.upper?21:26;
    const [dx,dy,w]=sites[i];
    return {i,x:n.x+dx,y:n.y+dy,w,h:Math.round(w*(station(i)?530/520:320/360))};
  }
  function transit(c,i,x,y,w,h){
    c.drawImage(art.ridgeTransit,i%2*520,Math.floor(i/2)*530,520,530,Math.round(x-w/2),y-h,w,h);
  }
  function place(c,p){
    const {i,x,y,w,h}=p;
    c.fillStyle='#231a275c';
    c.beginPath();c.ellipse(x,y-(station(i)?22:10),w*.41,station(i)?21:12,0,0,Math.PI*2);c.fill();
    if(station(i)){
      c.save();
      c.translate(x,y);
      if(i===21)c.scale(-1,1);
      const wire=new Path2D();
      for(const d of [0,6]){
        wire.moveTo(86,-h+24+d);
        wire.lineTo(1350,-h-375+d);
      }
      c.lineWidth=3;c.strokeStyle='#2c2222';c.stroke(wire);
      transit(c,0,0,0,w,h);
      c.restore();
    }
    else sprite(c,'ridgeLand'+Math.floor(i/9),i%9,3,360,320,x,y,w);
  }
  // Each swatch wraps at its own resolution, independent of map dimensions.
  function ground(c,i){
    const tile=document.createElement('canvas'),size=art.ridgeSoil.width/2;
    tile.width=tile.height=size;
    tile.getContext('2d').drawImage(art.ridgeSoil,-size*(i%2),-size*Math.floor(i/2));
    return c.createPattern(tile,'repeat');
  }
  function terrain(c,map){
    const {width:W,height:H}=c.canvas, area=Ridges[map];
    const valley=map==='trail', hot=map==='vents';
    let seed=hot?301:valley?197:25;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const choose=arr=>arr[Math.floor(rand()*arr.length)];
    const dirt=ground(c,0), grass=ground(c,hot?3:1);
    c.fillStyle=grass;c.fillRect(0,0,W,H);
    c.fillStyle=hot?'#391f29a0':valley?'#19343589':'#10372885';
    c.fillRect(0,0,W,H);
    const path=new Path2D();
    for(const line of area.lanes){
      path.moveTo(...line[0]);
      for(const [x,y] of line.slice(1))path.lineTo(x,y);
    }
    const [sx,sy]=area.south,[nx,ny]=area.north;
    path.moveTo(sx,sy);path.lineTo(sx,H);
    path.moveTo(nx,ny);path.lineTo(nx,0);
    function stroke(p,w,fill){
      c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=fill;c.stroke(p);
    }
    stroke(path,195,hot?'#875c43':'#769033');
    stroke(path,182,hot?'#d88a52':'#c8af52');
    stroke(path,170,dirt);
    stroke(path,170,hot?'#71434275':'#f9d89571');
    // Feather the verge without changing the path footprint or blocking movement.
    const stamps=[];
    function plant(i,x,y,w){stamps.push([i,Math.round(x),Math.round(y),Math.round(w)]);}
    for(let y=0;y<H;y+=12)for(let x=0;x<W;x+=12){
      const a=x+rand()*12,b=y+rand()*12;
      if(valley&&Math.abs(a-1440)<145) continue;
      if((b>sy&&Math.abs(a-sx)<83)||(b<ny&&Math.abs(a-nx)<83))continue;
      if(Mountain.pass(map,a,b))continue;
      if(Mountain.pass(map,a+15,b)||Mountain.pass(map,a-15,b)||
        Mountain.pass(map,a,b-15)||Mountain.pass(map,a,b+15)){
        if(hot && rand()<.4)continue;
        const w=10+rand()*(hot?52:27);
        plant(hot?choose([3,7,7,7]):choose([5,3,5,5,5,4]),a,b+w*.38,w);
      }
    }
    if(valley){
      const river=new Path2D();
      river.moveTo(1440,-100);
      for(let y=0;y<=H+80;y+=40)river.lineTo(1440+14*Math.sin(y/85)+rand()*13-6,y);
      stroke(river,341,'#474743');stroke(river,322,'#928466');
      stroke(river,305,'#96eee0');stroke(river,296,ground(c,2));
      for(let y=-12;y<H+100;y+=19)for(const side of [-1,1]){
        plant(choose([3,3,7]),1440+side*(151+rand()*12)+14*Math.sin(y/85),y,34+rand()*51);
      }
    }
    // Crown, trunk and base all stay outside the walkable strip.
    const open=(x,y)=>{
      if((y>sy&&Math.abs(x-sx)<90)||(y<ny&&Math.abs(x-nx)<90))return true;
      return (valley&&Math.abs(x-1440)<152)||Mountain.pass(map,x,y);
    };
    const grove=hot?[7,7,7,7,3,7,1,6]:valley?[1,2,3,0,1,2,3,0]:[0,0,1,0,8,3,0,1,8];
    for(let j=-1;j<H/81+3;j++)for(let i=-1;i<W/81+2;i++){
      const x=i*81+rand()*69,y=j*81+rand()*64;
      if(open(x,y))continue;
      let w=111+rand()*94,k=choose(grove);
      if(rand()<.28){w=58+rand()*66;k=hot?7:choose([5,4,3,6]);}
      for(;w>=35;w*=.72){
        const r=w*.43;
        if([y-5,y-w*.48,y-w*.86].every(b=>!open(x-r,b)&&!open(x,b)&&!open(x+r,b)))break;
      }
      if(w<35)continue;
      if(w<80)k=hot?7:choose([3,4,5]);
      plant(k,x,y,w);
    }
    c.imageSmoothingEnabled=true;
    stamps.sort((a,b)=>a[2]-b[2]);
    for(const [k,x,y,w] of stamps){
      if(w>45){
        c.fillStyle='#13212165';c.beginPath();c.ellipse(x+3,y-4,w*.4,w*.094,0,0,Math.PI*2);c.fill();
      }
      sprite(c,'ridgeFlora',k,3,264,264,x,y,w);
    }
    if(valley){
      // Both bridge decks are centred on their actual collision lines.
      for(const [i,y] of [[2,904],[3,1502]])transit(c,i,1440,y+87,408,307);
    }
    for(const [side,rect] of Object.entries(Mountain.stairs[map])){
      transit(c,1,area[side][0],rect.bottom,rect.width,rect.height);
    }
    if(map==='woods') {
      const [,x,y]=Mountain.shortcuts[5][1];
      place(c,landmark({link:5,x,y}));
    }
    for(const [,,x,y,index] of area.sites)place(c,landmark({kind:'site',index,x,y}));
    c.imageSmoothingEnabled=false;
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
    }
    if(Mountain.night()){
      c.fillStyle='#161b58a1';c.fillRect(0,0,canvas.width,canvas.height);
      for(const [,,a,b,index] of area?.sites||[]){
        const {x,y}=landmark({kind:'site',index,x:a,y:b});
        const glow=c.createRadialGradient(x,y-55,5,x,y-55,152);
        glow.addColorStop(0,'#ffcf744c');glow.addColorStop(1,'#ffad4400');
        c.fillStyle=glow;c.fillRect(x-152,y-207,304,304);
      }
    }
    return canvas;
  }
  function object(c,q,n,t,person){
    if(Math.abs(n.x-q.x)>1050||Math.abs(n.y-q.y)>700)return;
    const x=(n.x+(sites[n.index]?.[0]||0))/2,y=(n.y+(sites[n.index]?.[1]||0))/2;
    if(n.kind==='robot'){
      const id=n.id??'ridge'+n.index;
      if(!IdleSprites.draw(c,art,104+n.species,ScenarioMotion.idleAt(id,t),x,y,fieldWidth[n.species]/2,n.x>=q.x,
        false,q.y-n.y < -Math.abs(q.x-n.x)))
        foe(c,n.species,x,y,ScenarioMotion.costumeTime(id,t),fieldWidth[n.species]/(2*width[n.species]),0,0,n.x<q.x);
    }
    if(n.kind==='chest')FieldArt.prop(c,1,x,y,23,19);
    if(n.kind==='visitor')person(n.who,x,y,q.y-n.y < -Math.abs(q.x-n.x)?2:q.x>n.x?1:3,1.52,0,n.id);
    if(n.kind==='link' && n.link!==5)tool(c,11,x,y,25);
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
    const x=(n.x+(sites[n.index]?.[0]||0))/2,y=n.y/2,d=dist(q,n);
    if(d>700)return;
    if(n.kind==='robot' && (d<150||(n.optional&&d<240)))plaque(x,y-fieldWidth[n.species]*.46-10,n.label.slice(0,-3),'#ffa580');
    if(n.kind==='find'&&!n.found)plaque(x,y-31,n.label,'#ffde86');
    if(n.kind==='visitor' && d<160)plaque(x,y-55,n.label,'#a3ffe1');
    if((n.main||n.kind==='exit'||n.kind==='stairs') && (d<98 || (n.main&&d<205) || onStairs(q,n))){
      plaque(x,y+(n.id==='south'?24:-29),n.label,n.main?'#ffe173':'#fff');
      if(n.main && !inReach(q,n))marker(x,y-16,t);
    }
    if(n.kind==='site' && d<145)plaque(x,y-55,n.label,'#ffedb7');
    if(n.kind==='link' && d<125){
      const title=n.link===5?(n.upper?'山頂駅':'山麓駅'):Mountain.shortcuts[n.link][0];
      plaque(n.link===5?landmark(n).x/2:x,y-62,title,'#99eafa');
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
      const p={x:x/scale,y:y/scale};
      const stairs=exits.find(o=>onStairs(p,o));
      if(stairs)return move(stairs,stairs);
      const n=objects.filter(o=>o.kind!=='hidden').sort((a,b)=>dist(p,a)-dist(p,b))[0];
      if(n && dist(n,p)<64)move(n,n);
      else move(p,null);
    };
  }
  return {landmark,build,object,label,map,foe,tool,width,fieldWidth};
})();

'use strict';
// Sheet coordinates are independent of the map, save data and collision radii.
// Every foe is aligned to the centre of the baseline of its 132 x 108 cell.
const BattleArt = (() => {
  const frames = [
    'normal','control','king','arm','bucket',
    'shiro','invader','punk','tanuki','alien',
    'drone','broken','little','pal','fist',
    'reach','grip','puddle','swollen','wreck',
  ];
  const base = Object.fromEntries(frames.map((name,i)=>[name,[(i%5)*132, Math.floor(i/5)*108]]));
  // Transparent margins are excluded so that rotations pivot around the artwork.
  const sizes = [[98,96],[98,96],[79,96],[116,88],[96,92],
    [67,96],[93,96],[85,96],[96,79],[116,99],[116,71],
    [88,96],[86,96],[96,95],[54,96],[96,94],[116,69],[116,56],[116,96],[116,74]];
  const tiles = Object.fromEntries(frames.map((name,i)=>{
    const [x,y]=base[name], [w,h]=sizes[i];
    return [name,[x+66-Math.floor(w/2),y+104-h,w,h]];
  }));
  // A healed hand, cropped from the ally's bare wrist.
  tiles.savedHand=[414,269,31,36];
  function draw(c,name,x,y,width,flip=false,angle=0) {
    const [sx,sy,w,h]=tiles[name], a=Math.round(width), b=Math.round(a*h/w);
    c.save();
    c.imageSmoothingEnabled=false;
    c.translate(Math.round(x),Math.round(y)-Math.floor(b/2));
    if (flip) c.scale(-1,1);
    if (angle) c.rotate(angle);
    c.translate(-Math.floor(a/2),-Math.ceil(b/2));
    if (name === 'savedHand') {
      // The leg and sash sit next to the fist in the source frame.
      c.scale(a/w,b/h);
      c.beginPath();
      c.moveTo(0,11); c.quadraticCurveTo(7,-6,17,3);
      c.lineTo(23,13); c.lineTo(30,20); c.lineTo(30,26);
      c.lineTo(19,36); c.lineTo(11,36); c.lineTo(5,31); c.closePath();
      c.fillStyle='#10162e'; c.fill(); c.clip();
      c.drawImage(art.battleFoes,sx,sy,w,h,0,0,w,h);
    } else c.drawImage(art.battleFoes,sx,sy,w,h,0,0,a,b);
    c.restore();
  }
  function shadow(c,x,y,r){
    c.save();
    c.fillStyle='#14203960';
    c.beginPath(); c.ellipse(x,y,r,Math.max(3,r*0.21),0,0,Math.PI*2); c.fill();
    c.restore();
  }
  // Palm centres within the 96 px empty-handed cells, in sheet order.
  const grips=[
    [74,45],[73,45],[76,45],[72,45],[77,45],[76,45],[73,45],[78,45],
    [73,45],[73,45],[74,45],[79,45],[75,45],[79,45],[76,45],[75,45],
    [77,45],[71,45],[71,45],[73,45],[72,45],[76,45],[74,45],[77,45],
    [76,45],[77,45],[72,45],[73,45],[73,45],[73,44],[78,45],[73,45],
  ];
  const lean=.145;
  function contact(u,weapon) {
    const [x,y]=WeaponArt.tip(weapon);
    if (u.role==='giant') return [33+x,22-y];
    const [gx,gy]=grips[u.role==='hero'?31:u.id+1];
    const px=gx*84/96-42+x, py=gy*84/96-81+y;
    return [px*Math.cos(lean)-py*Math.sin(lean),-py*Math.cos(lean)-px*Math.sin(lean)];
  }
  function actor(c,id,x,y,left=false,run=0,guard=false,walking=0,edge=84,hand=null){
    const i = id===-1 && run>.56 ? 31 : id+1;
    const hop = Math.sin(Math.PI*run)*7 + Math.abs(Math.sin(walking))*3;
    shadow(c,x,y-1,edge*.3);
    c.save();
    c.translate(Math.round(x),Math.round(y-hop));
    if (left) c.scale(-1,1);
    if (run || guard) c.rotate(run*lean-(guard && !hand?.attacking ? .08 : 0));
    c.imageSmoothingEnabled=false;
    const x0=-Math.round(edge/2),y0=-Math.round(92*edge/96);
    // Never attach equipment to the story sprite. Even a hidden weapon
    // (guarding, releasing a projectile) still needs the clean base.
    c.drawImage(hand ? art.battleReady : art.battleCast,(i%8)*96,Math.floor(i/8)*96,96,96,
      x0,y0,edge,edge);
    if (hand?.weapon && (!guard || hand.attacking)) {
      const [gx,gy]=grips[i];
      c.translate(x0+gx*edge/96,y0+gy*edge/96);
      WeaponArt.held(c,hand.weapon,run,hand.attacking);
    }
    c.restore();
  }
  // Eight independent shoulders. Four back arms fan out before the front pair on each side.
  function octopus(c,x,y,ms,wind=0,rest,left) {
    shadow(c,x,y,112);
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const phase=ms/410+j*1.26+side*.66;
        const angle=side*(-.79+j*.5+Math.sin(phase)*.11-wind*.48);
        c.save();
        c.translate(Math.round(x+side*(32-j*4)),Math.round(y-30+j*5));
        c.rotate(angle);
        c.scale(side,1);
        draw(c,'arm',43,14,88-j*6);
        if(wind>.2) draw(c,'bucket',79-j*5,-27,24,false,Math.sin(phase)*.15);
        c.restore();
      }
    }
    if(!rest||!IdleSprites.draw(c,art,130,rest,x,y-14,110,left,true,false,false))
      draw(c,'king',x,y-14+Math.round(2*Math.sin(ms/340)),90,true);
  }
  function foe(c,key,x,y,ms,attack=0,wind=0,rest=null,left=true,step=null,rear=false){
    if(rear&&key==='boss'&&rest&&IdleSprites.draw(c,art,130,rest,x,y-14,110,left,true,true))return;
    if(step!=null&&key==='boss'&&GaitSprites.draw(c,art,130,step,x,y-14,110,left,true,rear))return;
    if(key==='boss') return octopus(c,x,y,ms,wind,rest,left);
    const w={alien:105,punk:86,tanuki:95,drone:94,invader:96}[key];
    const floating=key==='drone'||key==='alien';
    const dy=floating?14+Math.sin(ms/247)*4:Math.sin(ms/367)*1.5;
    shadow(c,x,y-1,w*.36);
    if(step!=null&&GaitSprites.draw(c,art,IdleSprites.enemyRows[key],step,x,floating?y-dy:y,
      key==='punk'?96:w,left,true,rear,false))return;
    if(rest&&IdleSprites.draw(c,art,IdleSprites.enemyRows[key],rest,x,floating?y-dy:y,
      key==='punk'?96:w,left,true,rear,false))return;
    if (key === 'tanuki') {
      // Keep the paws planted and pivot the tip of the striped tail.
      c.save();
      c.translate(Math.round(x-47),Math.round(y-dy)-79);
      c.beginPath(); c.rect(0,0,69,80); c.clip();
      draw(c,key,47,79,95);
      c.restore();
      c.save();
      c.translate(Math.round(x+21),Math.round(y-dy-20));
      c.rotate(.09*Math.sin(ms/160) + .24*wind - .65*attack);
      c.beginPath();c.rect(-1,-60,32,79);c.clip();
      draw(c,key,-21,20,95);
      c.restore();
    } else {
      const tilt = key==='punk' ? -.2*wind-.32*attack : -.12*attack;
      draw(c,key,x,y-dy,w,false,tilt);
    }
  }
  // Effects are driven by elapsed battle time and never affect hit detection.
  function heal(c,x,y,t){
    c.save(); c.globalAlpha*=Math.sin(Math.PI*t);
    for(let i=0;i<8;i++){
      const dx=Math.round(x+Math.sin(i*2.4+t)*35),dy=Math.round(y-(t*105+i*33)%96);
      c.fillStyle=i%2?'#82fff3':'#fdff9b';
      c.fillRect(dx-5,dy-1,12,3);c.fillRect(dx,dy-6,3,13);
      c.fillStyle='#fff';c.fillRect(dx,dy,3,3);
    }
    c.restore();
  }
  function impact(c,x,y,t,heavy,enemy){
    c.save();
    c.translate(Math.round(x),Math.round(y));
    c.globalAlpha*=1-t;
    const color=enemy?'#ff4156':heavy?'#27ceff':'#ff9d27';
    const r=(heavy?73:49)*(1-(1-t)**3);
    const spin=enemy?-.33:.28;
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);
      const tip=r*(i%2 ? .62 : 1);
      c.fillStyle=color;c.beginPath();c.moveTo(r*.13,-5);c.lineTo(tip+8,0);
      c.lineTo(r*.3,6);c.closePath();c.fill();
      c.fillStyle='#fffacc';c.fillRect(Math.floor(r*.22),-2,Math.ceil(tip*.72),4);
      if(heavy)c.fillRect(Math.round(tip*1.12),-5,5,5);
    }
    c.rotate(spin);
    if(heavy){
      c.lineWidth=5;c.strokeStyle='#fffbd4';c.beginPath();c.arc(0,0,r*.76,0,Math.PI*2);c.stroke();
      c.fillStyle=color;c.fillRect(-r,-4,2*r,8);
    }
    c.fillStyle='#fff';c.fillRect(-r*.64,-2,r*1.28,4);
    c.beginPath();c.arc(0,0,19*(1-t),0,Math.PI*2);c.fill();
    c.restore();
  }
  function special(c,act,src,progress,key){
    const tx=act.targetX,ty=act.targetY-35, sx=src.x,sy=src.y-67;
    if(key==='boss'){
      for(let i=0;i<8;i++){
        const side=i%2?1:-1, row=Math.floor(i/2);
        const from=sx+side*(58+row*15);
        const a=Math.min(1,Math.max(0,(progress-i*.045)/(.985-i*.045)));
        const arc=Math.sin(a*Math.PI);
        const x=from+(tx-from)*a+side*arc*(32+9*row);
        const y=sy+(ty-sy)*a+(-43+row*28)*(1-a)-(88-12*row)*arc;
        if(a>0 && a<1)draw(c,'bucket',x,y,26,false,a*9+i);
      }
    }else{
      const originY=key==='alien'?src.y-25:src.y-64;
      c.save();c.globalAlpha=.85;c.lineCap='round';
      for(const [width,color] of [[17,'#7d41f4'],[10,'#48e8fc'],[4,'#ffffdb']]){
        c.lineWidth=width; c.strokeStyle=color;c.beginPath();c.moveTo(sx,originY);
        c.lineTo(sx+(tx-sx)*progress,originY+(ty-originY)*progress);c.stroke();
      }
      c.restore();
    }
  }
  return {draw,actor,foe,shadow,heal,impact,special,contact};
})();

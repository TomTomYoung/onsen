'use strict';
// Each 24 px sprite shares one grip point in the menu and the battle renderer.
const WeaponArt = (() => {
  const cache = new Map();
  function sprite(id) {
    if (cache.has(id)) return cache.get(id);
    const tile=document.createElement('canvas');
    tile.width=tile.height=24;
    const p=tile.getContext('2d');
    const outline='#100f29', ivory='#fff7cf', metal='#8197bc', light='#cbebfb',
      wood='#af613c', honey='#ecad54', red='#ce4144';
    function rect(x,y,w,h,col) {p.fillStyle=col;p.fillRect(x,y,w,h);}
    function stroke(x,y,x2,y2,n,col){
      const steps=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);
      for (let i=0;i<=steps;i++)
        rect(Math.round(x+(x2-x)*i/steps),Math.round(y+(y2-y)*i/steps),n,n,col);
    }
    function pole(a,b,dark,bright,w=2) {
      stroke(a,22-a,b,22-b,w,dark);
      stroke(a,22-a,b,22-b,1,bright);
    }
    if (id==='bare'){
      rect(5,9,14,8,'#b96251');rect(7,13,10,7,'#f5a768');
      for (let i=0;i<4;i++){
        const y=[7,5,4,6][i];rect(5+3*i,y,3,7,'#b96251');
        rect(5+3*i,y,2,6,'#ffb777');rect(5+3*i,y,2,2,'#ffedb0');
      }
      rect(4,12,9,4,'#fcc078');rect(5,12,7,1,ivory);
      rect(8,18,9,3,red);rect(8,18,9,1,'#ff9990');
    } else if (id==='sling') {
      stroke(6,5,17,3,1,ivory);stroke(17,3,21,8,1,ivory);
      pole(4,12,wood,honey,3);
      stroke(12,10,6,5,3,wood);stroke(12,10,6,5,1,honey);
      stroke(12,10,20,8,3,wood);stroke(12,10,20,8,1,honey);
      rect(5,4,4,3,red);rect(19,7,3,4,red);rect(15,2,4,3,metal);rect(15,2,2,1,ivory);
    } else if (id==='fire') {
      rect(5,12,10,9,'#106061');rect(6,10,8,10,'#46ba8b');
      rect(8,6,4,6,'#228173');rect(7,7,6,2,ivory);
      rect(5,14,10,5,'#ffe4a2');rect(8,14,4,5,red);rect(6,11,1,6,'#cdffe7');
      stroke(10,6,15,8,2,'#ffa63f');rect(14,5,7,5,red);
      rect(16,3,4,7,'#ff8539');rect(19,1,2,5,'#ff9939');
      rect(15,7,4,3,'#ffcf43');rect(17,5,1,4,ivory);
    } else if (id==='knife') {
      pole(9,19,metal,ivory,3);rect(19,3,3,1,ivory);
      for (let j of [12,15,18]) rect(j,23-j,2,1,'#53628a');
      pole(2,11,'#d47927','#ffdc57',4);pole(4,10,'#35374a','#525573');
      rect(8,13,3,3,'#f06344');rect(8,13,2,1,ivory);
    } else if (id==='katana') {
      pole(2,8,'#351843','#b33151',3);
      for(const i of [3,5,7])rect(i,23-i,1,1,ivory);
      stroke(6,11,12,17,2,'#74331f');stroke(6,11,12,17,1,honey);
      stroke(9,12,18,4,3,'#4f7da4');stroke(9,12,18,4,1,'#c2eeff');
      stroke(11,14,20,5,1,'#f2ffff');stroke(19,5,21,1,1,light);
      rect(9,13,2,2,honey);
    } else if (id==='shinai') {
      pole(2,19,'#92613b','#fcd678',3);pole(2,7,'#628392','#cdecdb',3);
      for(const i of [13,18])stroke(i,21-i,i+2,23-i,2,'#e7eee1');
      stroke(6,12,11,17,2,'#583029');stroke(6,12,11,17,1,'#cc7e39');
    } else if(id==='nailBat'){
      pole(2,18,'#843f35','#ef9158',3);pole(11,18,'#713645','#ce6f45',4);
      pole(3,6,'#4f3259','#977897',3);
      for(const i of [12,16,19]){
        stroke(i-3,19-i,i+4,26-i,1,metal);
        rect(i-3,19-i,2,2,light);rect(i+3,25-i,2,2,light);
      }
    } else if (id==='hammer') {
      pole(3,15,wood,honey,3);pole(3,7,'#982e3d','#f25349');
      stroke(11,2,19,10,4,'#4e5373');stroke(11,2,19,10,2,light);
      stroke(9,4,17,12,3,metal);stroke(9,4,17,12,1,'#d5ebff');
      stroke(10,2,8,4,4,metal);stroke(10,2,8,4,2,ivory);
      stroke(19,10,16,13,4,'#8da7cb');stroke(19,10,16,13,1,light);
    } else if (id==='wrench'){
      pole(2,14,metal,light,3);pole(3,9,'#1f6082','#50bad3');
      rect(12,5,8,7,metal);rect(13,3,4,6,light);rect(18,8,4,3,light);
      rect(15,2,2,5,metal);p.clearRect(17,3,5,5);p.clearRect(16,6,2,2);
      rect(13,5,1,4,ivory);rect(17,10,4,1,ivory);
    } else if (id==='broom'||id==='paddle') {
      pole(2,16,wood,honey);
      if(id==='broom') {
        for (let i=0;i<7;i++)stroke(12,10,13+i,2+i,3,i%2?'#ad6344':'#eabe61');
        stroke(10,9,13,12,2,red);stroke(11,8,14,11,1,ivory);
      } else {
        stroke(11,6,15,2,6,'#ae5c34');stroke(11,6,15,2,4,'#f2bd6b');
        stroke(13,9,17,5,3,honey);stroke(11,6,15,2,1,ivory);
        rect(16,6,2,2,'#9e553b');pole(2,5,'#16746c','#56e6d1');
      }
    } else {
      const steel=id==='bat'||id==='pipe';
      pole(2,19,steel?'#63799e':wood,steel?light:honey,id==='pipe'?3:2);
      if (id==='stick') {
        stroke(13,9,12,6,2,wood);rect(12,6,1,1,honey);
        rect(16,6,1,2,'#864431');rect(19,3,2,1,ivory);
      } else {
        pole(2,6,'#79273b',red);
        for (let i of [3,5,7])rect(i,22-i,2,1,'#ffe592');
        if(id==='sword'){
          pole(9,18,'#cf8140','#ffda88',3);
          stroke(5,12,10,17,2,'#7c3b2b');stroke(5,12,10,17,1,honey);
        } else if(id==='pipe'){
          rect(18,2,4,4,light);rect(19,3,2,2,'#343553');pole(11,16,metal,ivory);
        } else {
          pole(12,18,metal,light,4);pole(14,18,light,'#ffffff');
          rect(2,19,3,3,metal);stroke(12,9,14,11,1,red);
        }
      }
    }
    const img=document.createElement('canvas');img.width=img.height=24;
    const g=img.getContext('2d');
    for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)g.drawImage(tile,x,y);
    g.globalCompositeOperation='source-in';g.fillStyle=outline;g.fillRect(0,0,24,24);
    g.globalCompositeOperation='source-over';g.drawImage(tile,0,0);
    cache.set(id,img);return img;
  }
  function icon(canvas,id) {
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    c.drawImage(sprite(id),0,0,canvas.width,canvas.height);
  }
  const size=id=>id==='knife'?1.35:id==='fire'?1.55:id==='sling'?1.65:2;
  // Contact point on the blade, striking face or tip, in sprite pixels.
  const tips={katana:[20,4],shinai:[19,5],nailBat:[20,5],knife:[21,3],hammer:[18,9],wrench:[18,6],broom:[17,5],
    paddle:[16,6],sword:[19,5],bat:[20,4],pipe:[20,4],stick:[20,4]};
  function alignment(id) {
    const [x,y]=tips[id]||[6,18],[tx,ty]=tips[WeaponMotion.of(id)?.base]||[6,18];
    const scale=Math.hypot(tx-6,ty-18)/(Math.hypot(x-6,y-18)||1);
    return {scale:scale||1,tilt:Math.atan2(ty-18,tx-6)-Math.atan2(y-18,x-6)};
  }
  function tip(id) {
    const [x,y]=tips[WeaponMotion.of(id)?.base]||[6,18], angle=WeaponMotion.angle(id,1,true);
    const dx=(x-6)*size(id),dy=(y-18)*size(id);
    return [dx*Math.cos(angle)-dy*Math.sin(angle),dx*Math.sin(angle)+dy*Math.cos(angle)];
  }
  // The caller has already applied the actor's movement, facing, lean and
  // hand position. Keep the knuckles in front of the handle throughout.
  function held(c,id,progress,attacking,radius=4) {
    if (id==='bare'||(id==='fire'&&attacking)) return;
    c.save();
    c.imageSmoothingEnabled=false;
    c.beginPath();
    c.rect(-90,-90,180,180);
    c.ellipse(0,0,radius,radius*1.06,0,0,Math.PI*2);
    c.clip('evenodd');
    const angle=WeaponMotion.angle(id,progress,attacking);
    const {scale,tilt}=alignment(id);
    c.rotate(id==='sling' ? 0 : id==='fire' ? .24 : angle+tilt);
    const unit=size(id)*scale;
    c.scale(unit,unit);
    c.drawImage(sprite(id),id==='fire'?-10:-6,id==='fire'?-9:-18);
    c.restore();
  }
  function missile(c,a,u) {
    const t=a.elapsed/a.contact, fire=a.weapon==='fire';
    const x=u.x+(a.targetX-u.x)*t, y=u.y-39+(a.targetY-u.y)*t;
    c.save();c.translate(x,y-(fire?Math.sin(t*Math.PI)*66:0));
    if (fire) {
      c.rotate(5*t);c.drawImage(sprite('fire'),-17,-17,34,34);
    } else {
      c.rotate(Math.atan2(a.targetY-u.y,a.targetX-u.x));
      c.fillStyle='#ffe8a8';c.fillRect(-27,-1,25,2);
      c.fillStyle='#1b1633';c.fillRect(-5,-5,11,11);
      c.fillStyle='#e0efff';c.fillRect(-3,-3,7,6);
    }
    c.restore();
  }
  function flame(c,e,age) {
    const t=age/650;if(t>=1)return;
    c.save();c.globalAlpha=1-t;
    for(let i=0;i<22;i++){
      const a=i*2.4, d=e.r*(.1+.9*((i*7)%23)/23)*Math.sqrt(t);
      const x=Math.round(e.x+Math.cos(a)*d),y=Math.round(e.y+Math.sin(a)*d*.42-14-48*t);
      const h=12+Math.round(22*Math.abs(Math.sin(a+6*t)));
      c.fillStyle='#f14820';c.fillRect(x-8,y-h,16,h);
      c.fillStyle='#ffae27';c.fillRect(x-5,y-h+6,10,h-6);
      c.fillStyle='#fff386';c.fillRect(x-2,y-10,4,10);
    }
    c.restore();
  }
  return {icon,held,missile,flame,tip};
})();

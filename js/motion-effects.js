'use strict';
// Effects are sampled from the same action clock as the 25 drawings. Repainting a
// frozen frame must neither advance a projectile nor re-apply any game effect.
const MotionEffects=(()=>{
  function react(f,a,u,t){
    const id=a.weapon,foe=EnemyGroup.at(f,t.slot);
    const away={brush:30,washer:30,springJet:30,umbrella:44,antiGlove:56,fan:28};
    if(away[id]){
      const len=Math.hypot(t.x-u.x,t.y-u.y)||1,step=Math.max(50-len,away[id]);
      foe.x=clamp(t.x+(t.x-u.x)/len*step,60,900);
      foe.y=clamp(t.y+(t.y-u.y)/len*step,80,455);
    }
    if(['cuffs','fork','hose','chair','jack','cart'].includes(id)){
      f.cast=Math.max(0,f.cast-900);
      if(f.aim?.enemy===t.slot)f.aim=null;
    }
    if(id==='gravityHammer'||id==='graviton'||id==='voidBasin'){
      for(const e of EnemyGroup.living(f))if(e.slot!==t.slot&&dist(t,e)<140){
        const obj=EnemyGroup.at(f,e.slot);
        obj.x+=(t.x-e.x)*.32;obj.y+=(t.y-e.y)*.32;
      }
    }
    if(id==='stool')u.shield=true;
  }
  function draw(c,a,f){
    const {weapon:w,elapsed:t,contact,launch,sign}=a,tx=a.impactX,ty=a.impactY;
    const line=(x,y,u,v,width,col)=>{
      c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    };
    const box=(x,y,b,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),b,h)};
    const ink='#1e152e',gold='#ffe29a',aqua='#7afafa',white='#f7ffff';
    c.save();c.imageSmoothingEnabled=false;
    if(w==='racket'&&t>=launch*.19&&t<launch){
      const q=(t-launch*.19)/(launch*.81);
      const x=a.originX-sign*25*(1-q),y=a.originY+6*(1-q)-Math.sin(q*Math.PI)*58;
      box(x-5,y-5,10,10,ink);box(x-4,y-4,8,8,'#fff7b6');box(x-3,y-3,4,3,white);
    }
    if(w==='robot'){
      // It is already hovering beside the pilot when she points. Pause at the
      // target, then return along the higher arc while the pilot lowers her arm.
      const returning=t>=contact,parkX=a.originX+sign*25,parkY=a.originY-26;
      const q=returning?1-clamp((t-contact-65)/310,0,1):clamp((t-launch)/(contact-launch),0,1);
      const x=parkX+(tx-parkX)*q,y=parkY+(ty-parkY)*q-Math.sin(Math.PI*q)*(returning?58:22);
      c.save();c.translate(x,y);c.scale(returning&&q>0?-sign:sign,1);
      if(q>0&&q<1){box(-23,-5,16,5,'#f56b27');box(-27,-4,15,3,gold)}
      box(-13,-14,27,27,ink);box(-10,-11,21,20,'#8297b5');box(-9,-9,19,6,ink);
      box(-4,-8,4,3,aqua);box(5,-8,4,3,aqua);box(7,2,12,6,'#d9564b');
      box(-3,-20,2,7,white);box(-4,-21,5,4,'#fb5656');c.restore();
    }else if(launch!=null&&t>=launch&&t<contact){
      const q=(t-launch)/(contact-launch),sx=a.originX,sy=a.originY;
      const x=sx+(tx-sx)*q,y=sy+(ty-sy)*q;
      const dx=tx-sx,dy=ty-sy,L=Math.hypot(dx,dy)||1;
      if(['washer','springJet','extinguisher','rayGun','pistol','fan','graviton','gohei'].includes(w)){
        const spray=w==='extinguisher',laser=w==='rayGun'||w==='pistol';
        const col=w==='rayGun'?'#f452ab':w==='springJet'?'#fbd884':w==='graviton'?'#bd80ff':'#5bbaf7';
        const head=laser ? .7 : 0;
        for(let i=spray?-3:0;i<=(spray?3:0);i++){
          const yy=y+i*10*q;
          line(sx+dx*head*q,sy+dy*head*q,x,yy,laser?4:8,col);
          line(sx+dx*head*q,sy+dy*head*q,x,yy,laser?2:4,white);
        }
        if(!laser)for(let i=0;i<14;i++){
          const k=(q*3+i*.237)%1;
          box(sx+dx*k*q,sy+dy*k*q+Math.sin(i*9+q*6)*(spray?21:6),3,3,white);
        }
      }else if(w==='arrow'){
        const ux=dx/L,uy=dy/L;
        line(x-ux*40,y-uy*40,x,y,4,ink);line(x-ux*40,y-uy*40,x,y,2,gold);
        for(const r of [-1,1])line(x-ux*9-r*uy*4,y-uy*9+r*ux*4,x,y,3,white);
      }else if(w==='sling'||w==='racket'){
        line(x-18*dx/L,y-18*dy/L,x,y,3,'#fffacd91');
        box(x-5,y-5,10,10,ink);box(x-4,y-4,8,8,w==='sling'?'#969cac':'#fff7b6');box(x-3,y-3,4,3,white);
      }else{
        const lift=['fire','crate','truck','vending'].includes(w)?58:w==='hat'?36:8;
        const size=['truck','vending','crate'].includes(w)?56:w==='card'||w==='splitBlade'?23:36;
        c.translate(x,y-Math.sin(q*Math.PI)*lift);
        c.scale(sign,1);c.rotate(w==='truck'?q*.45:q*5.7);
        const img=WeaponArt.sprite(w);
        c.drawImage(img,-size/2,-size/2,size,size);
        if(w==='splitBlade'&&q>.4){
          for(const d of [-1,1])c.drawImage(img,-9,d*(q-.4)*50-9,18,18);
        }
      }
    }
    const after=t-contact;
    if(w==='echoBat'&&after>690&&after<1020){
      const q=(after-690)/330;
      c.globalAlpha=Math.sin(q*Math.PI);
      for(let i=0;i<4;i++)line(tx-sign*74,ty-42+i*4,tx,ty+10-q*12,4-i*.7,i%2?white:aqua);
    }
    if(w==='plunger'&&t>=a.pull&&t<a.pull+125){
      const s=(t-a.pull)/125;
      for(let i=0;i<5;i++)box(tx-18*sign-s*34*sign,ty+(i-2)*s*17,4,4,white);
    }
    if((w==='shovel'||w==='jack'||w==='crowbar')&&after>=0&&after<245){
      for(let i=-1;i<=1;i++)line(tx+i*10,ty+39,tx+i*10,ty+30-after*.13,3,gold);
    }
    if(w==='telescope'&&a.extension&&after>=-110&&after<300){
      const q=clamp(after<0?1+after/110:1-(after-95)/205,0,1);
      const start=tx-sign*a.extension,end=start+sign*a.extension*q;
      line(start,ty,end,ty,6,ink);line(start,ty-1,end,ty-1,3,aqua);
      for(let i=0;i<4;i++)box(start+(end-start)*i/4,ty-3,3,6,gold);
    }
    if(w==='rocket'&&Math.abs(after)<175){
      const x=tx-sign*(a.extension||26)*Math.abs(after)/175;
      line(x-sign*20,ty,x,ty,6,'#ff7834');line(x-sign*24,ty,x,ty,3,gold);
      box(x-8,ty-7,15,15,ink);box(x-6,ty-5,11,11,'#ef4335');box(x-5,ty-5,8,3,gold);
    }
    if(WeaponCatalog.support.has(w)&&after>=0&&after<560){
      const u=f.units[a.slot];c.globalAlpha=1-after/560;
      for(let i=0;i<12;i++)box(u.x+Math.sin(i*8)*35,u.y-10-(after*.14+i*8)%85,4,6,i%2?gold:aqua);
    }
    c.restore();
  }
  return {draw,react};
})();

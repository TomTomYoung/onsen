'use strict';
// Full-body frames. Only the clip index and resolution of the approach are
// saved with an action. Drawing never moves an actor's logical position.
const AttackArt = (() => {
  const scale=84/96;
  const equipped=new Map();
  function register(actorId,weapon,pose){
    const family=WeaponMotion.of(weapon);
    const key=actorId+'/'+family.id;
    if(family.base!==weapon||equipped.has(key))throw Error('Invalid source drawing: '+key);
    equipped.set(key,pose);
  }
  register(-1,'sword',32);
  register(-1,'wrench',33);
  WeaponAttacks.forEach(clip=>register(clip.actorId,clip.weapon,AttackData.push(clip)-1));
  // Do not renumber the original 37 poses; older mid-action saves use them.
  for(const clip of MotionClips.list)register(clip.actorId,clip.weapon,AttackData.push(clip)-1);
  function lookup(u, weapon) {
    if(weapon!=='bare')return equipped.get((u.role==='hero'?-1:u.id)+'/'+WeaponMotion.of(weapon)?.id);
    if(u.role==='hero')return 31;
    if (u.role==='giant') return 30;
    if (u.role==='friend'||u.role==='guest') return u.id;
  }
  function details(u,weapon){
    const clip=AttackData[lookup(u,weapon)];
    if(!clip)return null;
    const family=WeaponMotion.of(weapon);
    const move=clip.study?Weapons.byId[weapon].name+"・"+family.name:weapon===family.base?clip.move:
      clip.move.replace(Weapons.byId[family.base].name,Weapons.byId[weapon].name);
    return {...clip,weapon,move};
  }
  function approach(a,u,f,reach,height) {
    const gap=f.id==='giant'?55:f.index===3&&a.victim===-1?47:f.id==='slime'?35:26;
    const distance=gap+reach;
    let sign=a.targetX<u.x?-1:1;
    // Even on a vertical approach, leave room on the chosen side of the foe.
    if (a.targetX-sign*distance<54 || a.targetX-sign*distance>906) sign=-sign;
    const x=a.targetX-sign*distance, y=a.targetY+clamp(u.y-a.targetY,-4,4);
    Object.assign(a,{sign,dx:x-u.x,dy:y-u.y,impactX:x+sign*reach,impactY:y-height});
  }
  function attach(a,u,f,weapon,ms=2000) {
    const pose=lookup(u,weapon), clip=AttackData[pose];
    if (!clip) {
      if (!WeaponRules.of(weapon)?.flight) {
        const [reach,height]=BattleArt.contact(u,weapon);
        approach(a,u,f,reach,height);
      }
      return;
    }
    const at=t=>Math.round(ms*t/120);
    const contact=at(clip.contact), release=at(clip.contact+clip.weight);
    const far=clip.launch!=null||WeaponCatalog.support.has(weapon);
    if(far){
      const sign=a.targetX<u.x?-1:1;
      Object.assign(a,{sign,dx:0,dy:0,impactX:a.targetX,impactY:a.targetY-38});
      if(clip.launch!=null){
        // Flight starts on the first drawing with the item out of the hand.
        Object.assign(a,{projectile:true,launch:at(clip.launch),
          originX:u.x+sign*clip.reach*scale,originY:u.y-clip.height*scale});
      }
    }else{
      // Additional travel belongs to the telescoping pole or the gauntlet shell.
      const max=weapon==='telescope'?405:weapon==='rocket'?110:0;
      const extra=Math.min(max,Math.max(0,Math.abs(a.targetX-u.x)-106));
      approach(a,u,f,clip.reach*scale+extra,clip.height*scale);
      if(extra)a.extension=extra;
    }
    if(a.weapon&&clip.pull)a.pull=at(clip.pull);
    if(a.weapon&&clip.hits)a.hits=clip.hits.map(at);
    if(a.weapon==='echoBat')a.hits=[contact,contact+980];
    Object.assign(a,{pose,contact,hold:release-contact,back:ms-release});
  }
  function sample(a) {
    const clip=AttackData[a?.pose];
    if (!clip) return null;
    // The threshold for each drawing is rounded exactly like the hit time.
    const duration=a.contact+a.hold+a.back;
    const tick=Math.min(119,Math.ceil((Math.floor(a.elapsed)+.5)*120/duration)-1);
    const frame=clip.starts.findLastIndex(n=>n<=tick);
    const [dx,dy]=clip.offset[tick], run=clip.offset[clip.contact][0];
    const progress=run?clamp(dx/run,0,1):0;
    return {tick,frame,progress,shift:(dx-progress*run)*scale*a.sign,lift:dy*scale};
  }
  function cell(c,id,frame,x,y,width,height,weapon) {
    const family=WeaponMotion.of(weapon),clip=AttackData[id];
    if(clip.study){
      const src=[frame%5*128,Math.floor(frame/5)*112,128,112,x,y,width,height];
      c.drawImage(art[clip.sheet],...src);
      if(clip.variants)c.drawImage(art[clip.variants[weapon||clip.weapon]],...src);
      return;
    }
    if(family&&weapon!==family.base){
      c.drawImage(WeaponRig.compose(id,weapon),frame%5*128,Math.floor(frame/5)*112,128,112,x,y,width,height);
      return;
    }
    const sheet=AttackData[id].sheet;
    const index=sheet?0:id;
    const sx=index%5*640+frame%5*128;
    const sy=Math.floor(index/5)*560+Math.floor(frame/5)*112;
    c.drawImage(art[sheet||'partyAttacks'],sx,sy,128,112,x,y,width,height);
  }
  function draw(c,a,pose,x,y) {
    BattleArt.shadow(c,x,y-1,a.pose===30?34:25);
    c.save();
    c.imageSmoothingEnabled=false;
    c.translate(Math.round(x),Math.round(y+pose.lift));
    c.scale(a.sign,1);
    if (a.quick && pose.progress>.15 && !a.struck) {
      for (let j=0;j<3;j++) {
        c.fillStyle=j===1?'#e2ffff':'#60e2ed';
        c.fillRect(-57+j*5,-45+9*j,18+8*(j%2),2);
      }
    }
    cell(c,a.pose,pose.frame,-53,-91,112,98,a.weapon||a.hand);
    c.restore();
  }
  // Keep the hand/weapon visible at first contact, even when paused.
  function impact(c,e,age) {
    const t=age/(e.quick?170:265);
    if (t>=1) return;
    c.translate(Math.round(e.x),Math.round(e.y));
    c.scale(e.sign,1);
    if(e.cut||WeaponMotion.of(e.hand)?.id==='cut'){
      // Spark just beyond the blade. The short edge must still read at contact.
      c.translate(4,0);
      c.scale(.52,.52);
    }
    const rim=e.pierce?'#327bec':e.quick?'#1189aa':'#c54711';
    const color=e.pierce?'#98dfff':e.quick?'#79fff0':'#ffbf32';
    c.globalAlpha*=1-t*t;
    if (t<.46) {
      const k=(1-t/.46);
      c.save(); c.scale(k,k);
      for (let j=0;j<8;j++) {
        const len=j===0&&e.pierce?48:j%2?11:19;
        c.fillStyle=rim;
        c.beginPath(); c.moveTo(0,-4); c.lineTo(len+3,0); c.lineTo(0,4); c.fill();
        c.fillStyle=color;
        c.beginPath(); c.moveTo(0,-3); c.lineTo(len,0); c.lineTo(0,3); c.fill();
        c.rotate(Math.PI/4);
      }
      c.fillStyle='#ffffdf'; c.fillRect(-3,-10,6,20);c.fillRect(-9,-3,18,6);
      c.restore();
    }
    for (let j=0;j<10;j++) {
      const angle=.25+j*.628, d=7+(20+(j%3)*11)*t;
      const x=Math.round(Math.cos(angle)*d+t*8),y=Math.round(Math.sin(angle)*d+14*t*t);
      c.fillStyle=color; c.fillRect(x-1,y-1,4,4);
      c.fillStyle='#fffde5'; c.fillRect(x,y,2,2);
    }
  }
  return {lookup,details,attach,sample,draw,cell,impact};
})();

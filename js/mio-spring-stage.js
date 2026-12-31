'use strict';
// The playable field and event viewer share these positions, timing and cuts.
// Coordinates here are on the 672 x 472 actor grid (two map pixels per unit).
const SpringStage = (() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wreck={x:527,y:270}, hover={x:wreck.x,y:175}, aim={x:528,y:297};
  const battle={x:752,y:240}, dryGiant={x:730,y:558}, parked={x:613,y:259};
  // Let both actors disappear behind the rocks before the patrol enters.
  const hiddenMs=2260, entryMs=hiddenMs+260, arrivalMs=entryMs+1230;
  const cue=q=>q.talk[0]?.[2];
  const ease=t=>{const u=clamp(t,0,1);return u*u*(3-2*u);};
  const mix=(a,b,t)=>a+(b-a)*t;
  function progress(ms,start,duration){
    return reduced.matches ? 1 : ease((ms-start)/duration);
  }
  function active(q){
    return q.map==='spring' && q.talk.length>0 &&
      (q.after==='fight' || ((q.step==='cover'||q.step==='cabin') && !!cue(q)));
  }
  // Confirming Mio's phone call starts a silent shot. Keep its clock out
  // of the saved dialogue and leave the next line unread until it hovers.
  const descentAt=540, descentMs=700;
  function returnFlight(q,age){
    if(q?.map!=='spring'||cue(q)!=='flow'||reduced.matches)return null;
    const returnAt=Math.max(990,age)+60; // giant clears the channel, Mio turns
    return {pose:{...q,returnAt},until:returnAt+descentAt+descentMs+160};
  }
  // Leave the save cursor on the consent line until both heartbeats finish.
  // The two controllers advance this same local clock, including on pause.
  const heartbeats=[1570,2690];
  function transition(q,age){
    if(q?.map==='spring'&&q.after==='saveLife'&&cue(q)==='land'&&q.talk.length===1){
      return {pose:{...q,step:'cabin',talk:[['','','fuse']]},start:age,until:age+3450,beat:0};
    }
    return returnFlight(q,age);
  }
  function advanceShot(shot,age){
    if(shot.start==null)return;
    if(age-shot.start>=heartbeats[shot.beat]){
      BattleSound.effect('heartbeat',shot.beat===0?.47:.61);
      shot.beat++;
    }
  }
  // The patrol's special beam is lethal. It stops on the first chest it
  // crosses, without acquiring the protector as a new target.
  const muzzle={x:aim.x,y:aim.y-11},mioChest={x:384,y:306};
  function beamStop(hero){
    const chest={x:hero.x,y:hero.y-24};
    if(!AttackLine.cross(muzzle,mioChest,chest,13))return null;
    const t=(chest.x-muzzle.x)/(mioChest.x-muzzle.x);
    return {x:chest.x,y:mix(muzzle.y,mioChest.y,t)};
  }
  function patrolPose(q,age){
    const key=cue(q);
    if(q.step==='lure' && q.after==='fight'){
      if(['arrival','watch'].includes(key)){
        if(reduced.matches ? key==='arrival' : age<entryMs)return null;
        const u=progress(age,entryMs,940), brake=progress(age,entryMs+805,425);
        return {x:mix(712,hover.x-9,u)+9*brake,y:hover.y-3*(1-u)+5*(u-brake),
          bank:-.14*Math.sin(Math.PI*u)+.14*(u-brake),scale:.65+.35*u,
          thrust:Math.sin(Math.PI*u)};
      }
      if(key==='control'){
        // The pulse ends before the ship accelerates. Red skin carries the
        // effect through both versions of the battle, without a tether.
        const u=progress(age,570,700);
        if(u===1)return null;
        return {x:hover.x+213*u,y:hover.y-42*u,scale:1-.38*u,
          bank:-.22*Math.sin(Math.PI*u),thrust:-Math.sin(Math.PI*u)};
      }
      return ['question','search','found','refuse','charge'].includes(key)?hover:null;
    }
    if(q.step!=='cover')return null;
    if(['regroup','recover','lift'].includes(key))return null;
    if(key==='flow'){
      if(q.returnAt==null||age<q.returnAt)return null;
      // Enter above the parked transport. Turn down only once clear of it.
      const t=age-q.returnAt;
      const u=progress(t,0,820),v=progress(t,descentAt,descentMs);
      if(v===1)return aim;
      const thrust=Math.sin(Math.PI*u);
      // Keep a narrow silhouette between the giant's arm and the hull,
      // then come forward over the bridge.
      const x=mix(714,550,u)+(aim.x-550)*progress(t,675,505);
      return {x,y:mix(174,aim.y,v),scale:.58+.03*u+.39*ease((v-.58)/.42),
        bank:.13*thrust-.08*Math.sin(Math.PI*v),thrust};
    }
    if(key==='repel'){
      const kick=progress(age,260,200),escape=progress(age,880,910);
      return {x:aim.x+16*kick+197*escape,y:aim.y-12*kick-163*escape,
        bank:-.31*kick,scale:1-.51*escape,thrust:-escape};
    }
    return key==='landIn'||key==='land'?null:aim;
  }
  // Hold the left bank and both craft in one wide shot.
  function camera(q,age){
    if(!active(q))return null;
    const key=cue(q);
    const pair=[300,235,.92], wide=[338,234,.90], bridge=[444,235,.885];
    const rescue=[431,282,1.34], bedside=[431,305,1.85];
    const cut=(a,b,start,duration)=>a.map((v,i)=>mix(v,b[i],progress(age,start,duration)));
    let view;
    if(q.after==='fight'){
      if(key==='phone')view=pair;
      else if(key==='request')view=cut(pair,wide,200,680);
      else view=wide;
    }else if(q.talk[0][0]==='巨人' && (key==='wounded'||key==='pulse'))view=[431,246,1.02];
    else if(['regroup','recover','lift','flow','target','lockOn','warn'].includes(key))view=bridge;
    else if(key==='shield')view=cut(bridge,rescue,30,730);
    else if(key==='hit')view=rescue;
    else if(key==='worry')view=cut(rescue,bedside,210,670);
    else if(key==='aim')view=cut([431,246,1.02],rescue,0,410);
    else if(key==='repel')view=rescue;
    else if(key==='landIn')view=cut(rescue,bedside,90,660);
    else view=bedside;
    const [x,y,zoom]=view;
    return {x:clamp(2*x-480/zoom,0,1344-960/zoom),y:2*y-241/zoom,zoom};
  }

  // Mio rounds the south rim before going up the east side to the stake.
  function toStake(ms){
    const east=progress(ms,0,690), north=progress(ms,690,1050);
    return {x:320+132*east, y:321-37*east-133*north,
      dir:north===1?3:east===1?2:1, frame:north===1?0:9+GaitSprites.tick(ms)};
  }
  function actors(q,ms){
    const key=cue(q), move=(start,time)=>progress(ms,start,time);
    const walk=u=>u<=0||u>=1?0:(1+GaitSprites.tick(ms));
    const hero={x:268,y:330,dir:2},mio={x:304,y:330,dir:2};
    if(q.after==='fight'){
      if(key==='phone'){mio.dir=1;hero.dir=1;}
      if(key==='request')mio.dir=move(150,370)<.5?1:2;
      if(key==='care'){
        const u=move(0,410);
        Object.assign(mio,{y:330-17*u,frame:walk(u),dir:move(1650,280)<.5?2:3});
        if(move(1640,260)>.5)hero.dir=1;
      }
      if(['arrival','watch','question','search','found','refuse','charge','control'].includes(key)){
        // Approach along the paving, round the lantern, then crouch behind
        // the flowering rocks. They stay put through the giant's refusal.
        const shelter=(p,delay,x0,y0,x1,y1,x2,y2)=>{
          const enter=key==='arrival'?move(delay,860):1;
          const run=key==='control'?move(1310+delay-460,850):0;
          const u=enter-run;
          const bend=Math.min(1,u/.68), turn=Math.max(0,(u-.68)/.32);
          p.x=mix(mix(x0,x1,bend),x2,turn);
          p.y=mix(mix(y0,y1,bend),y2,turn);
          p.frame=walk(u);
          p.dir=run>0?(u>.68?0:1):u===0?p.dir:u<.68?3:u<.96?2:1;
          p.duck=ease((u-.90)/.10);
          if(key==='found')p.duck*=1-.46*(move(80,180)-move(450,235));
        };
        hero.dir=1;mio.dir=3;
        shelter(hero,460,268,330,113,293,120,243);
        shelter(mio,1400,304,313,145,292,148,255);
        if(key==='control'){
          const finish=move(2930,170);
          mio.x+=16*finish;mio.y+=8*finish;
          if(finish===1)hero.dir=2;
        }
      }
      return {hero,mio};
    }
    Object.assign(mio,{x:384,y:329.5,dir:2});
    Object.assign(hero,{x:317.5,y:332.5,dir:1});
    if(['regroup','recover','lift','flow','target','lockOn','warn'].includes(key)){
      if(key==='target'||key==='lockOn'||(key==='flow'&&move(820,170)>.5))mio.dir=0;
      if(key==='warn')mio.dir=move(175,175)>.5?1:0;
      if(key==='warn')hero.x+=11*move(395,220);
      return {hero,mio};
    }
    // In play, start from the actual point the player reached. The theatre
    // performs the same crossing in full, including the arc around Mio.
    if(key==='shield'){
      const u=move(30,710), a=q.coverFrom||{x:657,y:665};
      Object.assign(hero,{x:mix(a.x/2,434.5,u),y:mix(a.y/2,329.5,u)+Math.min(25,Math.max(0,384-a.x/2)*.5)*Math.sin(u*Math.PI),
        frame:walk(u),dir:1});
      mio.dir=1;
    }else{
      const fall=key==='hit'?move(310,490):1;
      const tend=key==='hit'?0:key==='worry'?move(70,490):1;
      const stand=key==='pulse'?(q.talk.length===3?move(80,610):1):0;
      const aside=key==='land'&&q.talk.length<=5?(q.talk.length===5?move(310,480):1):
        ['fuse','revive','pulse'].includes(key)?1:0;
      Object.assign(hero,{x:434.5-6*fall,y:329.5+3*fall,dir:stand===1?3:1,fall:fall*(1-stand)});
      Object.assign(mio,{x:384+7*tend-7*aside,y:329.5+6*tend-6*aside,dir:1,frame:walk(aside)||walk(tend),duck:tend*(1-aside)});
      if(key==='landIn'||key==='land')mio.dir=q.talk[0][0]==='澪'?2:1;
    }
    return {hero,mio};
  }
  // Repaint only the near edge of the original spring map in front of the
  // actors. Their heads remain visible to the player behind the stone lip.
  function bank(c){
    c.save();
    c.beginPath();c.moveTo(108,242);c.lineTo(115,228);c.lineTo(124,222);
    c.lineTo(134,220);c.lineTo(140,229);c.lineTo(156,232);c.lineTo(169,240);
    c.lineTo(169,258);c.lineTo(149,268);c.lineTo(135,260);c.lineTo(115,251);
    c.closePath();c.clip();
    c.drawImage(art.springMap,210,436,132,104,105,218,66,52);
    c.restore();
  }
  function draw(c,q,t,ms,paint,ripples,flightAge){
    const {rect:r,oval:o,line,person,silver,giant,disk,patrol,local}=paint;
    const key=cue(q), who=q.talk[0][0], approach=q.after==='fight';
    const move=(start,duration)=>progress(ms,start,duration);
    const {hero,mio}=actors(q,ms);
    const ship=patrolPose(q,flightAge);
    const still=reduced.matches, bob=still?0:Math.sin(t/330);
    const dx=ship?.x,dy=ship?.y+bob, eyeY=dy-11;
    const actor=(id,p)=>{
      local(p.x,p.y,1,()=>{
        if(p.fall){
          const rising=key==='pulse';
          ActorPoses.draw(c,art,id+1,rising?'rise':'fall',rising?1-p.fall:p.fall,
            null,0,0,26*1.62,true);
          return;
        }
        if(p.duck){
          const slot=ScenarioMotion.poseSlot('w'+(id+1));
          ScenarioGait.lead(c,art,{x:0,y:0,h:26*1.62,dir:p.dir===3?'left':'right',stance:'crouch'},
            slot,SpriteCycles.drawing(p.duck,false),null);
          return;
        }
        person(id,0,0,p.dir,1.62,p.frame||0);
      });
    };
    if(approach){
      disk(wreck.x,wreck.y);
      const hurt=key==='injury'?move(160,520)-move(900,230):0;
      const flinch=key==='injury'?move(880,240):key==='care'?1-move(260,620):0;
      const control=key==='control'&&move(0,230)===1;
      const recoil=control&&!still?Math.sin(ms/34)*Math.max(0,1-(ms-220)/340)*4:0;
      const stand=key==='refuse'?move(230,420):['charge','control'].includes(key)?1:0;
      const gx=285+14*hurt+recoil+stand*5,gy=259.5-13*hurt+flinch*8-stand*7;
      c.save();c.beginPath();c.rect(190,90,184,139);
      c.ellipse(285,228,68,9,0,0,Math.PI*2);c.clip();
      giant(gx,gy,1.32,control?'control':'normal',still?0:t);
      // A single eye gives the first cue, before any aircraft is visible.
      if(!control){
        const look=key==='arrival'?move(hiddenMs,260):['phone','care','request'].includes(key)?0:1;
        const glance=key==='search'?move(30,220)-move(390,260):0;
        const ex=gx+17,ey=gy-97+(still?0:Math.round(Math.sin(t/320)*1.716));
        const px=ex+5*look-1-8*glance,py=ey+3-5*look+5*glance;
        o(ex,ey,8,8,'#fff9dc');
        if(flinch>.6)line(ex-9,ey,ex+9,ey-1,4,'#11253d');
        else {o(px,py,3.3,4.4,'#121934');r(px-1,py-2,2,2,'#edfdff');}
      }
      c.restore();
      o(285,231,51,7,'#249e9eb0');ripples(c,285,235,t);
      if(ship && (key==='charge'||(key==='control' && ms<530))){
        const power=key==='charge'?move(1250,730):1-move(0,250);
        o(dx,eyeY,7+12*power,6+12*power,'#ff224955');o(dx,eyeY,3+4*power,3+4*power,'#ffdb72');
        if(key==='control'){
          const u=move(0,230), x=mix(dx,gx+16,u),y=mix(eyeY,gy-97,u);
          line(dx,eyeY,x,y,11,'#f8114269');line(dx,eyeY,x,y,5,'#ff1d40');line(dx,eyeY,x,y,1.5,'#fff8c8');
          if(!still&&ms>215&&ms<570)BattleArt.impact(c,x,y,(ms-215)/355,true,false);
        }
      }
    }else{
      const lifting=key==='lift', waiting=key==='recover'||key==='regroup';
      if(lifting||waiting){
        const step=lifting?move(220,520):0, lift=lifting?move(740,430):0;
        const walk=lifting?move(1170,750):0, lower=lifting?move(1920,360):0;
        const gx=400+63*step+106*walk, gy=257+52*step-3*Math.sin(3*Math.PI*(step+walk));
        const gait=step>0&&step<1||walk>0&&walk<1?1+GaitSprites.tick(t):0;
        giant(gx,gy,1.32,'pal',t,false,gait,1);
        const x=mix(mix(wreck.x,gx,lift),parked.x,lower),y=mix(mix(wreck.y,gy-32,lift),parked.y,lower);
        disk(x,y);
        if(lift>0){
          c.save();c.beginPath();c.rect(gx-62,gy-48,25,32);c.rect(gx+37,gy-48,25,32);
          c.clip();giant(gx,gy,1.32,'pal',t,false,gait,1);c.restore();
        }
      }else{
        disk(parked.x,parked.y);
        const u=key==='flow'?move(20,750):1;
        const gx=569-113*u,gy=309-55*(key==='flow'?move(310,490):1)-3*Math.sin(3*Math.PI*u);
        // The giant steps clear of the open channel to look back at the phone.
        local(gx,gy,1,()=>{
          const gait=u>0&&u<1?1+GaitSprites.tick(t):0;
          giant(0,0,1.32,'pal',t,false,gait,u===1?1:3);
        });
      }
    }
    if(ship){
      const speaking=who==='黒い警備機';
      patrol(dx,dy,still?0:t,{...ship,speaking});
      if(['lockOn','warn','shield','aim'].includes(key)){
        const u=key==='lockOn'?move(370,780):key==='aim'?move(0,390):1;
        const stop=key==='shield'&&beamStop(hero);
        const {x:tx,y:ty}=key==='aim'?{x:432,y:320}:stop||mioChest;
        for(let j=1;j<=19*u;j++){
          const v=j/19;
          r(mix(dx,tx,v)-1,mix(eyeY,ty,v),4,2,'#ff5361');
        }
        o(dx,eyeY,8,8,'#ff163e88');o(dx,eyeY,3,3,'#fff1bb');
        if(u===1&&key!=='shield'){
          c.save();c.strokeStyle='#ff5862';c.lineWidth=1.5;
          c.beginPath();c.arc(tx,ty,18,0,2*Math.PI);c.stroke();c.restore();
        }
      }
    }
    if(key==='aim'||key==='repel'||key==='landIn'||key==='land'||key==='fuse'){
      const arrive=key==='aim'?move(555,720):1;
      const land=key==='landIn'?move(120,740):key==='land'||key==='fuse'?1:0;
      const fuse=key==='fuse'?move(70,630):0;
      const sx=mix(mix(206,364,arrive)+54*land,427,fuse);
      const sy=mix(mix(143,244,arrive)+44*land,321,fuse);
      if(fuse<1)silver(sx,sy,1.18*(1-fuse));
      if(key==='repel'){
        const u=move(0,260),bx=mix(364,aim.x,u),by=mix(224,aim.y-11,u);
        if(!still&&ms<280){line(bx-35,by-16,bx,by,7,'#39dffe');line(bx-27,by-12,bx,by,3,'#efffff');}
        if(!still&&ms>245&&ms<680)BattleArt.impact(c,dx,dy-8,(ms-245)/435,true,false);
        if(!still&&ms>270)for(let i=0;i<11;i++){
          const f=((ms-270+i*51)%560)/560;
          r(dx-12-f*(21+i*3),dy-12+f*(i*6-25),3,2,i%2?'#ff701d':'#ffe48a');
        }
      }
    }
    // Draw the lantern over the actors as they pass behind it on the way to cover.
    actor(0,mio);actor(-1,hero);
    if(approach && [hero,mio].some(p=>p.y<314 && Math.abs(p.x-184)<30))
      c.drawImage(art.springMap,340,522,56,112,170,261,28,56);
    if(approach && (hero.y<275||mio.y<275))bank(c);
    if(key==='hit' && ms<520 && !still){
      const stop=beamStop(actors(q,0).hero)||mioChest;
      const u=move(0,135),x=mix(aim.x,stop.x,u),y=mix(aim.y-11,stop.y,u);
      if(ms<310){
        line(aim.x,aim.y-11,x,y,9,'#ff1f497d');line(aim.x,aim.y-11,x,y,5,'#ff4437');
        line(aim.x,aim.y-11,x,y,2,'#fff99f');
      }
      if(ms>130)BattleArt.impact(c,x,y,(ms-130)/390,true,true);
    }
    if(key==='fuse'){
      const glow=move(250,450)-move(700,380);
      if(glow>0){
        o(427,321,22*glow,22*glow,'#67fafa67');
        o(427,321,8*glow,8*glow,'#f1fffd');
      }
      for(const [index,start] of heartbeats.entries()){
        const t=(ms-start)/475;
        if(t<0||t>1)continue;
        const k=still?.35:Math.sin(Math.PI*Math.sqrt(t))*(index?.98:.62);
        paint.core(427,321,k);
      }
    }
  }
  return {wreck,hover,aim,parked,battle,dryGiant,hiddenMs,arrivalMs,toStake,active,actors,camera,returnFlight,transition,advanceShot,beamStop,patrolPose,draw};
})();

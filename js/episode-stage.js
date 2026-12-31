'use strict';
// Timings live outside the checkpoint. A saved line contains the final positions,
// never a half-finished walk, callbacks, or another copy of the script.
const EpisodeStage=(()=>{
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
  const ease=x=>x*x*(3-2*x);
  const wide=[480,254,1];
  // Directions travel with the command, even if its words or position change.
  function direct(id,raw){
    if(!raw.direction)return raw;
    const {direction,...base}=raw;
    const {pose,bubble,gesture,move,...scenery}=direction;
    const step={...base,...scenery};
    if(pose){
      step.perform={};
      step.effectMs=0;
      for(const [actor,kind] of Object.entries(pose)){
        if(!Object.hasOwn(ActorPoses.duration,kind))throw Error('不明な姿勢です。 '+kind);
        step.perform[actor]={kind,start:step.effectMs};
        step.effectMs+=ActorPoses.duration[kind];
      }
    }
    if(bubble)step.emotion=ScenarioMotion.emotion(...bubble);
    if(gesture){
      const [actor,kind]=gesture;
      const rig=actor==='H'?'hero':'w'+id.split('.')[0];
      const clip=ScenarioMotion.gesture(actor,rig,kind,'idle',false);
      step.reaction={id:actor,kind,ms:clip.total,clip};
    }
    if(move){
      step.move=[...(base.move||[]),...move];
      step.focus='wide';
    }
    return step;
  }

  // Face the direction of travel, then turn to a visible partner. Keep
  // scripted back views, poses and disguises intact.
  function facing(at,cast,talk){
    const {unit:{k,code},walking,dx}=at;
    if(!['H','F'].includes(k)||/[+^?]/.test(code))return code;
    if(walking&&dx)return dx<0?k+'-':k;
    const other=k==='H'?cast.F:cast.H;
    if(!talk||!other||other.x<0||other.x>960||other.y<0||other.y>456)return code;
    return other.x<at.x?k+'-':k;
  }
  // Only linked movement shares a beat. List the order when the original
  // drawing order differs from the order the audience should see.
  const together={
    '4.6':[['lil','hand']], '4.10':[['card','card_2']],
    '6.1':[['teen','bag']], '6.4':[['bike','F','H']], '10.3':[['gran','tag']],
    '19.1':[['star','pic']], '20.10':[['robot','H']],
    '29.16':[['kid2','camera']], '30.12':[['teen','bag']]
  };
  const entrances={
    '3.5':{guy:[518,283]},'3.18':{yaku:[489,303]},
    '6.1':{guy:[1040,341],teen:[1038,266],bag:[1072,267],school:[1036,373]},
    '7.2':{guy:[683,351]},
    '17.11':{dog:[534,296]},
    'layout.23.9':{oldm:[-87,299]},
    '9.2':{F:[584,635]},'17.1':{ins:[1032,335]},'27.9':{suit:[480,600]}
  };
  // A lateral pass uses the clear strip of floor above or below the other
  // actor. The offset is zero at both marks. No change to the final hit area.
  const lanes={
    '3.1':{H:-113},'4.13':{H:-87},'6.1':{teen:-65,bag:-65},'layout.23.9':{oldm:-110},'6.4':{H:-122},
    '10.3':{guy:-157},'14.1':{W:-41},'15.3':{swat:-181},
    '15.4':{H:-174},'17.7':{thief:-109},
    '18.6':{H:-105},'21.10':{H:-101},'28.10':{F:108},
    '28.13':{wres_3:-123}
  };
  // A person leaves along a route. Props removed by a puzzle do not walk away.
  const departures={'2.9':{sister:[-90,286]},'20.3':{J:[-70,341],robot_3:[1070,221]}};
  const festival={
    '2.intro2':{driver:[1040,389],okami:[-90,346],plate:[-32,350]},
    '2.9':{sister:[-90,286]},
    '2.1':{dad:[-90,319],police:[1060,272],cop:[1130,196],woman:[570,603],guest:[297,610],boy:[556,603],tray:[586,589]},
    '2.2':{mother:[-70,301]},'2.7':{man:[671,589]},
    '2.10':{father:[1040,322]},'2.11':{fish:[1090,409]},
    '2.14':{man:[486,330],boy:[486,330],woman:[486,330]},
    '2.15':{man:[470,285],child:[470,285],woman:[470,285]},
    '2.16':{man:[-92,378]},'2.17':{mugi:[524,356]},
    '2.23':{boy:[-62,391],girl:[-62,383],mugi:[-62,381],akane:[-62,352]}
  };
  function orderFor(id,step,ids){
    if(step.order)return step.order;
    if(id==='2.intro2'&&ids.includes('okami'))return ['hero','okami'];
    if(id==='2.14'&&ids.includes('rose')&&ids.includes('hero'))return ['hero','rose'];
    if(id==='2.15'&&ids.includes('child'))return ['woman','child','man'];
    if(id==='2.14'&&ids.includes('woman'))return ['boy','man','woman'];
    if(id==='2.23'&&step.cast?.startsWith('boy 115'))return ['akane','mugi','girl','boy','hero'];
    if(id==='2.17'&&ids.includes('mugi'))return ['hero','rose','mugi'];
    if(id==='2.22'&&ids.includes('dad'))return ['dad','mugi'];
    return ids;
  }
  function stageGroups(id,step){
    if(!id.startsWith('2.'))return together[id]||[];
    const linked=[['okami','plate'],['hero','jar'],['mugi','plate'],['boy','tray'],['crab','face'],['saw','red'],['bat','red'],['oct','red'],
      ['rose','ring','lamp'],['akane','ring'],['hero','core'],['dad','bandage']];
    // At the bridge the attacker takes aim, the crab crosses the line of fire,
    // then the shot is fired on its own cue. The final double kick is one hit.
    if(id==='2.20'&&step.cast?.includes('yKick'))linked.push(['hero','rose']);
    if(id==='2.19'&&step.cast?.includes('mugi'))linked.push(['hero','mugi']);
    if(id==='2.3'&&step.cast?.includes('rider 476'))linked.push(['beetle','rider','red']);
    return linked;
  }
  function plan(id,step,before,after,reduced=false){
    if(step.cue&&step.op)return ScenarioMotion.plan(step,before,after,reduced);
    const falling=Object.entries(after.cast).some(([id,v])=>v.code?.includes('^')&&
      before.cast[id]&&!before.cast[id].code?.includes('^'));
    const base=Math.max(step.ms||step.effectMs||step.reaction?.ms||step.emotion?.ms||(step.attack?510:step.move?450:0),
      falling&&!step.attack?ActorPoses.duration.fall:0);
    const normal={duration:base};
    if(step.cut||step.map||step.attack||step.fx||step.film||step.timer)return normal;
    // Turn toward the speaker during the bubble, without delaying its onset.
    if(step.talk&&step.emotion&&!step.move&&!step.perform)return normal;
    // Photographs, displays and board pieces are single image changes.
    if(step.task&&(!step.move?.length||['negative','photo','screen','mirrors'].includes(step.trial)))return normal;
    const camera=after.cam.some((x,i)=>x!==before.cam[i]);
    const starts=festival[id]||entrances[id]||{},ends=departures[id]||{};
    const cast=after.cast,prev=before.cast;
    const listed=step.move?.map(a=>a[0])||step.cast?.split(',').map(a=>a.split(/[ :]/)[0])||[];
    const ids=[...new Set([...listed,...Object.keys(cast),...Object.keys(ends)])];
    const festivalScene=id.startsWith('2.');
    const changed={},tracks={},beats=[];
    for(const k of ids){
      const v=cast[k],old=prev[k],from=starts[k],exit=ends[k];
      if(!v&&!(old&&exit))continue;
      const a=old||(from?{...v,x:from[0],y:from[1]}:v);
      const b=v||{...old,x:exit[0],y:exit[1]};
      const distance=Math.hypot(a.x-b.x,a.y-b.y);
      if(distance<2&&a.code===b.code&&a.h===b.h)continue;
      const lane=step.lanes?.[k]??(distance>=125&&!step.task?lanes[id]?.[k]||0:0);
      const extra=ScenarioMotion.supportingSlot(b.k,festivalScene);
      changed[k]={a,b,lane,extra,distance:Math.hypot(distance,2*lane),enter:!old,leave:!v};
    }
    if(reduced||!Object.keys(changed).length)return {duration:base||(camera?320:0)};
    if(step.task&&Object.keys(changed).length<2)return normal;
    const groups=stageGroups(id,step);
    for(const k of [...orderFor(id,step,ids),...ids]){
      if(!changed[k]||tracks[k])continue;
      const group=groups.find(g=>g.includes(k)&&g.some(x=>x!==k&&changed[x]))||[k];
      const keys=group.filter(x=>changed[x]&&!tracks[x]);
      const length=Math.max(...keys.map(x=>changed[x].distance));
      const pace=Math.max(...keys.map(k=>{
        const t=changed[k];
        if(t.extra===undefined)return 0;
        return t.distance*1000/(Math.abs(t.b.h||98)*3.55);
      }));
      const recovery=keys.some(x=>changed[x].a.posture&&!changed[x].b.posture&&!changed[x].a.code);
      const beat={keys,weight:Math.max(pace,clamp(length*1.52+220,280,980))+(recovery?720:0)};
      for(const x of keys)tracks[x]={...changed[x],beat};
      beats.push(beat);
    }
    // Establish the wider frame first. Do not pan across the actor in transit.
    const pan=camera?270:0, gap=80;
    const total=beats.reduce((n,b)=>n+b.weight,0);
    const overhead=pan+gap*(beats.length-1)+95;
    // Let exits finish before a stationary bystander bows.
    const afterMoves=step.perform&&step.move?.length&&!step.cut?step.effectMs:0;
    const duration=Math.max(base,total+overhead)+afterMoves;
    let t=pan;
    for(const beat of beats){
      beat.start=t;
      beat.end=t+=(duration-overhead-afterMoves)*beat.weight/total;
      for(const id of beat.keys){
        const track=tracks[id];
        if(track.distance>1&&(track.extra!==undefined||/^(H|F|P|B|G|L|R|Y|A|S|X)$/.test(track.b.k)||
           GaitSprites.source(IdleSprites.resolve(track.b.k,festivalScene),0)))
          track.strides=ScenarioMotion.stepsFor(track);
      }
      t+=gap;
    }
    return {duration,tracks,beats,pan,poseStart:afterMoves?duration-afterMoves:0};
  }
  function sample(motion,k,p,old,next,reduced){
    const track=motion?.tracks?.[k];
    if(reduced||motion?.fixed&&!track)return next?{unit:next,x:next.x,y:next.y,p:1,walking:false,alpha:1}:null;
    if(!track&&!next)return null;
    const {a,b,beat,enter,leave}=track||{a:old||next,b:next};
    let u=beat?clamp((p*motion.duration-beat.start)/(beat.end-beat.start),0,1):p;
    if(enter&&u===0||leave&&u===1)return null;
    if(track?.action)return ScenarioMotion.sample(track,u);
    let postureProgress;
    if(beat&&a.posture&&!b.posture&&!a.code){
      const section=Math.min(.8,720/(beat.end-beat.start));
      postureProgress=clamp(u/section,0,1);
      u=clamp((u-section)/(1-section),0,1);
    }
    const f=ease(u);
    let unit=u===0?a:b;
    if(u>0&&u<1&&a.h*b.h>0&&a.h!==b.h&&a.k===b.k)unit={...b,h:a.h+(b.h-a.h)*f};
    const walking=u>0&&u<1&&(a.x!==b.x||a.y!==b.y);
    const edge=v=>v.x<0||v.x>960||v.y<=0||v.y-Math.abs(v.h||98)>456;
    const alpha=enter&&!edge(a)?Math.min(1,4*u):leave&&!edge(b)?Math.min(1,4*(1-u)):1;
    const offset=(track?.lane||0)*4*f*(1-f);
    const stride=walking&&track?.strides?ScenarioMotion.sheetStride(track,f,u):null;
    return {unit,stride,postureProgress,dx:b.x-a.x,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f+offset,p:u,walking,alpha};
  }
  function view(motion,p){
    return motion?.pan?Math.min(1,p*motion.duration/motion.pan):p;
  }
  return {direct,wide,plan,sample,view,facing};
})();

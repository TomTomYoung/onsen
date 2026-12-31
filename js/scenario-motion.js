'use strict';
// Compile an action once, outside the renderer. The same frame can then be
// sampled in either direction, with no per-sprite timers or playback history.
const ScenarioMotion=(()=>{
  // A pose is a sequence of complete drawings, never a tween of the torso.
  // Each row has four cels. Row 6 is shared by the breathing and blink tracks.
  const gestures={
    crouch:      {row:0,label:'しゃがむ',times:[85,105,125,230]},
    inspectGround:{row:1,label:'地面を調べる',times:[140,160,210,380]},
    takeOut:     {row:2,label:'物を取り出す',times:[145,135,165,255]},
    angry:       {row:3,label:'憤る',times:[160,160,110,400]},
    scared:      {row:4,label:'おびえる',times:[100,100,125,490]},
    handsUp:     {row:5,label:'お手上げ',times:[180,155,175,440]},
    idle:        {row:6,label:'待機',times:[610,740,560,55,90,55,1090]}
  };
  // Short punctuation is faster than a reaction that reads in several beats.
  const emotions={
    surprise:['驚き',900],question:['疑問',1120],sweat:['焦り',1060],
    anger:['怒り',1080],joy:['喜び',1220],sadness:['悲しみ',1480],
    confusion:['困惑',1260],exasperation:['呆れ',1460],blush:['照れ',1260],
    fear:['恐怖',1100],idea:['ひらめき',1100],heart:['ハート',1320]
  };
  function emotion(id,kind,ms){
    if(typeof kind!=='string'||!Object.hasOwn(emotions,kind))return null;
    if(ms===undefined)ms=emotions[kind][1];
    if(!Number.isFinite(ms)||ms<=0)return null;
    return {id,kind,ms};
  }
  const poseActors={hero:0,w0:0,akane:1,w2:1,child:2};
  // Keep the first three slots stable for existing scripts and boards.
  // The remaining side views are residents 1,3,4,...,30 in roster order.
  function poseSlot(rig){
    if(Object.hasOwn(poseActors,rig))return poseActors[rig];
    const n=castIndex(rig);
    if(n!==null)return n===1?3:n+1;
  }
  // Row order of the three supporting-cast atlases. Only these named
  // costumes may play a transit or waiting cycle. No inference from text.
  const supporting=[
    'yaku suit zom big cop guy sword teen',
    'gran oldm nurse tech school lil kid2 mourning',
    'oni kappa teddy god thief knight vamp wolf',
    'dog idol robot plant skel gh demon hag',
    'wres sumo kabuki king sam monk ninja gor',
    'doc ins chef gov star swat acto mer',
    'grunt worker shout mother dad boy townGirl vendor',
    'crab fish saw boss bat oct girl rose',
    'kid tBat beetle yCrab yFish boar snake chainMan'
  ].join(' ').split(' ');
  const extraSlots=new Map(supporting.map((k,i)=>[k,i]));
  function supportingSlot(key,festival=false){
    const aliases=festival?
      {collector:'worker',flee:'grunt',man:'dad',fishSeller:'mother',tRun:'tBat',kRun:'kid',run:'rose'}:
      {red:'kabuki',J:'boy',K:'townGirl',W:'mother',D:'dad',mugi:'townGirl',guest:'dad',matron:'mother',q4:'boar',q9:'snake',q23:'chainMan'};
    if(festival&&key==='red')return;
    return extraSlots.get(aliases[key]||key);
  }
  function sheets(){
    const names={};
    for(let i=0;i<6;i++)names['storyLead'+i]='storyLead'+i;
    for(let i=0;i<3;i++)names['storyCast'+i]='storyCast'+i;
    return {...names,...IdleSprites.sheetKeys(),...GaitSprites.sheetKeys(),...ActorPoses.sheetKeys()};
  }
  // Identity belongs to the actor, even when two actors share a costume.
  // All tracks sample the same playthrough clock. No cue or roster state.
  const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
  const idleProfiles=new Map();
  function idleProfile(id){
    const key=String(id);
    if(!idleProfiles.has(key)){
      let seed=2166136261;
      for(const c of key)seed=Math.imul(seed^c.codePointAt(0),16777619);
      const next=()=>{
        seed=(seed+0x9e3779b9)|0;
        let v=Math.imul(seed^(seed>>>16),0x21f0aaad);
        v=Math.imul(v^(v>>>15),0x735a2d97);
        return ((v^(v>>>15))>>>0)/4294967296;
      };
      idleProfiles.set(key,Object.freeze({breath:2250+next()*1500,blink:3150+next()*2860,
        shift:4130+next()*2400,chest:next(),eyes:next(),weight:next(),
        period:1640+next()*590,fightPeriod:1060+next()*480,
        mouthPeriod:5000+next()*2000,mouthPhase:.1+next()*.8}));
    }
    return idleProfiles.get(key);
  }
  // Retain the existing flying and creature cycles, varying their cadence.
  function costumeTime(id,ms){
    const a=idleProfile(id);
    return quiet.matches?0:ms*3000/a.breath+3600*a.chest;
  }
  function idleAt(id,ms){
    if(quiet.matches||!Number.isFinite(ms))return null;
    const a=idleProfile(id);
    const phase=ms/a.breath+a.chest;
    const eye=(ms+a.blink*a.eyes)%a.blink;
    const breath=Math.sin(2*Math.PI*phase);
    // The blink can overlap an inhale. It only takes over the drawing,
    // never the breathing or weight track.
    const index=eye<194?(eye<52||eye>=142?3:2):breath>.48?1:0;
    return {index,breath,phase:(ms/a.period+a.chest)%1,
      mouthOpen:(ms+a.mouthPeriod*a.mouthPhase)%a.mouthPeriod<200,
      fightPhase:(ms/a.fightPeriod+a.weight)%1,lean:Math.sin(2*Math.PI*(ms/a.shift+a.weight))};
  }
  const restCel=wait=>[24,25,27,26][wait];
  function sequence(kind){
    const {row,times}=gestures[kind];
    return times.map((ms,i)=>({cel:row*4+(kind==='idle'?[0,1,0,2,3,2,0][i]:i),ms}));
  }
  function gesture(id,rig,kind,from='idle',hold=true){
    // Inspection shares the descent with crouching. A return retracts the
    // hand before straightening the knees. Do not restart a held stance.
    const path=k=>k==='idle'?[]:k==='inspectGround'?
      sequence('crouch').concat(sequence(k)):sequence(k);
    const old=path(from),next=path(kind);
    let common=0;
    while(common<old.length&&old[common].cel===next[common]?.cel)common++;
    const reverse=frames=>frames.slice(0,-1).reverse().map(f=>({cel:f.cel,ms:95}));
    const frames=reverse(old.slice(common));
    if(old.length>common)frames.push({cel:common?old[common-1].cel:24,ms:140});
    frames.push(...next.slice(common));
    if(kind==='idle')frames.push(...sequence(kind));
    if(!frames.length)frames.push(next.at(-1));
    if(!hold&&kind!=='idle')frames.push(...reverse(next),{cel:24,ms:260});
    let total=0;
    for(const f of frames)f.end=total+=f.ms;
    return {id,slot:poseSlot(rig),kind,from,frames,total,hold};
  }
  function gestureIndex(g,p){
    const i=g.frames.findIndex(f=>f.end>p*g.total);
    return i<0?g.frames.length-1:i;
  }
  function gestureFrame(g,p,d){
    const i=gestureIndex(g,p)+d;
    if(i<=0)return 0;
    if(i>=g.frames.length-1)return 1;
    return (g.frames[i-1].end+g.frames[i].end)/(2*g.total);
  }
  const profiles={
    hero:  {idle:'hero', walk:.30,run:.54,stepBack:.43, directions:['side','up','down']},
    akane: {idle:'akane',walk:.30,run:.54,stepBack:.51, directions:['side','up','down']},
    child: {idle:'child',walk:.29,run:.46,directions:['side','up','down']},
    grunt: {idle:'grunt',walk:.33,run:.43,directions:['side','up','down']},
    worker:{idle:'worker',walk:.33,run:.37,directions:['side','up','down']}
  };
  // w0 is the caretaker. w1..w30 are the same resident slots used by
  // EpisodeArt and the field. No dependency on character names or chapter.
  const castIndex=rig=>/^w(?:[0-9]|[12]\d|30)$/.test(rig)?Number(rig.slice(1)):
    rig==='hero'?0:rig==='akane'?2:null;
  const directions=['down','right','up','left'];
  function facing(v){
    return v.dir||(v.h<0?'left':'right');
  }
  function turn(from,to,p){
    const a=directions.indexOf(from),b=directions.indexOf(to);
    if(Math.abs(a-b)===2&&p>=.28&&p<.72)return a%2?'down':'right';
    return p<.5?from:to;
  }
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>v*v*(3-2*v);
  const mix=(a,b,u)=>a+(b-a)*u;
  const point=(a,b,bend,f)=>({
    x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)+bend*4*f*(1-f)
  });
  const length=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);

  function compile(op,id,rig,from,mark,opts,fail){
    const model=Object.hasOwn(profiles,rig)?profiles[rig]:
      castIndex(rig)!==null?{...profiles.hero,idle:rig}:
      GaitSprites.source(IdleSprites.resolve(rig,true),0)?
        {idle:rig,walk:.33,run:.48,directions:['side','up','down']}:null;
    if(!model||!model[op])fail('no '+op+' animation for '+id);
    const {bend=0,face,pose=model.idle,ms}=opts;
    if(pose!==model.idle&&!(rig==='hero'&&pose==='look'))fail('unsupported stop pose '+pose);
    for(const k of Object.keys(opts))if(!['to','bend','face','pose','ms','remove','sound','music'].includes(k))
      fail('unknown '+op+' option '+k);
    if(!Array.isArray(mark)||![2,3].includes(mark.length)||!mark.every(Number.isFinite)||
      mark[2]<=0||!Number.isFinite(bend))fail('invalid destination '+id);
    const [x,y]=mark,h=Math.abs(from[2]);
    if(mark.length===3&&mark[2]!==h)fail('actor height changed '+id);
    const a={x:from[0],y:from[1]},b={x,y};
    const dx=x-a.x,dy=y-a.y;
    if(!length(a,b))fail('empty route '+id);
    const axis=Math.abs(dy)>=Math.abs(dx)*.95?dy>0?'down':'up':'side';
    if(!model.directions.includes(axis))fail('no '+axis+' animation for '+id);
    if(axis!=='side'&&4*Math.abs(bend)>Math.abs(dy))fail('route reverses direction '+id);
    if(face!==undefined&&(!directions.includes(face)||
      (['up','down'].includes(face)&&!IdleSprites.canFace(pose))))fail('invalid facing '+id);
    const left=face?face==='left':op==='stepBack'||!dx?from[2]<0:dx<0;
    const sign=dx<0?-1:1;
    // Invert arc length, so corners and detours do not change the cadence.
    const arc=arcTable(a,b,bend),distance=arc.at(-1);
    if(op==='stepBack'&&distance>h*.64)fail('stepBack exceeds one step '+id);
    const steps=op==='stepBack'?1:Math.max(1,Math.round(distance/(h*model[op])));
    const duration=ms??(op==='stepBack'?520:op==='run'?steps*176+135:steps*410+80);
    if(!Number.isFinite(duration)||duration<steps*80+60)fail('too little time for '+steps+' steps');
    const dir=face||(extraSlots.has(rig)&&axis==='side'?(left?'left':'right'):
      axis!=='side'&&IdleSprites.canFace(pose)&&op!=='stepBack'?axis:null);
    return {pos:[x,y,left?-h:h,pose,0,dir],duration,
      action:{op,id,rig,axis,sign,steps,distance,bend,arc}};
  }

  function arcTable(a,b,bend){
    const arc=[0],count=bend?32:1;
    let prev=a;
    for(let i=1;i<=count;i++){
      const next=point(a,b,bend,i/count);
      arc.push(arc.at(-1)+length(prev,next));prev=next;
    }
    return arc;
  }
  function fraction(action,s){
    const {arc,distance}=action;
    if(s<=0||s>=1)return clamp(s);
    const d=s*distance;
    const i=arc.findIndex(v=>v>=d);
    return (i-1+(d-arc[i-1])/(arc[i]-arc[i-1]))/(arc.length-1);
  }
  // Nonzero intervals for loading the leading foot and settling into the
  // authored final pose. Quadratic ramps around a constant cruise speed.
  const ramp=.15;
  function travel(t){
    const r=ramp;
    if(t<r)return t*t/(2*r*(1-r));
    if(t>1-r)return 1-(1-t)*(1-t)/(2*r*(1-r));
    return (t-r/2)/(1-r);
  }
  // Invert travel() to step through drawings without assuming a constant
  // speed during takeoff or braking. Camera time precedes the walk.
  function stepFrame(motion,action,p,delta){
    const {pan,duration}=motion,span=duration-pan;
    const count=4*action.steps;
    const u=clamp((p*duration-pan)/span);
    const s=(Math.round(travel(u)*count)+delta)/count;
    if(s<=0||s>=1)return clamp(s);
    const d=Math.min(s,1-s)*(1-ramp);
    const time=d<ramp/2?Math.sqrt(2*ramp*d):d+ramp/2;
    return (pan+span*(s<.5?time:1-time))/duration;
  }
  function stride(track,u,s=travel(u)){
    const {action,a,b}=track,{steps,bend,op,sign}=action;
    const running=op==='run';
    const n=s*steps;
    const f=fraction(action,s),p=point(a,b,bend,f);
    const h=Math.abs(a.h);
    // Each leg owns alternate ground marks. During stance the shoe's world
    // position is fixed. The other shoe swings between two such marks.
    const at=i=>point(a,b,bend,fraction(action,i/steps));
    function foot(side){
      const index=2*Math.floor((n-side)/2)+side;
      const low=Math.max(0,index),high=Math.min(steps,index+2);
      const hold=running?.32:.51;
      const start=index<0?0:index+hold,end=index+2>steps?steps:index+2-hold;
      const v=clamp((n-start)/(end-start));
      const l=at(low),r=at(high);
      const lift=Math.sin(Math.PI*v);
      const x=mix(l.x,r.x,ease(v))-(running?sign*h*.082*Math.sin(2*Math.PI*v):0);
      const y=mix(l.y,r.y,ease(v));
      return {x,y,lift,phase:v,planted:v===0||v===1};
    }
    const feet=[foot(0),foot(1)];
    const cycle=Math.sin(n*Math.PI);
    // The drawn feet and the root advance on the SAME exposure. Never
    // translate a held cel between two footfalls. Keep the continuous
    // coordinates for stage logic, path clearance and other attachments.
    const rate=4;
    const sample=Math.round(n*rate)/rate,tick=sample*4;
    const drawing={...at(sample),h,plant:at(Math.round(sample)).x,
      tick,rest:tick===0||tick===steps*4,
      maxShift:Math.min(h*.03,Math.abs(b.x-a.x)/(steps*10))};
    return {...p,h,n,drawing,dx:b.x-a.x,dy:b.y-a.y,feet,cycle,air:!feet.some(f=>f.planted),running,sign,
      strength:ease(clamp(Math.min(u,1-u)*6)),axis:action.axis,rig:action.rig,op};
  }

  // Read the *same* stride length for existing theatre tracks. The scene
  // director still owns their timing, camera, entrances and collision lanes.
  function stepsFor(track){
    const {a,b,lane,beat}=track;
    const h=(Math.abs(a.h||98)+Math.abs(b.h||98))/2;
    const arc=arcTable(a,b,lane),distance=arc.at(-1);
    const run=distance*1000/(beat.end-beat.start)>h*2.25;
    const child=b.k==='mugi'||b.k==='child';
    const profile=child?profiles.child:track.extra!==undefined?{run:.48,walk:.33}:profiles.hero;
    const op=run?'run':'walk';
    const steps=Math.max(1,Math.round(distance/(h*profile[op])));
    return {steps,op,arc,distance,bend:lane,sign:b.x<a.x?-1:1,
      axis:'side',rig:child?'child':null};
  }
  function sheetStride(track,t,u){
    const {a,b,strides}=track,dx=b.x-a.x,dy=b.y-a.y;
    const {arc,distance,steps,op}=strides;
    const dir=Math.abs(dy)>Math.abs(dx)?dy>0?'down':'up':dx<0?'left':'right';
    const i=t*(arc.length-1),j=Math.min(arc.length-2,Math.floor(i));
    const s=mix(arc[j],arc[j+1],i-j)/distance;
    const horizontal=Math.abs(dx)>=Math.abs(dy);
    const gait=strides.rig==='child'&&horizontal?stride({a,b,action:strides},u,s):null;
    const n=Math.round(s*steps*4)/4;
    const advance=fraction(strides,n/steps);
    const transit={...point(a,b,track.lane,advance),n,dir,
      h:mix(Math.abs(a.h||98),Math.abs(b.h||98),advance)};
    return {dir,n:s*steps,running:op==='run',gait,transit};
  }
  // Resolve the same body drawing and contact tick as a party attack. The
  // target remains a stage actor. Rehearsals never consume HP or award XP.
  function strike(index,a,b,p,contact,pose=index===0?31:index-1){
    const clip=AttackData[pose];
    const gate=contact??clip.contact/120;
    const tick=Math.min(119,Math.floor(p<gate?clip.contact*p/gate:
      clip.contact+(120-clip.contact)*(p-gate)/(1-gate)));
    const frame=clip.starts.findLastIndex(t=>t<=tick);
    const [dx,dy]=clip.offset[tick],reach=clip.offset[clip.contact][0];
    const sign=b.x<a.x?-1:1,scale=Math.abs(a.h||98)/96;
    const progress=reach?clamp(dx/reach):p<gate?ease(p/gate):ease((1-p)/(1-gate));
    const x=b.x-sign*(clip.reach*scale+Math.abs(b.h||98)*.15);
    const y=b.y+clip.height*scale-Math.abs(b.h||98)*.5;
    return {pose,frame,tick,sign,scale,gate,
      x:mix(a.x,x,progress)+sign*(dx-progress*reach)*scale,
      y:mix(a.y,y,progress)+dy*scale,
      impact:Math.sin(Math.PI*clamp((p-gate)/.2))};
  }

  // Timed exposures for a short performance. The actor may be staying on
  // the same mark. Facing and drawing changes are independent of distance.
  const combatTimes={
    brace:[0,.11,.23,.35,.48,.61,.74,.87],
    lunge:[0,.08,.16,.23,.30,.38,.45,.52,.59,.66,.74,.84],
    recoil:[0,.07,.14,.22,.33,.46,.62,.79]
  };
  function combatFrame(kind,p){
    const times=combatTimes[kind];
    const index=Math.max(0,times.findLastIndex(t=>t<=p+1e-8));
    return {index,count:times.length};
  }
  function advanceCombat(kind,p,delta){
    const times=combatTimes[kind],i=combatFrame(kind,p).index+delta;
    return i<=0?0:i>=times.length-1?1:times[i];
  }
  // Only a compiled action moves an actor. A stage or pose change is a new
  // drawing at a fixed mark. Item transfers interpolate only the prop.
  function plan(step,before,after,reduced){
    const duration=step.ms||step.effectMs||step.reaction?.ms||step.emotion?.ms||0;
    if(reduced||!step.action)return {duration,fixed:true};
    const actions=step.actions||[step.action],tracks={};
    const beat={keys:actions.map(a=>a.id),start:0,end:duration};
    for(const action of actions){
      const {id}=action;
      tracks[id]={beat,action,a:before.cast[id],b:after.cast[id]};
    }
    return {fixed:true,duration,pan:0,beats:[beat],tracks};
  }
  function sample(track,u){
    const {a,b,action}=track;
    if(u===0||u===1){
      const unit=u?b:a;
      return {x:unit.x,y:unit.y,p:u,unit,alpha:1,dx:b.x-a.x,walking:false,gait:null};
    }
    if(action.op==='face'){
      const unit=!IdleSprites.canFace(b.k)?(u<.5?a:b):{...b,dir:turn(facing(a),facing(b),u)};
      return {unit,x:b.x,y:b.y,p:u,alpha:1,walking:false,dx:0};
    }
    const gait=action.steps?stride(track,u):null;
    let f=ease(u);
    if(action.op==='lunge')f=u<.23?-.12*ease(u/.23):-.12+1.12*ease(clamp((u-.23)/.49));
    if(action.op==='recoil')f=1-(1-u)**3;
    const pos=gait||point(a,b,0,f);
    if(action.row!=null&&action.op!=='brace'){
      // A stationary hit still shifts weight and returns to the exact mark.
      const extent=Math.abs(b.h),room=Math.max(0,extent*.17-Math.hypot(b.x-a.x,b.y-a.y));
      const sign=action.dir==='left'?-1:1;
      const peak=action.op==='lunge'?.68:.32;
      const reach=u<peak?ease(u/peak):ease((1-u)/(1-peak));
      const offset=room*reach*(action.op==='lunge'?1:-1);
      if(action.dir==='up'||action.dir==='down')pos.y+=action.dir==='up'?-offset:offset;
      else pos.x+=sign*offset;
    }
    return {x:pos.x,y:pos.y,p:u,unit:b,alpha:1,dx:b.x-a.x,
      walking:!!gait,gait};
  }
  return {emotions,emotion,supporting,supportingSlot,sheets,idleProfile,idleAt,costumeTime,gestures,poseSlot,gesture,gestureIndex,gestureFrame,restCel,
    compile,plan,sample,stepFrame,combatFrame,advanceCombat,castIndex,directions,facing,turn,stepsFor,sheetStride,strike};
})();

// Registered, image-generated whole cels. The sheet index describes a costume,
// not a person. The clock/phase comes from the instance even for identical NPCs.
const IdleSprites=(()=>{
  const tile=144,feet=140,extent=134;
  const rear=Array.from({length:16},(_,i)=>'rearIdle'+i);
  const names=Array.from({length:16},(_,i)=>'idleCast'+i).concat(rear,'quietMouth');
  const enemyRows={normal:128,control:129,king:130,boss:130,shiro:131,invader:132,
    punk:133,tanuki:134,alien:135,drone:136,broken:137,little:138,pal:139,puddle:140,swollen:141};
  const enemyList=['normal','control','king',null,null,'shiro','invader','punk','tanuki','alien',
    'drone','broken','little','pal',null,null,null,'puddle','swollen'];
  const sequence=[0,1,2,3,4,3,2,1];
  const leadRow=slot=>[0,2,31,1][slot]??slot-1;
  // Avoid requesting a simultaneous full-resolution decode for every atlas.
  // The browser can then evict and reload an unused sheet on small devices.
  function loadSheet(img,url){
    if(!img.addEventListener){img.src=url;return img.decode()}
    return new Promise((resolve,reject)=>{
      img.onload=resolve;
      img.onerror=()=>reject(Error('Sprite load failed: '+url.slice(0,100)));
      img.src=url;
    });
  }
  function sheetKeys(){
    return Object.fromEntries(names.map(key=>[key,key]));
  }
  function resolve(key,festival=false){
    if(['hero','pro','guard','look','question','westStep'].includes(key))return 0;
    if(key==='cell'||key==='handset')return 146;
    if(key==='akane')return 2;
    if(key==='emi')return 10;
    if(key==='child'||(festival&&key==='mugi'))return 31;
    if(/^([bw])([0-9]|[12]\d|30)$/.test(key))return Number(key.slice(1));
    if(/^e\d+$/.test(key))return enemyRows[enemyList[Number(key.slice(1))]];
    if(/^q(\d|1\d|2[0-3])$/.test(key))return 104+Number(key.slice(1));
    const extra=ScenarioMotion.supportingSlot(key,festival);
    if(extra!==undefined)return 32+extra;
    return enemyRows[key];
  }
  function canFace(key){
    const row=resolve(key,true);
    return Number.isInteger(row)&&row>=0&&row<142;
  }
  function frame(idle,battle=false){
    const u=battle?idle.fightPhase:idle.phase;
    // Ease at the two ends without an extra duplicate cel on the return.
    const half=u<.5?0:4,t=u*2%1;
    return sequence[half+(t<.31?0:t<.56?1:t<.77?2:3)];
  }
  // Slots 142..144 were combined drawings. Never select those cells.
  const held={bow:145,phone:146};
  // storyMeet shows 194 source pixels standing, 155 at the end of the
  // bow. Its matching held cel is packed at 129 pixels, already bent over.
  const bowExtent=129*194/155;
  // Only these front-facing cels have an open mouth in the base drawing.
  // The patches share their column and transform, with a local origin of (52,32).
  const mouthRows=new Map([
    [resolve('shout'),{idle:0,walk:2,run:3,pose:6}],
    [enemyRows.punk,{idle:1,walk:4,run:5}]
  ]);
  function closeMouth(g,assets,cell,mode,x,y){
    const strip=mouthRows.get(cell.row)?.[mode];
    if(strip==null||!assets.quietMouth||mode==='pose'&&cell.col>=6)return;
    g.drawImage(assets.quietMouth,64*cell.col,80*strip,64,80,x+52,y+32,64,80);
  }
  function source(row,idle,battle=false,back=false){
    if(!idle||!Number.isInteger(row)||row<0||row>146||row>=142&&row<=144)return;
    // The original 31 normal backs share space with the prop poses.
    // Their new battle backs occupy two half-rows per line on pages 14–15.
    // For the rest, each line holds normal and battle backs side by side.
    if(back&&row<142&&(row>=31||battle)){
      const original=row<31;
      const line=original?row>>1:row-31;
      const key=rear[(original?14:0)+(line>>3)];
      const col=frame(idle,battle)+5*(original?row%2:Number(battle));
      return {key,x:col*tile,y:(line%8)*tile,col,row};
    }
    const halfRow=row>=142?31+row-142:back&&row<=30?row:null;
    const line=halfRow==null?row:142+(halfRow>>1);
    const fight=halfRow==null&&battle;
    const col=frame(idle,fight)+(halfRow==null?(fight?5:0):halfRow%2*5);
    const mouthOpen=!!idle.mouthOpen&&mouthRows.has(row);
    return {key:names[Math.floor(line/10)],x:col*tile,y:(line%10)*tile,col,row,mouthOpen};
  }
  function draw(g,assets,row,idle,x,y,h,left=false,battle=false,back=false,shadow=true){
    const cell=source(row,idle,battle,back);
    if(!cell||!assets[cell.key])return false;
    const size=Math.abs(h)/(row===held.bow?bowExtent:extent);
    g.save();
    g.translate(Math.round(x),Math.round(y));
    const nativeLeft=(row>=128&&row<=130)||(row>=137&&row<=139);
    g.scale(!back&&!!left!==nativeLeft?-size:size,size);
    if(shadow){
      g.fillStyle='#17112659';g.beginPath();
      g.ellipse(0,-1,battle?42:31,6,0,0,Math.PI*2);g.fill();
    }
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(assets[cell.key],cell.x,cell.y,tile,tile,-tile/2,-feet,tile,tile);
    if(!back&&!cell.mouthOpen)closeMouth(g,assets,cell,'idle',-tile/2,-feet);
    g.restore();
    return true;
  }
  return {names,held,loadSheet,sheetKeys,leadRow,enemyRows,resolve,canFace,frame,source,draw,closeMouth};
})();

// Each costume keeps its IdleSprites number. Two strips per costume:
// contact / load / pass / reach, followed by the opposite leg.
const GaitSprites=(()=>{
  const rear=Array.from({length:14},(_,i)=>'rearGait'+i);
  const names=Array.from({length:22},(_,i)=>'gaitCast'+i).concat(rear);
  const sheetKeys=()=>Object.fromEntries(names.map(name=>[name,name]));
  function source(row,tick,running=false,back=false){
    if(!Number.isInteger(row)||row<0||row>=142)return;
    const extra=back&&row>=31;
    const line=extra?row-31:back?142+row:row;
    const col=(Math.floor(tick)%8+8)%8;
    return {key:(extra?rear:names)[line>>3],x:128*col,y:128*(2*(line%8)+Number(running)),col,row};
  }
  // Fractional exposure is retained when Shift changes the stride length.
  function advance(tick,distance,height,running){
    return ((tick??2)+4*distance/(height*(running?.61:.48)))%8;
  }
  function draw(g,assets,row,tick,x,y,h,left=false,running=false,back=false,shadow=true){
    const cell=source(row,tick,running,back);
    if(!cell||!assets[cell.key])return false;
    const size=Math.abs(h)/119;
    const air=running&&cell.col%4===3;
    g.save();
    g.translate(Math.round(x),Math.round(y));
    g.scale(!back&&left?-size:size,size);
    if(shadow){
      g.fillStyle=air?'#17112640':'#17112659';
      g.beginPath();g.ellipse(0,-1,air?22:28,5,0,0,Math.PI*2);g.fill();
    }
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(assets[cell.key],cell.x,cell.y,128,128,-64,-124,128,128);
    if(!back)IdleSprites.closeMouth(g,assets,cell,running?'run':'walk',-64,-124);
    g.restore();
    return true;
  }
  return {names,sheetKeys,source,advance,draw};
})();

// The same roster index is used for standing, walking and changing posture.
// Columns are whole figures registered to a common ground line. A horizontal
// figure keeps its own proportions. Its bounding box never sets the scale.
const ActorPoses=(()=>{
  const names=Array.from({length:18},(_,i)=>'poseCast'+i);
  const sheetKeys=()=>Object.fromEntries(names.map(k=>[k,k]));
  const duration={nod:440,bow:930,fall:780,down:1,sleep:1,rise:950,wake:1170};
  const labels={nod:'うなずく',bow:'お辞儀',fall:'倒れる',down:'倒れている',sleep:'眠っている',rise:'立ち上がる',wake:'起きる'};
  const held={fall:'down',down:'down',sleep:'sleep'};
  const clips={
    nod:[0,1,1,0],bow:[0,1,2,2,2,2,1,0],
    fall:[0,3,3,4,4,5,6,6,7],down:[7],
    rise:[7,6,5,5,4,4,3,0],wake:[8,8,7,6,5,5,4,4,3,0]
  };
  function source(row,kind,p,idle){
    if(!Number.isInteger(row)||row<0||row>=142||!Object.hasOwn(duration,kind))return;
    if(p>=1&&!held[kind])return; // resume the existing live clock
    const sequence=clips[kind];
    const col=kind==='sleep'?8+Number(!!idle&&IdleSprites.frame(idle)>=3):
      sequence[Math.min(sequence.length-1,Math.floor(Math.max(0,p)*sequence.length))];
    return {key:names[row>>3],x:col*144,y:(row%8)*144,col,row};
  }
  function draw(g,assets,row,kind,p,idle,x,y,h,left){
    const cell=source(row,kind,p,idle);
    if(!cell||!assets[cell.key])return false;
    const size=Math.abs(h)/134;
    g.save();g.translate(Math.round(x),Math.round(y));
    g.scale(left?-size:size,size);
    g.fillStyle='#17112659';g.beginPath();
    g.ellipse(0,-1,cell.col>=6?59:cell.col>=4?40:31,6,0,0,Math.PI*2);g.fill();
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(assets[cell.key],cell.x,cell.y,144,144,-72,-140,144,144);
    IdleSprites.closeMouth(g,assets,cell,'pose',-72,-140);
    g.restore();
    return true;
  }
  return {names,sheetKeys,duration,labels,held,source,draw};
})();

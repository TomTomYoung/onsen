'use strict';
// Four complete master drawings per action. Timing, playback exposures and
// artwork addresses are independent. Nothing here owns a scene or a cue.
const SpriteCycles=(()=>{
  const defaults=Object.freeze({frameCount:4,durationMs:800,individual:true});
  let settings=defaults;
  const storageKey='onsen.spriteCycles.v1';
  function configure(changes={},persist=true){
    const {frameCount,durationMs,individual}={...settings,...changes};
    if(!Number.isInteger(frameCount)||frameCount<1||frameCount>64||
       !Number.isInteger(durationMs)||durationMs<100||durationMs>60000||
       typeof individual!=='boolean')throw RangeError('コマ数は1～64、総時間は100～60000 ms の整数で指定してください。');
    settings=Object.freeze({frameCount,durationMs,individual});
    if(persist)try{localStorage.setItem(storageKey,JSON.stringify(settings))}catch{}
    return settings;
  }
  function restore(value){try{configure(value?JSON.parse(value):defaults,false)}catch{}}
  try{restore(localStorage.getItem(storageKey))}catch{}
  if(typeof window!=='undefined'&&window.addEventListener)
    window.addEventListener('storage',e=>{if(e.key===storageKey)restore(e.newValue)});
  const keys=Object.freeze(['normal','battle','back','battleBack','walk','run','walkBack','runBack',
    'nod','bow','fall','rise','sleep','wake','crouch','inspectGround','takeOut','angry','scared','handsUp',
    'startled','stepBack','brace','lunge','strike','recoil']);
  // One reference dimension per costume, shared by every pose and gait.
  // Written with the atlases by tools/build-cycles.cjs.
  const extents=[300,129.92,132.9,128.64,127.3,125.82,131.75,123.37,123.02,121.03,125.35,128.72,123.37,125.42,130.76,132.83,126.37,129.53,131.73,128.12,130.78,131.75,125.07,125.21,127.3,128.55,131.67,129.75,131.73,132.85,121.24,131.71,123.69,121.41,120.42,105.29,124.82,131.15,115.49,128.42,122.61,112.8,128.26,130.09,123.83,127.25,129.21,124.63,121.12,124.36,116.2,132.15,127.44,128.38,119.99,125.91,113.25,126.01,118.79,110.51,126.95,119.61,126.68,120.69,124.95,123.06,128.53,119.4,125.07,101.87,122.83,118.09,124.88,118.71,130.35,120.04,131.11,125.57,125.24,127.87,128.38,130.2,125.51,127.35,130.3,127.3,129.04,132.1,128.38,128.42,119.02,115.19,123.69,114.98,129.28,127.15,132.09,131.07,133.09,122.68,128.17,116.71,122.39,118.73,111.38,121.49,115.26,120.42,107.56,133.08,125.51,107.9,108.09,102.1,114.48,119.21,121.9,113.54,121.24,116.95,99.19,112.44,117.25,124.15,107.02,127.75,107.37,116.41,119.51,116.08,118.9,129.94,122.46,121.12,112.45,121.82,127.67,111.96,114.32,119.11,122.11,110.46];
  const actExtents=[300,131.95,131.09,130.62,130.68,132.88,131.8,127.3,126.31,130.59,127.62,126.56,124.5,131.92,134,131.84,133.02,134,134,131.73,130.76,128.68,134,134,134,134,121.38,134,130.86,131.87,129.75,131.92,125.13,123.87,132.92,127.1,132.88,131.82,131.79,132.9,134,130.91,132.78,134,129.91,132.82,130.12,127.1,112,132.9,125.35,130.81,132.96,129.61,128.6,123.92,106.44,130.91,118.58,120.21,120.26,130.76,119.85,125.82,119.68,118.89,114.86,132.96,116.44,101.59,115.42,111.23,125.84,132.93,124.07,131.82,132.94,131.79,132.91,127.2,123.92,120.06,127.77,130.93,130.5,134,130.76,132.89,118.35,115.68,107.39,108.39,126.89,111.19,131.73,131.73,134,132.92,130.95,113.24,110.7,100.95,103.42,129.18,110.57,119.79,119.57,123.61,118.66,126,125.94,101.81,115.68,112.84,116.77,116.77,119.22,118.69,114.74,118.81,100.01,121.99,120.37,126.18,121.73,119.54,115.33,129.38,108.6,111.05,121.63,122.21,108.7,131.98,116.43,122.55,130.68,120.7,119.84,105.1,113.9,115.01];
  const offsets={stepBack:[55,32,0,-55],lunge:[-55,-61,-28,4],strike:[-35,-48,8,-27],recoil:[27,9,-17,-28]};
  const index=p=>Math.min(settings.frameCount-1,Math.floor(Math.max(0,p)*settings.frameCount+1e-8));
  function drawing(p,loop=true){
    const i=index(p),n=settings.frameCount;
    // Decimate a loop without duplicating its seam. One-shots reach their last pose.
    return loop?Math.floor(4*i/n):n===1?3:Math.round(3*i/(n-1));
  }
  function cell(row,kind,col){
    const k=keys.indexOf(kind);
    if(!Number.isInteger(row)||row<0||row>=142||!Number.isInteger(col)||col<0||col>3||
       k<0||k>=14&&k<20&&row>=32)return;
    if(row===0)return {row,kind,col,key:'cycleHero'+(k>>2),x:360*col,y:320*(k%4),
      w:360,h:320,feet:310,extent:300,offset:offsets[kind]?.[col]||0};
    const [group,start,count,w]=k<4?['Idle',0,4,144]:k<8?['Gait',4,4,128]:
      k<14?['Pose',8,6,144]:k<20?['Lead',14,6,144]:['Act',20,6,144];
    const a=k-start;
    return {row,kind,col,key:'cycle'+group+(row>>3),x:w*((a%2)*4+col),
      y:w*((row%8)*(count/2)+(a>>1)),w,h:w,feet:w-4,extent:k>=20?actExtents[row]:extents[row]*(w===128?119/134:1),offset:0};
  }
  function draw(g,assets,c,x,y,height,left=false,shadow=31){
    if(!c||!assets[c.key])return false;
    const size=Math.abs(height)/c.extent,dx=-c.w/2-c.offset,dy=-c.feet;
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(left?-size:size,size);
    if(shadow){
      const z=c.extent/134;
      g.fillStyle='#17112659';g.beginPath();g.ellipse(0,-z,shadow*z,6*z,0,0,Math.PI*2);g.fill();
    }
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(assets[c.key],c.x,c.y,c.w,c.h,dx,dy,c.w,c.h);
    g.restore();
    return true;
  }
  return Object.freeze({get settings(){return settings},get frameCount(){return settings.frameCount},
    get durationMs(){return settings.durationMs},get frameMs(){return settings.durationMs/settings.frameCount},
    defaults,configure,reset:()=>configure(defaults),keys,index,drawing,cell,draw});
})();
globalThis.OnsenMotion=SpriteCycles;
// Compile an action once, outside the renderer. The same frame can then be
// sampled in either direction, with no per-sprite timers or playback history.
const ScenarioMotion=(()=>{
  // A pose is a sequence of complete drawings, never a tween of the torso.
  // Logical row 6 returns to the same actor-specific idle clock.
  const gestures={
    crouch:      {row:0,label:'しゃがむ'},
    inspectGround:{row:1,label:'地面を調べる'},
    takeOut:     {row:2,label:'物を取り出す'},
    angry:       {row:3,label:'憤る'},
    scared:      {row:4,label:'おびえる'},
    handsUp:     {row:5,label:'お手上げ'},
    idle:        {row:6,label:'待機'}
  };
  // Short punctuation is faster than a reaction that reads in several beats.
  const emotions={
    surprise:['驚き',900],question:['疑問',1120],sweat:['焦り',1060],
    anger:['怒り',1080],joy:['喜び',1220],sadness:['悲しみ',1480],
    confusion:['困惑',1260],exasperation:['呆れ',1460],blush:['照れ',1260],
    fear:['恐怖',1100],idea:['ひらめき',1100],heart:['ハート',1320],
    rays:['強調線',800],note:['音符',1120],interrobang:['驚きと疑問',1060],
    notice:['気づき',900],sparkle:['きらめき',1100],brokenHeart:['失恋',1320],
    up:['上向き',960],down:['下向き',960],splashes:['飛び汗',900],gloom:['青ざめ',1200],
    skull:['ドクロ',1280],stars:['星二つ',1100],circle:['マル',960],cross:['バツ',960],
    puff:['鼻息',900],dismay:['もやもや',1240],flame:['炎',1160],shock:['電撃',800],
    thumbsUp:['いいね',1040],impact:['衝撃',760],shootingStar:['流れ星',960],
    speech:['吹き出し',1100],thought:['考え中',1260],burst:['叫び枠',900],
    ...Object.fromEntries(Array.from({length:10},(_,i)=>['number'+(i+1),['数字 '+(i+1),1000]]))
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
      const cadence=()=>['hero','w0','sample0','party0','-1'].includes(key)?1:.96+next()*.08;
      const normal=cadence(),fight=cadence();
      const period=factor=>SpriteCycles.durationMs*(SpriteCycles.settings.individual?factor:1);
      idleProfiles.set(key,Object.freeze({breath:2250+next()*1500,blink:3150+next()*2860,
        shift:4130+next()*2400,chest:next(),eyes:next(),weight:next(),
        get period(){return period(normal)},get fightPeriod(){return period(fight)},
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
  function gestureCel({kind,from},p){
    const col=SpriteCycles.drawing(p,false);
    if(kind!=='idle')return gestures[kind].row*4+col;
    if(from==='idle')return 24+col;
    return SpriteCycles.index(p)===SpriteCycles.frameCount-1?24:gestures[from].row*4+3-col;
  }
  function gesture(id,rig,kind,from='idle',hold=true){
    const {frameCount,frameMs,durationMs:total}=SpriteCycles;
    const frames=Array.from({length:frameCount},(_,i)=>{
      const cel=gestureCel({kind,from},i/frameCount);
      return {cel,ms:frameMs,end:(i+1)*frameMs};
    });
    return {id,slot:poseSlot(rig),kind,from,frames,total,hold};
  }
  function gestureIndex(g,p){return SpriteCycles.index(p)}
  function gestureFrame(g,p,d){
    const i=gestureIndex(g,p)+d;
    if(i<=0)return 0;
    return Math.min(1,(i+.5)/SpriteCycles.frameCount);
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
    const duration=ms??(op==='stepBack'?SpriteCycles.durationMs:op==='run'?steps*176+135:steps*410+80);
    if(!Number.isFinite(duration)||duration<(op==='stepBack'?100:steps*80+60))fail('too little time for '+steps+' steps');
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
  // A camera pan never consumes the actor's first exposure.
  function stepFrame(motion,action,p,delta){
    const {pan=0,duration}=motion;
    const unit=action.op==='stepBack'?(duration-pan)/SpriteCycles.frameCount:SpriteCycles.frameMs;
    const i=Math.floor((p*duration-pan)/unit+1e-6);
    return i+delta<=0?0:clamp((pan+(i+delta+.5)*unit)/duration);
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
    // The ground path stays continuous. Only the complete drawings are quantized.
    const elapsed=u*(track.beat.end-track.beat.start);
    const tick=op==='stepBack'?u*4:GaitSprites.tick(elapsed);
    const drawing={...p,h,plant:at(Math.round(n)).x,tick,rest:u===0||u===1};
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
    const gait=strides.rig==='child'&&horizontal?stride({a,b,beat:track.beat,action:strides},u,s):null;
    const n=s*steps;
    const advance=fraction(strides,n/steps);
    const transit={...point(a,b,track.lane,advance),n,dir,tick:GaitSprites.tick(u*(track.beat.end-track.beat.start)),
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
    return {pose,frame,tick,sign,scale,gate,slot:index,col:SpriteCycles.drawing(p,false),
      x:mix(a.x,x,progress)+sign*(dx-progress*reach)*scale,
      y:mix(a.y,y,progress)+dy*scale,
      impact:Math.sin(Math.PI*clamp((p-gate)/.2))};
  }

  // Timed exposures for a short performance. The actor may be staying on
  // the same mark. Facing and drawing changes are independent of distance.
  function combatFrame(kind,p){
    return {index:SpriteCycles.index(p),count:SpriteCycles.frameCount,col:SpriteCycles.drawing(p,false)};
  }
  function advanceCombat(kind,p,delta){
    const n=SpriteCycles.frameCount;
    const i=SpriteCycles.index(p);
    return i+delta<=0?0:i+delta>=n-1?1:(i+delta+.5)/n;
  }
  // Only a compiled action moves an actor. A stage or pose change is a new
  // drawing at a fixed mark. Item transfers interpolate only the prop.
  function plan(step,before,after,reduced){
    const duration=Math.max(step.ms||0,step.reaction?.ms||0,step.emotion?.ms||0,step.effectMs||0);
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
  return {emotions,emotion,supporting,supportingSlot,sheets,idleProfile,idleAt,costumeTime,gestures,poseSlot,gesture,gestureCel,gestureIndex,gestureFrame,restCel,
    compile,plan,sample,stepFrame,combatFrame,advanceCombat,castIndex,directions,facing,turn,stepsFor,sheetStride,strike};
})();

// Registered, image-generated whole cels. The sheet index describes a costume,
// not a person. The clock/phase comes from the instance even for identical NPCs.
const IdleSprites=(()=>{
  // Japanese names in the same row order as the supporting and enemy sheets.
  const extras=[
    '組員 黒服 ゾンビ 大男 警官 シャツの男 剣士 不良少年',
    'おばあさん おじいさん 看護師 作業員 女子生徒 園児 男児 喪服の女性',
    '鬼 河童 クマのぬいぐるみ 福の神 怪盗 騎士 吸血鬼 狼男',
    '犬 アイドル ロボット 人食い花 骸骨 幽霊 魔人 魔女',
    'レスラー 力士 歌舞伎役者 甲冑武者 侍 僧侶 忍者 ゴリラ',
    '医師 捜査官 料理人 大臣 歌手 警備員 役者 魚人',
    '戦闘員 作業服の男 男Ｂ 母親 父親 男の子 女の子 露店の店主',
    'カニ怪人 魚怪人 ノコギリ怪人 首領 コウモリ怪人 タコ怪人 黄色い服の子 仮面の女',
    '少年 バットの少年 カブトムシ怪人 カニ変身 魚変身 イノシシ ヘビ 鎖の男'
  ].join(' ').split(' ');
  const enemies=[...'野良犬 凶暴カラス ニホンザル スズメバチの群れ イノシシ 不良中学生 不法投棄業者 巨大サワガニ ヤマビル 毒マムシ オオサンショウウオ ツキノワグマ 密漁団 円盤の偵察機 温泉ザル 大ムカデ 硫黄スライム 暴走した猿 円盤の警備機 円盤の修理機 円盤の重警備機 山の大将 滝壺の主 半グレ'.split(' '),
    ...'巨人 操られた巨人 大王 史郎 宇宙人 チンピラ 手ぬぐいタヌキ 円盤 偵察機 巨人・負傷 巨人・小型 巨人・仲間 スライム スライム・膨張'.split(' ')];
  const names=Array.from({length:18},(_,i)=>'cycleIdle'+i)
    .concat(Array.from({length:7},(_,i)=>'cycleHero'+i),'cycleHeld','cycleShout','cycleCry');
  const enemyRows={normal:128,control:129,king:130,boss:130,shiro:131,invader:132,
    punk:133,tanuki:134,alien:135,drone:136,broken:137,little:138,pal:139,puddle:140,swollen:141};
  const enemyList=['normal','control','king',null,null,'shiro','invader','punk','tanuki','alien',
    'drone','broken','little','pal',null,null,null,'puddle','swollen'];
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
  // The editor, episodes and festival can request the same large page while
  // another loader is still waiting. Share its Image and bound concurrent reads.
  const pending=[],shared=new Map();
  let active=0;
  function pump(){
    while(pending.length&&active<6){
      const {name,url,resolve,reject}=pending.shift();
      active++;
      const image=new Image();
      loadSheet(image,url).then(()=>resolve(image),error=>{
        shared.delete(name);
        reject(error);
      }).finally(()=>{active--;pump()});
    }
  }
  function request(name,url){
    if(!shared.has(name)){
      shared.set(name,new Promise((resolve,reject)=>pending.push({name,url,resolve,reject})));
      pump();
    }
    return shared.get(name);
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
    return SpriteCycles.drawing((battle?idle.fightPhase:idle.phase)||0);
  }
  // Separate four-frame actions for a sustained bow and a phone in hand.
  const held={bow:145,phone:146};
  const heldExtents=[122.01,134];
  // The raised hands, flexing knees and shoulders belong to the same four full-body drawings.
  function cryCell(col){
    return {row:31,kind:'cryOut',key:'cycleCry',col,x:(col%2)*627,y:(col>>1)*627,
      w:627,h:627,feet:604,extent:577,offset:0};
  }
  function heldCell(line,col){
    return {key:'cycleHeld',row:line===3?held.phone:held.bow,col,
      x:144*col,y:144*line,w:144,h:144,feet:140,extent:heldExtents[line===3?1:0],offset:0};
  }
  const mouthRows=new Map([[resolve('shout',true),0],[enemyRows.punk,1]]);
  function source(row,idle,battle=false,back=false){
    if(!idle)return;
    const col=frame(idle,battle);
    if(row===held.bow||row===held.phone)return heldCell(row===held.phone?3:1,col);
    const cell=SpriteCycles.cell(row,back?battle?'battleBack':'back':battle?'battle':'normal',col);
    if(cell&&!back&&idle.mouthOpen&&mouthRows.has(row)){
      cell.key='cycleShout';
      cell.y=144*mouthRows.get(row);
      cell.mouthOpen=true;
    }
    return cell;
  }
  function draw(g,assets,row,idle,x,y,h,left=false,battle=false,back=false,shadow=true){
    return SpriteCycles.draw(g,assets,source(row,idle,battle,back),x,y,h,
      !back&&left,shadow&&(battle?42:31));
  }
  return {names,extras,enemies,held,heldCell,cryCell,loadSheet,request,sheetKeys,leadRow,enemyRows,resolve,canFace,frame,source,draw};
})();

// Continuous tick in [0,4) is a phase, never a drawing index stored on an actor.
const GaitSprites=(()=>{
  const names=Array.from({length:18},(_,i)=>'cycleGait'+i);
  const sheetKeys=()=>Object.fromEntries(names.map(name=>[name,name]));
  const tick=ms=>ms/SpriteCycles.durationMs*4%4;
  const advance=(previous,ms)=>((previous??0)+tick(ms))%4;
  function source(row,t,running=false,back=false){
    const phase=((t%4)+4)%4/4;
    const col=SpriteCycles.drawing(phase);
    const cell=SpriteCycles.cell(row,(running?'run':'walk')+(back?'Back':''),col);
    if(cell)cell.index=SpriteCycles.index(phase);
    return cell;
  }
  function draw(g,assets,row,t,x,y,h,left=false,running=false,back=false,shadow=true){
    const c=source(row,t,running,back);
    return SpriteCycles.draw(g,assets,c,x,y,h,!back&&left,
      shadow&&(running&&c?.col%2?24:31));
  }
  return {names,sheetKeys,source,tick,advance,draw};
})();

const ActorPoses=(()=>{
  const names=Array.from({length:18},(_,i)=>'cyclePose'+i).concat(Array.from({length:18},(_,i)=>'cycleAct'+i),Array.from({length:4},(_,i)=>'cycleLead'+i));
  const sheetKeys=()=>Object.fromEntries(names.map(k=>[k,k]));
  const labels={nod:'うなずく',bow:'お辞儀',fall:'倒れる',down:'倒れている',sleep:'眠っている',rise:'立ち上がる',wake:'起きる'};
  const duration={};
  for(const kind of Object.keys(labels))Object.defineProperty(duration,kind,
    {enumerable:true,get:()=>kind==='down'?1:SpriteCycles.durationMs});
  const held={fall:'down',down:'down',sleep:'sleep'};
  const shadows={fall:[31,40,40,59],rise:[59,40,40,31],sleep:[59,59,59,59],wake:[59,40,40,31]};
  function source(row,kind,p,idle){
    if(!Object.hasOwn(duration,kind)||p>=1&&!held[kind])return;
    const col=kind==='sleep'?SpriteCycles.drawing(idle?.phase??0):
      kind==='down'?3:SpriteCycles.drawing(p,false);
    return SpriteCycles.cell(row,kind==='down'?'fall':kind,col);
  }
  function draw(g,assets,row,kind,p,idle,x,y,h,left){
    const cell=source(row,kind,p,idle);
    return SpriteCycles.draw(g,assets,cell,x,y,h,left,shadows[cell?.kind]?.[cell?.col]??31);
  }
  return {names,sheetKeys,duration,labels,held,source,draw};
})();

'use strict';
// Compile an action once, outside the renderer. The same frame can then be
// sampled in either direction, with no per-sprite timers or playback history.
const ScenarioMotion=(()=>{
  const profiles={
    hero:  {idle:'hero', walk:.34,run:.54,stepBack:.43, directions:['side','up','down']},
    akane: {idle:'akane',walk:.34,run:.54,stepBack:.51, directions:['side','up','down']},
    child: {idle:'child',walk:.27,run:.46,directions:['side']},
    family:{idle:'family',walk:.18,directions:['up']},
    grunt: {idle:'flee',run:.43,directions:['side']},
    worker:{idle:'retreat',run:.37,directions:['down']}
  };
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>v*v*(3-2*v);
  const mix=(a,b,u)=>a+(b-a)*u;
  const point=(a,b,bend,f)=>({
    x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)+bend*4*f*(1-f)
  });
  const length=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);

  function compile(op,id,rig,from,mark,opts,fail){
    const model=Object.hasOwn(profiles,rig)&&profiles[rig];
    if(!model||!model[op])fail('no '+op+' animation for '+id);
    const {bend=0,face,pose=model.idle,ms}=opts;
    if(pose!==model.idle&&!(rig==='hero'&&pose==='look'))fail('unsupported stop pose '+pose);
    for(const k of Object.keys(opts))if(!['to','bend','face','pose','ms','cam','remove','sound','music'].includes(k))
      fail('unknown '+op+' option '+k);
    if(!Array.isArray(mark)||![2,3].includes(mark.length)||!mark.every(Number.isFinite)||
      mark[2]<=0||!Number.isFinite(bend))fail('invalid destination '+id);
    const [x,y,height=Math.abs(from[2])]=mark;
    const a={x:from[0],y:from[1]},b={x,y};
    const dx=x-a.x,dy=y-a.y,h=(height+Math.abs(from[2]))/2;
    if(!length(a,b))fail('empty route '+id);
    const axis=Math.abs(dy)>=Math.abs(dx)*.95?dy>0?'down':'up':'side';
    if(!model.directions.includes(axis))fail('no '+axis+' animation for '+id);
    if(axis!=='side'&&4*Math.abs(bend)>Math.abs(dy))fail('route reverses direction '+id);
    if(face!==undefined&&!['left','right'].includes(face))fail('invalid facing '+id);
    const left=face?face==='left':op==='stepBack'||!dx?from[2]<0:dx<0;
    const sign=dx<0?-1:1;
    // Invert arc length, so corners and detours do not change the cadence.
    const arc=[0],count=bend?32:1;
    let prev=a;
    for(let i=1;i<=count;i++){
      const next=point(a,b,bend,i/count);
      arc.push(arc.at(-1)+length(prev,next));prev=next;
    }
    const distance=arc.at(-1);
    if(op==='stepBack'&&distance>h*.64)fail('stepBack exceeds one step '+id);
    const steps=op==='stepBack'?1:Math.max(1,Math.round(distance/(h*model[op])));
    const duration=ms??(op==='stepBack'?470:steps*(op==='run'?176:285)+135);
    if(!Number.isFinite(duration)||duration<steps*80+60)fail('too little time for '+steps+' steps');
    return {pos:[x,y,left?-height:height,pose,0],duration,
      action:{op,id,rig,axis,sign,steps,distance,bend,arc}};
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
  function travel(t){
    const r=.15;
    if(t<r)return t*t/(2*r*(1-r));
    if(t>1-r)return 1-(1-t)*(1-t)/(2*r*(1-r));
    return (t-r/2)/(1-r);
  }
  function stride(track,u){
    const {action,a,b}=track,{steps,bend,op,sign}=action;
    const running=op==='run';
    const s=travel(u),n=s*steps;
    const f=fraction(action,s),p=point(a,b,bend,f);
    const h=mix(Math.abs(a.h),Math.abs(b.h),f);
    // Each leg owns alternate ground marks. During stance the shoe's world
    // position is fixed. The other shoe swings between two such marks.
    function foot(side){
      const index=2*Math.floor((n-side)/2)+side;
      const low=Math.max(0,index),high=Math.min(steps,index+2);
      const hold=running?.32:.51;
      const start=index<0?0:index+hold,end=index+2>steps?steps:index+2-hold;
      const v=clamp((n-start)/(end-start));
      const at=i=>point(a,b,bend,fraction(action,i/steps));
      const l=at(low),r=at(high);
      const lift=Math.sin(Math.PI*v);
      const x=mix(l.x,r.x,ease(v))-sign*h*(running?.082:.026)*Math.sin(2*Math.PI*v);
      const y=mix(l.y,r.y,ease(v));
      return {x,y,lift,phase:v,planted:v===0||v===1};
    }
    const feet=[foot(0),foot(1)];
    const cycle=Math.sin(n*Math.PI);
    return {...p,h,n,feet,cycle,air:!feet.some(f=>f.planted),running,sign,
      strength:ease(clamp(Math.min(u,1-u)*6)),axis:action.axis,rig:action.rig,op};
  }

  // Only a compiled action moves an actor. A stage or pose change is a new
  // drawing at a fixed mark. Item transfers interpolate only the prop.
  function plan(step,before,after,reduced){
    const duration=step.ms||0;
    if(reduced||!step.action)return {duration,fixed:true};
    const {action}=step,id=action.id;
    const pan=step.cam?240:0;
    const beat={keys:[id],start:pan,end:pan+duration};
    const track={beat,action,a:before.cast[id],b:after.cast[id]};
    return {fixed:true,duration:pan+duration,pan,beats:[beat],tracks:{[id]:track}};
  }
  function sample(track,u){
    const {a,b,action}=track;
    if(u===0||u===1){
      const unit=u?b:a;
      return {x:unit.x,y:unit.y,p:u,unit,alpha:1,dx:b.x-a.x,walking:false,gait:null};
    }
    const gait=action.steps?stride(track,u):null;
    let f=ease(u);
    if(action.op==='lunge')f=u<.24?-.12*ease(u/.24):-.12+1.12*ease((u-.24)/.76);
    if(action.op==='recoil')f=1-(1-u)**3;
    const pos=gait||point(a,b,0,f);
    return {x:pos.x,y:pos.y,p:u,unit:b,alpha:1,dx:b.x-a.x,
      walking:!!gait,gait};
  }
  return {compile,plan,sample};
})();

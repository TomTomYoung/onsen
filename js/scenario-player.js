'use strict';
// One cursor per playthrough. Both players consume the exact same compiled
// command and battle callbacks. Field travel, input and sound belong to the host.
const ScenarioPlayer=(()=>{
  const blank=()=>({cam:[480,259,1],cast:{}});
  const start=(ch=0)=>({ch,pos:0,frame:blank(),flags:{}});
  function frame(ch,prev,step){
    return {...AkaneArt.frame(ch,prev,step),world:step.world};
  }
  // Field coordinates describe the map. Sample the actual camera transform
  // once on takeover, so a face, pose or walk starts at the visible feet.
  const projections=new WeakMap();
  function mioTracks(scene){
    if(!projections.has(scene)){
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.canvas.width=960;ctx.canvas.height=456;
      const tracks={};
      MioArt.observe(()=>MioTheatre.preview(ctx,scene,{},6000,0),(id,x,y,h,d)=>{
        if(!h||!['-1','0'].includes(id))return;
        tracks[id==='-1'?'hero':'heroine']={x,y,h:d===3?-h:h,dir:['down','right','up','left'][d]};
      });
      projections.set(scene,tracks);
    }
    return projections.get(scene);
  }
  // The game and the editor use this same frame transition. A keyed cut
  // establishes a full stage. An action in an existing shot takes only the
  // named tracks, leaving the scene's own background and other actors intact.
  function compose(scene,k,ch,previous,step,reduced=false,settings=GameStory.settings){
    const reset=step.cut||step.layout||step.map||k===1&&(step.view||step.q&&!step.op);
    // Resume the native stage as soon as an inserted performance leaves it.
    // Do not discard native moves or task-specific decorations on later lines.
    if(previous.native&&!step.op&&!step.take&&!reset&&k>=3){
      const base=previous.native,cast={...base.cast};
      for(const [id,v] of Object.entries(previous.cast)){
        let code=id==='hero'?'H':id==='heroine'?'F':base.hidden[id]?.code||v.k;
        if(/^[HF]|^w\d+/.test(code)){
          const left=v.dir?v.dir==='left':v.h<0;
          code=code.replaceAll('-','')+(left?'-':'');
        }
        cast[id]={...base.hidden[id],code,k:code.replace(/[-*!^?+]/g,''),x:v.x,y:v.y,h:Math.abs(v.h),z:0,
          ...(v.posture?{posture:v.posture}:{})};
      }
      previous={...base,cast,cam:previous.cam};
    }
    const common=step.op||step.take||previous.shared&&!reset;
    let prev=previous,after;
    if(common){
      const overlay=k!==2&&!step.map&&!previous.shared;
      const base=overlay?previous:previous.native;
      const native=!step.map&&base?{...base,cast:{...base.cast},hidden:{...base.hidden}}:null;
      if(overlay||step.take){
        const cast=overlay?{}:{...previous.cast};
        for(const [id,[x,y,h,rig,a,dir]] of Object.entries(step.take||{})){
          if(cast[id])continue;
          const unit=native?.cast[id];
          cast[id]={x:unit?.x??x,y:unit?.y??y,h:unit?.h?Math.sign(h)*unit.h:h,k:rig,a,dir};
          if(native?.scene&&k===1&&['hero','heroine'].includes(id)){
            const point=mioTracks(native.scene)[id];
            if(!point)throw Error(id+' は画面にいません。s.enter で配置してください。');
            Object.assign(cast[id],point);
          }
          if(native){native.hidden[id]=unit||true;delete native.cast[id]}
        }
        prev={...previous,cast,cam:previous.cam||[480,228,1]};
      }
      if(k===1&&native&&step.cast&&step.take){
        const cast={...step.cast};
        for(const id of Object.keys(step.take)){
          const from=prev.cast[id],v=cast[id];
          if(!from||!v)continue;
          const fixed=['face','pose','strike'].includes(step.op);
          cast[id]={...v,h:Math.sign(v.h)*Math.abs(from.h),...(fixed?{x:from.x,y:from.y}:{})};
        }
        step={...step,cast};
      }
      if(native)for(const id of Object.keys(step.cast||{})){
        native.hidden[id]??=native.cast[id]||true;delete native.cast[id];
      }
      after={...frame(ch,prev,step),shared:true,place:step.place||prev.place||scene.title};
      if(native)after.native=native;
      if(!after.map&&!native)after.map='play';
    }else if(k===1){
      after={...MioTheatre.frame(previous,step),cast:{},cam:[480,228,1]};
    }else{
      step=EpisodeStage.direct(scene.stage,step);
      after=k===2?AkaneArt.frame(ch,prev,step):EpisodeArt.frame(scene,prev,step,settings.layouts);
    }
    if(step.place)after.place=step.place;
    if(step.map||step.cut||step.layout&&previous.shared)prev=after;
    const motion=k===1&&!common?{duration:step.ms||MioTheatre.hold(step,settings.holds)}:
      EpisodeStage.plan(scene.stage,step,prev,after,reduced,scene.staging||{},settings.staging);
    return {prev,frame:after,step:{...step,motion,ms:step.ms?motion.duration:step.ms}};
  }
  function drawShared(ctx,scene,k,beat,p,time,seconds,idle,settings=GameStory.settings){
    const {frame,prev,step}=beat,base=frame.native;
    ctx.clearRect(0,0,960,456);
    if(base&&k===1&&base.scene){
      const hidden=new Set();
      if(base.hidden.hero)hidden.add(-1);
      if(base.hidden.heroine)hidden.add(0);
      ctx.save();
      const u=EpisodeStage.view(step.motion,p),t=u*u*(3-2*u);
      const [x,y,z]=frame.cam.map((v,i)=>prev.cam[i]+(v-prev.cam[i])*t);
      const layer=mioLayer??=document.createElement('canvas');
      if(layer.width!==960){layer.width=960;layer.height=456}
      const pen=layer.getContext('2d');pen.reset();
      MioArt.without(hidden,()=>MioTheatre.preview(pen,base.scene,{},6000,idle));
      ctx.translate(480,228);ctx.scale(z,z);ctx.drawImage(layer,-x,-y);ctx.restore();
    }else if(base&&k>=3){
      const still={...base,cam:frame.cam};
      EpisodeArt.draw(ctx,EpisodeBooks[k],scene,still,{...still,cam:prev.cam},
        {motion:{duration:step.motion.duration,fixed:true}},p,time,null,idle,settings.layouts);
    }
    AkaneArt.draw(ctx,frame,prev,step,p,time,seconds,idle,!!base);
    EpisodeGames.draw(ctx,step,settings);
  }
  let mioLayer;
  function prepare(scene,run,reduced=false){
    const raw=scene.steps[run.pos];
    if(!raw||raw.visit)throw Error('Not a drawable cue: '+scene.stage+'/'+run.pos);
    const step=raw.task?EpisodeGames.view(raw,run):raw;
    if(!scene.scripted){
      const k=Scenario.definition(scene).person;
      const beat=compose(scene,k,run.ch,run.frame,step,reduced);
      run.frame=beat.frame;
      return {...beat,scene,person:k};
    }
    const before=run.frame;
    const after=run.frame=frame(run.ch,before,step);
    const prev=step.map?after:before;
    const motion=EpisodeStage.plan(scene.stage,step,prev,after,reduced);
    return {prev,frame:after,step:{...step,motion,ms:step.ms?motion.duration:step.ms}};
  }
  const test=(flag,flags)=>!flag||(flag[0]==='!'?!flags[flag.slice(1)]:!!flags[flag]);
  function advance(scene,run,step,index=0,linear=false){
    if(scene.steps[run.pos]?.cue!==step.cue)throw Error('Out of order: '+step.cue);
    if(step.options&&!step.options[index])throw Error('Invalid action: '+step.cue);
    if(step.task)step.act(index);
    else{
      const [,target,flag]=step.options?.[index]||[];
      if(flag)run.flags[flag]=true;
      if(step.record)EpisodeScenes.record(step.record,run);
      if(typeof target==='number')run.next=target-1;
      const dest=typeof target==='string'&&target||test(step.when,run.flags)&&step.to;
      if(dest&&!linear)run.pos=scene.steps.findIndex(s=>s.label===dest);
      else run.pos++;
    }
  }
  function snapshot(scene,run){
    const data=structuredClone(run);
    if(scene?.scripted)data.cursor={stage:scene.stage,cue:scene.steps[run.pos]?.cue??null};
    return data;
  }
  // v7 counted camera-only commands. Resume at the action following a
  // deleted cue, without executing that action or replaying sound or rewards.
  const removedCameras={
    0:[19,21,42,69],1:[34,53],4:[19],8:[4],9:[23],10:[2,20],13:[5,16,18],
    14:[7,16],15:[1],19:[19],20:[6,27],23:[4]
  };
  const nextCue={focusMen:'practical',pullBack:'transform',hearVoice:'motherCalls',
    stand:'bow',hallway:'stepBack',wideHall:'runAway'};
  function upgradeAkane(scene,state){
    const pos=state.pos-(removedCameras[state.ch]||[]).filter(i=>i<state.pos).length;
    const run={...state,version:8,pos};
    if(state.cursor&&Object.hasOwn(nextCue,state.cursor.cue)){
      run.cursor={...state.cursor,cue:nextCue[state.cursor.cue]};
    }
    if(!scene.scripted&&state.frame){
      const cut=scene.steps.slice(0,pos+1).findLast(s=>s.map);
      if(cut)run.frame={...state.frame,cam:cut.cam||[480,260,1.02]};
    }
    return run;
  }
  // Replay only visual deltas, never triggers, sounds or player actions.
  function resume(scene,state){
    const run=structuredClone(state),key=run.cursor;
    if(key){
      run.pos=key.stage!==scene.stage?-1:key.cue===null?scene.steps.length:
        scene.steps.findIndex(step=>step.cue===key.cue);
      delete run.cursor;
    }
    if(!Number.isInteger(run.pos)||run.pos<0||run.pos>scene.steps.length){
      run.pos=0;delete run.task;
    }
    run.frame=blank();
    for(const step of scene.steps.slice(0,run.pos)){
      if(step.visit)continue;
      run.frame=frame(run.ch,run.frame,step);
    }
    return run;
  }
  function rehearse(scene,ch=0,reduced=false,observe=null){
    const run=start(ch),beats=[];
    while(run.pos<scene.steps.length){
      const raw=scene.steps[run.pos];
      if(raw.visit){
        advance(scene,run,raw);
        observe?.(raw,null,run);
        continue;
      }
      const pos=run.pos;
      let tries=0;
      do{
        if(++tries>64)throw Error('No rehearsal solution: '+raw.cue);
        const beat=prepare(scene,run,reduced);
        if(tries===1){
          const {act,...step}=beat.step;
          beats.push({...beat,step});
        }
        advance(scene,run,beat.step,beat.step.solution??0,true);
        if(observe){
          const {act,...step}=beat.step;
          observe(raw,{...beat,step},run);
        }
      }while(run.pos===pos);
    }
    return {beats,shots:beats.filter(b=>b.step.shot),run};
  }
  // Only the prepared beat carries a phase offset. The next line keeps its
  // own dialogue timer and the source script stays unchanged on replay.
  function continueLoop(previous,step,elapsed){
    const a=previous?.reaction,b=step.reaction;
    if(a?.loop&&b?.loop&&a.id===b.id&&a.kind===b.kind)
      step.loopOffset=((previous.loopOffset||0)+elapsed)%b.ms;
  }
  function dialogue(step,hero){
    if(step.ms||step.options||step.visit||step.encounter||step.body==null||step.film)return null;
    const named=s=>(s??'').replaceAll('悠介',hero).replaceAll('＠',hero);
    return {who:named(step.who),body:named(step.body)};
  }
  // A board shot has no running clock. Its neutral exposure is repeatable.
  function draw(ctx,{prev,frame,step,scene,person},progress,time,seconds=0,idleMs=time??null){
    if(person)return ScenarioPreview.draw(ctx,{prev,frame,step,scene,person},progress,time||0,idleMs);
    // Begin a frame identically on the live stage and the storyboard.
    ctx.clearRect(0,0,960,456);
    AkaneArt.draw(ctx,frame,prev,step,progress,time??0,seconds,idleMs);
    if(step.task)EpisodeGames.draw(ctx,step);
  }
  return {start,compose,drawShared,prepare,test,advance,snapshot,upgradeAkane,resume,rehearse,continueLoop,dialogue,draw};
})();

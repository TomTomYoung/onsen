'use strict';
// One cursor per playthrough. Both players consume the exact same compiled
// command and battle callbacks. Field travel, input and sound belong to the host.
const ScenarioPlayer=(()=>{
  const blank=()=>({cam:[480,259,1],cast:{}});
  const start=(ch=0)=>({ch,pos:0,frame:blank(),flags:{}});
  function frame(ch,prev,step){
    return {...AkaneArt.frame(ch,prev,step),world:step.world};
  }
  function prepare(scene,run,reduced=false){
    const raw=scene.steps[run.pos];
    if(!raw||raw.visit)throw Error('Not a drawable cue: '+scene.stage+'/'+run.pos);
    const step=raw.task?EpisodeGames.view(raw,run):raw;
    const before=run.frame;
    const after=run.frame=frame(run.ch,before,step);
    const prev=step.map?after:before;
    const motion=EpisodeStage.plan(scene.stage,step,prev,after,reduced);
    return {prev,frame:after,step:{...step,motion,ms:step.ms?motion.duration:step.ms}};
  }
  function advance(scene,run,step,index=0){
    if(scene.steps[run.pos]?.cue!==step.cue)throw Error('Out of order: '+step.cue);
    if(step.options&&!step.options[index])throw Error('Invalid action: '+step.cue);
    if(step.task)step.act(index);
    else{
      const flag=step.options?.[index]?.[2];
      if(flag)run.flags[flag]=true;
      run.pos++;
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
      run.frame=frame(run.ch,run.frame,step.partner?{...step,cast:step.partner.afterFirst}:step);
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
        advance(scene,run,beat.step,beat.step.solution??0);
        if(observe){
          const {act,...step}=beat.step;
          observe(raw,{...beat,step},run);
        }
      }while(run.pos===pos);
    }
    return {beats,shots:beats.filter(b=>b.step.shot),run};
  }
  function dialogue(step,hero){
    if(step.ms||step.options||step.visit)return null;
    const named=s=>s.replaceAll('悠介',hero);
    return {who:named(step.who),body:named(step.body)};
  }
  // A board shot has no running clock. Its neutral exposure is repeatable.
  function draw(ctx,{prev,frame,step},progress,time,seconds=0,idleMs=time??null){
    // Begin a frame identically on the live stage and the storyboard.
    ctx.clearRect(0,0,960,456);
    AkaneArt.draw(ctx,frame,prev,step,progress,time??0,seconds,idleMs);
  }
  return {start,prepare,advance,snapshot,upgradeAkane,resume,rehearse,dialogue,draw};
})();

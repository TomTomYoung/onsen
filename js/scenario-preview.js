'use strict';
// Rehearse in source order so both sides of a branch remain directly editable.
// No input handlers, victory callbacks, rewards or game-state writes run here.
const ScenarioPreview=(()=>{
  const collection=new Map();
  function scenes(k){
    if(!collection.has(k))collection.set(k,k===1?MioTheatre.prepare():k===2?AkaneStory:
      EpisodeDirector.prepare(EpisodeBooks[k]));
    return collection.get(k);
  }
  const assets=new Map();
  function load(person){
    if(!assets.has(person)){
      const task=Promise.all([AkaneArt.load(),person===1?loadMio():person>=3?EpisodeArt.load(EpisodeBooks[person]):null]);
      assets.set(person,task.catch(e=>{assets.delete(person);throw e}));
    }
    return assets.get(person);
  }
  async function loadMio(){
    const names=['town','rooms','office','baths','bandai','faces','residence','walkCast','battleFoes',
      'battleCast','stageMap','hallMap','springMap','dryPool','fieldProps','homeProps','castExtras',
      ...IdleSprites.names,...GaitSprites.names,...ActorPoses.names.slice(0,4),...ActorPoses.names.slice(-4)];
    await Promise.all(names.map(async name=>{
      if(art[name])return;
      const img=new Image();
      await IdleSprites.loadSheet(img,asset(name));art[name]=img;
    }));
  }
  function reel(scene,calls,spec,settings=GameStory.settings){
    const {person:k,chapter}=spec,run={ch:chapter-1,pos:0,flags:{}};
    let frame={cast:{},cam:[480,259,1]},last=null;
    const ranges=[];
    for(const c of calls){
      const range=ranges[c.pos]??={...c};
      range.end=c.end;
    }
    return scene.steps.map((raw,i)=>{
      const {op,from,end}=ranges[i];
      try{
        const meta=raw.label||raw.to||raw.record||raw.restart;
        let step=raw.task?EpisodeGames.view(raw,{...run,pos:i},settings):raw;
        const state=meta&&last?last:ScenarioPlayer.compose(scene,k,chapter-1,frame,step,false,settings);
        frame=state.frame;
        const motion=state.step.motion;
        const beat={...state,scene,person:k,settings};
        last=beat;
        const title=step.body||step.caption||step.label||step.to||step.record||step.trial||step.task||step.place||'';
        const cue=raw.cue||String(i+1).padStart(3,'0')+' '+op;
        const ms=meta?450:Math.max(motion.duration,step.body?Math.min(6000,1050+step.body.length*85):step.encounter?1250:motion.duration||700);
        if(!Number.isFinite(ms)||ms<=0)throw Error('動作時間を確認してください。');
        return {from,end,beat,ms,meta,step:{...step,op,cue},title};
      }catch(e){throw Object.assign(e,{at:from})}
    });
  }
  function draw(ctx,{step,prev,frame,scene,person:k,settings},p,ms,idle){
    if(frame.shared)return ScenarioPlayer.drawShared(ctx,scene,k,{frame,prev,step},p,ms,step.film?p*8:0,idle,settings);
    if(k===1){
      if(frame.scene)MioTheatre.preview(ctx,frame.scene,step,ms,idle);
    }else if(k>=3){
      EpisodeArt.draw(ctx,EpisodeBooks[k],scene,frame,prev,step,p,ms,null,idle,settings?.layouts);
      EpisodeGames.draw(ctx,step,settings);
    }else ScenarioPlayer.draw(ctx,{step,prev,frame},p,ms,step.film?p*8:0,idle);
    if(k===1&&step.task)EpisodeGames.draw(ctx,step,settings);
  }
  return {reel,draw,load,scenes};
})();

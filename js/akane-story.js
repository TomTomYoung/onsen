'use strict';
// Retain compatibility with the saved cursors from earlier releases.
const AkaneStory = (() => {
  const chapters = GameStory.scenes(2).slice();
  // Inclusive offsets in v8. Resume a retired battle menu at the real encounter.
  const retired={14:[[18,25]],20:[[10,17]],22:[[7,10],[16,16],[24,24],[26,26]]};
  chapters.resumeV8=state=>{
    const run={...state,version:9};
    for(const [a,b] of retired[state.ch]||[])run.pos-=Math.max(0,Math.min(state.pos,b+1)-a);
    if(state.ch===14&&state.pos>=16&&state.pos<=25)run.pos=17;
    if(state.ch===20&&state.pos>=21&&state.pos<=23)run.pos=state.flags.leg?14:13;
    if(state.ch===22&&state.pos>=7&&state.pos<=10)run.pos=6;
    if(chapters[state.ch].steps[run.pos]?.encounter)delete run.task;
    return run;
  };
  // The two guards now leave on a single run. Old saves between legs
  // continue at the clear stage, without replaying the fight or the run.
  chapters.resumeV9=state=>{
    const run={...state,version:10};
    if(state.ch===0){
      const firstRemoved=31;
      run.pos-=Math.max(0,Math.min(2,state.pos-firstRemoved));
      if(['runOff','follow'].includes(state.cursor?.cue))run.cursor={...state.cursor,cue:'gone'};
    }
    return run;
  };
  // Two lines were inserted before the phone gesture (position 17 in v10).
  // Named saves already follow their original cue in ScenarioPlayer.resume.
  chapters.resumeV10=state=>{
    const run={...state,version:11};
    if(state.ch===0&&!state.cursor&&state.pos>=17)run.pos+=2;
    return run;
  };
  // v11 saves in the edited dialogue keep the next surviving line.
  chapters.resumeV11=state=>{
    const run={...state,version:12};
    if(state.ch===0){
      const next={remember:'administration',nod:'blunt',startledMother:'explain'};
      if(state.cursor){
        const cue=state.cursor.cue;
        if(Object.hasOwn(next,cue))run.cursor={...state.cursor,cue:next[cue]};
      }else if(state.pos>=53){
        const lines=['administration','administration','blunt','blunt','admit','explain'];
        run.pos=state.pos<59?chapters[0].steps.findIndex(s=>s.cue===lines[state.pos-53]):state.pos-2;
      }
    }
    return run;
  };
  return chapters;
})();

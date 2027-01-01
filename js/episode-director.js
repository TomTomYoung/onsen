'use strict';
// Action points use map coordinates. Destinations in the books are numbered
// like the manuscripts (1-based), local labels never leave the current scene.
const EpisodeDirector=(()=>{
  // v5 saved an absolute index. Keep the discarded camera positions in the script
  // metadata so old saves keep their place without scheduling empty waits.
  function resumeV5(scene,state){
    const pos=state.pos-Scenario.history(scene).removed.filter(i=>i<state.pos).length;
    // A save at an inspection prompt already has its authored close-up.
    const detail=scene.steps[pos-1]?.zoom;
    const cam=detail&&state.frame?.cam?.[2]===detail?state.frame.cam:EpisodeStage.wide;
    return {...state,version:6,pos,frame:{...state.frame,cam}};
  }
  function resumeV6(scene,state){
    const pos=state.pos-Scenario.history(scene).dropped.filter(i=>i<state.pos).length;
    const run={...state,pos,version:7};
    const step=scene.steps[pos];
    if(step?.encounter||step?.battleTrial)delete run.task;
    return run;
  }
  // The old shop fight was command 5 and the walk to the gate began at 21.
  // Resume a victory after combat, including a save made on the result screen.
  function resumeShop(scene,state){
    const battle=scene.steps.findIndex(s=>s.encounter?.id==='3.1');
    const gate=scene.steps.findIndex(s=>s.backdrop==='naomiGate');
    const pos=state.battle||state.pos===5?battle:state.pos>=21?gate:state.pos>5?battle+1:0;
    const run={...state,pos:Math.max(0,pos),version:8,frame:{cam:EpisodeStage.wide,cast:{}}};
    delete run.task;
    return run;
  }
  function prepare(book){return book.shots}
  function next(shot,flags,i){
    if(typeof shot.route==='number')return shot.route-1;
    if(shot.route&&!Array.isArray(shot.route)){
      const k=Object.keys(shot.route).find(k=>flags[k]);
      return (shot.route[k]||shot.route.default)-1;
    }
    return i+1;
  }
  return {prepare,next,resumeV5,resumeV6,resumeShop};
})();

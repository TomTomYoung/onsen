'use strict';
// State changes requested by s.record in the episode scripts.
const EpisodeScenes=(()=>{
  function record(key,run){
    const f=run.flags;
    if(key==='ministerSafe')f.saved=41;
    else if(key==='lastDog'){f.hounds=0;f.lastDog=true}
    else if(key==='fort')f.forts|=1<<(run.ch-11);
    else if(key==='narrow51')f.darkroom={left:10,last:50,wide:false};
    else if(key==='uncover')(f.darkroom??={left:30,last:30}).wide=true;
    else if(key==='lastPrint')f.darkroom={left:0,last:60,wide:true,mother:true};
    else f[key]=true;
  }
  return {record};
})();

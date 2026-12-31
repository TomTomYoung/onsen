'use strict';
// Apply declarative s.record effects to this playthrough, never to the book.
const EpisodeScenes=(()=>{
  function record(key,run){
    const rule=GameStory.settings.records[key],f=run.flags;
    if(!rule){f[key]=true;return}
    if(rule.set)Object.assign(f,structuredClone(rule.set));
    if(rule.bit)f[rule.bit]|=1<<(run.ch+1-rule.first);
    for(const [id,changes] of Object.entries(rule.merge||{})){
      const old=f[id]||rule.defaults?.[id]||{};
      f[id]={...old,...changes};
    }
    return rule.remember;
  }
  return {record};
})();

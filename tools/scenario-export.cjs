'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=()=>fs.readFileSync(path.join(root,'scenarios/Onsen-Scenarios.txt'),'utf8');
// Run the production parser and engine. Only repository modules are evaluated;
// the manuscript enters the VM as a string, exactly as it does in the browser.
function project(text=source()){
  const modules=['scenario-motion','scenario','scenario-draft','scenario-book','boot',
    'data','office','mio-lines','mio','episode-stage','scenario-bubbles','scenario-gait',
    'akane-art','episode-trials','episode-games','scenario-player','akane-prologue',
    'akane-story','episode-art','episodes','episode-scenes','episode-director','episode-visits',
    'mio-theatre','scenario-preview'];
  const code=modules.map(n=>n==='boot'?'const GameStory=ScenarioBook.read(text);':
    fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n');
  return vm.runInNewContext(code+
    '\n;({GameStory,ScenarioBook,ScenarioPreview,ScenarioDraft,residents,MioTheatre,MioLines,Mio,Scenario,'+
    'EpisodeBooks,EpisodeDirector,EpisodeGames,EpisodeVisits,EpisodeScenes,EpisodeStage,EpisodeArt,'+
    'AkaneArt,AkaneStory,ScenarioBubbles,ScenarioMotion,ScenarioPlayer,IdleSprites})',
    {text,structuredClone,matchMedia:()=>({matches:false}),midnight:t=>Math.floor(t/1440)*1440});
}
function manuscript(text=source()){
  const {ScenarioBook,ScenarioPreview,ScenarioDraft,residents}=project(text);
  const {pages}=ScenarioBook.split(text);
  let n=0;
  for(let k=1;k<=residents.length;k++)for(const scene of ScenarioPreview.scenes(k)){
    const draft=ScenarioDraft.compile(pages[n++].text);
    if(JSON.stringify(scene)!==JSON.stringify(draft.scene))throw Error('Round-trip failed: '+scene.title);
  }
  return text;
}
if(require.main===module){
  const file=process.argv[2];
  if(!file)throw Error('Specify a new .txt output path');
  fs.writeFileSync(file,manuscript(),{flag:'wx'});
}
module.exports={project,manuscript,source};

'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const parser=vm.runInNewContext(fs.readFileSync(path.join(root,'js/scenario-book.js'),'utf8')+'\nScenarioBook');
function files(){
  const read=name=>fs.readFileSync(path.join(root,'scenarios',name),'utf8');
  const common=read('common.json');
  const result={'common.json':common};
  for(const name of parser.manifest(common).files)result[name]=read(name);
  return result;
}
// Produce a portable copy on demand. The game itself reads the separate files.
function source(input=files()){
  if(typeof input==='string')return input;
  const {settings,pages}=parser.unpack(input);
  return '// @project\n'+JSON.stringify(settings,null,2)+'\n\n'+
    pages.map(p=>'// @scene '+p.name+'\n'+p.text).join('\n\n')+'\n';
}
// Run the production parser and engine. Only repository modules are evaluated;
// the manuscript enters the VM as a string, exactly as it does in the browser.
function project(text=files()){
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
function manuscript(text=files()){
  const {ScenarioBook,ScenarioPreview,ScenarioDraft,residents}=project(text);
  const {pages}=ScenarioBook.unpack(text);
  let n=0;
  for(let k=1;k<=residents.length;k++)for(const scene of ScenarioPreview.scenes(k)){
    const draft=ScenarioDraft.compile(pages[n++].text);
    if(JSON.stringify(scene)!==JSON.stringify(draft.scene))throw Error('Round-trip failed: '+scene.title);
  }
  return source(text);
}
if(require.main===module){
  const file=process.argv[2];
  if(!file)throw Error('Specify a new .txt output path');
  fs.writeFileSync(file,manuscript(),{flag:'wx'});
}
module.exports={project,manuscript,source,files};

'use strict';
// Emit exactly the code that appears in the editor, in the same chapter order.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
function project(){
  const modules=['data','office','mio-lines','mio','episode-stage','scenario-bubbles',
    'scenario-gait','akane-art','episode-trials','episode-games','scenario-motion','scenario',
    'scenario-player','akane-prologue','akane-story','episode-art','episodes','episode-scenes',
    'episode-director','mio-theatre','scenario-preview','scenario-draft'];
  const source=modules.map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n');
  return vm.runInNewContext(source+'\n;({ScenarioPreview,ScenarioDraft,residents,MioTheatre,Scenario,EpisodeBooks})',
    {structuredClone,matchMedia:()=>({matches:false}),midnight:t=>Math.floor(t/1440)*1440});
}
function manuscript({ScenarioPreview,ScenarioDraft,residents}=project()){
  const pad=n=>String(n).padStart(2,'0');
  const pages=[];
  residents.forEach(({name},i)=>{
    for(const [j,scene] of ScenarioPreview.scenes(i+1).entries()){
      const text=ScenarioDraft.source(scene);
      const title=pad(i+1)+'.'+pad(j+1)+' '+name+'　'+scene.title;
      const draft=ScenarioDraft.compile(text);
      if(JSON.stringify(scene)!==JSON.stringify(draft.scene))throw Error('Round-trip failed: '+title);
      pages.push('// @scene '+title+'\n'+text);
    }
  });
  return pages.join('\n\n')+'\n';
}
if(require.main===module){
  const file=process.argv[2];
  if(!file)throw Error('Specify a new .txt output path');
  fs.writeFileSync(file,manuscript(),{flag:'wx'});
}
module.exports={project,manuscript};

'use strict';
// Bundle the same viewer, script, and sprite sheets into a single review file.
// Never maintain a copy of the shots, dialogue, or pose tables in this tool.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file));
const data=(file,mime)=>'data:'+mime+';base64,'+read(file).toString('base64');
async function build(){
  const target=process.argv[2];
  if(!target)throw Error('Specify a new .html output path');
  const images={};
  // Ask the real loader which source files to pack, without starting a game.
  const manuscript=read('scenarios/Onsen-Scenarios.txt').toString();
  const modules=['scenario-motion','scenario','scenario-draft','scenario-book','boot','data','episode-stage',
    'akane-art','episode-art','episodes','scenario-preview'];
  await vm.runInNewContext(modules.map(name=>name==='boot'?'const GameStory=ScenarioBook.read(manuscript);':read('js/'+name+'.js')).join('\n')+
    '\n;(async()=>{for(let k=1;k<=30;k++)await ScenarioPreview.load(k)})()',{
    manuscript,structuredClone,matchMedia:()=>({matches:false}),art:{},
    Image:class {async decode(){}},
    asset(name){
      images[name]??=data('assets/'+name+'.webp','image/webp');
      return name;
    }
  });
  const credits=['CREDITS.md','vendor/DotGothic16-LICENSE.txt'].map(f=>read(f).toString()).join('\n');
  const html=read('scenario.html').toString()
    .replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g,
      (_,file)=>'<style>'+read(file).toString()+'</style>')
    .replace('vendor/font.woff2',data('vendor/font.woff2','font/woff2'))
    .replace(/<script src="([\w./-]+\.js)(?:\?v=\w+)?"><\/script>/g,
      (_,file)=>'<script>\n'+read(file).toString().replace(/<\/script/gi,'<\\/script')+'\n</script>')
    .replace('</head>',()=>'<script>window.ON_SCENARIO='+JSON.stringify(manuscript).replaceAll('<','\\u003c')+';window.ON_INSPECT='+JSON.stringify(process.argv.includes('--edit')?'edit':process.argv.includes('--posture')?'posture':process.argv.includes('--rear')?'rear':process.argv.includes('--gait')?'gait':process.argv.includes('--idle')?'idle':process.argv.includes('--emotes')?'emotes':process.argv.includes('--reunion')?'reunion':process.argv.includes('--poses')?'poses':process.argv.includes('--api'))+';window.ON_ART='+JSON.stringify(images)+'</script>\n</head>')
    .replace('</body>',()=>'<!--\n'+credits.replaceAll('--','—')+'\n-->\n</body>');
  if(/<script src=|url\('vendor/.test(html))throw Error('Unpacked dependency');
  fs.writeFileSync(target,html,{flag:'wx'});
  console.log(target,Object.keys(images).length+' sheets');
}
build().catch(e=>{console.error(e);process.exitCode=1});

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
  const manuscript=require('./scenario-export.cjs').files();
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
  const scripts={};
  const inline=(file,asUrls=false)=>read(file).toString()
    .replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g,
      (_,file)=>'<style>'+read(file).toString()+'</style>')
    .replace('vendor/font.woff2',data('vendor/font.woff2','font/woff2'))
    .replace(/<script src="([\w./-]+\.js)(?:\?v=\w+)?"><\/script>/g,
      (_,file)=>{
        const source=read(file).toString();
        if(!asUrls)return '<script>\n'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>';
        scripts[file]=source;
        return '<script src="@module:'+file+'"></script>';
      });
  // Keep one image dictionary in the editor, including the battle sheets.
  // The inlined game loads the same modules as index.html in a separate frame.
  for(const dir of ['','acts/']){
    for(const file of fs.readdirSync(path.join(root,'assets',dir))){
      // The current atlases include open-mouth and held-pose exposures.
      if(['quietMouth.webp','storyMeet.webp'].includes(file))continue;
      if(/^(?:idleCast|gaitCast|poseCast|rearIdle|rearGait|storyLead)\d+\.webp$/.test(file))continue;
      if(file.endsWith('.webp'))images[dir+file.slice(0,-5)]??=data('assets/'+dir+file,'image/webp');
    }
  }
  const game=inline('index.html',true).replace('</head>',
    '<script>window.ON_ART=parent.ON_ART;window.ON_GAME_HTML=parent.ON_GAME_HTML;window.ON_EMBEDDED_POINT=window.name</script></head>');
  // Use one URL per image in every replay. Data URLs would copy the entire
  // sprite library into each iframe's style rules and each Image.src.
  const urls=String.raw`
    (function(scripts){
      window.ON_GAME_HTML=window.ON_GAME_HTML.replace(/@module:([\w./-]+\.js)/g,
        (_,key)=>URL.createObjectURL(new Blob([scripts[key]],{type:'text/javascript'})));
    })(${JSON.stringify(scripts).replaceAll('<','\\u003c')});
    for(const key of Object.keys(window.ON_ART)){
      const src=window.ON_ART[key];
      const binary=atob(src.slice(src.indexOf(',')+1)),bytes=new Uint8Array(binary.length);
      for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
      window.ON_ART[key]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
    }
  `;
  // Only an explicit board export needs the Akane storyboard.
  const mode=['edit','api','posture','rear','gait','idle','emotes','reunion','poses'].find(name=>process.argv.includes('--'+name));
  const html=inline(mode?'scenario-editor.html':'scenario.html')
    .replace('</head>',()=>'<script>window.ON_GAME_HTML='+JSON.stringify(game).replaceAll('<','\\u003c')+';window.ON_SCENARIO='+JSON.stringify(manuscript).replaceAll('<','\\u003c')+';window.ON_EDITOR_MODE='+JSON.stringify(mode||null)+';window.ON_ART='+JSON.stringify(images)+';'+urls+'</script>\n</head>')
    .replace('</body>',()=>'<!--\n'+credits.replaceAll('--','—')+'\n-->\n</body>');
  if(/<script src=|url\('vendor/.test(html))throw Error('Unpacked dependency');
  fs.writeFileSync(target,html,{flag:'wx'});
  console.log(target,Object.keys(images).length+' sheets');
}
build().catch(e=>{console.error(e);process.exitCode=1});

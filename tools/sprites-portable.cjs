'use strict';
// node tools/sprites-portable.cjs /path/to/Onsen-Sprite-Viewer.html
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const target=process.argv[2];
if(!target||!target.endsWith('.html'))throw Error('Specify a new .html output path');
const keys=vm.runInNewContext(read('js/scenario-motion.js')+
  '\n;[...IdleSprites.names,...GaitSprites.names,...ActorPoses.names]');
const [head,tail]=read('sprites.html')
  .replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g,(_,file)=>'<style>'+read(file)+'</style>')
  .replace(/<script src="([^"?]+)[^"]*"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
  .split('<!-- sprite-atlases -->');
if(!tail||new Set(keys).size!==keys.length)throw Error('Invalid sprite sources');
const out=fs.openSync(target,'wx');
try{
  fs.writeFileSync(out,head);
  for(const key of keys){
    const bytes=fs.readFileSync(path.join(root,'assets',key+'.webp'));
    fs.writeFileSync(out,'<script id="sheet-'+key+'" type="application/octet-stream">'+bytes.toString('base64')+'</script>\n');
  }
  fs.writeFileSync(out,tail);
}finally{fs.closeSync(out)}
console.log(keys.length+' WebP files in '+target);

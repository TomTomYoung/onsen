'use strict';
// Optional offline review copy. Build from the same scripts and original art.
// The portable file opens the proof reader directly and never writes saves.
const fs=require('node:fs'),path=require('node:path');
const destination=process.argv[2];
if(!destination)throw Error('Specify a new output path for the portable HTML.');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const data=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64');
function files(dir,ext,mime){
  return Object.fromEntries(fs.readdirSync(path.join(root,dir)).filter(s=>s.endsWith(ext))
    .map(s=>[path.basename(s,ext),data(dir+'/'+s,mime)]));
}
const credits=['CREDITS.md','vendor/Phaser-LICENSE.md','vendor/DotGothic16-LICENSE.txt','audio/field/sources.json'].map(read).join('\n');
const pack='<script>window.ON_ART='+JSON.stringify(files('assets','.webp','image/webp'))+';\nwindow.ON_MUSIC='+
  JSON.stringify(files('music','.mp3','audio/mpeg'))+';</script>';
const html=read('index.html')
  .replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g,(_,name)=>'<style>'+read(name).replace('vendor/font.woff2',data('vendor/font.woff2','font/woff2'))+'</style>')
  .replace(/<script src="([^"?]+)[^"]*"><\/script>/g,(_,name)=>{
    let src=read(name);
    if(name==='js/akane.js')src=src.replace("new URLSearchParams(location.search).get('events')","'proof'");
    if(name==='js/start.js')src=src.replace('if (!EventPlay.current) restore();','');
    if(name==='js/ui.js')src=src.replace('function save() {','function save() { return;');
    return '<script>'+src.replace(/<\/script/gi,'<\\/script')+'</script>';
  })
  .replace('</head>',()=>'<script type="text/plain" id="credits">'+credits.replace(/<\/script/gi,'<\\/script')+'</script>'+pack+'</head>');
fs.writeFileSync(destination,html,{flag:'wx'});

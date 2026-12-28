// node tools/field-bank.cjs ../AIMusic [optional single-scene JSON exported from gear.html]
// No network access. All inputs are pinned, mono 32 kHz PCM WAVs.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname,'..'), dir=path.join(root,'audio/field');
const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const scoreFile = path.join(dir,'scenes.json'), score = read(scoreFile);
const {sources} = read(path.join(dir,'sources.json'));
const folder = process.argv[2] || '../AIMusic', extra=process.argv[3];
if(extra) {
  const edit=read(extra);
  if(edit.model!==score.model || edit.sampleRate!==32000) throw Error('AIMusicの探索音原稿を指定してください');
  for(const scene of edit.scenes){
    const original=score.scenes.find(s=>s.id===scene.id);
    if(!original) throw Error('Unknown scene '+scene.id);
    // gear.html omits muted layers. Keep both takes and their identities.
    for(const layer of original.layers){
      const replacement=scene.layers.find(x=>x.source===layer.source);
      if(replacement) Object.assign(layer,replacement);
      else layer.gain=0;
    }
  }
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'onsen-field-'));
const samples={}, tracks={};
try {
  for(const [id,s] of Object.entries(sources)) {
    const wav=fs.readFileSync(path.join(folder,s.path));
    if(createHash('sha256').update(wav).digest('hex')!==s.sha256) throw Error('Unexpected source '+s.path);
    if(wav.readUInt16LE(22)!==1 || wav.readUInt32LE(24)!==32000 || wav.toString('ascii',36,40)!=='data')
      throw Error('Expected 32 kHz mono PCM16');
    let raw=wav.subarray(44);
    const loop=score.scenes.some(scene=>scene.layers.some(layer=>layer.source===id) &&
        !scene.id.startsWith('step-') && !['door','cloth','soak','buy','plug','power','chest'].includes(scene.id));
    if(!loop) {
      samples[id]={pcm:raw.toString('base64')};
      continue;
    }
    if(id==='bryce-dawn-chorus'){
      const n=16000, len=raw.length/2;
      for(let i=0;i<n;i++){
        const t=.5-.5*Math.cos(Math.PI*i/(n-1));
        raw.writeInt16LE(Math.round(raw.readInt16LE(2*i)*t+raw.readInt16LE(2*(len-n+i))*(1-t)),2*i);
      }
      raw=raw.subarray(0,-2*n);
    }
    // Encode a cyclic prefix and suffix so codec padding never enters a loop.
    const pad=4608, seconds=raw.length/64000;
    const file=path.join(tmp,'loop.mp3');
    execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','32000','-ac','1','-i','pipe:0',
      '-map_metadata','-1','-codec:a','libmp3lame','-b:a','80k',file],
      {input:Buffer.concat([raw.subarray(-pad*2),raw,raw.subarray(0,pad*2)])});
    samples[id]={seconds,offset:pad/32000,mp3:fs.readFileSync(file).toString('base64')};
  }
  for(const scene of score.scenes) {
    tracks[scene.id]=scene.layers;
    for(const {source,gain,delayMs,startMs=0,durationMs} of scene.layers){
      const sample=samples[source];
      const size=sample?.pcm && Buffer.from(sample.pcm,'base64').length/64;
      if(!sample || !Number.isFinite(gain) || gain<0 || gain>1 ||
        !Number.isInteger(delayMs) || delayMs<0 || delayMs>10000 ||
        size && startMs+(durationMs||0)>size)throw Error('Invalid '+scene.id);
    }
  }
  const bank='// Built by tools/field-bank.cjs from audio/field. No requests at playback.\n'+
    'const FieldBank = {tracks:'+JSON.stringify(tracks)+',samples:{\n'+
    Object.entries(samples).map(([id,s])=>JSON.stringify(id)+':'+JSON.stringify(s)).join(',\n')+'\n}};\n';
  fs.writeFileSync(path.join(root,'js/field-bank.js'),bank);
  if(extra)fs.writeFileSync(scoreFile,JSON.stringify(score,null,2)+'\n');
  console.log(Object.keys(samples).length+' sounds, '+bank.length+' bytes');
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }

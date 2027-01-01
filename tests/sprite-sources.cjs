'use strict';
// Validate the files the game reads, optionally against the archived PNGs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto'),sharp=require('sharp');
const sources=require('../docs/sprite-sources.json');
const api=vm.runInNewContext(fs.readFileSync(require.resolve('../js/scenario-motion.js'),'utf8')+'\n;SpriteCycles');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const frames=new Map(),pngs=new Set(),rasters=new Set();
function checkFile(record,file,n){
  assert.equal(record.file,file);
  assert.equal(record.cels,n);
  assert(/^[a-f0-9]{64}$/.test(record.sha256));
  assert(!pngs.has(record.sha256),file+' reused');
  pngs.add(record.sha256);
  if(process.argv[2])assert.equal(sha(fs.readFileSync(path.join(process.argv[2],file))),record.sha256,file);
}
assert.equal(sources.actors.length,141);
for(const [idx,rec] of sources.actors.entries()){
  const row=idx+1;
  checkFile(rec,row+'.png',row<32?80:56);
  for(let i=0;i<rec.cels;i++){
    const c=api.cell(row,api.keys[i>>2],i%4);
    assert(c.extent>0&&c.extent<=134&&Math.abs(c.extent/(c.w===128?119:134)-rec.extent/134)<1e-6);
    if(!frames.has(c.key))frames.set(c.key,[]);
    frames.get(c.key).push(c);
  }
}
assert.equal(sources.actions.length,47);
for(const [page,record] of sources.actions.entries()){
  checkFile(record,'act'+page+'.png',72);
  assert.equal(record.firstActor,page*3+1);
  for(let i=0;i<72;i++){
    const row=record.firstActor+Math.floor(i/24),c=api.cell(row,api.keys[20+((i%24)>>2)],i%4);
    assert(c.extent>0&&c.extent<=134);
    if(!frames.has(c.key))frames.set(c.key,[]);
    frames.get(c.key).push(c);
  }
}
checkFile(sources.shout,'shout.png',16);
frames.set('cycleShout',Array.from({length:16},(_,i)=>({x:144*(i%8),y:144*(i>>3),w:144,h:144})));
checkFile(sources.held,'held.png',16);
frames.set('cycleHeld',Array.from({length:16},(_,i)=>({x:144*(i%4),y:144*(i>>2),w:144,h:144})));
checkFile(sources.cry,'cry.png',4);
frames.set('cycleCry',Array.from({length:4},(_,i)=>({x:627*(i%2),y:627*(i>>1),w:627,h:627})));
assert.equal(frames.size,79);
assert.deepEqual([...frames.keys()].sort(),Object.keys(sources.outputs).sort());
(async()=>{
  for(const [key,cells] of frames){
    const file=fs.readFileSync(path.join(__dirname,'../assets',key+'.webp'));
    assert.equal(sha(file),sources.outputs[key],key);
    const {info:{width,height},data}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    for(const {x,y,w,h} of cells){
      const tag=key+' '+x+','+y;
      assert(x>=0&&y>=0&&x+w<=width&&y+h<=height,tag);
      const rgba=Buffer.alloc(w*h*4);
      let solid=0,edge=0;
      for(let j=0;j<h;j++){
        const start=((y+j)*width+x)*4;
        data.copy(rgba,j*w*4,start,start+4*w);
        for(let i=0;i<w;i++)if(data[start+i*4+3]>128){
          solid++;
          if(i===0||j===0||i===w-1||j===h-1)edge++;
        }
      }
      assert(solid>260&&solid<w*h*.90&&!edge,tag+' area='+solid+' edge='+edge);
      const digest=sha(rgba);
      assert(!rasters.has(digest),'Repeated complete cel '+tag);
      rasters.add(digest);
    }
  }
  assert.equal(rasters.size,8640+3384+32+4);
  console.log(pngs.size+' source hashes, '+frames.size+' atlases, '+rasters.size+' distinct decoded cels');
})().catch(err=>{console.error(err);process.exitCode=1});

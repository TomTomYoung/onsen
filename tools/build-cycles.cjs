'use strict';
// Pack image-generated source sheets. No asset lookup, fallback pose, geometric
// animation or shared body. Run in the repository: node tools/build-cycles.cjs DIR
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),sharp=require('sharp');
const root=path.join(__dirname,'..');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const median=ns=>[...ns].sort((a,b)=>a-b)[ns.length>>1];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const groups=[['Idle',0,4,144],['Gait',4,4,128],['Pose',8,6,144],['Lead',14,6,144]];

// Transparent gutters can meander between a heel and the next hand.
// Find silhouettes first. A rectangular crop on a fixed grid cuts those off.
function islands(data,w,h,cut){
  const index=new Int32Array(w*h),queue=new Int32Array(w*h),blobs=[];
  let id=0;
  for(let start=0;start<w*h;start++){
    if(index[start]||data[4*start+3]<cut)continue;
    let l=w,t=h,r=0,b=0,head=0,tail=1;
    index[start]=++id;
    queue[0]=start;
    while(head<tail){
      const i=queue[head++],x=i%w,y=i/w|0;
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      for(let v=Math.max(y-1,0);v<=Math.min(y+1,h-1);v++)
        for(let u=Math.max(x-1,0);u<=Math.min(x+1,w-1);u++){
          const j=u+v*w;
          if(!index[j]&&data[j*4+3]>=cut){queue[tail++]=j;index[j]=id}
        }
    }
    if(tail>32)blobs.push({id,l,t,r,b,n:tail,x:(l+r)/2,y:(t+b)/2});
  }
  return {index,blobs:blobs.sort((a,b)=>b.n-a.n)};
}
function separate(data,w,h,lines,name,columns){
  const n=columns*lines,area=w*h/n;
  // Some generation passes leave a light matte in the alpha channel.
  const edge=median(Array.from({length:64},(_,i)=>data[4*Math.floor(i*w/64)+3]));
  if(edge>5){
    for(let i=0;i<data.length;i+=4){
      const a=data[i+3],ink=246-Math.min(data[i],data[i+1],data[i+2]);
      const alpha=clamp((a-edge)/(255.1-edge),0,1);
      // Use colour as well as alpha on pale, almost opaque backgrounds.
      const opacity=Math.max((alpha-.46)/.28,Math.min(a/128,(ink-22)/55));
      data[i+3]=Math.round(255*clamp(opacity,0,1));
    }
  }
  let result,why;
  for(const cut of [128,170,210,235,85]){
    const {index,blobs}=islands(data,w,h,cut);
    const bodies=blobs.filter(a=>a.n>area*.037);
    if(bodies.length!==n){why=bodies.length+' figures, expected '+n;continue}
    bodies.sort((a,b)=>a.y-b.y);
    const cels=[];
    for(let j=0;j<lines;j++){
      const row=bodies.slice(j*columns,(j+1)*columns).sort((a,b)=>a.x-b.x);
      if(row.length!==columns){why='line '+(j+1)+' has '+row.length+' figures';break}
      cels.push(...row);
    }
    if(cels.length!==n)continue;
    if(cels.some((a,i)=>Math.abs(a.x*columns/w-(i%columns+.5))>.47)){
      why='uneven columns';continue;
    }
    result={index,cels,cut,edge};
    break;
  }
  if(!result)throw Error(name+': '+why);
  return result;
}

async function readSheet(dir,id,lines=id<32?10:7,columns=8){
  const file=id+'.png',bytes=fs.readFileSync(path.join(dir,file));
  const {data,info:{width:w,height:h}}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {index,cels,edge,cut}=separate(data,w,h,lines,file,columns);
  const imgs=await Promise.all(cels.map(async a=>{
    const width=a.r-a.l+1,height=a.b-a.t+1,stride=width+4;
    const rgba=Buffer.alloc(stride*(height+4)*4);
    let left=w,right=0;
    for(let y=Math.max(0,a.t-2);y<=Math.min(h-1,a.b+2);y++)
      for(let x=Math.max(0,a.l-2);x<=Math.min(w-1,a.r+2);x++){
        const i=y*w+x;
        if(data[4*i+3]<12)continue;
        if(index[i]!==a.id){
          if(index[i]||![i-1,i+1,i-w,i+w].some(j=>index[j]===a.id))continue;
        }
        const off=((y-a.t+2)*stride+x-a.l+2)*4;
        rgba.writeUInt32LE(data.readUInt32LE(i*4),off);
        if(y>=a.b-height*.055&&index[i]===a.id){left=Math.min(left,x);right=Math.max(right,x)}
      }
    const image=await loadImage(await sharp(rgba,{raw:{width:stride,height:height+4,channels:4}}).png().toBuffer());
    return {image,width,height,foot:(left+right)/2-a.x,edge:a.l===0||a.t===0||a.r===w-1||a.b===h-1};
  }));
  assert(!imgs.some(a=>a.edge),file+': regenerate clipped sheet');
  return {imgs,record:{file,sha256:sha(bytes),width:w,height:h,cels:cels.length,cut,edge}};
}

function scaleFor(imgs){
  const standing=median(imgs.slice(0,4).map(c=>Math.max(c.height,c.width)));
  // All movements share this one authored scale, including prone and airborne cels.
  const space=Math.max(standing,...imgs.map((c,i)=>Math.max(c.width,c.height+(imgs.length>24?lift(i)*standing:0))));
  return {scale:134/space,extent:Math.round(13400*standing/space)/100,standing};
}
function lift(i){return i>=20&&i<32&&(i&4)&&(i&1) ? .065 : 0}
function draw(g,cel,i,unit,x,y,size){
  const z=unit.scale*(size===128?119/134:1);
  const anchor=i<16?clamp(cel.foot,-unit.standing*.04,unit.standing*.04):0;
  const dx=clamp(-anchor*z,-(size-6-cel.width*z)/2,(size-6-cel.width*z)/2);
  const dy=lift(i)*unit.standing*z;
  const w=cel.image.width*z,h=cel.image.height*z;
  g.drawImage(cel.image,x+(size-w)/2+dx,y+size-4-h+2*z-dy,w,h);
}
async function save(out,name,canvas){
  const bytes=await sharp(canvas.toBuffer('image/png')).webp({quality:94,alphaQuality:100}).toBuffer();
  fs.writeFileSync(path.join(out,name+'.webp'),bytes);
  return sha(bytes);
}
// Each supplementary PNG has three separate sets of six actions, in cast
// order. Never composite an actor with either of its atlas neighbours.
async function packActs(dir,out,outputs){
  const records=[],extents=[300];
  let sheet;
  for(let page=0;page<18;page++){
    const canvas=createCanvas(1152,3456),g=canvas.getContext('2d');
    g.imageSmoothingQuality='high';
    for(let row=Math.max(1,page*8);row<Math.min(142,page*8+8);row++){
      const index=row-1,start=index%3*24;
      if(!start){
        sheet=await readSheet(dir,'act'+Math.floor(index/3),9);
        records.push({...sheet.record,firstActor:row});
      }
      const cels=sheet.imgs.slice(start,start+24);
      const unit=scaleFor(cels);
      extents.push(unit.extent);
      // These pages hold no airborne gait frames.
      cels.forEach((cel,j)=>draw(g,cel,32+j,unit,(j%8)*144,((row%8)*3+(j>>3))*144,144));
    }
    outputs['cycleAct'+page]=await save(out,'cycleAct'+page,canvas);
  }
  return {records,extents};
}
async function build(dir,out){
  const records=[],outputs={},heights=[300],units={};
  fs.mkdirSync(out,{recursive:true});
  for(let page=0;page<18;page++){
    const pages=groups.filter(([,start])=>start<14||page<4).map(([type,start,count,size])=>{
      const canvas=createCanvas(8*size,4*count*size),g=canvas.getContext('2d');
      g.imageSmoothingQuality='high';
      return {type,start,count,size,canvas,g};
    });
    for(let id=Math.max(1,page*8);id<Math.min(142,page*8+8);id++){
      const {imgs,record}=await readSheet(dir,id);
      const unit=scaleFor(imgs);
      heights[id]=unit.extent;
      units[id]=unit;
      records.push({...record,extent:unit.extent});
      for(const {g,start,count,size} of pages){
        for(let j=0;j<count*4;j++){
          const i=start*4+j;
          draw(g,imgs[i],i,unit,(j%8)*size,((id%8)*count/2+(j>>3))*size,size);
        }
      }
    }
    for(const {type,canvas} of pages)outputs['cycle'+type+page]=await save(out,'cycle'+type+page,canvas);
  }
  assert.equal(new Set(records.map(r=>r.sha256)).size,141);
  assert.equal(records.reduce((n,r)=>n+r.cels,0),8640);
  // Alternate, fully drawn exposures for the two occasional shouts.
  const {imgs,record}=await readSheet(dir,'shout',2);
  const shout=createCanvas(1152,288),g=shout.getContext('2d');
  g.imageSmoothingQuality='high';
  for(const [r,id] of [82,133].entries()){
    const cels=imgs.slice(8*r,8*r+8);
    const {standing}=scaleFor(cels);
    const unit={standing,scale:units[id].extent/standing};
    cels.forEach((cel,i)=>draw(g,cel,i,unit,144*i,144*r,144));
  }
  outputs.cycleShout=await save(out,'cycleShout',shout);
  const acts=await packActs(dir,out,outputs);
  assert.equal(new Set(acts.records.map(r=>r.sha256)).size,47);
  const held=await readSheet(dir,'held',4,4);
  const prop=createCanvas(576,576),ctx=prop.getContext('2d');
  ctx.imageSmoothingQuality='high';
  const bow=scaleFor(held.imgs.slice(0,12)),phone=scaleFor(held.imgs.slice(12));
  held.imgs.forEach((c,i)=>draw(ctx,c,32+i,i<12?bow:phone,(i%4)*144,(i>>2)*144,144));
  outputs.cycleHeld=await save(out,'cycleHeld',prop);
  // Mugi's four full-size exposures already have aligned feet in a 2x2 grid.
  const png=fs.readFileSync(path.join(dir,'cry.png'));
  const {width,height,hasAlpha}=await sharp(png).metadata();
  assert(width===1254&&height===1254&&hasAlpha,'Expected transparent 2x2 cry.png');
  const cry={file:'cry.png',sha256:sha(png),width,height,cels:4};
  const bytes=await sharp(png).webp({lossless:true,effort:5}).toBuffer();
  fs.writeFileSync(path.join(out,'cycleCry.webp'),bytes);
  outputs.cycleCry=sha(bytes);
  const manifest={actors:records,actions:acts.records,shout:record,held:held.record,cry,outputs};
  fs.writeFileSync(path.join(out,'sprite-sources.json'),JSON.stringify(manifest,null,2)+'\n');
  return {heights,actHeights:acts.extents,heldHeights:[bow.extent,phone.extent]};
}
// Repack the approved hero optionally, without sampling any previous atlas.
async function packHero(dir,out){
  const {motions,frameCount,durationMs}=JSON.parse(fs.readFileSync(path.join(dir,'index.json')));
  assert.equal(frameCount,4);
  assert.equal(durationMs,800);
  const keys=require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'js/scenario-motion.js'),'utf8')+';SpriteCycles.keys');
  assert.deepEqual(motions.map(m=>m.key).sort(),Array.from(keys).sort());
  for(let a=0;a<keys.length;a+=4){
    const canvas=createCanvas(1440,320*Math.min(4,keys.length-a));
    const ctx=canvas.getContext('2d');
    for(const [j,key] of keys.slice(a,a+4).entries()){
      const sheet=await loadImage(path.join(dir,'png',key+'.png'));
      assert.equal(sheet.width,1440);assert.equal(sheet.height,320);
      ctx.drawImage(sheet,0,320*j);
    }
    await sharp(canvas.toBuffer('image/png')).webp({lossless:true,effort:4})
      .toFile(path.join(out,'cycleHero'+(a/4)+'.webp'));
  }
}
if(require.main===module)(async()=>{
  const dir=process.argv[2];
  assert(dir,'Supply the original generated PNG directory including act0..46, shout, held and cry');
  const out=fs.mkdtempSync(path.join(root,'.sprites-'));
  try{
    if(process.argv[3])await packHero(process.argv[3],out);
    const {heights,actHeights,heldHeights}=await build(dir,out);
    const js=path.join(root,'js/scenario-motion.js'),text=fs.readFileSync(js,'utf8');
    assert(text.includes('const extents=[')&&text.includes('const actExtents=['));
    for(const name of fs.readdirSync(out)){
      const target=path.join(root,name.endsWith('.json')?'docs':'assets',name);
      fs.renameSync(path.join(out,name),target);
    }
    fs.writeFileSync(js,text
      .replace(/const heldExtents=\[.*?\];/,'const heldExtents='+JSON.stringify(heldHeights)+';')
      .replace(/const extents=\[.*?\];/,'const extents='+JSON.stringify(heights)+';')
      .replace(/const actExtents=\[.*?\];/,'const actExtents='+JSON.stringify(actHeights)+';'));
  }finally{fs.rmSync(out,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
module.exports={readSheet,scaleFor,draw,build};

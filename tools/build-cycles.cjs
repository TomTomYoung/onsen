'use strict';
// Pack complete, independently drawn sprites. No mirroring, tweening or per-cel scaling.
// node tools/build-cycles.cjs [path to the approved 26 PNG sheets, containing index.json]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),sharp=require('sharp');
const assets=path.join(__dirname,'..','assets');
const keys=['normal','battle','back','battleBack','walk','run','walkBack','runBack',
  'nod','bow','fall','rise','sleep','wake','crouch','inspectGround','takeOut','angry','scared','handsUp',
  'startled','stepBack','brace','lunge','strike','recoil'];
const png=process.argv[2];
const source=new Map();
async function image(name){
  if(!source.has(name))source.set(name,loadImage(path.join(assets,name+'.webp')));
  return source.get(name);
}
async function pack(name,canvas,hd=false){
  const out=path.join(assets,name+'.webp');
  await sharp(canvas.toBuffer('image/png')).webp(hd?{lossless:true,effort:4}:{quality:94,alphaQuality:100}).toFile(out);
  console.log(name,fs.statSync(out).size);
}
const rest=[0,1,4,3],walk=[0,2,4,6],run=[1,3,5,7];
// Contact and flight do not fall on the same source columns for these costumes.
const runFront={31:[1,3,5,6],125:[3,4,7,2],133:[2,1,7,6]};
const runRear={31:[0,1,4,6]};
const poses=[[0,1,0,1],[0,1,2,1],[3,4,5,7],[7,5,4,0],[8,9,7,6],[8,5,4,0]];
// Slots 0,1,2 have four original exposures. Slots 3..31 share transitions.
const gestures=[[0,10,1,2],[1,2,11,3],[0,4,12,5],[0,13,14,6],[0,15,16,7],[0,17,18,8]];
function original(row,k,i){
  if(k<4){
    const base=rest[i],battle=k%2;
    if(k<2)return ['idleCast'+Math.floor(row/10),base+5*battle,row%10];
    if(row<31&&!battle){
      const l=142+(row>>1);
      return ['idleCast'+Math.floor(l/10),base+5*(row%2),l%10];
    }
    const l=row<31?row>>1:row-31;
    return ['rearIdle'+((row<31?14:0)+(l>>3)),base+5*(row<31?row%2:battle),l%8];
  }
  if(k<8){
    const rear=k>=6&&row>=31,l=rear?row-31:k>=6?142+row:row;
    const order=k%2?(k===5?runFront:runRear)[row]||run:walk;
    return [(rear?'rearGait':'gaitCast')+(l>>3),order[i],2*(l%8)+k%2];
  }
  if(k<14){
    // Start a nod with eyes open, then dip and recover.
    if(k===8&&i===0&&!(row>=128&&row<=130||row>=137&&row<=139))return original(row,0,0);
    if(k===8&&(row>=128&&row<=130||row>=137&&row<=139))return ['poseCast'+(row>>3),[0,1,2,1][i],row%8];
    if(k===8&&i===2)return ['poseCast'+(row>>3),1,row%8];
    if(k===8)return ['poseCast'+(row>>3),0,row%8];
    return ['poseCast'+(row>>3),poses[k-8][i],row%8];
  }
  const slot=row===0?0:row===1?3:row===2?1:row===31?2:row+1;
  if(slot<3)return ['storyPoses',slot*4+i,k-14,200,208,204,200];
  return ['storyLead'+Math.floor((slot-3)/5),gestures[k-14][i],(slot-3)%5];
}
async function buildPage(type,start,count,page,size,rows){
  const out=createCanvas(8*size,4*count*size),g=out.getContext('2d');
  g.imageSmoothingQuality='high';
  for(let j=0;j<8;j++){
    const row=page*8+j;if(row>=rows)break;
    for(let a=0;a<count;a++)for(let i=0;i<4;i++){
      const x=((a%2)*4+i)*size,y=(j*(count/2)+(a>>1))*size;
      const [id,col,line,w=size,h=size,feet=size===144?140:124,extent=size===144?134:119]=original(row,a+start,i);
      const src=await image(id);
      assert.ok((col+1)*w<=src.width&&(line+1)*h<=src.height,id+' '+row);
      const z=size===144?134/extent:1;
      g.save();g.beginPath();g.rect(x,y,size,size);g.clip();
      g.drawImage(src,col*w,line*h,w,h,x+(size-w*z)/2,y+(size===144?140:124)-feet*z,w*z,h*z);
      g.restore();
    }
  }
  await pack('cycle'+type+page,out);
}
(async()=>{
 if(png){
   const index=JSON.parse(fs.readFileSync(path.join(png,'index.json')));
   assert.equal(index.frameCount,4);assert.equal(index.durationMs,800);
   for(let a=0;a<keys.length;a+=4){
     const page=createCanvas(1440,320*Math.min(4,keys.length-a));
     const ctx=page.getContext('2d');
     for(const [j,key] of keys.slice(a,a+4).entries()){
       const sheet=await loadImage(path.join(png,'png',key+'.png'));
       assert.equal(sheet.width,1440);assert.equal(sheet.height,320);
       ctx.drawImage(sheet,0,320*j);
     }
     await pack('cycleHero'+(a/4),page,true);
   }
 }
 for(const [type,first,count,size,rows] of [['Idle',0,4,144,142],['Gait',4,4,128,142],['Pose',8,6,144,142],['Lead',14,6,144,32]]){
   for(let p=0;p<Math.ceil(rows/8);p++)await buildPage(type,first,count,p,size,rows);
   source.clear();
 }
})().catch(e=>{console.error(e);process.exitCode=1});

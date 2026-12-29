// Import original 5x5 battle drawings. Usage: node tools/import-motion-cells.cjs <masters> [number ...]
// Requires sharp. Sources m4.png ... m43.png are white-backed original sheets.
// All offsets are measured from the standing heel, not from the moving weapon.
'use strict';
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.argv[2]);
const catalog=require('../js/weapon-catalog.js');
const placement=path.join(dir,'placement.json');
const edits=fs.existsSync(placement)?JSON.parse(fs.readFileSync(placement,'utf8')):{};
const cache=path.join(dir,'cells');
fs.mkdirSync(cache,{recursive:true});
const pix=(x,y,w)=>y*w+x;
const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
async function load(n){
 const {data:d,info:{width:w,height:h}}=await sharp(path.join(dir,'m'+n+'.png')).flatten({background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const mask=new Int32Array(w*h),queue=new Int32Array(w*h),groups=[];
 for(let i=0;i<mask.length;i++)if(Math.min(d[3*i],d[3*i+1],d[3*i+2])>211)mask[i]=-1;
 for(let i=0,id=0;i<w*h;i++){
  if(mask[i])continue;
  let l=w,r=-1,t=h,b=-1,a=0,end=1;queue[0]=i;mask[i]=++id;
  while(a<end){
   const cur=queue[a++],x=cur%w,y=(cur/w)|0;
   if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
   for(const j of [cur+1,cur-1,cur+w,cur-w,cur-w-1,cur-w+1,cur+w-1,cur+w+1]){
    if(mask[j]===0){mask[j]=id;queue[end++]=j}
   }
  }
  if(end>w*h/350)groups.push({l,r,t,b,cx:(l+r)/2,cy:(t+b)/2,area:end,id})
 }
 return {w,h,d,mask,groups}
}
const board={width:640,height:560,channels:4};
function bounds(p,n){
 const adjust=edits[n]||{};
 const areas=p.groups.filter(g=>!adjust.skip?.includes(g.id)).sort((a,b)=>b.area-a.area).slice(0,25);
 areas.sort((a,b)=>a.cy-b.cy);
 if(areas.length!==25)throw Error(n+' parts: '+areas.length+' '+areas.map(z=>[z.l,z.t,z.r,z.b].join(':')).join(' '));
 const out=[];for(let i=0;i<25;i+=5)out.push(...areas.slice(i,i+5).sort((a,b)=>a.cx-b.cx));
 return (adjust.order||out.map((_,i)=>i)).map(i=>out[i]);
}
// Fill enclosed highlights; never flood from one drawing into its neighbour.
async function pack(n){
 const f=catalog.families[n-1],p=await load(n),cells=bounds(p,n),adjust=edits[n]||{};
 const info=[],dst=Buffer.alloc(640*560*4);
 const base=med(cells.slice(0,5).map(c=>c.b-c.t+1));
 const k=Math.min((adjust.height||85)/base,101/Math.max(...cells.map(c=>c.b-c.t+1)),121/Math.max(...cells.map(c=>c.r-c.l+1)));
 for(const [i,g]of cells.entries()){
  const {l,r,t,b,id}=g,w=r-l+5,h=b-t+5,buf=Buffer.alloc(w*h*4);
  const outs=new Uint8Array(w*h),q=[0];outs[0]=1;
  const at=j=>pix(l+j%w-2,t+Math.floor(j/w)-2,p.w);
  for(let j=0;j<q.length;j++){
   const x=q[j];for(const z of [x-1,x+1,x-w,x+w])if(outs[z]===0&&p.mask[at(z)]!==id){q.push(z);outs[z]=1}
  }
  const heels=[],head=[];
  for(let j=0;j<w*h;j++)if(!outs[j]){
   const u=at(j),x=j%w,y=Math.floor(j/w);
   buf[j*4]=p.d[3*u];buf[j*4+1]=p.d[3*u+1];buf[j*4+2]=p.d[3*u+2];buf[j*4+3]=255;
   if(y>=h-8)heels.push(x);
   if(y<h*.42&&p.d[3*u+1]<105)head.push(x)
  }
  const factor=k*(adjust.scale?.[i]||1),ww=Math.round(factor*w),hh=Math.round(factor*h);
  const px=await sharp(buf,{raw:{width:w,height:h,channels:4}}).resize(ww,hh,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
  const feet=(Math.min(...heels)+Math.max(...heels))/2;
  const anchor=Number.isFinite(feet)?feet:w/2;
  let x0=Math.round(60-anchor*factor);
  const mods=adjust.offset?.[i]||[];
  x0=Math.min(127-ww,Math.max(1,mods[0]??x0));
  const y0=104-hh+(mods[1]||0);
  const pts=[],green=[];
  for(let j=0;j<ww*hh;j++){
   const a=4*j;if(px[a+3]<137)continue;
   let x=x0+j%ww,y=y0+Math.floor(j/ww);
   if(x<=0||x>=127||y<=0||y>=111)throw Error('clipping '+[n,i,x,y]);
   const dest=4*pix(i%5*128+x,Math.floor(i/5)*112+y,640);
   px.copy(dst,dest,a,a+3);dst[dest+3]=255;
   const [red,gg,blue]=[px[a],px[a+1],px[a+2]];
   pts.push([x,y]);
   if(gg>red*1.14+5&&gg>blue*1.15+8)green.push([x,y]);
  }
  const right=Math.max(...pts.map(a=>a[0])),yTip=med(pts.filter(a=>a[0]>=right-2).map(a=>a[1]));
  info.push({i,x0,y0,ww,hh,right,yTip,green:green.length,head:Math.round(x0+k*med(head)),feet:Math.round(x0+k*anchor),pixels:pts.length});
 }
 const title=path.join(cache,'m'+n);
 await sharp(dst,{raw:board}).png().toFile(title+'.png');
 fs.writeFileSync(title+'.json',JSON.stringify(info));
 console.log(n,f.name,k.toFixed(3),Math.min(...info.map(c=>c.pixels)),Math.max(...info.map(c=>c.pixels)),info.map(c=>c.right).join(','))
}
(async()=>{const input=process.argv.slice(3).map(Number);for(const n of (input.length?input:fs.readdirSync(dir).flatMap(v=>/^m\d+\.png$/.test(v)?[+v.slice(1,-4)]:[])))try{await pack(n)}catch(e){console.error(e.message);process.exitCode=1}})();

// Convert the green prop pass to transparent interchangeable pixel layers.
// node tools/build-motion-layers.cjs workspace/cells [number ...] (requires sharp)
'use strict';
const fs=require('node:fs'),sharp=require('sharp'),path=require('node:path');
const catalog=require('../js/weapon-catalog.js');
const dir=process.argv[2],assets=path.join(__dirname,'../assets/acts');
fs.mkdirSync(assets,{recursive:true});
const raw={width:640,height:560,channels:4};
const colors={
 broom:'7c4237 be7636 edb54b ffdf79',paddle:'6e4329 b66e33 e29b59 f2ca80',pole:'303144 685667 a39aab d8ceba',
 brush:'164e67 217f89 35b3ac 93f1d7',rod:'2a365a 576382 a8b4c7 f5fbff',telescope:'233255 1d6ea6 47c9e0 cbffff',
 washer:'25345d 315395 488dde a3d9fc',springJet:'673247 a9473b ee8736 ffd184',
 basin:'254474 366ca4 5acdd7 b1ffff',bucket:'7c4220 b4662b e5a03e ffd88d',voidBasin:'290d48 49166d 8638ca cb80ff',
 slipper:'7e2348 c64169 ff7693 ffc1be',warpSlipper:'283b59 22758c 33cabc b5ffe8',
 baton:'141129 25263f 424767 8b93a6',cane:'532039 84303e d67740 ffd585',
 gauntlet:'382d55 575776 939cb5 f5eece',rocket:'571839 a22330 e74424 fda439',antiGlove:'36236a 6b3bc5 b466fd f4aaff',
 pistol:'231d33 3c3d58 7b879d c3deee',rayGun:'194074 177bb2 39d9db d5ffff',
 crate:'5a2e29 9c482f e18044 ffdaa2',vending:'7a1d38 9e2931 e43732 ff8882',truck:'323258 646c91 bbc9e1 f5f8ff',
 stool:'733638 b6593d de9738 f9df84',chair:'273451 475776 849fc9 c2e1ed',
 hose:'17404b 197d72 3eaf86 75e9a8',towel:'801b4d c43575 f97ea0 fff0e6',
 card:'6d3950 da9885 ffe2c8 ffffe7',splitBlade:'323867 6375b2 b9eafa ffffff',
 drill:'143c59 1c6f87 37b0b5 a7f4ee',powerTool:'7d2d25 c94422 f48027 ffde57'
};
const rgb=s=>parseInt(s,16)*256+255;
const ink=rgb('1c142b'),gold=rgb('ffc343'),light=rgb('f6feff'),metal=rgb('89abc7'),red=rgb('f64232');
const palettes=Object.fromEntries(Object.entries(colors).map(([k,s])=>[k,[ink,...s.split(' ').map(rgb)]]));
const file=(name,buf)=>sharp(buf,{raw}).webp({lossless:true,effort:4}).toFile(path.join(assets,name+'.webp'));
const pixel=(x,y)=>4*(640*y+x);
function layer(body,overlays,n,i){
 const left=i%5*128,top=Math.floor(i/5)*112,pos=(x,y)=>pixel(left+x,top+y);
 const mask=new Set(),all=[],edge=[];
 for(let y=1;y<111;y++)for(let x=1;x<127;x++){
   const j=pos(x,y),r=body[j],g=body[j+1],b=body[j+2];
   if(body[j+3]&&g>r*1.11+4&&g>b*1.13+3){mask.add(j);all.push({x,y,j,g})}
 }
 // Exclude reflected colour in the giant's feet, and trim isolated tint
 // pixels on the clothes. They must never anchor the handle or the wheels.
 if((n===15&&i>=15)||all.length<3)return;
 for(let k=all.length-1;k>=0;k--){
   const {j}=all[k];
   if(![-2564,-2560,-2556,-4,4,2556,2560,2564].some(d=>mask.has(j+d))){
     mask.delete(j);all.splice(k,1);
   }
 }
 if(all.length<3)return;
 // Assign the outline that lies outside the actor to the prop. Keep fingers in front.
 for(const {x,y} of all)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const j=pos(x+u,y+v);
   if(body[j+3]&&!mask.has(j)&&body[j+1]<80&&body[j]<85&&body[j+2]<90&&(!body[pos(x+2*u,y+2*v)+3]||body[j+1]>body[j]*1.15)){
     mask.add(j);edge.push({x:x+u,y:y+v,j,g:0})
   }
 }
 const minX=Math.min(...all.map(p=>p.x)),maxX=Math.max(...all.map(p=>p.x)),minY=Math.min(...all.map(p=>p.y)),maxY=Math.max(...all.map(p=>p.y));
 const w=maxX-minX+1,h=maxY-minY+1,mx=(maxX+minX)/2,my=(maxY+minY)/2;
 const leftHead=n===4&&i>=8&&i<=11;
 const end=leftHead?minX:maxX;
 const head=all.filter(p=>Math.abs(p.x-end)<7),hy=head.reduce((z,p)=>z+p.y,0)/head.length;
 const back=all.filter(p=>Math.abs(p.x-end)>w*.67),by=back.reduce((z,p)=>z+p.y,0)/(back.length||1);
 const slope=(hy-(back.length?by:my))/((leftHead?-1:1)*w*.77);
 const both=all.concat(edge);
 for(const {j} of both)body.writeUInt32BE(0,j);
 for(const [id,buf] of Object.entries(overlays)){
   const pal=palettes[id];
   if(!pal)throw Error('Missing palette '+id);
   function put(x,y,col){
     x=Math.round(x);y=Math.round(y);
     if(x<1||x>=127||y<1||y>=111)return;
     const j=pos(x,y);
     if(!body[j+3])buf.writeUInt32BE(col,j);
   }
   const block=(x,y,w,h,col)=>{for(let v=0;v<h;v++)for(let u=0;u<w;u++)put(x+u,y+v,col)};
   const rod=['rod','telescope','pole','paddle'].includes(id);
   for(let {x,y,g}of both){
     const a=x-minX,b=y-minY,frac=a/w;
     let c=pal[g<36?0:g<95?1:g<163?2:g<222?3:4];
     if(rod)continue;
     if(g>45){
       if(id==='brush'&&frac>.82&&a%3===1)c=pal[1];
       if(id==='springJet'&&frac>.37&&frac<.65)c=(a+b)%7<2?gold:red;
       if(id==='bucket'&&(a%5===0||b===h-4))c=pal[1];
       if(id==='voidBasin'&&b<.53*h)c=((a+b)%9===0)?light:ink;
       if(id==='warpSlipper'&&Math.abs(x-mx)+Math.abs(y-my)<4)c=gold;
       if(id==='antiGlove'&&((x+y)%9<2))c=rgb('56fffe');
       if(id==='rocket'&&a%9<2)c=gold;
       if(id==='rayGun'&&b>h*.38&&b<h*.6)c=rgb('ff4cf5');
       if(id==='crate'&&b<5&&a%5<2)c=light;
       if(id==='vending'&&b>3&&b<.57*h)c=(a%6<2||b%6<2)?ink:[metal,gold,light][Math.floor(a/6)%3];
       if(id==='truck'){
         if(b<.56*h)c=frac>.56?(b<3||frac>.91||frac<.64?light:rgb('2676a3')):metal;
         else if(b<.66*h)c=ink;
         else if(b<.76*h)c=frac>.84?gold:light;
         else c=pal[2];
       }
       if(id==='chair'&&b>h*.4)c=metal;
       if(id==='towel'&&a%7<2)c=light;
       if(id==='card'&&Math.abs(x-mx)+Math.abs(y-my)<2.8)c=red;
       if(id==='splitBlade'&&(x+y)%4===0)c=rgb('7099ec');
       if(id==='powerTool'&&frac>.72)c=a%3<2?metal:ink;
     }
     put(x,y,c);
   }
   if(rod){
     const radius=id==='pole'?4:id==='paddle'?2.6:2;
     for(let x=minX-1;x<=maxX+1;x++){
       const y=Math.round(hy+(x-end)*slope),d=Math.abs(x-end);
       const size=Math.ceil(id==='paddle'&&d<Math.min(17,w*.37)?5:radius);
       for(let b=-size;b<=size;b++){
         let c=(Math.abs(b)===size||x===minX-1||x===maxX+1)?ink:b<0?pal[4]:b===0?pal[3]:pal[1];
         if(id==='telescope'&&d%12===4&&Math.abs(b)<size)c=gold;
         if(id==='pole'&&d<11&&d>7&&Math.abs(b)<size)c=gold;
         put(x,y+b,c);
       }
     }
   }
   if(id==='cane'){const x=Math.abs(minX-60)>Math.abs(maxX-60)?minX:maxX,y=x===maxX?hy:by;
     block(x-3,y-3,7,7,ink);block(x-2,y-2,5,5,gold);block(x-2,y-2,2,2,light)}
   if(id==='truck'){
     for(const x of [minX+6,maxX-5]){
       block(x-4,maxY-2,9,6,ink);block(x-3,maxY-3,7,8,ink);block(x-2,maxY-1,5,4,metal);
       block(x-1,maxY,3,2,ink);
     }
   }
   if(id==='rayGun')block(maxX-3,hy-3,5,5,light);
   if(id==='chair'){block(minX+2,minY+3,w-4,3,red);block(minX,minY,w,2,light)}
   if(id==='vending')block(mx-3,maxY-4,8,3,ink);
   if(id==='towel')for(const p of all){
      if(p.x<minX+4||p.x>maxX-4)for(let j=1;j<=3;j++)put(p.x,p.y+j,pal[j+1]);
   }
 }
}
(async()=>{
 const ns=process.argv.slice(3).map(Number);
 for(const [i,f] of catalog.families.entries()){
   const n=i+1;
   if([1,2,3,5].includes(n)||(ns.length&&!ns.includes(n)))continue;
   const source=path.join(dir,'m'+n+'.png');
   if(!fs.existsSync(source))throw Error('missing '+source);
   const body=await sharp(source).ensureAlpha().raw().toBuffer();
   if(f.members.length>1){
     const overlays=Object.fromEntries(f.members.map(id=>[id,Buffer.alloc(body.length)]));
     for(let j=0;j<25;j++)layer(body,overlays,n,j);
     for(const [id,buf] of Object.entries(overlays)){
       if(!buf.some(x=>x))throw Error(id+' missing');
       await file(f.code+'-'+id,buf);
     }
   }
   await file(f.code,body);
 }
})().catch(e=>{console.error(e);process.exitCode=1});

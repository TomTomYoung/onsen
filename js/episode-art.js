'use strict';
// The event maps use the same feet positions and 960-wide stage as the festival.
// Keep the stage fixed. Only an explicit detail shot can change its framing.
const EpisodeArt = (() => {
const assets={},cache=new Map();
let g;
const directory={
  mother:['extra',[66,252,66,84]],mugi:['extra',[66,0,66,84]],dad:['extra',[66,168,66,84]],boy:['extra',[66,84,66,84]],
  bike:['old',[2,256,124,82]],van:['old',[204,256,188,114]],bat:['D',[728,413,355,261]]
};
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function round(x,y,w,h,r,fill,stroke,sw=2){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke()}}
function path(points,c,width=2,fill=false){g.beginPath();for(let [x,y] of points)g.lineTo(Math.round(x),Math.round(y));if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}}
function txt(s,x,y,sz=18,col='#fff6db',align='center',stroke=0){g.font=sz+'px Dot, sans-serif';g.textAlign=align;g.textBaseline='middle';if(stroke){g.strokeStyle='#151529';g.lineWidth=stroke;g.strokeText(s,x,y)}g.fillStyle=col;g.fillText(s,x,y)}
function ell(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
function sprite(key,x,y,h=88,flip=false,drop=true,angle=0,idle){
 const [k,src]=directory[key],w=Math.round(h*src[2]/src[3]);
 if(idle&&!angle&&IdleSprites.draw(g,assets,IdleSprites.resolve(key),idle,x,y,h,
   /^(?:[bw]\d+|dad|mother|boy|mugi)$/.test(key)?flip:!flip,/^b\d+$/.test(key),false,drop))return w;
 if(drop)ell(x,y-2,w*.34,Math.max(5,w*.069),'#1711266b');
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(flip?-1:1,1);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(assets[k],...src,Math.round(-w/2),-h,w,h);g.restore();g.imageSmoothingEnabled=false;return w
}
function map(n,x=0,y=0,w=960,h=536){g.imageSmoothingEnabled=false;if(n==='G'){g.drawImage(assets.G,x,y,w,h);return}let k=n[0],i=+n[1];g.drawImage(assets[k],(i%2)*836+3,(i>>1)*470+3,830,463,x,y,w,h)}
function imgBox(n,x,y,w,h){round(x-4,y-4,w+8,h+8,5,'#17182d','#efc685');map(n,x,y,w,h)}
function scan(x,y,w,h){for(let i=y;i<y+h;i+=4)rect(x,i,w,1,'#0c143338')}
function pin(x,y,c='#ffcc5f'){path([[x-15,y-9],[x+15,y-9],[x,y+11]],'#171628',1,true);path([[x-12,y-7],[x+12,y-7],[x,y+7]],c,1,true);path([[x-7,y-6],[x+7,y-6],[x,y+2]],'#fffdb8',1,true)}
function label(s,x,y,col='#ffdc8d',size=17){let w=s.length*size+26;round(x-w/2,y-16,w,32,4,'#12142cef',col,1.5);txt(s,x,y+1,size,col)}
function ret(x,y,r,c='#ffdf76'){for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){let a=[[x+i*(r-13),y+j*r],[x+i*r,y+j*r],[x+i*r,y+j*(r-13)]];path(a,'#261723',6);path(a,c,3)}}
function spark(x,y,R){g.save();g.translate(x,y);for(let i=0;i<13;i++){g.rotate(2.4);path([[2,-4],[R*(.62+.4*Math.sin(2.7*i)),0],[2,5]],'#fe8939',1,true);path([[2,-2],[R*(.56+.31*Math.sin(2.7*i)),0],[2,3]],'#fff8bb',1,true)}ell(0,0,R/5,R/5,'#fffce3');g.restore()}
function orb(x,y,c='#ff3755'){g.save();g.shadowColor=c;g.shadowBlur=18;ell(x,y,13,13,c);ell(x,y,9,9,'#ffd184');ell(x-3,y-3,5,5,'#fffde2');g.restore()}
function guide(x1,y1,x2,y2,c){g.save();g.setLineDash([10,6]);path([[x1,y1],[x2,y2]],'#15172f',6);path([[x1,y1],[x2,y2]],c,3);g.restore()}
function plate(x,y){ell(x,y+3,27,11,'#491d28');ell(x,y,27,11,'#fff8dc');ell(x,y-2,22,8,'#ad4523');for(let i=0;i<32;i++)rect(x-19+((i*73)%35),y-6+(i*53)%9,6,2,['#ecab4d','#87351d','#ffd76d','#62933c'][i%4]);}
function flowers(x,y){for(let j=-3;j<=3;j++){let Y=y-22-14*Math.abs(Math.sin(j*2.1));path([[x,y],[x+j*5,Y]],'#116453',3);ell(x+j*5,Y,6,6,j%2?'#fff9e4':'#ffb8ba');ell(x+j*5,Y,2.5,2.5,'#ffb724')}}
const locals={desk:['office'],lobby:['bandai',1,2,0],inn:['bandai',1,2,1],manbath:['baths',1,2,0],bath:['baths',1,2,1],hall:['hallMap'],stage:['stageMap'],spring:['springMap'],flat:['rooms',1,2,0],boiler:['rooms',1,2,1],pit:['dryPool'],town:['town'],bld:['town',489,145,860,456],park:['town',0,215,649,395],plaza:['town',382,258,881,485],shop:['town',850,235,682,379],street:['town',541,435,961,571],spa:['town',285,519,901,505],gate:['town',0,17,510,356],bank:['town',992,583,541,431]};
for(let [l,n] of Object.entries({f:'foyers',r:'residence',i:'interests',u:'utility',t:'atelier'}))for(let k=0;k<6;k++)locals[l+k]=[n,3,2,k];
for(let j=0;j<4;j++)for(let k=0;k<4;k++)locals['v'+(j*4+k)]=[j===3?'ridgeRooms':'ridgeHide'+j,2,2,k];
Object.assign(locals,{
ksLanding:['ksService',2,2,0],ksRoof:['ksService',2,2,1],ksFilter:['ksService',2,2,2],ksControl:['ksService',2,2,3],
ksWaiting:['ksTown',2,2,2],ksPark:['ksTown',2,2,3],ksHall:['ksUnder',2,2,1],ksEntry:['ksUnder',2,2,3],
ksSeal:['ksOld',1,2,0],ksOpen:['ksOld',1,2,1],ksYomi:['ksNew',1,2,0],ksBath:['ksNew',1,2,1]});

function split(sheet,key,cols,rows,cw,ch){for(let i=0;i<cols*rows;i++)directory[key+i]=[sheet,[i%cols*cw,Math.floor(i/cols)*ch,cw,ch]]}
split('battleFoes','e',5,4,132,108);split('fieldProps','p',4,4,144,144);split('homeProps','o',5,6,72,60);split('ridgeFoes','q',6,4,200,180);
for(let i=0;i<31;i++){directory['w'+i]=['walkCast',[0,i*336+84,66,84]];directory['b'+i]=['battleCast',[i%8*96,Math.floor(i/8)*96,96,96]]}
const suits=['yaku','suit','zom','big','cop','guy','sword','teen','gran','oldm','nurse','tech','school','lil','kid2','mourning','oni','kappa','teddy','god','thief','knight','vamp','wolf','dog','idol','robot','plant','skel','gh','demon','hag','wres','sumo','red','king','sam','monk','ninja','gor','doc','ins','chef','gov','star','swat','acto','mer'];
for(let i=0;i<81;i++)locals['m'+i]=['g'+Math.floor(i/9),3,3,i%9];
suits.forEach((name,i)=>directory[name]=['s'+Math.floor(i/16),[3+(i%4)*314,2+(Math.floor(i/4)%4)*314,308,309]]);
function sheet(key){
  return ({A:'akA',B:'akB',C:'akC',G:'akBridge',extra:'castExtras',old:'akKids',D:'akD'})[key]||
    (/^([sg][0-9]|exhibit)$/.test(key)?'episode-'+key:key);
}
function loadImage(key){
  const id=sheet(key);
  if(assets[key])return;
  if(art[id]){assets[key]=art[id];return}
  if(!cache.has(key)){
    const pic=new Image();
    cache.set(key,IdleSprites.loadSheet(pic,asset(id)).then(()=>{assets[key]=pic}).catch(err=>{cache.delete(key);throw err}));
  }
  return cache.get(key);
}
async function load(book){
  const sheets=new Set([...Object.keys(ScenarioMotion.sheets()),'storyPoses','walkCast','partyAttacks','battleCast','battleFoes','homeProps','fieldProps','ridgeFoes','extra','old','D','s0','s1','s2']);
  const views=Object.values(layouts).filter(view=>view.n===book.k);
  if(book.k===3||book.k===23)sheets.add('residence');
  for(const shot of [...book.shots,...views]){
    const key=shot.map.split('.')[0];
    sheets.add(locals[key]?.[0]||key[0]);
    if(shot.actors.includes('screen,'))sheets.add('A');
    if(shot.actors.includes('reel,'))sheets.add('exhibit');
    if(shot.actors.includes('ministage,')){sheets.add('g5');sheets.add('A')}
  }
  await Promise.all([...sheets].map(loadImage));
}
function background(d,combat){
 let [name,fx]=d.map.split('.');let top=combat?-15:0,h=combat?548:536;if(!locals[name]){if(!/^[ABC][0-3]$|^G$/.test(name))throw Error('unknown map '+name);map(name,0,top,960,h)}
 else{let [a,c,r,i,z]=locals[name],pic=assets[a],w=pic.width,b=pic.height,x=0,y=0;
 if(z){x=c;y=r;w=i;b=z}else if(c){w/=c;b/=r;x=i%c*w;y=Math.floor(i/c)*b}
 let cut=a.startsWith('g')&&a!=='gate'?7:2;
 g.imageSmoothingEnabled=false;g.drawImage(pic,Math.round(x+cut),Math.round(y+cut),Math.round(w-2*cut),Math.round(b-2*cut),0,top,960,h)}
 if(fx){let tint={n:'#11144977',red:'#65022054',d:'#150e3893',s:'#f7973750',blue:'#104d8166',g:'#0f635452',past:'#8c502f45',v:'#42187363'};rect(0,0,960,536,tint[fx]||'#15122547');if(fx==='past')scan(0,0,960,536)}
}
function spotlight(x,y,r,c){let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,grad)}
function notice(x,y,words,active=false){
 let lines=words.split('/'),width=Math.max(...lines.map(s=>[...s].reduce((n,x)=>n+(x.charCodeAt(0)<128?11:19),0)))+42,height=lines.length*31+18;
 x=Math.max(12,Math.min(948-width,x-width/2));y-=height/2;
 round(x,y,width,height,5,'#151731f5',active?'#8df1db':'#e3be8a',2);
 lines.forEach((s,j)=>txt(s,x+width/2,y+25+j*31,19,j===0?'#ffe09b':'#f3f1fb'))
}
function chain(x,y,x1,y1){let count=Math.hypot(x1-x,y1-y)/9;for(let j=0;j<=count;j++){let x2=x+(x1-x)*j/count,y2=y+(y1-y)*j/count;ell(x2,y2,8,j%2?3:6,'#1c1630');ell(x2,y2,7,j%2?2:4,'#dfe8ef');if(j%2===0)ell(x2,y2,4,2,'#392931')}}
function box(x,y,w,h,txt1){round(x-w/2,y-h/2,w,h,3,'#f6e7c2','#6b3d2e',4);txt(txt1,x,y,18,'#58392d')}
function trick(key,x,y,h,z,idleMs,acting){
 switch(key){case 'vbox':round(x-63,y-77,126,97,8,'#291732','#110d22',5);round(x-63,y-96,126,83,8,'#681c3c','#deb571',4);round(x-55,y-88,110,67,3,'#401833','#a36247',2);rect(x-4,y-78,8,47,'#fbd784');rect(x-23,y-66,46,8,'#fbd784');rect(x-11,y-18,22,15,'#c69250');break;
case 'clock':ell(x,y,40,40,'#321a1d');ell(x,y,38,38,'#af753e');ell(x,y,33,33,'#ffedcb');for(let n=0;n<12;n++)ell(x+27*Math.cos(Math.PI*n/6),y+27*Math.sin(Math.PI*n/6),2,2,'#70482d');path([[x+2,y-25],[x,y],[x-19,y-3]],'#31253c',5);path([[x,y],[x+16,y+21]],'#c33423',3);break;
case 'can':ell(x,y-5,46,18,'#171829');rect(x-45,y-24,90,20,'#525679');ell(x,y-24,46,22,'#222442');ell(x,y-26,43,20,'#c7cae1');ell(x,y-27,38,15,'#707392');for(let i=-2;i<=2;i++)ell(x+i*13,y-27,5,6,'#282c49');rect(x-25,y-5,50,11,'#f8dc96');break;
case 'drum':rect(x-36,y-53,72,50,'#3d202b');rect(x-33,y-53,66,48,'#a73428');for(let j=-2;j<=2;j++)rect(x+j*13,y-46,3,36,'#efa961');ell(x,y-51,39,20,'#271425');ell(x,y-53,36,18,'#fae4b7');ell(x,y-53,30,15,'#cfa46a');ell(x,y-53,28,14,'#fff4da');break;
case 'lamp':spotlight(x,y-36,84,'#ffe49e97');rect(x-10,y-18,20,18,'#432544');rect(x-22,y-65,44,53,'#652d25');rect(x-18,y-60,36,42,'#ffdf88');for(let i=0;i<4;i++)rect(x-19,y-56+i*11,39,3,'#c97a41');rect(x-24,y-68,48,8,'#302332');break;
case 'blade':rect(x-8,y-134,16,102,'#182448');rect(x-5,y-128,10,98,'#74badc');rect(x-5,y-128,6,98,'#ebfcfd');rect(x-6,y-35,12,35,'#28204a');rect(x-4,y-34,8,32,'#b35934');rect(x-25,y-36,50,10,'#56212d');rect(x-22,y-35,44,6,'#ffdc77');ell(x,y-31,7,7,'#1cbdaa');break;
case 'seat':rect(x-31,y-74,62,47,'#372031');rect(x-26,y-69,52,34,'#855333');for(let k of [-1,1])rect(x+k*27-4,y-38,8,43,'#462436');round(x-37,y-39,74,25,5,'#b64c41','#301332',4);rect(x-32,y-34,64,5,'#ef9874');break;
case 'bag':round(x-20,y-79,40,60,12,'#593631','#fffacf',5);rect(x-38,y-57,76,61,'#5d372c');rect(x-34,y-53,68,52,'#dca562');rect(x-34,y-53,68,5,'#f7d090');break;
case 'lasso':g.strokeStyle='#ffc375';g.lineWidth=6;g.beginPath();g.ellipse(x,y,h,z||35,0,0,7);g.stroke();break;
case 'plus':round(x-54,y-7,108,14,4,'#ecb360','#271526',4);round(x-8,y-44,16,88,4,'#ecb360','#271526',4);break;

case 'neck':{
let a=320,b=171;round(x-a/2,y-b/2,a,b,2,'#36645f','#d6b986',5);rect(x-134,y-71,268,14,'#528682');rect(x-134,y+58,265,13,'#924a47');ell(x,y+80,125,40,'#2a2141');ell(x,y+78,118,36,'#f8f3e0');rect(x-57,y-72,114,121,'#372339');rect(x-51,y-60,102,110,'#df8c66');rect(x-46,y-39,92,89,'#f8bf88');ell(x,y+45,58,22,'#6d4139');ell(x,y+40,49,21,'#f8bf88');for(let j=-10;j<=10;j++){let t=15+8*Math.cos(j*2)+Math.abs(j)*4;rect(x+j*7-6,y-80,15,t+14,'#151530');rect(x+j*7-5,y-80,12,t+9,'#31244c');rect(x+j*7-3,y-80,4,t-3,'#503b67')}rect(x-4,y-58,8,48,'#6f5450');for(let j=0;j<6;j++)rect(x-4+j%2*3,y-44+j*5,6,3,'#ebe2c9');round(x-10,y-19,20,20,4,'#bcc7d1','#43263a',4);round(x-8,y-8,17,29,3,'#fff3c4','#44324b',4);rect(x-3,y+5,6,10,'#b38463');ret(x,y+3,37,'#faffd7');break}

case 'stroller':rect(x-38,y-36,46,11,'#3a2b46');for(let dx of [-32,18]){ell(x+dx,y,11,11,'#241b35');ell(x+dx,y,6,6,'#acb6ca');path([[x+dx,y],[x-10,y-42]],'#49405a',6)}ell(x-5,y-48,43,23,'#441d3b');ell(x-5,y-50,39,20,'#d66d5b');ell(x-5,y-54,36,10,'#f6dbb3');path([[x-40,y-51],[x-55,y-78],[x-68,y-78]],'#2a2e44',6);ell(x-28,y-69,22,24,'#54233f');ell(x-28,y-71,19,20,'#c15951');rect(x-46,y-62,78,10,'#edb874');break;
case 'ink':ell(x,y,h,h*1.10,'#080715e8');for(let i=0;i<14;i++){let a=i*Math.PI/7;ell(x+h*.9*Math.cos(a),y+h*.97*Math.sin(a),h*.34,h*.27,'#090718ee')}ell(x+h*1.16,y-h*.68,h*.13,h*.13,'#120e1c');ell(x-h*.64,y+h*1.17,h*.13,h*.20,'#120e1c');break;
case 'cup':rect(x-16,y-29,32,33,'#443441');rect(x-13,y-23,26,25,'#eadcc5');ell(x,y-26,19,10,'#fff0d7');ell(x,y-26,15,7,'#502834');break;
case 'sleeve':path([[x,y],[x+80,y-96]],'#161222',21);path([[x,y],[x+80,y-96]],'#5a4840',11);path([[x+43,y-63],[x+56,y-53]],'#ffcd79',6);break;
case 'reel':{let im=assets['exhibit'],num=h-1,wide=z===0;let sw=im.width/2,sh=im.height/2;round(x-367,y-210,734,422,4,'#f7ecdc','#1e1728',7);g.drawImage(im,num%2*sw+4,Math.floor(num/2)*sh+4,sw-8,sh-8,x-356,y-200,712,400);if(!wide){for(let i of [-1,1]){rect(x+(i===-1?-358:126),y-202,232,404,'#0f1224');rect(x+i*125-2,y-202,4,404,'#b3a384');for(let t=-166;t<=166;t+=33)rect(x+i*152-7,y+t,14,17,'#554d4d')}}break}
case 'parade':
 for(let j=9;j>=0;j--){
   const w=201+(9-j)*18,foot=260+(9-j)*22;
   for(const side of [-1,1]){
     const idle=ScenarioMotion.idleAt('parade'+side+'_'+j,idleMs),at=x+side*w;
     if(acting?.posture&&ActorPoses.draw(g,assets,IdleSprites.resolve('wres'),acting.posture,
        acting.progress,idle,at,foot,92,side===1))continue;
     sprite('wres',at,foot,92,side===-1,true,0,idle);
   }
 }
 break;
case 'plates':for(let i=-1;i<2;i++)box(x+135*i,y,126,45,'残り'+['六','四','二'][i+1]+'万円');break;

case 'coin':ell(x,y,18,12,'#542232');ell(x,y-2,16,11,'#f2b24c');txt('10',x,y-2,14,'#8b4122');break;
case 'ring':ell(x,y,23,21,'#542a1d');ell(x,y-2,21,19,'#ffce5a');ell(x,y-2,15,13,'#493653');ell(x,y-22,9,7,'#f7faff');break;
case 'cord':for(let i=0;i<3;i++){g.beginPath();g.moveTo(x,y+i*4);g.bezierCurveTo(x+60,y+50,h-65,z+40,h,z+i*4);g.strokeStyle=i===0?'#491931':'#ff4a52';g.lineWidth=i===0?7:3;g.stroke()}break;
case 'triangle':path([[x-41,y],[x,y-80],[x+41,y]],'#fcdb78',4);break;
case 'screen':imgBox('A0',x,y,h,z);break;
case 'passage':{
  // The unprinted right side of Shirai's photograph shows the open exit.
  round(x-158,y-219,306,225,2,'#382e31','#211922',8);
  rect(x-150,y-212,290,209,'#534447');
  rect(x-87,y-205,205,205,'#161e30');
  rect(x-70,y-184,175,184,'#242d43');
  rect(x-70,y-12,175,12,'#827166');
  path([[x-87,y-205],[x-9,y-180],[x-9,y+9],[x-87,y]],'#413a42',3,true);
  for(let i=0;i<6;i++)rect(x-81+i*11,y-178+i*2,8,176-i,'#685652');
  rect(x-80,y-84,71,9,'#352e31');
  ell(x-22,y-79,6,6,'#dbc7a4');
  break;
}
case 'shade':path([[x-30,y],[x+35,y],[x+121,y+64],[x+67,y+56]],'#0c0d22a6',2,true);break;
case 'mic':path([[x-14,y+17],[x+11,y-12]],'#151225',14);path([[x-14,y+17],[x+11,y-12]],'#afb4e5',9);ell(x+12,y-14,15,15,'#1b1124');ell(x+12,y-14,12,12,'#e276aa');ell(x+9,y-19,5,4,'white');break;
case 'speaker':round(x-34,y-94,68,95,5,'#22233d','#a0a6bc',3);for(let [j,r] of [[28,23],[71,12]]){ell(x,y-j,r,r,'#111428');ell(x,y-j,r*.83,r*.83,'#606078');ell(x,y-j,r*.38,r*.38,'#141327')}break;
case 'hole':ell(x,y,89,36,'#d499f9');ell(x,y,83,33,'#783f88');ell(x,y,74,26,'#070219');break;
case 'chest':for(let j of [-1,1]){round(x+j*142-46,y-136,94,136,4,j===1?'#304993':'#ad3437','#f3c671',3);rect(x+j*142-43,y-122,87,5,'#ebb870');rect(x+j*142-43,y-15,87,5,'#f9c055');ell(x+j*142-30,y-61,6,6,'#fece7d')}break;
case 'ministage':round(x-77,y-92,154,96,3,'#3a2532','#ffdc79',5);map('A0',x-70,y-85,140,75);let bg=assets.g5;g.drawImage(bg,564,6,540,299,x-70,y-85,140,75);break;
case 'torch':orb(x,y);spotlight(x,y,h,'#ffb643bb');break;
case 'gem':path([[x-31,y-12],[x-12,y-30],[x+12,y-30],[x+31,y-12],[x,y+23]],'#83edff',1,true);path([[x-26,y-11],[x+25,y-11],[x,y+19]],'#3288ee',1,true);path([[x-11,y-12],[x,y-29],[x+9,y-12],[x,y+16]],'#3051d7',1,true);spark(x+16,y-10,17);break;
case 'sign':round(x-13,y-58,26,58,1,'#ffc47a','#673527');rect(x-9,y-51,18,38,'#fff0c4');rect(x-5,y-43,10,5,'#c7474a');break;
case 'hat':ell(x,y,27,6,'#643023');ell(x,y-7,18,13,'#ffbd3a');ell(x,y-1,28,4,'#ffe046');break;
case 'photo':for(let j=0;j<4;j++){let a=x+(j%2)*53,b=y+Math.floor(j/2)*51;round(a,b,52,50,1,j===2?'#080819':'#94a4c4','#f7ead0',3);sprite('demon',a+26,b+43,38,false,false)}break;
case 'lens':for(let i of [-1,1]){ell(x+i*16,y,17,13,'#301e2e');ell(x+i*16,y,14,10,'#c2e4ed')}break;

case 'blank':round(x-h/2,y-z/2,h,z,1,'#33232d','#b69469',9);rect(x-h/2+12,y-z/2+11,h-24,z-22,'#d2bd93');break;
case 'wheel':for(let j=0;j<3;j++){let a=x+j*22;path([[a,y],[a-18,y+100],[a-160,y+183]],'#4c413aab',5)}break;
case 'seats':for(let i=0;i<4;i++){let a=238+158*i;round(a-46,y-68,92,81,3,'#602a2d','#ce966b',3);round(a-49,y-17,98,36,3,'#a66341','#432325',3);label(''+(i+1),a,y-103)}break;
case 'tv':round(x-h/2,y-z/2,h,z,6,'#152538','#aca6aa',6);rect(x-h/2+8,y-z/2+9,h-16,z-18,'#50586c');break;
case 'rabbit':for(let a of [x-9,x+9])ell(a,y-14,6,19,'#ecdec1');ell(x,y,19,17,'#f4e7d8');for(let a of [x-7,x+7])ell(a,y-4,2,3,'#8c4835');break;
case 'mirror':round(x-70,y-172,140,172,4,'#8ebacc','#7e5129',8);path([[x-56,y-57],[x+14,y-147]],'#c3e9ea',6);break;

 case 'flag':path([[x,y],[x,y-112]],'#42303c',6);path([[x,y-110],[x+66,y-91],[x,y-70]],'#c53141',1,true);break;
 case 'chain':chain(x,y,h,z);break;
 case 'path':guide(x,y,h,z,'#ffde90');pin(h,z);break;
 case 'circle':ell(x,y,h,Math.round(h*.45),'#ae212477');g.lineWidth=4;g.strokeStyle='#ff6e5d';g.stroke();break;
 case 'cloth':round(x-32,y-16,65,34,4,'#fcb2bb','#a13e57');rect(x-30,y-12,61,4,'#fff2d7');break;
 case 'camera':round(x-48,y-27,96,55,6,'#25253b','#bcbbbf');round(x-29,y-38,33,13,1,'#34344a','#878a92');for(let [r,c] of [[23,'#a3b0c3'],[19,'#111529'],[12,'#415971'],[8,'#0f1940']])ell(x,y,r,r,c);ell(x-6,y-6,4,4,'#a1dcfa');rect(x+27,y-19,14,8,'#e8dfd2');break;
 case 'door':round(x-49,y-158,98,158,2,'#1c1b2c','#19152b',7);for(let j=0;j<5;j++)round(x-44+19*j,y-154,13,154,1,'#576581','#191630');rect(x-45,y-87,91,12,'#121428');break;
 case 'rope':path([[x,y],[h,z]],'#5e2f26',8);path([[x,y],[h,z]],'#ffd399',4);break;
 case 'spark':spark(x,y,h);break;
 case 'glow':spotlight(x,y,h,'#fff3a3ce');break;
 case 'orb':orb(x,y);break;case 'plate':plate(x,y);break;case 'flower':flowers(x,y);break;
 case 'ping':round(x-145,y-58,290,118,4,'#286077','#f0e2c4',5);rect(x-139,y-2,280,4,'#e8e9ca');rect(x-3,y-68,6,136,'#e5d6aa');rect(x-8,y-65,7,129,'#141e36');ell(x+68,y-29,7,7,'#fff1c8');break;
 case 'pool':ell(x,y,203,96,'#211422');ell(x,y-3,198,95,'#c9ccbb');ell(x,y,177,84,'#23b1b0');ell(x-25,y,146,62,'#5adac7');break;
 case 'coffin':round(x-136,y-42,272,99,2,'#64311f','#291b25',5);round(x-132,y-48,264,84,2,'#f8f3db','#cc9b5a',5);for(let j=-1;j<=1;j+=2)rect(x+j*100,y+37,10,17,'#e8ad56');break;
 case 'zip':for(let j=0;j<6;j++)rect(x+j%2*5,y+j*4,6,3,'#eae7ca');round(x-5,y-7,17,11,3,'#fff0bb','#442732');break;
 case 'pic':ret(x,y,h,'#fff5dc');break;
 case 'veil':rect(0,0,960,536,'#1113316a');break;
 default:throw Error('actor? '+key)
 }
}
function spriteId(key,k){
  const aliases={H:'w0',F:'w'+k,P:'b0',B:'b'+k,D:'dad',W:'mother',K:'mugi',J:'boy',S:'e18',G:'e0',U:'e19',T:'e4',X:'e6',L:'e5',R:'e8',Y:'e7',A:'e17'};
  return aliases[key]||key;
}
// A separate costume for Kenji. Draw his trouser cuffs, feet and wooden geta
// on the same grid as the resident sprites. A bare foot leads on the way back.
const footwearPalette={k:'#221726',b:'#643522',w:'#c57a39',g:'#fcd78b',r:'#9c2d30',s:'#da8e58',t:'#ffd799',d:'#141831',p:'#2d3752'};
const kenjiCuffs=[
  '....kddppppddk..',
  '....kddppppddk..',
  '....kddddddddk..',
  '....kkkkkkkkkk..'
];
const kenjiFoot=[
  '.....ktttttsk...',
  '.....kstttttsk..',
  '.....ksssrtsttk.',
  '.....ktsrkssttk.',
  '....kkkkkkkkkkkk',
  '....kgggggggggwk',
  '....kbwwwwwwwwbk',
  '....kkbkkkbbkkkk',
  '......kk..kk....'
];
const kenjiBare=[
  '.....ktttttsk...',
  '.....kstttttk...',
  '.....kstttttsk..',
  '.....ksttttttsk.',
  '.....kstttttttsk',
  '.....ksssssstttk',
  '.....kkkkkkkkkkk'
];
function drawKenji(x,y,h,flip,back,idle){
 const w=Math.round(h*66/84),u=h/55;
 ell(x,y-2,w*.34,Math.max(5,w*.069),'#1711266b');
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(flip?-1:1,1);

 g.save();g.beginPath();g.rect(-w/2,-h,w,h-8.5*u);g.clip();
 if(!IdleSprites.draw(g,assets,84,idle,0,0,h,false,false,false,false))
   g.drawImage(assets.extra,66,168,66,84,Math.round(-w/2),-h,w,h);
 g.restore();
 const pixels=(a,left,top)=>a.forEach((row,i)=>[...row].forEach((c,j)=>{
   if(c!=='.')rect(Math.round((left+j)*u),Math.round((top+i)*u),Math.ceil(u),Math.ceil(u),footwearPalette[c]);
 }));
 pixels(kenjiFoot,-10,-10);pixels(kenjiCuffs,-8,back?-11:-12);
 pixels(back?kenjiBare:kenjiFoot,-8,back?-7:-9);
 g.restore();
}
function setPiece(s,d,shot,stride,acting){
 if(!s)return;let [t,...extra]=s.split('~');let [m,sx,sy,sh,sz]=t.split(','),x=+sx,y=+sy,h=+sh||98,z=+sz||0;
 if(m==='tag'||m==='panel'||m==='note'||m==='card'){let str=extra.join(' ').replace(/_/g,' ');if(m==='tag')label(str,x,y,'#ffdf92',Math.min(20,+sh||17));else if(m==='card')box(x,y,h,+sz||52,str);else notice(x,y,str,m==='note');return}
 let key=m.replace(/[-*!^?+]/g,'');key=spriteId(key,d.k);
 if(!stride&&!m.includes('+')&&d.k===5&&key==='dad'&&shot&&shot.stage!=='kaori.16')return drawKenji(x,y,h,m.includes('-'),shot.stage==='kaori.14',acting?.idle);
 const combat=!!acting?.battle;
 if(!combat)key=key.replace(/^b(?=\d+$)/,'w');
 const costume=ScenarioMotion.supportingSlot(key);
 const role=ScenarioMotion.poseSlot(key);
 const upright=acting?.waiting||!m.includes('^');
 const row=IdleSprites.resolve(key);
 const nativeRight=/^(?:[bw]\d+|dad|mother|boy|mugi|guest|matron)$/.test(key);
 const left=nativeRight?m.includes('-'):!m.includes('-');
 if(!upright||acting?.posture){
   g.save();if(m.includes('?'))g.globalAlpha*=.45;
   const done=ActorPoses.draw(g,assets,row,acting?.posture||'down',acting?.progress??1,
     acting?.idle,x,y,h,left);
   g.restore();
   if(done)return;
 }
 if(stride&&upright){
   g.save();if(m.includes('?'))g.globalAlpha*=.45;
   const done=ScenarioGait.transit(g,assets,row,stride);
   g.restore();
   if(done){
     if(m.includes('!'))pin(x,y-h-14);
     if(m.includes('*'))ret(x,y-h*.50,Math.max(22,h*.48));
     return;
   }
 }
 if((acting?.idle||m.includes('+'))&&!stride&&upright&&!acting?.clip){
   g.save();if(m.includes('?'))g.globalAlpha*=.45;
   const done=IdleSprites.draw(g,assets,row,acting?.idle||{phase:0,fightPhase:0},x,y,h,left,combat,m.includes('+'));
   g.restore();
   if(done){
     if(m.includes('!'))pin(x,y-h-14);
     if(m.includes('*'))ret(x,y-h*.50,Math.max(22,h*.48));
     return;
   }
 }
 if(acting&&upright&&
   (costume!==undefined||role!==undefined&&!stride)){
   g.save();
   if(m.includes('?'))g.globalAlpha*=.45;
   const flip=m.includes('-');
   if(costume!==undefined){
     const right=['mother','mugi','dad','boy','guest','matron'].includes(key);
     ScenarioGait.support(g,assets,costume,{x,y,h,left:right?flip:!flip,idle:acting.idle,
       transit:stride?.transit,running:stride?.running,back:m.includes('+')});
   }else{
     const clip=acting.clip;
     const cel=clip?clip.frames[ScenarioMotion.gestureIndex(clip,acting.progress)].cel:
       ScenarioMotion.restCel(acting.idle?.index||0);
     ScenarioGait.lead(g,assets,{x,y,h:flip?-h:h},role,cel,acting.idle);
   }
   g.restore();
   if(m.includes('!'))pin(x,y-h-14);
   if(m.includes('*'))ret(x,y-h*.50,Math.max(22,h*.48));
   return;
 }
 if(stride&&!m.includes('^')&&/^[wb]\d+$/.test(key)){
   g.save();if(m.includes('?'))g.globalAlpha*=.45;
   ScenarioGait.cast(g,assets.walkCast,Number(key.slice(1)),x,y,h,stride);
   g.restore();
   if(m.includes('!'))pin(x,y-h-14);
   if(m.includes('*'))ret(x,y-h*.50,Math.max(22,h*.48));
   return;
 }
 if(directory[key]){let flip=m.includes('-');let orig=directory[key];if(d.k===5&&key==='gh')directory[key]=[orig[0],[317,944,280,309]];if(m.includes('+')&&key.startsWith('w')){directory[key]=['walkCast',[0,parseInt(key.slice(1))*336+168,66,84]]}
 g.save();if(m.includes('?'))g.globalAlpha*=.45;
 sprite(key,x,y,h,flip,true,0,acting?.idle);g.restore();directory[key]=orig;
 if(m.includes('!'))pin(x,y-h-14);if(m.includes('*'))ret(x,y-h*.50,Math.max(22,h*.48));
 }else if(key==='pin')pin(x,y);else if(key==='ret')ret(x,y,h);else trick(key,x,y,h,z,acting?.idleMs,acting)
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const plain=token=>token.replace(/[-*!^?+]/g,'');
const heroNames=['H','P'],partnerNames=['F','B','mourning'];
const isProp=name=>/^(o\d+|p\d+|passage|panel|card|note|tag|path|clock|plate|coffin|pin|pic|ret|cord|door|mirror|reel|spark|chain|glow|photo|chest|gem|rabbit|tv|camera|blank|speaker|van|bike)$/.test(name);
function castFor(shot){
  const cast={};
  for(const item of shot.actors.split(' ')){
    const [data,...extra]=item.split('~'),[code,x,y,h,z]=data.split(',');
    if(!code)continue;
    const k=plain(code);
    let id=k,n=1;
    while(cast[id])id=k+'_'+(++n);
    cast[id]={k,code,x:+x,y:+y,h:+h||0,z:+z||0,extra:extra.join('~')};
  }
  return cast;
}
function locate(cast,id){
  if(id==='lead')return cast.H||cast.P||cast.F||cast.B||cast[Object.keys(cast)[0]];
  if(id==='partner')return cast.F||cast.B||cast.mourning;
  if(id==='object')return Object.values(cast).find(o=>o.code.includes('!')||o.code.includes('*'))||
    Object.values(cast).find(o=>isProp(o.k));
  return cast[id];
}
function target(cast,key){
  if(key&&cast[key])return cast[key];
  return Object.values(cast).find(o=>o.code.includes('*')&&!isProp(o.k))||
    Object.values(cast).reverse().find(o=>!isProp(o.k)&&!heroNames.includes(o.k)&&!partnerNames.includes(o.k))||
    Object.values(cast).at(-1);
}
function camera(cast,point,scale){
  const a=locate(cast,point);
  if(!a)return EpisodeStage.wide;
  const tall=a.h||98;
  return [a.x,a.y-(isProp(a.k)?10:tall*.43),scale||1.48];
}
function frame(shot,prev,step){
  const layout=step.layout??(step.cut?shot.layout:prev.layout);
  const view=layouts[layout];
  const cast=step.layout||step.cut?castFor(view||shot):structuredClone(prev.cast);
  if(step.move){
    for(const [id,x,y,pose,h] of step.move){
      const a=locate(cast,id);
      if(x===null){delete cast[id];continue}
      const code=pose||a?.code||id;
      const v={...a,x,y,code,k:plain(code),h:h||a?.h||0};
      if(a)Object.assign(a,v);else cast[id]=v;
    }
  }
  const enemy=target(cast,step.foe);
  if(step.talk&&!step.move&&cast.H&&cast.F){
    for(const id of ['H','F']){
      const unit=cast[id];
      unit.code=EpisodeStage.facing({unit,x:unit.x},cast,true);
    }
  }
  // A speaker change, hit or fade does not reframe the scene.
  const cam=step.cut?EpisodeStage.wide:
    step.body||step.out?prev.cam:
    step.focus==='wide'?EpisodeStage.wide:
    step.zoom&&step.focus?camera(cast,step.focus,step.zoom):prev.cam;
  if(step.takeDown&&enemy)enemy.code=enemy.code.replace(/[*!]/g,'')+'^';
  for(const [id,{kind}] of Object.entries(step.perform||{})){
    const v=cast[id];
    if(!v)throw Error('Missing actor '+id+' for '+kind+' in '+shot.stage);
    if(ActorPoses.held[kind]){
      v.posture=ActorPoses.held[kind];
      if(!v.code.includes('^'))v.code=v.code.replace(/[*!]/g,'')+'^';
    }else if(kind==='rise'||kind==='wake'){
      delete v.posture;
      v.code=v.code.replaceAll('^','');
    }
  }
  const carry=step.cut?{}:prev;
  return {cast,cam,layout,cue:step.decor??(step.layout||step.cut?undefined:prev.cue),map:view?.map||shot.map,place:step.place||(!step.layout&&carry.place)||view?.head||shot.loc,music:step.music||prev.music||'town',
    hideInk:step.hideInk??carry.hideInk,shutter:step.shutter??carry.shutter,eggs:step.eggs??carry.eggs};
}
function actingAt(at,step,id,p,idleMs,previous,busy=false){
  const clip=step.reaction?.id===id&&p<1?step.reaction.clip:null;
  const unit=at.unit;
  if(reduced.matches)idleMs=null;
  const cue=step.perform?.[id];
  const wasDown=previous?.code.includes('^');
  const down=unit.code.includes('^');
  let posture=unit.posture,progress=p;
  if(cue){
    const local=p*(step.motion?.duration||step.effectMs)-(step.motion?.poseStart||0)-cue.start;
    if(local<0)posture=previous?.posture||(wasDown?'down':null);
    else{
      posture=cue.kind;
      progress=p===1?1:clamp(local/ActorPoses.duration[cue.kind],0,1);
    }
  }else if(down&&!wasDown&&previous&&!step.cut&&!step.layout){
    posture='fall';
    progress=step.attack?clamp((p-.46)/.54,0,1):at.p;
  }else if(!down&&wasDown&&!step.cut&&!step.layout&&!at.walking)posture='rise';
  const idle=busy||clip||at.stride||at.walking||isProp(unit.k)?null:ScenarioMotion.idleAt(id,idleMs);
  return {idle,idleMs,clip,posture,waiting:!!cue&&!posture,progress:reduced.matches?1:progress};
}
function draw(ctx,book,shot,current,prev,step,p,time,stats,idleMs=time){
  g=ctx;
  if(current.layout)return drawLayout(ctx,current,prev,step,p,idleMs);
  const eased=p*p*(3-2*p),pan=EpisodeStage.view(step.motion,p);
  const lerp=(a,b)=>a+(b-a)*pan*pan*(3-2*pan);
  const [cx,cy,z]=current.cam.map((v,i)=>reduced.matches?v:lerp(prev.cam[i],v));
  const hit=step.attack||step.impact;
  const pulse=Math.max(0,Math.sin((p-.43)*Math.PI*4))*(p<.68?1:0);
  const cast=current.cast,enemy=target(cast,step.foe),lead=locate(cast,'lead');
  const from=step.counter?enemy:lead, to=step.counter?lead:enemy;
  const slot=from&&ScenarioMotion.castIndex(spriteId(from.k,book.k).replace(/^b(\d+)$/,'w$1'));
  const strike=step.attack&&!step.block&&!step.ranged&&!reduced.matches&&from&&to&&
    slot!=null&&p>0&&p<1?ScenarioMotion.strike(slot,from,to,p,.43):null;
  g.save();
  g.translate(480,228);
  g.scale(z,z);
  g.translate(-clamp(cx,480/z,960-480/z),-clamp(cy,228/z,536-228/z));
  background(current.cue==='resting'?{map:'r2'}:shot,false);
  if(current.cue==='resting'){
    // Use the actual apartment futon. Keep the sleeper and bedding independent.
    g.save();g.translate(540,353);g.rotate(-Math.PI/2);
    g.drawImage(assets.residence,43,130,104,140,-42,-57,84,114);
    g.restore();
  }
  const ids=new Set([...Object.keys(cast),...Object.keys(step.motion?.tracks||{})]);
  for(const id of ids){
    const at=EpisodeStage.sample(step.motion,id,p,prev.cast[id],cast[id],reduced.matches);
    if(!at)continue;
    const {unit}=at,{k,h,z,extra}=unit;
    if(['resting','hall'].includes(current.cue)&&['panel','o21'].includes(k))continue;
    const code=EpisodeStage.facing(at,cast,false);
    let {x,y}=at;
    if(strike&&unit===from){ScenarioGait.attack(g,assets.partyAttacks,strike);continue}
    const acting=actingAt(at,step,id,p,idleMs,prev.cast[id],step.attack&&p<1&&(unit===from||unit===to));
    acting.battle=!!step.fighters?.includes(id);
    if(!reduced.matches&&step.attack&&unit===from&&to&&!step.block&&!step.ranged){
      const t=Math.min(1,p/.46,(1-p)/.4);
      const stop=Math.max(0,1-64/Math.max(1,Math.hypot(to.x-from.x,to.y-from.y)));
      x+=(to.x-from.x)*stop*t;
      y+=(to.y-from.y)*stop*t-Math.sin(t*Math.PI)*14;
    }
    if(step.attack&&unit===to)x+=Math.sign(to.x-from.x)*pulse*17;
    const token=[code,x,y,h,z].join(',')+(extra?'~'+extra:'');
    if(k==='ink'&&current.hideInk)continue;
    if(k==='ink'&&prev.hideInk){g.save();g.globalAlpha=step.effectMs?clamp((p-.32)/.68,0,1):eased;setPiece(token,book,undefined,at.stride);g.restore()}
    else if(at.alpha<1){g.save();g.globalAlpha=at.alpha;setPiece(token,book,undefined,at.stride,acting);g.restore()}
    else setPiece(token,book,undefined,at.stride,acting);
    if(k==='reel'&&(current.shutter||prev.shutter)){
      const closed=current.shutter?1:1-eased;
      for(const side of [-1,1]){
        const sx=x+(side<0?-356:356-230*closed);
        rect(sx,y-200,230*closed,400,'#101526');
        if(closed>0)rect(sx+(side<0?230*closed:0),y-200,3,400,'#9b835f');
      }
    }
  }
  if(step.ranged&&p>.31&&p<.6&&from&&to){
    path([[from.x,from.y-53],[to.x,to.y-50]],'#e64e48',9);
    path([[from.x,from.y-53],[to.x,to.y-50]],'#fff5ae',4);
  }
  if(hit&&pulse>0){
    const hitAt=step.impact?locate(cast,step.impact):to;
    if(hitAt)spark(hitAt.x,hitAt.y-46,pulse*84);
  }
  if(step.emotion)ScenarioGait.emotion(g,cast[step.emotion.id],step.emotion.kind,p,reduced.matches,cast);
  g.restore();
  if(current.eggs){
    // This same plate appears on the morning of both outcomes.
    round(320,78,320,104,7,'#432738','#eac88c',3);
    ell(480,132,137,43,'#ccd9ca');ell(480,128,130,40,'#fffae2');
    for(let i=0;i<3;i++){
      if(!(current.eggs&(1<<i))&&!(prev.eggs&(1<<i)))continue;
      const taken=!(current.eggs&(1<<i));
      const x=395+i*60,y=109-(taken?57*eased:0);
      g.save();if(taken)g.globalAlpha=1-eased;
      round(x,y,53,40,7,i===1?'#efbb4e':'#ad572e','#7f4225',2);
      round(x+4,y+6,45,29,5,'#ffdc76','#ffe796',2);
      path([[x+9,y+17],[x+34,y+17],[x+34,y+25],[x+17,y+25]],'#cf8b39',4);
      g.restore();
    }
  }
  if(step.dark||step.out){g.save();g.globalAlpha=step.dark?1:p;rect(0,0,960,456,'#12162b');g.restore()}
  if(step.cut&&p<1){g.save();g.globalAlpha=1-eased;rect(0,0,960,456,'#12162b');g.restore()}
  if(step.flash&&p<1&&!reduced.matches){g.save();g.globalAlpha=Math.sin(p*Math.PI)*.59;rect(0,0,960,456,'#ffeedb');g.restore()}
}
function resources(map,cast,k){
  const key=map.split('.')[0];
  const names=Object.values(cast).map(a=>{
    return directory[spriteId(a.k,k)]?.[0]||({screen:'A',reel:'exhibit',ministage:'g5'})[a.k];
  });
  return {background:sheet(locals[key]?.[0]||key[0]),actors:[...new Set(names.filter(Boolean).map(sheet))]};
}
// Dedicated compositions for the investigation, projection booth and close-ups.
// Reuse the live cast and camera tracks. Dialogue stays in the event runner.
const layouts={
  "5-7":{"n":5,"i":7,"head":"14:00　２号棟・管理室","map":"desk","actors":"H+,451,385,112","cue":"call"},
  "5-12":{"n":5,"i":12,"head":"14:04　１号棟・踊り場","map":"ksLanding","actors":"gran,756,230,97 oldm,511,376,111 H+,414,469,111","cue":""},
  "5-23":{"n":5,"i":23,"head":"14:17　管理室・奥の待合","map":"ksWaiting","actors":"oldm-,372,243,104 matron,511,243,106 chef,693,243,107 H+,372,385,112 F+,614,384,115","cue":"ask"},
  "5-31":{"n":5,"i":31,"head":"14:31　高置水槽","map":"ksRoof","actors":"H,182,402,112 F,345,439,106 gh,709,333,124","cue":"roof"},
  "5-37":{"n":5,"i":37,"head":"14:35　管理室・奥の待合","map":"ksWaiting","actors":"oldm-,372,243,104 matron,511,243,106 chef,693,243,107 w1+,373,371,111","cue":"again"},
  "5-43":{"n":5,"i":43,"head":"14:46　地下・ろ過池","map":"ksFilter","actors":"F,85,381,99 H,435,499,108 monk,630,495,115","cue":"filter","cam":[480,307,1]},
  "5-49":{"n":5,"i":49,"head":"14:51　浄水設備・操作室","map":"ksControl","actors":"tech-,227,362,108 H-,451,373,112 F-,713,360,109","cue":"control"},
  "5-57":{"n":5,"i":57,"head":"15:00　ひなた湯・番台","map":"lobby","actors":"w1-,510,177,102 H,313,340,113 F-,670,342,111","cue":"lobby"},
  "5-62":{"n":5,"i":62,"head":"15:04　旧大湯船","map":"ksSeal","actors":"H,276,339,112 F-,661,313,115","cue":""},
  "5-66":{"n":5,"i":66,"head":"15:04　旧大湯船","map":"ksSeal","actors":"F-,570,303,112 H-,680,264,113","cue":"","cam":[562,261,1.25]},
  "5-71":{"n":5,"i":71,"head":"直後　旧大湯船","map":"ksOpen","actors":"w1,485,170,84 H-,667,278,114 F-,575,306,111","cue":"water"},
  "5-76":{"n":5,"i":76,"head":"旧大湯船　石段","map":"ksOpen","actors":"w1,312,175,102 D,473,180,99 H-,622,338,113","cue":"proof"},
  "5-84":{"n":5,"i":84,"head":"旧大湯船　左岸","map":"ksOpen","actors":"w1,475,172,89 H,159,340,114 D-,339,337,110","cue":"book"},
  "5-98":{"n":5,"i":98,"head":"黄泉　湯殿","map":"ksHall","actors":"oldm?,628,303,118 H,336,352,112 D,462,413,108","cue":""},
  "5-109":{"n":5,"i":109,"head":"黄泉　一番湯","map":"ksYomi","actors":"D,161,357,113 oni,620,310,126 F-,746,303,114 H,399,430,111","cue":""},
  "5-119":{"n":5,"i":119,"head":"黄泉　一番湯","map":"ksYomi","actors":"D,161,357,113 oni,408,327,126 F-,515,326,114 H,356,420,109","cue":""},
  "5-122":{"n":5,"i":122,"head":"黄泉　一番湯","map":"ksYomi","actors":"D,161,357,113 oni,408,327,126 F-,515,326,114 H,356,420,109","cue":"","cam":[443,302,1.3]},
  "5-125":{"n":5,"i":125,"head":"黄泉　一番湯","map":"ksYomi","actors":"D,140,367,114 oni,294,333,125 F-,524,329,115 H,421,352,113","cue":"geta","half":true},
  "5-129":{"n":5,"i":129,"head":"黄泉　一番湯","map":"ksYomi","actors":"D,382,333,110 F-,505,330,112 H-,690,395,111","cue":"geta","half":true},
  "5-135":{"n":5,"i":135,"head":"帰還　旧大湯船","map":"ksOpen","actors":"w1,485,176,94 H,255,348,110 D-,622,408,107 F-,706,275,115","cue":"","half":true},
  "5-143":{"n":5,"i":143,"head":"17:10　地下２階・岩風呂前","map":"ksEntry","actors":"H,309,357,114 oldm,576,355,109 gran,722,352,105","cue":""},
  "5-148":{"n":5,"i":148,"head":"17:15　地下２階・岩風呂前","map":"ksEntry","actors":"H,143,371,111 F,289,348,113 K-,461,345,80 K-,568,384,81 D-,750,333,111","cue":"shampoo"},
  "5-160":{"n":5,"i":160,"head":"17:50　地下２階・岩風呂","map":"ksBath","actors":"H+,443,367,112","cue":"ticket"},
  "5-166":{"n":5,"i":166,"head":"後日　北西のベンチ","map":"ksPark","actors":"F,421,221,107 H-,541,221,106","cue":"novel","cam":[481,233,1.23]},
  "6-16":{"n":6,"i":16,"head":"団地の公園　すべり台の脇","map":"park.s","actors":"H,437,430,111 J-,569,421,101","cue":"","cam":[464,338,1.25]},
  "12-38":{"n":12,"i":38,"head":"ひなた湯　待合","map":"new7","actors":"H,141,422,109 F-,815,426,110 D,302,415,108 W-,618,411,107","cue":"write"},
  "12-39":{"n":12,"i":39,"head":"ひなた湯　待合","map":"new7","actors":"H,141,422,109 F-,815,426,110 D,311,415,108 W-,618,411,107","cue":"paper"},
  "13-29":{"n":13,"i":29,"head":"夜　管理室","map":"desk.n","actors":"H,349,344,114 F-,565,337,114","cue":"demo"},
  "13-37":{"n":13,"i":37,"head":"翌週　レコード会社・試聴室","map":"new5","actors":"J,252,389,89 F,375,398,115 D-,569,384,117","cue":"contract"},
  "13-45":{"n":13,"i":45,"head":"音楽室","map":"m42","actors":"F,258,407,126 J-,404,406,90 H-,713,412,109","cue":"phoneAi"},
  "13-60":{"n":13,"i":60,"head":"夜　管理室","map":"desk.n","actors":"H,349,344,114 F-,565,337,114","cue":"audio","cam":[483,252,1.16]},
  "16-17":{"n":16,"i":17,"head":"18時　３号棟・共用倉庫","map":"new1.d","actors":"H,237,410,113 tech-,410,412,111 F-,621,408,113","cue":"missed"},
  "16-22":{"n":16,"i":22,"head":"別の日　３号棟・窓口","map":"desk","actors":"H,327,365,115 tech,597,358,118","cue":"list"},
  "16-26":{"n":16,"i":26,"head":"別の日　３号棟・二軒目","map":"new3","actors":"H+,585,369,113 W,322,394,109","cue":"door"},
  "16-30":{"n":16,"i":30,"head":"20時過ぎ　２０２号室","map":"new2","actors":"F+,486,326,117 H,329,429,109","cue":"saku"},
  "16-33":{"n":16,"i":33,"head":"２０２号室　座布団の丘","map":"new0","actors":"H+,484,342,96 F+,470,435,97","cue":"flash"},
  "23-17":{"n":23,"i":17,"head":"映写室　開業記念映画","map":"m57","actors":"oldm-,347,355,113 D-,549,395,121","cue":"film1"},
  "23-20":{"n":23,"i":20,"head":"映写室　開業記念映画","map":"new6","actors":"oldm-,612,301,116","cue":"film2"},
  "23-23":{"n":23,"i":23,"head":"旧館・玄関　自宅と通話中","map":"m57.n","actors":"H,242,407,112 F,387,384,117","cue":"window"},
  "23-29":{"n":23,"i":29,"head":"旧館・玄関　百番の棚","map":"m57.n","actors":"H,625,390,112 F,489,399,117 oldm,810,363,115","cue":"shoe"},
  "23-38":{"n":23,"i":38,"head":"映写室　開業記念映画","map":"new6","actors":"oldm-,397,308,119 D-,542,430,121","cue":"film3"},
  "23-40":{"n":23,"i":40,"head":"映写室　新聞と修繕票","map":"m56.d","actors":"H,311,418,106 F-,629,424,107","cue":"repair"},
  "23-57":{"n":23,"i":57,"head":"旧館　下足棚","map":"m57.n","actors":"D,213,354,119 guest,465,386,118 F-,739,404,106","cue":"handover"},
  "25-22":{"n":25,"i":22,"head":"総集編　友人","map":"new4","actors":"H,306,386,115 F-,665,355,113","cue":"video1"},
  "25-24":{"n":25,"i":24,"head":"総集編　廊下","map":"new3","actors":"D-,577,272,140","cue":"video2","cam":[531,246,1.31]}
};
const drawLayout=(()=>{
const A={background,setPiece,rect,ell,round,path,txt,ret,pin,scan,locals,directory,assets};
const {rect:R,ell:E,round:Q,path:P,txt:T,ret:target,pin:pinHere}=A;
let G;
A.directory.matron=['extra',[0,252,66,84]];A.directory.guest=['extra',[0,168,66,84]];for(let j=0;j<8;j++)A.locals['new'+j]=[j<4?'sceneOne':'sceneTwo',2,2,j%4];
const ink='#202039',gold='#ffda8e',ivory='#fff7df',dark='#10142df5',mint='#9ef6db';
function phone(x,y){
 Q(x-10,y-17,20,33,4,ink,'#ebe6c5',1.4);R(x-7,y-13,14,20,'#75e3ec');R(x-2,y+10,4,3,'#e9ddc5')
}
function ring(x,y){for(let h of [-1,1])for(let i of [0,1])P([[x+h*(16+i*8),y-10-i*4],[x+h*(21+i*9),y-1],[x+h*(16+i*8),y+7+i*4]],'#ffec94',3)}
function boot(x,y,dir=1,w=1,patch=false){G.save();G.translate(x,y);G.scale(w*dir,w);E(1,11,18,6,'#33213665');Q(-12,-19,24,37,9,'#4c291d','#23172b',3);Q(-10,-15,20,27,6,'#8a4729','#b2784f',1.5);E(-1,-10,8,6,'#2a1a25');R(-6,-1,12,2,'#e3b782');R(-6,3,12,2,'#e3b782');if(patch){R(-10,7,9,6,'#fff7dc');R(-8,5,6,2,'#fff7dc')}G.restore()}
function geta(x,y){G.save();G.translate(x,y);G.rotate(.3);E(1,11,19,6,'#16152c77');Q(-13,-20,26,44,4,'#6b3218','#181329',3);Q(-13,-21,26,39,4,'#e7b76c','#ffe0ac',1.5);P([[-11,3],[0,-13],[11,3]],'#25192e',7);P([[-11,2],[0,-14],[11,2]],'#b53838',3.5);G.restore()}
function paper(x,y,w,h,c='#fff1cc'){R(x+5,y+5,w,h,'#13122b66');Q(x,y,w,h,2,c,'#85563b',2);for(let j=10;j<h-3;j+=7)R(x+7,y+j,w-14,1,'#bf9566')}
function stamp(x,y){Q(x-12,y-18,24,36,3,'#f6c275','#301a23',3);R(x-2,y-14,4,4,'#70402b');R(x-7,y-4,13,2,'#885237');R(x-7,y+3,13,2,'#885237')}
function envelope(x,y,a){G.save();G.translate(x,y);G.rotate(a);Q(-28,-15,56,33,2,'#f3d694','#493124');P([[-27,-14],[0,6],[27,-14]],'#9b7045',2);R(-3,2,6,5,'#ae3c37');G.restore()}
function doc(x,y,w,h){Q(x+6,y+7,w,h,3,'#130f2380');Q(x,y,w,h,3,'#fff0c9','#563d36',3);R(x+6,y+6,w-12,2,'#ca9654');R(x+6,y+h-8,w-12,2,'#ca9654')}
function miniMark(label,x,y){let w=label.length*18+31;Q(x-w/2,y-16,w,32,5,dark,'#afcde8',1.6);T(label,x,y,17,ivory)}
function hands(x,y){Q(x,y,38,34,3,'#dab373','#301b26',3);P([[x+5,y+2],[x+10,y-12],[x+28,y-12],[x+33,y+2]],'#351c25',3);R(x+7,y+7,22,15,'#f4e0bd');for(let i=0;i<2;i++)P([[x+11+9*i,y+10],[x+11+9*i,y+18],[x+17+9*i,y+18]],'#555671',3)}
function stage(a){
 let {actors,n,map,cam=[480,268,1],cue}=a;
 let [cx,cy,z]=cam;cx=clamp(cx,480/z,960-480/z);cy=clamp(cy,228/z,536-228/z);
 G.save();G.translate(480,228);G.scale(z,z);G.translate(-cx,-cy);
 if(cue.startsWith('film'))G.filter='grayscale(95%) sepia(65%) contrast(104%)';
 A.background(a,false);
 if(cue==='roof'){Q(53,374,113,67,3,'#171e30','#919998',5);for(let l=0;l<4;l++)R(57,379+l*11,105,5,'#617080');P([[54,372],[63,303],[169,303],[165,372],[54,372]],'#7f8c98',4,true);R(66,316,92,46,'#697680')}
 if(cue==='write'||cue==='paper'){Q(253,379,87,22,6,'#72422d','#271d30',3);Q(249,339,19,85,3,'#976448','#3a252b',3);R(258,397,7,20,'#37242c');R(326,397,7,20,'#37242c')}
 if(cue==='call'){Q(441,177,62,38,6,'#731e19','#411526',2);Q(444,181,57,29,5,'#d43215','#f4511c',2);R(449,179,10,7,'#501a1c');R(489,179,10,7,'#581d19');R(460,178,28,4,'#fa7234');E(473,197,14,11,'#482527');E(473,197,11,9,'#ffe4ac');for(let j=0;j<10;j++)E(473+8*Math.sin(j*.628),197+6*Math.cos(j*.628),1.65,1.45,'#251427');E(473,197,4,4,'#964439');P([[448,213],[424,220],[413,258],[433,296]],'#2b1522',3);Q(427,287,10,31,3,'#ba3023','#271728',2);Q(425,286,15,10,3,'#f24625','#35172a',2);Q(425,311,15,10,3,'#df2a13','#35172a',2)}
 if(cue==='flash'){let x=810,y=258;R(x-13,y-7,24,13,'#59606c');R(x-14,y-5,4,9,'white');for(let t of [-1,0,1])P([[x-24,y+t*5],[x-41,y+t*13]],'#fff7c4',4);P([[x+4,y-11],[x+8,y-25]],'#f1fbff',3)}
 if(cue==='geta')geta(225,351);
 if(cue==='film1'){Q(724,150,67,45,3,'#613727','#f6d296',2);T('百',758,173,24,'#f3d7aa')}

 if(cue==='video2'){for(let i=0;i<2;i++){P([[568,193],[551,193],[540,170]],i?'#879cb8':'#251a30',i?10:16);P([[541,173],[535,160]],i?'#f6bd87':'#251a30',i?9:13)}Q(533,148,11,17,4,'#ffca95','#392837',2);R(530,150,9,5,'#ffd39c');R(546,179,10,3,'#dbdfdf')}for(const [i,t] of actors.split(' ').entries()){
   if(!t)continue;
   if(cue==='novel'){
    let l=t.startsWith('F'),x=l?421:541;
    G.save();G.beginPath();G.rect(x-50,100,100,86);G.clip();A.setPiece(t,{k:n},{});G.restore();
    G.save();G.translate(x,179);G.scale(l?1:-1,1);
    const rows=l?['..kkhhhaabbbk......','..khabbbbbbbbk.....','..kbbcbccbbcbkkk...','..kbbbbccbbbbbbbk..','..kbcbbbcbbbcccbbk.','..kbbbbccbbbccbbbk.','...kkabbbbbbbbabbk.','.....kkkaabbaaabbk.','.........kkkbbbbbk.','...........kbbccbk.','...........kbccbbk.','...........kbbbbbk.','...........kaaaabk.','...........kkkkkkk.','............kdkkdk.','...........keefkeef','...........kkkkkkkk']:['..kbbababbbbk......','..kaaaababbbbk.....','..kaaaaaaaaaakkk...','..kaaaabbbbbbbbbk..','..kaabbbbbbbabbabk.','..kbbbbbbbbbaaaabk.','...kkaaaaaaaaaaaak.','.....kkkkkkaakkabk.','..........kbbkabbk.','..........kbakabbk.','..........kaakaaak.','..........keekeeek.','.........keefkeeefk','.........kffkfffffk','.........kkkkkkkkkk'];
    const pal={k:'#1c1725',a:l?'#163a79':'#182032',b:l?'#2a519e':'#384565',c:'#f5cf71',d:'#f7cec0',e:'#613a27',f:'#a4663d',h:'#bf4534'};
    rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')R(i*2-17,2*j,2,2,pal[c])}));G.restore()
   }else A.setPiece(t,{k:n},{stage:a.half?'kaori.14':'kaori.'+(a.i===148?'16':'0')},a.strides[i],a.acting[i])
 }
 switch(cue){
 case 'ask':pinHere(372,123);break
 case 'again':phone(409,189);break
 case 'control':phone(430,315);break
 case 'lobby':phone(478,126);break
 case 'water':for(let r=0;r<4;r++){G.strokeStyle='#bdfff7bd';G.lineWidth=2.3;G.beginPath();G.ellipse(489,312,44+r*18,17+r*9,0,0,Math.PI*2);G.stroke()}break
 case 'proof':paper(477,135,31,25);break
 case 'book':paper(206,309,51,42);paper(258,309,51,42);P([[211,327],[231,312],[249,328]],'#5a6244',3);for(let q=0;q<4;q++)R(265+q*10,317,7,16,'#636068');break
 case 'shampoo':Q(422,302,20,30,4,'#ffefcb','#534255',2);R(428,294,7,9,'#b99247');R(428,290,13,5,'#fcb0ad');R(425,312,14,7,'#f48091');break
 case 'novel':Q(428,161,24,24,1,'#654128','#32203b');paper(430,162,19,19);R(445,160,3,28,'#b22f2d');break
 case 'write':case 'paper':paper(cue==='write'?489:415,342,54,34,'#fffbea');P([[542,365],[565,338]],'#593c22',6);P([[542,365],[565,338]],'#f7c534',3);R(561,337,5,4,'#fd9788');break
 case 'demo':case 'audio':envelope(410,206,-.06);envelope(536,208,.13);phone(472,210);break
 case 'phoneAi':phone(287,351);break
 case 'contract':paper(472,330,48,33);break
 case 'missed':phone(591,354);break
 case 'list':paper(428,306,73,51);break
 case 'door':target(605,139,22);break
 case 'saku':phone(519,275);break
 case 'film1':stamp(386,312);boot(426,393,1,1.1);boot(460,393,-1,1.1);break
 case 'film2':case 'film3':
 // Preserve the actual counter front in the film while the attendant stands behind it.
 G.save();G.beginPath();G.rect(110,266,733,55);G.clip();A.background(a,false);G.restore();
 if(cue==='film3'){Q(551,377,45,38,3,"#633824","#311f22",2);P([[556,378],[562,366],[585,366],[592,378]],"#4c291d",4);R(552,388,43,4,"#b08e6c");R(571,387,6,10,"#e3ba55");stamp(490,273);stamp(457,282);boot(371,274,1,.93,true);boot(341,274,-1,.93)}
 else {Q(773,138,56,30,1,'#533121','#f2d497');T('百',801,154,22,'#ffe5aa')};break
 case 'window':case 'shoe':Q(699,183,68,84,2,'#321f22','#c79858',4);Q(703,179,59,24,3,'#4b2724','#d6a253');T('百',733,191,17,ivory);boot(734,237,1,1.13,true);break
 case 'handover':pinHere(213,216);stamp(420,339);boot(428,352,1,.88);break
 case 'video2':hands(563,244);break
 }
 G.restore();
}
function frame(a){
 let c=a.cue,isFilm=c.startsWith('film'),isV=c.startsWith('video');
 if(isFilm){R(0,0,960,456,'#7e55281f');A.scan(0,0,960,456);for(let y=0;y<=429;y+=31)for(let x of [0,934]){R(x,y,26,31,'#171321');R(x+6,y+7,14,12,'#d3bf9b')}R(143,4,2,452,'#fff5de35');R(796,0,1,456,'#301f3138')}
 if(isV){A.scan(0,0,960,456);R(0,0,960,456,'#6c35561b');if(c==='video2'){R(0,355,960,4,'#b4e1ee66');for(let j=0;j<100;j++)R((59*j)%945,356+(j*547)%22,9+j%5,2,'#eef9ff83')}}
 switch(c){
 case 'ticket':doc(280,72,400,129);T('預 か り 札',480,111,23,'#783a28');R(310,135,340,1,'#b49775');T('三回忌の帰りに拾いました',480,164,22,'#402922');break
 case 'paper':doc(243,77,474,122);T('ママ、私が泣いてたこと、知ってた',480,139,24,'#3c3a55');break
 case 'contract':doc(626,89,291,173);T('契　約　書',772,127,23,'#532c29');R(648,156,246,1,'#80594a');T('著作者',654,200,20,'#3a2a31','left');R(725,214,166,2,'#735248');break
 case 'audio':Q(301,70,358,56,5,dark,'#968f95');T('録音',340,99,18,ivory);for(let i=0;i<59;i++){let h=4+Math.abs(Math.cos(i**2*.31))*21;R(381+i*4.3,98-h/2,2,h,i<31?mint:'#71748a')}R(513,80,2,37,gold);break
 case 'missed':Q(107,129,229,84,8,dark,'#7b93ad',2);T('朔　不在',220,170,24,ivory);break
 case 'list':Q(665,71,254,226,5,dark,'#edc68a');T('３号棟　巡回表',792,102,20,gold);for(let j=0;j<12;j++){let x=713+(j%4)*53,y=142+Math.floor(j/4)*37;Q(x-20,y-14,40,27,4,'#21514b','#92e1c7',1);P([[x-9,y],[x-2,y+6],[x+9,y-7]],mint,3)}
 T('返答　１２／１２',792,261,17,ivory);break
 case 'window':Q(571,69,337,215,5,ink,'#e9c793');G.save();G.translate(578,76);G.scale(.336,.364);A.background({map:'r0.n'},false);G.drawImage(A.assets.extra,0,168,66,84,104,145,132,139);Q(83,198,173,83,6,'#314777','#8092d2',3);R(85,198,169,14,'#dbe1ff');R(153,175,9,3,'#392134');R(177,175,9,3,'#392134');G.restore();miniMark('自宅',740,272);break
 case 'film3':Q(263,61,432,49,4,'#181421e8','#ceb189',1.2);T('また来月、幅を直しましょう',479,82,23,'#fff3d8');break
 case 'repair':
 G.save();G.translate(0,-34);doc(80,111,372,178);T('修繕票　控',266,150,23,'#653d31');T('お母様用。左足のむくみに',268,207,20,'#4a3129');T('合わせ、左だけ幅を広く',265,241,20,'#4a3129');
 Q(469,95,401,210,5,'#f1dcbc','#704738',3);R(481,107,377,186,'#776a57');G.save();G.filter='grayscale(1) sepia(.9)';for(let x of [604,730]){R(x-34,108,67,79,'#3e3542');R(x-36,147,71,21,'#463e46')}G.translate(601,190);G.scale(1.35,1);boot(0,8,1,3.13,true);boot(0+96,8,-1,2.35);G.restore();A.scan(482,108,375,182);miniMark('翌朝の写真',664,290);G.restore();break
 }
}
return (ctx,current,prev,step,p,idleMs)=>{
  G=ctx;
  G.save();
  G.imageSmoothingEnabled=false;
  const view=layouts[current.layout];
  const actors=[],strides=[],acting=[];
  for(const id of new Set([...Object.keys(prev.cast),...Object.keys(current.cast)])){
    const at=EpisodeStage.sample(step.motion,id,p,prev.cast[id],current.cast[id],reduced.matches);
    if(!at||at.alpha<.1)continue;
    const {code,h,z,extra}=at.unit;
    strides.push(at.stride);
    const state=actingAt(at,step,id,p,idleMs,prev.cast[id]);
    state.battle=!!step.fighters?.includes(id);
    acting.push(state);
    actors.push([code,at.x,at.y,h,z].join(',')+(extra?'~'+extra:''));
  }
  stage({...view,strides,acting,actors:actors.join(' '),cue:current.cue??view.cue});
  frame({...view,cue:current.cue??view.cue});
  if(step.flash&&!reduced.matches){
    G.globalAlpha=.68*Math.sin(Math.PI*p);
    R(0,0,960,456,'white');
  }
  G.restore();
};
})();

function battleBackground(ctx,map){g=ctx;background({map},false)}
// Called inside the normal combat object's local transform, with its feet at zero.
function battleProp(ctx,name){
  const previous=g;
  g=ctx;
  g.save();
  g.scale(.44,.44);
  switch(name){
    case '携帯送信機':setPiece('o15,0,0,65',{k:7});break;
    case '太鼓':trick('drum',0,0);break;
    case '行灯':trick('lamp',0,0);break;
    case '玉座の鎖':chain(-26,-60,26,-6);break;
    case '落とし戸':trick('hole',0,-5);break;
    case '仕切り':g.scale(.48,.48);trick('mirror',0,0);break;
    case '鉄球':
      ell(0,-22,24,24,'#282637');ell(-4,-26,17,17,'#636478');ell(-11,-34,6,5,'#c1cbdf');
      break;
    case 'ゴング':
      rect(-4,-47,8,47,'#55402d');rect(-28,-6,56,6,'#423544');
      ell(0,-37,30,30,'#543322');ell(0,-37,25,25,'#e7b550');ell(0,-37,10,10,'#935634');
      break;
    case '排水弁':
      rect(-8,-40,16,40,'#484857');ell(0,-34,26,25,'#a13529');ell(0,-34,18,17,'#2f3541');
      rect(-22,-37,44,7,'#c95b3e');rect(-4,-54,8,40,'#c95b3e');
      break;
  }
  g.restore();
  g=previous;
}
return {battleBackground,battleProp,load,frame,draw,resources};
})();

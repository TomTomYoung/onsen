'use strict';
// The event maps use the same feet positions and 960-wide stage as the festival.
// The camera always moves in map space. Multiple figures on one sheet stay independent.
const EpisodeArt = (() => {
const assets={},cache=new Map();
let g, stride=0;
const directory={
  mother:['extra',[66,252,66,84]],mugi:['extra',[66,0,66,84]],dad:['extra',[66,168,66,84]],boy:['extra',[66,84,66,84]],
  bike:['old',[2,256,124,82]],van:['old',[204,256,188,114]],bat:['D',[728,413,355,261]]
};
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function round(x,y,w,h,r,fill,stroke,sw=2){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke()}}
function path(points,c,width=2,fill=false){g.beginPath();for(let [x,y] of points)g.lineTo(Math.round(x),Math.round(y));if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}}
function txt(s,x,y,sz=18,col='#fff6db',align='center',stroke=0){g.font=sz+'px Dot, sans-serif';g.textAlign=align;g.textBaseline='middle';if(stroke){g.strokeStyle='#151529';g.lineWidth=stroke;g.strokeText(s,x,y)}g.fillStyle=col;g.fillText(s,x,y)}
function ell(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
function sprite(key,x,y,h=88,flip=false,drop=true,angle=0){
 const [k,base]=directory[key],src=k==='walkCast'?[stride*66,...base.slice(1)]:base,w=Math.round(h*src[2]/src[3]);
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
function split(sheet,key,cols,rows,cw,ch){for(let i=0;i<cols*rows;i++)directory[key+i]=[sheet,[i%cols*cw,Math.floor(i/cols)*ch,cw,ch]]}
split('battleFoes','e',5,4,132,108);split('fieldProps','p',4,4,144,144);split('homeProps','o',5,6,72,60);split('ridgeFoes','q',6,4,200,180);
for(let i=0;i<31;i++){directory['w'+i]=['walkCast',[66,i*336+84,66,84]];directory['b'+i]=['battleCast',[i%8*96,Math.floor(i/8)*96,96,96]]}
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
    pic.src=asset(id);
    cache.set(key,pic.decode().then(()=>{assets[key]=pic}).catch(err=>{cache.delete(key);throw err}));
  }
  return cache.get(key);
}
async function load(book){
  const sheets=new Set(['walkCast','battleCast','battleFoes','homeProps','fieldProps','ridgeFoes','extra','old','D','s0','s1','s2']);
  for(const shot of book.shots){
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
function trick(key,x,y,h,z){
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
case 'parade':for(let j=9;j>=0;j--){let w=201+(9-j)*18,h1=260+(9-j)*22;for(let a of [-1,1])sprite('wres',x+a*w,h1,92,a===-1)}break;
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
function setPiece(s,d){
 if(!s)return;let [t,...extra]=s.split('~');let [m,sx,sy,sh,sz]=t.split(','),x=+sx,y=+sy,h=+sh||98,z=+sz||0;
 if(m==='tag'||m==='panel'||m==='note'||m==='card'){let str=extra.join(' ').replace(/_/g,' ');if(m==='tag')label(str,x,y,'#ffdf92',Math.min(20,+sh||17));else if(m==='card')box(x,y,h,+sz||52,str);else notice(x,y,str,m==='note');return}
 let key=m.replace(/[-*!^?+]/g,'');key=spriteId(key,d.k);
 if(directory[key]){let flip=m.includes('-');let down=m.includes('^');let orig=directory[key];if(m.includes('+')&&key.startsWith('w')){directory[key]=['walkCast',[0,parseInt(key.slice(1))*336+168,66,84]]}
 g.save();if(m.includes('?'))g.globalAlpha*=.45;
 if(down){ell(x,y,Math.floor(h*.5),9,'#16132970');sprite(key,x+h/2,y,h,flip,false,-Math.PI/2)}
 else sprite(key,x,y,h,flip);g.restore();directory[key]=orig;
 if(m.includes('!'))pin(x,y-h-14);if(m.includes('*'))ret(x,y-h*.50,Math.max(22,h*.48));
 }else if(key==='pin')pin(x,y);else if(key==='ret')ret(x,y,h);else trick(key,x,y,h,z)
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
  if(!a)return [480,250,1];
  const tall=a.h||98;
  return [a.x,a.y-(isProp(a.k)?10:tall*.43),scale||1.48];
}
function frame(shot,prev,step){
  const cast=step.cut?castFor(shot):structuredClone(prev.cast);
  if(step.move){
    for(const [id,x,y,pose,h] of step.move){
      const a=locate(cast,id);
      if(x===null){delete cast[id];continue}
      const code=pose||a?.code||id;
      const v={...a,x,y,code,k:plain(code),h:h||a?.h||0};
      if(a)Object.assign(a,v);else cast[id]=v;
    }
  }
  const enemy=target(cast,step.foe),lead=locate(cast,'lead');
  const focus=step.focus || (step.attack?'wide':null);
  const person=k=>suits.includes(k)||/^[HFPBDWKJ]$/.test(k);
  if(step.talk&&!step.move&&cast.H&&cast.F){
    for(const id of ['H','F']){
      const unit=cast[id];
      unit.code=EpisodeStage.facing({unit,x:unit.x},cast,true);
    }
  }
  const cam=step.cut?[480,254,1]:step.talk&&!step.move?EpisodeStage.conversation(cast,person)
    :step.body&&!step.move&&!step.task&&!step.options?prev.cam
    :focus?camera(cast,focus,step.zoom):prev.cam;
  if(step.takeDown&&enemy)enemy.code=enemy.code.replace(/[*!]/g,'')+'^';
  if(step.attack&&lead&&enemy)cam[0]=(lead.x+enemy.x)/2;
  const carry=step.cut?{}:prev;
  return {cast,cam,map:shot.map,place:shot.loc,music:step.music||prev.music||'town',
    hideInk:step.hideInk??carry.hideInk,shutter:step.shutter??carry.shutter,eggs:step.eggs??carry.eggs};
}
function draw(ctx,book,shot,current,prev,step,p,time,stats){
  g=ctx;
  const eased=p*p*(3-2*p),pan=EpisodeStage.view(step.motion,p);
  const lerp=(a,b)=>a+(b-a)*pan*pan*(3-2*pan);
  const [cx,cy,z]=current.cam.map((v,i)=>reduced.matches?v:lerp(prev.cam[i],v));
  const hit=step.attack||step.impact;
  const shake=hit&&!reduced.matches&&p>.43&&p<.68;
  const pulse=Math.max(0,Math.sin((p-.43)*Math.PI*4))*(p<.68?1:0);
  const cast=current.cast,enemy=target(cast,step.foe),lead=locate(cast,'lead');
  const from=step.counter?enemy:lead, to=step.counter?lead:enemy;
  g.save();
  g.translate(480+(shake?6*Math.sin(100*p):0),228+(shake?4*Math.sin(88*p):0));
  g.scale(z,z);
  g.translate(-clamp(cx,480/z,960-480/z),-clamp(cy,228/z,536-228/z));
  background(shot,false);
  const ids=new Set([...Object.keys(cast),...Object.keys(step.motion?.tracks||{})]);
  for(const id of ids){
    const at=EpisodeStage.sample(step.motion,id,p,prev.cast[id],cast[id],reduced.matches);
    if(!at)continue;
    const {unit,walking}=at,{k,h,z,extra}=unit;
    const code=EpisodeStage.facing(at,cast,false);
    let {x,y}=at;
    stride=walking?Math.floor(at.p*8)%4:0;
    if(walking&&(suits.includes(k)||/^[HFPBDWKJ]$/.test(k))&&!code.includes('^'))
      y-=Math.abs(Math.sin(at.p*Math.PI*4))*2;
    if(step.attack&&unit===from&&to&&!step.block&&!step.ranged){
      const t=Math.min(1,p/.46,(1-p)/.4);
      const stop=Math.max(0,1-64/Math.max(1,Math.hypot(to.x-from.x,to.y-from.y)));
      x+=(to.x-from.x)*stop*t;
      y+=(to.y-from.y)*stop*t-Math.sin(t*Math.PI)*14;
    }
    if(step.attack&&unit===to)x+=Math.sign(to.x-from.x)*pulse*17;
    const token=[code,x,y,h,z].join(',')+(extra?'~'+extra:'');
    if(k==='ink'&&current.hideInk)continue;
    if(k==='ink'&&prev.hideInk){g.save();g.globalAlpha=step.effectMs?clamp((p-.32)/.68,0,1):eased;setPiece(token,book);g.restore()}
    else if(at.alpha<1){g.save();g.globalAlpha=at.alpha;setPiece(token,book);g.restore()}
    else setPiece(token,book);
    if(k==='reel'&&(current.shutter||prev.shutter)){
      const closed=current.shutter?1:1-eased;
      for(const side of [-1,1]){
        const sx=x+(side<0?-356:356-230*closed);
        rect(sx,y-200,230*closed,400,'#101526');
        if(closed>0)rect(sx+(side<0?230*closed:0),y-200,3,400,'#9b835f');
      }
    }
  }
  stride=0;
  if(step.ranged&&p>.31&&p<.6&&from&&to){
    path([[from.x,from.y-53],[to.x,to.y-50]],'#e64e48',9);
    path([[from.x,from.y-53],[to.x,to.y-50]],'#fff5ae',4);
  }
  if(hit&&pulse>0){
    const hitAt=step.impact?locate(cast,step.impact):to;
    if(hitAt)spark(hitAt.x,hitAt.y-46,pulse*84);
  }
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
  if(stats){
    round(18,66,308,49,5,'#16182dea','#f6a5ab');
    txt(stats.enemy,32,84,17,'#ffd0c7','left');
    txt(stats.hp+' / '+stats.max,310,84,15,'#fff3cf','right');
    rect(30,100,283,7,'#534058');rect(30,100,283*stats.hp/stats.max,7,'#f47a85');
    round(20,408,229,36,5,'#131b32ea','#91ded4');
    txt(Commands.heroName()+'　HP '+stats.life+'　気合 '+stats.energy,135,426,17,'#96ffe4');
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
return {load,frame,draw,resources};
})();

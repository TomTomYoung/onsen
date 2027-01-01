'use strict';
// Story sprites and the stage are loaded only on entry to the chapter.
const AkaneArt = (() => {
  const assets = {};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let loading;
  const sheets={
      storyWalk:'storyWalk',attacks:'partyAttacks',intro:'akPrologue',reunion:'akReunion',exit:'akRetreat',landing:'ksService',stalls:'akStalls',people:'walkCast',
      town:'town',office:'office',grunt:'centipede',market:'episode-g0',play:'episode-g2',
      G:'akBridge', A:'akA', B:'akB', C:'akC', D:'akD', pink:'akRose',
      old:'akKids', P:'akHero', F:'akF', extra:'castExtras', battle:'battleCast', station:'akStation'
    };
  function resources(map,cast){
    const aliases={west:'town',plaza:'town',approach:'town',homeward:'town',receiver:'office',bento:'stalls'};
    const bg=aliases[map]|| (sheets[map]?map:['ST','H'].includes(map)?'station':map[0]);
    return {background:sheets[bg],actors:[...new Set(Object.values(cast).map(a=>sheets[directory[a.k]?.[0]]).filter(Boolean))]};
  }
  function load() {
    Object.assign(sheets,ScenarioMotion.sheets());
    return loading ||= Promise.all(Object.entries(sheets).map(async ([key,name])=>{
      assets[key]=art[name]||await IdleSprites.request(name,asset(name));
    })).catch(err=>{loading=null; throw err;});
  }
const old=[[2,2,42,82],[204,2,58,79],[406,2,54,92],[608,2,61,80],[2,129,129,120],[204,129,133,51],[406,129,44,98],[608,129,111,71],[2,256,124,82],[204,256,188,114],[406,256,90,82],[608,256,63,67]];
const crops=[[26,74,296,260],[398,74,297,263],[764,58,277,284],[1123,57,300,275],[27,381,323,310],[381,367,334,340],[728,413,355,261],[1098,383,344,309],[110,795,156,247],[475,749,122,296],[754,797,283,182],[1164,852,189,193]];
const directory={grunt:['grunt',[0,0,192,192]],fallen:['grunt',[192,192,192,192]],punch:['grunt',[384,0,192,192]],recoil:['grunt',[0,192,192,192]],hero:['P',[66,84,66,84]],akane:['F',[66,84,66,84]],mother:['extra',[66,252,66,84]],mugi:['extra',[66,0,66,84]],dad:['extra',[66,168,66,84]],boy:['extra',[66,84,66,84]],man:['extra',[0,168,66,84]],pro:['battle',[0,0,96,96]],guard:['battle',[672,288,96,96]],...Object.fromEntries(['kid','kRun','tBat','tRun','beetle','down','unused1','unused2','bike','van','tHit','tKnee'].map((n,i)=>[n,['old',old[i]]])),...Object.fromEntries(['crab','yCrab','fish','yFish','saw','boss','bat','oct','girl','vendor','yKick','cower'].map((n,i)=>[n,['D',crops[i]]]))};
Object.assign(directory,{
  shout:['intro',[374,2,183,232],0.5],
  dash:['intro',[2,238,189,232],0.5],
  cell:['intro',[374,238,143,232],0.5],
  look:['intro',[746,238,100,232],0.5],
  child:['intro',[1118,238,113,232],0.5],
  momRun:['intro',[2,474,201,232],0.5],
  bow:['intro',[374,474,132,232],0.5],
  collector:['intro',[746,474,112,232],0.435],
  swing:['intro',[1118,474,210,232],0.539],
  offer:['intro',[2,710,192,232],0.684],
  handset:['intro',[374,710,100,232],0.5],
  question:['intro',[746,710,139,232],0.394],
  refund:['intro',[1118,710,171,232],0.34],
  flee:['intro',[0,946,66,84]],rush:['grunt',[192,0,192,192]],
  emi:['people',[0,3444,66,84]],fishSeller:['extra',[66,252,66,84]],
  westStep:['P',[198,84,66,84]],
  emptyHanded:['exit',[84,63,162,218],.7],ashamed:['exit',[432,39,95,242]],
  retreat:['exit',[100,363,139,232]],retreatAlt:['exit',[408,363,136,234]]
});
for(let i=0;i<=30;i++)directory['w'+i]=['people',[0,i*336+84,66,84]];
let g;
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function round(x,y,w,h,r,fill,stroke,sw=2){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke()}}
function path(points,c,width=2,fill=false){g.beginPath();for(let [x,y] of points)g.lineTo(Math.round(x),Math.round(y));if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}}
function txt(s,x,y,sz=18,col='#fff6db',align='center',stroke=0){g.font=sz+'px Dot, sans-serif';g.textAlign=align;g.textBaseline='middle';if(stroke){g.strokeStyle='#151529';g.lineWidth=stroke;g.strokeText(s,x,y)}g.fillStyle=col;g.fillText(s,x,y)}
function ell(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
function sprite(key,x,y,h=88,flip=false,drop=true,angle=0,stride=0,idle){
 const [k,r,anchor=.5]=directory[key];
 if(idle&&!angle&&!stride&&IdleSprites.draw(g,assets,IdleSprites.resolve(key,true),idle,x,y,h,flip,
   key==='guard'||key==='pro',false,drop))return Math.round(h*r[2]/r[3]);
 const src=['hero','akane','flee'].includes(key)?[stride*r[2],r[1],r[2],r[3]]:r;
 const w=Math.round(h*src[2]/src[3]);
 if(drop)ell(x,y-2,Math.min(w*.34,h*.31),Math.max(5,w*.053),'#1711266b');
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(flip?-1:1,1);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const dest=[Math.round(-w*anchor),k==='grunt'||key==='flee'?-h*15/16:-h,w,h];
 g.drawImage(assets[k],...src,...dest);
 g.restore();g.imageSmoothingEnabled=false;return w
}
function map(n,x=0,y=0,w=960,h=536){g.imageSmoothingEnabled=false;if(n==='G'){g.drawImage(assets.G,x,y,w,h);return}let k=n[0],i=+n[1];g.drawImage(assets[k],(i%2)*836+3,(i>>1)*470+3,830,463,x,y,w,h)}
function scan(x,y,w,h){for(let i=y;i<y+h;i+=4)rect(x,i,w,1,'#0c143338')}
function label(s,x,y,col='#ffdc8d',size=17){let w=s.length*size+26;round(x-w/2,y-16,w,32,4,'#12142cef',col,1.5);txt(s,x,y+1,size,col)}
function ret(x,y,r,c='#ffdf76'){for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){let a=[[x+i*(r-13),y+j*r],[x+i*r,y+j*r],[x+i*r,y+j*(r-13)]];path(a,'#261723',6);path(a,c,3)}}
function spark(x,y,R){g.save();g.translate(x,y);for(let i=0;i<13;i++){g.rotate(2.4);path([[2,-4],[R*(.62+.4*Math.sin(2.7*i)),0],[2,5]],'#fe8939',1,true);path([[2,-2],[R*(.56+.31*Math.sin(2.7*i)),0],[2,3]],'#fff8bb',1,true)}ell(0,0,R/5,R/5,'#fffce3');g.restore()}
function orb(x,y,c='#ff3755'){g.save();g.shadowColor=c;g.shadowBlur=18;ell(x,y,13,13,c);ell(x,y,9,9,'#ffd184');ell(x-3,y-3,5,5,'#fffde2');g.restore()}
function medal(x,y){ell(x,y,18,10,'#141225');ell(x,y-3,15,7,'#383b53');ell(x,y-4,12,4,'#151525');rect(x+5,y-3,5,5,'#6aff9e')}
function pole(x,y,w,angle){g.save();g.translate(x,y);g.rotate(angle);rect(-w/2,-8,w,16,'#552826');rect(-w/2+2,-6,w-4,12,'#ac592f');rect(-w/2+3,-6,w-5,3,'#ffce85');for(let q of [-1,1])rect(q*(w/2-14),-7,6,14,'#663736');g.restore()}

function booth(){for(let k=0;k<2;k++){let x=k?841:134;round(x-60,138,120,40,1,'#1e3952','#cdded7');txt(k?'団地 →':'← 駅前',x,159,20,'#fffde2')}}
function cage(x,y,idle){rect(x-59,y-121,118,124,'#171833a8');sprite('mugi',x,y-4,69,true,true,0,0,idle);for(let j=-58;j<=59;j+=19){rect(x+j,y-120,6,120,'#141426');rect(x+j+1,y-120,2,120,'#9ca6c7')}for(let j of [-126,-117,-8,0]){rect(x-64,y+j,132,8,'#1a1a32');rect(x-63,y+j,130,3,'#afacc8')}}
function plate(x,y){ell(x,y+3,27,11,'#491d28');ell(x,y,27,11,'#fff8dc');ell(x,y-2,22,8,'#ad4523');for(let i=0;i<32;i++)rect(x-19+((i*73)%35),y-6+(i*53)%9,6,2,['#ecab4d','#87351d','#ffd76d','#62933c'][i%4]);}
function flowers(x,y){for(let j=-3;j<=3;j++){let Y=y-22-14*Math.abs(Math.sin(j*2.1));path([[x,y],[x+j*5,Y]],'#116453',3);ell(x+j*5,Y,6,6,j%2?'#fff9e4':'#ffb8ba');ell(x+j*5,Y,2.5,2.5,'#ffb724')}}
function tray(x,y){path([[x-35,y-10],[x+34,y-10],[x+26,y+9],[x-25,y+9]],'#63341e',3,true);path([[x-32,y-7],[x+31,y-7],[x+23,y+6],[x-22,y+6]],'#fff0bd',2,true);for(let i=0;i<4;i++){let b=x+i*13-19;ell(b,y-8,8,8,'#602921');ell(b,y-7,7,6,'#d07729');ell(b,y-10,6,4,'#813224');rect(b-3,y-12,3,2,'#ffefd7');rect(b+3,y-10,2,3,'#8cca63')}}
function axle(x,y){for(let i=0;i<12;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/6);rect(-5,-34,10,14,'#28182b');rect(-4,-32,8,12,'#cd9a4e');g.restore()}for(let [r,c] of [[28,'#201826'],[25,'#ffcb61'],[22,'#805332'],[15,'#17162d'],[11,'#ab4a38'],[7,'#ffb65e']])ell(x,y,r,r,c);rect(x-4,y-6,5,5,'#fffad9')}
  Object.assign(directory,{
    rose:['pink',[149,35,217,445]],run:['pink',[575,74,332,397]],
    rider:['pink',[20,548,484,440]],kick:['pink',[1043,96,456,276]],
    kneel:['pink',[599,651,293,297]],crest:['pink',[1063,539,372,424]]
  });
function crate(x,y,txt1='平松弁当',col='#eee9d5'){ell(x,y+2,68,7,'#170e2673');rect(x-68,y-43,136,43,'#312c34');rect(x-65,y-42,130,38,col);rect(x-65,y-36,130,3,'#aa9d89');rect(x-65,y-7,130,4,'#af9d85');rect(x-64,y-46,128,6,'#fff9ef');rect(x-53,y-46,5,42,'#b26445');rect(x+47,y-46,5,42,'#b26445');txt(txt1,x,y-20,18,'#433045')}
function griddle(x,y){rect(x-128,y-36,256,100,'#33242e');round(x-131,y-49,262,103,7,'#342532','#241a20',4);round(x-131,y-49,262,86,7,'#606172','#a29a8c',2);round(x-126,y-45,252,79,6,'#2a2130');for(let i=0;i<24;i++){let a=x-106+i%8*30,b=y-29+Math.floor(i/8)*24;ell(a,b,14,10,'#15111e');ell(a,b+1,13,9,'#a76330');ell(a,b-3,12,8,'#ec9a40');ell(a-4,b-6,5,3,'#ffe594');rect(a+3,b-1,4,3,'#995528');rect(a-4,b+2,3,1,'#a84c1b')}for(let i of [-90,90])ell(x+i,y+44,8,4,'#b18663');for(let i of [-67,21,63]){g.strokeStyle="#fff7e865";g.lineWidth=4;g.beginPath();g.moveTo(x+i,y-31);g.bezierCurveTo(x+i-43,y-69,x+i+16,y-59,x+i,y-83);g.stroke()}}
  function backdrop(n){
    if(n==='west')return g.drawImage(assets.town,467,264,601,285,0,0,960,456);
    if(n==='homeward')return g.drawImage(assets.town,42,146,470,223,0,0,960,456);
    if(n==='receiver')return g.drawImage(assets.office,0,-61,960,642);
    if(n==='landing')return g.drawImage(assets.landing,2,2,764,508,0,0,960,536);
    if(n==='stalls'||n==='bento'){
      const a=assets.stalls,half=a.height/2;
      return g.drawImage(a,1,n==='bento'?half+2:2,a.width-2,half-5,0,0,960,456);
    }
    if(n==='office')return g.drawImage(assets.office,0,-42,960,614);
    if(n==='plaza')return g.drawImage(assets.town,356,262,840,469,0,0,960,536);
    if(n==='approach')return g.drawImage(assets.town,898,265,610,352,0,0,960,536);
    if(n==='market'||n==='play'){
      const a=assets[n],w=a.width/3,h=a.height/3,i=n==='play'?7:0;
      g.drawImage(a,i%3*w+4,Math.floor(i/3)*h+4,w-8,h-8,0,n==='play'?-42:0,960,n==='play'?539:536);
      if(n==='market'){label('塩 鮭',249,125);label('玉子焼',644,130)}
      return;
    }
    if(n==='ST'||n==='H'){
      const a=assets.station,w=a.width/3,h=a.height/3;
      g.drawImage(a,w+4,(n==='H'?0:2*h)+4,w-8,h-8,0,0,960,536);
    }else map(n);
    if(n==='A0'){
      round(327,90,311,75,3,'#982921','#691919',4);txt('た  こ  焼  き',482,128,33,'#fff0cb','center',3);
      griddle(422,222);
    }
    if(n==='G') booth();
    if(n==='A2')rect(0,0,960,536,'#0f14382a');
  }
  function film(x,y,sec,small=false){
    g.save();g.translate(x,y);
    if(small)g.scale(.56,.56);
    round(-295,-155,590,310,6,'#101326','#f7c871');
    g.beginPath();g.rect(-286,-146,572,292);g.clip();
    map('G',-286,-146,572,292);
    const q=Math.min(sec/2.3,1);
    if(sec<2.3){
      sprite('beetle',68,71,151,true);
      if(sec<.9)sprite('rose',-136+q*96,70,122);
      else sprite('kick',-132+q*167,5,73);
    }else{
      sprite('rose',-233,69,135);
      sprite('down',-114,79,73,true);
      if(sec>4.6)sprite('tKnee',145-Math.min(118,(sec-4.6)*58),68,99,true);
      if(sec>=6.3)sprite('van',415-330*(sec-6.3),106,167);
    }
    scan(-286,-146,572,292);
    rect(-286,111,572,36,'#111529ed');
    rect(-255,125,390,5,'#625f76');rect(-255,125,390*sec/8,5,'#f8cb65');
    txt('0'+sec.toFixed(1)+' / 08',213,128,17);
    g.restore();
  }
  function prop(k,x,y,h,a,t,idle){
    const c='#fff0ca';
    switch(k){
      case 'marked':case 'box':crate(x,y,k==='box'?'':'平松弁当');break;




      case 'pouch':
        round(x-17,y-12,34,23,4,'#ad7227','#362120');
        rect(x-14,y-6,28,2,'#392625');rect(x-12,y-6,3,8,'#d6c8a6');break;
      case 'envelope':
        round(x-18,y-11,36,22,2,c,'#65361e');
        path([[x-17,y-10],[x,y+1],[x+17,y-10]],'#b87342');break;
      case 'envelopes':
        ['射的','金魚すくい','綿あめ'].forEach((name,i)=>{
          const left=x-229+155*i;
          round(left,y-36,148,68,3,c,'#7c4627');
          path([[left+1,y-35],[left+74,y-15],[left+147,y-35]],'#ae7541');
          txt(name,left+74,y+6,22,'#291b29');
        });break;
      case 'tray':tray(x,y);break;
      case 'plate':plate(x,y);break;
      case 'bucket':round(x-20,y-13,40,30,5,'#c67c3a','#4e2423');ell(x,y-13,21,8,'#813239');break;
      case 'arm':{
        const arm=new Path2D();arm.moveTo(592,364);arm.quadraticCurveTo(527,148,x,y);
        g.save();g.lineCap='round';
        for(const [w,color] of [[31,'#361527'],[26,'#a62337'],[9,'#ed5148']]){
          g.strokeStyle=color;g.lineWidth=w;g.stroke(arm);
        }
        ell(x,y,13,10,'#e0928e');g.restore();break;
      }
      case 'red':case 'blue':case 'core':case 'button':orb(x,y,k==='blue'?'#358bff':'#f22f47');break;
      case 'thread':for(let i=-2;i<=2;i++)path([[x-37,y+9+i],[x-16,y+3*i],[x,y-9*i]],'#c6f6ff',1.6);break;
      case 'lamp':case 'signal':ell(x,y,5,5,Math.sin(t/100)>0?'#68ffad':'#207062');break;
      case 'ring':medal(x,y);break;
      case 'broken':for(let i=0;i<7;i++)rect(x-20+6*i,y+7*Math.sin(i*4),6,6,'#151525');break;
      case 'barrier':for(let j=-2;j<=2;j++)pole(x+22*j,y-20,80,j%2?1.25:-1.25);break;
      case 'baton':case 'stick':pole(x,y,k==='stick'?46:95,.19);break;
      case 'cup':ell(x,y,13,13,'#713049');ell(x,y,10,10,'#ffb899');ell(x,y,6,6,'#aa4c60');break;
      case 'leaflet':
        round(x-155,y-101,310,202,2,c,'#9d6d3d');
        txt('父を捜しています',x,y-71,24,'#3a2031');
        sprite('man',x-105,y+61,103);
        ['早朝、裏山へ','カブトムシを採りに','行ったまま帰りません。','駅前の交番まで。'].forEach((v,i)=>txt(v,x-54,y-29+28*i,16,'#302132','left'));
        break;
      case 'paper':for(let i=0;i<3;i++){rect(x+i*41,y-10,40,28,'#e5dfc6');for(let j=0;j<4;j++)rect(x+6+i*41,y+j*5-6,28,2,'#afa499')}break;
      case 'bag':round(x-20,y-29,40,33,5,'#b26a37','#522f2d');rect(x-13,y-35,26,7,'#572d21');break;
      case 'speaker':case 'gun':round(x-24,y-24,48,48,4,'#594f6d','#121222');ell(x,y,18,18,'#161728');ell(x,y,10,10,'#928799');break;
      case 'phone':case 'remote':round(x-16,y-18,32,36,3,'#161624','#ded1ad');rect(x-12,y-13,24,20,'#688597');rect(x-8,y+9,16,4,'#ff638a');break;
      case 'grip':case 'aim':ret(x,y,23,k==='grip'?'#ffe17d':'#ff676b');break;
      case 'face':case 'father':{
        const [z,r]=directory[k==='face'?'tRun':'man'];
        g.drawImage(assets[z],r[0]+3,r[1]+1,r[2]-6,r[3]*.43,x-18,y-17,37,33);break;
      }
      case 'mask':case 'shard':case 'shoe':
        path([[x-13,y-5],[x-2,y-14],[x+14,y],[x-16,y]],k==='shoe'?'#ffedab':'#df3e59',2,true);break;
      case 'axle':axle(x,y);ret(x,y,35);break;
      case 'lever':pole(x,y,66,a-1.2);label('← 搬出　　手術室 →',x,y-61);break;
      case 'chain':for(let i=-4;i<=4;i++){ell(x+i*13,y,11,8,'#252136');ell(x+i*13,y,9,6,'#ada8ae');ell(x+i*13,y,6,4,'#27273b')}break;
      case 'poster':round(x-42,y-52,84,104,1,c,'#613451');sprite('crest',x,y+47,93);break;
      case 'live':case 'archive':case 'rescue':case 'tail':
        round(x-113,y-78,226,154,3,'#16152c','#dfd2a6');
        map(k==='archive'?'G':k==='tail'?'B2':'B3',x-106,y-70,212,138);
        if(k==='live'){cage(x,y+57);label('第一実演場',x,y+59)}
        if(k==='archive'){sprite('rider',x-44,y+41,72,true);sprite('beetle',x+47,y+40,78);label('内声　切',x,y+54)}
        if(k==='rescue'){sprite('man',x-26,y+34,76);sprite('mother',x+24,y+37,76,true);spark(x,y-16,30)}
        if(k==='tail'){sprite('boss',x,y+58,134);axle(x+28,y+18)}
        scan(x-106,y-70,212,138);break;
      case 'still':film(x,y,5.8);break;
      case 'cage':cage(x,y,idle);break;
      case 'pillar':rect(x-31,y-310,62,306,'#211f38');rect(x-30,y-310,8,305,'#766889');break;
      case 'pair':label('同行　野中 茜',x,y,'#94ffdb');break;
      case 'bandage':rect(x-13,y-4,26,7,c);break;
      case 'ginger':for(let i=0;i<9;i++)rect(x-11+i*2,y-5+Math.sin(i)*4,2,8,'#ff3545');break;
      case 'flowers':flowers(x,y);break;
      case 'drawing':rect(x-16,y-9,32,20,c);break;
      case 'picture':
        round(x-214,y-124,428,250,3,'#fff2cb','#995735',5);
        sprite('rose',x-114,y+57,150);sprite('yCrab',x+92,y+57,144);
        ActorPoses.draw(g,assets,0,'down',1,null,x,y+95,92,true);
        txt('だいすき！',x,y-89,21,'#d63b74');break;
      default: throw Error('Unknown story prop '+k);
    }
  }
  function pose(cast,spec=''){
    const out={...cast};
    if(typeof spec==='object'){
      for(const [id,v] of Object.entries(spec)){
        if(v)out[id]={...v};else delete out[id];
      }
      return out;
    }
    for(const part of spec.split(',')){
      if(!part)continue;
      if(part.startsWith('-')){delete out[part.slice(1)];continue}
      const [tag,...data]=part.split(' '),[id,key]=tag.split(':');
      const prev=out[id];
      const [x,y,h=prev?.h??88]=data.slice(0,3).map(Number);
      const down=data[3]==='down'||key==='fallen';
      const k=key==='fallen'?'grunt':key||prev?.k||id;
      const a=down?0:Number(data[3]??prev?.a??0);
      out[id]={k,x,y,h,a};
      if(down)out[id].posture='down';
    }
    return out;
  }
  function battleBackground(ctx,map){g=ctx;backdrop(map)}
  function soloAction(frame,prev,step,id,k,p,idle){
    const t=reduced.matches?1:p,pose=frame.cast[id],old=prev.cast[id];
    const col=SpriteCycles.drawing(t,false);
    if(k==='bow'&&old?.k==='bow'&&idle)
      return IdleSprites.draw(g,assets,IdleSprites.held.bow,idle,pose.x,pose.y,Math.abs(pose.h));
    if(k==='bow'||old?.k==='bow'&&k==='akane'&&t<1){
      const line=k==='bow'?old?.k==='bow'?1:0:2;
      return SpriteCycles.draw(g,assets,IdleSprites.heldCell(line,col),pose.x,pose.y,Math.abs(pose.h));
    }
    if(step.reaction?.kind==='startled'&&step.reaction.id===id&&t<1)
      return SpriteCycles.draw(g,assets,SpriteCycles.cell(0,'startled',col),pose.x,pose.y,pose.h);
    return false;
  }
  // The stage owns the movement. The actor's sheet supplies all four
  // exposures of the requested action without changing the ground mark.
  function combatAct(action,at,p,idle,prior){
    const {row,op,dir}=action,{x,y}=at,h=Math.abs(at.unit.h);
    const {col}=ScenarioMotion.combatFrame(op,p);
    if(dir!=='up')return SpriteCycles.draw(g,assets,SpriteCycles.cell(row,op,col),x,y,h,dir==='left');
    // Preserve the rear view throughout a north-facing performance.
    const rest=idle||{phase:0,fightPhase:0};
    if(col===0)return IdleSprites.draw(g,assets,row,rest,x,y,h,false,!!prior?.guarding,true);
    if(op==='brace'||op==='recoil'&&col===1)
      return IdleSprites.draw(g,assets,row,{...rest,fightPhase:op==='brace'?p:.5},x,y,h,false,true,true);
    return GaitSprites.draw(g,assets,row,4*p,x,y,h,false,op==='lunge',true);
  }
  // Each column has three separately registered layers: Akane, Mugi,
  // then Akane's near arm. Only the child steps in from her own mark.
  function embraceAt(mother,child,p){
    const closing=p<.5;
    const t=closing?2*p:2*p-1;
    const col=SpriteCycles.drawing(closing?t:1-t,false);
    const scale=Math.abs(mother.h)/144;
    const reach=Math.min(1,(closing?t:1-t)*4);
    const x=col?mother.x-[0,49,36,37][col]*scale:child.x+(mother.x-68*scale-child.x)*reach;
    const y=col?mother.y+8*scale:child.y;
    return {x,y,scale,col,reach,stepBack:!closing&&!col};
  }
  function embrace(mother,child,p){
    const {x,y,scale,col,reach,stepBack}=embraceAt(mother,child,p);
    const size=.278*scale;
    g.save();
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    ell(mother.x,mother.y+3*scale,36*scale,6*scale,'#17112655');
    if(!stepBack)ell(x,y-scale,20*scale,4.5*scale,'#17112655');
    function part(row,left,top){
      // Leave a transparent gutter for the downsampling filter.
      const pad=row?56:6;
      g.drawImage(assets.reunion,448*col+6,496*row+pad,436,496-pad,
        left-214*size,top-(480-pad)*size,436*size,(496-pad)*size);
    }
    part(0,mother.x,mother.y);
    if(stepBack){
      SpriteCycles.draw(g,assets,SpriteCycles.cell(31,'stepBack',2),x,y,child.h,false,22);
    }else part(1,x,mother.y+(col?0:(y-mother.y-3*scale)*reach));
    if(col)part(2,mother.x,mother.y);
    g.restore();
  }
  function draw(ctx,frame,prev,step,p,time,seconds,idleMs=time,overlay=false){
    g=ctx;
    // Live dialogue can outlast its first cycle. The API scrubber supplies only progress.
    const line=step.reaction,mark=step.emotion;
    const elapsed=Math.max(time||0,p*(step.motion?.duration||0));
    const phase=effect=>effect.loop?((elapsed+(step.loopOffset||0))%effect.ms)/effect.ms:Math.min(1,elapsed/effect.ms);
    const reactionP=line&&(line.loop||mark)?phase(line):p;
    const u=p*p*(3-2*p),pan=EpisodeStage.view(step.motion,p);
    const lerp=(a,b)=>a+(b-a)*pan*pan*(3-2*pan);
    const [cx,cy,z]=frame.cam.map((v,i)=>reduced.matches?v:lerp(prev.cam[i],v));
    const [fx,x,y,X,Y]=step.fx||[];
    const intensity=Math.sin(p*Math.PI);
    const shaking=!reduced.matches&&fx==='shake';
    g.save();
    g.translate(480+(shaking?intensity*7*Math.sin(37*p):0),228+(shaking?intensity*4*Math.sin(60*p):0));
    g.scale(z,z);
    g.translate(-clamp(cx,480/z,960-480/z),-clamp(cy,228/z,536-228/z));
    if(!overlay)backdrop(frame.map);
    const layers=[];
    const pair=!reduced.matches&&p<1&&step.embrace;
    if(pair){
      const mother=frame.cast[pair.id],child=frame.cast[pair.partner];
      layers.push({depth:Math.max(mother.y,child.y),paint:()=>embrace(mother,child,p)});
    }
    const strike=step.op==='strike'&&!reduced.matches&&p>0&&p<1?
      ScenarioMotion.strike(step.action.slot,frame.cast[step.action.id],frame.cast[step.action.target],p):null;
    // A departing actor remains drawable until the last exposure outside
    // the frame even when its logical slot has already been removed.
    for(const id of new Set([...Object.keys(frame.cast),...Object.keys(step.motion?.tracks||{})])){
      if(pair&&(id===pair.id||id===pair.partner))continue;
      const obj=frame.cast[id];
      const at=EpisodeStage.sample(step.motion,id,p,prev.cast[id],obj,reduced.matches);
      if(!at)continue;
      const {x,y,unit:{h,k}}=at;
      const before=prev.cast[id]||obj;
      const a=before.a+((obj||before).a-before.a)*at.p*at.p*(3-2*at.p);
      const walking=!step.op&&at.walking;
      const extra=ScenarioMotion.supportingSlot(k,true);

      const flip=walking&&at.dx&&['hero','akane'].includes(k)?at.dx<0:h<0;
      layers.push({depth:(directory[k]||extra!==undefined)&&k!=='crest'?y:600,paint(){
        g.save();g.globalAlpha=at.alpha;
        const pose=k;
        if(strike&&id===step.action.target)g.translate(strike.sign*strike.impact*14,0);
        const slot=ScenarioMotion.castIndex(k==='mugi'?'child':k);
        if(strike&&id===step.action.id){
          ScenarioGait.attack(g,assets.attacks,strike,null,assets);g.restore();return;
        }
        // Older festival chapters still use string marks. Sample the actor's
        // own turn in a sequence, so another actor leaving cannot restart a fall.
        const row=at.unit.combatRow??IdleSprites.resolve(k,true);
        const combat=step.op==='act'&&(step.actions||[step.action]).find(action=>action.id===id);
        if(combat&&combatAct(combat,at,reduced.matches?1:p,ScenarioMotion.idleAt(id,idleMs),before)){
          g.restore();return;
        }
        const beforePose=prev.cast[id]?.posture;
        if(!step.posture&&(obj?.posture||beforePose)){
          const kind=beforePose===obj?.posture||step.map?obj?.posture:obj?.posture?'fall':'rise';
          const progress=reduced.matches?1:at.postureProgress??(step.motion?.tracks?.[id]?at.p:p);
          const facing=at.unit.dir?at.unit.dir==='left':h<0;
          if(ActorPoses.draw(g,assets,row??IdleSprites.resolve(before.k,true),kind,progress,
            ScenarioMotion.idleAt(id,idleMs),x,y,Math.abs(h),facing)){
            g.restore();return;
          }
        }
        const gait=at.gait||(!a&&at.stride?.gait);
        const battle=!!step.fighters?.includes(id)||(!step.fighters&&!!at.unit.guarding)||
          (step.op==='strike'&&[step.action.id,step.action.target].includes(id));
        if(at.unit.combatRow!=null&&!gait&&!at.stride&&step.reaction?.id!==id&&IdleSprites.draw(g,assets,row,
          ScenarioMotion.idleAt(id,idleMs)||{phase:0,fightPhase:0},x,y,Math.abs(h),
          ScenarioMotion.facing(at.unit)==='left',battle,at.unit.dir==='up')){
          g.restore();return;
        }
        if(gait){ScenarioGait.draw(g,assets,gait,ScenarioMotion.idleAt(id,idleMs),battle);g.restore();return}
        if(!a&&ScenarioGait.transit(g,assets,row,at.stride)){
          g.restore();return;
        }
        if(line?.id===id&&line.kind==='cryOut'){
          const col=SpriteCycles.drawing(reduced.matches?0:reactionP);
          SpriteCycles.draw(g,assets,IdleSprites.cryCell(col),x,y,h,ScenarioMotion.facing(at.unit)==='left');
          g.restore();return;
        }
        const live=Number.isFinite(idleMs)&&!reduced.matches;
        const gesture=step.gesture?.id===id?step.gesture:null;
        const clip=gesture&&p<1?
          gesture:line?.id===id&&reactionP<1?line.clip:null;
        const inAction=step.action?.id===id||step.actions?.some(action=>action.id===id);
        const acting=clip||a||at.stride||walking||((!live||p<1)&&inAction)||
          (strike&&id===step.action.target);
        const idle=acting||reduced.matches||['down','fallen','bike','van','crest'].includes(k)?
          null:ScenarioMotion.idleAt(id,idleMs);
        const posture=step.posture?.id===id?step.posture.kind:at.unit.posture;
        if(posture&&ActorPoses.draw(g,assets,row,posture,reduced.matches?1:reactionP,idle,x,y,
          Math.abs(h),ScenarioMotion.facing(at.unit)==='left')){
          g.restore();return;
        }
        if(soloAction(frame,prev,step,id,k,reactionP,idle)){g.restore();return}
        // Keep the authored direction even on a still board, a cut or a reduced-motion frame.
        if(!a&&!at.stride&&!clip&&!at.unit.stance&&at.unit.dir==='up'&&row<142&&
          IdleSprites.draw(g,assets,row,idle||{phase:0,fightPhase:0},x,y,
            Math.abs(h),false,battle,true)){
          g.restore();return;
        }
        if(extra!==undefined&&!a&&pose===k){
          const nativeRight=['dad','boy','mother','man','fishSeller','flee','tRun','kRun','run','rose','beetle'].includes(k);
          const left=at.unit.dir?at.unit.dir==='left':nativeRight?flip:!flip;
          ScenarioGait.support(g,assets,extra,{x,y,h,left,
            idle:idle||{phase:0,fightPhase:0},battle,back:at.unit.dir==='up',transit:at.stride?.transit,running:at.stride?.running});
          g.restore();return;
        }
        const actor=clip?.slot??ScenarioMotion.poseSlot(k==='mugi'?'child':k==='emi'?'w10':k);
        const side=!['up','down'].includes(at.unit.dir);
        if(actor!==undefined&&(side||idle)&&!a&&!at.stride&&(clip||at.unit.stance||!acting)){
          let cel;
          if(clip){
            cel=ScenarioMotion.gestureCel(clip,reduced.matches?1:reactionP);
          }else if(at.unit.stance){
            cel=4*ScenarioMotion.gestures[at.unit.stance].row+3;
          }else{
            cel=ScenarioMotion.restCel(idle?.index||0);
          }
          const rest=!clip&&!at.unit.stance&&!idle?{phase:0,fightPhase:0}:idle;
          ScenarioGait.lead(g,assets,at.unit,actor,cel,rest,battle);
          g.restore();return;
        }
        if(!a&&!at.stride&&!clip&&!at.unit.stance&&
          row<142&&(inAction||idle||!directory[k])&&IdleSprites.draw(g,assets,row,idle||{phase:0,fightPhase:0},
          x,y,Math.abs(h),ScenarioMotion.facing(at.unit)==='left',battle,at.unit.dir==='up')){
          g.restore();return;
        }
        if(!a&&!at.stride&&step.op&&
          ScenarioGait.paintWalk(g,assets.storyWalk,k,ScenarioMotion.facing(at.unit),{x,y,h:Math.abs(h)},null,false)){
          g.restore();return;
        }
        if(slot!==null&&!a&&(at.stride||at.unit.dir||k.startsWith('w'))){
          ScenarioGait.cast(g,assets.people,slot,x,y,Math.abs(h),at.stride||{dir:ScenarioMotion.facing(at.unit),idle});
          g.restore();return;
        }
        if(directory[k])sprite(pose,x,y,Math.abs(h),flip,!a&&k!=='kick'&&k!=='yKick'&&k!=='crest',a,at.stride?Math.floor(at.stride.n*2+.5)%4:0,idle);
        else prop(k,x,y,h,a,time,idle);
        g.restore();
      }});
    }
    layers.sort((a,b)=>a.depth-b.depth).forEach(o=>o.paint());
    if(strike&&strike.impact>0){
      const target=frame.cast[step.action.target];
      spark(target.x-strike.sign*Math.abs(target.h)*.16,target.y-Math.abs(target.h)*.5,45*strike.impact);
    }
    if(mark)ScenarioGait.emotion(g,frame.cast[mark.id],mark.kind,line?phase(mark):p,reduced.matches,frame.cast,mark.loop);
    if(fx==='speed')for(let j=0;j<10;j++){
      const r=frame.cast.rider;
      path([[r.x-265,r.y-12*j],[r.x-65,r.y-12*j]],'#ffe59aad',3);
    }
    if(fx==='shot'&&p<.84){
      path([[x,y],[X,Y]],'#ff422e',11);path([[x,y],[X,Y]],'#fff4ae',5);
      spark(X,Y,76*intensity);
    }
    if(['double','impact','flash'].includes(fx)&&p<1){
      spark(x,y,85*intensity);
      if(fx==='double')spark(X,Y,85*intensity);
    }
    g.restore();
    if(step.film)film(480,255,seconds);
    if(!overlay&&frame.map==='C3'){
      scan(0,0,960,456);
      label('●  内声　入',102,413,'#ffb3ca');
    }
    if(step.map||fx==='flash'||fx==='fade'){
      g.save();g.globalAlpha=step.map?1-u:fx==='flash'?(reduced.matches?.18:.78)*intensity:u;
      rect(0,0,960,456,fx==='flash'?'#fff8e7':'#101324');g.restore();
    }
  }
  function battlePose(c,key,x,y,left) {
    const src=directory[key][1],h=key==='yKick'?57:82,w=Math.round(h*src[2]/src[3]);
    c.save();
    c.translate(Math.round(x),Math.round(y));
    if(left)c.scale(-1,1);
    c.drawImage(art.akD,...src,-w/2,-h,w,h);
    c.restore();
  }
  function frame(ch,prev,step){
    const cast=pose(step.map?{}:prev.cast,step.cast);
    // An encounter has its own roster. Never carry a staged guard into
    // the result, or let bystanders join somebody else's strike.
    if(step.encounter||step.op==='strike'){
      for(const [id,v] of Object.entries(cast))if(v.guarding)cast[id]={...v,guarding:false};
    }
    return {
      map:step.map||prev.map,place:step.place||prev.place,
      cam:step.cam||(step.map?[480,260,1.02]:prev.cam),
      music:step.music || prev.music || ([7,8,9,12,14,15,19,20].includes(ch-2)?'battle':
          [10,11,13,16,17,18,21,23].includes(ch-2)?'quiet':'town'),
      cast
    };
  }
  function compareIdle(ctx,row,ms,back=false){
    const pose=ScenarioMotion.idleAt('sample'+row,ms)||{phase:0,fightPhase:0};
    ctx.save();
    ctx.fillStyle='#25354a';ctx.fillRect(0,0,960,456);
    ctx.fillStyle='#31465a';ctx.fillRect(0,345,960,111);
    ctx.fillStyle='#52677a';ctx.fillRect(480,35,1,385);
    ctx.font='bold 29px Dot,sans-serif';ctx.textAlign='center';
    for(const battle of [false,true]){
      const x=battle?720:240;
      ctx.fillStyle=battle?'#ffca85':'#86ecdb';
      ctx.fillText((battle?'戦闘待機':'通常待機')+(back?'・背面':''),x,57);
      IdleSprites.draw(ctx,assets,row,pose,x,374,280,battle,battle,back);
      const frame=SpriteCycles.index(battle?pose.fightPhase:pose.phase);
      const count=SpriteCycles.frameCount,width=200/count;
      for(let i=0;i<count;i++){
        ctx.fillStyle=i===frame?(battle?'#ffca85':'#86ecdb'):'#546d82';
        ctx.fillRect(x-100+i*width,413,width*.8,7);
      }
    }
    ctx.restore();
  }
  // The left panel changes gait while the other two display full cycles.
  function compareGait(ctx,row,ms,back=false){
    const t=ms/SpriteCycles.durationMs%10,pose=ScenarioMotion.idleAt('sample'+row,ms)||{phase:0,fightPhase:0};
    const tick=GaitSprites.tick(ms);
    const active=t<2||t>=8?0:t<5?1:2;
    ctx.save();
    ctx.fillStyle='#17253a';ctx.fillRect(0,0,960,456);
    ctx.fillStyle='#293f56';ctx.fillRect(0,333,960,123);
    ctx.textAlign='center';
    const names=['待機','歩行','走行'];
    for(let j=0;j<3;j++){
      const x=160+320*j,selected=j===0;
      ctx.fillStyle=selected?'#264359':'#1e3047';
      ctx.fillRect(x-157,0,314,333);
      ctx.fillStyle=selected?'#9ff4d1':'#c4d4e2';
      ctx.font='bold 26px Dot,sans-serif';
      ctx.fillText(['待機 → 歩行 → 走行','歩行','走行'][j],x,57);
      const mode=j||active,frame=tick;
      if(!mode)IdleSprites.draw(ctx,assets,row,pose,x,350,234,false,false,back);
      else GaitSprites.draw(ctx,assets,row,frame,x,350,234,false,mode===2,back);
      const col=SpriteCycles.index(mode?frame/4:pose.phase),count=SpriteCycles.frameCount;
      const width=Math.min(34,260/count);
      ctx.fillStyle=selected?'#9ff4d1':'#c4d4e2';
      ctx.font='20px Dot,sans-serif';
      ctx.fillText(names[mode]+'　'+(col+1)+' / '+count,x,399);
      for(let k=0;k<count;k++){
        ctx.fillStyle=k===col?'#9ff4d1':'#49627b';
        ctx.fillRect(x-count*width/2+k*width,420,width*.78,6);
      }
    }
    ctx.restore();
  }
  function comparePoses(ctx,row,ms){
    // Read the same drawings, timings and holds as the chapter renderer.
    const t=ms/SpriteCycles.durationMs%10;
    ctx.save();
    ctx.fillStyle='#17253a';ctx.fillRect(0,0,960,456);
    ctx.fillStyle='#293f56';ctx.fillRect(0,333,960,123);
    ctx.textAlign='center';
    const tracks=[
      [[1,'fall'],[2,'down'],[4,'rise'],[6,'fall'],[7,'down'],[8,'rise']],
      [[0,'sleep'],[4,'wake'],[6,'nod']],
      [[1,'nod'],[3,'bow'],[5,'nod'],[7,'bow']]
    ];
    tracks.forEach((sequence,j)=>{
      const x=160+320*j;
      const idle=ScenarioMotion.idleAt('sample'+row+'_'+j,ms)||{phase:0,fightPhase:0};
      const [start,kind]=sequence.findLast(([at])=>at<=t)||[];
      const p=kind?Math.min(1,t-start):1;
      ctx.fillStyle=j?'#1e3047':'#264359';ctx.fillRect(x-157,0,314,333);
      ctx.fillStyle=j?'#d6e1ef':'#9ff4d1';ctx.font='bold 26px Dot,sans-serif';
      ctx.fillText(['倒れる・立ち上がる','眠る・起きる','うなずき・お辞儀'][j],x,57);
      const posed=kind&&ActorPoses.draw(ctx,assets,row,kind,p,idle,x,350,234,false);
      if(!posed)IdleSprites.draw(ctx,assets,row,idle,x,350,234);
      ctx.fillStyle='#e8f3ff';ctx.font='21px Dot,sans-serif';
      ctx.fillText(posed?ActorPoses.labels[kind]:'待機',x,409);
    });
    ctx.restore();
  }
  return {battleBackground,resources,frame,load,pose,draw,embraceAt,battlePose,compareIdle,compareGait,comparePoses};
})();

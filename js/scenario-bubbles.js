'use strict';
// Draw after the players, before the camera is restored. Only the feet and
// the top of the head are in world coordinates. The balloon stays legible
// even at the widest zoom. All poses are a pure function of cue progress.
const ScenarioBubbles=(()=>{
  const ink='#2a1933',paper='#fffcf0',tau=2*Math.PI;
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  function shape(g,path,fill,stroke=ink,width=3){
    const d=typeof path==='string'?new Path2D(path):path;
    if(fill){g.fillStyle=fill;g.fill(d)}
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(d)}
  }
  function dot(g,x,y,r,c,edge=ink,w=2.6){
    const d=new Path2D();d.arc(x,y,r,0,tau);
    shape(g,d,c,edge,w);
  }
  function star(g,x,y,r,fill){
    g.save();g.translate(x,y);g.scale(r/7,r/7);
    shape(g,'M0 -8 L2 -2 7 0 2 2 0 8 -2 2 -7 0 -2 -2 Z',fill,ink,1.8);
    g.restore();
  }
  // Each motif has its own timing and silhouette. Never depend on fonts
  // or emoji presentation, including the small previews in the inspector.
  const numerals=[
    'M0 -14 C-13 -14 -13 14 0 14 C13 14 13 -14 0 -14Z',
    'M-6 -9 L1 -14 V14','M-9 -8 C-7 -20 18 -14 4 0 L-9 14 H10',
    'M-8 -10 Q-3 -17 6 -12 Q15 -3 0 0 C17 -1 10 21 -9 11',
    'M6 14 V-14 L-11 5 H11','M9 -13 H-7 L-8 -1 C12 -10 17 21 -9 12',
    'M6 -14 C-14 -8 -13 17 2 14 C18 11 7 -9 -8 1',
    'M-10 -13 H10 Q1 -2 -2 14','M0 0 C-20 -4 -3 -23 8 -10 Q12 -3 0 0 C-21 5 -1 23 9 10 Q13 3 0 0',
    'M-4 14 C12 2 14 -15 -2 -14 C-17 -11 -8 9 8 -2'
  ];
  const digitColors=['#ff8831','#ffdb31','#8dcd4c','#ffa59d','#73c1ff','#b191ff','#ff7142','#56decb','#ebe838','#ff7142'];
  const bare=new Set(['rays','puff','dismay','flame','shock','thumbsUp','impact','shootingStar']);
  function glyph(g,kind,t=.5){
    g.save();
    g.lineJoin=g.lineCap='round';
    const wave=Math.sin(t*tau),beat=Math.sin(t*tau*2);
    switch(kind){
      case 'surprise':{
        const pop=Math.max(0,1-Math.abs(t-.22)*6);
        g.translate(0,-4*pop+Math.round(1.5*beat));
        g.rotate(.12);g.scale(1-.08*pop,1+.08*pop);
        shape(g,'M-4 4 L-8 -16 Q-8 -20 0 -20 Q8 -20 8 -16 L4 4Z','#ffad13');
        shape(g,'M-4 -15L-2 -5',null,'#fff3a2',2.8);
        dot(g,0,13,5.5,'#ff8122',ink,3);
        for(const sign of [-1,1])shape(g,'M'+sign*13+' -3 l'+sign*(4+2*pop)+' -5',null,'#a04820',3);
        break;
      }
      case 'question':
        g.rotate(-.13+.26*wave);
        shape(g,'M-15 -9 C-14 -23 14 -25 14 -10 C14 0 4 0 4 5 L-5 5 C-6 -5 4 -5 4 -10 Q4 -15 -3 -12 L-6 -6 Z','#9666e9');
        shape(g,'M-10 -12 Q-7 -17 0 -16',null,'#e9e2ff',2.5);
        dot(g,-.5,14,5.2,'#7845c3',ink,3);
        break;
      case 'sweat':
        g.translate(0,Math.round(7*t)-4);g.rotate(.29);
        shape(g,'M0 -18 C2 -11 12 -4 12 5 A12 12 0 1 1 -12 5 C-12 -4 -2 -11 0 -18Z','#2abbe8');
        shape(g,'M-8 8 Q0 18 9 6 Q7 13 0 14 Q-7 13 -8 8Z','#2484d5',null);
        shape(g,'M-6 4 Q-7 1 -3 -4',null,'#edffff',4);
        shape(g,'M-15 -4 l-5 -3 M-11 -11 l-3 -5',null,'#24649a',3);
        break;
      case 'anger':
        g.rotate(.11*beat);g.scale(1+.09*beat,1+.09*beat);
        for(let i=0;i<4;i++){
          shape(g,'M-19 -9 Q-9 -9 -9 -19 L-3 -18 Q-4 -4 -18 -3Z','#fc4942','#721d33',2.8);
          shape(g,'M-14 -7 Q-9 -8 -7 -13',null,'#ffb468',2);
          g.rotate(tau/4);
        }
        break;
      case 'joy':
        g.translate(-2,Math.round(3*beat));g.rotate(.13*wave);
        shape(g,'M-11 10 V-12 L14 -18 V5 H9 V-7 L-6 -3 V10Z','#23bb93');
        dot(g,-12,11,6.6,'#2cc791');dot(g,8,6,6.6,'#20b5a6');
        shape(g,'M-8 -9 L10 -13',null,'#a7ffe1',2);
        star(g,19,-1,4+wave,'#ffe748');star(g,-19,-13,5-wave,'#ffbe27');
        break;
      case 'sadness':
        for(const side of [-1,1]){
          g.save();g.scale(side,1);
          shape(g,'M4 -13 Q9 -6 18 -7',null,'#383269',4);
          g.translate(0,Math.round(3*(side===1?wave:-wave)));
          shape(g,'M11 -4 C13 1 17 4 17 9 A6 6 0 0 1 5 9 Q5 4 11 -4Z','#73cfff','#303375',2.5);
          dot(g,10,7,2,'white',null);
          g.restore();
        }
        break;
      case 'confusion':{
        g.rotate(-tau*t);
        const d=new Path2D();
        d.moveTo(0,0);
        for(let i=1;i<=60;i++){
          const a=i*.2,r=i*.275;
          d.lineTo(Math.cos(a)*r,Math.sin(a)*r);
        }
        shape(g,d,null,'#392059',6.2);shape(g,d,null,'#b78afa',2.8);
        star(g,-16,-10,5,'#ffd33d');
        break;
      }
      case 'exasperation':
        for(let i=0;i<3;i++){
          const f=clamp((t-.08-i*.15)*10,0,1);
          if(f>0)dot(g,14*(i-1),2-Math.round(4*Math.sin(Math.PI*f)),4.6*f,'#686284',ink,2.5);
        }
        break;
      case 'blush':
        for(const sign of [-1,1]){
          g.save();g.translate(sign*12,0);
          const pink=new Path2D();
          pink.ellipse(0,1,11,9,0,0,tau);shape(g,pink,'#ffbdac',null);
          for(let j=-1;j<=1;j++){
            g.globalAlpha*=.89+.11*Math.sin(t*tau+j);
            g.beginPath();g.moveTo(j*6+2,-7);g.lineTo(j*6-2,8);
            g.lineWidth=3.5;g.strokeStyle='#d53055';g.stroke();
          }
          g.restore();
        }
        break;
      case 'fear':
        g.translate([0,-2,2,-1,1,0][Math.floor(t*24)%6],0);
        for(let i=-1;i<=1;i++){
          const x=i*13,l=12+(i===0?7:0)+Math.round(1.5*wave);
          const d='M'+(x+3)+' -15 l-6 12 6 0 -4 '+l;
          shape(g,d,null,'#272451',6);shape(g,d,null,'#8c86fb',2.7);
        }
        break;
      case 'idea':
        for(let i=-2;i<=2;i++){
          g.save();g.rotate(i*.82);
          if(t>.18)shape(g,'M0 -18 L0 '+(-21-2*beat),null,'#d48013',3);
          g.restore();
        }
        shape(g,'M-6 9 C-6 4 -12 3 -12 -5 A12 12 0 1 1 12 -5 C12 3 6 4 6 9Z',t<.18?'#d0cddd':'#ffe33f');
        shape(g,'M-7 -5 Q-7 -10 -2 -11',null,'white',3.6);
        shape(g,'M-3 8 L-4 0 0 3 4 0 3 8',null,'#ca711c',1.7);
        shape(g,'M-6 10 H6 V15 L2 19 H-2 L-6 15Z','#8a9dab');
        shape(g,'M-5 14 H5',null,ink,2);
        break;
      case 'heart':{
        const s=.92+.17*Math.max(0,beat);
        g.scale(s,s);
        shape(g,'M0 18 C-4 14 -20 4 -20 -6 C-20 -18 -7 -21 0 -11 C7 -21 20 -18 20 -6 C20 4 4 14 0 18Z','#ff516c','#761833',3.3);
        shape(g,'M-15 -6 Q-14 -12 -9 -12',null,'#fff2db',3.8);
        shape(g,'M-6 8 L0 12 Q14 1 16 -4 Q14 4 0 15Z','#d52a53',null);
        break;
      }
      case 'rays':{
        // The four tapered marks form a fan above the head, with no paper behind them.
        const lift=[-2,0,2,0][Math.floor(t*4)%4];
        g.translate(0,lift);
        for(const sign of [-1,1]){
          g.save();g.scale(sign,1);
          shape(g,'M4 9 L6 -15 Q13 -16 18 -11 L8 10Z','#ffbc19','#af570e',2.5);
          shape(g,'M8 -12 L13 -11 L8 2Z','#ffeb78',null);
          shape(g,'M16 12 L25 -4 Q31 -2 33 5 L18 15Z','#ffb517','#af570e',2.5);
          shape(g,'M25 0 L29 3 L21 8Z','#ffdf55',null);
          g.restore();
        }
        break;
      }
      case 'note':
        g.rotate(.16*wave);g.translate(0,2*beat);
        shape(g,'M-4 6 V-20 Q2 -19 7 -14 Q21 -10 12 3 Q12 -5 2 -6 V10 C1 22 -18 21 -18 12 C-18 6 -10 3 -4 6Z','#58acfc');
        shape(g,'M-14 11 Q-12 8 -8 9',null,'#daeaff',2);
        break;
      case 'interrobang':
        g.rotate(.08*beat);
        shape(g,'M-20 -15 Q-16 -18 -11 -15 L-13 5 H-18Z','#ffb622');
        dot(g,-15,13,4,'#ff8a1a');
        shape(g,'M-5 -8 Q-4 -19 8 -18 C22 -18 24 -6 14 0 L9 5 V7 H2 V3 Q2 0 9 -5 Q16 -12 7 -12 Q3 -12 2 -6Z','#bb9aff');
        dot(g,5,14,4,'#a880f5');
        break;
      case 'notice':
        g.rotate(.09*beat);
        for(let i=0;i<3;i++){
          g.save();g.translate(-12,13);g.rotate(.15+i*.62);
          shape(g,'M-2 -12 L-5 -31 H5 L2 -12Z','#ffcf29',ink,2.7);
          g.restore();
        }
        break;
      case 'sparkle':
        star(g,-7,-5,14+2*beat,'#ffda38');star(g,11,8,9-2*beat,'#fff490');
        break;
      case 'brokenHeart':
        for(const side of [-1,1]){
          g.save();g.translate(side*3*t,side*3*t);g.rotate(side*.14*t);
          shape(g,side<0?'M0 -10 C-10 -26 -33 -9 -1 17 L-5 4 L0 0 L-6 -5Z':
            'M3 -10 C15 -25 34 -9 3 17 L0 6 L6 0 L0 -5Z','#ff6478','#721d33',2.7);
          g.restore();
        }
        break;
      case 'up':case 'down':
        if(kind==='down')g.scale(1,-1);
        g.translate(0,-3*wave);
        shape(g,'M-19 4 Q-6 5 -3 -3 H-12 L4 -18 L20 -3 H11 Q7 16 -17 16Z',kind==='up'?'#ffab23':'#8a9bdb');
        break;
      case 'splashes':
        g.translate(-4*wave,0);
        shape(g,'M14 1 C-22 -2 -17 -23 -4 -16 Q4 -13 14 1Z M12 7 C-15 25 -27 7 -12 5 Q-4 3 12 7Z','#71d9ff','#243a78');
        break;
      case 'gloom':
        shape(g,'M-21 -16 Q0 -22 21 -16 L15 8 L0 18 L-17 10Z','#9fd8fd',null);
        for(let i=-2;i<=2;i++){
          g.save();g.translate(i*8,-14);
          shape(g,'M0 0 V'+(28-4*Math.abs(i)+wave*2),null,'#324070',3);
          g.restore();
        }
        break;
      case 'skull':
        g.rotate(.09*wave);
        shape(g,'M-18 -14 L18 14 M18 -14 L-18 14',null,paper,5);
        for(const x of [-18,18])for(const y of [-14,14])dot(g,x,y,4,paper,null);
        shape(g,'M-8 16 V9 C-23 4 -18 -17 0 -17 C18 -17 23 4 8 9 V16Z',paper,ink,2.5);
        for(const x of [-6,6])dot(g,x,-2,4.6,ink,null);
        shape(g,'M-3 12 V16 M3 12 V16 M0 6 v1',null,ink,2);
        break;
      case 'stars':case 'shootingStar':{
        const shooting=kind==='shootingStar';
        if(shooting){
          g.translate(4+5*wave,-3);
          shape(g,'M-14 3 Q-26 5 -33 16 M-17 -4 L-31 0',null,'#7c402d',3);
        }else g.translate(-6,-4);
        g.rotate(.2*wave);
        const path='M0 -16 L5 -6 L16 -5 L8 3 L10 15 L0 9 L-10 15 L-8 3 L-16 -5 L-5 -6Z';
        shape(g,path,'#ffe34d');
        if(!shooting){g.translate(19,13);g.scale(.53,.53);shape(g,path,'#ff8e36',ink,4)}
        break;
      }
      case 'circle':
        dot(g,0,0,17+wave,'#ff8934');dot(g,0,0,9+wave,paper);
        break;
      case 'cross':
        g.rotate(.09*beat);
        shape(g,'M-13 -13 L13 13 M13 -13 L-13 13',null,ink,12);
        shape(g,'M-13 -13 L13 13 M13 -13 L-13 13',null,'#70c9fb',6);
        break;
      case 'puff':
        g.translate(0,-3*wave);
        shape(g,'M-17 20 L-10 6 C-25 8 -26 -12 -13 -12 Q-9 -23 2 -16 C11 -27 27 -14 17 -5 Q27 9 10 11 Q4 17 -3 9Z',paper);
        shape(g,'M-1 16 L-8 21',null,ink,3);
        break;
      case 'dismay':
        g.rotate(.1*beat);
        shape(g,'M-21 -12 Q-27 -23 3 -20 Q30 -17 21 -6 L9 13 Q2 26 -15 17Z','#c0c596',null);
        shape(g,'M13 -9 C-9 -29 -27 -4 -3 -2 C20 1 4 -17 -9 -5 C-22 9 19 12 4 2 C-4 -3 -14 8 -5 13 Q1 17 -5 21',null,ink,3);
        break;
      case 'flame':
        g.rotate(.09*beat);
        shape(g,'M-4 22 Q-26 12 -13 -6 Q-13 3 -8 -2 Q0 -10 -6 -23 Q8 -17 8 -2 Q15 -4 14 -13 Q30 12 6 22Z','#ff6c1c','#883522');
        shape(g,'M-5 20 Q-13 12 -1 1 L1 8 L7 2 Q12 15 4 20Z','#ffe957',null);
        break;
      case 'shock':
        g.rotate(.1*beat);
        shape(g,'M-11 -19 L2 -5 L-15 1 L-7 6 L-22 16 M8 -12 L21 2 L6 0 L12 11 L0 9 L6 20',null,'#7c3316',6);
        shape(g,'M-11 -19 L2 -5 L-15 1 L-7 6 L-22 16 M8 -12 L21 2 L6 0 L12 11 L0 9 L6 20',null,'#ffb321',3);
        break;
      case 'thumbsUp':
        g.translate(0,-3*beat);
        shape(g,'M-20 14 V-1 L-12 -2 Q-7 -4 -5 -19 Q1 -24 4 -16 L3 -6 H15 Q22 -5 19 3 L15 16 Q13 21 -5 17 L-12 14Z','#ffe2ae');
        shape(g,'M18 1 H8 M17 7 H8 M15 13 H8 M-12 -2 V14',null,ink,2.5);
        break;
      case 'impact':
        g.rotate(.14*wave);
        shape(g,'M-22 -5 Q-9 -8 -9 -22 Q-5 -6 13 -13 Q2 -2 19 5 Q5 4 3 20 Q-1 6 -20 14 Q-9 3 -22 -5Z','#ffda25');
        break;
      case 'speech':case 'thought':case 'burst':
        // The empty outline itself is the mark.
        break;
      default:{
        if(!/^number(?:[1-9]|10)$/.test(kind))throw Error('Unknown emotion '+kind);
        const digits=kind.slice(6);
        g.translate(0,-2*beat);
        if(digits.length===2)g.scale(.8,.8);
        [...digits].forEach((d,i)=>{
          g.save();g.translate((i-(digits.length-1)/2)*23,0);
          shape(g,numerals[d],null,ink,11);
          shape(g,numerals[d],null,digitColors[Number(digits)-1],6);
          g.restore();
        });
      }
    }
    g.restore();
  }
  // Find the closest free space to the crown. Reserve the fixed theatre
  // header and the entire dialogue area, even when the camera zooms in.
  function bounds(matrix,u){
    const fraction=({inspectGround:.66,crouch:.73,scared:.88})[u.stance]||1;
    const foot=matrix.transformPoint({x:u.x,y:u.y});
    const h=Math.abs(u.h||98)*matrix.a;
    return {x:foot.x,top:foot.y-h*fraction,bottom:foot.y,w:h*.3};
  }
  function place(matrix,unit,cast={},kind){
    if(!unit||!Number.isFinite(unit.x)||!Number.isFinite(unit.y))return null;
    const {x,top,bottom,w}=bounds(matrix,unit);
    if(x<0||x>960||top>456||bottom<58)return null;
    const obstacles=Object.values(cast).filter(v=>v&&v!==unit&&v.k!=='path').map(v=>bounds(matrix,v));
    const pref=x>837?-1:x<123?1:unit.dir==='left'||!unit.dir&&unit.h<0?-1:1;
    let best;
    function tryAt(dx,dy,side,priority){
      const cx=Math.round(clamp(x+dx,46,914)),cy=Math.round(clamp(top+dy,bare.has(kind)?85:95,413));
      const sign=cx<x?-1:1;
      if(side&&Math.abs(cx-x)<w+43)return;
      if(!side&&cy+(kind==='rays'?18:bare.has(kind)?25:33)>top-5)return;
      let cost=priority;
      for(const o of obstacles){
        const ww=Math.min(cx+43,o.x+o.w)-Math.max(cx-43,o.x-o.w);
        const hh=Math.min(cy+39,o.bottom)-Math.max(cy-35,o.top-4);
        if(ww>0&&hh>0)cost+=100+ww*hh;
      }
      const tx=side?cx-sign*57:Math.round(clamp(x+sign*5,cx-39,cx+39));
      const ty=side?Math.round(clamp(top+15,cy-20,cy+20)):cy+46;
      if(!best||cost<best.cost)best={x:cx,y:cy,tx,ty,side,cost};
    }
    // Head marks have no tail and sit immediately above the actor.
    if(bare.has(kind)){
      const dy=kind==='rays'?-24:-32;
      for(const dx of [0,pref*42,-pref*42]){
        if(top+dy>=82)tryAt(dx,dy,false,Math.abs(dx)/10);
      }
    }
    for(const sign of [pref,-pref]){
      const penalty=(sign===pref?0:1)+(bare.has(kind)?8:0);
      tryAt(sign*31,-52,false,penalty);
      tryAt(sign*13,-52,false,penalty+2);
      tryAt(sign*31,-74,false,penalty+5);
      tryAt(sign*(w+61),7,true,penalty+7);
      tryAt(sign*(w+61),39,true,penalty+10);
    }
    return best;
  }
  // Stepped corners, dark keyline, ivory paper, and an integrated tail.
  function balloon(g,box,kind,t){
    const tx=box.tx-box.x,ty=box.ty-box.y;
    const lx=clamp(tx*.51,-18,18),ly=clamp(ty*.35,-9,9);
    const d=new Path2D();
    if(kind==='burst'){
      g.rotate(.06*Math.sin(t*tau*2));
      for(let i=0;i<24;i++){
        const a=i*tau/24,r=i%2?.78:1;
        d.lineTo(Math.cos(a)*39*r,Math.sin(a)*31*r);
      }
      d.closePath();shape(g,d,paper,ink,4);
      return;
    }
    if(kind==='thought'||kind==='speech'){
      const lift=-2*Math.sin(t*tau);
      const path=new Path2D();path.ellipse(0,lift,36,28,0,0,tau);
      shape(g,path,paper,ink,4);
      if(kind==='thought'){
        dot(g,tx*.67,ty*.67+lift*.5,7,paper);dot(g,tx*.93,ty*.93,3.5,paper,ink,2);
      }else{
        const a=Math.atan2(ty,tx);
        g.rotate(a);shape(g,'M23 -6 L'+Math.hypot(tx,ty)+' 0 L23 7',paper,ink,4);
      }
      return;
    }
    d.moveTo(-23,-30);d.lineTo(23,-30);
    const edge=(x,y)=>d.lineTo(x,y);
    edge(23,-27);edge(31,-27);edge(31,-23);edge(36,-23);edge(36,-16);edge(39,-16);
    if(box.side&&tx>0){edge(39,ly-8);edge(tx,ty);edge(39,ly+8)}
    edge(39,16);edge(36,16);edge(36,23);edge(31,23);edge(31,27);edge(23,27);edge(23,30);
    if(!box.side){edge(lx+9,30);edge(tx,ty);edge(lx-8,30)}
    edge(-23,30);edge(-23,27);edge(-31,27);edge(-31,23);edge(-36,23);edge(-36,16);edge(-39,16);
    if(box.side&&tx<0){edge(-39,ly+8);edge(tx,ty);edge(-39,ly-8)}
    edge(-39,-16);edge(-36,-16);edge(-36,-23);edge(-31,-23);edge(-31,-27);edge(-23,-27);d.closePath();
    g.lineJoin='round';
    g.save();g.translate(0,3);shape(g,d,'#2a1a3970','#2a1a3970',5);g.restore();
    shape(g,d,kind==='skull'?ink:paper,ink,4.5);
    if(kind==='skull')return;
    shape(g,'M-32 15 V20 H-26 V24 H-19 M19 24 H26 V20 H32 V15',null,'#e1cfbe',3);
  }
  function paint(g,kind,t,box={x:0,y:0,tx:-16,ty:44}){
    if(!bare.has(kind))balloon(g,box,kind,t);
    glyph(g,kind,t);
  }
  function icon(canvas,kind){
    const g=canvas.getContext('2d');
    g.save();g.clearRect(0,0,canvas.width,canvas.height);
    g.translate(canvas.width/2,canvas.height*.45);
    const scale=Math.min(canvas.width,canvas.height)/(bare.has(kind)?70:90);
    g.scale(scale,scale);paint(g,kind,.5);g.restore();
  }
  function draw(g,unit,kind,p,reduced=false,cast,loop=false){
    if(!reduced&&!loop&&(p<=0||p>=1))return null;
    const box=place(g.getTransform(),unit,cast,kind);
    if(!box)return null;
    const t=reduced?.55:Math.floor(p*24)/24;
    const rise=clamp(p/.13,0,1),fall=clamp((1-p)/.12,0,1);
    const size=reduced||loop?1:1-.32*(1-rise)**2-.14*(1-fall);
    g.save();g.resetTransform();
    if(!reduced&&!loop)g.globalAlpha*=Math.min(rise*2,fall,1);
    // Grow from the tip of the pointer so it never sweeps across a face.
    g.translate(box.tx,box.ty);g.scale(size,size);g.translate(box.x-box.tx,box.y-box.ty);
    paint(g,kind,t,box);
    g.restore();
    return box;
  }
  return {draw,glyph,place,icon};
})();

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
      default:g.restore();throw Error('Unknown emotion '+kind);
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
  function place(matrix,unit,cast={}){
    if(!unit||!Number.isFinite(unit.x)||!Number.isFinite(unit.y))return null;
    const {x,top,bottom,w}=bounds(matrix,unit);
    if(x<0||x>960||top>456||bottom<58)return null;
    const obstacles=Object.values(cast).filter(v=>v&&v!==unit&&v.k!=='path').map(v=>bounds(matrix,v));
    const pref=x>837?-1:x<123?1:unit.dir==='left'||!unit.dir&&unit.h<0?-1:1;
    let best;
    function tryAt(dx,dy,side,priority){
      const cx=Math.round(clamp(x+dx,46,914)),cy=Math.round(clamp(top+dy,95,413));
      const sign=cx<x?-1:1;
      if(side&&Math.abs(cx-x)<w+43)return;
      if(!side&&cy+33>top-5)return;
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
    for(const sign of [pref,-pref]){
      const penalty=sign===pref?0:1;
      tryAt(sign*31,-52,false,penalty);
      tryAt(sign*13,-52,false,penalty+2);
      tryAt(sign*31,-74,false,penalty+5);
      tryAt(sign*(w+61),7,true,penalty+7);
      tryAt(sign*(w+61),39,true,penalty+10);
    }
    return best;
  }
  // Stepped corners, dark keyline, ivory paper, and an integrated tail.
  function balloon(g,box){
    const tx=box.tx-box.x,ty=box.ty-box.y;
    const lx=clamp(tx*.51,-18,18),ly=clamp(ty*.35,-9,9);
    const d=new Path2D();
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
    shape(g,d,paper,ink,4.5);
    shape(g,'M-32 15 V20 H-26 V24 H-19 M19 24 H26 V20 H32 V15',null,'#e1cfbe',3);
  }
  function draw(g,unit,kind,p,reduced=false,cast){
    if(!reduced&&(p<=0||p>=1))return null;
    const box=place(g.getTransform(),unit,cast);
    if(!box)return null;
    const t=reduced?.55:Math.floor(p*24)/24;
    const rise=clamp(p/.13,0,1),fall=clamp((1-p)/.12,0,1);
    const size=reduced?1:1-.32*(1-rise)**2-.14*(1-fall);
    g.save();g.resetTransform();
    if(!reduced)g.globalAlpha*=Math.min(rise*2,fall,1);
    // Grow from the tip of the pointer so it never sweeps across a face.
    g.translate(box.tx,box.ty);g.scale(size,size);g.translate(box.x-box.tx,box.y-box.ty);
    balloon(g,box);glyph(g,kind,t);
    g.restore();
    return box;
  }
  return {draw,glyph,place};
})();

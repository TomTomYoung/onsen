'use strict';
// World coordinates are at the feet. Draw in the 232-unit coordinate system
// of the prologue art. Arms, supporting leg and swinging leg are independent.
const ScenarioGait=(()=>{
  const ink='#201322';
  const skin=['#ae5b39','#f0ad70','#ffdaa3'];
  const denim=['#171934','#343968','#5c6796'];
  const tee=['#272744','#455789','#8092b6'];
  const pants=['#261b29','#4a3246','#755366'];
  const rose=['#8b2b48','#dc5873','#ff9b9e'];
  const leather=['#391e1b','#80442c','#c28146'];
  const red=['#61192e','#b82e51','#ee6274'];
  const cloth=['#353b36','#787f68','#acb198'];
  const black=['#15121a','#373035','#645860'];
  const white=['#a59ab1','#ede6ec','#fffdfa'];
  const pi=Math.PI;
  function line(g,points,color,w){
    g.beginPath();
    for(const p of points)g.lineTo(...p);
    g.strokeStyle=color;g.lineWidth=w;g.stroke();
  }
  function oval(g,x,y,w,h,color,edge=0){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fill();
    if(edge){g.strokeStyle=ink;g.lineWidth=edge;g.stroke()}
  }
  function limb(g,points,w,colors,far=false){
    line(g,points,ink,w+5);
    line(g,points,colors[0],w);
    g.save();g.translate(-1,-w*.08);
    line(g,points,colors[1],w*.78);
    if(!far){
      g.translate(0,-w*.13);
      line(g,points,colors[2],w*.32);
    }
    g.restore();
  }
  function shoe(g,x,y,angle,pal,size,sneaker=false){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
    const shape=new Path2D('M-12 -19 Q-9 -25 4 -21 L12 -16 Q33 -17 34 -4 Q33 0 24 0 L-10 0 Q-15 -2 -12 -19Z');
    g.fillStyle=pal[1];g.fill(shape);g.strokeStyle=ink;g.lineWidth=3;g.stroke(shape);
    line(g,[[-10,-16],[-9,-6],[7,-5],[28,-6]],pal[0],5);
    line(g,[[-10,-3],[20,-3],[31,-5]],sneaker?'#f7e4e5':'#311f21',4);
    line(g,[[17,-13],[23,-13],[28,-10]],pal[2],4);
    for(let i=0;i<3;i++)line(g,[[1+5*i,-17+i],[3+5*i,-13+i]],sneaker?'#fff1ee':pal[2],2);
    g.restore();
  }
  function fist(g,x,y,r,pal,far){
    oval(g,x,y,r,r*.97,pal[1],3);
    oval(g,x-2,y+4,r*.78,r*.54,pal[0]);
    if(!far)oval(g,x+1,y-3,r*.75,r*.59,pal[2]);
    for(let i=-1;i<=1;i++)line(g,[[x+4*i,y+1],[x+4*i-1,y+5]],pal[0],1.6);
  }
  function arm(g,kind,shoulder,phase,run,far){
    const small=kind==='child',hero=kind==='hero',mom=kind==='akane';
    const len=small?28:32;
    const a=(run?-.48:-.16)+phase*(run?1.03:.68);
    const fore=a+(run?1.34:.38)+phase*.13;
    const elbow=[shoulder[0]+len*Math.sin(a),shoulder[1]+len*Math.cos(a)];
    const hand=[elbow[0]+len*Math.sin(fore),elbow[1]+len*Math.cos(fore)];
    const cuff=shoulder.map((x,i)=>x+(elbow[i]-x)*.43);
    limb(g,[shoulder,elbow,hand],small?13:17,skin,far);
    if(hero){
      limb(g,[shoulder,elbow],26,tee,far);
      line(g,[[elbow[0]-10*Math.cos(a),elbow[1]+10*Math.sin(a)],
        [elbow[0]+10*Math.cos(a),elbow[1]-10*Math.sin(a)]],'#acaecb',6);
    }
    if(small)limb(g,[shoulder,cuff],20,rose,far);
    if(mom)limb(g,[hand.map((x,i)=>x*.55+elbow[i]*.45),hand],21,red,far);
    fist(g,...hand,small?9:12,mom?red:skin,far);
  }
  function leg(g,m,hip,side,scale){
    const {x,y,feet,rig,sign,running}=m,foot=feet[side],far=side===0;
    const small=rig==='child',mom=rig==='akane';
    const lift=foot.lift,early=Math.sin(2*pi*foot.phase);
    const ankleX=(foot.x-x)*sign*scale+(far?-5:5);
    const ankleY=(foot.y-y)*scale-(far?4:1)-lift*(running?34:13)-Math.max(0,early)*(running?13:4);
    const start=[far?-5:4,hip],ankle=[ankleX,ankleY-(small?14:17)];
    // Bend the knee forward. The heel recovers behind the hip while the
    // knee passes underneath and then ahead of the body.
    const mid=small?30:36;
    const d=Math.hypot(ankle[0]-start[0],ankle[1]-hip);
    const bend=Math.sqrt(Math.max(0,mid*mid-d*d/4));
    const knee=[(start[0]+ankleX)*.5+bend+lift*7,(hip+ankle[1])*.5-
      (ankleX-start[0])*bend/Math.max(10,d)-lift*4];
    const width=small?17:26;
    const palette=small?skin:mom?pants:denim;
    limb(g,[start,knee,ankle],width,palette,far);
    if(mom&&!far){
      line(g,[start,knee,ankle],'#e090a3',6);
      line(g,[start,knee,ankle],'#513044',2);
    }
    if(small)limb(g,[knee.map((v,i)=>v*.48+ankle[i]*.52),ankle],17,white,far);
    const angle=lift*(running?.33:.12)+early*(running?.48:.19);
    shoe(g,ankleX,ankleY,angle,small||mom?red:leather,small?.78:.94,small||mom);
  }
  function dress(g,phase){
    const skirt=new Path2D('M-20 -45 Q-19 -62 1 -63 Q22 -62 21 -38 L45 23 Q6 46 -49 23 Z');
    g.save();g.rotate(.042*phase);
    g.fillStyle=rose[1];g.fill(skirt);g.lineWidth=3;g.strokeStyle=ink;g.stroke(skirt);
    line(g,[[-22,-28],[-34,17]],rose[0],5);
    line(g,[[11,-26],[23,24]],rose[2],5);
    line(g,[[-6,-25],[-10,11]],'#b33f63',3);
    line(g,[[-41,17],[-20,23],[7,25],[29,21],[40,16]],'#fff1df',5);
    line(g,[[-19,-29],[7,-27],[21,-30]],rose[0],4);
    line(g,[[-13,-57],[6,-44],[17,-58]],'#fff8f4',6);
    oval(g,8,-37,2,2,'#ffdc8d');g.restore();
  }
  function cut(g,img,x,y,w,h,dx,dy,polygon){
    g.save();
    g.translate(dx,dy);
    if(polygon){
      g.beginPath();for(const v of polygon)g.lineTo(...v);g.closePath();g.clip();
    }
    g.drawImage(img,x,y,w,h,0,0,w,h);
    g.restore();
  }
  function sideView(g,img,m,scale){
    const {rig,cycle,running,strength}=m,small=rig==='child',mom=rig==='akane';
    const rise=(running?13:5)*cycle*cycle*strength;
    const hip=-(small?80:86)-rise;
    const swing=Math.cos(pi*m.n)*strength;
    const near=small?[-11,-51]:mom?[8,-48]:running?[0,-53]:[-11,-49];
    const far=small?[15,-48]:mom?[35,-42]:running?[42,-45]:[21,-47];
    g.save();g.translate(0,hip);
    arm(g,rig,far,-swing,running,true);g.restore();
    leg(g,m,hip,0,scale);
    leg(g,m,hip,1,scale);
    g.save();g.translate(0,hip);
    g.rotate((small&&running?.18:0)*strength+.028*swing);
    if(small){
      dress(g,swing);
      cut(g,img,1118,238,113,92,-59,-150);
    }else if(mom){
      // The source drawing faces left. Use just the hair, face and vest.
      g.save();g.scale(-1,1);
      cut(g,img,2,474,201,141,-101,-141,
        [[0,0],[201,0],[201,73],[119,80],[91,83],[97,110],[104,128],[73,141],[49,126],[55,106],[12,97],[0,90]]);
      g.restore();
    }else if(running){
      cut(g,img,2,238,189,151,-89,-145,
        [[0,0],[189,0],[189,101],[126,102],[117,137],[81,143],[71,128],[80,112],[75,83],[0,75]]);
    }else{
      cut(g,img,746,238,100,150,-48,-146,
        [[0,0],[100,0],[100,90],[72,96],[74,140],[28,144],[20,93],[0,81]]);
    }
    if(!small&&!mom){
      line(g,[[-15,-11],[7,-5],[22,-5]],'#34202a',9);
      oval(g,-13,-10,6,6,'#bfb7b4',2);
      g.fillStyle='#895027';g.fillRect(-8,-9,18,20);
      g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(-8,-9,18,20);
      line(g,[[-6,-4],[7,-4]],'#edac62',3);
    }
    arm(g,rig,near,swing,running,false);
    g.restore();
  }
  function family(g,img,m){
    // The clasped hands belong to a single upper drawing. The child takes
    // shorter steps, and the two adults start on opposite feet.
    const rise=4*m.cycle*m.cycle;
    for(const [x,hip,w,pal,boot,phase] of [[49,137,22,denim,leather,m.n],
      [214,136,23,pants,red,m.n+1],[136,173,14,skin,red,m.n*1.5]]){
      const small=x===136;
      for(const side of [-1,1]){
        const step=Math.sin(pi*phase)*side;
        const lift=Math.max(0,step)*(small?13:20);
        const X=x+side*(small?8:12),Y=222-lift+step*4;
        limb(g,[[X,hip-232-rise],[X+side*2,hip/2+Y/2-232-lift*.36],[X,Y-240]],w,pal);
        if(small)limb(g,[[X,Y-248],[X,Y-238]],w,white);
        oval(g,X,Y-234,w*.58,w*.72,boot[1],3);
        oval(g,X,Y-231,w*.52,w*(.22+lift/40),step>0?boot[0]:ink);
        line(g,[[X-w*.34,Y-239],[X+w*.34,Y-239]],boot===red?'#ffc2ca':'#daa466',2);
      }
    }
    cut(g,img,1118,2,277,192,0,-232-rise,[[0,0],[277,0],[277,155],[245,155],
      [239,141],[188,141],[176,163],[174,191],[100,191],[96,161],[80,141],[22,141],[20,160],[0,160]]);
  }
  function worker(g,img,m){
    const cycle=m.cycle,hip=-92-11*cycle*cycle;
    for(const side of [-1,1]){
      const step=side*cycle,x=side*17,y=-15-26*Math.max(0,step);
      limb(g,[[x,hip],[x-side*5,-53+Math.min(0,step)*21],[x-side*2,y]],32,cloth,step>0);
      oval(g,x,y,17-3*step,13,black[1],3);
      oval(g,x,y+5,15-3*step,6,black[0]);line(g,[[x-8,y-5],[x+8,y-5]],black[2],3);
    }
    g.save();g.translate(0,hip);
    cut(g,img,100,363,139,144,-67,-139,[[0,0],[139,0],[139,65],[100,83],[98,144],[40,144],[38,64],[0,65]]);
    for(const side of [-1,1]){
      const swing=-cycle*side;
      const elbow=[side*(47+8*swing),-19+8*swing],hand=[side*(39+17*swing),-26+24*swing];
      limb(g,[[side*31,-58],elbow,hand],22,cloth,swing>0);
      fist(g,...hand,12-3*swing,skin,swing>0);
    }
    g.restore();
  }
  // Slots 0..30 of the game's walkCast sheet share the same row layout.
  function cast(g,sheet,slot,x,y,h,{dir='right',n=0,running=false}={}){
    const row=ScenarioMotion.directions.indexOf(dir),frame=Math.floor(n*2+.5)%4;
    const w=h*66/84,lift=running?h*.045*Math.sin(n*pi)**2:0;
    g.save();
    oval(g,x,y-2,w*.31,Math.max(4,h*.046),'#1711266b');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(sheet,frame*66,(slot*4+row)*84,66,84,Math.round(x-w/2),Math.round(y-h-lift),Math.round(w),Math.round(h));
    g.restore();
  }
  function attack(g,sheet,m){
    const {x,y,pose,frame,sign,scale}=m;
    g.save();
    g.translate(x,y);g.scale(sign*scale,scale);
    oval(g,0,0,25,5,'#1711266b');
    g.imageSmoothingEnabled=true;
    g.drawImage(sheet,pose%5*640+frame%5*128,Math.floor(pose/5)*560+Math.floor(frame/5)*112,128,112,-61,-104,128,112);
    g.restore();
  }
  // Draw in screen space so a camera zoom cannot enlarge a reaction or
  // bury it under a dialogue box. Only the actor's head is in map space.
  function emotion(g,unit,kind,p,reduced){
    if(!unit||!reduced&&(p<=0||p>=1))return;
    const matrix=g.getTransform();
    const head=matrix.transformPoint({x:unit.x,y:unit.y-Math.abs(unit.h)});
    if(head.x<0||head.x>960||head.y>456)return;
    const t=reduced?.5:p;
    const x=head.x+(head.x>904?-1:1)*Math.min(39,Math.abs(unit.h)*.24*matrix.a);
    const y=Math.max(68,head.y-16);
    g.save();g.resetTransform();
    g.translate(Math.round(x),Math.round(y-6*Math.sin(pi*Math.min(1,3*t))));
    g.globalAlpha*=Math.min(1,t*10,(1-t)*6);
    g.lineCap=g.lineJoin='round';
    const color={surprise:'#ffcc49',question:'#fef7d3',sweat:'#59d9ff'}[kind];
    if(kind==='sweat'){
      const drop=new Path2D('M0 -16 C-1 -8 -11 0 -10 6 C-9 19 10 18 10 5 Q10 -2 0 -16Z');
      g.strokeStyle=ink;g.lineWidth=4;g.stroke(drop);g.fillStyle=color;g.fill(drop);
      line(g,[[-5,4],[-4,8]],'#e8fdff',3);
    }else{
      g.rotate(.12);
      const stroke=new Path2D(kind==='surprise'?'M0 -15 L0 1':'M-9 -8 C-9 -19 10 -19 9 -9 Q9 -5 4 -3 Q0 -1 0 2');
      for(const [width,c] of [[13,ink],[6,color]]){
        g.strokeStyle=c;g.lineWidth=width;g.stroke(stroke);
        oval(g,0,14,width*.6,width*.6,c);
      }
    }
    g.restore();
  }
  function draw(g,assets,m){
    if(m.rig.startsWith('w')&&m.rig!=='worker'){
      const dir=m.axis==='side'?m.sign>0?'right':'left':m.axis;
      const retreat={up:'down',down:'up',left:'right',right:'left'};
      return cast(g,assets.people,ScenarioMotion.castIndex(m.rig),m.x,m.y,m.h,
        {dir:m.op==='stepBack'?retreat[dir]:dir,n:m.n,running:m.running});
    }
    const {rig,x,y,h,sign,axis,n,cycle,op}=m;
    g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';
    const scale=232/h;
    g.scale(1/scale,1/scale);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    const shadow=m.air?'#17112649':'#17112669';
    if(rig==='family'){
      g.translate(-138,0);
      for(const at of [49,136,214])oval(g,at,-3,37,9,shadow);
      family(g,assets.intro,m);
    }else{
      oval(g,0,-3,rig==='child'?48:55,10,shadow);
      if(rig==='worker')worker(g,assets.exit,m);
      else if(rig==='grunt'){
        g.scale(sign,1);
        g.drawImage(assets.intro,(Math.floor(n*2+.5)%4)*66,946,66,84,-91,-217-7*cycle*cycle,182,232);
      }else if(axis==='side'&&op!=='stepBack'){
        g.scale(sign,1);sideView(g,assets.intro,m,scale);
      }else{
        // Backpedal toward the camera-facing row. A normal ascent uses the
        // rear view. The planted and passing poses come from the 4-way sheet.
        const up=axis==='up',back=op==='stepBack';
        const row=axis==='side'?(sign<0?1:3):(up!==back)?2:0;
        const sheet=rig==='hero'?assets.P:assets.F;
        const frame=Math.floor(n*2+.5)%4;
        g.drawImage(sheet,frame*66,row*84,66,84,-95,-238-(m.running?10:4)*cycle*cycle,190,248);
      }
    }
    g.restore();
  }
  return {draw,cast,attack,emotion};
})();

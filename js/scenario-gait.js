'use strict';
// Coordinates are at the feet. Walking uses complete, registered drawings.
// A sprint has separate drawings for contact, compression, drive and flight.
const ScenarioGait=(()=>{
  const ink='#201322';
  const pi=Math.PI;
  function oval(g,x,y,w,h,color,edge=0){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fill();
    if(edge){g.strokeStyle=ink;g.lineWidth=edge;g.stroke()}
  }
  // storyWalk.webp: 160 x 208 cells, planted sole on line 204.
  // Rows 0..2 are contact, loading, passing, reach, then the other leg.
  // Column 8 is the matching rest drawing. Row 3 contains front and rear
  // views. Row 4 uses double-width cells so the hands stay joined.
  // Horizontal distances from the body axis to the supporting boot in
  // each source cel. Heel contact rolls onto the flat sole, then the toe.
  const soleX=[
    [31,17,3,-10,30,13,-2,-19],
    [34,14,5,-12,31,12,-6,-23],
    [29,13,4,-17,26,12,-7,-20]
  ];
  function walkCel(rig,dir,drawing,back=false){
    const row={hero:0,w0:0,akane:1,w2:1,child:2,family:4}[rig];
    if(row===undefined)return null;
    const {tick=0,rest=true}=drawing||{};
    const phase=(back?8-tick%8:tick)%8;
    if(row===4)return {row,col:rest?8:2*Math.floor(phase/2),width:320};
    if(dir==='up'||dir==='down'){
      if(row!==0)return null;
      const col=(dir==='up'?4:0)+(rest?0:[0,2,3,3,0,1,1,2][phase]);
      return {row:3,col,width:160};
    }
    return {row,col:rest?8:(phase+6)%8,width:160};
  }
  // In joined cels the hands must never separate. Assemble the upper
  // regions at sheet resolution, keeping one continuous lower drawing
  // from the contact line down. All seams stay on integer source pixels.
  const joinedSurfaces=new Map();
  function joined(g,sheet,[sx,sy,w,h],[dx,dy,dw,dh],joint,parts){
    const key=w+'x'+h,pad=3;
    if(!joinedSurfaces.has(key)){
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h+pad;
      joinedSurfaces.set(key,canvas.getContext('2d'));
    }
    const pen=joinedSurfaces.get(key);
    pen.clearRect(0,0,w,h+pad);
    let left=0;
    for(const [right,actor] of parts){
      const width=right-left,lift=actor.breath*1.65;
      pen.drawImage(sheet,sx+left,sy,width,joint,left,pad-lift,width,joint+lift);
      left=right;
    }
    pen.drawImage(sheet,sx,sy+joint,w,h-joint,0,pad+joint,w,h-joint);
    const extra=pad*dh/h;
    g.drawImage(pen.canvas,dx,dy-extra,dw,dh+extra);
  }
  function paintWalk(g,sheet,rig,dir,position,drawing,back,idle,group){
    const cel=walkCel(rig,dir,drawing,back);
    if(!cel)return false;
    const {x,y,h}=drawing||position,{row,col,width}=cel;
    const size=h*(row===2||row===4?1:.93)/200;
    const flip=dir==='left'&&row!==4?-1:1;
    let origin=x;
    if(row<3&&col<8&&!back){
      // Gate the correction on short and diagonal approaches. A contact
      // correction must never pull the actor back across the preceding cel.
      const correction=drawing.plant-flip*soleX[row][col]*size-x;
      origin+=Math.max(-drawing.maxShift,Math.min(drawing.maxShift,correction));
    }
    g.save();
    g.translate(origin,y);
    g.scale(flip*size,size);
    if(row===4){
      for(const at of [-73,0,64])oval(g,at,-2,30,7,'#17112669');
    }else oval(g,0,-2,43,8,'#17112669');
    g.imageSmoothingEnabled=true;
    g.imageSmoothingQuality='high';
    if(row===4&&group){
      joined(g,sheet,[col*160,row*208,width,208],[-width/2,-204,width,208],108,
        [[128,group.hero],[185,group.mugi],[320,group.akane]]);
    }else{
      ScenarioMotion.breathe(g,idle);
      g.drawImage(sheet,col*160,row*208,width,208,-width/2,-204,width,208);
    }
    g.restore();
    return true;
  }
  function paintPose(g,sheet,unit,slot,cel,idle){
    const size=Math.abs(unit.h)*(slot===2?1:.93)/200;
    g.save();
    g.translate(unit.x,unit.y);
    g.scale(ScenarioMotion.facing(unit)==='left'?-size:size,size);
    oval(g,0,-2,43,8,'#17112669');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    ScenarioMotion.breathe(g,idle);
    g.drawImage(sheet,(slot*4+cel%4)*200,Math.floor(cel/4)*208,200,208,-100,-204,200,208);
    g.restore();
  }
  // hero / akane / Mugi have the original four-column rows. Other leads
  // share the same logical timeline. Their sheet stores the neutral cel
  // and the bottom of the squat only once, plus dedicated in-betweens.
  const leadCels=[
    0,10,1,2, 2,11,11,3, 0,4,12,5, 0,13,14,6,
    0,15,16,7, 0,17,18,8, 0,19,0,9
  ];
  function lead(g,assets,unit,slot,cel,idle){
    if(slot<3)return paintPose(g,assets.storyPoses,unit,slot,cel,idle);
    const row=slot-3;
    const sheet=assets['storyLead'+Math.floor(row/5)];
    const scale=Math.abs(unit.h)*.93/132;
    const sign=ScenarioMotion.facing(unit)==='left'?-1:1;
    g.save();g.translate(unit.x,unit.y);g.scale(scale*sign,scale);
    oval(g,0,-1,29,5,'#17112669');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    ScenarioMotion.breathe(g,idle);
    g.drawImage(sheet,leadCels[cel]*144,row%5*144,144,144,-72,-141,144,144);
    g.restore();
  }
  function sprint(g,sheet,slot,{x,y,h,n,sign}){
    const tick=Math.round(n*4)%8;
    const scale=Math.abs(h)*.93/178;
    g.save();g.translate(x,y);g.scale(scale*(slot===4?1:sign),scale);
    const airborne=tick%4===3;
    oval(g,0,-1,airborne?32:43,7,airborne?'#17112649':'#17112669');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(sheet,tick*196,slot*184,196,184,-98,-181-(airborne?14:0),196,184);
    g.restore();
  }
  // A costume owns one four-cel cycle and a pair of resting drawings.
  // The art faces left. During transit the travel direction wins over
  // the authored facing, which is restored on the last planted foot.
  function support(g,assets,slot,{x,y,h,left,idle,transit,running=false}){
    if(transit){
      ({x,y,h}=transit);
      if(transit.dir)left=transit.dir==='left';
    }
    const sheet=assets['storyCast'+Math.floor(slot/24)];
    const masked=[16,18,19,22,23,24,26,27,28,29,30,31,35,38,39,45,47,48,56,57,58,59,60,61,63,66,67,68,69,70].includes(slot);
    const wait=idle?.index||0;
    const col=transit?Math.round(transit.n*2)%4:wait===(masked?1:2)?5:4;
    const scale=Math.abs(h)*.96/138;
    g.save();g.translate(x,y);g.scale(left?scale:-scale,scale);
    const fly=[19,29,30,31,47,60].includes(slot);
    const lift=fly?(transit?[2,6,9,5][col]:2+2*(idle?.breath||0)):running&&col%2?5:0;
    oval(g,0,-1,fly?26:34,6,fly?'#15152938':'#15152968');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    ScenarioMotion.breathe(g,idle);
    g.drawImage(sheet,col*152,slot%24*144,152,144,-76,-141-lift,152,144);
    g.restore();
  }
  function meeting(g,sheet,row,col,x,y,h,idle,child){
    const scale=h/194;
    g.save();g.translate(x,y);g.scale(scale,scale);
    for(const at of row<2?[-58,50]:[0])oval(g,at,-2,34,7,'#17112669');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    if(row<2&&idle&&child){
      joined(g,sheet,[col*288,row*200,288,200],[-144,-197,288,200],116,[[127,child],[288,idle]]);
    }else{
      ScenarioMotion.breathe(g,idle);
      g.drawImage(sheet,col*288,row*200,288,200,-144,-197,288,200);
    }
    g.restore();
  }
  // Slots 0..30 of the game's walkCast sheet share the same row layout.
  function cast(g,sheet,slot,x,y,h,{dir='right',n=0,running=false,transit,idle}={}){
    if(transit)({x,y,h,n}=transit);
    const row=ScenarioMotion.directions.indexOf(dir),frame=Math.floor(n*2+.5)%4;
    const w=h*66/84,lift=running?h*.045*Math.sin(n*pi)**2:0;
    g.save();
    oval(g,x,y-2,w*.31,Math.max(4,h*.046),'#1711266b');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    ScenarioMotion.breathe(g,idle,y);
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
  function emotion(g,unit,kind,p,reduced,cast){
    return ScenarioBubbles.draw(g,unit,kind,p,reduced,cast);
  }
  const opposite={up:'down',down:'up',left:'right',right:'left'};
  function walkDirection(m){
    const back=m.op==='stepBack';
    const side=m.axis==='side'||back&&Math.abs(m.dx)>.7*Math.abs(m.dy);
    const direction=side?(m.sign<0?'left':'right'):m.axis;
    return back?opposite[direction]:direction;
  }
  function exposure(m){
    return !m?.running&&m?.drawing&&walkCel(m.rig,walkDirection(m),m.drawing,m.op==='stepBack');
  }
  function draw(g,assets,m){
    if(!m.running&&paintWalk(g,assets.storyWalk,m.rig,walkDirection(m),m,m.drawing,m.op==='stepBack'))return;
    const {rig,axis,sign,n,drawing}=m;
    const fast=axis==='side'?{hero:0,akane:1,child:2,grunt:3}[rig]:
      axis==='down'&&rig==='worker'?4:undefined;
    if(m.running&&Number.isInteger(fast)){
      return sprint(g,assets.storyRun,fast,{...drawing,n,sign});
    }
    const extra=ScenarioMotion.supportingSlot(rig,true);
    if(extra!==undefined){
      const contact=Math.round(n*2)/2;
      return support(g,assets,extra,{...drawing,left:sign<0,running:m.running,
        transit:{...drawing,n:contact}});
    }
    const index=ScenarioMotion.castIndex(rig);
    if(index!==null){
      return cast(g,assets.people,index,drawing.x,drawing.y,drawing.h,
        {dir:walkDirection(m),n:drawing.tick/4,running:m.running});
    }
    throw Error('Missing gait for '+rig+' '+axis);
  }
  return {draw,cast,attack,emotion,paintWalk,paintPose,exposure,lead,support,sprint,meeting,joined};
})();

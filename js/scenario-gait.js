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
  // views. Multi-actor scenes always use separate tracks and cells.
  // Horizontal distances from the body axis to the supporting boot in
  // each source cel. Heel contact rolls onto the flat sole, then the toe.
  const soleX=[
    [31,17,3,-10,30,13,-2,-19],
    [34,14,5,-12,31,12,-6,-23],
    [29,13,4,-17,26,12,-7,-20]
  ];
  function walkCel(rig,dir,drawing,back=false){
    const row={hero:0,w0:0,akane:1,w2:1,child:2}[rig];
    if(row===undefined)return null;
    const {tick=0,rest=true}=drawing||{};
    const phase=(back?8-tick%8:tick)%8;
    if(dir==='up'||dir==='down'){
      if(row!==0)return null;
      const col=(dir==='up'?4:0)+(rest?0:[0,2,3,3,0,1,1,2][phase]);
      return {row:3,col,width:160};
    }
    return {row,col:rest?8:(phase+6)%8,width:160};
  }
  function paintWalk(g,sheet,rig,dir,position,drawing,back){
    const cel=walkCel(rig,dir,drawing,back);
    if(!cel)return false;
    const {x,y,h}=drawing||position,{row,col,width}=cel;
    const size=h/200;
    const flip=dir==='left'?-1:1;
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
    oval(g,0,-2,43,8,'#17112669');
    g.imageSmoothingEnabled=true;
    g.imageSmoothingQuality='high';
    g.drawImage(sheet,col*160,row*208,width,208,-width/2,-204,width,208);
    g.restore();
    return true;
  }
  function lead(g,assets,unit,slot,cel,idle,battle=false){
    const left=ScenarioMotion.facing(unit)==='left',row=IdleSprites.leadRow(slot);
    const {x,y}=unit,h=Math.abs(unit.h);
    if(idle&&slot===0&&unit.stance==='takeOut'&&IdleSprites.draw(g,assets,IdleSprites.held.phone,
      idle,x,y,h,left))return;
    if(cel<24)return SpriteCycles.draw(g,assets,SpriteCycles.cell(row,SpriteCycles.keys[14+(cel>>2)],cel%4),x,y,h,left);
    return IdleSprites.draw(g,assets,row,idle||{phase:(cel-24)/4,fightPhase:0},x,y,h,left,battle,unit.dir==='up');
  }
  // Keep the old sheet for static boards and incomplete asset bundles.
  // The art faces left. During transit the travel direction wins over
  // the authored facing, which is restored on the last planted foot.
  function support(g,assets,slot,{x,y,h,left,idle,transit,running=false,battle=false,back=false}){
    if(!transit&&IdleSprites.draw(g,assets,32+slot,idle,x,y,Math.abs(h),left,battle,back))return;
    if(transit){
      ({x,y,h}=transit);
      if(transit.dir)left=transit.dir==='left';
      if(GaitSprites.draw(g,assets,32+slot,transit.tick,x,y,h,left,running,transit.dir==='up'))return;
    }
    const sheet=assets['storyCast'+Math.floor(slot/24)];
    const masked=[16,18,19,22,23,24,26,27,28,29,30,31,35,38,39,45,47,48,56,57,58,59,60,61,63,66,67,68,69,70].includes(slot);
    const wait=idle?.index||0;
    const col=transit?Math.round(transit.n*2)%4:wait===(masked?1:2)?5:4;
    const scale=Math.abs(h)/138;
    g.save();g.translate(x,y);g.scale(left?scale:-scale,scale);
    const fly=[19,29,30,31,47,60].includes(slot);
    const lift=fly?(transit?[2,6,9,5][col]:2+2*(idle?.breath||0)):running&&col%2?5:0;
    oval(g,0,-1,fly?26:34,6,fly?'#15152938':'#15152968');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(sheet,col*152,slot%24*144,152,144,-76,-141-lift,152,144);
    g.restore();
  }
  function meeting(g,sheet,row,col,x,y,h){
    if(row<2)throw Error('Expected a single actor');
    const scale=h/194;
    g.save();g.translate(x,y);g.scale(scale,scale);
    oval(g,0,-2,34,7,'#17112669');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(sheet,col*288,row*200,288,200,-144,-197,288,200);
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
    g.drawImage(sheet,frame*66,(slot*4+row)*84,66,84,Math.round(x-w/2),Math.round(y-h-lift),Math.round(w),Math.round(h));
    g.restore();
  }
  function attack(g,sheet,m,weapon,assets){
    if(assets&&m.slot===0&&!weapon)
      return SpriteCycles.draw(g,assets,SpriteCycles.cell(0,'strike',m.col),m.x,m.y,96*m.scale,m.sign<0);
    if(assets&&!weapon&&m.col!=null)m={...m,frame:[2,6,14,21][m.col]};
    const {x,y,pose,frame,sign,scale}=m;
    g.save();
    g.translate(x,y);g.scale(sign*scale,scale);
    oval(g,0,0,25,5,'#1711266b');
    g.imageSmoothingEnabled=true;
    if(weapon)AttackArt.cell(g,pose,frame,-61,-104,128,112,weapon);
    else g.drawImage(sheet,pose%5*640+frame%5*128,Math.floor(pose/5)*560+Math.floor(frame/5)*112,128,112,-61,-104,128,112);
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
    if(!m?.drawing)return null;
    const {tick,rest}=m.drawing;
    const row=IdleSprites.resolve(m.rig,true);
    if(!rest&&m.op==='stepBack'&&row===0&&m.axis==='side')
      return SpriteCycles.cell(0,'stepBack',SpriteCycles.drawing(tick/4,false));
    const index=m.op==='stepBack'?4-tick:tick;
    return rest?{row,col:8}:GaitSprites.source(row,index,m.running,walkDirection(m)==='up');
  }
  function transit(g,assets,row,stride){
    const t=stride?.transit;
    if(!t)return false;
    return GaitSprites.draw(g,assets,row,t.tick,t.x,t.y,t.h,
      stride.dir==='left',stride.running,stride.dir==='up');
  }
  function draw(g,assets,m,idle,battle=false){
    const dir=walkDirection(m);
    const c=exposure(m),{row}=c,{x,y,h,rest}=m.drawing;
    const left=dir==='left',back=dir==='up';
    if(rest&&IdleSprites.draw(g,assets,row,idle||{phase:0,fightPhase:0},x,y,h,left,battle,back))return;
    if(c.kind==='stepBack')return SpriteCycles.draw(g,assets,c,x,y,h,left);
    const t=m.op==='stepBack'?4-m.drawing.tick:m.drawing.tick;
    if(!GaitSprites.draw(g,assets,row,t,x,y,h,left,m.running,back))throw Error('Missing gait for '+m.rig);
  }
  return {draw,transit,cast,attack,emotion,paintWalk,exposure,lead,support,meeting};
})();

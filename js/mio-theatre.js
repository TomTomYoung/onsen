'use strict';
// Reuse the story's dialogue and renderers without running any game transitions.
// Only the theatre cursor, choices and local scene clock advance here.
const MioTheatre = (() => {
  const resident = residents[0];
  function prepare(playable=false) {
    const chapters=GameStory.scenes(resident.id+1);
    if(!playable)return chapters;
    return chapters.map(scene=>{
      const [from,to]=scene.playSkip||[];
      const steps=scene.steps.filter((s,i)=>!(i>=from&&i<to))
        .map(s=>s.duelKey?{duel:s.duelKey}:s);
      return {...scene,steps};
    });
  }

  // Background canvases can be large. Retain only the shot currently on screen.
  let current,scenery,arrivalAge=0,arrivalOffset=0;
  const release=()=>{current=scenery=null;};
  function frame(prev,step) {
    let scene=step.q||step.view ? step : prev.scene;
    if(step.q?.step==='dry'&&prev?.scene?.q?.step==='rush'){
      scene={...step,q:{...step.q,route:prev.scene.q.route}};
    }
    return {scene,place:scene.place,music:step.music||scene.music};
  }
  function camera(q,focus,bg,time) {
    let x=q.x,y=q.y-49,zoom=1.32;
    if(q.map==='town') y-=40;
    if(MioScenes.scene(q))return MioScenes.camera(q);
    if(q.map==='spring'){
      if(SpringStage.active(q))return SpringStage.camera(q,time);
      zoom=1;
      if(focus && MioField.poolShots[focus]) ({x,y,zoom}=MioField.poolShots[focus]);
      else if(q.step==='lure'){x=669;y=431;zoom=.79;}
      else if(q.step==='rush'){x=669;y=431;zoom=.79;}
      else if(q.step==='dry'){x=669;y=431;zoom=.79;}
      else if(RpgPaint.braced(q)){x=815;y=450;zoom=.91;}
      else {x=855;y=470;zoom=.89;}
    }
    return {x:clamp(x-480/zoom,0,bg.width-960/zoom),y:clamp(y-246/zoom,0,bg.height-456/zoom),zoom};
  }
  function draw(ctx,scene,step,time,transitionPose,idleMs=time) {
    return MioArt.withIdle(idleMs,()=>render(ctx,scene,step,time,transitionPose,idleMs));
  }
  function render(ctx,scene,step,time,transitionPose,idleMs) {
    if(scene!==current){
      arrivalOffset=scene.focus==='watch' ?
        (current?.focus==='arrival'?Math.max(SpringStage.hiddenMs,arrivalAge):RpgPaint.arrivalMs) : 0;
      current=scene;
      scenery=scene.q?MioField.scenery(scene.q):null;
    }
    if(scene.view){
      ctx.resetTransform();
      ctx.fillStyle='#101426';
      ctx.fillRect(0,0,960,40);
      MioArt.draw(ctx.canvas,scene.view,step.view?time:6000,scene.id);
      return;
    }
    if(scene.focus==='arrival')arrivalAge=time;
    const {bg,objects}=scenery,q=transitionPose||scene.q,cam=camera(q,scene.focus,bg,time);
    // Choices and battle captions hold the finished pose of the preceding
    // line. In particular, do not send Mio up to the post a second time.
    const age=step.q?time:6000;
    if(q.step==='rush' && q.map==='spring'){
      if(!scenery.wet)scenery.wet=MioField.scenery({...q,step:'lure'}).bg;
      const west=q.route==='call', move=(a,d)=>MioScenes.beat(age,a,d);
      const cross=move(20,870), face=move(970,330), tug=move(1430,480), drain=move(1900,520);
      const dodge=move(2480,465), walk=u=>u===0||u===1?0:(9+Math.floor(age/53)%8);
      const {x,y,zoom}=cam;
      ctx.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(scenery.wet,0,0);
      if(drain>0){
        ctx.globalAlpha=drain;ctx.drawImage(bg,0,0);ctx.globalAlpha=1;
      }
      ctx.scale(2,2);
      MioArt.paint(ctx,({person,giant,disk,local,rect,oval})=>{
        const dest=west?106:490;
        const hx=268+(dest-268)*cross+(west?-22:-47)*dodge;
        const hy=330-(west?93:12)*cross+(west?60:24)*dodge+24*Math.sin(cross*Math.PI);
        const gx=285+(west?-66:76)*face,gy=230+38*drain;
        const bend=Math.sin(tug*Math.PI);
        disk(SpringStage.wreck.x,SpringStage.wreck.y);
        rect(96,176,3,34,'#dba55d');rect(99,177,20,12,'#e43959');
        person(-1,hx,hy,cross<1?(west?3:1):dodge>0?0:west?1:2,1.56,walk(cross)||walk(dodge));
        person(0,452-17*bend,151+3*bend,3,1.6);
        local(gx,gy,1,()=>{
          if(west&&face>.45)ctx.scale(-1,1);
          ctx.beginPath();ctx.rect(-77,-140,154,140);ctx.clip();
          giant(0,17*(1-drain),1.32,'control',idleMs,false,walk(face));
        });
        if(drain===0)RpgPaint.ripples(ctx,gx,gy,age);
        if(drain===1&&dodge<1)oval(dest,west?237:318,41,23,'#ed344672');
      });
      ctx.resetTransform();
      return;
    }
    let pose=q;
    if(q.map==='spring'&&q.step==='dry'){
      const west=q.route==='call', u=MioScenes.beat(age,90,1100);
      const x=west?168:886,y=west?594:684;
      pose={...q,x:x+(q.x-x)*u,y:y+(q.y-y)*u+45*Math.sin(Math.PI*u),dir:u===1?2:west?1:3};
      const giant=objects.find(o=>o.kind==='giant');
      giant.x=2*(west?219:361)+(SpringStage.dryGiant.x-2*(west?219:361))*MioScenes.beat(age,1220,520);
    }
    RpgPaint.draw(ctx,bg,pose,cam,idleMs,pose!==q&&age>90&&age<1190?(1+Math.floor(age/84)%8):0,objects,[],null,age,!!q.joined,age+arrivalOffset);
    if(pose!==q)MioArt.paint(ctx,({person})=>{
      person(0,(904-cam.x)*cam.zoom,(302-cam.y)*cam.zoom,3,3.2*cam.zoom);
    });
    if(step.hit && time<420) {
      const [x,y]=step.hit==='giant'?[SpringStage.dryGiant.x,SpringStage.dryGiant.y-91]:step.hit;
      BattleArt.impact(ctx,(x-cam.x)*cam.zoom,(y-cam.y)*cam.zoom,time/420,true,false);
    }
  }
  // Preview canvases must not replace a suspended theatre's scenery.
  const previews=new WeakMap();
  function preview(ctx,scene,step,time,idle){
    const saved=[current,scenery,arrivalAge,arrivalOffset];
    [current,scenery,arrivalAge,arrivalOffset]=previews.get(ctx)||[null,null,0,0];
    try{
      draw(ctx,scene,step,time,null,idle);
      previews.set(ctx,[current,scenery,arrivalAge,arrivalOffset]);
    }finally{[current,scenery,arrivalAge,arrivalOffset]=saved}
  }
  function inspect(ctx,step,times,background){
    const saved=[current,scenery,arrivalAge,arrivalOffset];
    current=step;
    scenery=step.q?MioField.proofLayout(step.q,background):null;
    arrivalAge=arrivalOffset=0;
    try {
      return times.map(ms=>{
        const cast={};
        MioArt.observe(()=>draw(ctx,step,step,ms),(id,x,y)=>{
          const key=id==='-1'?'悠介':id==='0'?'澪':id;
          let name=key,n=1;
          while(cast[name])name=key+'_'+(++n);
          cast[name]={x,y};
        });
        const cam=step.q?camera(step.q,step.focus,scenery.bg,ms):{view:step.view};
        return {ms,cast,cam};
      });
    } finally {
      [current,scenery,arrivalAge,arrivalOffset]=saved;
    }
  }
  // Autoplay must let silent actions finish even on very short lines.
  const holds=GameStory.settings.holds;
  const hold=step=>holds[step.q?.step]||holds[step.focus]||holds.default;
  const portrait=who=>/^(三浦 )?澪($|[（の])/.test(who);
  return {portrait,k:1,name:resident.first,full:resident.name,title:GameStory.book(resident.id+1).title,prepare,frame,draw,hold,release,inspect,preview};
})();

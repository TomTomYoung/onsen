'use strict';
// Reuse the story's dialogue and renderers without running any game transitions.
// Only the theatre cursor, choices and local scene clock advance here.
const MioTheatre = (() => {
  const resident = residents[0];
  function prepare(playable=false) {
    const chapters=[];
    function chapter(title,write,route) {
      const chapter=chapters.length+1;
      chapters.push(Scenario.define({person:1,chapter,title,stage:'1.'+chapter,...(route?{route}:{})},write));
    }
    const ask=(s,body,options,solution=0)=>s.choice(body,options,{solution});
    const choices = id => Mio.dialogue(id).choices;
    const scenes = (s,...ids) => {
      for(const id of ids) {
        const {view,place,who,line}=Mio.dialogue(id);
        s.say(who,line,{id,view,place,music:['night','shift','visit','tea'].includes(view)?'quiet':'town'});
      }
    };
    // Keep the remaining lines in each shot. The field uses them to time the
    // saucer, the rescue, and the change in the audience.
    function field(s,place,map,step,x,y,dir,lines,after='',extra={}) {
      lines.forEach(([who,body,focus],i)=>{
        const q={kind:'main',map,step,x,y,dir,after,hp:1,taken:[],remaining:lines.length-i,...extra};
        s.field(who,body,q,{place,focus,music:extra.music||'town'});
      });
    }
    const l=MioLines;
    const town=(s,step,x,y,dir,lines,after,extra)=>field(s,'ひなた湯の前','town',step,x,y,dir,lines,after,extra);
    const spring=(s,step,x,y,dir,lines,after,extra)=>field(s,'裏山の源泉','spring',step,x,y,dir,lines,after,
      {sawSpring:true,...extra});
    const hall=(s,step,x,y,dir,lines,after)=>field(s,'集会室の廊下','hall',step,x,y,dir,lines,after,{kind:'show',held:step==='talk'&&x>882});
    const cut = (s,duel,caption,hit) => playable?s.screen({duel}):s.move(920,{caption,hit,sound:'metal',music:'battle'});
    chapter('勤務初日・澪からの電話',s=>{
      field(s,'管理室','office','ring',Office.start.x,Office.start.y,0,l.intro(),'ring');
      field(s,'管理室・電話','office','ring',Office.start.x,Office.start.y,2,l.phone(),'meet');
    });
    chapter('ひなた湯の前',s=>{
      town(s,'meet',758,958,1,l.meet(),'walkIn');
    });
    chapter('男湯の湯口',s=>{
      field(s,'ひなた湯・男湯','bath','tap',520,235,1,l.tap(),'scream');
    });
    chapter('女湯のスライム',s=>{
      field(s,'ひなた湯・女湯','women','slime',871,316,1,l.slime(),'slimeFight');
      cut(s,'slime','澪に絡みついたスライムを倒す',[959,296]);
      field(s,'ひなた湯・女湯','women','rescued',896,316,1,l.rescued(),'outside');
    });
    chapter('澪と裏山へ',s=>{
      town(s,'report',764,965,1,l.report(),'climb');
    });
    chapter('源泉の露天風呂',s=>{
      spring(s,'pool',536,660,2,l.spring(),'springIntro');
    });
    chapter('黒い警備機の飛来',s=>{
      spring(s,'lure',536,660,2,l.giant(),'fight');
    });
    chapter('巨人の気を引いて栓を抜く',s=>{
      spring(s,'lure',536,660,2,l.plug());
      // In play mode the player must actually reach the flag or the saucer.
      if(!playable){
        ask(s,'澪が杭の鎖を引けるように、巨人の気を引く。',[['対岸から呼ぶ','west'],['輸送船を押す','east']]);
        s.label('west');
        spring(s,'rush',169,572,1,[['対岸の旗','巨人がこちらを向いた。澪が鎖を引いて栓を抜く。']],'',{route:'call',rush:94,aim:{x:205,y:423},music:'battle'});
        s.jump('dry');
        s.label('east');
        spring(s,'rush',1032,655,2,[['輸送船','巨人が輸送船の方へ踏み出した。澪が鎖を引いて栓を抜く。']],'',{route:'push',rush:94,aim:{x:995,y:403},music:'battle'});
        s.label('dry');
        spring(s,'dry',514,665,1,l.dried(),'',{dry:true,music:'battle'});
      }
      cut(s,'giant','湯の引いた露天風呂で巨人を止める','giant');
    });
    chapter('ひなた湯にお湯が戻る',s=>{
      spring(s,'cover',635,665,1,l.fall(),'',{dry:true,music:'battle'});
    });
    chapter('澪をかばう',s=>{
      spring(s,'cover',869,659,1,l.wound(),'saveLife',{dry:true,music:'quiet'});
      spring(s,'cabin',869,659,1,l.pulse(),'cabin',{dry:true,music:'quiet'});
    });
    chapter('源泉小屋での手当て',s=>{
      field(s,'源泉小屋','hut','soak',610,510,2,l.soak(),'give',{exitPool:{x:411,y:184}});
      field(s,'源泉小屋','hut','give',849,347,1,l.heal(),'join');
    });
    chapter('ひなた湯に戻る',s=>{
      town(s,'downhill',760,961,2,l.returnHome(),'plaza',{joined:true});
      field(s,'噴水広場','town','plaza',710,585,1,l.plaza(),'finish',{joined:true});
    });
    chapter(resident.quest,s=>{
      field(s,'噴水広場','town','plaza',710,585,1,[['澪',resident.ask]],'',{joined:true,scarf:'ask'});
      if(playable)s.screen({duel:'tanuki'});
      else s.move(1600,{caption:'遊び場でタヌキから手ぬぐいを取り返した。'});
      field(s,'噴水広場','town','plaza',710,585,1,[['澪',resident.thanks]],'',{joined:true,scarf:'return'});
    });
    chapter('翌朝の用務員室',s=>{
      scenes(s,'big','knock','grown');
    });
    chapter('史郎の外出',s=>{
      scenes(s,'night','track','dust','next','chalk');
    });
    chapter('行方不明の男の子',s=>{
      scenes(s,'news','shoes');
    });
    chapter('運動会と授業参観',s=>{
      scenes(s,'prints');
      const [race,lesson]=choices('prints');
      ask(s,'澪の写真を史郎の外出記録と照らし合わせる。',[[race,'race'],[lesson,'class']]);
      for(const [id,matched,other,correct,wrong] of [
        ['race','matchedRace','class',1,l.wrongRace],['class','matchedClass','race',0,l.wrongClass],
      ]) {
        s.label(id);scenes(s,id);
        ask(s,'写真に合う外出記録は？',choices(id).map((name,i)=>i===correct?
          [name,matched,id]:[name,'retry'+id]),correct);
        s.label('retry'+id);s.say('＠',wrong(),{});s.jump(id);
        s.label(matched);scenes(s,matched);s.jump('video',other);s.jump(other);
      }
      s.label('video');scenes(s,'video','zip','away','invite');
    });
    chapter('鈴の発表会',s=>{
      field(s,'集会室・客席','stage','find',605,660,2,l.stage(),'',{kind:'show'});
      ask(s,'もう一人の澪を確かめる。',[['客席の澪を追う','double'],['舞台袖へ回る','wing']]);
      for(const id of ['double','wing']){
        s.label(id);
        const x=id==='double'?509:1020;
        field(s,'集会室・客席','stage','find',x,356,1,l.discover(id),'transform',{kind:'show',found:id});
        field(s,'集会室・客席','stage','foyer',x-44,378,1,l.transform(),'',{kind:'show',found:id});
        s.jump('end');
      }
      s.label('end');
    });
    chapter('廊下の迎え',s=>{
      hall(s,'kid',219,500,1,l.hall());
      hall(s,'kid',488,507,1,l.shield(),'shoes');
      hall(s,'shoes',803,480,1,l.shoes(),'talk');
      ask(s,'中にいる男の子を助け出す。',[['男の子に声をかける','call'],['背後から押さえる','hold']]);
      s.label('call');hall(s,'talk',803,480,1,l.callBoy(),'rope');s.jump('rope');
      s.label('hold');hall(s,'talk',974,477,3,l.holdBack(),'rope');
      s.label('rope');hall(s,'rope',377,355,3,l.rope(),'split');
      hall(s,'duel',1006,526,3,l.split(),'rescue');
      cut(s,'invader','男の子から離れた宇宙人を倒す',[957,415]);
      hall(s,'seat',490,450,3,l.rescuedBoy());
    });
    chapter('家族写真',s=>{
      scenes(s,'seats','camera','album');
    });
    chapter('澪と二人で',s=>{
      field(s,'ひなた湯の前・夕暮れ','town','meet',761,958,1,[['ひなた団地',resident.date]],'',{scarf:'sew'});
      ask(s,'澪にどう答える？',[[resident.answer,'love'],['友人として過ごす','friends','friends']]);
      s.label('love');s.say('澪',resident.end,{});s.jump('end');
      s.label('friends');s.say('ひなた団地',l.friends(),{});
      s.label('end');
    },{friends:-1,default:chapters.length+2});
    chapter('夫婦の事情',s=>{
      scenes(s,'shift','lamp','blink','brighter','please2','ask2');
    });
    chapter('澪の訪問',s=>{
      scenes(s,'visit','reply');
      const [stay,tea]=choices('reply');
      ask(s,'澪にどう答える？',[[stay,'stay'],[tea,'tea']]);
      s.label('stay');scenes(s,'stay','dawn');s.jump('end');
      s.label('tea');scenes(s,'tea');
      s.label('end');
    });
    return chapters;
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
  const hold=step=>step.q?.step==='rush'?3210:({arrival:3940,control:3300,lift:2490,repel:2020,leavePool:2790}[step.focus]||1900);
  const portrait=who=>/^(三浦 )?澪($|[（の])/.test(who);
  return {portrait,k:1,name:resident.first,full:resident.name,title:'ひなた湯を救え！',prepare,frame,draw,hold,release,inspect,preview};
})();

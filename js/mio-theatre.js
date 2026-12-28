'use strict';
// Reuse the story's dialogue and renderers without running any game transitions.
// Only the theatre cursor, choices and local scene clock advance here.
const MioTheatre = (() => {
  const resident = residents[0];
  function prepare(playable=false) {
    const chapters=[];
    let steps;
    function chapter(title) {
      steps=[];
      chapters.push({title,steps});
    }
    const add = step => steps.push(step);
    const label = name => add({label:name});
    const jump = (to,when) => add({to,when});
    const ask = (body,options,solution=0) => add({body,options,solution});
    const choices = id => Mio.dialogue(id).choices;
    const scenes = (...ids) => {
      for(const id of ids) {
        const {view,place,who,line}=Mio.dialogue(id);
        add({view,place,who,body:line,music:['night','shift','visit','tea'].includes(view)?'quiet':'town'});
      }
    };
    // Keep the remaining lines in each shot. The field uses them to time the
    // saucer, the rescue, and the change in the audience.
    function field(place,map,step,x,y,dir,lines,after='',extra={}) {
      lines.forEach(([who,body,focus],i)=>{
        const q={kind:'main',map,step,x,y,dir,after,hp:1,taken:[],talk:lines.slice(i),...extra};
        add({place,q,who,body,focus,music:extra.music||'town'});
      });
    }
    const l=MioLines;
    const town=(step,x,y,dir,lines,after,extra)=>field('ひなた湯の前','town',step,x,y,dir,lines,after,extra);
    const spring=(step,x,y,dir,lines,after,extra)=>field('裏山の源泉','spring',step,x,y,dir,lines,after,
      {sawSpring:true,...extra});
    const hall=(step,x,y,dir,lines,after)=>field('集会室の廊下','hall',step,x,y,dir,lines,after,{kind:'show'});
    const cut = (duel,caption,hit) => add(playable?{duel}:{caption,ms:920,hit,sound:'metal',music:'battle'});
    chapter('勤務初日・澪からの電話');
    field('管理室','office','ring',Office.start.x,Office.start.y,0,l.intro(),'ring');
    field('管理室・電話','office','ring',Office.start.x,Office.start.y,2,l.phone(),'meet');

    chapter('ひなた湯の前');
    town('meet',758,958,1,l.meet(),'walkIn');
    chapter('男湯の湯口');
    field('ひなた湯・男湯','bath','tap',520,235,1,l.tap(),'scream');
    chapter('女湯のスライム');
    field('ひなた湯・女湯','women','slime',871,316,1,l.slime(),'slimeFight');
    cut('slime','澪に絡みついたスライムを倒す',[959,296]);
    field('ひなた湯・女湯','women','rescued',896,316,1,l.rescued(),'outside');
    chapter('澪と裏山へ');
    town('report',764,965,1,l.report(),'climb');

    chapter('源泉の露天風呂');
    spring('pool',536,660,2,l.spring(),'springIntro');
    chapter('黒い警備機の飛来');
    spring('lure',536,660,2,l.giant(),'fight');
    chapter('巨人の気を引いて栓を抜く');
    spring('lure',536,660,2,l.plug());
    // In play mode the player must actually reach the flag or the saucer.
    if(!playable){
      ask('澪が杭の鎖を引けるように、巨人の気を引く。',[['対岸から呼ぶ','west'],['輸送船を押す','east']]);
      label('west');
      spring('rush',210,546,1,[['対岸の旗','巨人がこちらを向いた。澪が鎖を引いて栓を抜く。']],'',{route:'call',rush:94,aim:{x:205,y:423},music:'battle'});
      jump('dry');
      label('east');
      spring('rush',985,550,2,[['輸送船','巨人が輸送船の方へ踏み出した。澪が鎖を引いて栓を抜く。']],'',{route:'push',rush:94,aim:{x:995,y:403},music:'battle'});
      label('dry');
      spring('dry',781,573,1,l.dried(),'',{dry:true,music:'battle'});
    }
    cut('giant','湯の引いた露天風呂で巨人を止める',[913,451]);

    chapter('ひなた湯にお湯が戻る');
    spring('cover',635,665,1,l.fall(),'',{dry:true,music:'battle'});
    chapter('澪をかばう');
    spring('cover',869,659,1,l.wound(),'saveLife',{dry:true,music:'quiet'});
    spring('cabin',869,659,1,l.pulse(),'cabin',{dry:true,music:'quiet'});
    chapter('源泉小屋での手当て');
    field('源泉小屋','hut','soak',610,510,2,l.soak(),'give');
    field('源泉小屋','hut','give',849,347,1,l.heal(),'join');
    chapter('ひなた湯に戻る');
    town('downhill',760,961,2,l.returnHome(),'plaza',{joined:true});
    field('噴水広場','town','plaza',710,585,1,l.plaza(),'finish',{joined:true});
    chapter(resident.quest);
    field('噴水広場','town','plaza',710,585,1,[['澪',resident.ask]],'',{joined:true});
    add(playable?{duel:'tanuki'}:{caption:'遊び場でタヌキから手ぬぐいを取り返した。',ms:1600});
    field('噴水広場','town','plaza',710,585,1,[['澪',resident.thanks]],'',{joined:true});

    chapter('翌朝の用務員室');
    scenes('big','knock','grown');
    chapter('史郎の外出');
    scenes('night','track','dust','next','chalk');
    chapter('行方不明の男の子');
    scenes('news','shoes');
    chapter('運動会と授業参観');
    scenes('prints');
    const [race,lesson]=choices('prints');
    ask('澪の写真を史郎の外出記録と照らし合わせる。',[[race,'race'],[lesson,'class']]);
    for(const [id,matched,other,correct,wrong] of [
      ['race','matchedRace','class',1,l.wrongRace],['class','matchedClass','race',0,l.wrongClass],
    ]) {
      label(id);scenes(id);
      ask('写真に合う外出記録は？',choices(id).map((name,i)=>i===correct?
        [name,matched,id]:[name,'retry'+id]),correct);
      label('retry'+id);add({who:'＠',body:wrong()});jump(id);
      label(matched);scenes(matched);jump('video',other);jump(other);
    }
    label('video');scenes('video','zip','away','invite');

    chapter('鈴の発表会');
    field('集会室・客席','stage','find',605,660,2,l.stage(),'',{kind:'show'});
    ask('もう一人の澪を確かめる。',[['客席の澪を追う','double'],['舞台袖へ回る','wing']]);
    for(const id of ['double','wing']){
      label(id);
      const x=id==='double'?509:1020;
      field('集会室・客席','stage','find',x,356,1,l.discover(id),'transform',{kind:'show',found:id});
      field('集会室・客席','stage','foyer',x-44,378,1,l.transform(),'',{kind:'show',found:id});
      jump('end');
    }
    label('end');
    chapter('廊下の迎え');
    hall('kid',219,500,1,l.hall());
    hall('kid',488,507,1,l.shield(),'shoes');
    hall('shoes',803,480,1,l.shoes(),'talk');
    ask('中にいる男の子を助け出す。',[['男の子に声をかける','call'],['背後から押さえる','hold']]);
    label('call');hall('talk',803,480,1,l.callBoy(),'rope');jump('rope');
    label('hold');hall('talk',974,477,3,l.holdBack(),'rope');
    label('rope');hall('rope',377,355,3,l.rope(),'split');
    hall('duel',1006,526,3,l.split(),'rescue');
    cut('invader','男の子から離れた宇宙人を倒す',[957,415]);
    hall('seat',490,450,3,l.rescuedBoy());
    chapter('家族写真');
    scenes('seats','camera','album');
    chapter('澪と二人で');
    field('ひなた湯の前・夕暮れ','town','meet',761,958,1,[['ひなた団地',resident.date]]);
    ask('澪にどう答える？',[[resident.answer,'love'],['友人として過ごす','friends','friends']]);
    label('love');add({who:'澪',body:resident.end});jump('end');
    label('friends');add({who:'ひなた団地',body:l.friends()});
    label('end');
    chapters.at(-1).route={friends:-1,default:chapters.length+1};
    chapter('夫婦の事情');
    scenes('shift','lamp','blink','brighter','please2','ask2');
    chapter('澪の訪問');
    scenes('visit','reply');
    const [stay,tea]=choices('reply');
    ask('澪にどう答える？',[[stay,'stay'],[tea,'tea']]);
    label('stay');scenes('stay','dawn');jump('end');
    label('tea');scenes('tea');
    label('end');
    return chapters;
  }

  // Background canvases can be large. Retain only the shot currently on screen.
  let current,scenery,arrivalAge=0,arrivalOffset=0;
  const release=()=>{current=scenery=null;};
  function frame(prev,step) {
    const scene=step.q||step.view ? step : prev.scene;
    return {scene,place:scene.place,music:step.music||scene.music};
  }
  function camera(q,focus,bg,time) {
    let x=q.x,y=q.y-49,zoom=1.32;
    if(q.map==='town') y-=40;
    if(q.map==='town' && q.after==='plaza'){y=866;zoom=1.12;}
    if(q.map==='hut'){x=700;y=245;zoom=.88;}
    if(q.map==='stage'){
      const wide=q.step==='find'&&!q.found;
      x=q.found==='wing'?835:617;y=wide?420:300;zoom=wide ? .8 : 1;
    }
    if(q.map==='hall'){x=q.step==='seat'?494:658;y=329;zoom=1;}
    if(q.map==='spring'){
      if(SpringStage.active(q))return SpringStage.camera(q,time);
      zoom=1;
      if(focus && MioField.poolShots[focus]) ({x,y,zoom}=MioField.poolShots[focus]);
      else if(q.step==='lure'){x=696;y=446;zoom=.81;}
      else if(q.step==='rush'){x=q.route==='call'?487:858;y=433;}
      else if(q.step==='dry'){x=859;y=420;}
      else if(RpgPaint.braced(q)){x=815;y=450;zoom=.91;}
      else {x=855;y=470;zoom=.89;}
    }
    return {x:clamp(x-480/zoom,0,bg.width-960/zoom),y:clamp(y-246/zoom,0,bg.height-456/zoom),zoom};
  }
  function draw(ctx,scene,step,time) {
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
      MioArt.draw(ctx.canvas,scene.view,time);
      return;
    }
    if(scene.focus==='arrival')arrivalAge=time;
    const {bg,objects}=scenery,q=scene.q,cam=camera(q,scene.focus,bg,time);
    RpgPaint.draw(ctx,bg,q,cam,time,0,objects,[],null,time,!!q.joined,time+arrivalOffset);
    if(step.hit && time<420) {
      const [x,y]=step.hit;
      BattleArt.impact(ctx,(x-cam.x)*cam.zoom,(y-cam.y)*cam.zoom,time/420,true,false);
    }
  }
  const portrait=who=>/^(三浦 )?澪($|[（の])/.test(who);
  return {portrait,k:1,name:resident.first,full:resident.name,title:'ひなた湯を救え！',prepare,frame,draw,release};
})();

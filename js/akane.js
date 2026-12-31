'use strict';
// Theatre combat uses a disposable copy of S. Story checkpoints include the
// composition and camera so resuming a line never repeats an impact or reward.
const Akane = (() => {
  const root=el('akane');
  let book=null, chapters=AkaneStory, fromCatalogue=false;
  const $=s=>root.querySelector(s);
  const open=()=>!root.hidden;
  const eventName=new URLSearchParams(location.search).get('events');
  const direct=eventName==='mio'?1:eventName==='akane'?2:eventName==='proof'?'proof':null;
  const person=k=>k===1?MioTheatre:EpisodeBooks[k]||null;
  const isMio=()=>book===MioTheatre;
  // Mio.resume() can save before the theatre has mounted on a direct link.
  // Protect that short interval as well as the ensuing review.
  let openingProof=direct==='proof';
  let proofOriginal=null,proofReturn=null;
  const proofButton=()=>typeof StoryProof==='undefined'?'':'<button data-cmd="manuscript">原稿照合</button> ';
  const inspectButton='<button data-cmd="inspect" title="シナリオの命令と動きを確認（I）">シナリオAPI</button>';
  let motionNumber=1;
  const motionLink=individual=>`<a class="ak-motion" target="_blank" rel="noopener" title="戦闘アニメを別のタブで見る（M）" href="motion.html#${individual?pad(motionNumber)+'/skill':'01/cover'}">${individual?'戦闘アニメ':'戦闘アニメ図鑑'} ↗</a>`;
  let previousMusic, viewMode=0, returnIndex=0;
  let modes, maps, fights;
  let watching=false, auto=false, continuous=false, speed=1, mode='', paused=false;
  let run,step,prev,ctx,clock,raf,token=0,index=0,focus,seconds=0,history=[],interlude=null;
  const pad=n=>String(n).padStart(2,'0');
  const script=()=>chapters[run.ch].steps;
  const fresh=(ch=0,flags={})=>({version:book?(isMio()?5:7):10,ch,pos:0,flags,frame:{cam:[480,259,1],cast:{}}});
  const sceneName=()=>book?.full||(!run.ch?'噴水広場':'野中 茜');
  const shortTitle=n=>book?chapters[n].title:n===21?'あたしと組んでくれる？':chapters[n].title;
  function enter(view){
    previousMusic=Music.cue;
    watching=view;
    keys={};
    focus=document.activeElement;
    root.hidden=false;
    root.focus({preventScroll:true});
    auto=false; speed=1; continuous=false;
  }
  function clear(){
    token++;
    cancelAnimationFrame(raf);
    EventPlay.close();
    MioTheatre.release();
    interlude=null;
    root.replaceChildren();
    paused=false;
    history=[];
    BattleSound.stop('attackSound');
  }
  function close(){
    clear();
    mode='';
    root.hidden=true;
    focus?.focus({preventScroll:true});
    Music.scene(previousMusic);
    watching=false;
  }
  function select(i){
    const items=[...root.querySelectorAll('[data-pick]')];
    if(!items.length)return;
    index=(i+items.length)%items.length;
    items.forEach((item,n)=>item.classList.toggle('sel',n===index));
    const box=items[index].parentElement;
    if(box.classList.contains('ak-grid')){
      const top=items[index].offsetTop,bottom=top+items[index].offsetHeight;
      if(top<box.scrollTop)box.scrollTop=top;
      if(bottom>box.scrollTop+box.clientHeight)box.scrollTop=bottom-box.clientHeight;
    }
  }
  // A chapter is compiled once and its instruction positions are stable across reloads.
  function choose(k){
    viewMode=0;
    motionNumber=k;
    book=person(k);
    chapters=isMio()?book.prepare():book?EpisodeDirector.prepare(book):AkaneStory;
    maps=EventPlay.mapsFor(k-1);
    // In the other books the battles already form part of the stage script.
    // Index the original chapters so their routes and choices still apply.
    fights=isMio()?EventPlay.battles:chapters.flatMap((c,ch)=>
      c.steps.some(s=>s.encounter||s.battleTrial)?[{ch}]:[]);
    const request=EventPlay.requestFor(k-1);
    if(!isMio()&&request)fights.unshift(request);
    modes=EventPlay.current?['場面一覧']:[isMio()?'場面のみ':'場面一覧',fights.length?'戦闘込み':null,'直前のマップから'];
  }
  function pageControls(count,limit){
    return count>limit?'<button data-cmd="up" aria-label="前のページ">▲</button> <button data-cmd="down" aria-label="次のページ">▼</button> ':'';
  }
  function catalogue(initial=0){
    if(!open())enter(true);
    fromCatalogue=true;
    clear();
    Music.scene('town');
    mode='catalogue';
    root.innerHTML=`<section class="ak-list"><header><div><small>湯けむり団地　／　イベント確認</small>
      <h2>人物を選ぶ　<small>全${residents.length}人</small></h2></div>${motionLink(false)}${inspectButton}${proofButton()}<div>${pageControls(residents.length,18)}<button data-cmd="exit">${StartMenu.open()?'タイトルへ':'団地へ'}</button></div></header>
      <div class="ak-grid ak-people">${residents.map((r,i)=>{
        const k=i+1, b=person(k);
        return `<button data-pick="${i}">${face(i,48)}<span><b>${pad(k)}　${r.name}</b><small>${b?.title||'今度はあたしを倒してくれ'}</small></span></button>`
      }).join('')}</div><div class="ak-note">↑↓←→ 選択　　Ａ 決定　　Ｓ 戻る　　確認中は本編のセーブに影響しません</div></section>`;
    select(initial);
  }
  function switchMode(n){
    if(viewMode===n)return;
    viewMode=n;
    if(isMio())chapters=MioTheatre.prepare(n===1);
    list();
  }
  function tabs(){
    return `<div class="ak-tabs" role="group" aria-label="再生方法">${modes.map((title,i)=>title&&
      `<button data-mode="${i}" aria-pressed="${i===viewMode}">${title}</button>`).join('')}</div>`;
  }
  function entries(){
    if(viewMode===2)return `<div class="ak-grid ak-maps${isMio()?' ak-checkpoints':''}">${maps.map((p,i)=>
      `<button data-pick="${i}" data-play="${p.key}"><b>Lv.${p.loadout.level}</b>${p.title}</button>`).join('')}</div>`;
    if(viewMode===1&&!isMio())return `<div class="ak-grid ak-maps">${fights.map((p,i)=>
      p.enemy!=null?`<button data-pick="${i}" data-play="${p.key}"><b>依頼</b>${p.title}</button>`:
      `<button data-pick="${i}"><b>${pad(p.ch+1)}</b>${shortTitle(p.ch)}</button>`).join('')}</div>`;
    if(viewMode===1)return `<div class="ak-grid ak-fights">${EventPlay.battles.map((p,i)=>
      `<button data-pick="${i}" data-play="${p.key}"><b>${pad(p.ch+1)}</b><span>${p.title}
        <small>${p.key==='tanuki'?'悠介・茜・直美・巨人':'悠介 １人'}</small><small>${EventPlay.description(p)}</small></span></button>`).join('')}
      <button data-pick="${EventPlay.battles.length}" class="ak-all">▶ 全23場面を戦闘込みで連続再生</button></div>`;
    return `<div class="ak-grid">${chapters.map((c,i)=>`<button data-pick="${i}"><b>${pad(i+1)}</b>${shortTitle(i)}</button>`).join('')}
      <button data-pick="${chapters.length}" class="ak-all">▶ ${book?"選択に沿って連続再生":"全"+chapters.length+"場面を自動再生"}</button></div>`;
  }
  function list(initial=0){
    if(proofOriginal){chapters=proofOriginal;proofOriginal=null;continuous=auto=false;}
    clear();
    Music.scene('town');
    mode='list';
    const note=['場面を選んで再生',isMio()?'クリア想定の編成で戦闘　勝つと続きを再生':'戦闘のある場面を再生','実際のマップを歩いてイベントを開始'][viewMode];
    root.innerHTML=`<section class="ak-list"><header><div><small>イベント確認　／　${book?.full||'野中 茜'}</small> ${motionLink(true)}${book?'':'<a class="ak-motion" target="_blank" rel="noopener" href="scenario.html">想定図 ↗</a>'}${book?'':inspectButton}
      ${tabs()}</div><div>${viewMode?'':pageControls(chapters.length+1,24)}${fromCatalogue?'<button data-cmd="catalogue">人物一覧</button> ':''}<button data-cmd="exit">${StartMenu.open()?"タイトルへ":"団地へ"}</button></div></header>
      ${entries()}
      <div class="ak-note">${proofButton()}${isMio()&&!viewMode?'<button data-cmd="proof">電話の旧稿</button> ':''}${note}　／　${modes.length>1?'Ｑ・Ｅ 切替　／　':''}セーブなし　／　Ｓ 戻る</div></section>`;
    select(initial);
  }
  function theatre(k=2){
    if(k==='proof'){
      catalogue();
      openingProof=false;
      manuscript();
      return;
    }
    enter(true);
    fromCatalogue=false;
    choose(k);
    list();
  }
  async function start(state){
    clear();
    mode='loading';
    const key=token;
    // Older saves used absolute offsets into a different script.
    // Retain the chapter, route and earned flags; restart only the current scene.
    const k=book?.k||2;
    // v5 inserts three prologue chapters. Kaori's old ten chapters no
    // longer have matching offsets, so resume at the nearest story beat.
    let ch=state.ch;
    if((state.version||0)<5){
      if(k===2)ch+=3;
      if(k===5)ch=[0,7,8,10,12,12,12,13,15,17][ch]??0;
      run=fresh(ch,state.flags);
    }else if(k===2&&ch<2&&state.version===5){
      run=fresh(ch,state.flags);
    }else if(k===2&&ch===1&&state.version===6){
      // v7 adds a line after each of the first two refunds and three during
      // the conversation about the octopus. Keep the bag, flags and camera.
      const p=state.pos;
      const shift=Number(p>=69)+Number(p>=74)+Number(p>=96)+(p>=97?2:0);
      run={...state,version:7,pos:p+shift};
    }else run=state;
    if(!book&&run.version<8)run=ScenarioPlayer.upgradeAkane(chapters[ch],run);
    if(book&&!isMio()&&run.version===5)run=EpisodeDirector.resumeV5(chapters[ch],run);
    if(book&&!isMio()&&run.version===6)run=EpisodeDirector.resumeV6(chapters[ch],run);
    if(!book&&run.version===8)run=AkaneStory.resumeV8(run);
    if(!book&&run.version===9)run=AkaneStory.resumeV9(run);
    if(chapters[ch]?.scripted)run=ScenarioPlayer.resume(chapters[ch],run);
    if(!Number.isFinite(run.idleMs))run.idleMs=0;
    root.innerHTML='<div class="ak-loading">' + sceneName() + '　　読み込み中…</div>';
    try{if(!isMio())await (book?EpisodeArt.load(book):AkaneArt.load())}catch(err){
      if(key===token) root.innerHTML='<div class="ak-loading">画像を読み込めませんでした。 <button data-cmd="retry">再試行</button> <button data-cmd="back">戻る</button></div>';
      return;
    }
    if(key!==token)return;
    root.innerHTML=`<canvas width="960" height="456"></canvas>
      <div class="ak-head"><span></span><div>
      ${watching?(proofReturn?'':'<button data-cmd="chain"></button>')+'<button data-cmd="start">最初へ</button>':''}
      ${proofReturn?'':chapters[run.ch].scripted?inspectButton:
        watching&&!viewMode&&!proofOriginal?'<button data-cmd="edit" title="この場面の台本を編集（I）">台本を編集</button>':''}
      <button data-cmd="rate"></button><button data-cmd="auto"></button><button data-cmd="pause"></button>
      <button data-cmd="back">${proofReturn?'照合に戻る':watching?'場面一覧':'中断'}</button></div></div>
      <div class="ak-dark" hidden>一時停止</div><section class="ak-foot" aria-live="polite"></section>`;
    ctx=$('canvas').getContext('2d');
    mode='story';
    bar();
    lastTime=performance.now();
    play();
    if(mode==='story')raf=requestAnimationFrame(tick);
  }
  let caller;
  function launchBattle(encounter){
    const k=book?.k||2, {id,foes,objective,summary}=encounter;
    const excluded=[...(encounter.excluded||[])];
    const spectators=[];
    // Keep the child in cover. Neither she nor the witness at the door is a unit.
    if(id==='2.rescue'||id==='2.rose')spectators.push({id:'mugi',row:IdleSprites.resolve('child'),x:80,y:369,h:61});
    if(id==='2.extortion')spectators.push({id:'akane',row:IdleSprites.resolve('w2'),x:852,y:221,h:78,left:true});
    if(id==='2.rescue'||id==='2.extortion')excluded.push(1);
    const enemies=foes.map(([sprite,name,hp=foes.length>1?36:56,damage=7,move='体当たり'])=>{
      const row=IdleSprites.resolve(sprite,k===2);
      if(!Number.isInteger(row))throw Error('Missing enemy sprite '+id+' '+sprite);
      const large=['big','boss','robot','crab','oct','q4','wolf','demon','vamp','gor'].includes(sprite);
      const voice=['robot','q19','q20'].includes(sprite)?'drone':large?'giant':'punk';
      return {key:'event-'+sprite,sprite,row,height:large?107:78,name,hp,damage,move,voice};
    });
    // Each sealed coffin removes one recovery reserve from the castle lord.
    if(id==='21.9.mist'){
      const unsealed=[1,2,4].filter(bit=>!(run.flags.sealed&bit)).length;
      enemies[0].hp+=unsealed*8;
    }
    caller={lock,title:StartMenu.open(),original:watching?S:null};
    if(watching){
      S=structuredClone(S);
      // A title preview can be entered before the introductory HP cap is lifted.
      S.mio.run=null;
      S.mio.hill=false;
      S.hp=maxHP();
      S.mp=6;
    }
    mode='combat';
    cancelAnimationFrame(raf);
    root.hidden=true;
    el('restart').hidden=true;
    const map=run.frame.map||chapters[run.ch].map;
    const hero=run.frame.cast?.hero?.k;
    const form=k===2&&['yCrab','yFish'].includes(hero)?hero:null;
    Battle.episode({id,book:k,map,cam:[480,map==='landing'?246:228,1],idleMs:run.idleMs,
      preview:watching,form,solo:encounter.solo,enemies,excluded,spectators,objective,summary},run.battle);
  }
  function attachBattle(d){
    run.battle=d;
    if(watching)return;
    checkpoint();
    // The normal engine writes its live clock, queues and result through this reference.
    (book?S.episodes[book.k]:S.akane).run.battle=d;
  }
  function resumeBattle(){
    if(S.akane?.run?.battle){launchAkane(S.akane.run);return true}
    const k=Object.keys(S.episodes||{}).find(k=>S.episodes[k].run?.battle);
    if(!k)return false;
    choose(+k);enter(false);start(structuredClone(S.episodes[k].run));return true;
  }
  function finishBattle(d,result){
    lock=caller.lock;
    el('restart').hidden=!caller.title;
    if(caller.original)S=caller.original;
    caller=null;
    root.hidden=false;
    mode='story';
    if(result==='suspend'){
      if(proofReturn)return proofReturn();
      if(watching)return list(returnIndex);
      checkpoint();close();return;
    }
    run.idleMs+=d.time;
    delete run.battle;
    if(!watching){
      if(d.episode.solo==null){
        S.hp=result==='won'?d.units[0].hp:maxHP();
        S.mp=result==='won'?d.units[0].mp:6;
      }
      S.drinks=d.drink;
    }
    if(result==='won'){
      if(!watching)Growth.award(d.growth);
      Object.assign(run.flags,step.encounter.flags);
      if(step.onVictory)step.onVictory();
      else {delete run.task;run.pos++}
    }
    checkpoint();
    refresh();
    lastTime=performance.now();
    const key=token;
    play();
    if(key===token&&mode==='story')raf=requestAnimationFrame(tick);
  }
  function pauseMenu(){
    const box=$('.ak-dark');
    box.style.cssText='background:#081026f7;font-size:18px;gap:10px;overflow:auto;z-index:3;text-align:center';
    box.replaceChildren();
    const row=text=>{const node=document.createElement('div');node.textContent=text;box.append(node)};
    row('一時停止　／　第'+pad(run.ch+1)+'場　'+shortTitle(run.ch));
    row(run.frame.place);
    const back=document.createElement('button');
    back.dataset.cmd='pause';back.textContent='スペースで再開';box.append(back);
  }
  function bar(){
    const cmd=(name,txt)=>{const b=$('[data-cmd="'+name+'"]');if(b)b.textContent=txt};
    cmd('chain',continuous?'連続':'単話');
    cmd('rate','×'+speed);
    cmd('auto',auto?'自動  入':'自動  切');
    cmd('pause',paused?'再開':'Ⅱ');
    $('.ak-dark').hidden=!paused;
  }
  function checkpoint(){
    if(watching)return;
    if(book){
      const progress=(S.episodes??={})[book.k]??={};
      progress.run=structuredClone(run);
    }else S.akane={reserved:true,run:ScenarioPlayer.snapshot(chapters[run.ch],run)};
    save();
  }
  function nextChapter(){
    return run.next??(book?EpisodeDirector.next(chapters[run.ch],run.flags,run.ch):run.ch+1);
  }
  function finish(){
    cancelAnimationFrame(raf);
    const next=nextChapter(),more=!proofReturn&&next>=0 && next<chapters.length;
    if(watching){
      if(continuous&&more&&(!book||isMio()||next!==chapters.length-1))return start({...fresh(next,run.flags),idleMs:run.idleMs});
      mode='done';
      $('.ak-foot').innerHTML=`<b>第${pad(run.ch+1)}場　${chapters[run.ch].title}　終</b>
        <div class="ak-actions">${more?'<button data-cmd="next" data-pick="0">次の場面</button>':''}
        <button data-cmd="start" data-pick="1">もう一度</button><button data-cmd="back" data-pick="2">${proofReturn?'照合に戻る':'場面一覧'}</button></div>`;
      select(0);return;
    }
    if(book){
      const id=book.k-1,progress=(S.episodes??={})[book.k]??={};
      if(more&&next!==chapters.length-1)return start({...fresh(next,run.flags),idleMs:run.idleMs});
      delete progress.run;
      delete progress.reserved;
      delete progress.at;
      if(book.k===5&&run.ch!==chapters.length-1){
        progress.underground=true;
        if(run.flags.geta)progress.geta=true;
      }
      if(book.k===16&&[1,2].includes(run.ch)){
        progress['errand'+run.ch]=true;
        close();save();refresh();return;
      }
      if(run.ch===chapters.length-1){
        const love=run.flags.love;
        if(!(love?S.dates:S.friends).includes(id)){
          const other=love?S.friends:S.dates;
          if(other.includes(id))other.splice(other.indexOf(id),1);
          (love?S.dates:S.friends).push(id);
        }
      }else if(next===-2||run.flags.lost){
        progress.missed=true;
      }else if(run.flags.park||run.flags.home){
        progress.follow=run.flags.park?5:8;
        if(run.flags.home&&!progress.done){progress.done=true;S.bonds[id]++}
      }else{
        delete progress.follow;
        if(!progress.done)S.bonds[id]++;
        progress.done=true;
        if(book.k===10 && run.ch===9)progress.chiyo=true;
        progress.flags=run.flags;
      }
      close(); save(); refresh();
      return;
    }
    if(!run.ch&&S.stage[1]<3){
      const at=EpisodeVisits.slot(2,midnight(S.time)+2*1440);
      return fieldBreak('phone',fresh(1,run.flags),at);
    }
    if(run.ch===1&&S.stage[1]<3&&run.flags.refundCandy){
      // The returned envelopes never enter the player's wallet.
      S.stage[1]=3;S.done++;S.coins+=80;
      Growth.award(Growth.plan([-1,...Party.ids(),...(Party.giant()?[-2]:[])],30));
      S.track=activeIds()[0]?.id??null;
      S.hp=maxHP();S.mp=6;
    }
    if(more)return start({...fresh(next,run.flags),idleMs:run.idleMs});
    const flags=run.flags;
    S.akane={done:true,flags};
    S.bonds[1]+=Number(!!flags.riverDone)+Number(!!flags.roofDone);
    close();save();refresh();
    dialog('野中 茜','来週も土日、温泉寺にいるよ。今度は熱いうちに食べていきな。<br><span class="label">ステータスで「挟み止め」「貫通砲」「ツバメキック」を装備できます。</span>',null,1);
  }
  function locate(label){
    const pos=script().findIndex(s=>s.label===label);
    if(pos===-1)throw Error('Unknown story jump '+label);
    run.pos=pos;
  }
  function interactive(p){
    mode='interactive';
    cancelAnimationFrame(raf);
    EventPlay.launch(p,action=>{
      EventPlay.close();
      root.focus({preventScroll:true});
      if(action!=='won'||viewMode!==1)return list(returnIndex);
      mode='story';
      const key=token;
      run.pos++;
      play();
      // A continuous reel may already have started the next chapter's loop.
      if(key===token&&mode==='story')raf=requestAnimationFrame(tick);
    });
  }
  function play(){
    interlude=null;
    while(true){
      if(run.leave)run.pos=script().length;
      step=script()[run.pos];
      if(!step)return finish();
      if(step.encounter)return launchBattle(step.encounter);
      if(step.visit){
        if(chapters[run.ch].scripted)ScenarioPlayer.advance(chapters[run.ch],run,step);
        else run.pos++;
        if(!watching&&!book&&S.stage[1]<3)return fieldBreak(step.visit,run);
        continue;
      }
      if(step.restart){
        delete run.flags.redCore;
        return start(fresh(run.ch,run.flags));
      }
      if(step.record){
        EpisodeScenes.record(step.record,run);
        if(!watching&&step.record==='metRitsuko')S.episodes[19].met=true;
        run.pos++;continue;
      }
      if(step.label){run.pos++;continue}
      if(!step.to)break;
      const f=step.when;
      if(!f||(f[0]==='!'?!run.flags[f.slice(1)]:run.flags[f]))locate(step.to);
      else run.pos++;
    }
    const scene=chapters[run.ch];
    let frame;
    if(scene.scripted){
      ({step,prev,frame}=ScenarioPlayer.prepare(scene,run,matchMedia('(prefers-reduced-motion: reduce)').matches));
    }else{
      if(step.task)step=EpisodeGames.view(step,run);
      if(step.task==='witnesses'&&step.who)delete step.options;
      if(step.encounter)return launchBattle(step.encounter);
      if(step.duel)return interactive(EventPlay.battles.find(p=>p.key===step.duel));
      const stage=chapters[run.ch].stage||'2.'+(run.ch+1);
      if(!isMio()){
        step=EpisodeStage.direct(stage,step);
      }
      prev=run.frame;
      frame=run.frame=isMio()?book.frame(prev,step):book?EpisodeArt.frame(chapters[run.ch],prev,step):
        AkaneArt.frame(run.ch,prev,step);
      if(step.place)frame.place=step.place;
      if(step.map||step.cut)prev=frame;
      if(!isMio()){
        const motion=EpisodeStage.plan(stage,step,prev,frame,matchMedia('(prefers-reduced-motion: reduce)').matches);
        step={...step,motion,ms:step.ms?motion.duration:step.ms};
      }
    }
    const api=$('[data-cmd="inspect"]');
    if(api)api.textContent='API · s.'+(step.emotion?'emote':step.op);
    Music.scene(frame.music);
    clock=0;seconds=0;index=0;
    $('.ak-head span').textContent=pad(run.ch+1)+'　'+frame.place;
    if(book&&frame.place.length>17)$('.ak-head span').style.fontSize='15px';
    if(step.sound)BattleSound.effect(step.sound,step.sound==='engine'?.23:.32);
    const foot=$('.ak-foot');
    foot.className=proofReturn?'ak-foot proof-replay':'ak-foot';
    foot.dataset.task=step.task||'';
    if(step.ms){
      foot.classList.add('ak-between');
      foot.innerHTML=!book&&run.ch<2?'':'<small>'+sceneName()+'　　'+pad(run.ch+1)+' / '+chapters.length+'</small><div>'+(step.caption||frame.place)+'</div>';
    }else if(step.options){
      if(proofOriginal){
        foot.innerHTML='<b></b><div class="ak-actions"></div>';
        foot.querySelector('b').textContent=step.body;
        step.options.forEach(([name],i)=>{
          const b=document.createElement('button');b.textContent=name;b.dataset.pick=i;
          foot.querySelector('.ak-actions').append(b);
        });
      }else foot.innerHTML='<b>'+step.body+'</b><div class="ak-actions">'+step.options.map(([s],i)=>'<button data-pick="'+i+'">'+s+'</button>').join('')+'</div>';
      select(0);
    }else if(step.film){
      foot.innerHTML='<b>鉄平　　左右で映像を送って、Ａで止める。</b><div class="ak-actions"><button data-cmd="rew">◀</button><input type="range" aria-label="映像の時刻" min="0" max="8" value="0" step=".1"><button data-cmd="fwd">▶</button><button data-cmd="freeze">止める</button></div>';
      $('input').oninput=e=>seek(+e.target.value);
    }else{
      const masked=!book&&(['仮面の女','ロゼ・マスカラス'].includes(step.who)||step.who==='茜'&&['rose','run','kick','kneel'].includes(frame.cast.rose?.k));
      const showFace=isMio()?book.portrait(step.who):(book||run.ch>=2)&&step.who===(book?.name||'茜');
      const portrait=masked?'<i class="ak-face"></i>':showFace?face((book?.k||2)-1,106):'';
      foot.innerHTML='<button class="ak-line" data-cmd="advance">'+portrait+'<span><b></b><span class="ak-text"></span></span><em>Ａ ▼</em></button>';
      if(masked)$('.ak-face').style.backgroundImage='url("'+asset('akRose')+'")';
      const named=s=>s.replaceAll(isMio()?'＠':'悠介',Commands.heroName());
      const line=scene.scripted?ScenarioPlayer.dialogue(step,Commands.heroName()):{who:named(step.who),body:named(step.body)};
      $('.ak-line b').textContent=line.who;
      $('.ak-text').textContent=line.body;
    }
    if(!step.ms||step.cut||step.map)checkpoint();
    draw();
  }
  function seek(v){
    seconds=clamp(v,0,8);$('input').value=seconds;
    $('.ak-foot b').textContent='鉄平　　左右で映像を送って、Ａで止める。';
    draw();
  }
  function advance(n=index){
    if(mode!=='story'||paused)return;
    if(interlude){
      if(clock<interlude.until)return;
    }else if(isMio()){
      interlude=SpringStage.transition(step.q,clock);
      if(interlude){
        $('.ak-foot').replaceChildren();
        return;
      }
    }
    if(step.film&&(seconds<4.6||seconds>6.3)){
      $('.ak-foot b').textContent=seconds<4.6?'鉄平　「もっとあと。倒れてからだよ」':'鉄平　「ちょっと戻して。車が来る前」';
      return;
    }
    if(step.options&&!step.options[n])return;
    const [,target,flag]=step.options?.[n]||[];
    if(watching&&!step.ms){
      history.push(structuredClone(run));
      if(history.length>75)history.shift();
    }
    if(step.task){
      if(chapters[run.ch].scripted)ScenarioPlayer.advance(chapters[run.ch],run,step,n);
      else step.act(n);
      if(!run.task)checkpoint();
      if(run.task)BattleSound.effect(['prints','wide','seats','camera'].includes(step.task)?'snap':'wood',.25);
      return play();
    }
    if(chapters[run.ch].scripted){
      ScenarioPlayer.advance(chapters[run.ch],run,step,n);
      return play();
    }
    if(flag)run.flags[flag]=true;
    if(typeof target==='number'){run.next=target-1;run.pos++;return play()}
    if(target)locate(target);else run.pos++;
    play();
  }
  function draw(){
    if(isMio()){
      if(interlude)SpringStage.advanceShot(interlude,clock);
      return book.draw(ctx,run.frame.scene,step,clock-(interlude?.start||0),interlude?.pose,run.idleMs);
    }
    if(book){
      const duration=step.motion.duration;
      EpisodeArt.draw(ctx,book,chapters[run.ch],run.frame,prev,step,duration?Math.min(1,clock/duration):1,clock,null,run.idleMs);
      EpisodeGames.draw(ctx,step);return;
    }
    const p=step.motion.duration?Math.min(1,clock/step.motion.duration):1;
    if(chapters[run.ch].scripted)return ScenarioPlayer.draw(ctx,{frame:run.frame,prev,step},p,clock,seconds,run.idleMs);
    AkaneArt.draw(ctx,run.frame,prev,step,p,clock,seconds,run.idleMs);
  }
  let lastTime=0;
  function tick(t){
    if(mode!=='story')return;
    raf=requestAnimationFrame(tick);
    const dt=Math.max(0,Math.min(90,t-lastTime));
    lastTime=t;
    if(paused||document.hidden)return;
    // Dialogue, fast-forward and reaction clips have their own local time.
    run.idleMs+=dt;
    if(step.timer){
      step.timer.remaining-=Math.max(0,dt);
      if(step.timer.remaining<=0){advance(step.timeoutIndex);return}
    }
    if(step.task==='search')run.flags.searchMs+=Math.max(0,dt);
    clock+=interlude?Math.min(90,dt*speed):dt*speed;
    const autoplay=auto&&(watching||!step.options&&!step.film);
    if(step.film&&autoplay)seek(Math.min(5.8,clock/1000));
    else draw();
    if(interlude){
      if(clock>=interlude.until)advance();
    }else if(step.ms){
      if(clock>=step.ms)advance();
    }else if(autoplay){
      const hold=step.film?6700:step.options?1850:Math.max(isMio()?MioTheatre.hold(step):1900,950+step.body.length*100);
      if(clock>Math.max(hold,(step.motion?.duration||0)+480))advance(step.solution??0);
    }
  }
  function pick(i){
    if(mode==='catalogue'){choose(i+1);return list()}
    if(mode==='list'){
      returnIndex=i;
      if(viewMode===2)return interactive(maps[i]);
      if(viewMode===1&&fights[i]?.enemy!=null)return interactive(fights[i]);
      auto=continuous=i===(viewMode===1?fights:chapters).length;
      return start(fresh(continuous?0:viewMode===1?fights[i].ch:i));
    }
    if(mode==='story')advance(i);
  }
  function back(){
    if(proofReturn)return proofReturn();
    if(!watching&&mode==='story'&&step.task)checkpoint();
    if(!watching||mode==='catalogue')return close();
    if(mode==='list')return fromCatalogue?catalogue((book?.k||2)-1):close();
    list(viewMode?returnIndex:run.ch);
  }
  function openPhone(imported,name){
    const shot=chapters[0].steps.find(t=>t.q?.map==='office'&&t.q.after==='meet');
    if(!shot)return;
    return PhoneProof.open(shot,steps=>{
      proofOriginal=chapters;
      chapters=[{title:'管理室・電話（原稿確認）',steps}];
      auto=continuous=false;
      start(fresh());
    },imported,name);
  }
  function manuscript(){
    if(!watching||!['catalogue','list'].includes(mode))return;
    const catalogueOpen=mode==='catalogue',prior=index,priorMode=viewMode;
    const k=catalogueOpen?index+1:(book?.k||2);
    const ch=catalogueOpen||viewMode||index>=chapters.length?0:index;
    StoryProof.open(k,ch,(personId,sceneIndex,scene,resume)=>{
      choose(personId);
      proofOriginal=chapters;
      chapters=chapters.slice();
      chapters[sceneIndex]=scene;
      proofReturn=()=>{
        proofReturn=null;
        chapters=proofOriginal;proofOriginal=null;
        auto=continuous=false;
        if(catalogueOpen)catalogue(prior);
        else {
          choose(k);viewMode=priorMode;
          if(isMio()&&viewMode===1)chapters=MioTheatre.prepare(true);
          list(prior);
        }
        resume();
      };
      auto=continuous=false;
      start(fresh(sceneIndex));
    },(data,name)=>{choose(1);list();openPhone(data,name)});
  }
  function cmd(c){
    switch(c){
      case 'up':case 'down':{
        const size=mode==='catalogue'?18:24;
        const count=mode==='catalogue'?residents.length:chapters.length+1;
        const target=c==='up'?0:Math.min(size,count-1);
        select(target);
        const grid=$('.ak-grid');
        grid.scrollTop=c==='up'?0:grid.scrollHeight;
        return;
      }
      case 'edit':{
        if(paused)return;
        paused=true;
        ScenarioEditor.open(chapters[run.ch],run.pos,null,()=>{
          paused=false;lastTime=performance.now();
        });
        return;
      }
      case 'inspect':{
        if(paused)return;
        const story=mode==='story',live=story?step.cue:null;
        if(story)paused=true;
        ScenarioInspector.open(story?run.ch:undefined,live,()=>{
          if(story){paused=false;lastTime=performance.now()}
        });
        return;
      }
      case 'manuscript':return manuscript();
      case 'proof':
        if(watching&&isMio()&&mode==='list'&&!viewMode)return openPhone();
        return;
      case 'exit':return close();
      case 'catalogue':return catalogue((book?.k||2)-1);
      case 'back':return back();
      case 'start':return start(fresh(run.ch));
      case 'next':return start(fresh(nextChapter(),run.flags));
      case 'retry':return start(run);
      case 'pause':paused=!paused;if(paused)pauseMenu();Music.scene(paused?'quiet':run.frame.music);break;
      case 'auto':auto=!auto;break;
      case 'chain':continuous=!continuous;break;
      case 'rate':speed=speed===4?1:speed*2;break;
      case 'rew':return seek(seconds-.5);
      case 'fwd':return seek(seconds+.5);
      case 'freeze':case 'advance':return advance();
    }
    bar();
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(paused){
      if(b?.dataset.cmd!=='pause')return;
    }
    if(b?.hasAttribute('data-mode'))return switchMode(+b.dataset.mode);
    if(b?.dataset.cmd)return cmd(b.dataset.cmd);
    if(b?.hasAttribute('data-pick'))return pick(+b.dataset.pick);
    if(mode==='story'&&e.target===ctx.canvas&&!step.options&&!step.film)advance();
  });
  root.addEventListener('pointermove',e=>{
    const b=e.target.closest('[data-pick]');
    if(!paused&&b&&(e.movementX||e.movementY))select([...root.querySelectorAll('[data-pick]')].indexOf(b));
  });
  addEventListener('keydown',e=>{
    if(document.querySelector("#phoneProof[open],#storyProof[open],#scenarioApi[open],#scenarioEditor[open]"))return;
    if(!open()||e.metaKey||e.ctrlKey||e.altKey)return;
    if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('#controls > button'))return;
    e.stopImmediatePropagation();e.preventDefault();
    const k=e.key.toLowerCase();
    if(e.repeat&&!k.startsWith('arrow'))return;
    if(mode==='interactive'){
      if(k==='backspace')return back();
      return document.querySelector('.ak-play iframe')?.focus();
    }
    if(k==='i'&&$('[data-cmd="edit"]'))return cmd('edit');
    if(k==='i'&&$('[data-cmd="inspect"]'))return cmd('inspect');
    if((mode==='list'||mode==='catalogue')&&k==='m')return $('.ak-motion')?.click();
    if((mode==='list'||mode==='catalogue')&&k==='p')return manuscript();
    if(mode==='list'&&(k==='q'||k==='e')){
      let n=viewMode;
      do n=(n+(k==='e'?1:modes.length-1))%modes.length;while(!modes[n]);
      return switchMode(n);
    }
    if((mode==='story'||paused)&&(k===' '||paused&&k==='escape'))return cmd('pause');
    if(paused)return;
    if(mode==='story'&&k==='s'&&step.cancel!=null)return advance(step.cancel);
    if(['s','escape','x'].includes(k))return back();
    if(mode==='loading')return;
    if(k==='v')return Music.toggle();
    if(mode==='list'||mode==='catalogue'){
      if(mode==='list'&&viewMode&&(k==='pageup'||k==='pagedown'))return select(k==='pageup'?0:-1);
      if(k==='pageup')return cmd('up');
      if(k==='pagedown')return cmd('down');
    }

    if(mode==='story'&&k==='backspace'&&watching&&history.length){
      auto=false;bar();run={...history.pop(),idleMs:run.idleMs};return play();
    }
    const columns=mode==='catalogue'?3:mode==='list'?(viewMode===1&&isMio()?2:3):1;
    const d={arrowleft:-1,arrowright:1,arrowdown:columns,arrowup:-columns,tab:1}[k];
    if(d)return mode==='story'&&step.film?seek(seconds+d*.5):select(index+d);
    if(['a','z','enter',' '].includes(k)){
      if(mode==='done')return root.querySelectorAll('[data-pick]')[index]?.click();
      return pick(index);
    }
  },true);
  // Do not advance the script until the player has reached the next set.
  // Both waypoints are ordinary, saveable locations in the daily-life field.
  function fieldBreak(pending,state,at){
    S.akane={reserved:true,pending,at,run:ScenarioPlayer.snapshot(chapters[state.ch],state)};
    close();refresh();directions();
  }
  function phoneDue(){
    return S.akane?.pending==='phone'&&S.time>=S.akane.at&&weekday(S.time)<5&&
      S.time%1440>=960&&S.time%1440<1080;
  }
  function waypoint(){
    const a=S.akane;
    if(a?.pending==='door')return point('lobby','一号棟　一〇二号室へ',480,212,1);
    if(a?.pending==='phone')return point('phone','管理室の電話',Office.phone.x,Office.phone.y+32,Office.area);
  }
  function directions(){
    const dest=waypoint(),a=S.akane;
    if(a.pending==='door')return dialog('野中家','一号棟　一〇二号室',[
      ['一号棟へ向かう',()=>go(dest),'primary'],['自分で歩く',closePanel]]);
    const at=phoneDue()?S.time:a.at>S.time?a.at:EpisodeVisits.slot(2,S.time);
    return dialog('管理室の電話',dayLabel(at)+'　'+fmt(at),[
      ['管理室で電話に出る',()=>{
        Landline.arm();
        if(waitUntil(at)&&S.time>=at)go(dest);
      },'primary'],['あとで',closePanel]]);
  }
  function arrive(key){
    if((key==='lobby'&&S.area===1&&S.akane?.pending==='door')||
       (key==='phone'&&S.area===Office.area&&phoneDue())){
      Landline.ring(false);
      launchAkane(S.akane.run);
      return true;
    }
    return false;
  }
  function story(){
    choose(2);
    const a=S.akane;
    if(a?.done)return theatre();
    if(a?.pending)return directions();
    if(!a?.run&&S.stage[1]!==3){
      if(!S.mio.fused)return dialog('噴水広場','まず、ひなた湯の裏山を調べよう。',[['戻る',closePanel]]);
      const at=EpisodeVisits.slot(2,S.time);
      return dialog('噴水広場','平日の放課後　西の出口<br>'+dayLabel(at)+'　'+fmt(at),[
        ['放課後に広場へ行く',()=>{if(waitUntil(at)&&S.time>=at)go(point('plazaWest','噴水広場　西口',460,550))}],
        ['戻る',closePanel]]);
    }
    if(!a?.run)return EpisodeVisits.open(2,()=>launchAkane(null));
    launchAkane(a.run);
  }
  function plaza(){
    if(S.area!==0||S.x<433||S.x>487||S.y<410||S.y>650||!S.mio.fused||
       weekday(S.time)>4||S.time%1440<900||S.time%1440>=1080||S.akane?.done||S.akane?.run||open())return false;
    stop();launchAkane(null);return true;
  }
  function launchAkane(saved){
    choose(2);
    closePanel();
    enter(false);
    start(saved?structuredClone(saved):fresh(0,{away:!!S.mio.separated}));
  }
  function episodeOption(k){
    const b=EpisodeBooks[k],p=S.episodes?.[k],id=k-1;
    function launch(ch){
      closePanel();
      choose(k);
      enter(false);
      start(p?.run?structuredClone(p.run):fresh(ch,{played:true,withoutShiro:!S.mio.fused||S.mio.separated,known:S.stage[id]>0||!!p?.met,loveBefore:S.dates.includes(id),friendBefore:S.friends.includes(id)}));
    }
    if(p?.run&&[4,15,17].includes(k)&&S.mio.separated)return [b.name+'の話を再開',()=>dialog(b.full,'史郎が戻ってから再開しよう。',null,id)];
    if(p?.run)return [b.name+'の話を再開',()=>launch(0)];
    if(p?.follow!==undefined)return [k===10?'笑美と常世荘へ':'花壇の鍵を使う',()=>launch(p.follow)];
    if(k===29&&p?.done&&p.flags?.later&&p.flags.darkroom.left>0){
      return ['暗室の続き・後日談',()=>dialog(b.full,'広い枠　残り '+p.flags.darkroom.left+' 秒',[
        ['母と続きを焼く',()=>{
          const flags=structuredClone(p.flags);
          delete flags.later;delete flags.darkroom.later;
          p.run=fresh(12,flags);launch(12);
        }],['二人で過ごす',()=>launch(b.shots.length-1)],['戻る',()=>profile(id)]],id)];
    }
    if(k===5&&p?.done&&!p.geta)return ['賢二の下駄',()=>dialog('ひなた湯　番台','地下湯の忘れ物を番台で預かっている。',[
      ['番台へ向かう',()=>go(rockBath)],['戻る',closePanel]])];
    if(k===16&&p?.done)return ['静香の後日談',()=>dialog(b.full,'３号棟　別の日',[
      ...(!p.errand1?[['窓口で良太に会う',()=>launch(1)]]:[]),
      ...(!p.errand2?[['残り二戸を回る',()=>launch(2)]]:[]),
      ['二人で過ごす',()=>launch(b.shots.length-1)],['戻る',()=>profile(id)]],id)];
    if(p?.done)return [b.name+'の後日談',()=>dialog(b.full,b.title+(
      p.chiyo?' <br>千代も仲間になった。通常戦で空きがあれば加勢してくれます。':''),[
      ...(p.chiyo?[[p.rest?'千代に加勢を頼む':'千代に休んでもらう',()=>{p.rest=!p.rest;save();profile(id)}]]:[]),
      ['二人で過ごす',()=>launch(b.shots.length-1)],['イベント確認',()=>theatre(k)],['戻る',()=>profile(id)]],id)];
    if(p?.missed)return ['イベント確認',()=>theatre(k)];
    return [p?.reserved?'予約した回に出発':k===19?'砂場の掲示板':'もう一つの話',()=>EpisodeVisits.open(k,()=>launch(0))];
  }
  function underground(){
    const p=S.episodes?.[5];
    if(!p?.done)return;
    if(p.run)return episodeOption(5)[1]();
    dialog('ひなた湯　番台','地下二階　岩風呂',[
      ['岩風呂へ',()=>{p.run=fresh(16,{bath:true});episodeOption(5)[1]()}],
      ...(!p.geta?[['届いた下駄を預かる',()=>{p.geta=true;save();dialog('預かり札','三回忌の帰りに拾いました',[['北西のベンチへ',()=>{p.run=fresh(17,{geta:true});episodeOption(5)[1]()}],['あとで返す',closePanel]])}]]:[]),
      ['戻る',closePanel]]);
  }
  const soundScene=()=>open() && mode==='story' && isMio() && !paused && !step?.ms &&
    run?.frame?.music!=='quiet' ? step?.q : null;
  return {open,plaza,waypoint,phoneDue,arrive,underground,theatre,catalogue,episodeOption,direct,soundScene,attachBattle,finishBattle,resumeBattle,watching:()=>openingProof||((open()||mode==='combat')&&watching),
    option:()=>[S.akane?.pending?waypoint().name:S.akane?.done?'イベント確認':S.akane?.run?'茜の話を再開':S.akane?.reserved?'予約した回に出発':'もう一つの話',story]};
})();

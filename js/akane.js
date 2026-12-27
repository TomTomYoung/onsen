'use strict';
// The theatre never installs its state on S. Story checkpoints include the
// composition and camera so resuming a line never repeats an impact or reward.
const Akane = (() => {
  const root=el('akane'), chapters=AkaneStory;
  const $=s=>root.querySelector(s);
  const open=()=>!root.hidden;
  const direct=new URLSearchParams(location.search).get('events')==='akane';
  let previousMusic;
  let watching=false, auto=false, continuous=false, speed=1, mode='', paused=false;
  let run,step,prev,ctx,clock,raf,token=0,index=0,focus,seconds=0,history=[];
  const pad=n=>String(n).padStart(2,'0');
  const script=()=>chapters[run.ch].steps;
  const fresh=(ch=0,flags={})=>({ch,pos:0,flags,frame:{cam:[480,259,1],cast:{}}});
  const shortTitle=n=>n===18?'あたしと組んでくれる？':chapters[n].title;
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
  }
  function list(initial=0){
    clear();
    Music.scene('town');
    mode='list';
    root.innerHTML=`<section class="ak-list"><header><div><small>イベント確認　／　野中 茜</small>
      <h2>今度はあたしを倒してくれ</h2></div><button data-cmd="exit">${StartMenu.open()?"タイトルへ":"団地へ"}</button></header>
      <div class="ak-grid">${chapters.map((c,i)=>`<button data-pick="${i}"><b>${pad(i+1)}</b>${shortTitle(i)}</button>`).join('')}
      <button data-pick="23" class="ak-all">▶ 全23場面を自動再生</button></div>
      <div class="ak-note">場面を選んで再生　／　本編のセーブに影響しません　／　Ｓ 戻る</div></section>`;
    select(initial);
  }
  function theatre(){
    enter(true);
    list();
  }
  async function start(state){
    clear();
    mode='loading';
    const key=token;
    run=state;
    root.innerHTML='<div class="ak-loading">野中 茜　　読み込み中…</div>';
    try{await AkaneArt.load()}catch(err){
      if(key===token) root.innerHTML='<div class="ak-loading">画像を読み込めませんでした。 <button data-cmd="retry">再試行</button> <button data-cmd="back">戻る</button></div>';
      return;
    }
    if(key!==token)return;
    root.innerHTML=`<canvas width="960" height="456"></canvas>
      <div class="ak-head"><span></span><div>
      ${watching?'<button data-cmd="chain"></button><button data-cmd="start">最初へ</button>':''}
      <button data-cmd="rate"></button><button data-cmd="auto"></button><button data-cmd="pause"></button>
      <button data-cmd="back">${watching?'場面一覧':'中断'}</button></div></div>
      <div class="ak-dark" hidden>一時停止</div><section class="ak-foot" aria-live="polite"></section>`;
    ctx=$('canvas').getContext('2d');
    mode='story';
    bar();
    play();
    raf=requestAnimationFrame(tick);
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
    S.akane={reserved:true,run:structuredClone(run)};
    save();
  }
  function finish(){
    cancelAnimationFrame(raf);
    if(watching){
      if(continuous&&run.ch<chapters.length-1)return start(fresh(run.ch+1,run.flags));
      mode='done';
      $('.ak-foot').innerHTML=`<b>第${pad(run.ch+1)}場　${chapters[run.ch].title}　終</b>
        <div class="ak-actions">${run.ch<22?'<button data-cmd="next" data-pick="0">次の場面</button>':''}
        <button data-cmd="start" data-pick="1">もう一度</button><button data-cmd="back" data-pick="2">場面一覧</button></div>`;
      select(0);return;
    }
    if(run.ch<22)return start(fresh(run.ch+1,run.flags));
    const flags=run.flags;
    S.akane={done:true,flags};
    S.bonds[1]+=Number(!!flags.riverDone)+Number(!!flags.roofDone);
    close();refresh();
    dialog('野中 茜','今日も百食、売り切れました。……で、これは百一食目。<br>半分こしよ。<br><span class="label">ステータスで「挟み止め」「貫通砲」「ツバメキック」を装備できます。</span>',null,1);
  }
  function locate(label){
    const pos=script().findIndex(s=>s.label===label);
    if(pos===-1)throw Error('Unknown story jump '+label);
    run.pos=pos;
  }
  function play(){
    while(true){
      step=script()[run.pos];
      if(!step)return finish();
      if(step.label){run.pos++;continue}
      if(!step.to)break;
      const f=step.when;
      if(!f||(f[0]==='!'?!run.flags[f.slice(1)]:run.flags[f]))locate(step.to);
      else run.pos++;
    }
    prev=run.frame;
    const frame=run.frame={
      map:step.map||prev.map,place:step.place||prev.place,
      cam:step.cam||(step.map?[480,260,1.02]:prev.cam),
      music:step.music || prev.music || ([7,8,9,12,14,15,19,20].includes(run.ch+1)?'battle':
          [10,11,13,16,17,18,21,23].includes(run.ch+1)?'quiet':'town'),
      cast:AkaneArt.pose(step.map?{}:prev.cast,step.cast)
    };
    Music.scene(frame.music);
    if(step.map)prev=frame;
    clock=0;seconds=0;index=0;
    $('.ak-head span').textContent=pad(run.ch+1)+'　'+frame.place;
    if(step.sound)BattleSound.effect(step.sound,step.sound==='engine'?.23:.32);
    const foot=$('.ak-foot');
    foot.className='ak-foot';
    if(step.ms){
      foot.classList.add('ak-between');
      foot.innerHTML='<small>野中 茜　　'+pad(run.ch+1)+' / 23</small><div>'+frame.place+'</div>';
    }else if(step.options){
      foot.innerHTML='<b>'+step.body+'</b><div class="ak-actions">'+step.options.map(([s],i)=>'<button data-pick="'+i+'">'+s+'</button>').join('')+'</div>';
      select(0);
    }else if(step.film){
      foot.innerHTML='<b>鉄平　　左右で映像を送って、Ａで止める。</b><div class="ak-actions"><button data-cmd="rew">◀</button><input type="range" aria-label="映像の時刻" min="0" max="8" value="0" step=".1"><button data-cmd="fwd">▶</button><button data-cmd="freeze">止める</button></div>';
      $('input').oninput=e=>seek(+e.target.value);
    }else{
      const masked=['仮面の女','ロゼ・マスカラス'].includes(step.who)||step.who==='茜'&&['rose','run','kick','kneel'].includes(frame.cast.rose?.k);
      const portrait=masked?'<i class="ak-face"></i>':step.who==='茜'?face(1,106):'';
      foot.innerHTML='<button class="ak-line" data-cmd="advance">'+portrait+'<span><b></b><span class="ak-text"></span></span><em>Ａ ▼</em></button>';
      if(masked)$('.ak-face').style.backgroundImage='url("'+asset('akRose')+'")';
      $('.ak-line b').textContent=step.who.replaceAll('悠介',Commands.heroName());
      $('.ak-text').textContent=step.body.replaceAll('悠介',Commands.heroName());
    }
    if(!step.ms)checkpoint();
    draw();
  }
  function seek(v){
    seconds=clamp(v,0,8);$('input').value=seconds;
    $('.ak-foot b').textContent='鉄平　　左右で映像を送って、Ａで止める。';
    draw();
  }
  function advance(n=index){
    if(mode!=='story'||paused)return;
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
    if(flag)run.flags[flag]=true;
    if(target)locate(target);else run.pos++;
    play();
  }
  function draw(){
    AkaneArt.draw(ctx,run.frame,prev,step,step.ms?Math.min(1,clock/step.ms):1,performance.now(),seconds);
  }
  let lastTime=0;
  function tick(t){
    if(mode!=='story')return;
    raf=requestAnimationFrame(tick);
    const dt=Math.min(90,t-lastTime);
    lastTime=t;
    if(paused||document.hidden)return;
    clock+=dt*speed;
    const autoplay=auto&&(watching||!step.options&&!step.film);
    if(step.film&&autoplay)seek(Math.min(5.8,clock/1000));
    else draw();
    if(step.ms){
      if(clock>=step.ms)advance();
    }else if(autoplay&&clock>(step.film?6700:step.options?1850:Math.max(1900,950+step.body.length*100)))advance();
  }
  function pick(i){
    if(mode==='list'){
      auto=continuous=i===23;
      return start(fresh(i===23?0:i));
    }
    if(mode==='story')advance(i);
  }
  function back(){
    if(!watching||mode==='list')return close();
    list(run.ch);
  }
  function cmd(c){
    switch(c){
      case 'exit':case 'back':return back();
      case 'start':return start(fresh(run.ch));
      case 'next':return start(fresh(run.ch+1,run.flags));
      case 'retry':return start(run);
      case 'pause':paused=!paused;Music.scene(paused?'quiet':run.frame.music);break;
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
    if(b?.dataset.cmd)return cmd(b.dataset.cmd);
    if(b?.hasAttribute('data-pick'))return pick(+b.dataset.pick);
    if(mode==='story'&&e.target===ctx.canvas&&!step.options&&!step.film)advance();
  });
  root.addEventListener('pointermove',e=>{
    const b=e.target.closest('[data-pick]');
    if(b&&(e.movementX||e.movementY))select([...root.querySelectorAll('[data-pick]')].indexOf(b));
  });
  addEventListener('keydown',e=>{
    if(!open()||e.metaKey||e.ctrlKey||e.altKey)return;
    e.stopImmediatePropagation();e.preventDefault();
    const k=e.key.toLowerCase();
    if(e.repeat&&!k.startsWith('arrow'))return;
    if(['s','escape','x'].includes(k))return back();
    if(mode==='loading')return;
    if(k==='v')return Music.toggle();
    if(mode==='story'&&k===' ')return cmd('pause');
    if(paused)return;
    if(mode==='story'&&k==='backspace'&&watching&&history.length){
      auto=false;bar();run=history.pop();return play();
    }
    const d={arrowleft:-1,arrowright:1,arrowdown:mode==='list'?3:1,arrowup:mode==='list'?-3:-1,tab:1}[k];
    if(d)return mode==='story'&&step.film?seek(seconds+d*.5):select(index+d);
    if(['a','z','enter',' '].includes(k)){
      if(mode==='done')return root.querySelectorAll('[data-pick]')[index]?.click();
      return pick(index);
    }
  },true);
  function story(){
    const a=S.akane;
    if(a?.done)return theatre();
    if(!a?.reserved){
      if(Party.has(1))return dialog('野中 茜','仕込みの間はいったん同行を外して、うちの工房に寄ってね。',[['戻る',()=>profile(1)]],1);
      let t=S.time;
      for(;t<S.time+8*1440;t++){
        const p=lifeAt(1,t);
        if(p.label==='屋台の仕込み'&&!p.moving&&p.area===11)break;
      }
      if(t!==S.time||S.area!==11||!reachable(lifeAt(1),90)){
        return dialog('野中 茜','お祭りの屋台、手伝ってくれない？　仕込みの時間に、うちの工房に来てよ。<br>'+dayLabel(t)+'　'+fmt(t)+'　１号棟102号室',
          [['仕込みに会いに行く',()=>{if(waitUntil(t))go(home(residents[1]))},'primary'],['戻る',closePanel]],1);
      }
      return dialog('野中 茜','祭りの初日、四時に荷捌き場ね。ソース運ぶの手伝ってくれる？',
        [['手伝う',()=>{S.akane={reserved:true};save();story()},'primary'],['また今度',closePanel]],1);
    }
    if(!S.mio.fused)return dialog('野中 茜','祭りの手伝いは予約済み。先にひなた湯の裏山を調べよう。',null,1);
    closePanel();
    enter(false);
    start(a.run?structuredClone(a.run):fresh(0,{away:!!S.mio.separated}));
  }
  return {open,theatre,direct,watching:()=>open()&&watching,
    option:()=>[S.akane?.done?'イベント確認':S.akane?.run?'茜の話を再開':'もう一つの話',story]};
})();

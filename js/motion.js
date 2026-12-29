'use strict';
const MotionGallery=(()=>{
  const $=id=>document.getElementById(id),stage=$('stage'),ctx=stage.getContext('2d');
  const {cast,allies,enemies,actions,record}=MotionSim;
  const svg={
    pause:'M8 5v14M16 5v14',play:'M7 4l12 8-12 8z',rewind:'M3 4v6h6M4 10a8 8 0 1 1 2 8',
    back:'M5 5v14M18 5 8 12l10 7z',forward:'M19 5v14M6 5l10 7-10 7z',
    loop:'M4 12V9a3 3 0 0 1 3-3h13m-4-4 4 4-4 4m4 2v3a3 3 0 0 1-3 3H4m4-4-4 4 4 4',
    full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',exit:'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6',
    mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',loud:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='pause'?4:2)+'"><path d="'+svg[k]+'"/></svg>';
  const compact=matchMedia('(max-width:850px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current,clip,route,choices=[],tab='ally',weapon='bare',playing=false,loop=true,sound=false,time=0,last=0,background=0;
  const textures=[],styleNames=['ひなた湯','露天風呂','方眼'];
  let artMode=false,compare=false,drawings=[],mate,otherDamage;
  const trialRules=new Map([['',null]]);
  const primaryDamage=q=>{
    const main=EnemyGroup.lead(q.f);
    return main.max-main.hp;
  };
  const asset=name=>window.ON_ART?.[name]||'assets/'+name+'.webp';
  function makeBackground(k){
    const tile=document.createElement('canvas');tile.width=1080;tile.height=462;
    const c=tile.getContext('2d');c.imageSmoothingEnabled=false;
    if(!k){
      // Reuse the mural and tile floor, without placing the actors in the bath.
      c.drawImage(art.baths,0,0,1254,229,0,0,1080,194);
      for(let i=0;i<10;i++){
        c.save();c.translate(i*108+(i%2?108:0),194);if(i%2)c.scale(-1,1);
        c.drawImage(art.baths,206,230,128,300,0,0,108,268);c.restore();
      }
      const shade=c.createLinearGradient(0,194,0,452);
      shade.addColorStop(0,'#38213955');shade.addColorStop(.15,'#38213916');shade.addColorStop(1,'#38162b44');
      c.fillStyle=shade;c.fillRect(0,194,1080,268);
    }else if(k===1){
      c.drawImage(art.dryPool,0,0,1080,462);
    }else{
      c.fillStyle='#182539';c.fillRect(0,0,1080,462);
      c.fillStyle='#25384b';
      for(let x=12;x<1080;x+=24)c.fillRect(x,0,1,462);
      for(let y=21;y<462;y+=24)c.fillRect(0,y,1080,1);
      c.fillStyle='#466879';c.fillRect(0,357,1080,1);
    }
    return tile;
  }
  function portrait(a){
    const tile=document.createElement('canvas'),c=tile.getContext('2d');
    tile.width=96;tile.height=92;c.imageSmoothingEnabled=false;
    if(a.group==='ally'){
      if(a.id===-2)BattleArt.draw(c,'pal',48,87,79);
      else BattleArt.actor(c,a.id,48,89,false,0,false,0,95);
    }else if(a.species!=null)MountainArt.foe(c,a.species,48,88,0,81/MountainArt.width[a.species]);
    else if(a.key==='boss'){c.scale(.36,.36);BattleArt.foe(c,'boss',134,222,0);}
    else if(a.key==='slime')BattleArt.draw(c,'swollen',48,83,84);
    else BattleArt.draw(c,a.key==='giant'?'control':a.key,48,88,{punk:72,invader:76}[a.key]||82);
    return tile;
  }
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
  const strikes=a=>a.group!=='ally'?[]:Weapons.all
    .map(w=>AttackArt.details(a,w.id)).filter(Boolean);
  const faces=new Map(),tokens=new Map();
  function roster(){
    document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===tab));
    const needle=norm($('search').value),box=$('roster');
    choices=(tab==='ally'?allies:enemies).filter(a=>tokens.get(a).includes(needle));
    box.replaceChildren();
    for(const a of choices){
      const b=document.createElement('button'),name=document.createElement('span');
      b.dataset.unit=a.code;b.className=tab;b.title=b.ariaLabel=a.name;name.textContent=a.first;
      b.append(faces.get(a),name);
      b.onclick=()=>{openRoster(false);pick(a)};
      box.append(b);
    }
    if(!choices.length)box.innerHTML='<div class="empty">該当する人物がいません</div>';
    $('next').disabled=$('previous').disabled=!choices.length;
    highlight();
  }
  function highlight(){
    const node=$('roster');
    for(const b of node.children){
      if(!b.dataset.unit)continue;
      const on=b.dataset.unit===current?.code;
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
      if(on){
        const r=b.getBoundingClientRect(),p=node.getBoundingClientRect();
        if(r.left<p.left)node.scrollLeft+=r.left-p.left;
        if(r.right>p.right)node.scrollLeft+=r.right-p.right;
        if(r.top<p.top)node.scrollTop+=r.top-p.top-1;
        if(r.bottom>p.bottom)node.scrollTop+=r.bottom-p.bottom+1;
      }
    }
  }
  function openRoster(open){
    $('roster').classList.toggle('open',open);
    $('expand').setAttribute('aria-expanded',open);
    $('expand').textContent=open?'閉じる':'一覧';
  }
  function switchGroup(k){
    if(tab===k)return;
    tab=k;$('search').value='';openRoster(false);roster();
    pick(choices[0],k==='enemy'?'skill':'act');
  }
  function cycle(n){
    if(!choices.length)return;
    const at=choices.indexOf(current);
    openRoster(false);pick(choices[at<0?0:(at+n+choices.length)%choices.length]);
  }
  function orderWeapons(){
    const buttons=Array.from($('weapons').children);
    const groups=$('order').value==='attribute'?Object.keys(WeaponRules.attributes):WeaponMotion.all;
    const group=id=>$('order').value==='attribute'?WeaponRules.of(id).attribute:WeaponMotion.of(id);
    const rank=b=>groups.indexOf(group(b.dataset.weapon))*Weapons.all.length+Number(b.dataset.index);
    $('weapons').append(...buttons.sort((a,b)=>rank(a)-rank(b)));
  }
  function weaponMenu(){
    for(const [id,label] of Object.entries(WeaponRules.attributes)){
      if(id==='neutral')continue;
      for(const [key,name,rate] of [['weak','弱点',150],['resist','耐性',50]]){
        const value=key+'='+id;
        trialRules.set(value,{[id]:rate});
        $('affinity').add(new Option(label+name+' ×'+rate/100,value));
      }
    }
    const picker=$('actList');
    picker.add(new Option('実演する人物と動作を選ぶ',''));
    for(const f of WeaponCatalog.families){
      picker.add(new Option(f.code+'　'+f.name+' ・ '+allies[f.actor].first,f.code));
    }
    function demonstrate(f,id=f.base) {
      $('search').value='';tab='ally';roster();weapon=id;mate=null;
      compare=false;artMode=false;pick(allies[f.actor],'act');
    }
    picker.onchange=()=>{const f=WeaponCatalog.families.find(f=>f.code===picker.value);if(f)demonstrate(f)};
    for(const dir of [-1,1])$(dir===1?'nextAct':'prevAct').onclick=()=>{
      const seq=WeaponCatalog.families;
      const i=seq.findIndex(f=>f.code===picker.value);
      demonstrate(seq[i<0?(dir===1?0:seq.length-1):(i+dir+seq.length)%seq.length]);
    };
    const holder=$('weapons');
    for(const id of WeaponMotion.all.flatMap(f=>f.members)){
      const w=Weapons.byId[id];
      const b=document.createElement('button'),c=document.createElement('canvas');
      b.dataset.index=holder.children.length;
      b.dataset.weapon=w.id;b.title=WeaponMotion.of(w.id).name+'　'+w.desc;
      c.width=c.height=48;WeaponArt.icon(c,w.id);
      const title=document.createElement('span'),type=document.createElement('small');
      title.textContent=w.name;type.textContent=(w.trial?'試作・':'')+WeaponRules.label(w.id);
      title.append(type);b.append(c,title);
      b.onclick=()=>{
        if(w.trial && current.id!==w.actorId)return demonstrate(WeaponMotion.of(id),id);
        const keep=clip.move.key==='act'&&WeaponMotion.same(weapon,w.id);
        if(keep&&w.id===mate)mate=weapon;
        weapon=w.id;pick(current,'act',keep);
      };
      holder.append(b);
    }
  }
  function pick(a,preferred,keep=false){
    BattleSound.stop();
    const query=norm($('search').value);
    const strike=!preferred&&query&&strikes(a).find(v=>norm(v.move).includes(query));
    if(strike)weapon=strike.weapon;
    const entry=Weapons.byId[weapon];
    if(entry?.trial&&entry.actorId!==a.id)weapon='bare';
    const moves=actions(a,weapon);
    const match=query&&moves.find(v=>norm(v.name).includes(query)||(v.key==='act'&&strike));
    const key=preferred||match?.key||clip?.move.key;
    const pickMove=moves.find(v=>v.key===key)||moves.find(v=>v.key==='skill');
    current=a;
    clip=record(a,pickMove.key,weapon,trialRules.get($('affinity').value));
    const {move,impact}=clip;
    $('name').textContent=a.name;
    $('name').classList.toggle('long',a.name.length>=7);
    $('code').textContent=a.code.toUpperCase();
    $('role').textContent=a.group==='enemy'?(a.species!=null?'裏山':'団地・物語'):a.role==='hero'?'用務員':a.role==='giant'?'仲間':'固有技　'+skills[a.skill][0];
    $('motion').textContent=move.name;
    const normal=move.key==='act'&&a.group==='ally';
    const artMove=normal&&AttackArt.details(a,weapon);
    const family=WeaponMotion.of(weapon);
    const others=family.members.filter(id=>id!==weapon&&(!WeaponCatalog.trial(id)||Weapons.byId[id].actorId===a.id));
    const hasMotion=normal&&family.code&&!!artMove;
    $('actList').value=hasMotion?family.code:'';
    $('rehearse').hidden=!hasMotion||!!window.ON_ART;
    if(hasMotion) $('rehearse').href='./index.html?rehearse='+encodeURIComponent(weapon)+'&performer='+a.code;
    $('gesture').textContent=hasMotion?family.stance+' '+family.cue:normal&&family.code?
       'この人物は簡易表示です。上の一覧から全身原画のある人物を選べます。':'';
    $('gesture').hidden=!$('gesture').textContent;
    mate=normal&&(others.includes(mate)?mate:others[0]);
    $('attribute').textContent=WeaponRules.label(weapon);
    $('partner').hidden=!mate;
    $('stock').replaceChildren(...others.map(id=>new Option(Weapons.byId[id].name,id)));
    if(mate)$('stock').value=mate;
    $('family').textContent=family.name;
    $('compare').hidden=!mate;
    const support=normal&&WeaponCatalog.support.has(weapon);
    $('description').textContent=artMove?(WeaponCatalog.trial(weapon)?'試作　':'')+artMove.move+'　全身25コマ　'+(artMove.launch!=null?(artMove.launch/60).toFixed(2)+'秒 発射　':'')+(artMove.contact/60).toFixed(2)+'秒 '+(support?'発動':'命中'):
      normal?Weapons.byId[weapon].name+'　'+Weapons.byId[weapon].desc:move.desc;
    const cost=support?WeaponCatalog.assists[weapon]:move.cost?'気合 −'+move.cost:move.key==='guard'?'気合 ＋2':move.command==='act'?'気合 ＋'+WeaponRules.of(weapon).gain:'';
    $('cost').textContent=[move.range?'射程 '+move.range:'',cost].filter(Boolean).join('　');
    $('cost').hidden=!$('cost').textContent;
    $('moves').replaceChildren();
    for(const m of moves){
      const b=document.createElement('button');b.dataset.action=m.key;
      b.classList.toggle('on',move.key===m.key);b.classList.toggle('long',m.name.length>=6);
      b.setAttribute('aria-pressed',move.key===m.key);b.textContent=m.name;
      b.title=m.desc;b.onclick=()=>pick(a,m.key);
      $('moves').append(b);
    }
    $('equipment').hidden=!(move.key==='act'&&a.group==='ally');
    for(const b of $('weapons').children){
      const item=Weapons.byId[b.dataset.weapon];
      b.hidden=!!item.trial && item.actorId!==a.id;
      b.classList.toggle('on',b.dataset.weapon===weapon);
      b.classList.toggle('related',others.includes(b.dataset.weapon));
      b.setAttribute('aria-pressed',b.dataset.weapon===weapon);
    }
    const list=$('weapons'),picked=list.querySelector('.on');
    if(normal && picked){
      const y=picked.getBoundingClientRect().top-list.getBoundingClientRect().top;
      if(y<0||y+picked.offsetHeight>list.clientHeight)list.scrollTop+=y-(list.clientHeight-picked.offsetHeight)/2;
    }
    $('hit').textContent=({命中:'命中へ',回避:'回避へ',弾く:'弾く瞬間',防ぐ:'防ぐ瞬間'})[impact.label]||'発動へ';
    $('seek').max=clip.duration;$('seek').step=10;
    $('pins').replaceChildren();
    for(const m of clip.marks.filter(m=>m===impact||m.label==='反撃命中'||m.label==='命中'||m.label==='発射')){
      const tag=document.createElement('i');tag.title=m.label;tag.dataset.label=m.label;tag.style.left=m.time/clip.duration*100+'%';$('pins').append(tag);
    }
    // Map each drawing to its first actual simulation sample, including
    // rounding at contact and the 370 ms lead-in used by the viewer.
    drawings=[];
    if(artMove)for(const f of clip.frames){
      const pose=AttackArt.sample(f.action);
      if(pose && pose.frame===drawings.length)drawings.push(f.time);
    }
    setView(artMode && (drawings.length>0||!!(compare&&mate)),compare);
    highlight();
    time=keep?Math.min(time,clip.duration):reduced.matches?impact.time:0;
    play(keep?playing:!reduced.matches);paint();
  }
  function setView(on,pair=false){
    artMode=on;
    compare=!!(on&&pair&&mate);
    $('compare').setAttribute('aria-pressed',compare);
    $('compare').textContent=compare?(drawings.length?'１人表示':'戦闘に戻る'):'並べて比較';
    $('drawings').hidden=!drawings.length;
    $('drawings').setAttribute('aria-pressed',on);
    $('drawings').textContent=on?'戦闘に戻る':'原画';
    $('drawings').title=on?'相手とエフェクトを表示する':'全身原画を一枚ずつ確認する';
    $('bg').hidden=on;
    const {a,move}=clip;
    const normal=!clip.hostile&&move.key==='act';
    route='#'+a.code+'/'+move.key+(normal?'/'+weapon:'')+(compare?'/compare':on?'/art':'');
    if(normal){
      const trial=$('affinity').value,params=new URLSearchParams(trial);
      const damage=primaryDamage(clip);
      if(compare){
        // Only the damage readout needs the other weapon's combat result.
        // Both figures share the exact same drawing index and pose clock.
        otherDamage=primaryDamage(record(a,'act',mate,trialRules.get(trial)));
        if($('stock').selectedIndex>0)params.set('vs',mate);
      }
      $('damage').textContent=WeaponCatalog.support.has(weapon)?'補助':compare?damage+' ／ '+otherDamage:damage;
      if(params.size)route+='?'+params;
    }
    try{history.replaceState(null,'',route)}catch{}
  }
  function loadRoute(){
    const [path,query]=location.hash.slice(1).split('?');
    const [code,key,w,view]=path.split('/');
    const params=new URLSearchParams(query);
    mate=params.get('vs');
    const type=params.has('weak')?'weak':'resist',trial=type+'='+params.get(type);
    $('affinity').value=trialRules.has(trial)?trial:'';
    compare=view==='compare';
    artMode=compare||view==='art';
    const a=cast.find(v=>v.code===code)||allies[1];tab=a.group;
    weapon=Weapons.all.some(item=>item.id===w)?w:'bare';
    $('search').value='';roster();pick(a,key||(!code?'cover':'skill'));
  }
  function phase(f){
    const a=f.action;
    if(a){
      const pose=AttackArt.sample(a);
      if(pose){
        const phase=a.hits?.findIndex(t=>a.elapsed>=t&&a.elapsed<t+70)??-1;
        const label=phase>=0?'命中 '+(phase+1)+'撃目':a.hits&&a.struck&&a.elapsed<a.hits.at(-1)?'連撃':
          a.pull&&a.struck&&a.elapsed<a.pull?'吸着':a.pulled&&a.elapsed<a.pull+160?'引き抜き':
          a.elapsed>=a.contact+a.hold?'戻り':a.struck?clip.impact.label:
          a.launch!=null?(a.elapsed<a.launch?'構え':'発射'):WeaponCatalog.support.has(a.weapon)?'準備':'踏み込み';
        return label+'　'+(pose.frame+1)+'/25';
      }
      if(a.elapsed>a.contact+a.hold)return '戻り';
      if(a.struck)return a.counter?'反撃命中':clip.impact.label;
      return a.counter?'反撃':a.projectile||a.special?'飛翔':'踏み込み';
    }
    if(clip.reactive&&time>=clip.impact.time&&time<clip.impact.time+920)return clip.move.name;
    if(f.aim){
      if(clip.move.key==='cover'){
        const u=f.units.find(x=>x.cover);
        return !u?'予告':u.path.length?'移動':AttackLine.first(f,f.enemy,f.units[f.aim.slot])?'射線を遮断':'構え';
      }
      return f.aim.smash?'地点予告':f.aim.heavy?'大技予告':'予告';
    }
    if(time<clip.impact.time)return '構え';
    if(clip.marks.at(-1).label==='戻り'&&time>=clip.marks.at(-1).time)return '終了';
    if(time>clip.impact.time+910)return '終了';
    if(clip.move.key==='cover')return '弾いた';
    return clip.impact.label===clip.move.name?'発動':clip.impact.label;
  }
  const drawingIndex=()=>Math.max(0,drawings.findLastIndex(t=>t<=Math.round(time/10)*10));
  function step(direction){
    if(!artMode||!drawings.length)return seek(time+direction*10);
    const i=clamp(drawingIndex()+direction,0,drawings.length-1);
    seek(drawings[i]);
  }
  function paint(){
    const f=clip.frames[Math.round(time/10)];
    const a=clip.a;
    const large=a.key==='giant'||a.key==='boss'||a.species>=20;
    const scale=clip.move.key==='smash'?1.42:large?1.55:clip.wide||clip.hostile?1.97:2.28;
    ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
    if(artMode){
      const i=drawingIndex(),pose=AttackArt.lookup(a,weapon);
      ctx.fillStyle='#27384e';ctx.fillRect(0,0,1080,462);
      if(compare){
        // One clock, one source cell. Foot lines are identical on both sides.
        ctx.fillStyle='#1e3046';ctx.fillRect(540,0,540,462);
        ctx.fillStyle='#50657d';ctx.fillRect(0,374,1080,2);ctx.fillRect(539,0,2,462);
        ctx.save();ctx.font='bold 30px sans-serif';ctx.textAlign='center';
        for(const [n,item] of [weapon,mate].entries()){
          const x=270+n*540;
          if(drawings.length)AttackArt.cell(ctx,pose,i,x-180,62,384,336,item);
          else{
            // Hold the camera at the feet. Only substitute equipment on
            // a copy of this snapshot; never advance a second simulation.
            const u={...f.units[0],trialWeapon:item};
            const action=f.action&&{...f.action,weapon:item,dx:0,dy:0};
            ctx.save();ctx.translate(x-33,374);ctx.scale(3,3);ctx.translate(-u.x,-u.y);
            BattleView.drawMotion(ctx,{...f,units:[u],action,fx:[]},true);
            ctx.restore();
          }
          ctx.fillStyle=n?'#f8dfab':'#a5ffec';
          const value=n?otherDamage:primaryDamage(clip);
          ctx.fillText(Weapons.byId[item].name+'　'+WeaponRules.label(item)+'　'+value,x,431);
        }
        ctx.restore();
      }else{
        ctx.fillStyle='#50657d';ctx.fillRect(0,424,1080,1);
        AttackArt.cell(ctx,pose,i,300,8,512,448,weapon);
      }
      if(drawings.length){
        const move=AttackData[pose],tick=move.starts[i];
        const hit=tick===move.contact||move.hits?.includes(tick);
        $('phase').textContent=(tick===move.launch?'発射':hit?(WeaponCatalog.support.has(weapon)?'発動':'命中'):'原画')+'　'+(i+1)+'/'+drawings.length;
      }else $('phase').textContent=phase(f)+'　簡易表示';
    }else{
      ctx.drawImage(textures[background]??=makeBackground(background),0,0);
      ctx.save();ctx.translate(540,clip.move.key==='smash'?312:357);ctx.scale(scale,scale);ctx.translate(-480,-257);
      BattleView.drawMotion(ctx,f,clip.solo);
      ctx.restore();
      $('phase').textContent=phase(f);
    }
    $('seek').value=time;$('seek').style.setProperty('--pc',(time/clip.duration*100)+'%');
    $('time').textContent=(time/1000).toFixed(2)+' / '+(clip.duration/1000).toFixed(2)+' s';
  }
  function play(on){
    playing=on;last=performance.now();
    $('play').innerHTML=icon(on?'pause':'play');$('play').ariaLabel=on?'一時停止':'再生';
    if(!on)BattleSound.stop();
  }
  function seek(target){
    play(false);time=clamp(Math.round(target/10)*10,0,clip.duration);paint();
  }
  function toggle(){
    if(!playing&&time>=clip.duration)time=0;
    play(!playing);paint();
  }
  function tick(now){
    if(playing&&!document.hidden){
      const prev=time;
      time+=clamp(now-last,0,100)*Number($('speed').value);
      if(sound)for(const e of clip.events)if(e.time>prev&&e.time<=time)BattleSound[e.fn](...e.args);
      if(time>=clip.duration){
        if(loop)time=0;
        else{time=clip.duration;play(false)}
      }
      paint();
    }
    last=now;
    requestAnimationFrame(tick);
  }
  function expand(){
    const root=$('player');
    if(document.fullscreenElement)document.exitFullscreen();
    else if(root.classList.contains('expanded'))root.classList.remove('expanded');
    else if(root.requestFullscreen)root.requestFullscreen().catch(()=>{root.classList.add('expanded');sizeIcon()});
    else root.classList.add('expanded');
    sizeIcon();
  }
  function sizeIcon(){
    const full=document.fullscreenElement||$('player').classList.contains('expanded');
    $('full').innerHTML=icon(full?'exit':'full');$('full').ariaLabel=full?'拡大を解除':'拡大表示';
  }
  function wire(){
    window.addEventListener('resize',highlight);
    for(const id of ['rewind','back','forward','loop','full'])$(id).innerHTML=icon(id);
    $('sound').firstElementChild.innerHTML=icon('mute');
    $('sound').onclick=()=>{
      sound=!sound;if(!sound)BattleSound.stop();
      $('sound').firstElementChild.innerHTML=icon(sound?'loud':'mute');
      $('sound').lastElementChild.textContent=sound?'入':'切';
      $('sound').setAttribute('aria-pressed',sound);
    };
    $('search').oninput=()=>{if(compact.matches)openRoster(!!$('search').value);roster()};
    $('search').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&choices.length){openRoster(false);pick(choices[0]);$('search').blur()}};
    $('expand').onclick=()=>{openRoster(!$('roster').classList.contains('open'));highlight()};
    document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>switchGroup(b.dataset.group));
    $('previous').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1);
    $('seek').oninput=e=>seek(Number(e.target.value));
    $('stock').onchange=()=>{mate=$('stock').value;setView(true,true);paint()};
    $('affinity').onchange=()=>pick(current,'act',true);
    $('order').onchange=orderWeapons;
    $('compare').onclick=()=>{setView(!compare||drawings.length>0,!compare);paint()};
    $('drawings').onclick=()=>{setView(!artMode);paint()};
    $('bg').onclick=()=>{
      background=(background+1)%styleNames.length;$('bg').textContent='背景　'+styleNames[background];paint();
    };
    stage.onclick=$('play').onclick=toggle;
    $('back').onclick=()=>step(-1);$('forward').onclick=()=>step(1);
    $('hit').onclick=()=>seek(clip.impact.time);
    $('rewind').onclick=()=>{time=0;play(true);paint()};
    $('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',loop)};
    $('full').onclick=expand;
    document.addEventListener('fullscreenchange',sizeIcon);
    document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)BattleSound.stop()});
    window.addEventListener('hashchange',loadRoute);
    let notice;
    $('link').onclick=async()=>{
      const link='https://tomtomyoung.github.io/onsen/motion.html'+route;
      try{await navigator.clipboard.writeText(link);$('link').textContent='リンクをコピーしました'}
      catch{window.prompt('この動きのリンク',link)}
      clearTimeout(notice);notice=setTimeout(()=>$('link').textContent='この動きのリンクをコピー',1800);
    };
    window.addEventListener('keydown',e=>{
      if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
      const key=e.key.toLowerCase();
      const action=({' ':toggle,arrowleft:$('back').onclick,arrowright:$('forward').onclick,
        arrowup:()=>cycle(-1),arrowdown:()=>cycle(1),h:$('hit').onclick,home:$('rewind').onclick,l:$('loop').onclick,f:expand,
        escape:()=>{$('player').classList.remove('expanded');sizeIcon()}})[key];
      if(typeof action==='function'){e.preventDefault();action()}
    });
  }
  async function start(){
    try{
      await Promise.all(['akD','battleCast','battleReady','partyAttacks', ...WeaponAttacks.map(clip=>clip.sheet),...MotionClips.assets,'baths','battleFoes','ridgeFoes','dryPool'].map(async name=>{
        const img=new Image();img.src=asset(name);await img.decode();art[name]=img;
      }));
      if(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}));
      for(const a of cast){
        faces.set(a,portrait(a));
        tokens.set(a,norm([a.name,a.code,...strikes(a).map(v=>v.move),...actions(a).map(m=>m.name)].join(' ')));
      }
      wire();weaponMenu();loadRoute();$('loading').hidden=true;
      requestAnimationFrame(tick);
    }catch(e){
      $('loading').textContent='読み込めませんでした。ページを再読み込みしてください。';
      throw e;
    }
  }
  start();
  return {get current(){return clip},get position(){return time},get playing(){return playing}};
})();

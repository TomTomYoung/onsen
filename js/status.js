'use strict';
// A single title screen owns the new-game action. Menus can return here without
// changing the current game, including a live fight or a partially read line.
const StartMenu = (() => {
  const layer = el('restart');
  let mode, index, previous, fromTitle;
  const open = () => !layer.hidden;
  function show(screen = 'title') {
    if (!field || open()) return;
    previous = document.activeElement;
    Landline.ring(false);
    keys = {};
    MioField.release();
    Battle.release();
    layer.hidden = false;
    fromTitle = screen === 'title';
    render(screen);
  }
  function record() {
    const q = S.mio.run;
    const point = q?.after === 'ring' ? '勤務初日　管理室' : q?.after === 'meet' ? '澪からの電話' :
      q ? MioField.task() : S.mio.at ? Mio.scenePlace() || '澪の話' : objective().label;
    const time = q && !q.freeStarted && !S.mio.joined ? '早朝' : fmt(S.time);
    return `<div class="launch-record"><b>${Commands.heroName()}　Lv.${level()}</b>　　${dayLabel(S.time)}　${time}　　依頼 ${S.done} 件解決<br>${point}</div>`;
  }
  function render(screen) {
    mode = screen;
    index = 0;
    const first = mode === 'first', confirm = mode === 'confirm';
    const art = `<div class="launch-art"><strong>湯けむり団地</strong><span>第一話　ひなた湯を救え！</span></div>`;
    const body = confirm
      ? `<h2>最初から始めますか？</h2><p>今の記録を上書きします。<br>進行、名前、技の配置は元に戻せません。</p>`
      : first ? '<h2>勤務初日　早朝</h2>' : '<h2>冒険の記録</h2>' + record();
    const choices = first
      ? '<button class="choice sel" id="q-begin">最初から</button>'
      : `<button class="choice sel" data-return>${confirm?'やめる':'つづきから'}</button>
         <button class="choice" data-reset>${confirm?'記録を上書きして開始':'最初から'}</button>`;
    layer.innerHTML = `<section class="launch-panel ${mode}">${art}${body}
      <div class="launch-actions">${choices}</div>
      <div class="launch-help">${first ? 'Ａ　決定' : '← →　選択　　 Ａ　決定　　 Ｓ　戻る'}</div></section>`;
    layer.querySelectorAll('button').forEach((button,i) => {
      button.setAttribute('aria-label', button.textContent);
      button.onpointermove = e => { if (e.movementX || e.movementY) pick(i); };
      button.onclick = () => {
        if (first) { hide(); MioField.begin(); }
        else if (i === 0) back(!confirm);
        else if (confirm) reset();
        else render('confirm');
      };
    });
    layer.focus({preventScroll:true});
  }
  function pick(i) {
    const buttons = layer.querySelectorAll('button');
    index = (i + buttons.length) % buttons.length;
    buttons.forEach((b,j) => b.classList.toggle('sel', j === index));
  }
  function hide() {
    layer.hidden = true;
    layer.replaceChildren();
    if (previous?.isConnected) previous.focus({preventScroll:true});
  }
  function back(resume = false) {
    if (mode === 'first') return;
    if (mode === 'confirm' && fromTitle) return render('title');
    hide();
    if (resume) {
      if (StatusMenu.open()) StatusMenu.close();
      if (el('overlay').querySelector('.main-menu')) closePanel();
    }
    const q = S.mio.run;
    if (q?.step === 'ring' && !q.talk.length && !Landline.ready) Landline.arm();
  }
  function reset() {
    hide();
    if (StatusMenu.open()) StatusMenu.close();
    Battle.reset();
    Mio.reset();
    MioField.reset();
    stop();
    clearTimeout(timer);
    el('toast').hidden = true;
    S = newState();
    look = 1;
    stepCount = 0;
    closePanel();
    field.populate();
    Mio.resume();
    MioField.begin();
    save();
  }
  function key(k) {
    if (['Escape','s','x'].includes(k)) return back();
    if (k === 'n' && mode === 'title') return render('confirm');
    if (k === 'Tab' || k.startsWith('Arrow')) return pick(index+1);
    if (['a','Enter','z',' '].includes(k)) layer.querySelectorAll('button')[index].click();
  }
  return {open, show, key};
})();

const StatusMenu = (() => {
  const panel = el('status');
  let team, actor, slot, choice, editing, previous, records;
  const open = () => !panel.hidden || StartMenu.open();
  function party() {
    if (fight) return fight.units;
    const q = S.mio.run;
    const members = [{role:'hero',id:-1,name:Commands.heroName(),hp:q?.hp ?? S.hp,
      max:q?.max ?? maxHP(),mp:q?.energy ?? S.mp,ms:q?2070:2100}];
    for (const id of q ? Party.story(q) : Party.ids())
      members.push({role:'friend',id,name:residents[id].first,hp:q?36:40,max:q?36:40,mp:6,ms:q?3180:2820});
    if (!q && Party.giant()) members.push({role:'giant',id:-2,name:'巨人',hp:48,max:48,mp:6,ms:3220});
    return members;
  }
  function show() {
    if (open() || !field || fight?.result) return;
    previous = document.activeElement;
    Landline.ring(false);
    keys = {};
    MioField.release();
    Battle.release();
    team = party();
    actor = fight?.focus ?? 0;
    slot = 0;
    records = editing = false;
    panel.hidden = false;
    panel.focus({preventScroll:true});
    render();
  }
  function close() {
    panel.hidden = true;
    panel.replaceChildren();
    team = null;
    if (previous?.isConnected) previous.focus({preventScroll:true});
    if (fight) Battle.refresh();
  }
  const defs = () => Commands.catalog(team[actor],fight?.practice || S.mio.fused);
  function selectSlot(index) {
    slot=index;
    choice = Object.keys(defs()).indexOf(Commands.layout(team[actor])[slot]);
    editing = true;
    render();
  }
  function selectCommand(i) {
    if (Commands.equip(team[actor],slot,Object.keys(defs())[i])) {
      editing = false;
      render();
    }
  }
  function portrait(u) {
    const jobName = u.role==='hero'?'住み込み用務員':u.role==='giant'?'源泉小屋の巨人':u.id===0?'大家兼管理人':address(u.id);
    const state = !u.hp?'戦闘不能':[u.guard&&'防御中',u.shield&&'受け流し',u.evasion&&'身かわし',
      fight?.cover===u.slot && fight && 'かばう',u.queue && '予約　'+u.queue.label].filter(Boolean).join('・') ||
      (u.role==='hero' ? (fight?.practice?'模擬戦':S.mio.fused?'史郎と合体中':'生身') : '同行中');
    const bar = (label,amount,max) => `<div class="st-meter"><div><span>${label}</span><strong>${amount} / ${max}</strong></div>
      <div class="st-bar"><i style="width:${100*amount/max}%"></i></div></div>`;
    const stat = (name,value) => `<div class="st-number"><span>${name}</span><b>${value}</b></div>`;
    return `<div class="st-actor">
      <div class="st-picture ${u.role}">${u.role==='friend'?face(u.id,122):'<canvas width="220" height="126"></canvas>'}
        <small>${u.role==='hero'?'Lv. '+level():u.role==='friend'?'共闘 '+S.bonds[u.id]+'勝':'仲間'}</small>
      </div>
      <div class="st-name"><strong>${u.name}</strong>${actor===0?'<button data-rename>名前変更</button>':''}</div>
      <small>${jobName}</small>
      ${bar('HP',u.hp,u.max)}${bar('気合',u.mp,6)}
      ${stat('通常攻撃',Commands.power(u))}${stat('回避率',(u.evasion||0)+'％')}${stat('行動間隔',(u.ms/1000).toFixed(2)+' 秒')}
      <div class="st-condition">${state}</div></div>`;
  }
  function skillsView(u) {
    const list=Commands.layout(u), all=defs(), entries=Object.entries(all);
    const info=editing ? entries[choice][1] : all[list[slot]];
    const key=Commands.keys[slot].toUpperCase();
    return `<div class="st-setup">
      <h3 class="st-banks">スロット
        ${Array.from({length:Commands.count},(_,i)=>`<button data-bank="${i}" aria-label="スロット${i+1}" aria-pressed="${i===Commands.bank(u)}" class="${i===Commands.bank(u)?'on':''}">${i+1}</button>`).join('')}
        <button data-next>次へ G</button><small>${editing?key+' に入れる技を選択':'入れ替える枠を選択'}</small></h3>
      <div class="st-slots">${list.map((id,i)=>`<button data-slot="${i}" class="st-slot ${slot===i?'on':''}"><kbd>${Commands.keys[i].toUpperCase()}</kbd><span>${all[id].name}${id==='act'?'・操作':''}</span></button>`).join('')}</div>
      <h3>使える技<small>${list.includes('act')?'装備中の技を選ぶと枠を交換':'仕掛けを使うには「たたかう」を装備'}</small></h3>
      <div class="st-list">${entries.map(([id,c],i)=>`<button data-command="${i}" class="${(editing?choice===i:list[slot]===id)?'on':''}">
        <kbd>${Commands.shortcut(u,id)||'·'}</kbd><span>${c.name}</span><small>${c.cost?'気合 −'+c.cost:c.range?'半径 '+c.range:id==='item'?'残り '+(fight?.drink??S.drinks)+' 本':'自分'}</small></button>`).join('')}</div>
      <div class="st-desc"><div><b>${info.name}</b><span>${Commands.rangeText(info)}${info.cost?'　気合 −'+info.cost:''}</span></div>${info.desc}</div>
    </div>`;
  }
  function logView(u) {
    const q=S.mio.run, hill=S.mio.hill || q, wins=S.wins.reduce((a,b)=>a+b,0);
    const track=q?.after==='ring'?'勤務初日　管理室':q?.after==='meet'?'澪からの電話':q?MioField.task():S.mio.at?Mio.scenePlace()||'澪の話':objective().label;
    const row=(a,b)=>`<div class="st-row"><span>${a}</span><b>${b}</b></div>`;
    return `<div class="st-log"><h3>持ち物<small>所持金　${S.coins} 円</small></h3>
      <div class="st-loggrid">${row('牛乳',(fight?.drink??S.drinks)+' 本')}${row('作業用の革手袋',hill?.gloves || S.mio.gloves?'入手済':'未入手')}
      ${foes.slice(0,3).map((f,i)=>row(f.loot,S.wins[i]?'入手済':'未入手')).join('')}${row('ひなた湯',S.wins[3]?'営業中':S.mio.joined?'大王が占拠':'休業中')}</div>
      <h3>${fight?'この戦闘の記録':'団地の記録'}<small>${fight?fight.name:dayLabel(S.time)+'　'+(q && !q.freeStarted && !S.mio.joined?'早朝':fmt(S.time))}</small></h3>
      <div class="st-loggrid">${fight ?
        row('行動',u.actions+' 回')+row('行動ゲージ',Math.floor(u.fill*100)+'％')+row('与ダメージ',u.dealt)+row('被ダメージ',u.taken) :
        row('解決した依頼',S.done+' / 30')+row('進行中の依頼',activeIds().length+' 件')+row('団地での勝利',wins+' 戦')+row('次のレベル',level()===15?'最大':'あと '+(3-(wins+S.done)%3)+' 勝・解決')}</div>
      <div class="st-desc"><b>現在の目的</b><br>${track}</div></div>`;
  }
  function render() {
    const u=team[actor];
    panel.innerHTML=`<section class="st-panel">
      <div class="heading">ステータス<small>一時停止中</small><button data-close>閉じる　Space</button></div>
      <div class="st-nav">${team.map((m,i)=>`<button data-actor="${i}" class="${actor===i?'on':''}">${i+1}　${m.name}</button>`).join('')}
        <button data-tab="0" class="${records?'':'on'}">能力・技</button><button data-tab="1" class="${records?'on':''}">持ち物・記録</button></div>
      <div class="st-body">${portrait(u)}${records?logView(u):skillsView(u)}</div>
      <div class="st-help">１〜４　メンバー　　Ｇ　スロット　　Tab　表示切替　　矢印　選択　　Ａ　決定${records?'<button data-title>タイトルへ</button>':''}<button data-back>${editing||records?'戻る':'閉じる'}　S</button></div>
    </section>`;
    const canvas=panel.querySelector('canvas');
    if (canvas) {
      const c=canvas.getContext('2d');
      c.imageSmoothingEnabled=false;
      if (u.role==='hero') {
        c.fillStyle='#16142b8f';c.beginPath();c.ellipse(110,112,35,7,0,0,Math.PI*2);c.fill();
        c.save(); c.translate(66,8);c.scale(4,4);drawActor(c,-1,0,0);c.restore();
      } else MioArt.paint(c,({giant})=>giant(110,119,1.05,'pal',0));
    }
  }
  function rename() {
    const section=panel.querySelector('section');
    section.innerHTML=`<div class="heading">主人公の名前<small>一時停止中</small></div><form class="rename"><label>名前　<input value="${Commands.heroName()}" maxlength="8" aria-label="主人公の名前"></label>
      <p>４文字まで。澪は「<b></b>君」と呼びます。</p><button type="button" data-back>戻る</button> <button type="submit">決定</button></form>`;
    const input=section.querySelector('input');
    input.oninput=()=>{
      const name=Commands.cleanName(input.value);
      section.querySelector('b').textContent=name;
      section.querySelector('[type=submit]').disabled=!name;
    };
    section.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const name=Commands.cleanName(input.value);
      if (!name) return;
      S.heroName=team[0].name=name;
      save();render();
    };
    input.oninput();input.focus();input.select();
  }
  function back() {
    if (panel.querySelector('form')) return render();
    if (records || editing) {records=editing=false;render();} else close();
  }
  function changeBank(index) {
    Commands.switchTo(team[actor], index);
    records = editing = false;
    render();
  }
  function switchTo(i) {
    if (!team[i]) return;
    actor=i;editing=false;render();
  }
  panel.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    const d=b.dataset;
    if ('bank' in d) changeBank(+d.bank);
    else if ('next' in d) changeBank();
    else if ('slot' in d) selectSlot(+d.slot);
    else if ('command' in d) selectCommand(+d.command);
    else if ('actor' in d) switchTo(+d.actor);
    else if ('tab' in d) {records=!!+d.tab;editing=false;render();}
    else if ('close' in d) close();
    else if ('back' in d) back();
    else if ('rename' in d) rename();
    else if ('title' in d) StartMenu.show();
  };
  function key(k) {
    if (k===' ') return close();
    if (['Escape','s','x'].includes(k)) return back();
    if (k==='g') return changeBank();
    if (['1','2','3','4'].includes(k)) return switchTo(+k-1);
    if (k==='Tab') {records=!records;editing=false;return render();}
    if (records) return;
    if (['a','z','Enter'].includes(k)) return editing ? selectCommand(choice) : selectSlot(slot);
    if (!k.startsWith('Arrow')) return;
    const delta=['ArrowUp','ArrowLeft'].includes(k)?-1:1;
    if (!editing) slot=(slot+delta+4)%4;
    else {
      const n=Object.keys(defs()).length;
      choice=(choice+(['ArrowUp','ArrowDown'].includes(k)?2:1)*delta+n)%n;
    }
    render();
  }
  return {open,show,key,close};
})();

'use strict';
// A separate, non-destructive layer over the current field, conversation or combat.
const StatusMenu = (() => {
  const panel = document.getElementById('status');
  let team, actor, slot, choice, editing, previous;
  const open = () => !panel.hidden;
  function party() {
    if (fight) return fight.units;
    const q = S.mio.run;
    const members = [{role:'hero', id:-1, name:Commands.heroName(), hp:q?.hp ?? S.hp,
      max:q?.max ?? maxHP(), mp:q?.energy ?? S.mp}];
    const id = q ? (q.ally ? 0 : null) : S.buddy;
    if (id != null) members.push({role:'friend', id, name:residents[id].first, hp:40, max:40, mp:6});
    if (S.mio.joined && (Mio.grown() || S.time >= 1860)) members.push({role:'giant',id:-2,name:'巨人',hp:48,max:48,mp:6});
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
    editing = false;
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
  const defs = () => Commands.catalog(team[actor], fight ? !fight.story || S.mio.fused : S.mio.fused);
  function selectSlot(index) {
    slot = index;
    choice = Object.keys(defs()).indexOf(Commands.layout(team[actor])[slot]);
    editing = true;
    render();
  }
  function selectCommand(i) {
    const id = Object.keys(defs())[i];
    if (Commands.equip(team[actor], slot, id)) {
      editing = false;
      render();
    }
  }
  function render() {
    const u = team[actor], list = Commands.layout(u), all = defs();
    const entries = Object.entries(all), info = editing ? entries[choice][1] : all[list[slot]];
    panel.innerHTML = `<section class="st-panel">
      <div class="st-head"><strong>ステータス</strong><span>一時停止中</span><button data-close>再開　Space</button></div>
      <div class="st-team">${team.map((a,i)=>`<button data-actor="${i}" class="${actor===i?'on':''}">${i+1}　${a.name}</button>`).join('')}
        ${actor===0?'<button data-rename>名前を変更</button>':''}</div>
      <div class="st-vitals">HP <b>${u.hp} / ${u.max}</b>　気合 <b>${u.mp} / 6</b>　牛乳 <b>${fight?.drink ?? S.drinks} 本</b>　回避率 <b>${u.evasion || 0}％</b></div>
      <div class="st-body"><div><h3>戦闘スロット</h3>${list.map((id,i)=>`<button class="st-slot ${slot===i?'on':''}" data-slot="${i}"><kbd>${Commands.keys[i].toUpperCase()}</kbd>${all[id].name}${id==='act'?'・操作':''}</button>`).join('')}</div>
      <div><h3>${editing ? Commands.keys[slot].toUpperCase()+' に入れる技' : '使える技'}</h3>
      <div class="st-list">${entries.map(([id,c],i)=>`<button data-command="${i}" class="${(editing?choice===i:list[slot]===id)?'on':''}"><span>${c.name}</span><small>${Commands.shortcut(u,id) || '－'}</small></button>`).join('')}</div>
      </div></div>
      <div class="st-info"><b>${Commands.rangeText(info)}${info.cost?'　気合 −'+info.cost:''}</b>　${info.desc}</div>
      <div class="st-help">${!list.includes('act') ? '仕掛けを使うには、どれかの枠に「たたかう」を戻してください。' : '矢印で選択　Ａ 決定　Ｓ 戻る　数字で仲間を切替'}<button data-back>${editing?'戻る':'閉じる'}　S</button></div>
    </section>`;
  }
  function rename() {
    const section = panel.querySelector('section');
    section.innerHTML = `<form class="rename"><label>主人公の名前　<input value="${Commands.heroName()}" maxlength="8" aria-label="主人公の名前"></label>
      <p>４文字まで。澪は「<b></b>君」と呼びます。</p><button type="button" data-back>戻る</button> <button type="submit">決定</button></form>`;
    const input = section.querySelector('input');
    input.oninput = () => {
      const name = Commands.cleanName(input.value);
      section.querySelector('b').textContent = name;
      section.querySelector('[type=submit]').disabled = !name;
    };
    section.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const name = Commands.cleanName(input.value);
      if (!name) return;
      S.heroName = team[0].name = name;
      save();
      render();
    };
    input.oninput();
    input.focus(); input.select();
  }
  function back() {
    if (panel.querySelector('form')) return render();
    if (editing) { editing = false; render(); } else close();
  }
  function switchTo(i) {
    if (!team[i]) return;
    actor = i; editing = false; render();
  }
  panel.onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if ('slot' in d) selectSlot(+d.slot);
    else if ('command' in d) selectCommand(+d.command);
    else if ('actor' in d) switchTo(+d.actor);
    else if ('close' in d) close();
    else if ('back' in d) back();
    else if ('rename' in d) rename();
  };
  function key(k) {
    if (k === ' ') return close();
    if (['Escape','s','x'].includes(k)) return back();
    if (['1','2','3'].includes(k)) return switchTo(+k-1);
    if (['a','z','Enter'].includes(k)) return editing ? selectCommand(choice) : selectSlot(slot);
    if (!k.startsWith('Arrow')) return;
    const delta = ['ArrowUp','ArrowLeft'].includes(k) ? -1 : 1;
    if (!editing) slot = (slot + delta + 4) % 4;
    else {
      const names = Object.keys(defs());
      const step = ['ArrowUp','ArrowDown'].includes(k) ? 2 : 1;
      choice = (choice + step * delta + names.length) % names.length;
    }
    render();
  }
  return {open, show, key};
})();

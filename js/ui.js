'use strict';
const el = (id) => document.getElementById(id);
const saveKey = 'onsen:hinata:office:6';
let continued = false;
let S = newState(),
  cancel = null,
  selected = 0,
  cols = 1,
  storageOK = true;
function save() {
  if (WeaponCatalog.request() || EventPlay.current || Mio.replaying() || (typeof Akane !== "undefined" && Akane.watching())) return;
  try {
    localStorage.setItem(saveKey, JSON.stringify(S));
    storageOK = true;
  } catch {
    storageOK = false;
  }
}
function restore() {
  try {
    const data = JSON.parse(
      localStorage.getItem(saveKey) ??
      localStorage.getItem('onsen:hinata:combat:5') ??
      localStorage.getItem('onsen:hinata:mio-rpg:4') ??
      localStorage.getItem('onsen:hinata:1'),
    );
    // A save from the old single room may land on a bench in the new entrance.
    if (data?.area === 6 && !ground(data.x, data.y, 6)) Object.assign(data, { x: 480, y: 450 });
    if (data && isFlat(data.area) && flats[data.area - 10]) fitApartment(data);
    if (data?.area >= 1 && data.area <= 5 && !ground(data.x, data.y, data.area))
      Object.assign(data, {x: 480, y: 420});
    if (data?.area === Office.area) Office.fitToFloor(data);
    if ([1, 2, 3].includes(data?.v) && data.stage?.length === 30 && ground(data.x, data.y, data.area)) {
      const mio = Mio.fresh(data.v < 3);
      if (data.v === 3 && data.mio && (!data.mio.at || Mio.known(data.mio.at))) Object.assign(mio, data.mio);
      // A previous build saved immediately at boot, before the player gave any input.
      // Replay the new opening only for an untouched spawn, never for a walk or conversation.
      const q = mio.run;
      if (q?.kind === 'main' && q.map === 'town' && q.step === 'meet' &&
          q.x === 595 && q.y === 958 && !q.walked && !q.talk.length && !q.menu) {
        mio.at = 'call';
        mio.run = null;
      }
      S = { ...newState(), ...data, v: 3, mio };
      // Old vending-machine requests have no corresponding objective now.
      if(S.stage[1]===1||S.stage[1]===2)S.stage[1]=0;
      Party.normalize();
      Growth.restore(data);
      Weapons.restore();
      Commands.migrate();
      // The first boot creates a save before any input. Old keys may hold real progress.
      continued = mio.at !== 'call' &&
        !(q?.step === 'ring' && !q.introduced && !q.talk?.length && !q.walked && !q.duel);
    }
  } catch {
    storageOK = false;
  }
}
function face(id, size = 128) {
  const start = [0, 241, 481, 721, 934, 1145],
    h = start[Math.floor(id / 6) + 1] - start[Math.floor(id / 6)] - 6;
  const crop = Math.min(h, 223),
    s = size / crop;
  return (
    '<i class="face" style="width:' +
    size +
    'px;height:' +
    size +
    'px;background-size:' +
    1374 * s +
    'px ' +
    1145 * s +
    'px;background-position:-' +
    (229 * (id % 6) + (229 - crop) / 2) * s +
    'px -' +
    (start[Math.floor(id / 6)] + 3) * s +
    'px;background-image:var(--faces)"></i>'
  );
}
const meter = (hp, max, red = false) =>
  '<span class="meter ' +
  (red ? 'red' : '') +
  '"><i style="width:' +
  Math.min(100, Math.max(0, (hp * 100) / max)) +
  '%"></i></span>';
const activeIds = () => residents.filter((r) => S.stage[r.id] === 1 || S.stage[r.id] === 2);
const need = (key) => residents.filter((r) => S.stage[r.id] === 1 && r.target === key);
const qstatus = (id) =>
  ['お願い', '進行中', '報告する', S.dates.includes(id) ? '♥ 特別' : S.bonds[id] ? '二人で' : '仲間'][
    S.stage[id]
  ];
const job = (id) => skills[residents[id].skill];

function hud() {
  if (!field) return;
  const n = nearest(),
    g = objective();
  const area = S.area === Office.area ? '管理室' : S.area
    ? S.area + '号棟　集会室'
    : S.y > 670
      ? '銭湯通り'
      : S.x < 462
        ? '遊び場'
        : S.x > 1060
          ? '駐輪場前'
          : '噴水広場';
  clockFace();
  el('familyBtn').textContent = S.mio.errand ? '澪の話 ▾' : '澪の話';
  if (isFlat(S.area)) {
    const r = residents[S.area - 10];
    const a = lifeAt(r.id);
    el('area').innerHTML =
      address(r.id) +
      '<small>' +
      r.first +
      '宅 ・ ' +
      (Party.has(r.id) ? '同行中' : a.area === S.area ? '在宅' : '留守') +
      '　予定 ▾</small>';
  } else if (blockFor(S.area) === 6) {
    el('area').innerHTML = 'ひなた湯<small>' + (S.area === 6 ? '番台' : '男湯') + '</small>';
  } else el('area').innerHTML = 'ひなた団地<small>' + area + '</small>';
  el('stats').innerHTML =
    (Party.ids().length > 1
      ? '<i class="team-faces">' + Party.ids().map(id => face(id,32)).join('') + '</i>'
      : S.buddy != null ? face(S.buddy, 40) : icon('heart', 2)) +
    '<b>Lv.' +
    level() +
    '</b><span>HP ' +
    S.hp +
    '<small> / ' +
    maxHP() +
    '</small>' +
    meter(S.hp, maxHP(), S.hp < 18) +
    '</span>';
  el('goal').innerHTML =
    icon('flag', 2) +
    '<span>' +
    g.label +
    '<br><small>' +
    g.sub +
    '</small></span><span class="link">案内 ▶</span>';
  const name = n
    ? n.id != null
      ? residents[n.id].first + 'と話す'
      : foes.find((f) => f.key === n.key)?.name || n.name
    : (houseAction()?.[0] ?? '目的地へ');
  el('action').innerHTML = '<kbd>A</kbd>' + name;
}
function interact() {
  const n = nearest();
  if (n) {
    stop();
    act(n);
  } else if (isFlat(S.area)) houseAction()[1]();
  else go(objective().to);
}
function pick(i) {
  const btns = el('overlay').querySelectorAll('[data-i]');
  if (!btns.length) return;
  const at = (i + btns.length) % btns.length;
  if (btns[at]?.disabled) return;
  selected = at;
  btns.forEach((b, j) => b.classList.toggle('sel', j === at));
}
function closePanel() {
  lock = false;
  el('fieldUI').inert = document.querySelector('footer').inert = false;
  cancel = null;
  el('overlay').hidden = true;
  el('overlay').innerHTML = '';
  stop();
  hud();
}
function panel(content, options, back = closePanel, kind = '', columns = 0, first = 0) {
  stop();
  el('toast').hidden = true;
  lock = true;
  el('fieldUI').inert = document.querySelector('footer').inert = true;
  cancel = back;
  cols = columns && columns < options.length ? columns : 1;
  selected = options[first]?.[2] === 'off' ? options.findIndex((o) => o[2] !== 'off') : first;
  const root = el('overlay');
  root.hidden = false;
  root.className = kind;
  const controls = options
    .map(
      ([name, , style], i) =>
        '<button data-i="' +
        i +
        '" class="choice ' +
        (style || '') +
        '" ' +
        (style === 'off' ? 'disabled' : '') +
        '>' +
        name +
        '</button>',
    )
    .join('');
  root.innerHTML = content.replace('@options', '<div class="choices">' + controls + '</div>');
  root.querySelectorAll('[data-i]').forEach((b, i) => {
    b.onpointermove = (e) => {
      if (e.movementX || e.movementY) pick(i);
    };
    b.onclick = () => {
      if (lock && !b.disabled) options[i][1]();
    };
  });
  root.querySelectorAll('.back').forEach((b) => (b.onclick = back));
  pick(selected);
}
const heading = (title, small = '') =>
  '<div class="heading">' + title + '<small>' + small + '</small><button class="back">戻る　×</button></div>';
function dialog(title, text, options, id = null, back = closePanel, sub = '') {
  const r = residents[id];
  panel(
    '<section class="panel sheet"><div class="row">' +
      (r ? face(id, 152) : '') +
      '<div class="speech"><div class="heading">' +
      title +
      '<small>' +
      (sub ||
        (r ? r.age + '歳　既婚　／　' + r.block + '号棟 ' + r.room + '号室　／　' + lifeAt(id).label : '')) +
      '</small></div><p class="text">' +
      text +
      '</p>@options</div></div></section>',
    options || [['閉じる', back]],
    back,
    'story',
  );
}
function refresh() {
  save();
  field.populate();
}
function follow(id) {
  S.track = id;
  save();
  go(goalFor(id));
}
function talk(id) {
  if(id===1&&S.stage[1]===0)return Akane.option()[1]();
  if(id===18&&!S.stage[id]&&!S.episodes?.[19]?.met&&!S.episodes?.[19]?.done)
    return dialog('４号棟の玄関','玄関に「写真を撮ってくれる人、募集」のビラが貼ってある。',[Akane.episodeOption(19),['戻る',closePanel]]);
  if (!id && S.mio.hill) return Mio.hub();
  const r = residents[id],
    s = S.stage[id],
    t = landmarks[r.target];
  if (s === 0)
    return dialog(
      r.name,
      r.ask + '<br><span class="label">' + r.quest + '　／　' + t[0] + '</span>',
      [
        [
          '引き受けて現地へ',
          () => {
            S.stage[id] = 1;
            S.track = id;
            refresh();
            go(goalFor(id));
          },
          'primary',
        ],
        [
          '自分で探す',
          () => {
            S.stage[id] = 1;
            S.track = id;
            save();
            closePanel();
            field.populate();
          },
        ],
        ...(id===2?[Akane.episodeOption(3)]:[]),
        ...visitOptions(id),
        ['断る', closePanel],
      ],
      id,
    );
  if (s === 1)
    return dialog(
      r.name,
      r.ask,
      [[t[0] + 'へ行く', () => follow(id), 'primary'], ...visitOptions(id), ['戻る', closePanel]],
      id,
    );
  if (s === 2) {
    S.stage[id] = 3;
    S.done++;
    const rewards = Growth.plan([-1, ...Party.ids(), ...(Party.giant()?[-2]:[])], 30);
    Growth.award(rewards);
    const raised = rewards.filter(r=>r.up).map(r=>
      (r.id===-1?Commands.heroName():r.id===-2?'巨人':residents[r.id].first)+' Lv.'+r.after.lv);
    S.coins += 80;
    if(!S.episodes?.[id+1]?.done)S.bonds[id] = 0;
    S.track = activeIds()[0]?.id ?? null;
    S.hp = maxHP();
    S.mp = 6;
    refresh();
    return dialog(
      r.name,
      r.thanks + '<br><span class="label">お礼に80円。同行者全員にEXP＋30。HP・気合が全快。' +
        (raised.length ? '<br>レベルアップ！　'+raised.join('、')+'<br>' : '') + '同行中は' + job(id)[1] + '。</span>',
      [['仲間に誘う', () => join(id), 'primary'], ...visitOptions(id), ['また今度', closePanel]],
      id,
    );
  }
  profile(id, false);
}
function exchange(id, done, back = closePanel) {
  const list = Party.ids();
  dialog(residents[id].first + 'を誘う', '同行できるのは３人までです。誰と交代しますか？',
    [...list.map(old => [residents[old].name, () => done(old)]), ['やめる', back]], id, back);
}
function join(id, replace = null) {
  if (Party.has(id)) return closePanel();
  if (Party.full() && replace == null) return exchange(id, old => join(id, old));
  if (!Party.add(id, replace)) return;
  refresh();
  closePanel();
  toast(
    residents[id].first +
      'が仲間になった！　' +
      (S.bonds[id] ? job(id)[1] : '一緒に１勝すると、住人帳から二人で過ごせます。'),
  );
}
let timer;
function toast(msg, duration = 4300) {
  const t = el('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (t.hidden = true), duration);
}
function date(id) {
  if (id===9 && S.episodes?.[10]?.missed) return dialog('平松 笑美','今、ちょっと手が離せなくて。',null,id);
  const r = residents[id];
  function intimate(title, body, opts) {
    panel(
      '<section class="panel evening"><div class="row">' +
        face(id, 267) +
        '<div class="speech"><div class="heading">' +
        title +
        '</div><span class="label">ひなた団地　／　夕暮れ</span><p class="text">' +
        body +
        '</p></div></div>@options</section>',
      opts,
      closePanel,
      'dusk',
    );
  }
  if (S.dates.includes(id))
    return intimate(r.first + 'との思い出', r.date + '<br><b>「' + r.answer + '」</b><br>' + r.end, [
      ['戻る', closePanel],
    ]);
  intimate(r.first + 'と二人で', r.date, [
    [
      r.answer,
      () => {
        if (!S.dates.includes(id)) S.dates.push(id);
        S.friends = S.friends.filter((i) => i !== id);
        refresh();
        intimate('♥　' + r.first, r.end, [['思い出を閉じる', closePanel]]);
      },
      'primary',
    ],
    [
      '友人として過ごす',
      () => {
        if (!S.friends.includes(id)) S.friends.push(id);
        S.dates = S.dates.filter((i) => i !== id);
        refresh();
        intimate(
          r.first + 'と二人で',
          id===0 ? MioLines.friends() : '友人として、これからも一緒に歩いていきたいと伝えた。二人は日が傾くまで団地の話をした。',
          [['戻る', closePanel]],
        );
      },
    ],
  ]);
}
function profile(id, fromList = true) {
  const r = residents[id],
    s = S.stage[id],
    back = fromList ? () => book(id) : closePanel;
  if (id === 0 && S.mio.hill)
    return dialog(r.name, 'ひなた湯の源泉を調べるため、東の石段で合流する約束をしている。<br>' + lifeHint(id),
      [['澪と裏山へ',Mio.hub,'primary'],['週間予定',()=>agenda(id,()=>profile(id,fromList))],['自宅へ',()=>toApartment(id)],['戻る',back]],0,back);
  const info = job(id),
    buddy = Party.has(id);
  let txt =
    '<b>' +
    r.quest +
    '</b>　' +
    qstatus(id) +
    '<br><span class="label">' +
    lifeHint(id) +
    '</span><br>' +
    info[0] +
    '　' +
    info[1];
  let opts = [];
  if(id===1&&s===0){
    txt=S.akane?.pending?objective().sub:S.akane?.run?S.akane.run.frame.place:'平日の放課後　噴水広場の西口';
  }else if(id===18&&s===0&&!S.episodes?.[19]?.met&&!S.episodes?.[19]?.done){
    txt='砂場の掲示板　／　写真を撮ってくれる人、募集<br>すべり台のそばで栞のビラを調べよう。';
  }else if (s < 3) {
    txt +=
      '<br>' +
      (s === 1 ? r.ask : s === 2 ? 'お願いを解決した。本人に報告しよう。' : '会いに行って話を聞こう。');
    opts.push([
      s === 1 ? landmarks[r.target][0] + 'へ' : lifeAt(id).away ? '戻りを待って会う' : r.first + 'に会いに行く',
      () => follow(id),
      'primary',
    ]);
  } else {
    txt +=
      '<br>' +
      (S.bonds[id]
        ? S.dates.includes(id)
          ? '互いに好意を伝えた。'
          : S.friends.includes(id)
            ? '今は気の合う友人。'
            : '二人で過ごせるようになった。'
        : '同行して戦闘に1回勝つと、二人で過ごせます。');
    if (S.bonds[id])
      opts.push([S.dates.includes(id) ? '思い出を読む' : '二人で過ごす', () => date(id), 'primary']);
    opts.push(
      buddy
        ? [
            '同行をやめる',
            () => {
              Party.remove(id);
              refresh();
              closePanel();
            },
          ]
        : [Party.full() ? '仲間を交代' : '仲間に誘う', () => join(id)],
    );
  }
  if (id === 0 && s === 3) opts.push(['イベント確認', () => Akane.theatre(1)]);
  if (id === 1 && (s===0||s===3||S.akane?.run)) opts.push(Akane.option());
  if (id >= 2 && (s === 3 || id === 2 || id === 18)) opts.push(Akane.episodeOption(id+1));
  if (id === 0 && fromList) opts.push([Mio.grown() ? '史郎の外出・夫婦の事情' : '澪の話・翌朝へ', Mio.hub]);
  if (fromList) {
    const trip = appointmentOption(id);
    if (trip) opts.push(trip);
  } else opts.push(...visitOptions(id));
  opts.push(
    ['週間予定', () => agenda(id, () => profile(id, fromList))],
    ['自宅へ', () => toApartment(id)],
    ['戻る', back],
  );
  dialog(r.name, txt, opts, id, back);
}
function book(first = 0) {
  const opts = residents.map((r) => [r.name, () => profile(r.id)]);
  const faces = residents
    .map(
      ({ id, first, name }) =>
        '<button class="person" data-i="' +
        id +
        '" aria-label="' +
        name +
        '">' +
        face(id, 42) +
        '<span>' +
        first +
        '<br><small>' +
        (Party.has(id) ? '同行中' : qstatus(id)) +
        '</small></span></button>',
    )
    .join('');
  panel(
    '<section class="sheet panel" style="width:920px">' +
      heading(
        '住人帳',
        '仲間 ' + S.done + ' / 30　　進行中 ' + activeIds().length + '　　♥ ' + S.dates.length,
      ) +
      '<div class="grid">' +
      faces +
      '</div><div class="label book-foot">顔を選ぶと現在地・週間予定・自宅・同行を確認できます。<button class="choice" data-party>仲間の編成　P</button></div></section>',
    opts,
    closePanel,
    '',
    6,
    first,
  );
  el('overlay').querySelector('[data-party]').onclick = () => partyPanel(selected);
}
function mapPanel() {
  // Preserve the original three-column navigation for the nine main destinations.
  const dest = [...gates.slice(0, 3), places[0], places[2], places[1], gates[3], gates[5], gates[4], officeGate];
  const labels = [
    '１号棟',
    '２号棟',
    '３号棟',
    'タヌキ',
    '宇宙人',
    'チンピラ',
    '４号棟',
    'ひなた湯',
    '５号棟',
    '管理室',
  ];
  if (S.mio.hill || S.mio.joined) {
    dest.push(hillGate);
    labels.push('裏山の石段');
  }
  const pos = S.area === Office.area ? officeGate : S.area ? gates[blockFor(S.area) - 1] : S;
  const tags = dest
    .map(
      (n, i) =>
        '<button class="choice" data-i="' +
        i +
        '" style="left:' +
        (n === hillGate ? 90 : n === officeGate ? 62 : i === 1 ? 45 : n.x / 15.36) +
        '%;top:' +
        (n === hillGate ? 63 : n.y / 10.24 - 5) +
        '%">' +
        labels[i] +
        '</button>',
    )
    .join('');
  const g = objective();
  panel(
    '<section class="panel sheet" style="width:906px">' +
      heading('団地の地図', '行き先を選ぶと自動で歩きます') +
      '<div class="row"><div class="map" style="background-image:var(--town)">' +
      tags +
      '<span class="you" style="left:' +
      pos.x / 15.36 +
      '%;top:' +
      pos.y / 10.24 +
      '%"></span></div><div style="flex:1"><span class="label">● 現在地</span><div class="info">' +
      (S.mio.hill ? '<b>源泉の調査</b><br>駐輪場の先の石段で澪と合流。山道から引き返すこともできます。</div>山道の宝箱　' +
        Mountain.state().loot.length + ' / 27' :
        '<b>ひなた湯を救え</b><br>３種類の敵から道具を取り戻し、銭湯へ。</div>' + foes
        .slice(0, 3)
        .map((f, i) => (S.wins[i] ? '<b>✓</b>' : '□') + ' ' + f.loot)
        .join('<br>')) +
      '<div class="info">' +
      g.label +
      '</div><button class="choice primary" data-i="' + dest.length + '">目的地へ案内 ▶</button></div></div></section>',
    [...dest.map((n) => [n.name, () => go(n)]), ['案内', () => go(g.to)]],
    closePanel,
    '',
    3,
  );
}
function partyPanel(first = 0) {
  const ids = Party.ids();
  const available = id => Party.has(id) || S.stage[id] === 3 || (id === 0 && S.mio.hill);
  const toggle = id => {
    const redraw = () => { refresh(); partyPanel(id); };
    if (Party.has(id)) {
      Party.remove(id);
      return redraw();
    }
    if (Party.full()) return exchange(id, old => { Party.add(id, old); redraw(); }, () => partyPanel(id));
    Party.add(id);
    redraw();
  };
  const slots = Array.from({length:Party.size}, (_,i) => {
    const id = ids[i];
    const giant = id == null && i === ids.length && Party.giant();
    const label = giant ? '巨人' : id == null ? '空き' : residents[id].first;
    const info = giant ? '空き枠で参戦' : id == null ? '同行者を選択' : job(id)[0];
    return `<div><kbd>${i+2}</kbd>${id == null ? '' : face(id,46)}<span>${label}<small>${info}</small></span></div>`;
  }).join('');
  const buttons = residents.map(({id, name, first}) => {
    const selected = ids.indexOf(id), ready = available(id);
    const label = selected >= 0 ? '同行中・外す' : ready ? job(id)[0] : '依頼未解決';
    return `<button class="person${selected >= 0 ? ' in-party' : ''}" data-i="${id}"
      aria-label="${name}　${label}" ${ready ? '' : 'disabled'}>${face(id,38)}<span>${first}<small>${label}</small></span></button>`;
  }).join('');
  const opts = residents.map(r => [r.name, () => toggle(r.id), available(r.id) ? '' : 'off']);
  panel(`<section class="panel formation">
    ${heading('仲間の編成', '同行　' + ids.length + ' / ' + Party.size)}
    <div class="team-line"><div><kbd>1</kbd><span>${Commands.heroName()}<small>用務員　Lv. ${level()}</small></span></div>${slots}</div>
    <div class="grid">${buttons}</div>
    <div class="label">${residents.some(r => available(r.id)) ?
      '顔を選んで加入・解除。満員なら交代する人を選べます。' : '住人のお願いを解決すると、ここから仲間に誘えます。'}
      <span>Ａ　決定　　 Ｓ　戻る</span></div></section>`, opts, closePanel, '', 6, first);
}
function menu() {
  const g = objective();
  const summary = S.mio.hill ? 'ひなた湯は断湯中。澪と源泉を調べるには、東の石段へ。'
    : S.wins[3] ? 'ひなた湯は営業中。足湯で休めます。' : 'ひなた湯を占拠した湯だこ大王を追い出そう。';
  panel(`<section class="panel sheet main-menu">
    ${heading('メニュー',dayLabel(S.time)+'　'+fmt(S.time)+'　／　'+S.coins+'円')}
    <div class="menu-banner"><div><small>ひなた団地</small><b>${Commands.heroName()}　Lv.${level()}</b>
    HP　<span data-menu-hp>${S.hp}</span> / ${maxHP()}　　 気合　${S.mp} / 6　　 同行　${Party.ids().map(id=>residents[id].first).join('・') || 'なし'}</div>
    <div class="menu-shortcuts"><button class="choice" data-bag>持ち物　I</button>
      <button class="choice" data-party>仲間の編成　P</button></div></div>
    <div class="menu-mission"><b>${g.label}</b>　${g.sub}<br>${summary}</div>
    @options<div class="label">${storageOK?'自動保存中　／　通常戦は戦闘前から再開':'この環境では自動保存できません。'}</div></section>`,[
      ['ステータス',StatusMenu.show,'primary'],['地図',mapPanel],['住人帳',()=>book(S.buddy??0)],
      ['仲間　'+Battle.modeName(),()=>{Battle.mode();menu();}],['模擬戦',()=>{closePanel();Battle.practice();}],
      ['タイトルへ',()=>StartMenu.show()],
    ],closePanel,'',3);
  el('overlay').querySelector('[data-party]').onclick = () => partyPanel();
  el('overlay').querySelector('[data-bag]').onclick = StatusMenu.bag;
}
function finishTarget(key) {
  const list = need(key);
  list.forEach((r) => (S.stage[r.id] = 2));
  if (list.length) S.track = list[0].id;
  return list;
}
function act(n) {
  stop();
  if (n.id != null) {
    const a = lifeAt(n.id);
    if (a.k === 'bed' && !a.moving) {
      const t = nextWake(n.id);
      return dialog(
        residents[n.id].first + 'は眠っている',
        '目覚ましは ' + fmt(t) + ' にセットされている。',
        [
          ['声をかける', () => talk(n.id)],
          ['起床まで待つ', () => waitUntil(t)],
          ['戻る', closePanel],
        ],
      );
    }
    return talk(n.id);
  }
  if (n.station) return examine(n);
  if (n.key === 'hill' && (S.mio.hill || S.mio.joined)) {
    const express = Mountain.state().links.includes(5) ? [['ロープウェイで山頂駅へ',()=>MioField.climb(true)]] : [];
    if (!S.mio.hill) return dialog('裏山の石段','わんぱくの森、轟ヶ渓谷、地獄谷を今の仲間と探索できます。',
      [['裏山を歩く',()=>MioField.climb(),'primary'], ...express, ['戻る',closePanel]]);
    const msg = !Party.full() || Party.has(0)
      ? '澪「ここを上って、沢に沿って行くと源泉よ」'
      : '澪と合流するために、交代する人を選びます。';
    return dialog('裏山の石段',msg+'<br>山道の南の石段から団地に戻れます。',
      [['澪と裏山へ',()=>MioField.climb(),'primary'],...express,['あとで',closePanel]],0);
  }
  if (n.key === 'office') return moveArea(Office.area);
  if (n.key === 'plazaWest') return Akane.plaza();
  if (n.key === 'underground') return Akane.underground();
  if ((n.key==='phone'||n.key==='lobby')&&Akane.arrive(n.key))return;
  if (n.key==='phone'&&S.akane?.pending==='phone')return Akane.option()[1]();
  if (n.key === 'phone') return dialog('管理室の電話', '今は鳴っていない。', [['戻る', closePanel]]);
  if (n.key === 'lobby') return directory(S.area);
  if (n.key === 'blue') return moveArea(Bathhouse.menArea);
  if (n.key === 'red') return dialog('女湯', '営業中だ。こちらからは入れない。', [['戻る', closePanel]]);
  if (n.key === 'exit' && S.area === Bathhouse.menArea) return moveArea(6);
  if (n.key === 'exit') return moveArea(isFlat(S.area) ? blockFor(S.area) : 0);
  if (n.key === 'd6' && need('bath').length) return act(places.find((p) => p.key === 'bath'));
  if (n.key[0] === 'd') return enter(Number(n.key[1]));
  if (n.key === 'tea' || n.key === 'spa' || n.key === 'soak') {
    S.hp = maxHP();
    S.mp = 6;
    save();
    const opts = [['戻る', closePanel]];
    if (n.key !== 'tea') globalThis.FieldSound?.action('soak');
    if (n.key === 'spa') {
      const friends = Party.ids().filter(id => S.bonds[id]);
      opts.unshift(...friends.map(id => [(friends.length > 1 ? residents[id].first + 'と' : '') + '二人で過ごす', () => date(id)]));
    }
    return dialog(n.name, 'HPと気合がいっぱいになった。', opts);
  }
  const i = foes.findIndex((f) => f.key === n.key);
  if (i >= 0) return battle(i);
  const found = finishTarget(n.key);
  if (found.length) {
    refresh();
    return dialog(n.name, found.map((r) => finds[r.id]).join(' '), [
      [found[0].first + 'に報告', () => follow(found[0].id), 'primary'],
      ['あとで', closePanel],
    ]);
  }
  if (n.key === 'slide'&&!S.episodes?.[19]?.done)return Akane.episodeOption(19)[1]();
  if (n.key === 'bath') return enter(6);
  if (n.key === 'vend') {
    const buy = () => {
      if (S.coins < 50) return;
      S.coins -= 50;
      globalThis.FieldSound?.action('buy');
      S.drinks++;
      save();
      act(n);
    };
    return dialog(
      '自販機',
      '冷たい牛乳　１本50円　／　HPを最大30回復。戦闘外は「持ち物」から飲めます。<br>所持金 ' + S.coins + '円　　牛乳 ' + S.drinks + '本',
      [
        ['１本買う', buy, S.coins < 50 ? 'off' : 'primary'],
        ['戻る', closePanel],
      ],
      null,
      closePanel,
    );
  }
  const scenes = {
    bike: '赤い自転車の前籠に、片方だけ指の短い軍手が見える。',
    bench: '木陰のベンチだ。少し腰かけていこう。HPと気合が全快した。',
    slide: 'すべり台の赤い塗料が日にまぶしい。',
    flower: '朝顔の蔓が柵に絡みついている。',
  };
  if (n.key === 'bench') {
    S.hp = maxHP();
    S.mp = 6;
    save();
  }
  dialog(n.name, scenes[n.key]);
}
function enter(id) {
  if (id !== 6 || S.wins[3]) return moveArea(id);
  if (S.mio.hill) return dialog('ひなた湯　臨時休業','湯口からはまだ一滴も出ていない。源泉は裏山の上だ。',
    [['裏山の石段へ案内',()=>go(hillGate),'primary'],['戻る',closePanel]]);
  if (!allKeys()) {
    const i = S.wins.findIndex((w) => !w);
    return dialog(
      'ひなた湯　臨時休業',
      '宇宙から来た湯だこ大王が、戻ったお湯を独り占めしている！　３種類の敵から道具を取り戻せば中へ入れる。<br><b>まだ必要なもの　</b>' +
        foes
          .slice(0, 3)
          .filter((_, j) => !S.wins[j])
          .map((f) => f.loot)
          .join('・'),
      [
        [foes[i].name + 'の所へ', () => go(places[i])],
        ['戻る', closePanel],
      ],
    );
  }
  dialog(
    '湯だこ大王',
    '「お湯はぜんぶ、わしの星に持って帰るたこ！」<br>リモコンで母船を下ろし、鍵と蛇口でボイラーを再始動。あとは大王を追い出すだけだ。',
    [
      ['大王に挑む', () => battle(3), 'primary'],
      ['準備する', closePanel],
    ],
  );
}

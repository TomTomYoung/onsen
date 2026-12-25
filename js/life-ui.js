'use strict';
function clockFace() {
  const hour = (S.time % 1440) / 60;
  const night = hour < 5 || hour >= 19.5;
  const dusk = (hour >= 17 && hour < 19.5) || (hour >= 5 && hour < 6.5);
  const area = isFlat(S.area);
  const b = el('houseAgenda');
  b.disabled = !area;
  b.onclick = area ? () => agenda(S.area - 10, closePanel) : null;
  el('game').classList.toggle('indoors', area);
  el('light').style.background = night
    ? area
      ? 'radial-gradient(ellipse at 50% 80%,#ffbf7230,#20235b54 62%,#0e184c88)'
      : '#19185378'
    : dusk
      ? 'linear-gradient(125deg,#ffa75147,#74264b45)'
      : 'transparent';
  el('clock').innerHTML =
    '<span>' +
    (1 + Math.floor(S.time / 1440)) +
    '日目</span>　<b>' +
    fmt(S.time) +
    '</b> ' +
    (S.rate === 0 ? 'Ⅱ' : S.rate > 1 ? '×' + S.rate : '▾');
  el('sun').innerHTML = night ? '☾' : icon('sun', 2);
}
function clockPanel() {
  const waitTo = (t) => jump(midnight(S.time) + t + (S.time % 1440 >= t ? 1440 : 0));
  const options = [
    ['15分進める', () => jump(S.time + 15)],
    ['１時間進める', () => jump(S.time + 60)],
    ['夕方 17時まで', () => waitTo(1020)],
    ['朝 ７時まで', () => waitTo(420)],
    ...[0, 1, 4, 12].map((rate, i) => [
      (S.rate === rate ? '✓ ' : '') + ['時間を止める', '等速', '４倍速', '12倍速'][i],
      () => {
        S.rate = rate;
        save();
        closePanel();
      },
    ]),
  ];
  panel(
    '<section class="panel sheet">' +
      heading('団地の時計', Math.floor(S.time / 1440) + 1 + '日目　' + fmt(S.time)) +
      '<div class="info">等速では現実の１秒でゲーム内の１分が進みます。会話・戦闘・メニュー中は止まります。<br>時間を進めると、今いる場所で住人の行動の続きを見られます。<br>住戸の左上から予定を確認できます。留守のときは玄関で帰宅を待てます。</div><div class="timeopts">@options</div></section>',
    options,
    closePanel,
    '',
    4,
  );
}
function toApartment(id) {
  go(point('visit', address(id), 480, 480, flatArea(id)));
}
function directory(block = blockFor(S.area)) {
  if (block === Office.area) block = 2;
  if (!block || block === 6) block = 1;
  const opts = [],
    list = [];
  for (let i = 1; i <= 5; i++) {
    opts.push([i + '号棟', () => directory(i)]);
  }
  const tabs = opts
    .map(
      ([label], i) =>
        '<button class="choice ' +
        (i === block - 1 ? 'primary' : '') +
        '" data-i="' +
        i +
        '">' +
        label +
        '</button>',
    )
    .join('');
  for (const r of residents.slice((block - 1) * 6, block * 6)) {
    const id = r.id,
      h = households[id],
      p = lifeAt(id),
      here = p.area === flatArea(id) && S.buddy !== id;
    list.push(
      '<button class="unit" data-i="' +
        opts.length +
        '">' +
        face(id, 64) +
        '<span><strong>' +
        r.room +
        '号室　' +
        r.name +
        '</strong><br>' +
        hobbies[h.craft] +
        '　<span class="label">' +
        (S.buddy === id ? '同行中' : here ? '在宅・' + (p.moving ? '移動中' : p.place) : '外出中') +
        '</span><br><small>' +
        h.object +
        '</small></span></button>',
    );
    opts.push([address(id), () => toApartment(id)]);
  }
  panel(
    '<section class="panel sheet units">' +
      heading('住戸を訪ねる', '部屋を選んで玄関へ。本人に会うときは住人帳から。') +
      '<div class="tabs">' +
      tabs +
      '</div><div class="homes">' +
      list.join('') +
      '</div><div class="label">各棟３階、各階２戸。留守の家も管理人として訪問できます。</div></section>',
    opts,
    closePanel,
    '',
    2,
    5,
  );
}
function agenda(id, back = () => profile(id)) {
  const r = residents[id],
    events = scheduleFor(id),
    p = lifeAt(id);
  const rows = [],
    opts = [];
  for (let i = 0; i < events.length; i++) {
    const e = events[i],
      now = p.event === e;
    const at = Math.ceil(e.at + e.duration);
    rows.push(
      '<button class="period ' +
        (now ? 'present' : '') +
        '" data-i="' +
        i +
        '"><b>' +
        fmt(at) +
        '</b><small>' +
        e.place +
        '</small><span>' +
        e.label +
        '</span></button>',
    );
    opts.push([
      e.label,
      () => {
        let time = midnight(S.time) + at;
        if (time < S.time && !now) time += 1440;
        if (now) time = Math.max(time, S.time);
        jump(time);
        toast(fmt(S.time) + '　' + r.first + '　／　' + lifeHint(id));
      },
    ]);
  }
  const actions = [
    ['自宅へ行く', () => toApartment(id)],
    ['本人に会う', () => go(home(r))],
    ['住人帳へ', () => profile(id)],
  ];
  const tail = actions
    .map(([label], i) => '<button class="choice" data-i="' + (events.length + i) + '">' + label + '</button>')
    .join('');
  panel(
    '<section class="panel sheet schedule">' +
      heading(r.name + 'の一日', address(id) + '　' + fmt(S.time)) +
      '<div class="label">現在　' +
      lifeHint(id) +
      '</div><div class="times">' +
      rows.join('') +
      '</div><div class="footnote">時刻は到着の目安です。予定を選ぶとその時刻まで待ちます。過ぎた予定は翌日です。<br>同行中は主人公と行動し、別れるとその時刻の生活に戻ります。</div><div class="choices">' +
      tail +
      '</div></section>',
    [...opts, ...actions],
    back,
    '',
    2,
    Math.max(0, events.indexOf(p.event)),
  );
}

function visitOptions(id) {
  const p = lifeAt(id);
  if (p.moving || p.area !== id + 10 || S.area !== p.area || !reachable(p, 90)) return [];
  const h = households[id],
    r = residents[id];
  if (p.k === 'table') {
    const ticket = midnight(S.time) + p.event.at;
    if (S.meals[id] === ticket) return [];
    let meal = p.label;
    if (meal === '朝ごはん') meal = '炊きたてのご飯とお味噌汁';
    if (meal === '昼ごはん') meal = 'おにぎりとお茶';
    return [
      [
        '食卓を囲む',
        () => {
          S.hp = maxHP();
          S.mp = 6;
          S.meals[id] = ticket;
          save();
          dialog(
            r.name,
            '「もう一人分くらいあるわよ。よかったら座って」<br>' +
              r.first +
              'と' +
              meal +
              'をいただいた。HPと気合が全快した。',
            [
              ['話を続ける', () => talk(id)],
              ['ごちそうさま', closePanel],
            ],
            id,
          );
        },
      ],
    ];
  }
  if (p.k === 'desk')
    return [
      [
        '作業の話',
        () =>
          dialog(
            r.name,
            workLines[id],
            [
              ['話を続ける', () => talk(id)],
              ['戻る', closePanel],
            ],
            id,
          ),
      ],
    ];
  return [];
}

// While she is away, advance to the exact crossing back through her front door.
function houseAction() {
  if (!isFlat(S.area)) return null;
  const id = S.area - 10,
    r = residents[id];
  if (S.buddy === id) return ['同行中の' + r.first, () => profile(id, false)];
  if (lifeAt(id).area === S.area) return [r.first + 'と話す', () => go(home(r))];
  for (const e of scheduleFor(id)) {
    const leg = e.legs.find((l) => l.start.area === S.area);
    if (!leg) continue;
    const at = e.at + leg.t;
    if (at > S.time % 1440 && e.dest.area === S.area) {
      return [
        fmt(Math.ceil(at)) + ' 帰宅を待つ',
        () => {
          // Leave the entrance clear when waiting right in the doorway.
          if (Math.abs(S.x - 480) <= 35 && S.y > 435) {
            S.x = 540;
            S.y = 470;
          }
          jump(midnight(S.time) + Math.ceil(at));
          toast(r.first + 'が帰ってきた。', 1400);
        },
      ];
    }
  }
  return ['予定を見る', () => agenda(id, closePanel)];
}

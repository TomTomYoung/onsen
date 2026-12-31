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
    dayLabel(S.time) +
    '</span> <b>' +
    fmt(S.time) +
    '</b> ' +
    (S.rate === 0 ? 'Ⅱ' : S.rate > 1 ? '×' + S.rate : '▾');
  el('sun').innerHTML = night ? '☾' : icon('sun', 2);
}
function clockPanel() {
  const waitTo = (t) => waitUntil(midnight(S.time) + t + (S.time % 1440 >= t ? 1440 : 0));
  const options = [
    ['15分進める', () => waitUntil(S.time + 15)],
    ['１時間進める', () => waitUntil(S.time + 60)],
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
      heading('団地の時計', dayLabel(S.time) + '　' + fmt(S.time)) +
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
      here = p.area === flatArea(id) && !Party.has(id);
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
        (Party.has(id) ? '同行中' : here ? '在宅・' + (p.moving ? '移動中' : p.place) : '外出中') +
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
      '</div><div class="label">各棟３階、各階２戸。留守の家も用務員として訪問できます。</div></section>',
    opts,
    closePanel,
    '',
    2,
    5,
  );
}
// Player waits may span days. Pause at the next compulsory story beat before
// applying an arrival message, initiating a chase or granting any interaction.
function waitUntil(t) {
  const due = Mio.nextInterrupt();
  jump(Math.max(S.time, Math.min(t, due)));
  return !Mio.wake();
}
function waitForResident(id) {
  const r = residents[id], p = lifeAt(id);
  if (!p.away) return go(home(r));
  const t = midnight(S.time) + p.event.next;
  dialog(r.name + 'は団地の外です',
    p.place + 'で「' + p.label + '」。' + fmt(t) + (p.event.mount?'に':'に銭湯通りの') + p.event.gate + 'へ戻ります。',
    [
      ...(p.event.mount && (S.mio.hill||S.mio.joined) ? [['裏山の石段へ',()=>go(hillGate)]]:[]),
      [fmt(t) + 'まで待って会う', () => { if (waitUntil(t)) go(home(r)); }, 'primary'],
      ['週間予定', () => agenda(id, () => waitForResident(id))],
      ['戻る', closePanel],
    ]);
}
// The profile offers a single trip to the next shared activity. Keep the
// ordinary request as the default action, even for a first-time visitor.
function appointmentOption(id) {
  if (Party.has(id)) return null;
  const day = weeklyLife[id].findIndex((d) => d?.am.meeting || d?.pm?.meeting);
  if (day < 0) return null;
  let start = midnight(S.time) + ((day - weekday(S.time) + 7) % 7) * 1440;
  const row = scheduleFor(id, start).find((e) => e.meeting);
  if (Party.has(row.partner)) return null;
  if (start + row.next <= S.time) start += 7 * 1440;
  const time = start + meetingTime(row, start);
  const when = time <= S.time ? '今' : dayLabel(time) + ' ' + fmt(time);
  const due = Mio.nextInterrupt();
  const label = due <= time ? row.label + 'の前に、' + dayLabel(due) + ' ' + fmt(due) + 'の「澪の話」へ'
    : when + '　' + row.label + (time <= S.time ? 'へ' : 'まで待つ');
  return [label, () => {
    if (waitUntil(time)) go(home(residents[id]));
  }];
}
function agenda(id, back = () => profile(id), offset = 0) {
  const r = residents[id], p = lifeAt(id);
  const start = midnight(S.time) + offset * 1440;
  const events = scheduleFor(id, start);
  const opts = [], tabs = [], rows = [];
  for (let i = 0; i <= 7; i++) {
    const t = midnight(S.time) + i * 1440;
    const day = weekdays[weekday(t)];
    const name = (i === 0 ? '今日' : i === 1 ? '明日' : i === 7 ? '翌週' : (Math.floor(t / 1440) + 1) + '日目');
    tabs.push('<button class="week-day" data-i="' + i + '" aria-pressed="' + (offset === i) +
      '"><b>' + day + '</b> ' + name + '</button>');
    opts.push([name, () => agenda(id, back, i)]);
  }
  const first = opts.length;
  for (const e of events) {
    const now = !offset && p.event === e;
    const at = e.meeting ? meetingTime(e, start) : arrivalTime(e);
    const past = start + e.next <= S.time;
    const place = e.mount ? ({shrine:'森の稲荷社',oak:'クヌギ林',falls:'裏山・大滝',inn:'旧温泉旅館'})[e.mount] : (e.gate ? '外・' : '') + e.place;
    const label = e.meeting && Party.has(e.partner) ? '一人で' + meetings[e.meeting][3] : e.label;
    rows.push('<button class="period' + (now ? ' present' : '') + '" data-i="' + opts.length +
      '"' + (past ? ' disabled' : '') + '><b>' + fmt(at) + '</b><small>' + place +
      '</small><span>' + label + '</span></button>');
    opts.push([label, () => {
      if (!waitUntil(start + at)) return;
      toast(weekdays[weekday(S.time)] + '曜 ' + fmt(S.time) + '　' + r.first + '　／　' + lifeHint(id), 6500);
      if (Party.has(id) || (lifeAt(id).area === flatArea(id) && S.area === flatArea(id))) return;
      const visit = document.createElement('button');
      visit.textContent = lifeAt(id).away ? '戻りを待つ' : '会いに行く';
      visit.onclick = () => {
        el('toast').hidden = true;
        go(home(r));
      };
      el('toast').append(visit);
    }, past ? 'off' : '']);
  }
  const actions = [
    ['自宅へ行く', () => toApartment(id)],
    [p.away ? '戻りを待って会う' : '本人に会う', () => go(home(r)), Party.has(id) ? 'off' : ''],
    ['住人帳へ', () => profile(id)],
  ];
  const tail = actions.map(([label, , state], i) =>
    '<button class="choice" data-i="' + (opts.length + i) + '"' +
    (state === 'off' ? ' disabled' : '') + '>' + label + '</button>').join('');
  const due = Mio.nextInterrupt();
  const note = due < start + 1440 && due >= S.time
    ? dayLabel(due) + ' ' + fmt(due) + ' に「澪の話」で時間送りが止まります。'
    : Party.has(id)
      ? '同行中は予定を休みます。選ぶと時間だけが進み、別れた時点の予定に戻ります。'
      : '行を選ぶとその時刻まで待ちます。過ぎた予定は翌週を選択。外＝団地外';
  panel(
    '<section class="panel sheet schedule">' +
      heading(r.name + 'の週間予定', address(id) + '　現在 ' + dayLabel(S.time) + ' ' + fmt(S.time)) +
      '<div class="label">' + lifeHint(id) + '</div><div class="week-tabs">' + tabs.join('') +
      '</div><div class="times">' + rows.join('') +
      '</div><div class="footnote">Q / E で曜日変更　' + note +
      '</div><div class="choices">' + tail + '</div></section>',
    [...opts, ...actions], back, '', 2,
    offset ? offset : first + events.findIndex((e) => e.next > S.time % 1440),
  );
  el('overlay').querySelector('.schedule').onDay = (delta) => agenda(id, back, (offset + delta + 8) % 8);
}

function meetingOptions(id, p) {
  if (!p.together || S.area !== p.area || !reachable(p, 90)) return [];
  const [ids, , , , one, two] = meetings[p.event.meeting];
  const [a, b] = ids.map((guest) => residents[guest].first);
  return [[
    '二人の話を聞く',
    () => dialog(a + 'と' + b, a + '「' + one + '」<br>' + b + '「' + two + '」',
      [['話を続ける', () => talk(id)], ['戻る', closePanel]], null, closePanel,
      weekdays[weekday(S.time)] + '曜　' + p.place),
  ]];
}

function visitOptions(id) {
  const p = lifeAt(id);
  if (p.together) return meetingOptions(id, p);
  if (p.moving || p.area !== id + 10 || S.area !== p.area || !reachable(p, 90)) return [];
  const r = residents[id];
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
            GameStory.settings.messages.room.meal+'<br>' +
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

// Find an actual front-door crossing, including a return after midnight.
function nextReturn(id, time = S.time) {
  for (let offset = 0; offset <= 7; offset++) {
    const start = midnight(time) + offset * 1440;
    for (const e of scheduleFor(id, start)) {
      if (e.dest.area !== flatArea(id)) continue;
      const leg = e.legs.find((l) => l.start.area === flatArea(id));
      if (!leg || leg.t === 0) continue;
      const at = start + e.at + leg.t;
      if (at > time) return Math.ceil(at);
    }
  }
}
function houseAction() {
  if (!isFlat(S.area)) return null;
  const id = S.area - 10, r = residents[id];
  if (Party.has(id)) return ['同行中の' + r.first, () => profile(id, false)];
  if (lifeAt(id).area === S.area) return [r.first + 'と話す', () => go(home(r))];
  const at = nextReturn(id);
  if (at == null) return ['予定を見る', () => agenda(id, closePanel)];
  return [
    (midnight(at) === midnight(S.time) ? '' : '翌') + fmt(at) + ' 帰宅を待つ',
    () => {
      if (Math.abs(S.x - 480) <= 35 && S.y > 435) {
        S.x = 540;
        S.y = 470;
      }
      if (waitUntil(at) && lifeAt(id).area === S.area) toast(r.first + 'が帰ってきた。', 1400);
    },
  ];
}

'use strict';
// Every area transition uses a pair of walkable thresholds. The player and the
// 30 daily simulations share these edges and the same floor graph.
const publicStops = [
  [810, 610, '噴水の南'],
  [375, 350, '１号棟前'],
  [550, 345, '２号棟の西'],
  [520, 535, '噴水の西'],
  [1330, 350, '３号棟前'],
  [1100, 585, '自販機前'],
  [165, 965, '４号棟前'],
  [415, 610, '遊び場の南'],
  [1150, 965, '５号棟前'],
  [1430, 610, '駐輪場の南'],
  [640, 435, '北西のベンチ'],
  [205, 535, 'すべり台'],
  [910, 345, '２号棟の東'],
  [950, 605, '南東の花壇'],
  [615, 605, '噴水の南西'],
  [705, 960, 'ひなた湯の前'],
  [880, 965, '銭湯通り'],
];
const hallSpots = [
  [245, 305],
  [825, 285],
  [345, 455],
  [745, 455],
  [135, 395],
  [645, 280],
];
const threshold = (area, x, y) => ({ area, x, y });
function crossing(from, to) {
  if (from === to) return null;
  const outside = () => threshold(0, Office.street.x, Office.street.y);
  if (from === Office.area) return [threshold(from, Office.exit.x, Office.exit.y - 10), outside()];
  if (from === 0 && to === Office.area) return [outside(), threshold(to, Office.inside.x, Office.inside.y)];
  if (isFlat(from)) return [threshold(from, 480, 505), threshold(blockFor(from), 480, 225)];
  if (from === 0) {
    const b = blockFor(to);
    return [threshold(0, Math.round(doors[b - 1][0] / 5) * 5, b > 3 ? 960 : 345), threshold(b, 480, 450)];
  }
  if (from === blockFor(to) && isFlat(to)) return [threshold(from, 480, 225), threshold(to, 480, 505)];
  return [
    threshold(from, 480, 450),
    threshold(0, Math.round(doors[from - 1][0] / 5) * 5, from > 3 ? 960 : 345),
  ];
}
const pathMemo = new Map(),
  diaries = [];
function section(a, b) {
  const tag = [a.area, a.x, a.y, b.x, b.y].join('/');
  if (pathMemo.has(tag)) return pathMemo.get(tag);
  const path = [a, ...pathTo(a, b, a.area, 0)];
  if (dist(path.at(-1), b) > 4) throw Error('Disconnected room: ' + tag);
  const out = [a];
  let dx = 0,
    dy = 0;
  for (let i = 1; i < path.length; i++) {
    const u = path[i].x - path[i - 1].x,
      v = path[i].y - path[i - 1].y;
    if (i > 1 && (u !== dx || v !== dy)) out.push(threshold(a.area, path[i - 1].x, path[i - 1].y));
    dx = u;
    dy = v;
  }
  out.push(b);
  pathMemo.set(tag, out);
  return out;
}
function commute(a, b) {
  const legs = [];
  let duration = 0;
  function walkTo(p) {
    const path = section(a, p);
    for (let j = 1; j < path.length; j++) {
      const start = path[j - 1],
        end = path[j],
        dt = dist(start, end) / 75;
      if (dt > 0) legs.push({ start, end, t: duration, dt });
      duration += dt;
    }
  }
  while (a.area !== b.area) {
    const [exit, entry] = crossing(a.area, b.area);
    walkTo(exit);
    a = entry;
  }
  walkTo(b);
  return { legs, duration };
}
function scheduleFor(id) {
  if (diaries[id]) return diaries[id];
  const h = households[id],
    r = residents[id],
    spots = flats[id].spots;
  const rows = [];
  const add = (at, k, label) => {
    let dest, place;
    if (k === 'hall') {
      dest = threshold(r.block, ...hallSpots[id % 6]);
      place = r.block + '号棟 集会室';
    } else if (typeof k === 'number') {
      const [x, y, l] = publicStops[k];
      dest = threshold(0, x, y);
      place = l;
    } else {
      const p = spots[k];
      dest = threshold(p.area, Math.round(p.x / 5) * 5, Math.round(p.y / 5) * 5);
      place = k === 'desk' ? hobbies[h.craft] : roomNames[k];
    }
    rows.push({ at, k, dest, place, label });
  };
  const wake = minutes(h.wake),
    lunch = minutes(h.noon),
    leave = minutes(h.afternoon),
    back = minutes(h.evening),
    sleep = minutes(h.sleep);
  add(0, 'bed', '就寝中');
  add(wake, 'stove', '朝食を作る');
  add(wake + 24, 'table', '朝ごはん');
  add(wake + 44, 'sink', '食器を洗う');
  add(wake + 61, 'laundry', '洗濯');
  add(minutes(h.morning), h.am, h.amText);
  add(lunch, 'stove', '昼食を作る');
  add(lunch + 46, 'table', '昼ごはん');
  add(lunch + 70, 'sink', '昼の洗い物');
  if (leave > lunch + 105) add(lunch + 88, 'desk', h.work);
  add(leave, h.pm, h.pmText);
  add(back, 'stove', '夕食の支度');
  add(back + 57, 'table', h.dish);
  add(back + 85, 'sink', '夕食の片づけ');
  add(back + 104, 'desk', h.work);
  add(sleep - 47, 'tub', 'お風呂の支度');
  add(sleep - 22, 'entry', '戸締まり');
  add(sleep, 'bed', '就寝中');
  for (let i = 0; i < rows.length; i++) {
    const e = rows[i];
    e.next = rows[i + 1]?.at ?? 1440;
    const from = rows[i - 1]?.dest || e.dest;
    Object.assign(e, commute(from, e.dest));
    if (e.next <= e.at + e.duration) throw Error('Schedule overlaps ' + id + ' ' + e.label);
  }
  diaries[id] = rows;
  return rows;
}
function lifeAt(id, time = S.time, includeParty = true) {
  if (includeParty && S.buddy === id)
    return {
      area: S.area,
      x: S.x,
      y: S.y,
      k: 'buddy',
      place: '同行中',
      label: 'あなたと同行中',
      moving: false,
    };
  const day = time % 1440,
    e = scheduleFor(id).findLast((row) => row.at <= day);
  const elapsed = day - e.at;
  if (elapsed < e.duration) {
    const l = e.legs.find((p) => p.t + p.dt > elapsed);
    const a = l.start,
      b = l.end,
      f = (elapsed - l.t) / l.dt;
    return {
      area: a.area,
      x: a.x + (b.x - a.x) * f,
      y: a.y + (b.y - a.y) * f,
      dir: direction(b.x - a.x, b.y - a.y),
      moving: true,
      place: e.place,
      k: e.k,
      label: e.place + 'へ移動',
      event: e,
    };
  }
  return { ...e.dest, k: e.k, label: e.label, moving: false, place: e.place, event: e };
}
// A conversation target always follows the resident, even during a change of area.
function home(r) {
  const state = lifeAt(r.id);
  return { ...point('r' + r.id, r.name, state.x, state.y, state.area), id: r.id, state };
}
function where(r) {
  const p = lifeAt(r.id);
  if (p.moving) return (isFlat(p.area) ? address(r.id) : p.area ? p.area + '号棟' : '屋外') + '→' + p.place;
  return (isFlat(p.area) ? address(r.id) + ' ' : '') + p.place;
}
function syncLiving() {
  if (!field) return;
  const visible = residents
    .filter((r) => S.buddy !== r.id)
    .map(home)
    .filter((n) => n.area === S.area);
  if (visible.length !== field.locals.length || visible.some((n, i) => n.id !== field.locals[i].id)) {
    const existing = new Map(field.locals.map((f) => [f.id, f]));
    for (const f of field.locals) {
      if (!visible.some((n) => n.id === f.id)) {
        field.layer.remove(f.sprite, true, true);
        field.layer.remove(f.shadow, true, true);
        f.tag.remove();
      }
    }
    field.figures = field.figures.filter((n) => n.id == null);
    field.list = field.list.filter((n) => n.id == null);
    field.locals = visible.map((n) => {
      const old = existing.get(n.id);
      if (!old) field.mount(n);
      else field.figures.push(old);
      return old || n;
    });
    field.list.push(...field.locals);
    hud();
  }
  visible.forEach((s, i) => Object.assign(field.locals[i], s));
}
function advanceTime(ms) {
  if (lock || !S.rate || document.hidden) return;
  const prev = Math.floor(S.time);
  S.time += (Math.min(100, ms) / 1000) * S.rate;
  syncLiving();
  if (route?.id != null) {
    const target = home(residents[route.id]);
    if (target.area !== route.area || dist(target, route) > 37) {
      route = target;
      plan();
    }
  }
  if (Math.floor(S.time) !== prev) {
    hud();
    if (Math.floor(S.time) % 10 === 0) save();
  }
}
function jump(t) {
  closePanel();
  S.time = t;
  refresh();
}
function lifeHint(id) {
  const p = lifeAt(id);
  if (p.k === 'buddy') return '同行中';
  return (
    where(residents[id]) +
    '　' +
    (p.moving ? '移動中' : p.label) +
    '　／　次の移動 ' +
    fmt(p.k === 'bed' && p.event.next === 1440 ? minutes(households[id].wake) : p.event.next)
  );
}

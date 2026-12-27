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
  [1025, 605, '花壇の東'],
  [795, 965, 'ひなた湯の東'],
  [1355, 610, '駐輪場前'],
  [715, 345, '２号棟前'],
  [200, 610, '遊び場の入口'],
  [355, 960, '４号棟の東'],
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
  if (from === Bathhouse.menArea) return [threshold(from, 480, 500), threshold(6, Bathhouse.doors[0].x, 270)];
  if (from === 6 && to === Bathhouse.menArea)
    return [threshold(6, Bathhouse.doors[0].x, 200), threshold(to, 480, 465)];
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
  diaries = new Map();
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
function destination(id, activity) {
  const { k, meeting } = activity;
  if (meeting) {
    const [ids, stop, dx, title] = meetings[meeting];
    const side = ids.indexOf(id);
    if (side < 0) throw Error('Wrong guest: ' + meeting);
    const partner = ids[1 - side];
    const [x, y, place] = publicStops[stop];
    return { k: stop, dest: threshold(0, x + side * dx, y), place, meeting, partner,
      label: residents[partner].first + 'と' + title };
  }
  if (k === 'away') {
    if (activity.mount) return {...activity,dest:threshold(0,1450,605),gate:'裏山の石段'};
    // Only the threshold belongs to this map. Her shift is spent off-map.
    const west = [1, 4].includes(residents[id].block);
    return { ...activity, dest: threshold(0, west ? 40 : 1495, 965), gate: west ? '西口' : '東口' };
  }
  if (k === 'hall') {
    const block = residents[id].block;
    return { ...activity, dest: threshold(block, ...hallSpots[id % 6]), place: block + '号棟 集会室' };
  }
  if (typeof k === 'number') {
    const [x, y, place] = publicStops[k];
    return { ...activity, dest: threshold(0, x, y), place };
  }
  // The same seat can also be used for resting or family time. Only a meal
  // gets the meal action, and only the resident's own work gets its dialogue.
  const spot = { living: 'table', project: 'desk' }[k] || k;
  const p = flats[id].spots[spot];
  const dest = threshold(p.area, Math.round(p.x / 5) * 5, Math.round(p.y / 5) * 5);
  return { ...activity, dest, place: spot === 'desk' ? hobbies[households[id].craft] : roomNames[spot] };
}

function dayPlan(id, day, photo) {
  const h = households[id];
  const d = weeklyLife[id][day] || {
    am: { k: h.am, label: h.amText }, pm: { k: h.pm, label: h.pmText },
  };
  const rows = [];
  const add = (at, k, label) =>
    rows.push({ at, ...destination(id, typeof k === 'object' ? k : { k, label }) });
  const delay = d.delay || 0;
  const wake = Math.min(minutes(h.wake) + delay, d.start ? minutes(d.start) - 85 : Infinity);
  const sleep = day === 0 ? minutes(h.sleep) : Math.min(1425, minutes(h.sleep) + Math.floor(delay / 2));
  const back = d.end ? minutes(d.end) : d.pm?.meeting ? 1010 : minutes(h.evening);
  const returning = weeklyLife[id][(day + 6) % 7]?.patrol;
  add(0, 'bed', returning ? '夜回りから帰って就寝' : '就寝中');
  add(wake, 'stove', d.start ? '朝食と弁当の支度' : '朝食を作る');
  add(wake + 24, 'table', '朝ごはん');
  add(wake + 44, 'sink', '食器を洗う');
  if (!d.rest) add(wake + 61, 'laundry', '洗濯');
  if (d.start) {
    add(minutes(d.start), d.am);
  } else {
    const morning = d.am.meeting ? 555 : Math.min(minutes(h.morning) + delay, 615);
    const lunch = d.am.meeting ? 685 : Math.max(minutes(h.noon), morning + 75);
    const leave = d.pm.meeting ? 840 : Math.max(minutes(h.afternoon), lunch + 100);
    add(morning, d.am);
    add(lunch, 'stove', '昼食を作る');
    add(lunch + 46, 'table', '昼ごはん');
    add(lunch + 70, 'sink', '昼の洗い物');
    if (leave > lunch + 105 && !d.rest) add(lunch + 88, 'desk', h.work);
    add(leave, d.pm);
  }
  add(back, 'stove', '夕食の支度');
  add(back + 57, 'table', d.dish || h.dish);
  add(back + 85, 'sink', '夕食の片づけ');
  if (d.patrol) {
    add(1210, 'tub', 'お風呂の支度');
    add(1260, 'hall', '巡回の打ち合わせ');
    add(1310, 8, '５号棟を見回る');
    add(1355, 15, 'ひなた湯の戸締まり');
    add(1405, 16, '銭湯通りを夜回り');
  } else {
    if (photo) add(back + 104, 'living', '鈴と家族写真を飾る');
    else if (d.evening) add(back + 104, 'living', d.evening);
    else if (back + 125 < sleep - 47) add(back + 104, 'desk', h.work);
    add(sleep - 47, 'tub', 'お風呂の支度');
    add(sleep - 22, 'entry', '戸締まり');
    add(sleep, 'bed', '就寝中');
  }
  return rows;
}

// Cache only the reusable plan. A companion, someone still on the road or a
// missing guest must never change the cached timetable for a later visit.
function scheduleFor(id, time = S.time) {
  const day = weekday(time);
  const photo = id === 0 && day === 6 && typeof S !== 'undefined' && !!S.mio?.photo;
  const key = id + '/' + day + '/' + Number(photo);
  if (diaries.has(key)) return diaries.get(key);
  const rows = dayPlan(id, day, photo);
  const prev = dayPlan(id, (day + 6) % 7, false).at(-1).dest;
  for (let i = 0; i < rows.length; i++) {
    const e = rows[i];
    e.next = rows[i + 1]?.at ?? 1440;
    Object.assign(e, commute(rows[i - 1]?.dest ?? prev, e.dest));
    if (e.next <= Math.ceil(e.at + e.duration))
      throw Error('Schedule overlaps ' + id + ' ' + weekdays[day] + ' ' + e.label);
  }
  diaries.set(key, rows);
  return rows;
}
function arrivalTime(e) {
  return Math.ceil(e.at + e.duration);
}
function meetingTime(e, time) {
  const other = scheduleFor(e.partner, time).find((row) => row.meeting === e.meeting);
  return Math.max(arrivalTime(e), arrivalTime(other));
}
function nextWake(id, time = S.time) {
  for (let offset = 0; offset <= 1; offset++) {
    const start = midnight(time) + offset * 1440;
    const wake = start + scheduleFor(id, start)[1].at;
    if (wake > time) return wake;
  }
}
function scenePlaceFor(id, time) {
  if (id === 0 && time === S.time && (S.mio?.run || S.mio?.at)) return Mio.scenePlace();
  return null;
}
function lifeAt(id, time = S.time, includeParty = true) {
  const scene = includeParty && scenePlaceFor(id, time);
  if (scene)
    return { area: null, k: 'scene', place: scene, label: 'イベント中', moving: false };
  if (includeParty && Party.has(id) && S.area === Bathhouse.menArea)
    return { area: 6, x: 300, y: 275, k: 'buddy', place: 'ひなた湯・番台', label: '番台で待っている', moving: false };
  if (includeParty && Party.has(id))
    return {
      area: S.area, x: S.x, y: S.y, k: 'buddy', place: '同行中', label: 'あなたと同行中', moving: false,
    };
  const day = time % 1440,
    e = scheduleFor(id, time).findLast((row) => row.at <= day);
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
  if (e.k === 'away')
    return { area: null, away: true, k: e.k, moving: false, label: e.label, place: e.place, event: e };
  let label = e.label, together = false;
  if (e.meeting) {
    const other = scheduleFor(e.partner, time).find((row) => row.meeting === e.meeting);
    if (includeParty && (Party.has(e.partner) || scenePlaceFor(e.partner, time)))
      label = '一人で' + meetings[e.meeting][3];
    else if (day < other.at + other.duration) label = residents[e.partner].first + 'を待つ';
    else together = day < other.next;
  }
  return { ...e.dest, k: e.k, label, together, moving: false, place: e.place, event: e };
}
// A conversation target always follows the resident, even during a change of area.
function home(r) {
  const state = lifeAt(r.id);
  return { ...point('r' + r.id, r.name, state.x, state.y, state.area), id: r.id, state };
}
function where(r) {
  const p = lifeAt(r.id);
  if (p.away) return '団地外・' + p.place + '（' + fmt(p.event.next) + 'に' + p.event.gate + '）';
  if (p.moving) return (isFlat(p.area) ? address(r.id) : p.area ? p.area + '号棟' : '屋外') + '→' + p.place;
  return (isFlat(p.area) ? address(r.id) + ' ' : '') + p.place;
}
function syncLiving() {
  if (!field) return;
  const visible = residents
    .filter((r) => !Party.has(r.id))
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
    if (target.state.away) return waitForResident(route.id);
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
  if (p.k === 'scene') return p.place + '　イベント中';
  if (p.away) return where(residents[id]) + '　' + p.label;
  const info = where(residents[id]) + '　' + (p.moving ? '移動中' : p.label);
  if (p.moving) return info + '　／　到着 ' + fmt(arrivalTime(p.event));
  const next = p.k === 'bed' ? nextWake(id) : midnight(S.time) + p.event.next;
  return info + '　／　' + (p.k === 'bed' ? '起床 ' : '次の予定 ') +
    (midnight(next) > midnight(S.time) ? '翌' + weekdays[weekday(next)] + '曜 ' : '') + fmt(next);
}

// Keep the first follower in the original save field. All membership changes
// pass through set(), so rearranging an existing member never resets her schedule.
const Party = (() => {
  const size = 3;
  const ids = () => S.buddy == null ? [] : [S.buddy, ...(S.followers || [])];
  const has = id => S.buddy === id || !!S.followers?.includes(id);
  const full = () => ids().length >= size;
  const giant = () => Mio.fullSize() && !full();
  const since = id => S.joinedTimes?.[id] ?? (S.buddy === id ? S.joinedAt : null);
  function normalize() {
    const valid = Array.isArray(S.followers) ? S.followers : [];
    const members = [...new Set([S.buddy, ...valid])].filter(id => Number.isInteger(id) && residents[id]).slice(0, size);
    S.buddy = members[0] ?? null;
    S.followers = members.slice(1);
    S.joinedTimes = Object.fromEntries(members.map(id => [id, since(id) ?? midnight(S.time)]));
    delete S.joinedAt;
  }
  function set(next) {
    if (next.length > size || new Set(next).size !== next.length ||
        next.some(id => !Number.isInteger(id) || !residents[id])) return false;
    const date = midnight(S.time);
    for (const old of ids()) {
      if (next.includes(old)) continue;
      if (S.missed?.date !== date) S.missed = {date, tasks:{}};
      const skipped = S.missed.tasks[old] ??= [];
      for (const e of scheduleFor(old)) {
        if (date + e.next > (since(old) ?? date) && date + e.next <= S.time && !skipped.includes(e.at))
          skipped.push(e.at);
      }
    }
    S.joinedTimes = Object.fromEntries(next.map(id => [id, since(id) ?? S.time]));
    S.buddy = next[0] ?? null;
    S.followers = next.slice(1);
    return true;
  }
  const remove = id => set(ids().filter(other => other !== id));
  function add(id, replace = null) {
    if (has(id)) return false;
    if (replace == null) return set([...ids(), id]);
    return has(replace) && set(ids().map(other => other === replace ? id : other));
  }
  // Mio leads the hike. Her mandatory role ends on returning from the spring.
  function hike() {
    return set([0, ...ids().filter(id => id !== 0)]);
  }
  function story(q) {
    if (!q?.ally) return [];
    if (q.kind === 'show') return [0];
    if (q.kind==='hike') return ids();
    if (S.mio.joined) return [];
    return ['woods','trail','vents','lodge','grotto'].includes(q.map) && !Mio.replaying() ? [0, ...ids().filter(id => id !== 0)].slice(0, size) : [0];
  }
  return {size, ids, has, full, giant, since, normalize, set, remove, add, hike, story};
})();
function changeCompanion(id) {
  return id == null ? Party.set([]) : Party.add(id);
}
function wasPresent(id, e) {
  if (!e) return false;
  const date = midnight(S.time);
  if (Party.has(id) && date + e.next > (Party.since(id) ?? date)) return false;
  return !(S.missed?.date === date && S.missed.tasks[id]?.includes(e.at));
}

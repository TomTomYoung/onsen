'use strict';
const W = 960,
  H = 536,
  step = 5;
const point = (key, name, x, y, area = 0) => ({ key, name, x, y, area });
const places = Object.entries(landmarks).map(([key, [name, , x, y]]) => point(key, name, x, y));
const gates = doors.map(([x, y], i) => point('d' + (i + 1), i === 5 ? 'ひなた湯' : i + 1 + '号棟', x, y));
const rockBath=point('underground','番台・地下湯',480,258,6);
const footbath = point('spa', '足湯で休む', Bathhouse.footbath.x, Bathhouse.footbath.y, 6);
const hillGate = {
  ...point('hill','裏山の石段',1460,604), r:58,
  stairs:{width:105, height:79, bottom:604},
};
const officeGate = point('office', '管理室', Office.door.x, Office.door.y);
function objects(area) {
  const people = residents
    .filter((r) => !Party.has(r.id))
    .map(home)
    .filter((n) => n.area === area);
  if (isFlat(area)) return people.concat(flatObjects(area));
  if (area > 0 && area < 6) people.push(point('lobby', '各住戸へ', 480, 212, area));
  if (area === 0) return people.concat(gates.slice(0, 5), places, officeGate, (S.mio.hill || S.mio.joined) ? [hillGate] : []);
  if (area === Office.area) return [
    point('exit', '外に出る', Office.exit.x, Office.exit.y, area),
    point('phone', S.akane?.pending==='phone'&&Akane.phoneDue()?'電話に出る':'電話を調べる', Office.phone.x, Office.phone.y + 32, area),
  ];
  if (area === Bathhouse.menArea) return [
    point('exit', '番台へ戻る', 480, 511, area),
    point('soak', '湯に浸かる', 480, 425, area),
  ];
  const exit = point('exit', '外に出る', 480, 498, area);
  if (area === 6) return people.concat(exit, footbath, S.episodes?.[5]?.done?[rockBath]:[],
    Bathhouse.doors.map(d => point(d.id, d.label, d.x, d.y, area)));
  return people.concat(exit, point('tea', 'お茶で休む', 480, 331, area));
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// A stair's walkable edges can lie outside the radius of its marker. Keep
// the entire flight active, including the full width of the approach.
function onStairs(p, n) {
  const s = n.stairs;
  return !!s && Math.abs(p.x - n.x) <= s.width / 2 &&
    p.y >= Math.min(s.bottom - s.height, n.y - n.r) &&
    p.y <= Math.max(s.bottom, n.y + n.r);
}
const inReach = (p, n) => onStairs(p, n) || dist(p, n) <= n.r;
function ground(x, y, area, gridNode = false) {
  if (area === Office.area) return Office.pass(x, y);
  if (isFlat(area)) return apartmentFloor(x, y, area);
  if (area === 6) return Bathhouse.lobbyFloor(x, y, true);
  if (area === Bathhouse.menArea) return Bathhouse.floor('bath', x * 1248 / 960, (y - 48) * 630 / 488);
  if (area) {
    if (x < 68 || x > 892 || y < 200 || y > 478) return false;
    return !(x > 390 && x < 570 && y > 285 && y < 390);
  }
  // Edge strips under the trees have two paved pedestrian passages to the south.
  if (y < 327 || y > 987 || x < 40 || x > 1496) return false;
  if (y > 620 && y < 943) return Math.abs(x - 493) < 15 || Math.abs(x - 1046) < 15;
  if (y >= 943) return true;
  if (x <= 459 && y >= 372 && y < 594) {
    if (x < 103 || y <= 413 || x >= 437 || (y >= 540 && (x < 190 || x > 218))) return false;
    if ((x < 270 && y < 530) || (x > 270 && y < 511)) return false;
  }
  if ((x > 1070 && y > 357 && y < 539) || (x >= 1340 && y >= 540 && y < 598)) return false;
  if (y > 362 && y < 461 && ((x >= 545 && x < 618) || (x > 914 && x <= 996))) return false;
  if (y > 356 && y < 407 && x >= 618 && x <= 918) return false;
  if (y > 492 && y < 579 && ((x > 541 && x < 703) || (x > 830 && x < 996))) return false;
  // A horizontal grid edge at y=535 clips the fountain between nodes.
  // Leave 1px for path planning without invalidating existing saved positions.
  const ry = gridNode ? 61 : 60;
  return ((x - 768) / 97) ** 2 + ((y - 475) / ry) ** 2 > 1;
}
const nodes = new Map();
function grid(area) {
  if (nodes.has(area)) return nodes.get(area);
  const width = area ? 192 : 308,
    height = area ? 108 : 205,
    cells = new Uint8Array(width * height);
  for (let i = 0; i < cells.length; i++)
    cells[i] = +ground((i % width) * step, Math.floor(i / width) * step, area, true);
  const nav = { width, cells };
  nodes.set(area, nav);
  return nav;
}
// Flood the reachable grid. A tap on a solid object resolves to the closest walkable point.
function pathTo(start, dest, area, radius = 4) {
  const { width, cells } = grid(area),
    index = (x, y) => Math.round(y / step) * width + Math.round(x / step);
  const xy = (i) => ({ x: (i % width) * step, y: Math.floor(i / width) * step });
  let root = index(start.x, start.y);
  if (!cells[root])
    root = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1]
      .map((d) => root + d)
      .find((i) => cells[i]);
  if (!root) return [];
  const prev = new Int32Array(cells.length),
    q = new Int32Array(cells.length);
  let count = 1,
    best = root,
    closest = Infinity;
  q[0] = root;
  prev[root] = -1;
  for (let j = 0; j < count; j++) {
    let i = q[j],
      d = dist(xy(i), dest);
    if (d < closest) {
      best = i;
      closest = d;
      if (d <= radius) break;
    }
    for (const dx of [-1, 0, 1])
      for (const dy of [-width, 0, width]) {
        const n = i + dx + dy;
        if (cells[n] && !prev[n] && cells[i + dx] && cells[i + dy]) {
          prev[n] = i;
          q[count++] = n;
        }
      }
  }
  const path = [];
  while (best !== root) {
    path.push(xy(best));
    best = prev[best];
  }
  return path.reverse();
}
function newState() {
  return {
    v: 3,
    mio: Mio.fresh(),
    time: 540,
    rate: 1,
    meals: Array(30).fill(-1),
    x: 727,
    y: 610,
    area: 0,
    done: 0,
    expScale: Growth.scale,
    experience: {},
    gear: Weapons.fresh(),
    hp: 52,
    mp: 6,
    drinks: 3,
    coins: 120,
    wins: [0, 0, 0, 0],
    buddy: null,
    followers: [],
    joinedTimes: {},
    stage: Array(30).fill(0),
    track: 0,
    dates: [],
    friends: [],
    bonds: Array(30).fill(0),
  };
}
function level(id = -1) {
  return Growth.at(S.experience[id] || 0);
}
function maxHP() {
  const early = S.mio.hill || (S.mio.run?.kind === 'main' && !S.mio.joined);
  return (early ? 28 : 48) + level() * 4;
}
// Town and story maps have different live HP records. Only the hero carries
// damage between battles. Companions start each encounter at full health.
const Milk = (() => {
  const amount = (hp, max) => hp > 0 ? Math.max(0, Math.min(30, max - hp)) : 0;
  function field(id = -1) {
    const q = S.mio.run, hp = q?.hp ?? S.hp;
    if (fight || q?.duel) return {gain:0, reason:'戦闘中は技で使用'};
    if (!(S.drinks>0)) return {gain:0, reason:'残り０本'};
    if (id !== -1) return {gain:0, reason:'HP満タン'};
    if (hp <= 0) return {gain:0, reason:'使用不可'};
    const gain = amount(hp, q?.max ?? maxHP());
    return {gain, reason:gain ? '' : 'HP満タン'};
  }
  function drink(id = -1) {
    const {gain} = field(id);
    if (!gain) return 0;
    (S.mio.run || S).hp += gain;
    S.drinks--;
    return gain;
  }
  return {amount, field, drink};
})();
function allKeys() {
  return S.wins.slice(0, 3).every((n) => n > 0);
}
function goalFor(id) {
  const r = residents[id];
  if (S.stage[id] === 1) return places.find((n) => n.key === r.target);
  return home(r);
}
function objective() {
  if(typeof EventPlay!=='undefined'&&EventPlay.current?.key==='ask1'&&!S.akane)
    return {label:'噴水広場の西口',sub:'平日の放課後',to:point('plazaWest','西口',460,550)};
  if(S.akane?.pending){
    const to=Akane.waypoint();
    return {label:to.name,sub:to.key==='lobby'?'野中家　／　各住戸へ':'平日　16時から18時',to};
  }
  if (S.track != null) {
    const r = residents[S.track],
      s = S.stage[r.id],
      mark = landmarks[r.target];
    return {
      label: s === 1 ? mark[1] : s === 2 ? r.first + 'に報告する' : r.first + 'に話しかける',
      sub:
        s === 1 ? r.quest + '　／　' + mark[0] : where(r) + '　／　' + (s === 2 ? r.quest : 'お願いを聞く'),
      to: goalFor(r.id),
    };
  }
  if (S.mio.hill) return {label:'裏山の石段へ',sub:'源泉の調査　／　駐輪場の先で澪と合流',to:hillGate};
  if (!S.wins[3]) {
    const f = foes.find((f, i) => !S.wins[i]),
      key = f.key === 'boss' ? 'bath' : f.key;
    return {
      label: f.key === 'boss' ? 'ひなた湯で大王に挑む' : f.name + 'を倒す',
      sub: 'ひなた湯を救え　／　' + landmarks[key][0],
      to: places.find((n) => n.key === key),
    };
  }
  return {
    label: 'ひなた湯でひと休み',
    sub: '営業再開　／　仲間を誘って足湯へ',
    to: blockFor(S.area) === 6 ? footbath : gates[5],
  };
}

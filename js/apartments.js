'use strict';
// B bedroom, L living room, K kitchen, W washroom, D personal work space.
// Three rooms north of the passage. Two south of it with genkan between.
const layouts = [
  'BLKDW',
  'KLBWD',
  'BKLDW',
  'DLKBW',
  'LBKWD',
  'KBLWD',
  'KLBDW',
  'LBKDW',
  'DKLBW',
  'BKLWD',
  'DLKWB',
  'LKBWD',
  'KDLBW',
  'BLDKW',
  'LKBDW',
  'DBLKW',
  'BDLWK',
  'LDKBW',
  'LKDBW',
  'DLBWK',
  'KDBLW',
  'BDKLW',
  'LBWDK',
  'KBWLD',
  'BKDWL',
  'WDKBL',
  'KLDWB',
  'WBLKD',
  'DKBWL',
  'DBKWL',
];
const furnitureNames = {
  bed: '寝具',
  table: '食卓',
  stove: 'コンロ',
  sink: '流し台',
  laundry: '洗濯機',
  tub: '浴槽',
  entry: '玄関棚',
  desk: '仕事道具',
};
const flats = households.map((item, id) => {
  const addressArea = id + 10,
    block = Math.floor(id / 6);
  const types = layouts[id].split('');
  types.splice(4, 0, 'E');
  const parts = [],
    spots = {};
  const sheet = {
    B: ['residence', (id + block) % 3],
    L: ['residence', 3 + ((id + block * 2 + 1) % 3)],
    K: ['utility', (2 * id + block) % 3],
    W: ['utility', 3 + ((block + id + 2) % 3)],
    E: ['foyers', (id + block) % 6],
    D: [item.craft < 6 ? 'atelier' : 'interests', item.craft % 6],
  };
  types.forEach((type, i) => {
    const x = (i % 3) * 320,
      y = i < 3 ? 56 : 320;
    const [atlas, index] = sheet[type];
    const px = (a, b) => ({ x: x + a, y: y + b });
    const add = (key, dx, dy) => {
      spots[key] = {
        ...px(dx, dy),
        key: 'item-' + key,
        station: key,
        area: addressArea,
        name: key === 'desk' ? item.object : furnitureNames[key],
      };
    };
    const tile = { type, x, y, atlas, index };
    parts.push(tile);
    if (type === 'B') {
      add(
        'bed',
        ...[
          [62, 178],
          [246, 178],
          [52, 140],
        ][index],
      );
    }
    if (type === 'L') add('table', 160, 175);
    if (type === 'W') {
      add('laundry', index === 4 ? 50 : 270, 164);
      add('tub', index === 4 ? 246 : 61, 168);
    }
    if (type === 'K') {
      add('stove', 255, 182);
      add('sink', 145, 182);
    }
    if (type === 'E') add('entry', 70, 158);
    if (type === 'D') {
      // Keep the resident beside the object, with a separate hit area on the worktop.
      const dx = [136, 184, 215, 124, 177, 230, 151, 157, 119, 138, 172, 161][item.craft];
      add('desk', dx > 196 ? dx - 40 : dx + 40, 169);
      spots.desk.prop = px(dx, [115, 113, 108, 110, 125, 110, 112, 109, 114, 116, 125, 110][item.craft]);
    }
  });
  return { parts, spots, area: addressArea, id };
});
function flatObjects(a) {
  const flat = flats[a - 10];
  return [...Object.values(flat.spots), point('exit', '集会室へ', 480, 525, a)];
}
function apartmentFloor(x, y, a) {
  if (x < 17 || x > 943 || y < 110 || y > 515) return false;
  const col = Math.floor(x / 320),
    cx = x - col * 320;
  if (y >= 280 && y <= 315) return true;
  if (y > 315 && y < 345) return Math.abs(x - 480) <= 28;
  if (y >= 258 && y < 280) return Math.abs(cx - 160) <= 21;
  if (y >= 345 && col === 1 && y < 441) return Math.abs(x - 480) <= 29;
  // The side doors open onto the clear floor in front of the furniture.
  if (y >= 470 && y <= 505 && (Math.abs(x - 320) <= 22 || Math.abs(x - 640) <= 22)) return true;
  if (cx < 20 || cx > 300) return false;
  const tile = flats[a - 10].parts[col + (y > 315 ? 3 : 0)],
    dy = y - tile.y;
  switch (tile.type) {
    case 'E': return dy > 145 || Math.abs(x - 480) < 30;
    case 'L': return dy >= (cx >= 102 && cx <= 218 ? 171 : 128);
    case 'B':
      if (tile.index === 0) return dy >= (cx < 173 ? 174 : 128);
      if (tile.index === 1) return dy >= (cx > 182 ? 174 : 128);
      return dy >= 138;
    case 'W': return dy >= 161;
    case 'K': return dy >= 177;
    default: return dy >= 157;
  }
}
// Older saves may now be inside the foot of a bed or a table.
function fitApartment(p) {
  if (apartmentFloor(p.x, p.y, p.area)) return;
  p.y = p.y < 280 ? 243 : 510;
  if (!apartmentFloor(p.x, p.y, p.area)) p.x = 480;
}
function renderApartment(scene, add, area) {
  const key = 'home-' + area;
  if (!scene.textures.exists(key)) scene.textures.addImage(key, FieldArt.apartment(flats[area - 10]));
  add(scene.add.image(0, 0, key).setOrigin(0));
}
function roomText(id, k) {
  const item = households[id],
    t = S.time % 1440;
  const plan = scheduleFor(id);
  const activities = plan.filter((e) => wasPresent(id, e));
  const dinner = plan.findLast((e) => e.k === 'table').label;
  const completed = (key) => activities.some((e) => e.k === key && e.at + e.duration <= t && e.next <= t);
  const present = lifeAt(id);
  const busy = present.area === id + 10 && !present.moving &&
    (present.k === k || (k === 'table' && present.k === 'living') || (k === 'desk' && present.k === 'project'));
  const state = busy ? residents[id].first + 'が' + present.label + '。<br>' : '';
  const active = activities
    .filter((e) => e.at + e.duration <= t && ['stove', 'sink', 'table'].includes(e.k))
    .at(-1);
  const label = {
    desk: completed('desk') ? item.result : item.object + 'が出してある。' +
      (activities.some((e) => e.k === 'desk') ? '今日の仕事は「' + item.work + '」。' : ''),
    entry:
      present.area === id + 10
        ? '棚には鍵を置く小皿と、今月の当番表。外履きがそろっている。'
        : '鍵を置く小皿は空だ。家の人は出かけている。',
    laundry: busy
      ? '洗濯槽の中でシャツが回っている。'
      : completed('laundry')
        ? '洗い終えたタオルが籠に重ねてある。'
        : '洗濯籠には昨日の着替えが入っている。',
    bed: busy
      ? '寝息が小さく聞こえる。'
      : '枕元の目覚ましは ' + fmt(nextWake(id)) + ' に合わせてある。',
    stove:
      active?.k === 'stove'
        ? '鍋から湯気が上がる。いい匂いがする。'
        : '献立のメモに「今夜は' + dinner + '」とある。',
    table:
      active?.k === 'table'
        ? '食卓に箸とお茶が出ている。'
        : '湯のみの下に、きれいに洗ったコースターが敷いてある。',
    sink:
      active?.k === 'sink'
        ? '洗った食器が水切り籠に並んでいる。'
        : '流しの脇に、使い込んだまな板が立ててある。',
    tub: busy
      ? '湯を張っている。水面から湯気が立ち上る。'
      : completed('tub')
        ? '浴室にせっけんの香りが残っている。'
        : '縁に手おけとせっけんが置いてある。',
  };
  return state + label[k];
}
function examine(n) {
  const id = S.area - 10;
  const opts = [
    ['戻る', closePanel],
    ['今日の予定', () => agenda(id, closePanel)],
  ];
  if (!Party.has(id)) opts.push(['会いに行く', () => go(home(residents[id]))]);
  dialog(
    n.name,
    roomText(id, n.station),
    opts,
    null,
    closePanel,
    address(id) + '　' + residents[id].name + ' 宅',
  );
}

// A resident's feet and current action come from the simulation, not the camera.
function poseResident(scene, n, time) {
  const a = n.state,
    flat = isFlat(S.area);
  const x = Math.round(a.x),
    y = Math.round(a.y);
  const phase = ScenarioMotion.costumeTime(n.id,time) / 410;
  const atRest = !a.moving && a.k === 'bed';
  n.shadow.setVisible(!atRest).setPosition(x, y);
  const sprite = n.sprite.setDepth(y);
  if (n.task) n.task.setVisible(false);
  if (atRest) {
    const idle=ScenarioMotion.idleAt(n.id,time);
    const frame=ActorPoses.source(n.id+1,'sleep',1,idle);
    const key='sleep-'+n.id+'-'+frame.col;
    const bed=flats[n.id].parts.find(t=>t.type==='B');
    const size=28*actorDensity();
    makeTexture(scene,key,c=>FieldArt.sleeper(c,n.id,idle,size),size,size);
    sprite.setTexture(key).setPosition(bed.x+[61,232,53][bed.index],bed.y+[108,107,106][bed.index]);
    return;
  }
  let dir = a.moving ? a.dir : dist(S, n) < 75 ? direction(S.x - x, S.y - y) : flat ? 2 : 0;
  if (a.together && dist(S, n) >= 75) {
    const other = lifeAt(a.event.partner);
    dir = direction(other.x - x, other.y - y);
  }
  if(a.moving){
    const moved=Math.hypot(x-sprite.x,y-sprite.y);
    if(moved>0)n.gait=GaitSprites.advance(n.gait??n.id%8,moved,77,false);
  }
  const working = flat && !a.moving && ['stove','sink','laundry','desk','project','table'].includes(a.k);
  if (working) {
    const hand = flats[n.id].spots.desk.prop.x < x ? 3 : 1;
    dir = a.k === 'desk' || a.k === 'project' ? hand : a.k === 'laundry' && x % 320 > 160 ? 3 : 1;
  }
  const texture=a.moving?gaitKey(scene,n.id+1,dir,n.gait??2,false):idleKey(scene,n.id+1,n.id,time,dir);
  sprite.setTexture(texture||actorKey(scene,n.id,dir)).setPosition(x,y);
  if (working && (dir === 1 || dir === 3)) {
    const beat = Math.round((1 + Math.sin(phase * 3)) * 2);
    const key = 'task-' + a.k + '-' + beat;
    makeTexture(scene, key, c => FieldArt.action(c, a.k, beat), 44, 42);
    if (!n.task) {
      n.task = scene.add.image(x, y, key);
      scene.layer.add(n.task);
    }
    n.task.setTexture(key).setFlipX(dir === 3).setVisible(true)
      .setPosition(x + (dir === 3 ? -25 : 25), y - 29).setDepth(y + 0.1);
  }
}
function homeEffects(g, t) {
  const id = S.area - 10,
    A = flats[id],
    p = lifeAt(id);
  const box = (x, y, w, h, c, alpha = 1) =>
    g.fillStyle(c, alpha).fillRect(Math.round(x), Math.round(y), w, h);
  // Small sparkling points indicate things that can be examined.
  for (const [k, pos] of Object.entries(A.spots)) {
    if (p.area === S.area && !Party.has(id) && k === ({ living: 'table', project: 'desk' }[p.k] || p.k) && !p.moving) continue;
    const v = Math.sin(t / 520 + pos.x);
    if (v > 0.28) {
      const x = pos.prop?.x ?? pos.x,
        y = pos.prop ? pos.prop.y - 23 : pos.y - 53;
      box(x - 1, y - 5, 3, 11, 0xfffa95, v);
      box(x - 5, y - 1, 11, 3, 0xffffff, v);
    }
  }
  const seated = p.area === S.area && !p.moving && !Party.has(id);
  const washed = scheduleFor(id).find((e) => e.k === 'laundry');
  if (wasPresent(id, washed) && S.time % 1440 >= washed.next) {
    const b = A.spots.laundry;
    box(b.x - 17, b.y - 14, 34, 14, 0x6e413a);
    box(b.x - 15, b.y - 13, 30, 11, 0xe4a55d);
    for (let i = 0; i < 3; i++) box(b.x - 13 + i, b.y - 18 - i * 4, 25, 4, [0x85c8df, 0xfff0d2, 0xfb887c][i]);
  }
  if (!seated) return;
  const { x, y, k } = p;
  if (k === 'stove' || k === 'tub') {
    for (let i = 0; i < 6; i++) {
      const a = (t / 1500 + i / 6) % 1;
      g.fillStyle(0xfff9e2, 0.84 * (1 - a)).fillCircle(
        x + 14 + Math.sin(i * 2 + a * 3) * 12,
        y - 69 - a * 48,
        4 + a * 7,
      );
    }
  }
  if (k === 'laundry' || k === 'sink') {
    for (let i = 0; i < 9; i++) {
      const a = (t / 1050 + i / 9) % 1;
      g.lineStyle(2, i % 2 ? 0xf7ffff : 0x77e4ff, 1 - a).strokeCircle(
        x + Math.cos(i * 2 + a) * 23,
        y - 57 - a * 40,
        1 + a * 5,
      );
    }
  }
  if (k === 'bed') {
    for (let i = 0; i < 2; i++) {
      const yy = A.parts.find(t => t.type === 'B').y + 62 - Math.round((t / 90 + i * 9) % 18),
        xx = x + 20 + 7 * i;
      box(xx, yy, 7, 2, 0xfffbd3);
      box(xx + 3, yy + 3, 2, 2, 0xfffbd3);
      box(xx, yy + 6, 7, 2, 0xfffbd3);
    }
  }
}

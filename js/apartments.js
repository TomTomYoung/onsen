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
          [95, 135],
          [235, 135],
          [90, 112],
        ][index],
      );
    }
    if (type === 'L') add('table', 160, 135);
    if (type === 'W') {
      add('laundry', index === 4 ? 50 : 270, 127);
      add('tub', index === 4 ? 246 : 61, 130);
    }
    if (type === 'K') {
      add('stove', 251, 138);
      add('sink', 145, 138);
    }
    if (type === 'E') add('entry', 76, 132);
    if (type === 'D')
      add('desk', [181, 164, 125, 180, 170, 165, 142, 135, 120, 160, 190, 155][item.craft], 125);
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
  if (y > 315 && y >= 458 && y < 500 && x > 220 && x < 740) return true;
  if (cx < 20 || cx > 300) return false;
  const tile = flats[a - 10].parts[col + (y > 315 ? 3 : 0)],
    dy = y - tile.y;
  if (tile.type === 'E') return dy > 118;
  if (tile.type === 'L') return dy > 94 && (!(cx >= 105 && cx <= 215) || dy >= 128);
  if (tile.type === 'B') {
    if (tile.index === 0) return dy >= (cx < 173 ? 130 : 98);
    if (tile.index === 1) return dy >= (cx > 182 ? 130 : 98);
    return dy >= 105;
  }
  if (tile.type === 'W') return dy >= 122;
  if (tile.type === 'K') return dy >= 130;
  return dy >= 120;
}
function registerTiles(scene) {
  for (const k of ['utility', 'residence', 'interests', 'foyers', 'atelier']) {
    for (let i = 0; i < 6; i++)
      scene.textures.get(k).add('tile' + i, 0, (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512);
  }
}
function renderApartment(scene, add, area) {
  const flat = flats[area - 10];

  for (const t of flat.parts) {
    add(
      scene.add
        .image(t.x, t.y, t.atlas, 'tile' + t.index)
        .setOrigin(0)
        .setDisplaySize(320, 216),
    );
  }
  const g = add(scene.add.graphics());
  const rect = (x, y, w, h, col) => g.fillStyle(col).fillRect(x, y, w, h);
  const wood = (x, y, w, h) => {
    rect(x, y, w, h, 0x9f5937);
    for (let j = 0; j < h - 2; j += 8) {
      rect(x, y + j, w, 7, [0xdd9351, 0xe8a05a, 0xdb8d4f, 0xe4a465][(j / 8) % 4]);
      rect(x, y + j, w, 1, 0xffc27b);
      for (let i = (j * 7) % 89; i < w - 1; i += 96) rect(x + i, y + j, 1, 7, 0xbf7446);
    }
  };
  wood(0, 272, 960, 48);
  for (const y of [272, 317]) rect(0, y, 960, 3, 0x623429);
  for (const x of [160, 480, 800]) {
    wood(x - 20, 264, 40, 16);
    rect(x - 20, 270, 40, 2, 0xfade91);
  }
  for (const x of [320, 640]) {
    wood(x - 13, 454, 26, 48);
    for (const y of [450, 500]) {
      rect(x - 14, y, 28, 5, 0x422532);
      rect(x - 13, y, 26, 2, 0xfbbe74);
    }
    rect(x - 2, 455, 4, 45, 0x8b5033);
  }
  rect(0, 272, 7, 48, 0x462734);
  rect(953, 272, 7, 48, 0x462734);
  for (const x of [160, 800]) {
    rect(x - 29, 519, 58, 16, 0x552e2d);
    rect(x - 28, 520, 56, 5, 0xdc9053);
  }
  const hue = [0x745186, 0xad4751, 0x33758c, 0x55683f, 0xab5d34][flat.id % 5];
  for (const x of [322, 638]) {
    rect(x - 52, 283, 104, 25, 0xffdc85);
    rect(x - 50, 285, 100, 21, hue);
    for (let u = -40; u <= 40; u += 20)
      g.fillStyle(0xffdc85)
        .fillTriangle(x + u - 4, 295, x + u + 4, 295, x + u, 290)
        .fillTriangle(x + u - 4, 295, x + u + 4, 295, x + u, 300);
  }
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
  const phase = time / 410 + n.id;
  const atRest = !a.moving && a.k === 'bed';
  n.shadow.setVisible(!atRest).setPosition(x, y);
  const sprite = n.sprite.setDepth(y);
  if (atRest) {
    const key = 'sleep' + n.id;
    makeActorTexture(scene, key, (c) => {
      if (art.walkCast) {
        // Rest facing the pillow. The old eye overlay fits only the 22 px faces.
        c.fillStyle = '#fff2d9';
        c.fillRect(1, 3, 20, 11);
        c.fillStyle = '#d1bfa9';
        c.fillRect(1, 12, 20, 2);
        drawActor(c, n.id, 2, 0);
      } else {
        drawActor(c, n.id, 0, 0);
        c.fillStyle = '#ffce90';
        c.fillRect(6, 9, 10, 4);
        c.fillStyle = '#43283f';
        c.fillRect(7, 11, 3, 1);
        c.fillRect(12, 11, 3, 1);
        c.fillStyle = '#ff9586';
        c.fillRect(6, 12, 3, 1);
        c.fillRect(13, 12, 3, 1);
      }
      c.fillStyle = '#3a243e';
      c.fillRect(0, 15, 22, 13);
      c.fillStyle = '#ffe8bf';
      c.fillRect(1, 16, 20, 11);
      c.fillStyle = '#' + outfits[n.id];
      c.fillRect(1, 19, 20, 8);
      c.fillStyle = '#ffffcc';
      for (let i = 3; i < 21; i += 5) c.fillRect(i, 22, 2, 2);
    });
    sprite.setTexture(key).setPosition(x, y - 29 + Math.round(Math.cos(phase)));
    return;
  }
  let dir = a.moving ? a.dir : dist(S, n) < 75 ? direction(S.x - x, S.y - y) : flat ? 2 : 0;
  if (a.together && dist(S, n) >= 75) {
    const other = lifeAt(a.event.partner);
    dir = direction(other.x - x, other.y - y);
  }
  const step = a.moving ? Math.floor(S.time * 7) % 4 : 0;
  const tilt = a.moving ? 0 : Math.round(Math.sin(phase) * (flat ? 2 : 1));
  sprite.setTexture(actorKey(scene, n.id, dir, step)).setPosition(x, y + tilt);
}
function homeEffects(g, t) {
  const id = S.area - 10,
    A = flats[id],
    p = lifeAt(id);
  const box = (x, y, w, h, c, alpha = 1) =>
    g.fillStyle(c, alpha).fillRect(Math.round(x), Math.round(y), w, h);
  // Small sparkling points indicate things that can be examined.
  for (const [k, pos] of Object.entries(A.spots)) {
    if (k === ({ living: 'table', project: 'desk' }[p.k] || p.k) && !p.moving) continue;
    const v = Math.sin(t / 520 + pos.x);
    if (v > 0.28) {
      const x = pos.x,
        y = pos.y - 53;
      box(x - 1, y - 5, 3, 11, 0xfffa95, v);
      box(x - 5, y - 1, 11, 3, 0xffffff, v);
    }
  }
  const seated = p.area === S.area && !p.moving;
  const washed = scheduleFor(id).find((e) => e.k === 'laundry');
  if (wasPresent(id, washed) && S.time % 1440 >= washed.next) {
    const b = A.spots.laundry;
    box(b.x - 17, b.y - 14, 34, 14, 0x6e413a);
    box(b.x - 15, b.y - 13, 30, 11, 0xe4a55d);
    for (let i = 0; i < 3; i++) box(b.x - 13 + i, b.y - 18 - i * 4, 25, 4, [0x85c8df, 0xfff0d2, 0xfb887c][i]);
  }
  const desk = A.spots.desk;
  if (scheduleFor(id).some((e) => e.k === 'desk' && S.time % 1440 >= e.next && wasPresent(id, e))) {
    box(desk.x + 22, desk.y - 40, 24, 16, 0x69383f);
    box(desk.x + 23, desk.y - 41, 22, 15, 0xffddb2);
    box(desk.x + 32, desk.y - 42, 4, 16, 0xdb4753);
    box(desk.x + 23, desk.y - 36, 22, 3, 0xdb4753);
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
  if (k === 'table') {
    g.fillStyle(0x603538).fillEllipse(x + 24, y - 49, 22, 11);
    g.fillStyle(0xfff0cf).fillEllipse(x + 24, y - 52, 21, 11);
    g.fillStyle(0xe49145).fillEllipse(x + 24, y - 52, 14, 7);
  }
  if (k === 'desk' || k === 'project') {
    for (let i = -1; i <= 1; i += 2) {
      box(x + i * 17 - 3, y - 24 + Math.sin(t / 135 + i) * 4, 7, 6, 0xffd693);
      box(x + i * 17 - 3, y - 17 + Math.sin(t / 135 + i) * 4, 7, 3, parseInt(outfits[id], 16));
    }
  }
  if (k === 'bed') {
    for (let i = 0; i < 2; i++) {
      const yy = y - 84 - Math.round((t / 90 + i * 9) % 18),
        xx = x + 20 + 7 * i;
      box(xx, yy, 7, 2, 0xfffbd3);
      box(xx + 3, yy + 3, 2, 2, 0xfffbd3);
      box(xx, yy + 6, 7, 2, 0xfffbd3);
    }
  }
}

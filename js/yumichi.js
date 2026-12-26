'use strict';

// The same paths drive the tile art, walk mask, minimap, and battle arenas.
const Yumichi = (() => {
  const size = [2560, 2320, '裏山 ・ 湯道'];
  const roads = [[[320, 2200], [320, 2040], [540, 2040], [540, 1968]], [[540, 2040], [840, 2040], [1680, 2040]], [[540, 1764], [540, 1580], [840, 1580]], [[840, 1580], [260, 1580], [260, 1330], [600, 1330], [600, 1080], [1000, 1080]], [[840, 1580], [1680, 1580], [2040, 1580], [2040, 1080], [1000, 1080]], [[1680, 1580], [1680, 1685]], [[1100, 1580], [1100, 1420]], [[1400, 640], [1400, 430], [2140, 430], [2140, 148]], [[1440, 430], [1440, 190], [1920, 190], [1920, 430]], [[1980, 430], [1980, 592]], [[2140, 430], [2340, 430], [2340, 536]], [[2340, 760], [2340, 2040], [1680, 2040]]];
  const gutters = [[[840, 1580], [840, 2040]], [[1000, 1080], [1000, 906], [416, 906]], [[1000, 906], [1000, 640], [1400, 640]], [[1000, 880], [780, 880], [780, 640], [1000, 640]]];
  // The dry floors cross the path. Once the hot water returns the rims remain passable.
  const bridge = [[1680, 1685], [1680, 2040]],
    latch = [[2340, 536], [2340, 760]];
  const links = paths => paths.flatMap(line => line.slice(1).map(([x, y], i) => {
    const [a, b] = line[i];
    return [Math.min(a, x), Math.min(b, y), Math.max(a, x), Math.max(b, y)];
  }));
  const road = links(roads),
    channel = links(gutters),
    span = links([bridge]),
    lane = links([latch]);
  const near = (segments, x, y, r) => segments.some(([a, b, c, d]) => (x < a ? a - x : x > c ? x - c : 0) ** 2 + (y < b ? b - y : y > d ? y - d : 0) ** 2 <= r * r);
  const flooded = q => q.step === 'downhill';
  const tag = q => [!!q.bridge, !!q.latch, !!q.gate, !!q.thorns, flooded(q)].map(Number).join('');
  function pass(q, x, y) {
    return near(road, x, y, 58) || !flooded(q) && near(channel, x, y, 48) || q.bridge && near(span, x, y, 44) || q.latch && near(lane, x, y, 52) || false;
  }
  const foes = {
    green: ['樋のスライム', 840, 1840, 22, 4, 'のしかかり'],
    boar: ['杉林のイノシシ', 423, 1330, 40, 6, '突き上げ'],
    tunnel: ['暗渠のスライム', 1000, 754, 26, 5, '粘液飛ばし'],
    large: ['大スライム', 1230, 640, 66, 7, '押しつぶす'],
    drone: ['円盤の警備機', 1670, 430, 30, 5, '電撃']
  };
  function objects(q, add) {
    const back = flooded(q);
    add('south', 320, 2190, '団地へ戻る', 'exit', back && q.y >= 1980, 72);
    add('north', 2140, 145, '石段を上る', 'stairs', !back, 72);
    add('ruin', 540, 1970, '石橋を調べる', 'landmark', false, 73);
    add('sign', 840, 1545, '道標を読む', 'sign', false, 78);
    add('well', 1392, 1070, '湧き水を飲む', 'well');
    if (!q.taken.includes('gloves')) add('gloves', 1580, 1550, '革手袋を取る', 'chest');
    if (!q.taken.includes('fund')) add('fund', 260, 1540, '道具箱を開ける', 'chest');
    if (!q.taken.includes('milk')) add('milk', 2030, 1200, '宝箱を開ける', 'chest');
    if (!q.thorns) add('thorns', 1680, 1700, '茨をどける', 'landmark', false, 89);else if (!q.bridge) add('bridge', 1680, 1710, '吊り橋を下ろす', 'landmark', false, 96);
    if (!q.bridge) add('ropes', 1680, 2020, '吊り橋を調べる', 'landmark');
    if (!q.latch) {
      add('latch', 2340, 550, '掛け金を外す', 'landmark', back, 96);
      add('locked', 2340, 730, '扉を調べる', 'landmark', false, 96);
    }
    add('gate', 1980, 601, q.gate ? '旧道へ下りる' : '木戸の横木を外す', 'landmark', false, 89);
    add('gateLow', 1100, 1410, q.gate ? '沢へ上る' : '木戸を調べる', 'landmark', false, 90);
    if (!back) {
      if (!q.taken.includes('herb')) add('herb', 410, 906, '薬草を摘む', 'landmark', false, 82);
      add('fork', 1000, 1055, '樋の跡を調べる', 'landmark');
      add('hatch', 780, 855, '点検板を読む', 'landmark');
    } else add('hot', 840, 1675, '樋を調べる', 'landmark', false, 102);
    for (const [id, [name, x, y]] of Object.entries(foes)) {
      if (q.beaten.includes(id) || back && id !== 'boar' && id !== 'drone') continue;
      add(id, x, y, name + 'と戦う', 'robot', false, 86);
    }
  }
  function objective(q) {
    if (flooded(q)) {
      if (q.y > 1978) return '西の石段から団地へ戻る';
      if (q.x > 2240 && q.latch) return '手入れ道を南へ。麓で西に曲がる';
      if (q.y > 990) return q.bridge ? '道具置場の吊り橋を渡って麓へ' : '東の道具置場で吊り橋を下ろす';
      return q.latch ? '東の手入れ道か木戸から下山する' : '石段の東で手入れ道の掛け金を外す';
    }
    if (q.y >= 1820) return q.bridge ? '吊り橋か空の樋を渡る' : '壊れた石橋の東、空の樋を渡る';
    if (q.y > 1160) return '赤い道標から西の杉林か東の木橋へ';
    if (q.y > 905) return '水路の分岐から北の暗渠へ';
    if (q.x < 740) return '貯湯槽の薬草を調べて分岐に戻る';
    if (q.y > 580 && q.x < 1400) return '暗渠を抜けて東の足場へ';
    return '倒木の沢を東へ。北の石段から露天風呂へ';
  }
  function use(q, id, {
    say,
    notify,
    go
  }) {
    switch (id) {
      case 'ruin':
        return say('澪', '橋が落ちてる……。あ、東の樋！　今なら底を歩けるわ。');
      case 'sign':
        return say('赤い道標', '源泉へ　← 杉林の坂・イノシシ注意　／　木橋を二本渡って道具置場 →');
      case 'ropes':
        return say('用務員', '向こう岸に巻き上げてある。道具置場の方からなら下ろせそうだ。');
      case 'thorns':
        if (!q.gloves) return say('用務員', '茨の奥に留め具がある。素手じゃ届かないな。道具置場に手袋があれば……。');
        q.thorns = true;
        return say('用務員', '革手袋で茨をかき分けた。これなら留め具を外せる。');
      case 'bridge':
        q.bridge = true;
        return notify('吊り橋を下ろした。これで麓と道具置場を行き来できる。');
      case 'gateLow':
        if (!q.gate) return say('木戸', '山側から横木が渡してある。隙間から沢へ上る階段が見える。');
        return go('trail', 1980, 520, 2);
      case 'gate':
        if (!q.gate) {
          q.gate = true;
          return say('用務員', '横木が外れた。この階段、下の赤い道標まで続いてる。');
        }
        return go('trail', 1100, 1490, 0);
      case 'latch':
        q.latch = true;
        return notify('掛け金を外した。手入れ道は南の麓まで続いている。');
      case 'locked':
        return say('手入れ道', '上から掛け金がかかっている。');
      case 'hot':
        return say('澪', 'もう熱くて通れないわ。道具置場の吊り橋から帰りましょう。');
      case 'herb':
        {
          if (q.hp >= q.max) return say('澪', '傷に効く草よ。今は元気みたいね。ここに残しておきましょう。');
          const gain = Math.min(24, q.max - q.hp);
          q.taken.push('herb');
          q.hp += gain;
          return notify('貯湯槽の薬草で HP が ' + gain + ' 回復した。');
        }
      case 'fork':
        return say('用務員', '西は落ち葉でいっぱいだ。北の樋には……女湯で見たのと同じ、緑のぬめりがある。');
      case 'hatch':
        return say('点検板', '足場を通って奥へ。スライムが出たら、桶の熱い湯で追い払うこと。');
    }
  }
  function encounter(q, items, handlers) {
    if (!flooded(q) && !q.crossed && Math.abs(q.x - 840) < 56 && q.y < 2025 && q.y > 1920) {
      q.crossed = true;
      handlers.say('澪', 'ここ、いつもは足なんか入れたら大やけどよ。……待って、底の方で何か動いてる。');
      return true;
    }
    for (const o of items.filter(o => o.kind === 'robot')) {
      const d = Math.hypot(o.x - q.x, o.y - q.y);
      if (q.ignore === o.id && d > 135) q.ignore = null;
      if (q.ignore !== o.id && d < (o.id === 'drone' ? 110 : 76)) {
        handlers.battle(o.id);
        return true;
      }
    }
    return false;
  }
  function monster(p, id, x, y, t, z = 1) {
    const {
        rect: r,
        oval: o,
        local,
        line
      } = p,
      ink = '#1c1933';
    local(x, y, z, () => {
      const bob = Math.sin(t / 164);
      o(0, 0, 24, 5, '#17183188');
      if (id === 'boar') {
        for (const s of [-1, 1]) {
          r(s * 13 - 4, -14, 8, 14, ink);
          r(s * 13 - 3, -12, 6, 9, '#b07044');
          o(s * 13, -32, 6, 10, ink);
          o(s * 13, -32, 4, 8, '#b26143');
        }
        o(0, -21, 24, 18, ink);
        o(0, -21, 22, 16, '#7d4338');
        o(-3, -24, 18, 12, '#ac6544');
        for (const s of [-1, 1]) {
          o(s * 10, -22, 5, 4, '#ffe59b');
          o(s * 9, -22, 3, 4, ink);
          line(s * 5, -24, s * 17, -29, 4, ink);
          line(s * 10, -10, s * 16, -17, 6, ink);
          line(s * 10, -10, s * 16, -17, 4, '#fff0bb');
        }
        o(0, -12 + bob, 11, 7, ink);
        o(0, -12 + bob, 9, 5, '#df8657');
        o(-4, -12 + bob, 2, 3, ink);
        o(4, -12 + bob, 2, 3, ink);
      } else {
        const h = -16 + bob * 3;
        o(0, h, 19, 15, ink);
        o(0, h, 17, 13, '#137b62');
        o(0, h - 3, 15, 10, '#78d85a');
        o(-6, h - 8, 5, 3, '#efffbd');
        o(1, h - 10, 2, 2, '#efffbd');
        for (const s of [-1, 1]) {
          o(13 * s, -6, 10, 6, '#1e3a37');
          o(13 * s, -7, 8, 5, '#50b644');
          o(s * 6, h, 2, 4, ink);
        }
        r(-3, h + 5, 6, 2, ink);
      }
    });
  }
  function drawTrail(ctx, q, p, kit) {
    const {
      rect: r,
      oval: o,
      line,
      text,
      random: rand,
      rock,
      bush,
      local
    } = p;
    const {
        shape,
        steps,
        lantern,
        bridge: wood
      } = kit,
      ink = '#1b2234',
      gold = '#ffe993';
    const hot = flooded(q);
    function label(x, y, title, col = gold) {
      const w = title.length * 5 + 5;
      shape(x - w, y - 11, w * 2, 17, '#392637');
      r(x - w + 1, y - 10, w * 2 - 2, 1, '#bc8459');
      text(title, x, y + 1, 10, col);
    }
    function trees(x, y) {
      o(x, y, 17, 5, '#10253ba0');
      shape(x - 3, y - 28, 7, 28, '#874e3d');
      for (let j = 0; j < 3; j++) {
        const w = 19 - j * 3;
        for (let v = 0; v <= w; v += 2) {
          const h = y - 13 - j * 13 - w + v;
          r(x - v, h, v * 2 + 1, 5, '#112c39');
          r(x - v + 1, h - 2, v * 2, 4, j === 0 ? '#17605a' : '#238369');
          r(x - v + 1, h - 2, v, 3, j === 2 ? '#81bb67' : '#4b9b63');
        }
      }
    }
    for (let j = 0; j < 1800; j++) {
      const x = rand() * 1280,
        y = rand() * 1160;
      if (x < 390 && y > 480 && y < 880) trees(x, y);else if (y < 350) rock(x, y, .7 + rand() * .65);else bush(x, y, 7 + rand() * 13);
    }
    // River and two tributaries, with stony banks.
    function river(x, y, w, h) {
      r(x - 4, y - 4, w + 8, h + 8, '#161e37');
      r(x, y, w, h, '#1c6083');
      r(x + 7, y + 6, w - 14, h - 12, '#1f9aaf');
      for (let i = 0; i < w * h / 50; i++) {
        const xx = x + rand() * (w - 13),
          yy = y + rand() * h;
        r(xx, yy, 1 + rand() * 13, 1, ['#60d9d4', '#baf6d3', '#15517a', '#2486a6'][i % 4]);
      }
      for (let i = 0; i < (w > h ? w : h); i += 9) for (const v of [0, 1]) {
        const xx = w > h ? x + i : x + w * v,
          yy = w > h ? y + h * v : y + i;
        rock(xx, yy, rand() * .55 + .4);
      }
    }
    river(602, 615, 66, 385);
    river(897, 615, 64, 385);
    river(0, 907, 1280, 64);
    const paths = roads.concat(q.latch ? [latch] : []);
    function stroke(paths, colors) {
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const [w, col] of colors) {
        ctx.lineWidth = w;
        ctx.strokeStyle = col;
        for (const pts of paths) {
          ctx.beginPath();
          for (const [x, y] of pts) ctx.lineTo(x / 2, y / 2);
          ctx.stroke();
        }
      }
    }
    stroke(paths, [[89, '#162f37'], [83, '#4a8445'], [77, '#92b151'], [69, '#91664d'], [65, '#ba8958'], [60, '#e4b670']]);
    for (let j = 0; j < 24500; j++) {
      const x = rand() * 1280,
        y = rand() * 1160;
      if (!near(road, x * 2, y * 2, 54)) continue;
      r(x, y, 1 + rand() * 5, 1, j % 2 ? '#a16a49a0' : '#ffe596bd');
      if (!(j % 17)) o(x, y, 3, 1, '#c99659');
    }
    for (const points of paths) for (let j = 1; j < points.length; j++) {
      const [x, y] = points[j - 1],
        [u, v] = points[j];
      const len = Math.hypot(x - u, y - v);
      for (let t = 0; t < len; t += 12) for (const d of [-1, 1]) {
        const a = x + (u - x) * t / len + (y === v ? 0 : d * 77),
          b = y + (v - y) * t / len + (x === u ? 0 : d * 76);
        if (near(road, a, b, 68)) continue;
        if (rand() < .17) rock(a / 2, b / 2, .42);else if (rand() < .15) bush(a / 2, b / 2, 5);else {
          r(a / 2, b / 2, 2, 4, '#39754d');
          r(a / 2 - 1, b / 2, 4, 2, rand() < .4 ? '#ff9068' : '#ffea94');
        }
      }
    }
    // Two wooden bridges, the broken crossing, and a winch on the far side.
    wood(293 * 2, 790, 99);
    wood(883, 790, 96);
    for (const j of [0, 1, 2, 7, 8, 9]) {
      const y = 886 + j * 11;
      shape(243, y, 54, 12, '#847379');
      r(245, y + 1, 50, 2, '#ebd0a3');
      r(265 + j % 3 * 6, y + 2, 1, 9, '#614e59');
    }
    for (let i = 0; i < 6; i++) rock(249 + rand() * 42, 923 + rand() * 35, .48);
    for (const x of [241, 295]) for (const y of [883, 978]) shape(x, y, 7, 20, '#a08470');
    for (const x of [813, 865]) {
      for (const y of [856, 985]) shape(x, y - 12, 7, 25, '#854531');
      line(x + 3, 854, x + 3, 992, 3, ink);
      line(x + 3, 854, x + 3, 992, 1, gold);
    }
    for (let j = 0; j < (q.bridge ? 19 : 3); j++) {
      const y = 844 + j * 9;
      shape(817, y, 47, 10, '#ad5a39');
      r(818, y + 1, 45, 3, '#f6aa53');
      for (const x of [819, 859]) r(x, y + 3, 2, 2, ink);
    }
    if (!q.thorns) for (let j = 0; j < 12; j++) {
      const x = 812 + rand() * 51,
        y = 853 + rand() * 8;
      line(x, y, x + 6, y - 20, 4, '#233440');
      line(x, y, x + 6, y - 20, 2, '#809640');
      r(x + 6, y - 14, 4, 2, '#ffc770');
    }
    // The tunnel has a narrow inspection ledge along the west wall.
    for (let x = 340; x < 720; x += 23) for (let y = 267; y < 467; y += 14) {
      shape(x, y, 23, 14, ['#5e5261', '#383652', '#514663'][Math.floor(rand() * 3)]);
      r(x + 2, y + 1, 18, 2, '#807183');
    }
    const floor = hot ? '#23aebe' : '#a69786';
    stroke(gutters.slice(0, 3), [[74, ink], [70, '#7d716c'], [64, '#ece4c9'], [57, '#614952'], [51, floor]]);
    for (let i = 0; i < 9; i++) shape(399 + i * 5, 1050, 5, 24, '#736574');
    for (const [a, b, c, d] of channel.slice(0, -3)) {
      for (let j = 25; j < Math.max(c - a, d - b) / 2 - 24; j += 11) {
        const x = a / 2 + (a === c ? 0 : j),
          y = b / 2 + (b === d ? 0 : j);
        if (!hot) r(a === c ? x - 25 : x, b === d ? y - 25 : y, a === c ? 50 : 1, b === d ? 50 : 1, '#614e57');
        for (let k = 0; k < 10; k++) {
          const xx = x + (a === c ? rand() * 44 - 22 : rand() * 10),
            yy = y + (b === d ? rand() * 44 - 22 : rand() * 10);
          r(xx, yy, rand() * 4 + 1, 1, hot ? k % 2 ? '#dafffc' : '#0e80a0' : '#dfc3a1');
          if (!hot && k % 4 === 0 && y < 460) o(xx, yy, 3, 1, x < 463 ? '#b35737' : '#83c95c');
        }
      }
    }
    for (let j = 0; j < 13; j++) {
      shape(367, 316 + j * 10, 46, 11, '#905036');
      r(368, 317 + j * 10, 44, 3, '#d89051');
    }
    for (let j = 0; j < 12; j++) {
      shape(390 + j * 9, 298, 10, 45, '#b76d41');
      r(391 + j * 9, 300, 2, 40, '#ffb25f');
    }
    for (let j = 0; j < 5; j++) shape(471 + j * 12, 397, 12, 7, '#493846');
    for (const x of [456, 542]) {
      shape(x - 4, 382, 10, 40, '#624943');
      lantern(x, 402);
    }
    shape(454, 366, 96, 18, '#553438');
    text('暗　渠', 502, 379, 10, gold);
    for (const [x, y] of [[700, 354], [681, 284], [203, 428], [1070, 102], [160, 1100], [715, 756], [1062, 754]]) lantern(x, y);
    // Windfall, inspection cut and a ledge around the large boulder.
    for (const x of [745, 852, 922, 995]) {
      for (let j = 0; j < 2; j++) {
        const y = 276 + j * 39;
        line(x, y, x + 53, y - 19, 14, ink);
        line(x, y, x + 53, y - 19, 11, '#9a5236');
        line(x, y - 3, x + 53, y - 22, 3, '#ec9047');
        o(x, y, 6, 7, ink);
        o(x, y, 4, 5, '#efbc77');
        if (j === 0) line(x + 21, y - 10, x + 15, y - 24, 5, '#643526');
      }
    }
    for (const x of [811, 846, 864]) {
      line(x, 225, x + 7, 218, 5, '#838cb3');
      line(x, 225, x + 7, 218, 1, '#ebffff');
    }
    rock(842, 179, 3.5);
    for (const [x, y, on] of [[550, 705, q.gate], [990, 300, q.gate], [1170, 303, q.latch]]) {
      if (x !== 1170) steps(x, y - 16, 5);
      for (const u of [-31, 26]) shape(x + u, y - 22, 7, 37, '#774234');
      if (!on) {
        for (let i = -25; i < 25; i += 8) shape(x + i, y - 21, 9, 34, '#ab6140');
        shape(x - 28, y - 9, 56, 6, '#612f32');
        r(x - 3, y - 9, 6, 6, gold);
      }
    }
    for (let j = 0; j < 4; j++) {
      shape(763 + j * 14, 733, 15, 30, '#854435');
      r(766 + j * 14, 739, 2, 20, '#f6be79');
    }
    shape(752, 726, 76, 16, '#393450');
    r(754, 728, 72, 3, '#927987');
    steps(1070, 54, 7);
    steps(160, 1081, 7);
    label(161, 1139, '団地へ');
    label(270, 895, '石橋 ×');
    label(420, 986, hot ? '熱湯・通行止め' : '空の樋', hot ? '#ffb580' : gold);
    label(261, 744, '杉林');
    label(786, 719, '道具置場');
    label(865, 903, q.bridge ? '吊り橋' : '巻き上げ中');
    label(990, 329, '木戸・旧道へ');
    label(1170, 271, '手入れ道');
    label(1070, 38, '露天風呂');
    label(233, 410, '貯湯槽');
    label(550, 672, '沢への木戸');
    if (!hot) label(485, 511, '← 薬草　暗渠 ↑');
    if (!hot && !q.taken.includes('herb')) for (const s of [-1, 1]) {
      line(205, 454, 205 + s * 9, 438, 4, ink);
      o(205 + s * 8, 441, 6, 4, '#7edd5c');
      o(206 + s * 6, 438, 3, 2, '#fff688');
    }
    if (!hot && !q.beaten.includes('large')) {
      shape(548, 300, 19, 17, '#b96b3f');
      o(557, 301, 10, 4, ink);
      o(557, 301, 8, 2, '#68dedd');
    }
    if (!hot) label(377, 401, '点検足場');
    if (hot) label(416, 884, '高温注意', '#ffdb82');
  }
  function mapLabels(c, k, w, q) {
    c.font = 'bold 15px Dot,sans-serif';
    c.textAlign = 'center';
    const labels = [[320, 2180, '団地', -1], [840, 1820, flooded(q) ? '熱湯' : '空の樋', -1], [414, 1320, '杉林', -1], [820, 1580, '赤い道標', -1], [440, 906, '貯湯槽', -1], [990, 640, '暗渠', -1], [1450, 201, '倒木の沢', -1], [2140, 150, '露天風呂', 1], [2340, 560, q.latch ? '手入れ道・開' : '手入れ道・閉', 1], [1980, 605, q.gate ? '木戸・開' : '木戸・閉', 1], [1670, 1560, '道具置場', 1], [1680, 1870, q.bridge ? '吊り橋・開' : '吊り橋・閉', 1]];
    const next = [0, 0];
    for (const [x, y, s, d] of labels.sort((a, b) => a[1] - b[1])) {
      const u = d === 1 ? w + 74 : -74,
        i = +(d === 1),
        v = next[i] = Math.max(y * k, next[i] + 26);
      c.strokeStyle = '#fbd785';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x * k, y * k);
      c.lineTo(u - d * 54, v);
      c.stroke();
      c.fillStyle = '#ffe4a2';
      c.fillText(s, u, v + 5);
    }
  }
  return {
    drawTrail,
    mapLabels,
    size,
    roads,
    gutters,
    bridge,
    latch,
    foes,
    pass,
    objects,
    tag,
    use,
    objective,
    encounter,
    monster,
    flooded
  };
})();

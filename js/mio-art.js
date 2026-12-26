'use strict';
// Same 960px stage as the field. Everything new here is rasterized locally on a 2px grid.
const MioArt = (() => {
  let c,
    seed = 17;
  const ink = '#211d3a',
    sun = '#ffda70';
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function oval(x, y, a, b, col) {
    c.fillStyle = col;
    for (let i = -Math.floor(b); i <= b; i++) {
      let d = Math.round(a * Math.sqrt(Math.max(0, 1 - (i * i) / (b * b))));
      c.fillRect(Math.round(x) - d, Math.round(y) + i, 2 * d + 1, 1);
    }
  }
  function line(x, y, u, v, w, color) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
    for (let i = 0; i <= n; i++) rect(x + ((u - x) * i) / n - w / 2, y + ((v - y) * i) / n - w / 2, w, w, color);
  }
  function text(s, x, y, size, col = '#fff3c2', align = 'center') {
    c.font = 'bold ' + size + 'px Dot,"Noto Sans CJK JP",sans-serif';
    c.textAlign = align;
    c.fillStyle = ink;
    c.fillText(s, x + 1, y + 1);
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function local(x, y, s, fn) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(s, s);
    fn();
    c.restore();
  }
  const canvases = {};
  function cache(key, w, h, fn) {
    if (!canvases[key]) {
      const old = c,
        t = document.createElement('canvas');
      t.width = w;
      t.height = h;
      c = t.getContext('2d');
      c.imageSmoothingEnabled = false;
      fn();
      c = old;
      canvases[key] = t;
    }
    return canvases[key];
  }
  function person(n, x, y, d = 0, z = 2, frame = 0) {
    let id = typeof n === 'number' ? n : { dad: 2, girl: 0, boy: -1, parent: 5 }[n];
    const k = typeof n === 'number' ? actorDensity() : 1;
    const chip = cache('p' + n + d + frame, 22*k, 28*k, () => {
      c.save();
      c.scale(k,k);
      // Children and parents borrow a palette, not the resident's outfit or props.
      if (typeof n === 'string') drawClassicActor(c, id, d, frame);
      else drawActor(c, id, d, frame);
      c.restore();
      if (typeof n === 'string') {
        const a = c.getImageData(0, 0, 22, 28),
          p = a.data;
        for (let i = 0; i < p.length; i += 4) {
          if (n === 'dad' && p[i + 1] > p[i] && p[i + 1] > p[i + 2]) {
            p[i] = 45;
            p[i + 1] = 83;
            p[i + 2] = 139;
          }
          if (n === 'dad' && i < 22 * 4 * 10 && p[i] < 230 && p[i] > 35) {
            p[i] = 58;
            p[i + 1] = 53;
            p[i + 2] = 73;
          }
          if (n === 'girl' && p[i] > 145 && p[i + 2] < 98 && p[i + 1] > 90) {
            p[i] = 244;
            p[i + 1] = 96;
            p[i + 2] = 136;
          }
        }
        c.putImageData(a, 0, 0);
        if (n === 'girl') {
          rect(1, 4, 6, 3, '#c0315f');
          rect(3, 3, 3, 2, '#ff88a0');
          rect(7, 4, 2, 3, '#ffe2a5');
        }
      }
    });
    oval(x, y - 1, z * 8, z * 1.8, '#21133556');
    c.drawImage(chip, Math.round(x - z * 11), Math.round(y - z * 28), Math.round(22 * z), Math.round(28 * z));
  }
  function silver(x, y, z = 1) {
    BattleArt.shadow(c, x, y-1, z*10);
    BattleArt.draw(c, 'shiro', x, y, 24*z);
  }
  function fist(x, y, scale = 1, mode = 'fist') {
    const width = {fist:29,reach:52,savedHand:36}[mode] * scale;
    BattleArt.draw(c, mode, x, y + Math.round(scale * (mode === 'savedHand' ? 15 : 25)), width);
  }
  function giant(x, y, z = 1, mode = 'normal', t = 0) {
    const bob = Math.round(Math.sin(t/320)*1.3*z);
    if (z > .3) BattleArt.shadow(c,x,y-2,39*z);
    BattleArt.draw(c,mode,x,y+bob,98*z);
  }
  function rock(x, y, s) {
    local(x, y, s, () => {
      oval(0, 2, 13, 8, '#283446');
      oval(0, -1, 12, 7, '#555271');
      oval(0, -4, 10, 5, '#8c8390');
      rect(-6, -8, 10, 2, '#d8b999');
      rect(-9, -6, 5, 2, '#acac9b');
      rect(5, -3, 4, 3, '#716f78');
    });
  }
  function bush(x, y, r) {
    const pal = ['#0e3441', '#104938', '#1c6942', '#408740', '#72a734', '#b4ce46', '#ffe57a'];
    oval(x, y + 4, r, r * 0.8, pal[0]);
    for (let j = 1; j < 6; j++) {
      for (let i = 0; i < 9; i++) {
        const a = random() * 6.28,
          d = random() * r * 0.8;
        let px = x + Math.cos(a) * d - j,
          py = y + Math.sin(a) * d * 0.69 - j * 2;
        oval(px, py, r * (0.46 - j * 0.04), r * (0.29 - j * 0.02), pal[j]);
        rect(px - 3, py - 3, 3, 2, pal[j + 1]);
      }
    }
  }
  function disk(x,y) {
    BattleArt.shadow(c,x,y+7,42);
    BattleArt.draw(c,'wreck',x,y+14,90);
  }
  function marker(x, y, t) {
    y += Math.round(Math.sin(t / 170) * 3);
    for (let i = 0; i < 9; i++) {
      rect(x - 10 + i, y + i, 21 - 2 * i, 2, ink);
      if (i > 0 && i < 8) rect(x - 8 + i, y + i, 17 - 2 * i, 1, sun);
    }
  }
  function handDetail() {
    rect(26,33,155,106,ink);
    rect(28,35,151,102,sun);
    rect(30,37,147,98,'#18384a');
    BattleArt.draw(c,'grip',105,129,144);
  }
  function room() {
    c.drawImage(art.rooms, 0, 0, 1247, 624, 0, 0, 480, 238);
  }
  function shoe(x, y, z) {
    local(x, y, z, () => {
      for (let k of [-1, 1]) {
        let X = k * 9;
        oval(X, 0, 9, 14, ink);
        oval(X, 0, 8, 13, '#eeeacf');
        oval(X, -2, 8, 12, '#256aba');
        oval(X, -6, 5, 5, ink);
        rect(X - 6, 3, 13, 6, '#882f4f');
        for (let j = 0; j < 3; j++) {
          rect(X - 6 + j * 5, 3, 3, 2, 'white');
          rect(X - 4 + j * 5, 7, 3, 2, 'white');
        }
      }
    });
  }
  function showPhotos(v, t) {
    room();
    rect(0, 0, 480, 208, '#181532a1');
    if (v === 'news') {
      rect(108, 29, 264, 157, ink);
      rect(113, 34, 254, 139, '#1c587c');
      rect(113, 34, 254, 22, '#b33249');
      text('市内ニュース　｜　男児が行方不明', 240, 50, 11, 'white');
      person('boy', 166, 147, 0, 2.6);
      shoe(286, 111, 2.8);
      text('青い上履きにサメの絵', 288, 165, 10);
      return;
    }
    if (v === 'tickets') {
      for (let i = 0; i < 2; i++)
        local(147 + i * 188, 112, 1, () => {
          c.rotate(i ? 0.06 : -0.06);
          rect(-88, -55, 176, 110, ink);
          rect(-85, -52, 170, 104, '#ffedbf');
          rect(-83, -50, 166, 25, i ? '#3c7697' : '#bd515c');
          text('鈴の手話劇　ご招待', 0, -33, 11);
          text(i ? 'お父さんへ' : 'お母さんへ', 0, 10, 15);
          text('いちばんまえの せき', 0, 36, 10);
        });
      return;
    }
    for (let i = 0; i < 2; i++) {
      let chosen = i === 0 ? v === 'race' : v === 'school' || v === 'zip';
      local(131 + i * 215, 115, chosen ? 1.13 : 0.95, () => {
        c.rotate(i ? 0.03 : -0.04);
        rect(-95, -70, 193, 146, ink);
        rect(-93, -68, 188, 142, '#fffcda');
        rect(-87, -62, 176, 108, i ? '#b17d56' : '#d08a58');
        if (i) {
          rect(-82, -59, 166, 49, '#1a584d');
          text('７ × ８ ＝ ５６', 0, -28, 13);
        } else {
          rect(-87, -62, 176, 38, '#a6d6f2');
          for (let j = -80; j < 80; j += 14) bush(j, -23, 12);
          rect(-86, 11, 170, 3, '#fff3c8');
        }
        person('girl', -26, 37, 0, 1.6);
        person(0, 21, 37, v === 'zip' && i ? 2 : 0, 2.1);
        if (v === 'zip' && i) {
          marker(21, -24, t);
          rect(20, 7, 3, 7, '#dbfaff');
        }
        text(i ? '授業参観　午後１時' : '運動会　９時２０分', 0, 64, 11);
        if ((v === 'race' || v === 'school') && !chosen) rect(-93, -68, 188, 142, '#17142869');
      });
    }
  }
  function stage(v, t) {
    room();
    rect(37, 36, 406, 94, '#341d38');
    rect(45, 37, 390, 87, '#ffdd9b');
    for (let x = 44; x < 425; x += 35) rect(x, 39, 3, 81, '#ebb978');
    for (let j = 0; j < 6; j++)
      for (const k of [0, 1]) {
        const x = k ? 380 + j * 10 : 38 + j * 10;
        rect(x, 34, 12, 87 - j * 6, '#781f3e');
        rect(x, 34, 6, 87 - j * 6, '#b74448');
      }
    rect(118, 43, 248, 23, '#fff6d6');
    text('ひなた団地　手話劇 発表会', 242, 59, 12, '#ffc54c');
    rect(40, 120, 406, 17, '#623c35');
    rect(39, 120, 407, 6, '#e9ac64');
    for (let j = 0; j < 6; j++) {
      let x = 74 + j * 66;
      rect(x - 20, 148, 40, 37, ink);
      rect(x - 18, 150, 36, 33, '#983e49');
      rect(x - 16, 151, 32, 4, '#fe9972');
    }
    if (['camera', 'album', 'seats'].includes(v)) {
      person('girl', 240, 118, 0, 1.82);
      person(0, 206, 175, 2, 2);
      if (v !== 'seats') person('dad', 272, 175, 2, 2);
      else silver(275, 177);
      if (v === 'camera')
        for (let x of [125, 354])
          for (let y of [70, 190]) {
            rect(x, y, 2, 16 * (y < 120 ? 1 : -1), '#fff');
            rect(x, y, x < 240 ? 16 : -16, 2, '#fff');
          }
      if (v === 'album') {
        if (t < 450) {
          c.globalAlpha = 1 - t / 450;
          rect(0, 0, 480, 208, 'white');
          c.globalAlpha = 1;
        }
        text('三浦家　　はじめての三人写真', 240, 200, 11);
      }
    }
  }
  function draw(canvas, v, t) {
    c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.setTransform(2, 0, 0, 2, 0, 0);
    seed = 91;
    if (['big', 'knock', 'night', 'office', 'earth', 'chalk', 'shift', 'visit', 'tea', 'dawn'].includes(v)) {
      // This scene draws people at scale 2 instead of the field's 1.56.
      // Apply the same camera zoom to the furniture.
      c.drawImage(Office.build(), 106, 118, 748, 324, 0, 0, 480, 208);
      if (['night', 'shift', 'visit', 'tea'].includes(v)) rect(0, 0, 480, 208, '#32326572');
      person(-1, 188, 175, 1);
      if (['big', 'knock'].includes(v)) giant(296, 177, 0.94, 'pal', t);
      if (v === 'knock' || ['night', 'office', 'earth', 'chalk'].includes(v)) silver(239, 159, 1.22);
      if (v === 'earth' || v === 'chalk') {
        rect(32, 44, 123, 51, ink);
        rect(34, 46, 119, 47, '#354668');
        text('史郎の外出メモ', 93, 63, 11, '#ffdf91');
        text(v === 'earth' ? '9:20 − 9:40' : '13:00 − 13:30', 93, 83, 12, 'white');
      }
      if (v === 'earth' || v === 'chalk')
        for (let j = 0; j < 12; j++)
          rect(232 + random() * 13, 121 + random() * 6, 2, 2, v === 'earth' ? '#a34827' : '#ffffff');
      if (v === 'shift') person('dad', 288, 175, 3);
      if (['visit', 'tea', 'dawn'].includes(v)) person(0, 288, 175, 3);
    } else if (['news', 'photos', 'school', 'race', 'zip', 'tickets'].includes(v)) showPhotos(v, t);
    else if (['seats', 'camera', 'album'].includes(v)) stage(v, t);
    if (v === 'dawn' && t < 750) {
      c.globalAlpha = 1 - Math.max(0, t - 230) / 520;
      rect(0, 0, 480, 208, '#0b0a1c');
      c.globalAlpha = 1;
    }
  }
  function mount(scene, add) {
    if (!S.mio.joined || (Mio.fullSize() && Party.full())) return null;
    for (const form of ['pal','little']) {
      makeTexture(scene, 'giantPal-' + form, (ctx) => {
        ctx.imageSmoothingEnabled = false;
        BattleArt.draw(ctx, form, 66, 104, 98);
      }, 132, 108);
    }
    const key = Mio.fullSize() ? 'giantPal-pal' : 'giantPal-little';
    return add(scene.add.image(0, 0, key).setOrigin(0.5, 1));
  }
  function follow(sprite, p) {
    if (!sprite) return;
    const big = Mio.fullSize();
    const key = big ? 'giantPal-pal' : 'giantPal-little';
    if (sprite.texture.key !== key) sprite.setTexture(key);
    sprite.setVisible(!big || !Party.full());
    if (!big) {
      sprite
        .setScale(0.19)
        .setPosition(S.x - 19, S.y - 46)
        .setDepth(S.y + 2);
      return;
    }
    const {x,y} = p || S;
    sprite
      .setScale(isFlat(S.area) ? 0.54 : 0.82)
      .setPosition(x, y)
      .setDepth(y)
      .setAlpha(Math.hypot(x - S.x, y - S.y) < 24 ? 0.35 : 1);
  }
  function paint(context, fn) {
    const old = c;
    c = context;
    seed = 91;
    try {
      fn({
        rect,
        oval,
        text,
        local,
        bush,
        rock,
        random,
        person,
        silver,
        fist,
        giant,
        disk,
        marker,
        shoe,
        handDetail,
        line,
      });
    } finally {
      c = old;
    }
  }
  return { draw, mount, follow, paint };
})();

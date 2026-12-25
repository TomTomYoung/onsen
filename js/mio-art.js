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
    const chip = cache('p' + n + d + frame, 22, 28, () => {
      c.save();
      drawActor(c, id, d, frame);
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
    local(x, y, z, () => {
      oval(0, -1, 9, 2, '#14143860');
      for (let k of [-1, 1]) {
        line(0, -10, k * 6, -2, 5, ink);
        line(0, -10, k * 6, -2, 3, '#8aabc7');
        line(0, -12, k * 8, -9, 4, ink);
        line(0, -12, k * 8, -9, 2, '#e0faff');
      }
      oval(0, -11, 5, 7, ink);
      oval(0, -11, 4, 6, '#75a5c5');
      oval(0, -10, 2, 3, '#dbffff');
      oval(0, -21, 11, 10, ink);
      oval(0, -21, 10, 9, '#8397bb');
      oval(-1, -23, 9, 7, '#c3eff6');
      oval(-3, -27, 4, 1, '#fff');
      for (let k of [-1, 1]) {
        oval(k * 5, -21, 3, 4, ink);
        rect(k * 5 - 1, -22, 1, 2, 'white');
      }
    });
  }
  function fist(x, y, s = 1) {
    local(x, y, s, () => {
      oval(0, 0, 16, 15, ink);
      oval(0, 0, 14, 13, '#773350');
      oval(0, -3, 14, 10, '#e76655');
      for (let i = 0; i < 4; i++) {
        let dx = -12 + 8 * i,
          dy = -5 + Math.abs(1.5 - i) * 2;
        oval(dx, dy, 5, 9, ink);
        oval(dx, dy, 4, 7, '#bc4250');
        oval(dx, dy - 2, 4, 5, '#f47856');
        rect(dx - 2, dy - 5, 4, 2, '#ffb873');
      }
      line(-12, 8, -2, 4, 10, ink);
      line(-12, 8, -2, 4, 7, '#ea6356');
      rect(-8, 3, 6, 2, '#ffb978');
    });
  }
  function giant(x, y, z = 1, mode = 'normal', t = 0) {
    local(x, y, z, () => {
      const up = mode === 'stand',
        little = mode === 'little',
        angry = !little && mode !== 'pal',
        b = Math.round(Math.sin(t / 320) * 1.5);
      oval(0, -3, 44, 9, '#17203e66');
      for (let k of [-1, 1]) {
        oval(k * 22, -11, 18, 11, ink);
        oval(k * 22, -11, 16, 9, '#a63850');
        rect(k * 22 - 12, -10, 24, 7, '#ec5d4d');
        rect(k * 22 - 6, -5, 4, 3, '#fff0ad');
      }
      c.translate(0, b);
      oval(0, -42, 40, 34, ink);
      oval(0, -42, 38, 32, '#862e50');
      oval(-2, -48, 36, 24, '#d7494d');
      oval(0, -37, 29, 25, '#fc8760');
      oval(-2, -43, 26, 17, '#ffb269');
      for (let k of [-1, 1]) {
        if (k < 0 && mode === 'broken') continue;
        const a = k * 46,
          b = up ? -47 : -33;
        line(k * 25, -56, a, b, 24, ink);
        line(k * 25, -56, a, b, 20, '#b23c51');
        line(k * 31, -57, a, b, 12, '#f4614b');
        oval(a, b - 6, 12, 8, ink);
        oval(a, b - 7, 11, 6, '#ffb339');
        rect(a - 8, b - 10, 16, 3, '#fff0ac');
        fist(a, b + 5, 0.92);
      }
      for (let k of [-1, 1]) {
        for (let j = 0; j < 15; j++) {
          const a = k * (22 + j),
            y = -78 - j;
          oval(a, y, 10 - j * 0.6, 10 - j * 0.6, ink);
          oval(a, y, 8 - j * 0.51, 8 - j * 0.51, j < 6 ? '#ef9436' : '#ffdf68');
        }
        line(k * 21, -66, k * 34, -67, 10, ink);
        line(k * 21, -66, k * 34, -67, 6, '#ed6757');
      }
      oval(0, -72, 31, 25, ink);
      oval(0, -72, 29, 23, '#95294a');
      oval(0, -76, 28, 19, '#f55e47');
      oval(0, -79, 21, 15, ink);
      oval(0, -79, 19, 13, '#fff5be');
      oval(0, -78, 10, 12, '#56888a');
      oval(0, -78, 8, 11, ink);
      oval(-3, -83, 3, 3, 'white');
      rect(2, -74, 2, 2, '#5feaff');
      if (angry)
        for (let k of [-1, 1]) {
          line(k * 21, -88, k * 5, -82, 6, ink);
          line(k * 20, -90, k * 6, -84, 3, '#a0344b');
        }
      oval(0, -56, 18, 6, ink);
      if (!little) for (let i = -2; i <= 2; i++) rect(i * 6 - 2, -60, 5, 4, '#ffebaf');
      if (little) for (let k of [-1, 1]) oval(k * 16, -65, 2, 5, '#68d9ff');
      rect(-30, -20, 60, 8, ink);
      rect(-28, -19, 56, 5, '#294779');
      rect(-10, -21, 20, 10, ink);
      rect(-9, -20, 18, 8, sun);
      rect(-5, -18, 10, 4, '#b55135');
    });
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
  function paintCliff(wet) {
    seed = 692;
    rect(0, 0, 480, 208, '#295344');
    for (let i = 0; i < 270; i++) bush(random() * 480, random() * 195, 4 + random() * 15);
    for (let y = 1; y < 24; y++)
      for (let x = 0; x < 19; x++) {
        const px = x * 23 + (y % 2) * 10,
          py = y * 10,
          rr = ((px - 239) / 197) ** 2 + ((py - 151) / 108) ** 2;
        if (rr > 1.09 || px > 398) continue;
        rect(px, py, 23, 10, '#63505a');
        rect(px + 1, py, 22, 9, ['#b19085', '#c49e84', '#d9b592', '#d0a98b'][Math.floor(random() * 4)]);
        rect(px + 2, py, 19, 1, '#e9c7a5');
        rect(px + 4 + Math.floor(random() * 9), py + 5, 4, 1, '#b08d79');
      }
    for (let y = 8; y < 220; y += 14) {
      for (let x of [352, 414]) {
        rect(x, y, 16, 14, '#242b3d');
        rect(x + 2, y, 13, 12, '#746675');
        rect(x + 2, y, 11, 4, '#bda594');
      }
    }
    rect(368, 0, 46, 208, '#1d4853');
    rect(372, 0, 38, 208, '#198b91');
    rect(375, 0, 30, 208, '#49c8bf');
    for (let i = 0; i < 80; i++) rect(373 + random() * 29, random() * 208, 2 + random() * 6, 1, '#99ffe1');
    for (let j = 0; j < 35; j++) {
      const a = (j / 35) * Math.PI * 2;
      rock(210 + Math.cos(a) * 132, 103 + Math.sin(a) * 55, 1 + random() * 0.42);
    }
    oval(210, 103, 123, 48, '#242643');
    oval(210, 103, 121, 46, wet ? '#156378' : '#665869');
    oval(210, 108, 120, 41, wet ? '#199b9d' : '#918383');
    oval(210, 111, 116, 37, wet ? '#54cfbe' : '#b99e8a');
    for (let j = 0; j < 145; j++) {
      let x = random() * 210 - 105,
        y = random() * 70 - 35;
      if ((x / 107) ** 2 + (y / 36) ** 2 < 1)
        rect(210 + x, 111 + y, random() * 13 + 2, 1, wet ? ['#b5f3d7', '#23bfb1'][j % 2] : '#927d78');
    }
    for (let i = 0; i < 24; i++) bush(random() * 360, random() * 39, 17 + random() * 12);
    for (let j = 0; j < 10; j++) {
      bush(6 + random() * 38, j * 22, 20);
      bush(464 + random() * 22, j * 23, 22);
    }
    for (let k of [69, 307]) {
      rect(k - 3, 43, 6, 39, '#643d36');
      rect(k - 2, 43, 3, 39, '#bc7751');
      rect(k - 7, 43, 14, 19, ink);
      rect(k - 5, 44, 10, 15, '#ef8740');
      rect(k - 4, 46, 7, 10, '#ffed87');
      rect(k - 10, 40, 20, 4, '#24354a');
      rect(k - 7, 37, 14, 3, '#506075');
      rect(k - 3, 34, 6, 3, '#778a8d');
    }
    for (let x = 0; x < 480; x += 19) if (x < 140 || x > 410) bush(x, 220 - random() * 15, 12 + random() * 12);
  }
  function disk(x, y) {
    local(x, y, 1, () => {
      oval(0, 6, 44, 14, '#11334985');
      oval(0, 0, 42, 14, ink);
      oval(0, 0, 40, 12, '#6c638b');
      oval(0, -4, 39, 9, '#cfd3d6');
      oval(0, -10, 24, 16, ink);
      oval(0, -10, 22, 14, '#2879aa');
      oval(-3, -14, 16, 9, '#62d2ea');
      rect(-11, -21, 10, 3, 'white');
      rect(-15, -18, 5, 5, 'white');
      for (let k = -2; k <= 2; k++) {
        oval(k * 14, 6 - Math.abs(k) * 2, 4, 3, ink);
        oval(k * 14, 6 - Math.abs(k) * 2, 3, 2, k === 0 ? '#ff7064' : sun);
      }
    });
  }
  function marker(x, y, t) {
    y += Math.round(Math.sin(t / 170) * 3);
    for (let i = 0; i < 9; i++) {
      rect(x - 10 + i, y + i, 21 - 2 * i, 2, ink);
      if (i > 0 && i < 8) rect(x - 8 + i, y + i, 17 - 2 * i, 1, sun);
    }
  }
  function sparks(x, y, t, n = 12) {
    for (let j = 0; j < n; j++) {
      const k = (t / 1200 + j / n) % 1,
        xx = x + Math.sin(j * 17) * k * 38,
        yy = y - 54 * k;
      rect(xx, yy, 3, 1, '#fff8bd');
      rect(xx + 1, yy - 1, 1, 3, '#fff');
    }
  }
  // Matching inserts. The first closed fist breaks stone, the second holds Mio's finger.
  function handDetail(t, kind) {
    const hold = kind !== 'fingers',
      q = hold ? 4000 : t;
    local(hold ? 112 : 82, 93, 0.82, () => {
      rect(-79, -70, 158, 145, ink);
      rect(-77, -68, 154, 141, sun);
      rect(-75, -66, 150, 137, '#22445a');
      for (let j = 0; j < 15; j++) rect(-75, -63 + j * 9, 150, 3, '#244e65');
      rect(-21, 33, 53, 37, ink);
      rect(-18, 33, 46, 37, '#c5454a');
      oval(2, 18, 42, 31, ink);
      oval(2, 18, 39, 28, '#f17557');
      if (hold) {
        line(-74, 5, 49, 5, 23, ink);
        line(-74, 5, 49, 5, 18, '#db855f');
        line(-74, 2, 49, 2, 13, '#ffcc96');
        oval(47, 4, 10, 8, '#ffcc96');
        rect(41, -2, 11, 6, '#fff0c5');
      }
      for (let j = 0; j < 4; j++) {
        const x = -29 + 18 * j;
        const p = Math.min(1, Math.max(0, (q - 120 - 170 * j) / 200));
        const y = (-30 - [0, 15, 19, 11][j]) * (1 - p) + p * (hold ? 14 : 9);
        const from = hold ? -14 : 15;
        line(x, from, x, y, 20, ink);
        line(x, from, x, y, 16, '#b83e52');
        line(x, from - 2, x - 1, y - 2, 13, '#f0684d');
        oval(x - 1, y - 2, 7, 8, '#fb8253');
        rect(x - 5, y - 6, 9, 4, '#ffc680');
      }
      const p = kind === 'hold' ? 0 : Math.min(1, Math.max(0, (q - 850) / 210));
      const x = 48 - 37 * p,
        y = -19 + 36 * p;
      line(34, 21, x, y, 21, ink);
      line(34, 21, x, y, 17, '#bc4250');
      line(36, 17, x, y - 3, 13, '#ff8352');
      rect(x - 4, y - 8, 9, 5, '#ffc380');
    });
  }
  function mountain(v, t, m) {
    const dry = [
      'drain',
      'crash',
      'win',
      'arm',
      'wound',
      'arrival',
      'silver',
      'fuse',
      'again',
      'catch',
      'small',
    ].includes(v);
    const done = ['win', 'arm', 'wound', 'arrival', 'silver', 'fuse', 'again', 'catch', 'small'].includes(v);
    const hit = v === 'crash' || done;
    const stand = v === 'stand' || v === 'drain';
    const out = done;
    c.drawImage(
      cache('cliff' + dry, 480, 208, () => paintCliff(!dry)),
      0,
      0,
    );
    for (let j = 0; j < 14; j++) rect(373 + ((j * 17) % 25), (j * 39 + t * 0.05) % 208, 10, 2, '#abffed');
    if (!out) {
      // The channel below the wreck is dry until the saucer comes loose.
      rect(369, 98, 44, 110, '#56485a');
      rect(372, 98, 38, 110, '#a58672');
      for (let j = 0; j < 9; j++) rect(373, 106 + 13 * j, 36, 1, '#745f5e');
      disk(389, 96);
    } else disk(434, 55);
    if (v === 'crash') {
      rect(369, 106, 44, 48, '#177b86');
      rect(373, 108, 36, 44, '#56c7b5');
      for (let j = 0; j < 9; j++) rect(372 + random() * 21, 110 + random() * 40, 9, 1, '#ddf8e1');
    }
    if (!['pool', 'stone', 'fingers'].includes(v)) {
      for (let j = 0; j < 10; j++)
        rock(141 + Math.cos(j * 2) * 17, 173 + Math.sin(3 * j) * 6, 0.24 + (j % 3) * 0.17);
      line(145, 174, 131, 189, 2, '#553948');
      line(136, 182, 122, 184, 2, '#553948');
    }
    for (let i = 0; i < 14; i++) {
      let u = i / 14;
      oval(255 + u * 57, 126 + u * 36, 3, 2, ink);
      rect(254 + u * 57, 125 + u * 36, 3, 1, '#f6dab4');
    }
    if (stand || out) {
      oval(251, 125, 11, 6, ink);
      oval(251, 126, 9, 4, '#182536');
      oval(268, 133, 8, 4, '#c98245');
    }
    const huge = done ? 0 : v === 'crash' ? 1 : 1.05;
    if (huge) {
      const x = v === 'crash' ? 320 : stand ? 171 : 224,
        y = v === 'crash' ? 136 : stand ? 154 : 143;
      const detached = v === 'pool' || (v === 'stone' && t < 540);
      giant(x, y, huge, v === 'crash' || detached ? 'broken' : stand ? 'stand' : 'angry', t);
      if (detached) {
        const k = v === 'pool' ? 0 : t / 540;
        fist(128 + 48 * k, 126 - 12 * k, 0.92);
        line(125 + 48 * k, 130 - 12 * k, 150 + 48 * k, 124 - 12 * k, 3, '#71e6d9');
      }
      if (!dry && !stand) {
        oval(x, y - 6, 48, 5, '#63ded0dc');
        rect(x - 23, y - 9, 49, 1, '#e1ffdd');
      }
      if (v === 'pool' || v === 'stone') sparks(x - 44, y - 12, t);
      if (v === 'hurt') text('−12', x - 58, 63, 19, '#ffde69');
      if (v === 'plug') marker(302, 146, t);
    } else {
      const shrink = v === 'win' ? Math.max(0, 1 - t / 800) : 0;
      giant(276 + 44 * shrink, 167 - 31 * shrink, 0.21 + 0.79 * shrink, 'broken', t);
    }
    if (!dry)
      for (let i = 0; i < 13; i++) {
        let k = (t / 3400 + i / 13) % 1,
          x = 116 + i * 16 + Math.sin(i + t * 0.002) * 7,
          y = 127 - (i % 3) * 13 - k * 58;
        c.globalAlpha = 0.32 * (1 - k);
        oval(x, y, 12 + 7 * k, 4 + 6 * k, '#e1ffff');
        c.globalAlpha = 1;
      }
    const mx = hit ? 310 : 327,
      my = hit ? 188 : 190;
    person(0, mx, my, 3);
    const intercept = ['wound', 'arrival', 'silver', 'fuse', 'catch', 'small'].includes(v);
    let hx = intercept ? 348 : done ? 224 : stand ? (m.route === 'push' ? 357 : 86) : v === 'crash' ? 112 : 145;
    let hy = stand && m.route === 'push' ? 161 : 193;
    if (v === 'wound' || v === 'arrival' || v === 'silver' || v === 'fuse' || v === 'down') {
      local(hx, hy - 20, 1, () => {
        c.rotate(-Math.PI / 2);
        person(-1, 0, 20, 0, 1.65);
      });
    } else person(-1, hx, hy, done ? 1 : 2);
    if (v === 'pool') marker(128, 93, t);
    if (v === 'fingers') handDetail(t, v);
    if (v === 'win' || v === 'crash') {
      fist(390, 127 + Math.sin(t / 150) * 2, 0.96);
      sparks(390, 132, t);
    }
    if (['arm', 'again', 'wound', 'catch'].includes(v)) {
      const pos = v === 'wound' ? 352 : v === 'catch' ? 366 : 394 - Math.min(t / 26, 37);
      line(404, 115, pos, 158, 24, ink);
      line(404, 115, pos, 158, 20, '#db4d4c');
      line(406, 116, pos + 2, 150, 6, '#fa9557');
      fist(pos, 158, 1.15);
      if (v === 'catch') sparks(pos, 174, t);
    }
    if (v === 'small') fist(367, 166, 0.3);
    if (v === 'wound' || v === 'arrival') {
      for (let i = 0; i < 13; i++) {
        const r = (t / 660 + i * 0.075) % 1;
        rect(321 + 29 * r, 148 - 11 * Math.sin(r * Math.PI) + 23 * r, 3, 3, '#a1fffa');
      }
    }
    if (v === 'arrival') person('dad', 290, 135, 1);
    if (v === 'silver') silver(290, 135, 1.4);
    if (v === 'fuse') {
      oval(344, 171, 24, 14, '#adfafa99');
      sparks(344, 180, t, 28);
    }
    if (['stone', 'crash', 'wound', 'fuse', 'catch', 'drain'].includes(v) && t < 380) {
      c.globalAlpha = 0.52 * (1 - t / 380);
      rect(0, 0, 480, 208, v === 'wound' ? '#ff372f' : '#ffffeb');
      c.globalAlpha = 1;
    }
  }

  function room(spa = false) {
    c.drawImage(art.rooms, 0, spa ? 632 : 0, 1247, 624, 0, 0, 480, 238);
  }
  function bath(v, t, w) {
    const dry = ['spa', 'dry', 'bucket'].includes(v);
    room(true);
    if (dry) {
      // Replace the running spout and the surface with the dry stone basin.
      oval(236, 130, 70, 39, '#58404b');
      oval(236, 134, 67, 34, '#a67e6a');
      oval(236, 141, 63, 27, '#ceac8e');
      for (let y = -2; y <= 2; y++)
        rect(237 - 52 + Math.abs(y) * 5, 140 + y * 9, 104 - Math.abs(y) * 10, 1, '#b08d77');
      for (let i = -2; i <= 2; i++)
        rect(236 + 20 * i, 120 + Math.abs(i) * 4, 1, 42 - 8 * Math.abs(i), '#b08d77');
      rect(222, 84, 34, 14, '#63483b');
      rect(222, 84, 34, 5, '#c28a5d');
      rect(227, 90, 24, 6, '#372936');
      oval(240, 155, 6, 4, '#805a51');
      rect(320, 144, 17, 10, '#72493b');
      rect(321, 144, 15, 8, '#da9a4a');
      oval(328, 144, 9, 4, '#f6c572');
      oval(328, 144, 7, 3, '#7c5031');
      if (v === 'bucket') text('コン、コン', 326, 120, 12);
      if (w) marker(w.tx / 2, w.ty / 2 - 36, t);
      person(
        -1,
        w ? w.x / 2 : v === 'dry' ? 240 : 328,
        w ? w.y / 2 : v === 'dry' ? 111 : 166,
        w?.dir ?? 2,
        1.55,
        w?.moving ? Math.floor(t / 100) % 4 : 0,
      );
    } else {
      person(-1, 206, 159, 1, 1.8);
      oval(205, 151, 18, 6, '#71d4cd');
      rect(190, 148, 28, 2, '#d1ffe7');
      person(0, 326, 158, 3, 1.9);
      if (v === 'knit') sparks(206, 154, t, 16);
      if (v === 'aid' || v === 'grip' || v === 'hold') {
        giant(265, 147, 0.4, v === 'aid' ? 'broken' : 'little', t);
        oval(265, 146, 25, 3, '#71d4cd');
        sparks(264, 143, t);
        if (v === 'aid') fist(242, 174, 0.4);
        else handDetail(t, v);
      }
    }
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
    const corridor = ['fake', 'reach', 'shoe', 'turn', 'pull', 'rope', 'clear', 'rescued', 'safe'].includes(v);
    room();
    if (!corridor) {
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
      } else {
        person(0, 111, 183, 1);
        person(-1, 65, 193, 1);
        person('girl', v === 'wing' ? 339 : 285, 120, 3, 1.6);
        if (v === 'two') silver(139, 145, 1);
        else
          person(
            v === 'reveal' ? 'dad' : 0,
            v === 'wing' ? 379 : 206,
            v === 'wing' ? 126 : 174,
            v === 'double' ? 2 : 0,
            2,
          );
      }
    } else {
      c.drawImage(art.rooms, 0, 401, 1247, 91, 0, 87, 480, 124);
      for (let i = 0; i < 480; i += 32) rect(i, 82, 32, 6, '#925740');
      person('girl', 88, 158, 1, 1.5);
      person(0, 133, 166, 1);
      person(-1, 211, 177, 1);
      if (v === 'fake' || v === 'reach') {
        silver(155, 134, 0.78);
        if (v === 'reach') {
          rect(298, 31, 116, 50, ink);
          rect(301, 34, 110, 44, '#8ac4e5');
          disk(356, 60);
        }
      }
      if (v === 'safe') {
        person('parent', 339, 157, 3);
        person('boy', 263 + Math.min(50, Math.max(0, t - 650) / 11), 167, 1, 1.45);
        return;
      }
      if (v === 'rescued') {
        person('boy', 168, 170, 0, 1.42);
        sparks(394, 158, t, 21);
        return;
      }
      if (v === 'clear') {
        silver(394, 165, 2.1);
        person('boy', 168, 170, 0, 1.42);
        return;
      }
      const x = 314 + Math.round(Math.sin(t * 0.004) * 3);
      if (v === 'reach' || v === 'shoe') {
        rect(230, 139, 85, 8, ink);
        rect(230, 141, 85, 4, '#8cb2d9');
        fist(227, 142, 0.52);
      }
      person('dad', x, 165, ['turn', 'pull', 'rope'].includes(v) ? 2 : 3, 2.5);
      if (v === 'shoe' || v === 'turn') {
        shoe(x, 163, 0.68);
        marker(x + 24, 157, t);
      }
      if (v === 'rope' || v === 'pull') {
        person('boy', 274, 154, 3, 1.48);
        silver(x, 124, 0.9);
        if (v === 'rope') {
          line(104, 135, 321, 139, 3, ink);
          line(104, 135, 321, 139, 1, sun);
        }
      }
    }
  }
  function draw(canvas, v, t, m, w) {
    c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.setTransform(2, 0, 0, 2, 0, 0);
    seed = 91;
    if (['call', 'door', 'sign', 'square'].includes(v)) {
      const sq = v === 'square';
      c.drawImage(art.town, sq ? 288 : 365, sq ? 252 : 677, sq ? 960 : 800, sq ? 416 : 347, 0, 0, 480, 208);
      if (v === 'call') {
        rect(0, 0, 480, 208, '#3b2e7133');
        rect(12, 143, 202, 51, '#161734ee');
        rect(12, 143, 3, 51, sun);
        text('湯けむり団地', 26, 170, 20, '#ffe48a', 'left');
        text('第一話　ひなた湯を救え！', 27, 185, 10, '#d2ffed', 'left');
      }
      person(-1, v === 'call' ? 246 : 222, 180, 1, 1.7);
      if (v !== 'call') person(0, 258, 178, 3, 1.7);
      if (v === 'sign') {
        for (let i = 0; i < 7; i++) {
          const u = (t / 2600 + i / 7) % 1;
          c.globalAlpha = 0.54 * (1 - u);
          oval(212 + i * 9, 73 - u * 50, 6 + u * 7, 9, '#f4ffff');
          c.globalAlpha = 1;
        }
        rect(200, 74, 78, 22, ink);
        text('本日休業', 239, 90, 12);
        giant(207, 158, 0.18, 'pal', t);
      }
    } else if (['spa', 'dry', 'bucket', 'knit', 'cabin', 'aid', 'hold', 'grip'].includes(v)) bath(v, t, w);
    else if (
      ['big', 'knock', 'night', 'office', 'earth', 'chalk', 'shift', 'visit', 'tea', 'dawn'].includes(v)
    ) {
      room();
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
    else if (
      [
        'double',
        'aisle',
        'wing',
        'reveal',
        'two',
        'fake',
        'reach',
        'shoe',
        'turn',
        'pull',
        'rope',
        'clear',
        'rescued',
        'safe',
        'seats',
        'camera',
        'album',
      ].includes(v)
    )
      stage(v, t);
    else mountain(v, t, m);
    if (v === 'dawn' && t < 750) {
      c.globalAlpha = 1 - Math.max(0, t - 230) / 520;
      rect(0, 0, 480, 208, '#0b0a1c');
      c.globalAlpha = 1;
    }
  }
  function mount(scene, add) {
    if (!S.mio.joined) return null;
    const key = 'giantPal';
    if (!scene.textures.exists(key)) {
      const texture = scene.textures.createCanvas(key, 132, 108);
      c = texture.context;
      giant(66, 104, 1, 'pal');
      texture.refresh();
    }
    return add(scene.add.image(0, 0, key).setOrigin(0.5, 1));
  }
  function follow(sprite, p) {
    if (!sprite) return;
    const big = Mio.grown();
    if (!big) {
      sprite
        .setScale(0.19)
        .setPosition(S.x - 19, S.y - 46)
        .setDepth(S.y + 2);
      return;
    }
    const dest = trail.find((a) => dist(a, S) > 64 && (!p || dist(a, p) > 31) && ground(a.x, a.y, S.area));
    const offset = [
      [76, 0],
      [-76, 0],
      [0, 66],
      [0, -66],
      [53, 0],
      [-53, 0],
      [0, 41],
      [0, -41],
    ].find(
      ([dx, dy]) => ground(S.x + dx, S.y + dy, S.area) && (!p || dist({ x: S.x + dx, y: S.y + dy }, p) > 28),
    );
    const x = dest?.x ?? S.x + (offset?.[0] || 0),
      y = dest?.y ?? S.y + (offset?.[1] || 0);
    sprite
      .setScale(isFlat(S.area) ? 0.54 : 0.82)
      .setPosition(x, y)
      .setDepth(y)
      .setAlpha(Math.hypot(x - S.x, y - S.y) < 24 ? 0.35 : 1);
  }
  return { draw, mount, follow };
})();

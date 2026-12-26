'use strict';

// The two mop runs share the movement and artwork from the playable ひなた湯 Page.
// The caller owns pause, save, narrative and transitions.
function bathRun(canvas, mode, race, ui, finish) {
  const c = canvas.getContext('2d'),
    {
      msg,
      left,
      timer
    } = ui;
  canvas.width = 384;
  canvas.height = 238;
  const W = 384,
    H = 238,
    keys = new Set(),
    ys = [86, 141, 197],
    pi = Math.PI,
    cl = (x, a, b) => Math.max(a, Math.min(b, x)),
    round = Math.round,
    sin = Math.sin,
    cos = Math.cos,
    dist = Math.hypot,
    fade = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const spots = [255, 144, 228];
  let player,
    scene,
    stains,
    roads,
    obs,
    bounds,
    click,
    fin,
    clouds,
    elapsed,
    on,
    done,
    time = 0,
    dirty,
    lap = -1;
  const rect = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(round(x), round(y), round(w), round(h));
  };
  function line(x, y, u, v, col, width = 1) {
    c.beginPath();
    c.lineWidth = width;
    c.strokeStyle = col;
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  function oval(x, y, a, b, col) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, pi * 2);
    c.fill();
  }
  function poly(col, ...p) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fill();
  }
  function star(x, y, n, k) {
    rect(x - n, y, 2 * n + 1, 1, k);
    rect(x, y - n, 1, 2 * n + 1, k);
  }
  function bath(x, y, w, h, cold) {
    rect(x + 1, y + 4, w, h, '#3f7272');
    rect(x, y, w, h, '#8e5934');
    rect(x + 1, y + 1, w - 2, h - 2, '#e09c51');
    rect(x + 2, y + 1, w - 4, 2, '#ffdf97');
    for (let i = 6; i < w - 5; i += 13) {
      rect(x + i, y + 1, 1, 5, '#af6e38');
      rect(x + i, y + h - 6, 1, 5, '#af6e38');
    }
    rect(x + 5, y + 5, w - 10, h - 10, '#77543f');
    rect(x + 6, y + 6, w - 12, h - 12, cold ? '#135696' : '#14858c');
    rect(x + 8, y + 10, w - 16, h - 18, cold ? '#258ec3' : '#3fb9b6');
    for (let j = 0; j < h - 24; j += 4) for (let i = 0; i < w - 30; i += 17) {
      let off = (j * 13 + i * 4) % 10;
      rect(x + 9 + i + off, y + 12 + j, 5 + off, 1, j % 3 ? '#ccfff57a' : '#067c963b');
    }
    for (let t = 0; t < 6; t++) {
      let i = x + 12 + t * 5;
      rect(i, y + 15 + t * 4, 2, 2, '#dfffff99');
    }
    rect(x + w / 2 - 7, y - 3, 14, 11, '#985739');
    rect(x + w / 2 - 6, y - 3, 12, 6, '#f1bf76');
    rect(x + w / 2 - 5, y, 10, 7, '#633e32');
    rect(x + w / 2 - 4, y + 4, 8, 12, '#a0f5f8');
    rect(x + w / 2 - 2, y + 4, 2, 12, '#fffde2');
    oval(x + w / 2, y + 16, 8, 2, '#dbfffc');
  }
  function mural() {
    rect(0, 0, W, H, '#325d68');
    rect(5, 2, W - 10, 48, '#88d5de');
    rect(5, 15, W - 10, 16, '#ffc891');
    oval(254, 17, 12, 12, '#f47855');
    for (let i = 0; i < 7; i++) {
      let x = 31 + i * 52,
        y = 7 + i % 3 * 4;
      rect(x, y, 18, 2, '#ffe5bb');
      rect(x - 6, y + 2, 33, 2, '#ffe5bb');
    }
    poly('#5476a8', 70, 37, 133, 23, 156, 14, 166, 7, 185, 7, 200, 17, 231, 28, 267, 38);
    poly('#416188', 110, 35, 166, 8, 182, 8, 159, 34);
    poly('#fffbdb', 138, 21, 156, 14, 166, 7, 185, 7, 198, 16, 212, 22, 191, 16, 194, 21, 182, 15, 177, 20, 174, 14, 154, 22, 158, 16);
    poly('#277975', 0, 28, 27, 14, 62, 29, 100, 22, 139, 35, 261, 35, 302, 19, 330, 29, 359, 13, 384, 25, 384, 44, 0, 44);
    rect(0, 32, W, 11, '#3299b0');
    for (let x = 0; x < W; x += 13) rect(x, 34 + x % 7, 10, 1, '#b4ebe5');
    for (let i = 0; i < W; i += 8) rect(i, 1, 1, 43, '#ffffff18');
    for (let i = 3; i < 43; i += 8) rect(4, i, W - 8, 1, '#ffffff20');
    for (let x of [0, 67, 312, 377]) {
      rect(x, 0, 7, 60, '#72412c');
      rect(x + 1, 1, 2, 55, '#bc7043');
    }
    rect(0, 42, W, 18, '#244a54');
    rect(0, 43, W, 3, '#cb7f47');
    rect(0, 43, W, 1, '#ffcf87');
    for (let x = 12; x < 382; x += 30) {
      rect(x, 47, 21, 10, '#acc9be');
      rect(x + 1, 48, 19, 8, '#edf0cf');
      rect(x + 8, 52, 4, 8, '#587380');
      rect(x + 8, 53, 2, 6, '#edf6ef');
      rect(x + 3, 54, 3, 3, '#cc7054');
      rect(x + 15, 54, 3, 3, '#4f83b6');
    }
    for (let y = 60; y <= 226; y += 12) for (let x = 4; x < 380; x += 12) {
      rect(x, y, 12, 12, '#79a9a5');
      rect(x, y, 11, 11, (x + y) % 24 === 4 ? '#b5ddd0' : '#c2e1cf');
      rect(x + 1, y, 9, 1, '#e2eee0');
    }
    rect(0, 60, 4, 172, '#40616a');
    rect(380, 60, 4, 172, '#40616a');
    rect(0, 228, W, 10, '#815035');
    rect(0, 229, W, 3, '#df995f');
    for (let j = 0; j < W; j += 16) {
      rect(j, 230, 1, 7, '#6c442e');
      if (j % 64 == 0) {
        rect(j + 5, 224, 15, 4, '#496a6d');
        for (let t = 6; t < 20; t += 3) rect(j + t, 225, 1, 3, '#c1c8a9');
      }
    }
    for (let x of [24, 341]) {
      rect(x + 3, 0, 2, 9, '#282f39');
      rect(x - 2, 8, 12, 16, '#a63632');
      rect(x - 3, 10, 14, 12, '#de4c3e');
      rect(x, 10, 3, 12, '#ff9960');
      rect(x, 7, 8, 2, '#512e27');
      rect(x, 23, 8, 2, '#512e27');
      rect(x + 3, 25, 2, 4, '#efc061');
    }
    if (!mode) {
      for (let z of obs) bath(...z, false);
      for (let x of [82, 260]) {
        rect(x, 86, 5, 9, '#287a80');
        rect(x + 1, 84, 3, 3, '#ffeec5');
        rect(x + 7, 87, 5, 8, '#ec8961');
        rect(x + 8, 85, 3, 2, '#783d36');
        rect(x + 7, 89, 5, 2, '#ffeac4');
      }
    } else {
      bath(9, 66, 72, 155, true);
      rect(334, 58, 46, 170, '#573938');
      rect(338, 61, 39, 162, '#b87745');
      for (let y = 62; y < 222; y += 8) rect(339, y, 38, 2, '#8a5134');
      rect(335, 105, 41, 70, '#4a312b');
      rect(338, 108, 35, 64, '#de9750');
      for (let i = 341; i <= 368; i += 6) rect(i, 109, 1, 61, '#a35c37');
      oval(356, 130, 13, 13, '#ffe3a6');
      oval(356, 130, 11, 11, '#423840');
      rect(352, 124, 9, 11, '#fba86f');
      rect(350, 125, 3, 6, '#ebe0bb');
      rect(359, 125, 3, 6, '#ebe0bb');
      rect(353, 128, 2, 2, '#30272f');
      rect(358, 128, 2, 2, '#30272f');
      rect(355, 132, 3, 2, '#683638');
      rect(339, 153, 5, 4, '#61433e');
      rect(339, 152, 5, 2, '#fff2b6');
    }
    scene = document.createElement('canvas');
    scene.width = W;
    scene.height = H;
    scene.getContext('2d').drawImage(canvas, 0, 0);
  }
  function man(x, y) {
    let p = player,
      walk = p.walk && on,
      d = walk ? sin(p.step) * 3 : 0;
    oval(x, y, 11, 4, '#173a5755');
    c.save();
    c.translate(round(x), round(y));
    if (p.dx < 0) c.scale(-1, 1);
    for (let i of [-1, 1]) {
      let fx = i * (4 + d * .5),
        fy = i * d * .45;
      rect(fx - 2, fy - 6, 5, 7, '#173650');
      rect(fx - 2, fy - 3, 6, 3, '#ef933b');
      rect(fx - 1, fy - 3, 4, 1, '#ffda60');
    }
    c.translate(0, walk ? round(Math.abs(d) * .45) : 0);
    rect(-7, -15, 14, 11, '#213652');
    rect(-6, -14, 12, 9, '#26589a');
    rect(-3, -14, 6, 5, '#8bd6d5');
    rect(-1, -10, 2, 5, '#203656');
    rect(-7, -9, 14, 2, '#ef643d');
    rect(-9, -13, 4, 6, '#317eb3');
    rect(-9, -8, 4, 3, '#f5b680');
    rect(-8, -24, 16, 11, '#392d35');
    rect(-6, -26, 11, 2, '#392d35');
    rect(-7, -23, 15, 9, '#603e3a');
    rect(-5, -20, 12, 7, '#fed599');
    rect(-7, -18, 2, 3, '#ed9f78');
    rect(-5, -14, 10, 2, '#eb9d68');
    if (p.dy > -0.6) {
      rect(-2, -19, 2, 3, '#302539');
      rect(4, -19, 2, 3, '#302539');
      rect(0, -15, 3, 1, '#b4573a');
    } else rect(-6, -20, 13, 6, '#44313b');
    rect(-8, -23, 17, 3, '#fefff2');
    rect(-1, -23, 4, 3, '#de4635');
    rect(-11, -24, 4, 3, '#fcfff3');
    rect(-14, -23, 5, 2, '#e6eff2');
    rect(-12, -21, 3, 3, '#f1f1ec');
    c.restore();
    let a = p.angle,
      dx = cos(a),
      dy = sin(a),
      mx = x + dx * 14,
      my = y + dy * 10;
    line(x - dx * 3, y - 14, mx, my, '#63422b', 3);
    line(x - dx * 3, y - 15, mx, my, '#ffbf71', 1.4);
    rect(x + dx * 4 - 2, y - 10, 5, 4, '#f7b77a');
    c.save();
    c.translate(mx, my);
    c.rotate(a);
    rect(-2, -12, 6, 24, '#135b69');
    rect(-1, -11, 4, 22, '#258ea2');
    for (let t = -10; t <= 10; t += 3) rect(2, t, 4, 2, '#fffdec');
    rect(-2, -2, 3, 4, '#fbf2bf');
    c.restore();
  }
  function shark(x, y) {
    c.save();
    c.translate(x, y);
    c.scale(fin.back ? -1 : 1, 1);
    let flap = sin(12 * time) * 3;
    oval(0, 3, 27, 8, '#094d7655');
    poly('#25425f', -16, 1, -30, -8 + flap, -26, flap, -29, 7 + flap);
    poly('#365775', -17, -1, -8, -8, 10, -8, 20, -5, 28, 1, 14, 6, 0, 8, -16, 3);
    poly('#ecf9e4', 5, 2, 26, 1, 13, 6, 1, 7, -4, 5);
    poly('#253654', -10, -5, -11, -20, -4, -16, 5, -5);
    poly('#587a96', -9, -6, -10, -17, -3, -12, 2, -6);
    poly('#263b59', 1, 3, -11, 13, -7, 1);
    poly('#4e6680', 0, 2, -9, 10, -6, 3);
    rect(13, -5, 4, 3, '#ffecd1');
    rect(15, -4, 2, 2, '#2a2530');
    line(13, -6, 18, -4, '#182c3e', 1.4);
    poly('#ba4132', 12, 1, 26, 1, 14, 5);
    for (let i = 13; i < 21; i += 3) poly('#f2ffeb', i, 1, i + 2, 1, i + 1, 3);
    for (let i = 0; i < 3; i++) line(-1 + i * 3, -5, -2 + i * 3, -1, '#16293c', 1);
    for (let i = 0; i < 3; i++) rect(-20 - i * 6, round(sin(time * 16 + i) * 3), 3, 1, '#c1faff');
    c.restore();
  }
  function water() {
    for (let [i, y] of ys.entries()) {
      let gap = roads[i],
        ay = fin.i === i && !done && !fin.back;
      for (let j = 79; j < 334; j += 3) {
        if (gap && Math.abs(j - gap) < 14) continue;
        let o = round(1.4 * sin(j / 8 + i + time * 3));
        rect(j, y - 10 + o, 3, 21, '#168dba');
        rect(j, y - 8 + o, 3, 17, ay ? '#2abbd1' : '#54c1da');
        rect(j, y - 9 + o, 3, 1, '#cdfffa');
        if (j % 5 === 0) rect(j, y - 4 + o, 3, 1, '#acfff4');
      }
      for (let j = 81; j < 330; j += 7) {
        if (Math.abs(j + 3 - spots[i]) < 47) continue;
        rect(j, y - 11, 6, 23, '#7e5e3e');
        rect(j, y - 11, 5, 21, '#d4a566');
        rect(j, y - 11, 1, 21, '#f3ca88');
        rect(j + 2, y - 9, 2, 1, '#936e51');
        rect(j + 2, y + 7, 2, 1, '#936e51');
      }
      if (!gap) {
        for (let side of [-1, 1]) {
          let x = spots[i],
            v = y + side * 15;
          poly('#195768', x - 5, v + 5 * side, x, v - 1 * side, x + 5, v + 5 * side);
          rect(x - 1, v + 3 * side, 2, 2, '#fffde5');
        }
      }
      if (gap) {
        oval(gap, y, 9, 9, '#157a69');
        line(gap - 5, y, gap - 1, y + 4, '#fffce6', 2);
        line(gap - 1, y + 4, gap + 5, y - 4, '#fffce6', 2);
      }
      if (ay) for (let x = fin.x + 38; x < 326; x += 15) if (Math.abs(x - spots[i]) < 42) poly('#effff1', x - 2, y - 4, x + 3, y, x - 2, y + 4, x + 1, y + 4, x + 6, y, x + 1, y - 4);
    }
    if (!done) shark(fin.x, ys[fin.i]);else {
      rect(335, 105, 41, 70, '#422f2b');
      rect(337, 108, 37, 62, '#ffcf81');
      rect(334, 106, 8, 67, '#af6e40');
      rect(344, 107, 3, 65, '#e78e52');
      for (let i = 0; i < 6; i++) rect(349, 148 + i * 4, 25, 1, '#c27e45');
    }
    if (fin.bang > .01) poly('#fff385', 325, ys[fin.i], 314, ys[fin.i] - 18, 330, ys[fin.i] - 12, 339, ys[fin.i] - 17, 335, ys[fin.i] + 4, 342, ys[fin.i] + 12, 324, ys[fin.i] + 7, 309, ys[fin.i] + 18);
  }
  function draw(hide = false) {
    c.drawImage(scene, 0, 0);
    if (mode) water();else for (let v of stains) {
      let x = v.x,
        y = v.y;
      if (dirty <= 3) {
        c.beginPath();
        c.arc(x, y, 11 + sin(time * 6), 0, 2 * pi);
        c.strokeStyle = '#bd4933';
        c.lineWidth = 1.4;
        c.stroke();
      }
      if (v.type === 0) {
        c.save();
        c.translate(x, y);
        c.rotate(v.a);
        oval(-3, -3, 2.7, 4, '#91583d');
        oval(-3, 2, 2, 1.7, '#91583d');
        oval(3, 1, 2.7, 4, '#a96a47');
        oval(3, 6, 2, 1.7, '#91583d');
        c.restore();
      } else {
        oval(x, y + 1, 9, 4, '#b18349');
        oval(x + 1, y - 2, 5, 4, '#b18349');
        rect(x - 6, y, 5, 2, '#d2a850');
        rect(x + 4, y + 1, 3, 1, '#f3d68c');
        rect(x + 7, y - 6, 2, 2, '#90552d');
        rect(x - 7, y + 6, 3, 1, '#90552d');
      }
    }
    for (let z of obs) for (let j = 0; j < 3; j++) {
      let x = z[0] + 24 + j * 29,
        y = z[1] + 12 + j % 2 * 17,
        off = sin(time * 2 + j);
      for (let u = 0; u < 3; u++) for (let n = 0; n < 15; n++) rect(x + u * 4 + sin((n + time * 6) / 3 + j) * 1.4, y - n + off * 2, 2, 1, '#edffff77');
    }
    if (click) {
      c.beginPath();
      c.arc(click.x, click.y, 5, 0, 2 * pi);
      c.strokeStyle = '#fefef1';
      c.stroke();
      star(click.x, click.y, 3, '#146173');
    }
    if (!hide) man(player.x, player.y);
    for (let p of clouds) {
      c.globalAlpha = cl(p.life * 3, 0, 1);
      if (p.star) star(p.x, p.y, 2, p.col);else oval(p.x, p.y, p.size, p.size, p.col);
    }
    c.globalAlpha = 1;
  }
  function burst(x, y, n, z) {
    if (fade) return;
    for (let j = 0; j < n; j++) {
      let a = Math.random() * pi * 2,
        v = 20 + Math.random() * 52;
      clouds.push({
        x,
        y,
        dx: v * cos(a),
        dy: v * sin(a) - 34,
        size: 1 + Math.random() * 2,
        star: j % 3 === 0,
        life: Math.random() * .24 + .23,
        col: j % 3 ? '#fffde9' : z ? '#ffb62b' : '#31cde8'
      });
    }
  }
  function info() {
    const k = mode ? roads.filter(v => !v).length : stains.length;
    if (k !== dirty) {
      dirty = k;
      left.textContent = mode ? '水の筋　' + k + ' / 3' : '残り　' + k + ' / 23';
    }
    if (race) {
      const next = Math.min(6, Math.floor(elapsed / 3.2));
      if (next !== lap) {
        if (lap >= 0) Landline.knock();
        lap = next;
        msg.textContent = lap === 6 ? 'コン、コン。澪が拭き終わった！' : '澪の折り返し　' + lap + ' / 6　　黄色い長靴を追い越そう';
      }
    }
    timer.textContent = elapsed.toFixed(1) + ' 秒';
    if (!k && !done) {
      on = false;
      done = true;
      click = null;
      keys.clear();
      burst(player.x, player.y - 14, 36, 1);
      finish(elapsed, race && elapsed < 19.2);
    }
  }
  function boots() {
    const f = Math.min(6, elapsed / 3.2);
    const x = 22 + 340 * (1 - Math.abs(f % 2 - 1));
    rect(4, 47, 376, 16, '#442a30');
    rect(4, 48, 376, 4, '#ab6e48');
    for (const d of [-1, 1]) {
      const y = 52 + (lap < 6 ? round(2 * d * sin(27 * elapsed)) : 0);
      rect(x + 4 * d, y, 5, 8, '#ffc035');
      rect(x + 4 * d - 1, y + 5, 8, 3, '#ffed61');
    }
  }
  function start(m) {
    keys.clear();
    elapsed = 0;
    click = null;
    time = 0;
    done = false;
    on = false;
    dirty = -1;
    player = {
      x: m ? 294 : 164,
      y: m ? 169 : 214,
      angle: 0,
      step: 0,
      dx: 0,
      dy: 1,
      walk: false,
      speed: 0
    };
    fin = {
      i: 0,
      x: 62,
      back: false,
      bang: 0,
      wait: .28
    };
    roads = [0, 0, 0];
    obs = m ? [] : [[47, 94, 103, 59], [234, 94, 103, 59]];
    bounds = m ? [92, 323, 69, 219] : [13, 371, 69, 219];
    stains = [];
    clouds = [];
    for (let [r, row] of [[0, [25, 70, 118, 166, 219, 267, 316, 357]], [1, [23, 172, 210, 358]], [2, [37, 90, 133, 190, 248, 295, 351]], [3, [53, 122, 266, 329]]]) for (let [i, x] of row.entries()) stains.push({
      x,
      y: [78, 120, 175, 209][r] + (i % 2 ? 3 : -2),
      type: (i + r) % 2,
      a: (i % 2 ? 1 : -1) * .72
    });
    msg.textContent = m ? '青い水を３か所、すのこの切れ目で横切る' : '矢印・WASD・ドラッグで走る。最初の一歩で計測開始';
    mural();
    info();
    draw();
  }
  function cut(x, y) {
    if (!mode) {
      for (let k = stains.length - 1; k >= 0; k--) {
        let st = stains[k];
        if (dist(st.x - x, st.y - y) < 15) {
          burst(st.x, st.y, 12, false);
          stains.splice(k, 1);
        }
      }
    } else {
      for (let i = 0; i < ys.length; i++) {
        if (!roads[i] && Math.abs(x - spots[i]) < 45 && Math.abs(ys[i] - y) < 9) {
          roads[i] = cl(x, spots[i] - 30, spots[i] + 30);
          burst(x, y, 15, false);
          if (i === fin.i) {
            fin.x = Math.min(roads[i] - 24, fin.x);
            fin.back = true;
            fin.bang = 0;
            fin.wait = 0;
          }
        }
      }
    }
  }
  function swim(dt) {
    fin.bang -= dt;
    if (fin.wait > 0) {
      fin.wait -= dt;
      return;
    }
    if (fin.back) {
      fin.x -= dt * 235;
      if (fin.x <= 60) {
        fin.x = 60;
        fin.back = false;
        let n = 3;
        while (n-- > 0) {
          fin.i = (fin.i + 1) % 3;
          if (!roads[fin.i]) break;
        }
        fin.wait = .22;
      }
    } else {
      fin.x += dt * 95;
      if (fin.x >= 306) {
        fin.back = true;
        fin.bang = .2;
        burst(320, ys[fin.i], 24, true);
        msg.textContent = '爺さんが扉で撃退！ 今のうちに拭こう';
      }
    }
  }
  function legal(x, y) {
    return !obs.some(([a, b, w, h]) => x > a - 7 && x < a + w + 7 && y > b - 4 && y < b + h + 10);
  }
  function direction() {
    let down = (a, b) => +(keys.has(a) || keys.has(b)),
      x = down('d', 'arrowright') - down('a', 'arrowleft'),
      y = down('s', 'arrowdown') - down('w', 'arrowup'),
      d = dist(x, y);
    if (d) return [x / d, y / d, 999];
    if (click) {
      x = click.x - player.x;
      y = click.y - player.y;
      d = dist(x, y);
      if (d > 1) return [x / d, y / d, d];
      click = null;
    }
    return [0, 0, 0];
  }
  function tick(dt) {
    let p = player,
      [x, y, d] = direction();
    if (!done && d > 0) {
      on = true;
      p.walk = true;
      p.speed = Math.min(166, p.speed + dt * 510);
      let t = Math.min(p.speed * dt, d),
        [a, b, l, r] = bounds,
        u = cl(p.x + x * t, a, b),
        v = cl(p.y + y * t, l, r);
      let px = p.x,
        py = p.y;
      if (legal(u, p.y)) p.x = u;
      if (legal(p.x, v)) p.y = v;
      if (t > 0 && dist(px - p.x, py - p.y) < t * .001) {
        p.walk = false;
        click = null;
      }
      p.step += dt * 22;
      p.dx = x;
      p.dy = y;
      let change = Math.atan2(y, x) - p.angle;
      p.angle += Math.atan2(sin(change), cos(change)) * Math.min(1, dt * 21);
    } else {
      p.walk = false;
      p.speed = 0;
    }
    if (on) {
      elapsed += dt;
      if (mode) swim(dt);
      if (d) {
        cut(p.x, p.y);
        cut(p.x + cos(p.angle) * 10, p.y + sin(p.angle) * 8);
      }
      info();
    }
    if (!fade) time += dt;
    for (let j = clouds.length - 1; j >= 0; j--) {
      let k = clouds[j];
      k.life -= dt;
      k.x += k.dx * dt;
      k.y += k.dy * dt;
      k.dy += 130 * dt;
      if (k.life < 0) clouds.splice(j, 1);
    }
  }
  function point(e) {
    const box = canvas.getBoundingClientRect(),
      [a, b, l, r] = bounds;
    canvas.dataset.walking = "yes";
    click = {
      x: cl((e.clientX - box.left) * W / box.width, a, b),
      y: cl((e.clientY - box.top) * H / box.height, l, r)
    };
  }
  start(mode);
  return {
    tick(dt, hide) {
      while (dt > 1e-7) {
        const d = Math.min(dt, 1 / 90);
        tick(d);
        dt -= d;
      }
      if (!click || done) delete canvas.dataset.walking;
      draw(hide);
      if (race) boots();
    },
    point,
    keys,
    clear() {
      keys.clear();
      click = null;
    }
  };
}

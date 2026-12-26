'use strict';
const RpgPaint = (() => {
  const ink = '#201c30',
    sun = '#ffda70';
  // This scene can resume on any line. Keep the cut and the canal in sync.
  const braced = q => q.step === 'cover' && !q.after && q.hp > 0 && q.talk.length > 3;
  function build(q, [w, h], paths, seats) {
    if (q.map === 'office') return Office.build();
    if (['bandai', 'bath', 'women', 'hut'].includes(q.map)) return Bathhouse.build(q.map);
    const img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const ctx = img.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.scale(2, 2);
    MioArt.paint(ctx, ({ rect: r, oval: o, text, local, bush, rock, random, person }) => {
      const W = w / 2,
        H = h / 2;
      const shape = (x, y, v, u, c) => {
        r(x, y, v, u, ink);
        r(x + 1, y + 1, v - 2, u - 2, c);
      };
      const steps = (x, y, n) => {
        for (let j = 0; j < n; j++) {
          shape(x - 26, y + j * 6, 52, 7, '#a89b8e');
          r(x - 24, y + j * 6 + 1, 48, 1, '#efdbc4');
          r(x - 24, y + j * 6 + 5, 48, 1, '#695262');
          r(x - 28, y + j * 6, 4, 6, '#5e535e');
          r(x + 24, y + j * 6, 4, 6, '#5e535e');
        }
      };
      function water(x, y, len, wide) {
        r(x - 6, y, wide + 12, len, ink);
        r(x, y, wide, len, '#124267');
        r(x + 6, y, wide - 12, len, '#23718b');
        r(x + 10, y, wide - 20, len, '#239ea3');
        for (let i = 0; i < len; i++) {
          const v = x + random() * (wide - 18) + 3,
            z = y + random() * len;
          r(v, z, random() * 13 + 2, 1, ['#69cdd4', '#1d8897', '#b8ebce'][i % 3]);
          if (i % 11 === 0) o(v, z, 7, 2, '#19768f');
        }
      }
      function bridge(x, y, w, stone = false) {
        r(x, y - 31, w, 67, '#10233866');
        for (let j = 0; j < w; j += 12) {
          shape(x + j, y - 26, 13, 54, stone ? '#8a7470' : '#985433');
          r(x + j + 1, y - 23, 10, 42, stone ? '#ad9e89' : '#c27e42');
          r(x + j + 1, y - 23, 2, 42, stone ? '#e9d3b2' : '#f3b562');
          for (let i = 0; i < 10; i++)
            r(x + j + 3 + random() * 6, y - 22 + random() * 41, 1, random() * 6, '#67433164');
        }
        for (let v of [y - 28, y + 23]) {
          shape(x - 3, v, w + 6, 7, '#803f2c');
          r(x - 2, v + 1, w + 4, 2, '#ffa55a');
          for (let j = 0; j <= w; j += 24) {
            shape(x - 3 + j, v - 7, 7, 17, '#aa593a');
            r(x - 2 + j, v - 6, 5, 4, '#ffd479');
          }
        }
      }
      function lantern(x, y) {
        o(x, y, 10, 3, '#18163870');
        r(x - 3, y - 28, 6, 28, '#452b30');
        r(x - 1, y - 24, 2, 21, '#cc7140');
        shape(x - 7, y - 39, 15, 17, '#ff8638');
        r(x - 4, y - 36, 9, 10, '#fff17c');
        shape(x - 10, y - 42, 21, 5, '#485166');
        r(x - 6, y - 45, 13, 4, '#3b4155');
        r(x - 3, y - 48, 7, 4, '#f6c955');
      }
      if (q.map === 'town') {
        ctx.drawImage(art.town, 0, 0, W, H);
        ctx.save();
        ctx.scale(0.5, 0.5);
        ctx.drawImage(Office.front(), Office.left, Office.top);
        const gfx = {
          fillStyle(col) {
            ctx.fillStyle = '#' + col.toString(16).padStart(6, '0');
            return this;
          },
          fillRect: (...a) => ctx.fillRect(...a),
        };
        window.steps(gfx, 493);
        window.steps(gfx, 1046);
        ctx.restore();
        steps(hillGate.x / 2, hillGate.y / 2 - 22, 4);
        return;
      }
      if (q.map === 'stage' || q.map === 'hall') {
        r(0, 0, W, H, '#734442');
        for (let j = 0; j < H; j += 8)
          for (let i = -32; i < W; i += 48) {
            const x = i + (j % 16 ? 24 : 0);
            r(x, j, 47, 7, ['#bb7449', '#c57f4b', '#d79350', '#d59354'][Math.floor(random() * 4)]);
            r(x + 1, j, 46, 1, '#efab64');
            r(x + random() * 27, j + 2 + random() * 4, random() * 16, 1, '#86513860');
          }
        ctx.drawImage(art.rooms, 0, 0, 1247, 208, 0, 0, W, 101);
        for (let x of [0, W - 28]) for (let y = 87; y < H; y += 32) shape(x, y, 28, 32, '#673b32');
        if (q.map === 'hall') {
          shape(273, 166, 111, 58, '#412e38');
          shape(279, 162, 99, 52, '#ba7551');
          for (let i = 0; i < 8; i++) shape(285 + 11 * i, 171, 11, 24, i % 2 ? '#866255' : '#cc935a');
          shape(30, 220, 44, 40, '#291d31');
          text('客席', 51, 243, 11);
          return;
        }
        shape(53, 22, 514, 107, '#592e34');
        r(58, 26, 504, 86, '#f3c478');
        for (let i = 0; i < 25; i++) r(61 + i * 20, 26, 2, 86, '#f9dca4');
        for (let i = 0; i < 8; i++)
          for (let x of [55 + i * 13, 552 - i * 13]) {
            r(x, 27, 15, 83 - i * 7, '#831938');
            r(x, 28, 8, 81 - i * 7, '#cc3952');
          }
        shape(164, 43, 285, 35, '#ffffd8');
        text('ひなた団地　手話劇 発表会', 307, 67, 15, '#fca23d');
        shape(46, 109, 530, 19, '#9e593e');
        r(47, 110, 528, 4, '#ffc776');
        r(278, 129, 36, 291, '#833144');
        r(280, 129, 32, 291, '#c34947');
        r(284, 129, 2, 291, '#eea05e');
        r(306, 129, 2, 291, '#eea05e');
        for (const [x, y] of seats)
          for (let j = 0; j < 4; j++) {
            const xx = x / 2 + j * 40,
              yy = y / 2;
            shape(xx, yy, 37, 33, '#72273e');
            shape(xx + 2, yy + 1, 33, 21, '#a84250');
            if ((xx + yy * 2) % 7 < 3 && yy > 200) person(1 + j, xx + 18, yy + 19, 2, 1.37);
            shape(xx, yy + 18, 37, 14, '#983641');
            r(xx + 2, yy + 19, 33, 2, '#f18b6e');
          }
        shape(553, 244, 48, 34, '#2d2230');
        text('廊下', 577, 266, 11);
        return;
      }
      r(0, 0, W, H, '#244d3b');
      for (let i = 0; i < 1600; i++) bush(random() * W, random() * H, 5 + random() * 18);
      if (q.map === 'trail') {
        // Draw the same segments as the walkable corridors.
        function trail(width, col) {
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.lineWidth = width;
          ctx.strokeStyle = col;
          for (const pts of paths) {
            ctx.beginPath();
            for (const [x, y] of pts) ctx.lineTo(x / 2, y / 2);
            ctx.stroke();
          }
        }
        for (let [w, c] of [
          [103, '#143b36'],
          [97, '#4f803e'],
          [90, '#8ab74d'],
          [83, '#a5bf53'],
          [75, '#a6754c'],
          [71, '#dfae6e'],
          [61, '#eac47d'],
        ])
          trail(w, c);
        for (let i = 0; i < 12000; i++) {
          const x = Math.floor(random() * W),
            y = Math.floor(random() * H);
          r(x, y, random() * 3 + 1, 1, i % 2 ? '#ffe69145' : '#47383e39');
        }
        for (const pts of paths)
          for (let k = 1; k < pts.length; k++) {
            let [a, b] = pts[k - 1],
              [x, y] = pts[k],
              length = Math.hypot(a - x, b - y);
            for (let j = 0; j < length; j += 16) {
              const xx = (a + ((x - a) * j) / length) / 2,
                yy = (b + ((y - b) * j) / length) / 2;
              for (let f of [-1, 1]) {
                const tx = xx + ((f * (b - y)) / length) * (40 + random() * 4),
                  ty = yy + ((f * (x - a)) / length) * (40 + random() * 4);
                if (
                  paths.some((l) =>
                    l.some(
                      ([u, v], i) =>
                        i > 0 &&
                        Math.hypot(
                          tx - clamp(tx, Math.min(u, l[i - 1][0]) / 2, Math.max(u, l[i - 1][0]) / 2),
                          ty - clamp(ty, Math.min(v, l[i - 1][1]) / 2, Math.max(v, l[i - 1][1]) / 2),
                        ) < 34,
                    ),
                  )
                )
                  continue;
                if (random() < 0.19) rock(tx, ty, 0.55);
                else if (random() < 0.25) bush(tx, ty, 6);
                else {
                  r(tx, ty, 2, 4, '#45663a');
                  r(tx - 1, ty, 4, 2, j % 3 ? '#fff4b3' : '#f8878e');
                }
              }
              if (random() < 0.56) o(xx + random() * 32 - 16, yy + random() * 28 - 14, 5, 2, '#d8a466');
            }
          }
        water(380, 0, H, 104);
        for (let j = 0; j < H; j += 12) for (let x of [379, 485]) rock(x, j, 0.6 + random() * 0.4);
        for (let j = 0; j < H; j += 10) {
          r(365, j, 9, 11, ink);
          r(366, j + 1, 7, 9, '#af7862');
          r(367, j + 1, 2, 9, '#ffcc84');
        }
        bridge(348, 188, 168, true);
        bridge(348, 487, 168);
        steps(724, 51, 9);
        steps(126, 608, 8);
        for (let [x, y] of [
          [683, 118],
          [764, 118],
          [85, 600],
          [165, 600],
          [211, 467],
          [295, 465],
        ])
          lantern(x, y);
        return;
      }
      for (let j = 54; j < 443; j += 13)
        for (let i = 33; i < 635; i += 24) {
          const x = i + (j % 2) * 10;
          r(x, j, 24, 13, '#665263');
          r(x + 1, j, 23, 12, ['#b18f82', '#bf9d86', '#dbb297', '#bb9380'][Math.floor(random() * 4)]);
          r(x + 1, j, 21, 1, '#ecc99a');
          r(x + 3 + random() * 10, j + 4 + random() * 5, 5, 1, '#90655785');
        }
      for (let j = 0; j < 34; j++) for (let x of [23, 646]) bush(x, 14 * j, 9 + random() * 13);
      for (let j = 0; j < 34; j++) for (let y of [47, 450]) bush(j * 20, y, 11 + random() * 8);
      water(498, 0, H, 60);
      for (let j = 0; j < H; j += 15) for (let x of [494, 560]) shape(x - 4, j, 10, 16, '#83766f');
      if (['pool', 'lure', 'rush', 'dry'].includes(q.step) || braced(q)) {
        r(498, 239, 60, 233, '#4a4249');
        r(501, 242, 54, 230, '#937366');
        for (let j = 0; j < 22; j++) r(501, 244 + j * 11, 53, 1, '#614954');
      }
      bridge(480, 325, 96, true);
      for (let j = 0; j < 57; j++) {
        const a = (j / 57) * 2 * Math.PI;
        rock(286 + Math.cos(a) * 140, 207 + Math.sin(a) * 77, 1 + random() * 0.35);
      }
      o(286, 207, 137, 75, ink);
      o(286, 208, 134, 72, q.dry ? '#786572' : '#0b5170');
      o(286, 214, 132, 66, q.dry ? '#a6907f' : '#1b929a');
      o(286, 220, 127, 58, q.dry ? '#c0a895' : '#5bcfb6');
      for (let j = 0; j < 230; j++) {
        const x = random() * 228 - 114,
          y = random() * 100 - 50;
        if ((x / 119) ** 2 + (y / 53) ** 2 < 1)
          r(286 + x, 217 + y, random() * 11 + 2, 1, q.dry ? '#a68578' : j % 2 ? '#b3fae6' : '#1b9699');
      }
      if (q.dry) {
        o(296, 224, 14, 7, ink);
        o(296, 225, 11, 4, '#121729');
        o(337, 237, 10, 6, '#784c42');
      }
      if (['pool', 'lure', 'rush'].includes(q.step))
        for (let i = 0; i < 24; i++) {
          const x = 296 + i * 4.1,
            y = 224 + i * 3.8;
          o(x, y, 4, 3, ink);
          o(x, y - 1, 3, 1, '#fcd997');
        }
      ctx.drawImage(art.town, 520, 656, 496, 291, 35, 5, 143, 103);
      shape(70, 59, 81, 19, ink);
      text('源泉小屋', 110, 72, 11);
      steps(306, 388, 10);
      steps(581, 393, 9);
      for (let [x, y] of [
        [182, 119],
        [420, 110],
        [189, 311],
        [278, 389],
        [335, 389],
        [595, 104],
      ])
        lantern(x, y);
    });
    return img;
  }

  function draw(c, bg, q, cam, t, frame, objs, follow, end, age) {
    const { x: cx, y: cy } = cam;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, cx, cy, 960, 536, 0, 0, 960, 536);
    c.setTransform(2, 0, 0, 2, -cx, -cy);
    const s = q.step,
      wet = ['pool', 'lure'].includes(s),
      now = q.talk[0]?.[1] || '';
    MioArt.paint(
      c,
      ({
        rect: r,
        oval: o,
        line,
        text,
        local,
        rock,
        person,
        silver,
        fist,
        giant,
        disk,
        marker,
        shoe,
        handDetail,
      }) => {
        function shade(x, y, w, h, col) {
          r(x - 1, y - 1, w + 2, h + 2, ink);
          r(x, y, w, h, col);
        }
        function plaque(x, y, label, col = '#fffadc') {
          const w = label.length * 9 + 14;
          r(x - w / 2 - 1, y - 11, w + 2, 17, ink);
          r(x - w / 2, y - 10, w, 15, '#27263ce8');
          text(label, x, y + 1, 9, col);
        }
        const bob = Math.sin(t / 235) * 2;
        if (q.map === 'spring') {
          if (s === 'rush') {
            const x = q.aim.x / 2,
              y = q.aim.y / 2;
            o(x, y, 56, 56, '#ed344672');
            o(x, y, 54, 54, '#7c163444');
            for (let j = 0; j < 40; j++) {
              const a = (j * Math.PI) / 20;
              r(x + Math.sin(a) * 55, y + Math.cos(a) * 55, 3, 3, '#ffdd94');
            }
            r(x - 41, y - 75, 82, 6, ink);
            r(x - 40, y - 74, (80 * q.rush) / 162, 4, '#ff594a');
          }
          const falling = s === 'cover' && !q.after && q.hp > 0 && q.talk.length === 3;
          const k = falling ? Math.max(0, 1 - age / 760) : 0;
          if (braced(q)) {
            giant(581,260,1.32,'control',t);
          }
          if (wet || s === 'rush' || s === 'dry' || braced(q)) disk(527, 198);
          else disk(598 - k * 71, 96 + k * 102);
          if (q.after === 'fight' && q.talk.length <= 5)
            BattleArt.draw(c,'drone',429,154+bob,64);
          if (!braced(q) && ['cover', 'second', 'pickup'].includes(s)) {
            giant(354 + k * 227, 315 - k * 55, 0.25 + k * 1.07, 'broken', t);
          }
          if ((s === 'cover' && !braced(q)) || s === 'second') {
            // The wrist is still under military control after the rest of the body shrinks.
            const reaching = s === 'second' || q.talk.length <= 1 || q.hp === 0;
            if (q.after === 'pickup' && q.talk.length <= 3) {
              fist(472,320,0.58,'savedHand');
              if (q.talk.length === 3) {
                o(498,327,9,6,ink); o(498,327,5,3,'#b38977');
              } else {
                r(493,330,8,4,ink); r(505,330,5,4,ink);
              }
            } else if (reaching) {
              const lunge = s === 'cover' && q.talk.length === 1 ? Math.min(1,age / 315) : 1;
              const x = 528 - 70*lunge, y = 222 + 85*lunge;
              // The forearm rises out of the water and narrows toward the bracelet.
              for (const [inset,offset,color] of [[0,0,ink],[2,0,'#891535'],[4,-1,'#c52a36'],[7,-3,'#f64b37']]) {
                for (let j=0;j<=32;j++) {
                  const u=j/32, width=13+3*Math.sin(u*Math.PI)-3*u-inset;
                  o(528+(x-528)*u+offset,218+(y-242)*u+offset,width,width,color);
                }
              }
              for (let i=0;i<3;i++) r(506+i*7,219+i*3,13,1,'#93ece3');
              fist(x+bob,y,1.12,'reach');
            } else fist(529,223+bob,1.14);
          }
          if (q.hp === 0 && q.after === 'saveLife' && q.talk.length <= 2) silver(462, 284, 1.24);
          if (s === 'second' && now.startsWith('……どくん')) {
            o(q.x / 2, q.y / 2 - 22, 14, 10, '#b2fff881');
            silver(q.x / 2, q.y / 2 - 17, 0.61);
          }
        }
        if (q.map === 'hut' && s === 'give') {
          const mended = q.after === 'join' && q.talk.length <= 5;
          giant(338,175,0.48,mended ? 'little' : 'broken',t);
          if (!mended) fist(303,176,0.45,'savedHand');
          if (mended && q.talk.length <= 4) {
            const h=144+Math.floor(t/74)%13;
            o(349,h,1.6,2.4,'#5aecfd'); r(349,h-1,1,2,'#fff');
          }
        }
        if (q.map === 'stage') {
          person('girl', 308, 110, 0, 1.2);
          if (s === 'foyer') {
            const x = q.found === 'wing' ? 515 : 264;
            person(0, x - 29, 160, 1, 1.55);
            if (q.talk.length >= 5) person('dad', x + 18, 161, 3, 1.55);
            else silver(x, 147, 0.95);
          }
          if (s === 'seat') {
            person(0, 264, 198, 2, 1.5);
            person('dad', 335, 198, 2, 1.5);
          }
        }
        if (q.map === 'hall') {
          if (s === 'kid' || s === 'shoes') {
            silver(232, 121, 0.84);
            BattleArt.draw(c,'drone',456,75,52);
          }
          if (s === 'split') line(464, 219, 514, 222, 2, sun);
          if (s === 'duel' || s === 'seat') {
            person('boy', 178, 185, 0, 1.2);
            person(0, 213, 188, 3, 1.55);
            person('girl', 133, 188, 1, 1.25);
          }
        }
        for (const n of objs) {
          const x = n.x / 2,
            y = n.y / 2;
          switch (n.kind) {
            case 'npc':
              person(
                n.who,
                x,
                y,
                n.id === 'father' ? 3 : n.id === 'double' ? 2 : n.id === 'mio' ? (q.x > n.x ? 1 : 3) : 0,
                n.who === 'girl' ? 1.35 : 1.55,
              );
              if (n.id === 'father') shoe(x, y, 0.54);
              break;
            case 'phone':
              if (s === 'ring' && !q.talk.length && Math.floor(t / 270) % 5 < 3) {
                for (const d of [-1, 1])
                  for (let i = 0; i < 3; i++) {
                    const a = (i - 1) * 4;
                    line(x + d * 12, y - 7 + a, x + d * 16, y - 7 + a * 1.5, 3, ink);
                    line(x + d * 12, y - 7 + a, x + d * 16, y - 7 + a * 1.5, 1, sun);
                  }
              }
              break;
            case 'stairs':
            case 'exit':
              break;
            case 'slime':
              person(0,x+24,y-2,3,1.55);
              if (s!=='rescued') {
                line(x,y-9,x+25,y-6,7,'#118e9e');
                line(x,y-11,x+25,y-8,3,'#6afdec');
                BattleArt.draw(c,'puddle',x,y,52);
              }
              break;
            case 'bucket':
              shade(x - 10, y - 12, 21, 14, '#b87732');
              o(x, y - 12, 11, 5, '#f6bb68');
              o(x, y - 12, 9, 3, '#754735');
              r(x - 10, y - 5, 21, 3, '#ffdb88');
              break;
            case 'chest':
              shade(x - 14, y - 20, 28, 21, '#813842');
              r(x - 14, y - 19, 28, 7, '#ce5431');
              r(x - 14, y - 18, 28, 2, '#ffae47');
              for (let i of [-11, 8]) r(x + i, y - 20, 3, 21, '#f8c557');
              r(x - 14, y - 12, 28, 2, ink);
              shade(x - 3, y - 13, 6, 6, sun);
              break;
            case 'sign':
            case 'flag':
              shade(x - 2, y - 31, 5, 31, '#9c6836');
              if (n.kind === 'sign') {
                shade(x - 15, y - 28, 30, 17, '#af7143');
                for (let i of [0, 4, 8]) r(x - 10, y - 25 + i, 17 - i, 1, '#612f36');
              } else {
                shade(x + 1, y - 31, 20, 13, '#b63346');
                r(x + 3, y - 30, 17, 2, '#ffbc6b');
              }
              break;
            case 'robot':
              o(x, y, 20, 4, '#24172d70');
              BattleArt.draw(c,'drone',x,y-6+bob,54);
              break;
            case 'well':
              o(x, y, 19, 11, ink);
              o(x, y, 16, 8, '#34c1be');
              rock(x - 11, y - 6, 0.63);
              break;
            case 'giant':
              {
                const west = s === 'rush' && q.route === 'call';
                const calm = s === 'pool' || q.after === 'fight';
                giant(west ? 165 : x, y, 1.32, calm ? 'normal' : 'control', t);
                if (q.after === 'fight' && q.talk.length === 1) {
                  const pulse = 5 + Math.round(2*Math.sin(t/70));
                  o(x-46,y-47,pulse,pulse,'#ff224ba6');
                  o(x-46,y-47,3,3,'#ffeaaa');
                }
              }
              if (wet) {
                o(x, y - 4, 58, 6, '#54ceb9a9');
                r(x - 44, y - 4, 76, 1, '#befff7');
              }
              break;
            case 'hand':
              fist(x, y - 6, 0.56,'savedHand');
              break;
            case 'alien':
              BattleArt.draw(c,'invader',x,y-3+bob,74);
              break;
            case 'target':
            case 'camera':
              o(x, y, 22, 9, sun);
              o(x, y, 19, 7, '#584359');
              break;
          }
        }
        if (end) {
          o(end.x / 2, end.y / 2, 10, 4, '#fff5bd');
          o(end.x / 2, end.y / 2, 7, 2, '#32777e');
        }
        if (q.map==='town' && q.kind==='main' && (s==='bench' || s==='meet' || q.movedBench)) {
          const x = q.movedBench ? 453 : 450, y = q.movedBench ? 458 : 480;
          for (const xx of [-19,19]) shade(x+xx,y-6,4,9,'#774932');
          shade(x-27,y-11,55,8,'#ce8653');
          r(x-25,y-10,51,2,'#f5c677');
        }
        if (s === 'walkIn') {
          // Cross the pavement, turn north, then pass behind the entrance curtain.
          const dt = q.enterMs;
          const x = (837 - 68 * Math.min(1, dt / 510)) / 2;
          const y = (956 - 58 * Math.max(0, (dt - 510) / 480)) / 2;
          c.save();
          c.beginPath();
          c.rect(340, 431 + Math.max(0, dt - 800) * .107, 100, 80);
          c.clip();
          person(0, x, y, dt < 510 ? 3 : 2, 1.55, Math.floor(dt / 95) % 4);
          c.restore();
        }
        if (!q.duel) {
          for (const p of follow) person(p.id, p.x / 2, p.y / 2, p.dir, 1.5, frame);
        }
        if (!q.hp && q.after === 'saveLife')
          local(q.x / 2, q.y / 2 - 12, 1, () => {
            c.rotate(-Math.PI / 2);
            person(-1, 0, 18, 0, 1.52);
          });
        else person(-1, q.x / 2, q.y / 2, q.dir, 1.56, frame);
        if (q.kind === 'main' && S.mio.joined) {
          const x = q.x / 2 - 11, y = q.y / 2 - 25;
          const home = q.map === 'town' && q.after === 'plaza';
          const mx = q.x > 769 ? 354 : 415, my = 474;
          if (home) person(0,mx,my,mx > q.x/2 ? 3 : 1,1.55);
          if (home && q.talk.length >= 5) {
            const jump = q.talk.length === 7 ? Math.min(1, age / 390) : 1;
            const drop = q.talk.length === 7 ? Math.min(1, age / 500) : 1;
            giant(x+(mx-x)*jump,y+(my-43-y)*jump-18*Math.sin(Math.PI*jump),.22,'little',t);
            const sy = my-127+44*drop*drop;
            shade(mx-25,sy,50,15,'#93432b');
            text('本日休業',mx,sy+11,10);
          } else giant(x,y,.21,'little',t);
        }
        for (const n of objs) {
          const x = n.x / 2,
            y = n.y / 2;
          if (n.kind === 'noren') {
            if (n.main && !q.talk.length && dist(q, n) > n.r) marker(x, y - 21, t);
            continue;
          }
          if (n.id === 'exit' && ['bath', 'women', 'bandai'].includes(q.map)) {
            const pin = Bathhouse.exitSign(n, cy);
            plaque(pin.x / 2, pin.y / 2, q.map === 'bandai' ? '玄関' : '番台へ', n.main ? sun : '#fffadc');
            if (n.main && !q.talk.length) marker(pin.x / 2, pin.y / 2 - 24, t);
            continue;
          }
          if (n.main && !q.duel && !q.talk.length) {
            const high =
              n.kind === 'spout' ? 37 : n.kind === 'slime' ? 51 : n.kind === 'phone' ? 30 : n.kind === 'giant'
                ? 135
                : n.kind === 'npc'
                  ? 58
                  : n.kind === 'disk'
                    ? 48
                    : n.kind === 'flag'
                      ? 46
                      : 25;
            const label = {
              phone: '電話',
              mio: '三浦 澪',
              west: '対岸',
              disk: '円盤',
              north: '源泉',
              hill: '裏山',
              plaza: '澪',
              tap: q.map === 'hut' ? '源泉' : '湯口', bench:'長椅子', slime:'澪',
              bath: 'ひなた湯',
              exit: '出口',
              cut: '近道',
              stage: '１号棟',
              south: '下山',
              hut: '源泉小屋',
              wing: '舞台袖',
              double: '客席の澪',
              hall: '廊下',
            }[n.id];
            if (q.map === 'office' && n.id === 'exit') {
              plaque(x + 52, y - 10, '出口', sun);
              if (dist(q, n) > n.r) marker(x, y - 26, t);
              continue;
            }
            marker(x, y - high, t);
            if (label && y - high - cy / 2 > 49) plaque(x, y - high - 10, label, sun);
          }
          if (n.kind === 'robot') plaque(x, y - 51, '警備機', '#ff9274');
        }
        c.setTransform(2, 0, 0, 2, 0, 0);
        if (q.map === 'hut' && q.after === 'join' && q.talk.length <= 4) handDetail();
        if (!q.duel && !q.talk.length && !q.menu) {
          // Guide the player to the nearer staircase while the bath is off screen.
          const stairs = q.map === 'town' && s === 'meet' && q.y <= 620;
          const first = stairs
            ? { x: q.x < 768 ? 493 : 1046, y: 620 }
            : objs.filter((o) => o.main).sort((a, b) => dist(a, q) - dist(b, q))[0];
          if (first) {
            const x = (first.x - cx) / 2,
              y = (first.y - cy) / 2;
            if (stairs && y <= 265 && x >= 12 && x <= 468) {
              if (Math.abs(q.x - first.x) > 40 || q.y < 546) {
                plaque(x, y - 28, 'ひなた湯', sun);
                marker(x, y - 18, t);
              }
            } else if (!(first.id === 'exit' && q.map === 'bath') && (x < 12 || x > 468 || y < 8 || y > 265)) {
              const a = Math.atan2(y - 134, x - 240),
                z = clamp(x, 17, 463),
                v = clamp(y, 46, 249);
              local(z, v, 1, () => {
                o(0, 0, 12, 12, ink);
                c.rotate(a);
                for (let j = 0; j < 7; j++) r(j - 2, -6 + j, 3, 13 - 2 * j, sun);
              });
            }
          }
        }
      },
    );
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function minimap(canvas, bg, q, objs) {
    const c = canvas.getContext('2d'),
      k = Math.min(748 / bg.width, 340 / bg.height),
      w = bg.width * k,
      h = bg.height * k;
    c.translate((764 - w) / 2, (350 - h) / 2);
    c.drawImage(bg, 0, 0, w, h);
    c.fillStyle = '#15172f48';
    c.fillRect(0, 0, w, h);
    for (let n of [...objs, { ...q, kind: 'self' }]) {
      if (!n.main && !['exit', 'door', 'noren', 'self', 'robot', 'stairs', 'chest'].includes(n.kind)) continue;
      let x = n.x * k,
        y = n.y * k;
      c.save();
      c.translate(x, y);
      if (n.kind === 'noren' || (q.map === 'town' && ['office', 'bath'].includes(n.id))) {
        const title = n.kind === 'noren' ? n.label.slice(0, 2) : n.id === 'office' ? '管理室' : 'ひなた湯';
        c.fillStyle = '#17152fee';
        c.fillRect(-44, -47, 88, 28);
        c.fillStyle = '#fff5cc';
        c.textAlign = 'center';
        c.font = 'bold 18px Dot, sans-serif';
        c.fillText(title, 0, -26);
      }
      c.beginPath();
      if (n.kind === 'self' || n.kind === 'chest') c.arc(0, 0, 7, 0, 7);
      else if (n.kind === 'robot') {
        c.moveTo(0, -8);
        c.lineTo(-8, 8);
        c.lineTo(8, 8);
        c.closePath();
      } else {
        if (n.main) c.rotate(Math.PI / 4);
        c.rect(-7, -7, 14, 14);
      }
      c.fillStyle =
        n.kind === 'self'
          ? '#6efffd'
          : n.main
            ? '#ffe160'
            : n.kind === 'robot'
              ? '#fd5851'
              : n.kind === 'chest'
                ? '#ffae4a'
                : 'white';
      c.fill();
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }
  }
  return { build, draw, minimap, braced };
})();

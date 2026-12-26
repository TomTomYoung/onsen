'use strict';
const RpgPaint = (() => {
  const ink = '#201c30',
    sun = '#ffda70';
  function build(q, [w, h], paths, seats) {
    if (q.map === 'office') return Office.build();
    if (['bandai', 'bath', 'women', 'hut'].includes(q.map)) return Bathhouse.build(q.map);
    const img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const ctx = img.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.scale(2, 2);
    MioArt.paint(ctx, ({ rect: r, oval: o, text, local, bush, rock, random, person, line }) => {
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
        Yumichi.drawTrail(ctx,q,{rect:r,oval:o,line,text,random,rock,bush,local},{shape,steps,lantern,bridge});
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
      if (['pool', 'lure', 'rush', 'dry'].includes(q.step)) {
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
          if (wet || s === 'rush' || s === 'dry') disk(527, 198);
          else disk(598, 96);
          if (['cover', 'second', 'pickup'].includes(s)) {
            const k = s==='cover' && now.startsWith('円盤が外れ') ? Math.max(0, 1-age/900) : 0;
            giant(354+k*102,315-k*55,.25+k*1.07,'broken',t);
          }
          if (['cover','second'].includes(s)) {
            const hit=q.after==='saveLife', caught=q.after==='pickup';
            const reach = !hit && !caught ? 0 : Math.min(1,age/160);
            const scale = caught && q.talk.length<3 ? .26 : .9;
            const x=452+(q.x/2-452+6)*reach, y=309+(q.y/2-309-12)*reach;
            if (!caught || q.talk.length===3) {
              line(528,224,x,y,21,ink);
              line(528,224,x,y,17,'#ce4254');
              line(526,221,x,y-2,6,'#ff855d');
            }
            fist(x+bob,y,scale);
            if(hit && q.talk.length<=6) {
              const n=q.talk.length;
              const k=n===6?Math.min(1,age/520):1;
              if(n>4)person('dad',473,358-72*k,2,1.56,Math.floor(t/110)%4);
              else {
                const z=n===1?Math.min(1,age/820):0;
                o(473,262,19,31,'#a7fff662');
                silver(473+(q.x/2-473)*z,286+(q.y/2-296)*z,1.24-z,t);
                if(n===4 && age<330)o(473,261,25,35,'#ecffffbd');
              }
            }
          }
          if (s === 'second' && now.startsWith('……どくん')) {
            o(q.x / 2, q.y / 2 - 22, 14, 10, '#b2fff881');
            silver(q.x / 2, q.y / 2 - 17, 0.61);
          }
        }
        if (q.map==='hut' && s==='give') {
          const n=q.talk.length, shown=q.basin || (q.after==='basin' && n<=6);
          const mending=q.after==='join' && n<=7, healed=mending && n<=6;
          const x=424,y=160;
          if(!shown){
            shade(x-17,y-16,33,16,'#fff4ca');
            r(x-15,y-13,30,3,'#e8776a');
          } else {
            o(x,y,35,13,ink);o(x,y,33,11,'#e5ad61');o(x,y-3,32,9,'#6ee4d4');
            giant(x,y-1,.29,healed?'little':'broken',t);
            if(!healed)fist(mending?x-13:x-52,y-4,.34);
            if(mending && n>=6)for(let i=0;i<9;i++)r(x-16+i%4*2,y-10-(i*11+t/58)%12,2,2,'white');
            if(healed && n<=5)o(x-4,y-21+(t/52)%12,1,2,'#d0ffff');
            o(x,y+4,31,6,'#71f1e1a6');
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
            local(456, 63, 0.64, () => disk(0, 0));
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
                x+(n.id==='chain' && q.after==='fight' && q.talk.length===1 ? 46*Math.min(1,age/480):0),
                y-(n.id==='chain' && q.after==='fight' && q.talk.length===1 ? 39*Math.min(1,age/480):0),
                n.id === 'father' ? 3 : n.id === 'double' ? 2 : n.id === 'mio' ? (q.x > n.x ? 1 : 3) : 0,
                n.who === 'girl' ? 1.35 : 1.55,
              );
              if (n.id === 'father') shoe(x, y, 0.54);
              break;
            case 'phone':
              if (s === 'ring' && !q.talk.length && Math.floor(t / 270) % 5 < 3) {
                for (const d of [-1, 1])
                  for (let i = 0; i < 3; i++) {
                    const a = (i - 1) * 8;
                    line(x + d * 26, y - 24 + a, x + d * 33, y - 24 + a * 1.5, 3, ink);
                    line(x + d * 26, y - 24 + a, x + d * 33, y - 24 + a * 1.5, 1, sun);
                  }
              }
              break;
            case 'stairs':
            case 'exit':
              break;
            case 'slime':
              person(0,x+24,y-2,3,1.55);
              if (s!=='rescued') {
                line(x,y-9,x+25,y-6,7,'#58bcd5');
                o(x,y-9,22,12,ink); o(x,y-12,19,12,'#57d7de');
                o(x-4,y-14,2,4,ink); o(x+5,y-14,2,4,ink);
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
                shade(x - 15, y - 28, 30, 17, n.id==='sign'?'#ec4937':'#af7143');
                for (let i of [0, 4, 8]) r(x - 10, y - 25 + i, 17 - i, 1, '#612f36');
              } else {
                shade(x + 1, y - 31, 20, 13, '#b63346');
                r(x + 3, y - 30, 17, 2, '#ffbc6b');
              }
              break;
            case 'robot':
              if (Yumichi.foes[n.id] && n.id !== 'drone') {
                Yumichi.monster({rect:r,oval:o,local,line},n.id,x,y,t,n.id==='large'?1.45:.94);
                break;
              }
              o(x, y, 20, 4, '#24172d70');
              local(x, y - 23 + bob, 0.54, () => disk(0, 0));
              o(x, y - 26 + bob, 6, 6, ink);
              o(x, y - 26 + bob, 4, 4, '#fe5445');
              r(x - 2, y - 28 + bob, 4, 2, 'white');
              break;
            case 'well':
              o(x, y, 19, 11, ink);
              o(x, y, 16, 8, '#34c1be');
              rock(x - 11, y - 6, 0.63);
              break;
            case 'giant':
              {
                const speaking=q.after==='fight', n=q.talk.length;
                const dx=speaking && n<=6 ? -44*(n===6?Math.min(1,age/400):1) : 0;
                giant(x+dx,y,1.32,speaking && n<=2?'lift':'injured',t);
                if(wet){
                  for(let i=0;i<14;i++){
                    const a=(t/940+i*.046)%1;
                    o(x+dx-58+17*a,y-26-44*Math.sin(a*2),2,4,'#a7fffc');
                  }
                }
                if(speaking && n<=2) {
                  for(let i=0;i<11;i++) rock(x+dx+57+i*6,y-4-((i*13)%8),.24);
                }
              }
              if (wet) {
                o(x, y - 4, 58, 6, '#54ceb9a9');
                r(x - 44, y - 4, 76, 1, '#befff7');
              }
              break;
            case 'hand':
              fist(x, y - 6, 0.56);
              break;
            case 'alien':
              silver(x, y - 3 + bob, 2.8);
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
        if (q.kind === 'main' && S.mio.joined && q.after!=='plaza') giant(q.x / 2 - 11, q.y / 2 - 25, 0.21, 'pal', t);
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
              n.kind === 'spout' ? 37 : n.kind === 'slime' ? 51 : n.kind === 'phone' ? 44 : n.kind === 'giant'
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
              plaque(x + 84, y - 12, '出口', sun);
              marker(x + 43, y - 19, t);
              continue;
            }
            marker(x, y - high, t);
            if (label && y - high - cy / 2 > 49) plaque(x, y - high - 10, label, sun);
          }
          if (n.kind === 'robot' && !q.talk.length)
            plaque(x,y-52, Yumichi.foes[n.id]?.[0] || '警備機','#ffba9c');
        }
        c.setTransform(2, 0, 0, 2, 0, 0);
        if(q.map==='town' && q.after==='plaza') {
          // Keep the lintel, falling sign and both people inside the dialogue-safe area.
          const n=q.talk.length, k=Math.min(1,age/410);
          const close=n===8?0:n===7?k:n>=5?1:.86;
          const leap=n>=8?0:n===7?k:n>=5?1:0;
          const drop=n===8?0:n===7?k:1;
          r(0,0,480,268,'#17192c');
          for(let i=0;i<10;i++){
            const col=i%2?'#2a2741':'#22243d';
            r(60-i*3,24+i*18,360+i*6,18,col);
          }
          shade(75,22,330,155,'#754638');
          shade(80,26,320,146,'#e1b276');
          for(let i=0;i<16;i++)r(82+i*20,26,2,137,'#ae714c');
          shade(80,127,320,45,'#a09589');
          for(let j=0;j<3;j++)for(let i=0;i<9;i++)r(81+i*35,129+j*14,34,12,'#d5b99a');
          shade(152,34,176,98,'#213652');
          o(240,111,84,16,'#27b8b4');
          for(let i=0;i<8;i++){
            const d=i<4?-1:1;
            let x=240+d*(4+8*(i%4)),y=116;
            for(let j=1;j<=14;j++){
              const u=240+d*(8+18*(i%4)+5*Math.sin(j/3+i*2+t/235)),v=116-j*(3+i%3);
              line(x,y,u,v,10,ink);line(x,y,u,v,7,'#eb735f');
              if(j%3===0)o(u,v,2,2,'#ffd0ab');
              x=u;y=v;
            }
          }
          for(const d of [-1,1]){
            const x=240+d*(122-78*close)-44;
            shade(x,42,88,90,'#8c4b34');
            for(let j=0;j<6;j++)r(x+4+j*14,47,11,77,'#d99659');
            for(const h of [48,116])r(x+2,h,84,5,'#643134');
          }
          shade(83,25,314,13,'#5c3432');
          for(let i=0;i<6;i++) {
            const x=151+i*30;
            shade(x,33,28,24,'#b42b40');
            r(x+1,34,25,2,'#f1735b');
          }
          text('ひ な た 湯',240,50,12,'#fff8da');
          person(-1,194,154,1,1.67);
          person(0,278,154,n>=5?2:3,1.67);
          if(n>=5){
            const y=59+16*drop;
            if(!drop) for(const dx of [-20,20])line(278+dx,30,278+dx,y,2,ink);
            else line(258,30,254,41,2,ink);
            local(278,y,1,()=>{
              c.rotate((1-drop)*.06+Math.sin(drop*Math.PI)*.2);
              shade(-28,-9,56,17,'#ffd383');text('営業中',0,4,11,ink);
            });
          }
          const gx=185+93*leap,gy=126-23*leap-Math.sin(leap*Math.PI)*25;
          giant(gx,gy,.19,leap===1?'lift':'pal',t);
          if(leap===1){
            line(270,94,267,86,4,'#ed4e41');
            fist(267,87,.29);
          }
        }
        if (now.startsWith('小指') || now.startsWith('……親指'))
          handDetail(age, q.map === 'spring' ? 'fingers' : now.startsWith('小指') ? 'hold' : 'grip');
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
    if(q.map==='trail') Yumichi.mapLabels(c,k,w,q);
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
  return { build, draw, minimap };
})();

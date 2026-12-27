'use strict';
const RpgPaint = (() => {
  const ink = '#201c30',
    sun = '#ffda70';
  // This scene can resume on any line. Keep the cut and the canal in sync.
  const braced = q => q.step === 'cover' && !q.after && q.hp > 0 && q.talk.length > 3;
  function build(q, [w, h], seats) {
    if (Mountain.has(q.map)) return MountainArt.build(q);
    if (q.map === 'office') return Office.build();
    if (q.map === 'town') return FieldArt.town(true);
    if (['bandai', 'bath', 'women', 'hut'].includes(q.map)) return Bathhouse.build(q.map);
    const img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const c = img.getContext('2d');
    c.drawImage(art[q.map + 'Map'], 0, 0, w, h);
    if (q.map === 'stage') {
      FieldArt.plate(c, 624, 87, 'ひなた団地　手話劇 発表会', '#772939', 25, 434);
      FieldArt.plate(c, 1155, 471, '廊下', '#392842', 18, 76);
      MioArt.paint(c, ({person}) => {
        const audience = [[0,2,'parent'],[1,2,'boy'],[2,1,13],[2,2,7],[3,1,6],
          [4,0,8],[4,3,'parent'],[5,2,9],[5,3,2]];
        for (const [bank,index,id] of audience) seated(c,person,id,seats[bank],index);
      });
    } else if (q.map === 'hall') {
      FieldArt.plate(c, 100, 412, '客席', '#452433', 19, 78);
    } else if (q.map === 'spring') {
      // The dry image is registered to the rock rim. Only the basin changes.
      if (q.dry || q.step === 'dry') c.drawImage(art.dryPool, 230, 219);
      FieldArt.plate(c,222,111,'源泉小屋','#743c24',16,96);
      if (['pool','lure','rush','dry'].includes(q.step) || braced(q)) {
        // The dry bed starts directly under the wedged saucer.
        c.drawImage(art.springMap,1001,490,106,76,1001,402,106,76);
      } else {
        // The sluice opens only after the saucer has fallen. Preserve the footbridge.
        for (const [top,height] of [[476,101],[729,215]]) {
          c.drawImage(art.springMap,1001,209,106,height,1001,top,106,height);
        }
      }
      if (['pool','lure','rush'].includes(q.step)) {
        c.save();
        c.translate(557,464);
        c.rotate(.63);
        for (let i=0; i<27; i++) {
          c.beginPath();
          c.ellipse(i*11, 0, 7, i%2 ? 2 : 4, 0, 0, Math.PI*2);
          c.strokeStyle='#251929'; c.lineWidth=5; c.stroke();
          c.strokeStyle=i%2 ? '#a67240' : '#f4d392'; c.lineWidth=2; c.stroke();
        }
        c.restore();
      }
    }
    return img;
  }
  // A seated character's torso is behind the backrest, never on top of a chair.
  function seated(c,person,id,[x,y],index) {
    const xx = x + index*79 + 39;
    person(id,xx,y+44,2,id === 'boy' ? 2.35 : 2.85);
    c.drawImage(art.stageMap,xx-35,y+5,70,47,xx-35,y+5,70,47);
  }
  function ripples(c,x,y,t) {
    c.save();
    for (let i=0;i<3;i++) {
      const a = (t/1720+i/3)%1;
      c.beginPath();
      c.ellipse(x,y-5,41+26*a,4+8*a,0,.08,Math.PI-.08);
      c.strokeStyle='rgba(180,255,244,'+(1-a)+')';
      c.lineWidth=1.5; c.stroke();
    }
    for (let i=0;i<23;i++) {
      c.fillStyle = i%2 ? '#d7fbf0' : '#65d9cf';
      c.fillRect(x-49+i*4.3,y-5+Math.sin(t/265+i*7)*2,2+i%4,1);
    }
    c.restore();
  }

  function draw(c, bg, q, cam, t, frame, objs, follow, end, age, joined = S.mio.joined) {
    const { x: cx, y: cy, zoom = 1 } = cam;
    c.setTransform(zoom, 0, 0, zoom, -cx * zoom, -cy * zoom);
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, cx, cy, 960/zoom, 536/zoom, cx, cy, 960/zoom, 536/zoom);
    c.scale(2, 2);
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
        person,
        silver,
        fist,
        giant,
        disk,
        marker,
        handDetail,
      }) => {
        function shade(x, y, w, h, col) {
          r(x - 1, y - 1, w + 2, h + 2, ink);
          r(x, y, w, h, col);
        }
        function plaque(x, y, label, col = '#fffadc') {
          const w = label.length * 9 + 14;
          if(Mountain.has(q.map)){
            if(x<cx/2 || x>(cx+960)/2 || y<cy/2 || y>(cy+536)/2)return;
            x=clamp(x,cx/2+w/2+3,(cx+960)/2-w/2-3);
            y=clamp(y,cy/2+43,(cy+536)/2-9);
            // The action bar also names the nearby target. Keep faces clear.
            const covers=p=>Math.abs(x-p.x/2)<w/2+12 && y>p.y/2-48 && y<p.y/2+8;
            if(covers(q)||follow.some(covers))return;
          }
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
          person('girl', 308, 116, 0, 1.22);
          if (s === 'foyer') {
            const x = q.found === 'wing' ? 515 : 264;
            person(0, x - 29, 160, 1, 1.55);
            if (q.talk.length >= 5) person('dad', x + 18, 161, 3, 1.55);
            else silver(x, 147, 0.95);
          }
          if (s === 'seat') {
            c.save();
            c.scale(.5,.5);
            seated(c,person,0,[225,375],3);
            seated(c,person,'dad',[643,375],0);
            c.restore();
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
          if(Mountain.has(q.map)){
            MountainArt.object(c,q,n,t,person);
            continue;
          }
          switch (n.kind) {
            case 'npc':
              person(
                n.who,
                x,
                y,
                n.id === 'chain' && q.sawSpring ? 2 :
                n.id === 'father' ? 3 : n.id === 'double' ? 2 : n.id === 'mio' ? (q.x > n.x ? 1 : 3) : 0,
                n.who === 'girl' ? 1.35 : 1.55,
              );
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
              FieldArt.prop(c,7,x,y,25,21);
              break;
            case 'chest':
              if (n.id === 'kit') FieldArt.prop(c,8,x,y,32,26);
              else FieldArt.prop(c,1,x,y,37,31);
              break;
            case 'sign':
              if (n.id === 'pipe') FieldArt.prop(c,9,x+17,y,40,47);
              else if (n.id !== 'vend') FieldArt.prop(c,3,x,y,39,42);
              else {
                // A lit button and milk label on the machine, clear of the delivery slot.
                r(x+1,y-33,11,3,'#fafeef');
                r(x+2,y-32,9,1,'#6fd9ef');
                text('牛乳',x+6,y-21,7,'#fffef5');
              }
              break;
            case 'flag':
              shade(x-1,y-34,2,34,'#89502f');
              for (let j=0;j<21;j++) {
                const dy = Math.sin(j*.35+t/240)*1.3;
                r(x+j,y-33+dy,1,12,'#a22039');
                r(x+j,y-32+dy,1,8,'#e54940');
                r(x+j,y-32+dy,1,1,sun);
              }
              break;
            case 'robot':
              o(x, y, 20, 4, '#24172d70');
              BattleArt.draw(c,'drone',x,y-6+bob,54);
              break;
            case 'well':
              FieldArt.prop(c,0,x,y+6,55,49);
              c.save(); c.translate(x,y-5); c.scale(.21,.22); ripples(c,0,0,t); c.restore();
              break;
            case 'giant':
              {
                const west = s === 'rush' && q.route === 'call';
                const calm = s === 'pool' || q.after === 'fight';
                if (wet) {
                  // Sink the legs under the surface while keeping the bracelet in view.
                  c.save();
                  c.beginPath();
                  c.rect(x-72, y-142, 144, 133);
                  c.ellipse(x, y-10, 66, 9, 0, 0, Math.PI*2);
                  c.clip();
                  giant(x, y+22, 1.32, calm ? 'normal' : 'control', t);
                  c.restore();
                } else giant(west ? 165 : x, y, 1.32, calm ? 'normal' : 'control', t);
                if (q.after === 'fight' && q.talk.length === 1) {
                  const pulse = 5 + Math.round(2*Math.sin(t/70));
                  o(x-46,y-25,pulse,pulse,'#ff224ba6');
                  o(x-46,y-25,3,3,'#ffeaaa');
                }
              }
              if (wet) {
                o(x,y-6,51,7,'#249e9eb0');
                ripples(c,x,y-2,t);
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
          for (const p of follow) {
            if(p.id===-2)giant(p.x/2,p.y/2,.75,'pal',t);
            else person(p.id,p.x/2,p.y/2,p.dir,1.5,frame);
          }
        }
        if (!q.hp && q.after === 'saveLife')
          local(q.x / 2, q.y / 2 - 12, 1, () => {
            c.rotate(-Math.PI / 2);
            person(-1, 0, 18, 0, 1.52);
          });
        else person(-1, q.x / 2, q.y / 2, q.dir, q.map === 'bath' ? 1.5 : 1.56, frame);
        if(q.kind==='hike' && !Mio.fullSize())giant(q.x/2-11,q.y/2-25,.21,'little',t);
        if (q.kind === 'main' && joined) {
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
          if(Mountain.has(q.map)){
            MountainArt.label(q,n,t,plaque,marker);
            continue;
          }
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
              tap: q.map === 'hut' ? '源泉' : '湯口', slime:'澪',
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
            // Keep Suzu and the centre of the stage clear during the chase.
            if (n.id === 'double') {
              plaque(x-62,y-44,label,sun);
              marker(x-21,y-45,t);
              continue;
            }
            if (!onStairs(q, n)) marker(x, y - high, t);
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
  return { build, draw, minimap, braced, ripples };
})();

'use strict';
const RpgPaint = (() => {
  const ink = '#201c30',
    sun = '#ffda70';
  // World coordinates. The map and both battle views use the same post and outlet.
  function springDrain(c,open) {
    const ring=(x,y,w,h,fill,stroke,width=1,angle=0)=>{
      c.beginPath(); c.ellipse(x,y,w,h,angle,0,Math.PI*2);
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    };
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    c.save();
    // The painted grate in the dry floor is replaced with matching paving.
    if(open) {
      c.save();
      c.beginPath(); c.ellipse(556,465,40,26,0,0,Math.PI*2);c.clip();
      c.drawImage(art.dryPool,190,211,90,64,511,433,90,64);c.restore();
    }
    const cx=722,cy=370;
    ring(cx,cy+6,32,21,'#05222bc0');
    ring(cx,cy,31,21,'#87512a',ink,3);
    ring(cx,cy-3,29,18,'#bb8134','#ffdc86',2);
    ring(cx,cy-3,23,14,'#0d151c','#643416',2);
    for(let i=0;i<8;i++){
      let a=i*Math.PI/4;
      ring(cx+26*Math.cos(a),cy-3+16*Math.sin(a),1.9,1.6,'#fff6ca','#523115',1);
    }
    if(open)for(let j=-2;j<=2;j++){
      const h=13-Math.abs(j)*1.8;
      box(cx+8*j-2,cy-3-h,4,2*h,'#ac7739');
      box(cx+8*j-2,cy-3-h,1,2*h,'#f6c877');
    }
    // Bronze-bound wooden stake on the flagstones above the rock rim.
    ring(829,263,24,8,'#15102699');
    box(805,249,38,15,ink);box(808,250,32,11,'#7e6a54');
    box(810,251,28,4,'#d6b274');
    box(810,200,27,57,ink);box(813,201,21,53,'#7b4326');
    box(815,202,6,52,'#cb8240');box(828,204,4,48,'#4d2820');
    for(let y of [205,239]){
      box(807,y,33,12,ink);box(809,y+2,29,7,'#996427');
      box(810,y+2,26,2,'#ffe8a2');box(815,y+3,5,5,'#fff6b8');
    }
    ring(823,200,14,6,'#c98c50',ink,3);ring(823,200,9,3,null,'#fdd892',1.5);
    ring(816,224,8,9,'#493027',ink,5);ring(816,224,8,9,null,'#f5ca6c',3);
    // The cap stays attached to the chain when lifted clear of the opening.
    const x=open?771:cx,y=open?289:cy-5;
    ring(x,y-4,24,15,'#18212a',ink,3);
    ring(x,y-10,23,14,'#784426','#ffe19a',3);
    ring(x,y-11,17,10,'#432924','#c68b47',2);
    ring(x,y-20,7,10,null,ink,7);ring(x,y-20,7,10,null,'#ffd17a',3.5);
    // First hang between the stake and the lip, then drape down into the water.
    const arc=(x0,y0,x1,y1,x2,y2,n)=>{
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,u=1-t;
        const px=u*u*x0+2*u*t*x1+t*t*x2, py=u*u*y0+2*u*t*y1+t*t*y2;
        const angle=Math.atan2(u*(y1-y0)+t*(y2-y1),u*(x1-x0)+t*(x2-x1));
        const h=i%2?2.2:4.9;
        ring(px,py+4,8,h,null,'#12202775',5,angle);
        ring(px,py,8,h,null,'#261a21',6,angle);
        ring(px,py,8,h,null,i%2?'#cc873e':'#edbd6b',3,angle);
        ring(px-1,py-1,7.5,h,null,i%2?'#e7ba6c':'#fff2bc',1.4,angle);
      }
    };
    arc(816,224,828,293,752,279,11);
    if(open)arc(752,279,729,312,771,265,7);
    else {
      arc(752,279,719,292,x,y-28,7);
      ring(cx-1,cy-6,37,21,'#0cb9ae30');
      box(cx-38,cy-14,12,2,'#befff2');box(cx+26,cy-9,15,2,'#abfff3');
      box(cx-12,cy+21,27,2,'#b6fce4');box(cx-7,cy+24,11,1,'white');
    }
    c.restore();
  }

  const cue=q=>q.talk[0]?.[2];
  const braced=q=>q.step==='cover' && ['regroup','recover','lift'].includes(cue(q));
  const seats = [];
  for (let y = 375; y <= 645; y += 126) for (let x of [225, 643]) seats.push([x, y, 316, 67]);
  function build(q, [w, h]) {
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
    } else if (q.map === 'hall') {
      FieldArt.plate(c, 100, 412, '客席', '#452433', 19, 78);
    } else if (q.map === 'spring') {
      // The dry image is registered to the rock rim. Only the basin changes.
      if (q.dry || q.step === 'dry' || q.step === 'rush') c.drawImage(art.dryPool, 230, 219);
      FieldArt.plate(c,222,111,'源泉小屋','#743c24',16,96);
      if (['pool','lure','rush','dry'].includes(q.step) || braced(q)) {
        // Extend the wet channel to the hull just upstream of the bridge.
        const h=2*SpringStage.wreck.y-476;
        c.drawImage(art.springMap,1001,209,106,h,1001,476,106,h);
      } else {
        // The sluice opens only after the giant has carried away the saucer. Preserve the footbridge.
        for (const [top,height] of [[476,101],[729,215]]) {
          c.drawImage(art.springMap,1001,209,106,height,1001,top,106,height);
        }
      }
      springDrain(c,!!q.dry || q.step==='dry' || q.step==='rush');
    }
    return img;
  }
  // A seated character's torso is behind the backrest, never on top of a chair.
  function seated(c,person,id,[x,y],index) {
    const xx = x + index*79 + 39;
    person(id,xx,y+44,2,id === 'boy' ? 2.35 : 2.85,0,'seat'+xx+'_'+y);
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

  const {arrivalMs,patrolPose}=SpringStage;
  function draw(c, bg, q, cam, t, frame, objs, follow, end, age, joined = S.mio.joined, flightAge = age) {
    const { x: cx, y: cy, zoom = 1 } = cam;
    c.setTransform(zoom, 0, 0, zoom, -cx * zoom, -cy * zoom);
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, cx, cy, 960/zoom, 536/zoom, cx, cy, 960/zoom, 536/zoom);
    // The audience moves independently behind the static chair backs.
    if(q.map==='stage'){
      MioArt.paint(c, ({person}) => {
        const audience = [[0,2,'parent'],[1,2,'boy'],[2,1,13],[2,2,7],[3,1,6],
          [4,0,8],[4,3,'parent'],[5,2,9],[5,3,2]];
        for (const [bank,index,id] of audience) seated(c,person,id,seats[bank],index);
        if(q.step==='find' && !q.found)seated(c,person,0,seats[0],3);
      });
    }
    c.scale(2, 2);
    if(MioScenes.scene(q)){
      MioArt.paint(c,paint=>MioScenes.draw(c,q,age,paint));
      c.resetTransform();
      return;
    }
    if(SpringStage.active(q)){
      MioArt.paint(c,paint=>SpringStage.draw(c,q,t,age,paint,ripples,flightAge));
      c.resetTransform();
      return;
    }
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
        patrol,
        disk,
        marker,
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
          const wreck=SpringStage.wreck;
          if(wet||s==='rush'||s==='dry')disk(wreck.x,wreck.y);
          else {
            disk(SpringStage.parked.x,SpringStage.parked.y);
            if(s==='cover'||s==='cabin'){
              local(456,254,1,()=>{c.scale(-1,1);giant(0,0,1.32,'pal',t);});
            }
          }
          const pose=patrolPose(q,age);
          if(pose){
            const dx=pose.x,dy=pose.y+bob*.5;
            if(s==='cover'){
              const stop=SpringStage.beamStop({x:q.x/2,y:q.y/2});
              for(let i=1;i<=18;i++){
                const x=dx+(384-dx)*i/18;
                r(x,dy-11+(317-dy)*i/18,4,2,stop&&x<=stop.x?'#79fff1':'#ff5361');
              }
              c.save();c.strokeStyle=stop?'#79fff1':'#ff5361';c.lineWidth=1.4;
              c.beginPath();c.arc(384,306,18,0,Math.PI*2);c.stroke();c.restore();
            }
            patrol(dx,dy,t,pose);
          }
        }
        if (q.map==='hut' && s==='give') {
          // He is still outside. The sash hides his body below the window.
          c.save();
          c.beginPath();c.rect(281,0,98,85);c.clip();
          giant(328,156,1.16,'pal',t);
          c.restore();
          r(280,83,100,4,ink);r(281,84,98,2,'#b48548');
        }
        if (q.map === 'stage') {
          person('girl', 308, 116, 0, 1.22);
          if (s === 'foyer') {
            const x=q.found==='wing'?444:278;
            person(0,x,170,1,1.55);
            silver(x+19,152,.85);
          }
          if (s === 'seat') {
            c.save();
            c.scale(.5,.5);
            seated(c,person,0,[225,375],3);
            silver(341,383,1.45);
            c.restore();
          }
        }
        if (q.map === 'hall') {
          if (s === 'kid' || s === 'shoes') {
            silver(s==='kid'?235:358,s==='kid'?123:136,.79);
            if(s==='shoes')BattleArt.draw(c,'drone',457,71,42);
          }
          if (s === 'split') line(464, 219, 514, 222, 2, sun);
          if (s === 'duel' || s === 'seat') {
            if(s==='seat'){
              person('parent',133,251,1,1.64);
              person('boy',146,254,3,1.26);
              person(0,243,183,3,1.55);
              person('girl',73,226,3,1.26);
            }else person('boy',201,248,3,1.22);
          }
        }
        for (const n of objs) {
          const x = n.x / 2,
            y = n.y / 2;
          if(n.id==='double')continue;
          const hover=()=>2*Math.sin(ScenarioMotion.costumeTime(n.id,t)/235);
          if(Mountain.has(q.map)){
            MountainArt.object(c,q,n,t,person);
            continue;
          }
          const rear=q.y-n.y < -Math.abs(q.x-n.x);
          switch (n.kind) {
            case 'npc':
              if(n.id==='chain' && s==='lure' && q.talk.length){
                const p=SpringStage.toStake(age);
                person(0,p.x,p.y,p.dir,1.6,p.frame);
                break;
              }
              person(
                n.who,
                x,
                y,
                n.id === 'chain' && q.sawSpring ? 2 :
                n.id === 'mio2' && s==='cover' ? 1 : n.id === 'father' ? 3 : n.id === 'double' ? 2 : rear ? 2 : n.id === 'mio' ? (q.x > n.x ? 1 : 3) : 0,
                n.who === 'girl' ? 1.35 : 1.55,0,n.who===0?0:n.id,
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
                if(!IdleSprites.draw(c,art,140,ScenarioMotion.idleAt(n.id,t),x,y,52,true))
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
              if(!IdleSprites.draw(c,art,136,ScenarioMotion.idleAt(n.id,t),x,y-6+hover(),54,n.x>q.x,false,rear,false))
                BattleArt.draw(c,'drone',x,y-6+hover(),54);
              break;
            case 'well':
              FieldArt.prop(c,0,x,y+6,55,49);
              c.save(); c.translate(x,y-5); c.scale(.21,.22); ripples(c,0,0,t); c.restore();
              break;
            case 'giant':
              {
                const west = s === 'rush' && q.route === 'call';
                const heading=rear?2:3;
                const calm = s === 'pool' || (q.after === 'fight' && cue(q)!=='control');
                if (wet) {
                  // Sink the legs under the surface below the surface ripples.
                  c.save();
                  c.beginPath();
                  c.rect(x-72, y-142, 144, 133);
                  c.ellipse(x, y-10, 66, 9, 0, 0, Math.PI*2);
                  c.clip();
                  giant(x, y+22, 1.32, calm ? 'normal' : 'control', t,false,0,heading);
                  c.restore();
                } else giant(west ? 201 : x, y, 1.32, calm ? 'normal' : 'control', t,false,0,heading);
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
              if(!IdleSprites.draw(c,art,132,ScenarioMotion.idleAt(n.id,t),x,y-3+hover(),74,n.x>q.x,false,rear,false))
                BattleArt.draw(c,'invader',x,y-3+hover(),74);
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
          person(0, x, y, dt < 510 ? 3 : 2, 1.55, 1+GaitSprites.tick(dt));
          c.restore();
        }
        if (!q.duel) {
          for (const p of follow) {
            if(p.id===-2)giant(p.x/2,p.y/2,.75,'pal',t,false,frame,p.dir);
            else person(p.id,p.x/2,p.y/2,p.dir,1.5,frame);
          }
        }
        person(-1, q.x / 2, q.y / 2, q.dir, q.map === 'bath' ? 1.5 : 1.56, frame);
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
              disk: '輸送船',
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
              plaque(203,167,label,sun);
              marker(251,162,t);
              continue;
            }
            if (!onStairs(q, n)) marker(x, y - high, t);
            if (label && y - high - cy / 2 > 49) plaque(x, y - high - 10, label, sun);
          }
          if (n.kind === 'robot') plaque(x, y - 51, '警備機', '#ff9274');
        }
        c.setTransform(2, 0, 0, 2, 0, 0);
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
  return { build, seats, draw, minimap, braced, ripples, patrolPose, arrivalMs };
})();

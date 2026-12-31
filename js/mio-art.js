'use strict';
// Same 960px stage as the field. Everything new here is rasterized locally on a 2px grid.
const MioArt = (() => {
  // The proof viewer samples the actual transforms on a detached canvas.
  let sample,idleMs,hidden;
  function without(ids,render){
    const prior=hidden;hidden=ids;
    try{return render()}finally{hidden=prior}
  }
  // Keep reusable character chips neutral. Only the final stage draw
  // receives the playthrough clock, including nested map and scene views.
  function withIdle(ms,draw){
    const previous=idleMs;
    idleMs=ms;
    try{return draw()}finally{idleMs=previous}
  }
  function observe(render, record) {
    const old = sample, context = c, state = seed;
    sample = (id,x,y,z,dir) => {
      const matrix=c.getTransform(),pt=matrix.transformPoint({x,y});
      const height=z&&Math.round(26*z*Math.hypot(matrix.a,matrix.b));
      record(String(id),Math.round(pt.x),Math.round(pt.y),height,dir);
    };
    try { render(); } finally { sample=old; c=context; seed=state; }
  }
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
  function person(n, x, y, d = 0, z = 2, frame = 0, actor = n) {
    if(hidden?.has(n))return;
    sample?.(n,x,y,z,d);
    const row=typeof n==='number'?n+1:{girl:86,boy:85,dad:84,parent:83}[n];
    if(!frame&&Number.isFinite(idleMs)&&IdleSprites.draw(c,art,row,ScenarioMotion.idleAt(actor,idleMs),
        x,y,26*z,d===3,false,d===2))return;
    // 0 rests, walk phase starts at 1, run phase at 9. All three states share a costume.
    if(frame&&GaitSprites.draw(c,art,row,frame-1,x,y,26*z,d===3,frame>8,d===2))return;
    frame=Math.floor(frame)%4;
    let id = typeof n === 'number' ? n : { dad: 2, girl: 0, boy: -1, parent: 5 }[n];
    const k = actorDensity();
    const chip = cache('p' + n + d + frame, 22*k, 28*k, () => {
      c.save();
      c.scale(k,k);
      if (typeof n === 'string' && art.walkCast) {
        const row = {girl: 0, boy: 1, dad: 2, parent: 3}[n];
        if (d === 3) { c.translate(22, 0); c.scale(-1, 1); }
        c.drawImage(art.castExtras, (d === 3 ? 1 : d) * 66, row * 84, 66, 84, 0, 0, 22, 28);
        c.restore();
        return;
      }
      // Keep the original supporting actors in the two low-resolution modes.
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
  function core(x,y,strength){
    if(strength<=0)return;
    c.save();
    c.globalAlpha*=strength;
    const w=2+strength*3;
    oval(x,y,2.5*w,2*w,'#56fbffaa');
    line(x-w*1.8,y,x+w*1.8,y,1.5,'#b6fffc');
    line(x,y-w*1.6,x,y+w*1.6,1.5,'#b6fffc');
    oval(x,y,w,w,'#fffecd');
    rect(x-1,y-1,2,2,'white');
    c.restore();
  }
  function silver(x, y, z = 1) {
    sample?.('史郎',x,y);
    if(Number.isFinite(idleMs)&&IdleSprites.draw(c,art,131,ScenarioMotion.idleAt('shiro',idleMs),x,y,34*z,true))return;
    BattleArt.shadow(c, x, y-1, z*10);
    BattleArt.draw(c, 'shiro', x, y, 24*z);
  }
  function fist(x, y, scale = 1, mode = 'fist') {
    const width = {fist:29,reach:52,savedHand:36}[mode] * scale;
    BattleArt.draw(c, mode, x, y + Math.round(scale * (mode === 'savedHand' ? 15 : 25)), width);
  }
  function giant(x, y, z = 1, mode = 'normal', t = 0, acting = false, frame=0, dir=3) {
    sample?.('巨人',x,y);
    if(frame&&GaitSprites.draw(c,art,IdleSprites.enemyRows[mode],frame-1,x,y,96*z,dir===3,frame>8,dir===2))return;
    if(!acting&&Number.isFinite(idleMs)&&IdleSprites.draw(c,art,IdleSprites.enemyRows[mode],
      ScenarioMotion.idleAt('giant',idleMs),x,y,96*z,dir===3,mode==='control',dir===2))return;
    const bob = Math.round(Math.sin(t/320)*1.3*z);
    if (z > .3) BattleArt.shadow(c,x,y-2,39*z);
    BattleArt.draw(c,mode,x,y+bob,98*z);
    // Both battle poses use the same bare forearm now that control comes from above.
    if (mode==='control'||mode==='normal') local(x,y+bob,z,()=>{
      const red=mode==='control';
      line(-31,-62,-20,-69,3,'#771934');
      line(-30,-62,-21,-68,1,'#ff6254');
      line(-27,-64,-27,-60,1,'#b52737');
      oval(-34,-36,11,9,red?'#7c192f':'#0b585e');
      oval(-35,-38,9,7,red?'#c32332':'#168c90');
      oval(-38,-39,5,5,red?'#ed2e2c':'#25a9a3');
      line(-42,-31,-28,-35,2,red?'#70142c':'#07505c');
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
  // Only the patrol craft has a red lens and a voice. The wreck is unpowered.
  function patrol(x,y,t,{speaking=false,bank=0,scale=1,thrust=0}={}) {
    sample?.('警備機',x,y);
    oval(x,y+19,32*scale,6*scale,'#14152e50');
    local(x,y,scale,()=>{
      c.rotate(bank);
      if (thrust) {
        const tail=(24+4*Math.sin(t/35))*thrust;
        for(const sign of [-1,1]){
          const sx=sign*24;
          line(sx,-9,sx+tail,-9,6,'#ff472f75');
          line(sx,-9,sx+tail*.84,-9,3,'#ffb742');
          line(sx,-9,sx+tail*.45,-9,2,'#fffad3');
        }
      }
      oval(0,-10,43,13,'#121225');oval(0,-13,40,12,'#3b3d52');
      oval(0,-17,35,8,'#171e33');
      BattleArt.draw(c,'drone',0,2,65);
      const pulse=speaking ? .5+.5*Math.cos(t/78) : 0;
      for(let i=-3;i<=3;i++){
        if (Math.abs(i)<2) continue;
        rect(i*11-2,-12,4,2,speaking&&pulse>.44?'#fff7c2':i%2?'#ff394c':'#ffae62');
      }
      if(speaking){
        oval(0,-12,8+6*pulse,7+5*pulse,'#ff113b55');
        oval(0,-12,5+2*pulse,5+2*pulse,'#ff2938');
        oval(0,-12,2+2*pulse,2+2*pulse,'#fff2b6');
      }
    });
  }
  function disk(x,y) {
    sample?.('輸送船',x,y);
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
  function showPhotos(v, id, move) {
    room();
    rect(0, 0, 480, 208, '#181532a1');
    if (v === 'news') {
      rect(108, 29, 264, 157, ink);
      rect(113, 34, 254, 139, '#1c587c');
      rect(113, 34, 254, 22, '#b33249');
      text('市内ニュース　｜　男児が行方不明', 240, 50, 11, 'white');
      const slide=id==='shoes'?move(0,480):0;
      person('boy',240-74*slide,147,0,2.6);
      if(slide===1){
        shoe(286,111,2.8);
        text('青い上履きにサメの絵',288,165,10);
      }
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
        const rise=i&&id==='video'?move(560,470):1;
        person(0,21,37+7*(1-rise),i&&(v==='zip'||id==='video'&&rise>.8)?2:0,2.1);
        if(id==='matchedRace' && !i)for(const x of [-26,21])
          for(const dx of [-5,5])rect(x+dx-2,25,4,3,'#a34928');
        if (v === 'zip' && i) {
          // Freeze on the back of the neck. No arrow over the blackboard.
          rect(19,4,5,9,ink);rect(20,4,3,8,'#dbfaff');rect(19,4,5,3,'white');
        }
        text(i ? '授業参観　午後１時' : '運動会　９時２０分', 0, 64, 11);
        if ((v === 'race' || v === 'school') && !chosen) rect(-93, -68, 188, 142, '#17142869');
      });
    }
  }
  function stage(v, t, move) {
    c.drawImage(art.stageMap, 0, 0, 1248, 541, 0, 0, 480, 208);
    FieldArt.plate(c, 240, 19, 'ひなた団地　手話劇 発表会', '#742731', 11, 192);
    if (['camera', 'album', 'seats'].includes(v)) {
      person('girl', 240, 92, 0, 1.6);
      person(0, 193, 165, 2, 1.9);
      const sit=v==='seats'?0:v==='camera'?move(200,710):1;
      if(sit<.5)silver(287,145,1.2*(1-2*sit));
      if(sit>.5)person('dad',287,165,2,1.9*(2*sit-1));
      c.drawImage(art.stageMap, 443, 380, 360, 70, 170, 146, 139, 27);
      if (v === 'camera'&&sit===1)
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
  function draw(canvas, v, t, id) {
    const move=(a,d)=>MioScenes.beat(t,a,d);
    c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.setTransform(2, 0, 0, 2, 0, canvas.height - 416);
    seed = 91;
    if (['big', 'knock', 'night', 'office', 'earth', 'chalk', 'shift', 'visit', 'tea', 'dawn'].includes(v)) {
      // This scene draws people at scale 2 instead of the field's 1.56.
      // Apply the same camera zoom to the furniture.
      c.drawImage(Office.build(), 106, 118, 748, 324, 0, 0, 480, 208);
      if (['night', 'shift', 'visit', 'tea'].includes(v)) rect(0, 0, 480, 208, '#32326572');
      person(-1, 174, 175, 1);
      if (['big','knock'].includes(v))local(326,177,1,()=>{c.scale(-1,1);giant(0,0,.94,'pal',0)});
      if(v==='knock'||['night','office','earth','chalk'].includes(v)||id==='grown'){
        const out=v==='knock'?move(180,690):1;
        const home=['grown','dust','chalk'].includes(id)?move(40,870):1;
        const away=id==='next'?move(1340,750):0;
        const merge=id==='grown'?move(1140,650):0;
        const f=out-merge;
        const x=174+63*f,y=157-18*(1-f)+102*(1-home+away);
        if(f>0)silver(x,y,1.22*f);
        if(v==='earth'||v==='chalk')for(let j=0;j<12;j++)
          rect(x-6+random()*13,y-38+random()*6,2,2,v==='earth'?'#a34827':'#ffffff');
      }
      if ((v === 'earth' || v === 'chalk') && move(1100,200)===1) {
        rect(32, 44, 123, 51, ink);
        rect(34, 46, 119, 47, '#354668');
        text('史郎の外出メモ', 93, 63, 11, '#ffdf91');
        text(v === 'earth' ? '9:20 − 9:40' : '13:00 − 13:30', 93, 83, 12, 'white');
      }
      const walker=(who,x,y,d,u)=>person(who,x,y,d,2,u>0&&u<1?(1+GaitSprites.tick(t)):0);
      if(v==='shift'){
        const come=id==='shift'?move(0,850):1;
        walker('dad',285,254-79*come,come===1?3:2,come);
      }
      if(['visit','tea','dawn'].includes(v)){
        const exit=id==='visit'?move(0,720):1;
        if(exit<1)walker('dad',285,175+84*exit,0,exit);
        const enter=id==='visit'?move(1030,830):1;
        const near=id==='stay'?move(180,620):v==='dawn'?1:0;
        const tea=v==='tea'?move(350,740):0;
        walker(0,285-56*near+41*tea,255-80*enter-28*tea,tea?1:enter===1?3:2,
          enter<1?enter:tea||near);
      }
    } else if (['news', 'photos', 'school', 'race', 'zip', 'tickets'].includes(v)) withIdle(null,()=>showPhotos(v,id,move));
    else if (['seats', 'camera', 'album'].includes(v)) stage(v,t,move);
    if (v === 'dawn' && t < 750) {
      c.globalAlpha = 1 - Math.max(0, t - 230) / 520;
      rect(0, 0, 480, 208, '#0b0a1c');
      c.globalAlpha = 1;
    }
  }
  function mount(scene, add) {
    if (!S.mio.joined || Party.full()) return null;
    makeTexture(scene, 'giantPal-pal', (ctx) => {
      ctx.imageSmoothingEnabled = false;
      BattleArt.draw(ctx, 'pal', 66, 104, 98);
    }, 132, 108);
    return add(scene.add.image(0, 0, 'giantPal-pal').setOrigin(0.5, 1));
  }
  function follow(sprite, p) {
    if (!sprite) return;
    sprite.setVisible(!Party.full());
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
        idleMs,
        rect,
        oval,
        text,
        local,
        bush,
        rock,
        random,
        person,
        core,
        silver,
        fist,
        giant,
        patrol,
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
  return { draw, mount, follow, paint, observe, withIdle, without };
})();

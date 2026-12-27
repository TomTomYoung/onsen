'use strict';
// Static scenery is painted once at native field resolution. Actor coordinates
// denote the feet, including the foreground layer of a chair or a futon.
const FieldArt = (() => {
  const ink = '#34212b';
  const colors = ['#994054', '#206454', '#38698a', '#865390', '#a75029'];
  function canvas(w, h) {
    const a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    return a;
  }
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function ellipse(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function prop(c, i, x, y, w, h, lift = 0) {
    if (lift >= 0) ellipse(c, x, y - h * .04, w * .46, h * .095, '#25182e59');
    c.drawImage(art.fieldProps, i % 4 * 144, (i >> 2) * 144, 144, 144,
      Math.round(x - w / 2), Math.round(y - h - Math.max(0, lift)), w, h);
  }
  function plate(c, x, y, label, color, size, width) {
    const h = size + 10;
    rect(c, x - width / 2, y, width, h + 2, ink);
    rect(c, x - width / 2 + 2, y + 2, width - 4, h - 3, '#fce09f');
    rect(c, x - width / 2 + 3, y + 3, width - 6, h - 5, color);
    c.textAlign = 'center';
    c.font = 'bold ' + size + 'px Dot, sans-serif';
    c.fillStyle = '#fff6db';
    c.fillText(label, x, y + size + 3, width - 8);
  }
  function mat(c, x, y, w, h, color) {
    rect(c, x, y + 2, w, h, '#3b172c73');
    rect(c, x, y, w, h, ink);
    rect(c, x + 1, y + 1, w - 2, h - 2, '#edc379');
    rect(c, x + 3, y + 3, w - 6, h - 6, color);
    for (let a = 6; a < w - 5; a += 4) {
      for (const j of [5, h - 7]) rect(c, x + a, y + j, 2, 2, '#eccc8a');
    }
    for (let a = 12; a < w - 8; a += 14) {
      const v = y + h / 2;
      for (let j = -4; j <= 4; j++) {
        const r = 4 - Math.abs(j);
        rect(c, x + a - r, v + j, 2 * r + 1, 1, '#efd597');
        if (r > 1) rect(c, x + a - r + 1, v + j, 2 * r - 1, 1, '#702c41');
      }
    }
  }
  function town(hill) {
    const a = canvas(1536, 1024), c = a.getContext('2d');
    c.drawImage(art.town, 0, 0);
    c.drawImage(Office.front(), Office.left, Office.top);
    // Preserve each entrance, stair landing and the walkable street in front.
    doors.slice(0,5).forEach(([x,y], i) => {
      const top = y - 91;
      c.drawImage(art.town, x - 43, y - 80, 86, 99, x - 47, top, 94, 110);
      plate(c, x, top - 5, (i + 1) + '号棟', colors[i], 14, 68);
      for (const dx of [-35, 35]) {
        rect(c, x + dx - 4, top + 28, 8, 15, ink);
        rect(c, x + dx - 3, top + 30, 6, 10, '#ffe499');
        rect(c, x + dx - 1, top + 31, 2, 8, '#fff4b5');
      }
    });
    // Use clean patches of the same sand under the taller playground equipment.
    for (let y = 411; y < 540; y += 35)
      for (let x = 117; x < 423; x += 48)
        c.drawImage(art.town, 486, 338, 48, 35, x, y, 48, Math.min(35, 540-y));
    prop(c, 12, 193, 535, 150, 148);
    prop(c, 13, 350, 513, 161, 135);
    for (const [x, y] of [[655,405],[881,405],[662,569],[874,569]]) prop(c, 5, x, y, 101, 62);
    const brush = {
      fillStyle(col) { c.fillStyle = '#' + col.toString(16).padStart(6, '0'); return this; },
      fillRect: (...args) => c.fillRect(...args),
    };
    for (const x of [493,1046]) steps(brush, x);
    if (hill) {
      prop(c, 10, hillGate.x, hillGate.stairs.bottom, hillGate.stairs.width, hillGate.stairs.height);
      prop(c, 4, hillGate.x - 57, hillGate.y, 32, 61);
      plate(c, hillGate.x, hillGate.y - 92, '裏山', '#32514b', 15, 62);
    }
    return a;
  }
  function common(area) {
    const a = canvas(960,536), c = a.getContext('2d'), color = colors[area - 1];
    c.drawImage(art.rooms, 0, 0, 1247, 630, 0, 50, 960, 486);
    // A pair of sliding doors replaces the notice board at the actual transfer point.
    c.drawImage(art.fieldProps, 432, 288, 144, 144, 417, 70, 126, 148);
    plate(c, 480, 69, area + '号棟', color, 17, 84);
    mat(c, 420, 219, 120, 29, color);
    mat(c, 405, 462, 150, 36, color);
    // A different shared hobby on display at the kitchen end of each hall.
    const item = [0, 12, 15, 18, 26][area - 1];
    rect(c, 91, 121, 80, 4, ink);
    rect(c, 92, 120, 78, 2, '#efbc72');
    c.drawImage(art.homeProps, item % 5 * 72, Math.floor(item / 5) * 60, 72, 60, 104, 78, 54, 45);
    return a;
  }
  function tile(c, t, x, y, w, h, dx, dy, dw, dh) {
    c.drawImage(art[t.atlas], t.index % 3 * 512 + x, Math.floor(t.index / 3) * 512 + y,
      w, h, t.x + dx, t.y + dy, dw, dh);
  }
  function apartment(flat) {
    const a = canvas(960,536), c = a.getContext('2d'), color = colors[flat.id % 5];
    for (const t of flat.parts) {
      // A 5:8 scale on BOTH axes. Crop only surplus floor. Keep the genkan's shoe recess.
      tile(c, t, 0, 0, 512, 345.6, 0, 0, 320, 216);
      if (t.type === 'E') tile(c, t, 0, 448, 512, 64, 0, 176, 320, 40);
      if (t.type === 'D') {
        const {x,y} = flat.spots.desk.prop;
        ellipse(c, x, y + 6, 23, 6, '#2c162e80');
        c.drawImage(art.homeProps, flat.id % 5 * 72, Math.floor(flat.id / 5) * 60,
          72,60,x-25,y-29,50,42);
      }
      if (t.y > 300 && t.type !== 'E') {
        rect(c,t.x,522,320,14,ink);
        rect(c,t.x+3,523,314,6,'#89452e');
        rect(c,t.x+3,523,314,2,'#e49a5b');
      }
    }
    const entry = flat.parts[4];
    const plank = (sx,sy,sw,sh,x,y,w,h) => tile(c,entry,sx,sy,sw,sh,x-entry.x,y-entry.y,w,h);
    // Continuous planks and short shadows distinguish open sills from solid baseboards.
    for (let x=0; x<960; x+=160) plank(127,309,256,77,x,272,160,48);
    for (const y of [265,315]) {
      rect(c, 0, y, 960, 9, '#41222a');
      rect(c, 0, y, 960, 4, '#88432f');
      rect(c, 0, y, 960, 1, '#edab69');
      rect(c, 0, y + 9, 960, 4, '#311c2935');
    }
    const opening = (x,y) => {
      plank(206,297,100,43,x-31,y,62,27);
      for (const dx of [-34,29]) {
        rect(c,x+dx,y-3,6,22,ink);
        rect(c,x+dx+1,y-2,4,16,'#a55530');
        rect(c,x+dx+1,y-2,4,3,'#ffd084');
      }
      rect(c,x-28,y+6,57,2,'#69332b');
      rect(c,x-28,y+8,57,2,'#ffcb76');
    };
    for (const x of [160,480,800]) opening(x,261);
    opening(480,310);
    for (const x of [320,640]) {
      plank(232,330,36,72,x-11,463,22,45);
      for (const y of [458,505]) {
        rect(c,x-15,y,30,8,ink);
        rect(c,x-13,y+1,26,4,'#ab6239');
        rect(c,x-13,y+1,26,1,'#fbd883');
      }
      rect(c,x-2,466,4,39,'#7d402f');
      rect(c,x,466,1,39,'#f4b978');
      mat(c,x-53,280,106,28,color);
    }
    for (const x of [0,952]) rect(c,x,267,8,56,ink);
    // The only exit is the centre shoe recess.
    for (let i=0;i<2;i++) for(let j=0;j<5;j++) rect(c,471+j*2,507+i*8+j,18-j*4,2,'#fff1ba');
    return a;
  }
  function sleeper(c,id) {
    const t = flats[id].parts.find(part => part.type === 'B');
    const px = [61,232,53][t.index];
    ellipse(c,11,16,7,3.6,'#69455460');
    c.save();
    c.translate(0,6);
    drawActor(c,id,0,0);
    // Eye centres are measured in the 66 x 84 portraits. Their heights vary
    // with hairstyle. Only cover the iris and lash, keeping bangs and blush.
    if (art.walkCast) {
      const [l,r,y] = [
        [29,38,23],[29,38,26],[28,38,26],[28,38,23],[28,38,22],[28,38,24],
        [29,38,24],[27,38,23],[28,38,23],[28,38,23],[28,38,23],[28,38,23],
        [29,38,23],[28,37,23],[28,37,23],[29,37,24],[28,37,23],[28,38,23],
        [27,36,24],[28,37,26],[29,38,25],[29,38,22],[28,37,22],[29,37,22],
        [29,37,25],[28,37,24],[28,37,25],[29,38,21],[29,38,21],[29,37,20],
      ][id];
      c.scale(1/3,1/3);
      for (const x of [l,r]) {
        rect(c,x-3,y-2,6,5,'#ffdbb2');
        rect(c,x-2,y-3,4,7,'#ffdbb2');
        rect(c,x-3,y,6,1,'#d98c70');
        rect(c,x-2,y+1,4,1,ink);
        rect(c,x-3,y,1,1,ink);
        rect(c,x+2,y,1,1,ink);
      }
    } else {
      rect(c,6,9,10,4,'#ffce90');
      for (const x of [7,12]) rect(c,x,11,3,1,ink);
    }
    c.restore();
    // Restore the original quilt over the shoulders instead of drawing another bed.
    const scale = 512/320, top = [101,100,99][t.index];
    c.drawImage(art.residence,t.index*512+(px-33)*scale,top*scale,66*scale,27*scale,0,19,22,9);
  }
  function action(c,k,beat) {
    const box = (x,y,w,h,col) => rect(c,x,y,w,h,col);
    const line = (x,y,u,v,col,w=2) => {
      c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
    };
    const hand = (x,y) => {
      ellipse(c,x,y,5,4,'#682e32'); ellipse(c,x,y-1,4,3,'#f9bc83');
      box(x-3,y-3,5,2,'#fff2c0');
    };
    if (k==='laundry') {
      for (let i=0;i<3;i++) {
        let y = 26-i*6-(i===2?beat:0);
        box(8+i,y,28,8,ink); box(9+i,y+1,26,5,['#ea8278','#f4e7b5','#78cbd6'][i]);
        box(10+i,y+1,24,1,'#fffce7'); box(28,y+1,2,5,'#fff6ce');
      }
      hand(10,18-beat);
    } else if (k==='stove' || k==='table' || k==='sink') {
      const pan = k==='stove', y=24-(k==='sink'?beat:0);
      ellipse(c,26,y+3,13,6,ink);
      ellipse(c,26,y,14,6,pan?'#5a4141':'#6699b9');
      ellipse(c,26,y-1,12,5,'#fff2ce');
      ellipse(c,26,y-1,10,3,k==='sink'?'#91dbea':'#bd562f');
      for (let i=0;i<3;i++) box(21+i*4,y-3+i%2,3,2,i%2?'#77b745':'#ffcf70');
      if (k==='sink') {
        ellipse(c,18+beat*3,y-4,6,4,'#ffe275');
        hand(14+beat*3,y-6);
      } else {
        line(6,18-beat,25+beat,y-1,'#60352a',pan?4:2);
        line(6,16-beat,25+beat,y-2,'#efb55e');
        if (!pan) line(6,13-beat,26+beat,y-3,'#673728');
        hand(8,17-beat);
      }
    } else {
      line(11,24,24+beat,6,'#482835',4);
      line(11,23,24+beat,5,'#ffc265');
      hand(15,19+beat);
    }
  }
  return {prop,plate,town,common,apartment,sleeper,action};
})();

'use strict';
let field,
  route = null,
  motion = [],
  lock = false,
  lastNear = null,
  keys = {},
  stepCount = 0,
  fieldGait = 2;
let trail = [],
  look = 1;
const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
function reachable(n, limit = 0) {
  const d = dist(n, S);
  if (d > (limit || (isFlat(S.area) ? (n.id != null ? 62 : 49) : n.id != null ? 90 : 77))) return false;
  if (isFlat(S.area) && n.key !== 'exit') {
    for (let k = 1; k < 10; k++)
      if (!ground(S.x + ((n.x - S.x) * k) / 10, S.y + ((n.y - S.y) * k) / 10, S.area)) return false;
  }
  return true;
}
const nearest = () =>
  ((S.mio.hill || S.mio.joined) && !S.area && inReach(S,hillGate) && hillGate) ||
  field.list
    .filter((n) => reachable(n))
    .sort((a, b) => Number(b.id != null) - Number(a.id != null) || dist(a, S) - dist(b, S))[0];
function stop() {
  route = null;
  motion = [];
  keys = {};
  if (field) field.cursor.setVisible(false);
}
function go(to) {
  closePanel();
  stop();
  // A direct visit from the residents list must stop at the landing too.
  if(S.akane?.pending==='door'&&(to.id===1||to.area===flatArea(1)))to=Akane.waypoint();
  route = to.id != null ? home(residents[to.id]) : to;
  plan();
}
function plan() {
  if (route.state?.away) return waitForResident(route.id);
  const link = crossing(S.area, route.area);
  const target = link ? link[0] : route;
  const radius = link ? 15 : (!target.key || target.key === 'plazaWest') ? 3 : isFlat(S.area) ? 32 : 45;
  motion = pathTo(S, target, S.area, radius);
  field.cursor.setPosition(target.x, target.y).setVisible(true);
  if (!motion.length) arrive();
}
function arrive() {
  let to = route;
  if (!to) return;
  if (to.id != null) to = home(residents[to.id]);
  if (to.state?.away) return waitForResident(to.id);
  const link = crossing(S.area, to.area);
  if (link) {
    if (dist(S, link[0]) > 24) {
      route = to;
      plan();
      return;
    }
    moveArea(link[1].area, link[1]);
    route = to;
    plan();
    return;
  }
  if (to.id != null && !reachable(to, 65)) {
    route = to;
    motion = pathTo(S, to, S.area, 4);
    if (!motion.length) stop();
    return;
  }
  stop();
  if (to.key === 'visit') return;
  if (to.key && dist(S, to) < 92) act(to);
}
function moveArea(id, at) {
  const was = S.area;
  const arrival = at || crossing(was, id)?.[1] || threshold(id, 480, 450);
  if (id !== was) globalThis.FieldSound?.action([id,was].includes(Bathhouse.menArea) ? 'cloth' : 'door');
  S.area = id;
  S.x = arrival.x;
  S.y = arrival.y;
  if (isFlat(id)) S.y = 470;
  look = was > 0 && !isFlat(id) && id !== Bathhouse.menArea ? 0 : 2;
  field.populate();
  save();
  field.cameras.main.flash(125, 255, 235, 187);
}
function direction(dx, dy) {
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 2 : 0;
}
function shift(dx, dy) {
  if (!dx && !dy) return;
  if (ground(S.x + dx, S.y + dy, S.area)) {
    S.x += dx;
    S.y += dy;
  } else if (ground(S.x + dx, S.y, S.area)) S.x += dx;
  else if (ground(S.x, S.y + dy, S.area)) S.y += dy;
  look = direction(dx, dy);
}
// Record distance along the route, so followers turn at the corner the player
// actually crossed. The same samples drive the mountain and the normal field.
function recordTrail(history, actor, dir, before, limit=182) {
  if (!history.length) history.push({ ...before, dir });
  const prev = history.at(-1);
  const length = dist(prev, actor);
  if (length < 4) return;
  history.push({ x:actor.x, y:actor.y, dir, at:(prev.at || 0) + length });
  while (history.length > 2 && history.at(-1).at - (history[0].at || 0) > limit) history.shift();
}
function formation(actor, dir, history, count, pass, spacing) {
  const positions = [], last = history.at(-1)?.at || 0;
  const valid = p => pass(p.x, p.y) && dist(actor,p) > spacing * .6 &&
    positions.every(a => dist(p,a) > spacing * .6);
  for (let i = 0; i < count; i++) {
    const gap = spacing * (i+1);
    let point = history.find(p => last - (p.at || 0) <= gap && valid(p));
    // At an entrance there is no history yet. Fan out on adjacent floor tiles.
    if (!point) {
      for (const [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1],[-2,0],[2,0],[0,2],[0,-2],[0,3],[0,-3]]) {
        const candidate = {x:actor.x + dx*spacing, y:actor.y + dy*spacing, dir};
        if (valid(candidate)) { point = candidate; break; }
      }
    }
    positions.push(point || {x:actor.x, y:actor.y, dir});
  }
  return positions;
}
// Mountain sprites occupy about 40 x 82 pixels. Leave room for hair and
// walking frames, including on switchbacks and at a newly loaded entrance.
function hikingParty(actor,history,count,pass) {
  const party=[actor];
  const fits=p=>party.every(a=>Math.abs(a.x-p.x)>=52||Math.abs(a.y-p.y)>=88)&&pass(p.x,p.y);
  // Stagger on vertical trails. A single file of four tall sprites would
  // leave the last follower outside the camera when walking uphill.
  for(let j=history.length-1;j>=0 && party.length<=count;j--){
    const p=history[j];
    if(fits(p)){party.push(p);continue;}
    if(Math.abs(p.y-party.at(-1).y)<48)continue;
    for(const dx of [-54,54]){
      const side={...p,x:p.x+dx};
      if(fits(side)){party.push(side);break;}
    }
  }
  // A party can arrive at a landing before there is a trail to follow.
  for(let dy of [0,90,-90,180,-180,270,-270]){
    for(let dx of [0,-54,54,-108,108,-162,162]){
      if(party.length>count)return party.slice(1);
      const p={x:actor.x+dx,y:actor.y+dy,dir:actor.dir};
      if(fits(p))party.push(p);
    }
  }
  return party.slice(1);
}
function walk(ms) {
  const dx = +!!keys.ArrowRight - !!keys.ArrowLeft,
    dy = +!!keys.ArrowDown - !!keys.ArrowUp;
  const before = { x: S.x, y: S.y };
  let budget = Math.min(50, ms) * (keys.Shift ? 0.34 : 0.22);
  if (dx || dy) {
    route = null;
    motion = [];
    field.cursor.setVisible(false);
    let k = budget / Math.hypot(dx, dy);
    for (let i = 0; i < 3; i++) shift((dx * k) / 3, (dy * k) / 3);
  } else if (route) {
    while (motion.length && budget > 0) {
      const p = motion[0],
        d = dist(p, S),
        k = Math.min(1, budget / (d || 1));
      shift((p.x - S.x) * k, (p.y - S.y) * k);
      if (k >= 1) {
        S.x = p.x;
        S.y = p.y;
        motion.shift();
      }
      budget -= d;
    }
    if (!motion.length) {
      globalThis.FieldSound?.walk(dist(before, S), !!keys.Shift);
      arrive();
      return false;
    }
  }
  const moved = dist(before, S);
  if(moved>.1&&typeof Akane!=='undefined'&&Akane.plaza())return false;
  if (moved > 0.1) {
    const height=77*(S.area===Bathhouse.menArea?Bathhouse.menScale:1);
    fieldGait=GaitSprites.advance(stepCount?fieldGait:2,moved,height,!!keys.Shift);
    stepCount += moved;
    globalThis.FieldSound?.walk(moved, !!keys.Shift);
    recordTrail(trail, S, look, before);
  }
  return moved > 0.1;
}
function tapMap(p) {
  if (StatusMenu.open()) return;
  if (MioField.active()) return MioField.click(p);
  if (lock) return;
  const x = p.x + field.cameras.main.scrollX,
    y = p.y + field.cameras.main.scrollY;
  const candidates = field.list.filter((n) => {
    if (n.key === 'hill' && onStairs({x,y}, n)) return true;
    if (n.key === 'lobby') return Math.abs(x-n.x) <= 58 && y >= 72 && y <= n.y + 12;
    if (n.key === 'office') return Office.onDoor(x, y);
    if (n.key === 'blue' || n.key === 'red') return Bathhouse.onCurtain(n, x, y);
    if (n.key === 'soak') return ((x - 480) / 206) ** 2 + ((y - 338) / 118) ** 2 <= 1;
    if (n.station === 'bed' && y >= n.y-117 && y <= n.y && Math.abs(x-n.x) < 60) return true;
    if (n.station) return Math.abs(x - n.x) < 65 && y >= n.y - 108 && y <= n.y + 4;
    const height = isFlat(S.area) ? (n.key === 'exit' ? 32 : n.state?.k === 'bed' ? 136 : 82) : 96;
    return Math.abs(x - n.x) < (n.id != null ? 33 : 53) && y >= n.y - height && y <= n.y + 16;
  });
  // The tool remains selectable even when its owner stands beside the worktop.
  const tool = field.list.find(n => n.prop && Math.abs(x-n.prop.x) <= 25 && Math.abs(y-n.prop.y) <= 21);
  if (tool) return go(tool);
  const person = candidates.find((n) => n.id != null);
  if (person) return go(person);
  const target = candidates.sort((a, b) => dist(a, { x, y: y + 32 }) - dist(b, { x, y: y + 32 }))[0];
  if (target) go(target);
  else go(point('', '', x, y, S.area));
}
function worldScene() {
  return {
    create() {
      field = this;
      // The trial uses the normal combat loop and DOM stage. It never
      // displays the overworld, so don't duplicate its textures in Phaser.
      if(!EventPlay.trial)for (const [id, im] of Object.entries(art)) this.textures.addImage(id, im);
      this.cameras.main.roundPixels = true;
      this.input.on('pointerdown', tapMap);
      this.cursor = this.add.graphics().setDepth(1).setVisible(false);
      this.cursor.lineStyle(3, 0xfefabb).strokeEllipse(0, 0, 30, 11);
      this.fx = this.add.graphics().setDepth(2);
      this.populate();
      el('boot').hidden = true;
      listen();
      if (EventPlay.current) return EventPlay.boot();
      const demo=WeaponCatalog.request();
      if(demo)return Battle.practice(demo);
      Mio.resume();
      StartMenu.show(continued ? 'title' : 'first');
      if (Akane.direct) Akane.theatre(Akane.direct);
    },
    populate() {
      if(EventPlay.trial)return;
      trail = [];
      lastNear = null;
      this.layer?.destroy(true);
      this.fx.clear();
      this.layer = this.add.group();
      this.list = objects(S.area).filter((n) => n.id == null || !Party.has(n.id));
      const add = (obj) => {
        this.layer.add(obj);
        return obj;
      };
      if (isFlat(S.area)) renderApartment(this, add, S.area);
      else if (S.area === Office.area) {
        // "office" is the raw artwork. Cache the full field with its own key so
        // the desk and doorway line up with the same coordinates as the story.
        const key = 'officeField';
        if (!this.textures.exists(key)) this.textures.addImage(key, Office.build());
        add(this.add.image(0, 0, key).setOrigin(0));
      } else if (S.area === 6 || S.area === Bathhouse.menArea) {
        const lobby = S.area === 6, key = lobby ? 'bandaiOpen' : 'mensBath';
        if (!this.textures.exists(key))
          this.textures.addImage(key, Bathhouse.build(lobby ? 'bandai' : 'bath', true));
        const top = lobby ? 0 : 48;
        add(this.add.image(0, top, key).setOrigin(0).setDisplaySize(960, H - top));
      } else if (S.area) {
        const key = 'common-' + S.area;
        if (!this.textures.exists(key)) this.textures.addImage(key, FieldArt.common(S.area));
        add(this.add.image(0, 0, key).setOrigin(0));
      } else {
        const key = (S.mio.hill || S.mio.joined) ? 'townHill' : 'townOpen';
        if (!this.textures.exists(key)) this.textures.addImage(key, FieldArt.town(!!(S.mio.hill || S.mio.joined)));
        add(this.add.image(0, 0, key).setOrigin(0));
      }
      this.figures = [];
      const fieldScale = S.area === Bathhouse.menArea ? 3 * Bathhouse.menScale : 3;
      const figure = (x, y, key, scale = fieldScale / actorDensity()) => {
        const shadow = add(this.add.ellipse(x, y, fieldScale * 16, fieldScale * 4, 0x321b30, 0.32).setDepth(3));
        const sprite = add(this.add.image(x, y, key).setScale(scale).setOrigin(0.5, 0.95).setDepth(y));
        return { sprite, shadow };
      };
      el('signs').innerHTML = '';
      this.locals = this.list.filter((n) => n.id != null);
      this.mount = (n) => {
        const i = foes.findIndex((f) => f.key === n.key);
        let mark = '';
        if (n.id != null) {
          if (!Party.has(n.id)) {
            Object.assign(n, figure(n.x, n.y, actorKey(this, n.id)));
            this.figures.push(n);
            const stage = S.stage[n.id];
            mark =
              stage === 0 ? '!' : stage === 1 ? '…' : stage === 2 ? '✓' : S.dates.includes(n.id) ? '♥' : '';
          }
        } else if (i >= 0) {
          Object.assign(n, figure(n.x, n.y, enemyKey(this, i), 0.91));
          n.shadow.setDisplaySize(55, 13);
          this.figures.push(n);
        } else if (n.key.startsWith('d') || ['hill', 'exit', 'bath', 'tea', 'spa', 'soak', 'lobby'].includes(n.key))
          mark = n.name;
        const label = document.createElement('button');
        label.className =
          'marker ' +
          (n.id != null ? 'pin ' + (mark === '♥' ? 'pink' : mark === '✓' ? 'mint' : '') : 'plaque');
        label.innerText = mark;
        label.setAttribute('aria-label', n.name);
        label.onclick = () => go(n);
        n.mark = mark;
        n.tag = label;
        el('signs').append(label);
      };
      this.list.forEach(this.mount);
      this.player = figure(S.x, S.y, actorKey(this, -1, look));
      const members = S.area === Bathhouse.menArea ? [] : Party.ids();
      this.partners = members.map(id => ({id, ...figure(S.x, S.y, actorKey(this, id, look))}));
      this.partner = this.partners[0] || null;
      this.giant = MioArt.mount(this, add);
      this.tick(0, 0);
      hud();
    },
    tick(time, dt) {
      if (dt) advanceTime(dt);
      const walking = !lock && dt ? walk(dt) : false,
        cam = this.cameras.main;
      cam.setScroll(
        S.area ? 0 : clamp(Math.round(S.x - W / 2), 0, 1536 - W),
        S.area ? 0 : clamp(Math.round(Math.max(S.y - 435, Math.min(153, S.y - 265))), 0, 1024 - H),
      );
      const running=!!keys.Shift;
      const place = (actor, p, id, dir) => {
        const x = Math.round(p.x),
          y = Math.round(p.y);
        actor.sprite
          .setPosition(x, y)
          .setDepth(y + 1)
          .setTexture((walking?gaitKey(this,id+1,dir,fieldGait,running):
            idleKey(this,id+1,id,time,dir))||actorKey(this,id,dir));
        actor.shadow.setPosition(x, y);
      };
      place(this.player, S, -1, look);
      const large = this.giant && !Party.full();
      const positions = formation(S, look, trail, this.partners.length + (large ? 1 : 0),
        (x,y) => ground(x, y, S.area), 51);
      this.partners.forEach((member, i) => {
        const p = positions[i];
        place(member, p, member.id, p.dir);
        member.sprite.setAlpha(dist(S,p) < 23 ? .4 : 1);
      });
      MioArt.follow(this.giant, positions[this.partners.length]);
      if(this.giant){
        const dir=positions[this.partners.length]?.dir??1;
        this.giant.setTexture((walking?gaitKey(this,139,dir,fieldGait,running,132,108,97):
          idleKey(this,139,-2,time,dir,132,108,97))||'giantPal-pal');
      }
      for (const f of this.figures) {
        if (f.id != null) {
          poseResident(this, f, time);
          continue;
        }
        const identity=f.key+'@'+f.x+','+f.y;
        const texture=idleKey(this,IdleSprites.enemyRows[f.key],identity,time,S.y-f.y < -Math.abs(S.x-f.x)?2:f.x<S.x?1:3,96,80,74);
        if(texture)f.sprite.setTexture(texture);
        if(f.key==='alien'){
          f.sprite.y=f.y-6-Math.round(6*Math.sin(ScenarioMotion.costumeTime(identity,time)/270));
        }
      }
      const near = nearest(),
        g = objective().to;
      if (lastNear !== near || dt === 0) {
        lastNear = near;
        hud();
      }
      for (const n of this.list) {
        const active = n.key === g.key || (S.area === 0 && g.area && n.key === 'd' + blockFor(g.area));
        const arrow = active && ((n.id == null && !n.mark) || (n.id != null && !n.mark));
        const x = n.x - cam.scrollX,
          y = n.y - cam.scrollY;
        const flat = isFlat(S.area);
        if (flat && n.id != null) {
          n.mark = n.state.moving ? '歩行中' : n.state.label;
          const message = residents[n.id].first + '・' + n.mark;
          if (n.tag.textContent !== message) n.tag.textContent = message;
          n.tag.className = 'marker task';
        }
        let top =
          y -
          (flat ? (n.id != null ? 86 : 26) : n.id != null ? 116 : arrow ? 103 : n.key === 'exit' ? 40 : 90);
        if (flat && n.id != null) {
          top = y + 8;
          if (top > 500) top = y - 106;
        }
        if (flat && n.key === 'exit') top = 502;
        const bathExit = blockFor(S.area) === 6 && n.key === 'exit';
        if (bathExit) top = 489;
        n.tag.hidden = (!n.mark && !arrow) || x < 17 || x > W - 17 || top < 4 || y > H || (!flat && top < 67);
        if (!n.tag.hidden) {
          n.tag.style.transform =
            'translate(' +
            clamp(Math.round(x + (bathExit ? 138 : 0) - n.tag.offsetWidth / 2), 5, W - n.tag.offsetWidth - 5) +
            'px,' +
            Math.round(top) +
            'px)';
          n.tag.classList.toggle('target', !!active);
          if (arrow) n.tag.innerText = '▼';
        }
      }
      const fx = this.fx;
      fx.clear();
      if (isFlat(S.area)) homeEffects(fx, time);
      if (S.area === 6 || S.area === Bathhouse.menArea) Bathhouse.steam(fx, time, S.area === 6);
      if (!S.area) {
        for (let i = 0; i < 25; i++) {
          const a = (i * 0.619 + time / 1600) % 1,
            angle = i * 9;
          fx.fillStyle(0xe8ffff, 1 - a * 0.7).fillRect(
            768 + Math.cos(angle) * a * 60,
            441 + a * 28 - 38 * Math.sin(a * Math.PI),
            3,
            4,
          );
        }
        for (let i = 0; i < 12; i++) {
          const a = (i / 12 + time / 3400) % 1;
          fx.fillStyle(0xfffcec, (1 - a) * 0.38).fillCircle(
            872 + a * 85 + Math.sin(i) * 6,
            623 - 55 * a,
            5 + a * 13,
          );
        }
      }
      for (let i = 0; i < 16; i++) {
        const x = ((i * 373 + time * 0.019) % 1024) + cam.scrollX,
          y = ((i * 227 + time * 0.015 + 10 * Math.sin(time / 800 + i)) % H) + cam.scrollY;
        fx.fillStyle(0xfffdcc, 0.45 + 0.35 * Math.cos(i + time / 580)).fillRect(x, y, 4, 2);
      }
      el('pointer').style.transform =
        'translate(' +
        Math.round(S.x - cam.scrollX - 10) +
        'px,' +
        Math.round(S.y - cam.scrollY - (S.area === Bathhouse.menArea ? 80 : 101) + 3 * Math.sin(time / 220)) +
        'px)';
    },
    update(time, dt) {
      globalThis.FieldSound?.tick();
      if (S.akane?.pending==='phone'&&!MioField.active()&&!Mio.active()){
        const ring=S.area===Office.area&&Akane.phoneDue()&&!Akane.open()&&!StatusMenu.open();
        if(ring&&!Landline.ready)Landline.arm();
        Landline.ring(ring);
      }
      if (StatusMenu.open()) return;
      if (fight) return Battle.tick(dt);
      if (EventPlay.trial) return;
      if (MioField.active()) return MioField.tick(time, dt);
      if (Mio.active() || Mio.wake()) return;
      this.tick(time, dt);
    },
  };
}

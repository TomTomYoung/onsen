'use strict';
// One simulation for the trail, hot spring, corridor, town encounters and practice.
let fight = null;
function battle(index) {
  if (!fight && !Mio.active() && (S.mio.fused || (S.mio.hill && index !== 3))) Battle.town(index);
}
// Enemy slots stay fixed even after a KO. Saves and queued actions use the
// original first two target IDs, so a reload never redirects an attack.
const EnemyGroup = (() => {
  function town(index,practice) {
    if (practice) return [{key:'tanuki',name:'タヌキ',x:545,y:355,hp:40,max:40}];
    if (index===3) return [];
    const count = Math.min(2, S.wins[index] + (index===0 ? 0 : index));
    const [key,name,hp,damage,move] = [
      ['tanuki','タヌキ',16,4,'しっぽ払い'],
      ['punk','子分',21,5,'体当たり'],
      ['drone','警備機',20,5,'電撃'],
    ][index];
    return Array.from({length:count},(_,i)=>({key,name,hp,max:hp,damage,move,x:572,y:i?164:328}));
  }
  const at = (f,slot) => slot===-1 ? f.enemy : f.escorts[-slot-2];
  // The top bar and old saves contain the total, including all escorts.
  function lead(f) {
    let hp=f.hp, max=f.max;
    for (const e of f.escorts) {hp-=e.hp;max-=e.max;}
    return {...f.enemy,id:'enemy',slot:-1,name:f.name,species:f.species,key:f.id,
      damage:f.damage,move:f.move,hp,max};
  }
  function living(f) {
    const group=[lead(f), ...f.escorts.map((e,i)=>({...e,id:i?'extra'+(i+1):'extra',slot:-2-i}))];
    for (const unit of group) {
      const same=group.filter(t=>t.name===unit.name);
      if (same.length>1) unit.suffix='ABC'[same.indexOf(unit)];
    }
    return group.filter(t=>t.hp>0).map(t=>{
      if (t.suffix) t.name+=' '+t.suffix;
      return t;
    });
  }
  function adjust(f,slot,delta) {
    if (slot!==-1) at(f,slot).hp+=delta;
    f.hp+=delta;
  }
  return {town,at,lead,living,adjust};
})();
const Battle = (() => {
  const pref = 'onsen:hinata:party-mode:1';
  let auto = true,
    held = {},
    dialog = null,
    grid,
    view,
    lastSave = 0;
  try {
    auto = localStorage.getItem(pref) !== 'manual';
  } catch {}
  const modeName = () => (auto ? 'オート' : 'ゲージ順');
  const current = () => fight.units[fight.focus];
  const waiting = () =>
    fight.units.filter((u) => u.hp && !(u.bound>fight.time) && u.ready !== null).sort((a, b) => a.ready - b.ready || a.slot - b.slot);
  const wet = () => fight.id === 'giant' && !S.mio.run.dry;
  const isAuto = (u) => auto && u.slot > 0 && u.slot !== fight.focus;
  const seq = Commands.keys;
  const human = (role, id, name, x, y, fill, hp, max, mp = 6) => ({
    role,
    id,
    name,
    x,
    y,
    hp,
    max,
    mp,
    fill,
    ready: null,
    queue: null,
    guard: false,
    shield: false,
    walk: 0,
    dir: 1,
    path: [],
    hits: 0,
    last: null,
    actions: 0,
    blink: 0,
    step: 0,
  });
  function say(msg, ms = 2300) {
    if (fight.priorityUntil > fight.time && ms === 1400) return;
    fight.note = msg;
    fight.until = fight.time + ms;
    if (fight.id === 'giant' && (fight.aim?.smash || msg.includes('水路'))) fight.priorityUntil = fight.time + ms;
  }
  function fx(p, text, color = '#fff1a4', dy = 76) {
    fight.fx.push({ x: p.x, y: p.y - dy, text, color, born: fight.time });
    if (/^(全回復|手当て|牛乳|深呼吸)/.test(text))
      fight.fx.push({ heal:true, x:p.x, y:p.y, born:fight.time });
  }
  function focus(i, pin = false) {
    const f = fight,
      u = f.units[i];
    if (!u?.hp) return;
    if (f.focus !== i) {
      held = {};
      f.focus = i;
    }
    f.pin = pin || u.ready !== null || !!u.queue;
  }
  // Time of threshold crossing is never overwritten while that unit waits.
  function assign() {
    const f = fight;
    if (f.pin && current().hp) return;
    if(f.demo){
      const star=f.units.find(u=>u.id===f.demo.id);
      if(star?.hp)return focus(star.slot,true);
    }
    if (auto) return focus(0);
    const first = waiting()[0];
    if (first) focus(first.slot, true);
    else if (!current().hp) focus(0);
  }
  function mode() {
    auto = !auto;
    try {
      if (!EventPlay.current && !fight?.episode?.preview) localStorage.setItem(pref, auto ? 'auto' : 'manual');
    } catch {}
    if (fight) {
      // A mode change is explicit. Keep an order the player has already given.
      for (const u of fight.units) if (u.queue?.source === 'cpu') cancel(u);
      fight.pin = false;
      if (auto) focus(0);
      else assign();
      say(auto ? '仲間は自動で行動。数字キーで１回だけ操作。' : 'ゲージが満ちた順に操作。数字キーで交代。');
      render();
    }
  }
  function object(id, type, name, label, x, y, range = 77) {
    return { id, type, name, label, x, y, range, spent: false };
  }
  function town(index, practice = false, demo=null, episode=null) {
    if (fight) return;
    if (!practice && !episode) {
      save();
      closePanel();
    }
    const f = episode?.enemies[0] ?? foes[index],
      boss = index === 3,
      members = demo ? (demo.id>=0?[demo.id]:[]) : practice && !Party.ids().length ? [0, 1, 2] : Party.ids().filter(id=>!episode?.excluded.includes(id)),
      fullSize = demo ? demo.id===-2 : members.length < Party.size && (practice || Mio.fullSize());
    const enemy = { x: boss ? 480 : 685, y: boss ? 238 : 246 };
    const team = [
      human(
        'hero',
        -1,
        Commands.heroName(),
        boss ? 345 : 305,
        boss ? 328 : 254,
        0.71,
        practice ? 64 : S.hp,
        practice ? 64 : maxHP(),
        practice ? 6 : S.mp,
      ),
    ];
    const positions = boss ? [[255,275], [445,369], [180,368]] : [[218,172], [197,345], [100,229]];
    members.forEach((id, i) => {
      team.push(human('friend', id, residents[id].first, ...positions[i], 0.44 - 0.07*i));
    });
    if (fullSize) team.push(human('giant', -2, '巨人', ...positions[Math.max(1,members.length)], 0.26));
    // Chiyo looks like Emi after the bite. She uses the same equipment,
    // takes only an empty seat and never awards a second set of XP or bonds.
    const chiyo=S.episodes?.[10];
    if (!practice && !episode?.excluded.includes(9) && chiyo?.chiyo && !chiyo.rest && team.length<=Party.size) {
      const pos=positions.filter(([x,y])=>!team.some(u=>u.x===x&&u.y===y))[0];
      if(pos)team.push(human('guest',9,'千代',...pos,.28));
    }
    if(demo){
      enemy.x=480;enemy.y=238;
      // Keep spectators and props out of the demonstration lane.
      const star=team.find(u=>u.id===demo.id);
      for(const u of team)u.fill=0;
      Object.assign(star,{trialWeapon:demo.weapon,fill:1,target:'enemy',x:WeaponRules.of(demo.weapon).flight?185:345,y:238});
      if(star!==team[0])Object.assign(team[0],{x:126,y:375});
    }
    if(episode){
      if(episode.form)team[0].form=episode.form;
      if(episode.solo!=null){
        const id=episode.solo;
        team.splice(0,team.length,human('friend',id,residents[id].first,305,254,.71));
      }
      // Use the same roster, equipment, commands, collision and action clock as town.
      const escorts=episode.enemies.slice(1).map((unit,i)=>({...unit,max:unit.hp,
        x:i?760:563,y:i?168:329}));
      const props=episode.objective?[object('scene','stun',episode.objective,episode.objective,438,340)]:[];
      begin({episode,story:false,fullSize:episode.solo==null&&fullSize,id:f.key,name:f.name,hp:f.hp,damage:f.damage,move:f.move,
        enemy,escorts,units:team,props,drink:S.drinks,shoulder:episode.solo==null&&!Mio.fullSize()&&S.mio.joined});
      return;
    }
    const props = [
      object(
        'ammo',
        'throw',
        boss ? '湯桶' : 'ボール箱',
        boss ? '桶を投げる' : 'ボールを投げる',
        boss ? 140 : 488,
        boss ? 258 : 158,
      ),
      object('box', 'heal', '救急箱', '全員を手当て', boss ? 790 : 110, boss ? 310 : 327),
      object(
        'tap',
        'stun',
        boss ? '水栓' : '散水栓',
        boss ? '冷水を浴びせる' : '水を浴びせる',
        boss ? 772 : 830,
        boss ? 180 : 340,
      ),
    ];
    begin({
      story: false,
      index,
      practice,
      demo,
      fullSize,
      id: f.key,
      name: f.name,
      hp: practice ? 260 : f.hp,
      escorts: demo && !WeaponRules.of(demo.weapon).radius ? [] : EnemyGroup.town(index,practice),
      damage: practice ? 8 : f.power,
      move: f.move,
      enemy,
      units: team,
      props:demo?[]:props,
      drink: practice ? 4 : S.drinks,
      shoulder: !practice && !Mio.fullSize() && S.mio.joined,
    });
  }
  function episode(spec,restored){
    if(fight)throw Error('A battle is already active');
    if(restored?.format===1&&restored.episode?.id===spec.id)return begin(restored,true);
    spec.auto=auto;
    town(null,false,null,spec);
  }
  function practice(demo=WeaponCatalog.request()) {
    if(fight)return;
    if(!demo?.weapon)demo=null;
    town(demo?1:3,true,demo);
    if(demo && fight){
      const u=fight.units.find(a=>a.id===demo.id);
      fight.focus=u.slot;fight.pin=true;
      u.fill=1;u.ready=fight.time;u.target='enemy';
      if(demo.weapon==='beads')u.mp=2;
      say(u.name+'　'+Weapons.get(u).name+'　Aで実演　Rで図鑑に戻る',3400);
    }
  }
  function story(id, target, prev) {
    const q = S.mio.run;
    if (prev?.format === 1) {
      begin(prev, true);
      return;
    }
    const slime = id === 'slime', boss = id === 'giant',
      alien = id === 'invader';
    const ridge=target?.species!=null;
    const cam = ridge ? {x:clamp(target.x-480,0,Mountain.zones[q.map][0]-960),
      y:clamp(target.y-218,0,Mountain.zones[q.map][1]-414),sx:1,sy:1} : slime ? { x:144, y:150, sx:1, sy:1 } : boss
      ? { x: 0, y: 70, sx: 960 / 1344, sy: 414 / 800 }
      : alien
        ? { x: 324, y: 115, sx: 960 / 1020, sy: 414 / 520 }
        : { x: clamp(target.x - 480, 0, 768), y: clamp(target.y - 197, 0, 930), sx: 1, sy: 1 };
    const loc = (n) => ({ x: (n.x - cam.x) * cam.sx, y: (n.y - cam.y) * cam.sy });
    const hero = loc(q),
      enemy = loc(target);
    const team = [human('hero', -1, Commands.heroName(), hero.x, hero.y, 0.75, q.hp, q.max, q.energy)];
    if (!boss && !alien) Party.story(q).forEach((id,i) => {
      team.push(human('friend', id, residents[id].first, hero.x - 53 - 45*i, hero.y + (i % 2 ? -52 : 52),
        0.38 - 0.06*i));
    });
    const props = slime ? [] : boss
      ? [
          object('west', 'drain', '対岸の旗', '挑発', 139, 181, 74),
          object('disk', 'drain', '輸送船', '輸送船を押す', SpringStage.battle.x, SpringStage.battle.y, 87),
          object('bucket', 'throw', '湯桶', '桶を投げる', 336, 365),
        ]
      : alien
        ? [
            object('ext', 'stun', '消火器', '噴射する', 790, 142),
            object('box', 'heal', '救急箱', '手当てする', 283, 343),
          ]
        : [object('rock', 'throw', '落石', '石を投げる', enemy.x + 52, enemy.y - 44)];
    if (boss && q.dry) for (const o of props) if (o.type === 'drain') o.spent = true;
    const d = {
      story: true,
      id,
      name: slime ? '排水溝のスライム' : boss ? '裏山の巨人' : alien ? '誘拐犯の宇宙人' : '円盤の警備機',
      hp: slime ? 30 : boss ? 100 : alien ? 68 : 20,
      damage: slime ? 7 : boss ? 10 : alien ? 11 : 5,
      move: slime ? '体当たり' : boss ? '鉄拳' : alien ? '怪光線' : '電撃',
      units: team,
      enemy,
      cam,
      props,
      drink: S.drinks,
      shoulder: q.kind === 'main' && S.mio.joined,
    };
    if(ridge){
      if(q.kind==='hike' && Party.giant()){
        team.push(human('giant',-2,'巨人',hero.x-88,hero.y+68,.26));
      }
      d.shoulder=S.mio.joined && !Mio.fullSize();
      MountainCombat.setup(d,target,object);
    }
    if (prev) { d.hp = prev.hp; d.escorts = []; }
    begin(d);
  }
  function begin(d, resume = false) {
    stop();
    held = {};
    dialog = null;
    lastSave = d.time || 0;
    d.escorts ??= d.extra ? [d.extra] : [];
    delete d.extra;
    if (!resume) {
      for (const e of d.escorts) d.hp+=e.hp;
      Object.assign(d, {
        format: 1,
        focus: 0,
        pin: false,
        time: 0,
        turn: 1,
        cast: 0,
        period: d.period || 4400,
        aim: null,
        max: d.hp,
        fx: [],
        rescued: false,
        flinch: 0,
      });
      d.units.forEach((u, i) => (u.slot = i));
    }
    // A legacy save stored a single protecting slot on the fight.
    if(Number.isInteger(d.cover)&&d.units[d.cover]?.hp)d.units[d.cover].cover='input';
    delete d.cover;
    for (const u of d.units) {
      if (!resume) {
        if (u.role !== 'hero') u.hp = u.max = Growth.allyMax(u.id,d.story);
        u.ms = Weapons.interval(Weapons.baseTime(u.id,d.story),Weapons.get(u));
      }
      u.dealt ??= 0;
      if (!u.slot && u.role==='hero') u.name = Commands.heroName();
      u.evasion ??= 0;
      u.preview ??= 'act';
      if (u.queue) u.queue.bank ??= Commands.bank(u);
      // Migrate pre-slot saves without reinterpreting the old physical keys.
      if (u.queue && !u.queue.command) {
        const q = u.queue;
        q.command = ({a:'act',w:'skill',s:'guard',d:'item',z:'act'})[q.key];
        q.target = q.object || 'enemy';
        reslot(u,Commands.layout(u));
      }
      u.taken ??= 0;
      // Legacy saves may contain a route auto-generated for an out-of-range strike.
      if (u.autoPath) u.path = [];
      delete u.autoPath;
    }
    if(resume && d.id==='giant'){
      const wreck=d.props.find(o=>o.id==='disk');
      if(wreck)Object.assign(wreck,{x:SpringStage.battle.x,y:SpringStage.battle.y});
      if(S.mio.run.dry && d.cam){
        const mark=SpringStage.dryGiant;
        d.enemy={x:(mark.x-d.cam.x)*d.cam.sx,y:(mark.y-d.cam.y)*d.cam.sy};
      }
    }
    fight = d;
    lock = true;
    if (d.story) S.mio.run.duel = d;
    if (d.episode) Akane.attachBattle(d);
    grid = null;
    if (!resume) {
      const occupied = [];
      for (const u of d.units) {
        const p = spot(u.x, u.y, occupied);
        Object.assign(u, p);
        u.dir = direction(d.enemy.x - u.x, d.enemy.y - u.y);
        occupied.push(u);
      }
      for (const o of d.props) if (o.type !== 'drain') {
        Object.assign(o, spot(o.x, o.y, occupied));
        const h=d.units[0];
        if(d.ridge&&dist(h,o)>225)Object.assign(o,spot(h.x,h.y,occupied));
      }
      if (d.ridge) {
        occupied.push(...d.props);
        for (const e of d.escorts) {
          placeEscort(e,occupied);
          occupied.push(e);
        }
      }
      say(
        d.practice
          ? '模擬戦　W / E で大王・タヌキ・湯桶を選択。Space で技を変更。'
          : d.id==='char' ? '水門を操作して水を抜くと、主の守りを崩せる。'
          : d.species===7 ? '正面は硬い甲羅に覆われている。背後に回るか、岩を使おう。'
          : wet()
            ? '澪「私が鎖を引くわ。悠介君、あの人の気を引いて！」'
            : d.id === 'slime' ? '澪の足に巻きついたスライムを「たたかう」で攻撃！'
              : d.escorts.length ? '敵は'+(1+d.escorts.length)+'体。W / E で標的を選択。範囲攻撃でまとめて狙える。'
              : '矢印で近づく。敵も仕掛けも「たたかう」。W / E で対象変更。',
        3300,
      );
    }
    globalThis.FieldSound?.silence();
    view = BattleView.mount(d);
    if (d.result) return showResult(d);
    Music.combat();
    if (!resume) BattleSound.enemy(d, -1, 'cry');
    render();
    if (d.story || d.episode) save();
  }
  function world(p) {
    const v = fight.cam;
    return { x: p.x / v.sx + v.x, y: p.y / v.sy + v.y };
  }
  function open(x, y) {
    const f = fight;
    if (x < 29 || x > 931 || y < 85 || y > 384) return false;
    if (f.story) {
      const p = world({ x, y });
      return MioField.pass(p.x, p.y);
    }
    if (f.index === 3) return y > 130 && ((x - 471) / 188) ** 2 + ((y - 229) / 89) ** 2 > 1;
    return y >= 135;
  }
  function spot(x, y, occupied = []) {
    for (let r = 0; r < 700; r += 8) {
      for (let j = 0; j < 20; j++) {
        const p = { x: x + Math.cos((j * Math.PI) / 10) * r, y: y + Math.sin((j * Math.PI) / 10) * r };
        if (
          open(p.x, p.y) &&
          occupied.every((v) => dist(v, p) > 57) &&
          dist(p, fight.enemy) > (fight.ridge ? 101 : fight.id === 'invader' ? 92 : 42)
        )
          return p;
      }
    }
    return { x, y };
  }
  // Keep enemies on walkable ground and leave room around the party and tools.
  // Prefer a spread that a well-aimed bottle can hit in a single throw.
  function placeEscort(e,occupied) {
    const center=fight.enemy;
    let best, score=Infinity;
    for (let r=108;r<=312;r+=16) {
      for (let i=0;i<24;i++) {
        const a=i*Math.PI/12, x=center.x+Math.cos(a)*r, y=center.y+Math.sin(a)*r;
        if (x<60 || x>900 || y<118 || y>373 || !open(x,y)) continue;
        const p={x,y};
        const cost=Math.abs(r-132) + Math.max(0,170-y) +
          occupied.reduce((sum,o)=>sum+Math.max(0,(o.type?82:106)-dist(o,p))*6,0) +
          Math.abs(y-center.y)*.14 + Math.max(0,dist(fight.units[0],p)-215);
        if (cost<score) {best=p;score=cost;}
      }
    }
    Object.assign(e,best || spot(center.x-132,center.y,occupied));
  }
  function reinforce(e) {
    const f=fight;
    placeEscort(e,[...f.units,...f.props,...f.escorts]);
    f.escorts.push(e);
    BattleSound.enemy(f, -1 - f.escorts.length, 'cry');
    f.hp+=e.hp;f.max+=e.max;
  }
  // Navigation in arena coordinates. The story uses the exploration map's collision mask.
  function routeFor(u, dest, radius, reached = null) {
    const delta = 6,
      w = 161,
      h = 70,
      n = w * h;
    const pos = (i) => ({ x: (i % w) * delta, y: Math.floor(i / w) * delta });
    if (!grid) {
      grid = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        let p = pos(i);
        grid[i] = +open(p.x, p.y);
      }
    }
    if (dist(u,dest) <= radius) return [];
    let root = Math.round(u.x / delta) + w * Math.round(u.y / delta);
    if (!grid[root]) root = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1].map((i) => root + i).find((i) => grid[i]);
    if (!root) return [];
    const prev = new Int32Array(n),
      nodes = new Int32Array(n);
    let best = root,
      bd = dist(u, dest),
      count = 1;
    nodes[0] = root;
    prev[root] = -1;
    outer: for (let i = 0; i < count; i++) {
      const at = nodes[i];
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -w; dy <= w; dy += w) {
          let j = at + dx + dy;
          if (!grid[j] || prev[j] || !grid[at + dx] || !grid[at + dy]) continue;
          prev[j] = at;
          nodes[count++] = j;
          if(reached){
            if(reached(pos(j))){best=j;break outer;}
            continue;
          }
          const d = dist(pos(j), dest);
          if (d < bd) {
            best = j;
            bd = d;
            if (d <= radius) break outer;
          }
        }
    }
    const result = [];
    for (let i = best; i !== root; i = prev[i]) result.push(pos(i));
    return result.reverse();
  }
  function walk(u, ms) {
    const on = u === current(),
      dx = on ? +!!held.ArrowRight - !!held.ArrowLeft : 0,
      dy = on ? +!!held.ArrowDown - !!held.ArrowUp : 0;
    let budget = ms * (on && held.Shift ? 0.31 : 0.207),
      start = { x: u.x, y: u.y };
    if (dx || dy) {
      const k = budget / Math.hypot(dx, dy);
      for (let i = 0; i < 3; i++) {
        if (open(u.x + (dx * k) / 3, u.y)) u.x += (dx * k) / 3;
        if (open(u.x, u.y + (dy * k) / 3)) u.y += (dy * k) / 3;
      }
    } else
      while (u.path.length && budget > 0) {
        const p = u.path[0],
          d = dist(u, p);
        const k = Math.min(1, budget / (d || 1));
        u.x += (p.x - u.x) * k;
        u.y += (p.y - u.y) * k;
        if (k === 1) u.path.shift();
        budget -= d;
      }
    const travel = dist(u, start);
    if (travel > 0.01) {
      u.dir = direction(u.x - start.x, u.y - start.y);
      u.walk += travel;
      u.running=!!(on&&held.Shift);
      if(typeof GaitSprites!=='undefined')
        u.gait=GaitSprites.advance(u.gait,travel,u.role==='giant'?84:78,u.running);
      u.step = fight.time + 110;
    }
  }
  // A stable key is stored per target. Never silently fall back to a different
  // target after the player has committed an action.
  const enemies = () => EnemyGroup.living(fight);
  function targets(u,c) {
    const byRange = p => dist(u,p) <= c.range;
    if (c.target === 'self') return [u];
    if (c.target === 'hero') return fight.units[0].hp && byRange(fight.units[0]) ? [fight.units[0]] : [];
    if (c.target === 'party') return fight.units.filter(t => t.hp && byRange(t));
    const opts = enemies().filter(byRange);
    if (c.target === 'either') opts.push(...fight.props.filter(o => !o.spent && dist(u,o)<=240));
    return opts.sort((a,b)=>dist(u,a)-dist(u,b));
  }
  const single = c => ['either','enemy'].includes(c.targetKind);
  function describe(u,id) {
    const f = fight, c = Commands.catalog(u,f.practice || S.mio.fused)[id];
    const opts = targets(u,c);
    const preferred = u.queue?.command === id ? u.queue.target : u.target;
    const target = opts.find(t=>t.id===preferred) ||
      (f.escorts.length && id==='act' && opts.find(t=>!t.type)) || opts[0];
    let reason = '';
    if (!target) reason = c.target === 'hero' ? '用務員が範囲外' : '範囲内に対象なし';
    else if (c.cover && u.cover) reason='かばう構え中';
    else if (c.cover && !f.units.some(v=>v!==u&&v.hp)) reason='味方がいない';
    else if (id==='charge' && u.charged) reason='力ため済み';
    else if (id==='recover' && u.hp>=u.max) reason='HP満タン';
    else if (c.cost > u.mp) reason = '気合が足りない';
    else if (id === 'item' && u.role !== 'giant' && (!f.drink || u.hp >= u.max))
      reason = f.drink ? 'HP満タン' : '牛乳がない';
    else if (id === 'skill' && u.role === 'friend') {
      const kind = residents[u.id].skill, h = f.units[0];
      if (kind === 0 && h.hp >= h.max) reason = 'HP満タン';
      if (kind === 3 && h.mp >= 6) reason = '気合満タン';
    }
    const label = id === 'act' && target?.type ? target.label : c.name;
    let hint = c.range ? '半径' + c.range : '自分';
    if (c.cost) hint += '　−' + c.cost;
    if (c.cover) hint = '射線で弾く';
    if (id === 'guard') hint = '軽減・気合＋2';
    if (id === 'item' && u.role !== 'giant') hint = 'HP＋30 ×' + f.drink;
    if (id === 'dodge') hint = '回避率 75％';
    if (id === 'sweep') hint = '敵全員 ×' + opts.length + '　−2';
    if (id === 'act') hint = WeaponCatalog.assists[Weapons.get(u).id] || (target?.type ? target.name : (u.charged?'威力２倍':c.strike)+'　'+c.range);
    if (id === 'charge') hint = '通常威力２倍';
    if (id === 'recover') hint = 'HP＋18　−2';
    if (id === 'quick') hint = 'ゲージ半分　−1';
    if (id === 'pierce') hint = '装甲無視　−2';
    return { ...c, id, opts, targetKind:c.target, target, label, hint:reason || hint, reason, key:Commands.shortcut(u,id)?.toLowerCase() };
  }
  function commands(u) {
    return Commands.layout(u).map(id=>describe(u,id));
  }
  function aimed(u,items=commands(u)) {
    // A queued single-target command owns the cursor until it resolves.
    const queued = items.find(c => c.id === u.queue?.command && single(c));
    const pointed = items.find(c => c.key === view?.hoverKey() && single(c));
    const act = items.find(c => c.id === 'act') || items.find(single);
    const preview = items.find(c => c.id === u.preview && single(c));
    const multi = items.find(c => single(c) && c.opts.length > 1);
    return queued || pointed || (preview?.opts.length > 1 && preview) || multi ||
      (preview?.opts.length && preview) || (act?.opts.length && act) ||
      items.find(c => single(c) && c.opts.length) || act || null;
  }
  function cycle(dir) {
    const u = current(), c = aimed(u);
    if (!c || c.opts.length < 2) return say('切り替えられる対象がありません。');
    const t = c.opts[(c.opts.indexOf(c.target) + dir + c.opts.length) % c.opts.length];
    u.target = t.id;
    u.preview = c.id;
    if (u.queue?.command === c.id) {
      u.queue.target = t.id;
      u.queue.label = t.label || c.name;
    }
  }
  function cancel(u) {
    u.queue = null;
    u.preview = 'act';
  }
  function reslot(u,list) {
    // A queued command belongs to its original slot, even if another row is visible.
    if (u.queue && u.queue.bank === Commands.bank(u)) {
      const index = list.indexOf(u.queue.command);
      if (index < 0) {
        cancel(u);
        if (fight) say('外した技の予約を取り消した。');
      } else u.queue.key = Commands.keys[index];
    }
    if (!list.includes(u.preview)) u.preview = 'act';
  }
  function request(u,command,source='input',targetId) {
    const c = describe(u,command);
    u.preview = command;
    if (!u.hp || c.reason) {
      if (c.reason) say(c.name + '　' + c.reason + (c.opts.length || !c.range ? '' : '（半径' + c.range + '）'));
      return;
    }
    const target = targetId == null ? c.target : c.opts.find(t=>t.id===targetId);
    if (!target) return;
    u.queue = { command, bank:Commands.bank(u), key:c.key, target:single(c)?target.id:null, label:target.label || c.name, source };
    if (source === 'input' && u === current()) fight.pin = true;
    if (u.ready !== null && !fight.action && !(u.bound>fight.time)) execute(u);
  }
  function valid(u) {
    const r = u.queue;
    if (!r || !Commands.layout(u,r.bank)?.includes(r.command)) return false;
    const c = describe(u,r.command);
    return !c.reason && (!single(c) || c.opts.some(t=>t.id===r.target));
  }
  // Only CPU orders move a protector automatically. Walk through the same
  // terrain grid as player input. The actual position at launch still decides.
  function seekLine(u){
    const f=fight,a=f.aim;
    if(!a||a.heavy||a.smash||a.slot===u.slot){u.path=[];return;}
    const from=enemyAt(a.enemy),to=f.units[a.slot];
    if(!from||!to?.hp||AttackLine.cross(from,to,u,AttackLine.radius(u))){
      u.path=[];return;
    }
    if(u.repath>f.time)return;
    u.repath=f.time+180;
    // Search for the first reachable guard position along the whole
    // segment, including the banks when the middle crosses deep water.
    u.path=routeFor(u,to,0,p=>AttackLine.cross(from,to,p,AttackLine.radius(u)));
  }
  function autoMove(u) {
    const items = commands(u), h = fight.units[0];
    const usable = id => items.find(c=>c.id===id && !c.reason);
    const skill = usable('skill');
    if(u.cover)return;
    if (u.role === 'giant' && h.hp <= 18 && usable('item')) return request(u,'item','cpu');
    if (u.role === 'friend' && skill && skill.targetKind !== 'enemy') {
      const kind = residents[u.id].skill;
      if ((kind === 0 && h.hp <= h.max-12) || (kind === 2 && !h.shield) || (kind === 3 && h.mp<=3))
        return request(u,'skill','cpu');
    }
    if (u.hp<=u.max-18 && usable('recover')) return request(u,'recover','cpu');
    const attacks = items.filter(c=>single(c) && !c.reason);
    if (usable('charge') && Commands.shortcut(u,'act') && !attacks.some(c=>c.id==='act' && c.opts.some(t=>!t.type)))
      return request(u,'charge','cpu');
    const order=u.charged?['act','skill','pierce','quick','throw']:['skill','pierce','quick','act','throw'];
    for (const id of order) {
      const hit = attacks.find(c=>c.id===id)?.opts.find(t=>!t.type);
      if (hit) return request(u,id,'cpu',hit.id);
    }
    if (usable('sweep')) return request(u,'sweep','cpu');
    if (usable('guard') && !usable('act') && u.mp < 3) return request(u,'guard','cpu');
    if (!u.path.length) {
      const nearest = enemies().sort((a,b)=>dist(u,a)-dist(u,b))[0];
      if (nearest) u.path = routeFor(u,nearest,Commands.shortcut(u,'act') ? Math.max(80, Weapons.get(u).range-30) : 160);
    }
  }
  function damage(n, source, target = enemies()[0], pierce = false) {
    const f = fight;
    if (!n || !target) return;
    if (f.ridge) {
      const adjusted = MountainCombat.mitigate(f,target,source,n);
      n = pierce ? Math.max(n,adjusted) : adjusted;
    }
    f.flinch = f.time + 185;
    f.struck = target.slot;
    fx(target, '−' + n, '#ffe38d', 92);
    if (wet()) {
      fx(target, '全回復', '#80ffcf', 124);
      say('湯で全回復！　西の旗か東の輸送船を「たたかう」で操作。', 3300);
    } else {
      const actual = Math.min(target.hp,n);
      source.dealt += actual;
      EnemyGroup.adjust(f,target.slot,-actual);
      if (f.aim && f.aim.enemy === target.slot && target.hp === actual) {
        f.aim = null;
        f.cast = 0;
      }
      if(f.ridge)MountainCombat.hit(f,target,ridgeAPI);
      if (f.id === 'slime' && !f.released) {
        f.released = true;
        f.cast = f.period - 2800;
        f.aim = {slot:0, heavy:false, enemy:-1};
        say('澪が離れた！　スライムが膨らんだ。' + (Commands.shortcut(source,'guard') ? Commands.shortcut(source,'guard') + ' で防御！' : 'Space で防御を装備！'), 2700);
      }
    }
  }
  function applyObject(o, u) {
    let f = fight;
    o.spent = true;
    if (o.type==='ridge')return MountainCombat.use(f,o,u,ridgeAPI);
    if (o.type === 'heal') {
      for (const t of f.units)
        if (t.hp) {
          t.hp = Math.min(t.max, t.hp + 20);
          fx(t, '手当て', '#82ffb5');
        }
    } else if (o.type === 'throw') {
      BattleSound.swing(u, {projectile:true});
      BattleSound.effect('wood');
      damage(17, u);
    } else if (o.type === 'stun') {
      f.cast = -1300;
      f.aim = null;
      fx(f.enemy, '足止め', '#a7efff');
      damage(8, u);
    } else if (o.type === 'drain') {
      const q = S.mio.run;
      q.route = S.mio.route = o.id === 'west' ? 'call' : 'push';
      globalThis.FieldSound?.action('plug');
      q.dry = true;
      q.step = 'dry';
      for (const a of f.props) if (a.type === 'drain') a.spent = true;
      const mark=SpringStage.dryGiant;
      f.enemy = { x:(mark.x-f.cam.x)*f.cam.sx, y:(mark.y-f.cam.y)*f.cam.sy };
      f.cast = f.period - 2650;
      BattleSound.enemy(f, -1, 'cry');
      f.aim = { x: u.x, y: u.y, r: 91, slot: 0, smash: true };
      view.change();
      say('澪「抜けた！　拳が来るわよ、よけて！」', 2800);
    }
  }

  function execute(u) {
    const f = fight, r = u.queue, id = r.command, h = f.units[0];
    if (!valid(u)) {
      cancel(u);
      say(u.name + 'の予約を解除。ゲージはそのまま。');
      return;
    }
    const c = describe(u,id);
    const target = c.opts.find(t=>t.id===r.target);
    const main = u.role === 'hero', giant = u.role === 'giant';
    cancel(u);
    u.last = { ...r, time:f.time };
    u.actions++;
    u.fill = 0;
    u.ready = null;
    u.mp -= c.cost || 0;
    const base = Commands.power(u);
    let hit = 0;
    say(u.name + '　' + r.label, 1400);
    if (main) u.form = {claw:'yCrab',cannon:'yFish'}[id] || f.episode?.form || null;
    if (id==='claw' || id==='cannon' || id==='tsubame') {
      hit = id==='claw' ? base+6 : id==='cannon' ? base+12 : base*2+4;
    } else if (target?.type) applyObject(target,u);
    else if (id === 'guard') {
      u.guard = true;
      u.mp += 2;
      fx(u,'防御','#9ff9ff');
    } else if (id === 'dodge') {
      u.evasion = 75;
      fx(u,'回避率 75％','#96ffee');
    } else if (id === 'charge') {
      u.charged = true;
      fx(u,'力ため','#ffe487');
      BattleSound.effect('sweep',.22,.75);
    } else if (id === 'recover') {
      const gain = Math.min(18,u.max-u.hp);
      u.hp += gain;
      fx(u,'深呼吸 ＋'+gain,'#9dffce');
      BattleSound.effect('swing',.16,.68);
    } else if (id === 'quick') {
      hit = Math.ceil(base*.75);
      u.fill = .5;
    } else if (id === 'pierce') hit = Math.ceil(base*1.25);
    else if (id === 'throw') hit = 10;
    else if (id === 'sweep') {
      BattleSound.swing(u, {weapon:'broom'});
      BattleSound.effect('hit');
      f.fx.push({burst:true,x:u.x,y:u.y,r:c.range,born:f.time});
      for (const t of c.opts) damage(12,u,t);
    } else if (c.cover) {
      u.cover=r.source;
      if(u.cover==='cpu')u.path=[];
      fx(u,'かばう','#8df7fd');
      say(u.name+'　敵と味方の間に入ると通常攻撃を弾く。',1500);
    } else if (id === 'item') {
      const gain = Milk.amount(u.hp,u.max);
      f.drink--;
      u.hp += gain;
      fx(u,'牛乳 ＋'+gain,'#85ffc0');
    } else if (id === 'act' && WeaponCatalog.support.has(Weapons.get(u).id)) {
      // A self-targeted tool has no enemy segment, damage or charge consumption.
      const a=f.action={slot:u.slot,victim:null,amount:0,elapsed:0,struck:false,
        weapon:Weapons.get(u).id,targetX:u.x,targetY:u.y};
      AttackArt.attach(a,u,f,a.weapon);
      a.sign=f.enemy.x<u.x?-1:1;
    } else if (id === 'act') {
      hit = u.charged ? base*2 : base;
      u.charged = false;
      u.mp += WeaponRules.of(Weapons.get(u).id).gain;
    } else if (id === 'skill') {
      const skill = u.role === 'friend' ? residents[u.id].skill : null;
      if(u.role==='guest') hit=base+10;
      else if (main || giant) hit = giant ? 22 : !f.practice && !S.mio.fused ? base + 7 : 2 * base + 4;
      else if (skill === 0) {
        h.hp = Math.min(h.max,h.hp + 16);
        fx(h,'手当て ＋16','#a3ffb1');
      } else if (skill === 1) hit = 20;
      else if (skill === 2) {
        for (const t of c.opts) t.shield = true;
        fx(u,'受け流し','#79ecff');
      } else {
        h.mp = Math.min(6,h.mp+3);
        fx(h,'気合 ＋3','#aad9ff');
      }
    }
    u.mp = Math.min(6,u.mp);
    if (hit) {
      u.dir = direction(target.x-u.x,target.y-u.y);
      lunge(u.slot, target.slot, hit, id==='skill');
      if (id === 'quick' || id === 'pierce') {
        // Close techniques use the actor's own strike, with no weapon splash or projectile.
        f.action.quick = id==='quick';
        f.action.pierce = f.action.heavy = id === 'pierce';
        const equipped=Weapons.get(u).id;
        // Snapshot the appearance separately from normal-attack effects.
        // Ranged gear is put away for close techniques.
        f.action.hand=WeaponRules.of(equipped).flight||WeaponCatalog.support.has(equipped)?null:equipped;
        AttackArt.attach(f.action,u,f,f.action.hand,id==='quick'?1000:2000);
        if (f.action.quick && f.action.pose==null) f.action.contact=Math.round(f.action.contact*.65);
      }
      if (id === 'throw') f.action.projectile = true;
      if (id === 'claw') Object.assign(f.action,{weapon:'wrench',claw:true});
      if (id === 'cannon') Object.assign(f.action,{weapon:'fire',beam:true,projectile:true,contact:360});
      if (id === 'tsubame') Object.assign(f.action,{kick:true,heavy:true});
      if (id === 'act') {
        const a = f.action;
        a.weapon = Weapons.get(u).id;
        if (hit!==base) a.splashBase = base;
        AttackArt.attach(a,u,f,a.weapon);
        if (a.pose!=null) {
          const move=AttackArt.details(u,a.weapon).move;
          say(u.name+'　'+move,1400);
        }
        const {flight}=WeaponRules.of(a.weapon);
        if(flight && a.pose==null)Object.assign(a,{projectile:true,contact:flight});
      }
    }
    if (!f.units[0].hp) return end('lost');
    if (!f.hp) return end('won');
    if (f.focus === u.slot) {
      f.pin = c.cover && r.source==='input';
      assign();
    }
    if (f.story || f.episode) {
      if(f.story)S.drinks = f.drink;
      save();
    }
  }
  // Battle coordinates stay authoritative for field commands and for saves. The
  // renderer interpolates a lunge, while every hit resolves once at contact.
  const enemyAt = slot => EnemyGroup.at(fight,slot);
  function lunge(slot, victim, amount, heavy, counter = false) {
    const f = fight, from = slot < 0 ? enemyAt(slot) : f.units[slot];
    const target = slot < 0 ? f.units[victim] : enemyAt(victim);
    // Movement stops throughout contact. Freeze the SAME segment as the
    // telegraph, keeping the original victim for saves and result accounting.
    const intercept=slot<0&&!heavy?AttackLine.first(f,from,target):null;
    const to=intercept||target;
    const len = Math.max(1, dist(from, to));
    const gap = f.id === 'giant' ? 86 : f.index === 3 ? 64 : 39;
    const stop = Math.max(.35, 1 - gap / len);
    const dx = (to.x - from.x) * stop, dy = (to.y - from.y) * stop;
    const contact = Math.round(clamp(90 + len * .19, 112, 242));
    f.action = {
      slot, victim, amount, heavy, counter, dx, dy, contact, elapsed: 0,
      hold: heavy ? 106 : 72, back: 174, struck: false,
      targetX: to.x, targetY: to.y, intercept,
    };
  }
  function animate(ms) {
    const f = fight, a = f.action;
    // Trigger at execution, after the weapon/projectile is known. Resuming
    // an in-flight or already-struck attack must not replay its audio.
    if (!a.elapsed) {
      if (a.slot < 0) {
        BattleSound.enemy(f, a.slot, 'effort', a.heavy);
        BattleSound.enemy(f, a.slot, 'launch', a.heavy);
      } else if (a.pose==null) BattleSound.swing(f.units[a.slot], a);
    }
    // Allow the wind-up to play before the swing. Test the crossing once,
    // including after resuming a save in the middle of an attack.
    const swingAt=a.launch??(a.contact-150);
    if (a.pose!=null && a.elapsed<swingAt && a.elapsed+ms>=swingAt)
      BattleSound.swing(f.units[a.slot],a);
    a.elapsed += ms;
    // A multi-hit action owns a cursor; advancing a saved frame cannot repeat old contacts.
    if (!a.struck && a.elapsed >= a.contact) {
      a.struck = true;
      if(a.intercept){
        const guard=f.units[a.intercept.slot];
        guard.cover=null;
        guard.path=[];
        if(f.focus===guard.slot&&!guard.queue)f.pin=false;
        BattleSound.impact(a,true);
        f.fx.push({deflect:true,x:a.targetX,y:a.targetY-38,born:f.time});
        fx(guard,'弾いた！','#94fff4',108);
        say(guard.name+'が'+f.units[a.victim].name+'への攻撃を弾いた！',1350);
        f.turn++;
      }else if (a.slot < 0) {
        f.fx.push({impact:true,x:a.targetX,y:a.targetY-38,born:f.time,heavy:a.heavy,enemy:true});
        const target = f.units[a.victim];
        a.riposte = target.guard && a.heavy;
        if (!a.heavy && target.evasion && Math.random()*100 < target.evasion) {
          fx(target,'ミス！','#94ffe5');
          say(target.name + 'が攻撃をかわした！');
        } else {
          if (target.guard || target.shield) BattleSound.impact(a, true);
          else BattleSound.enemy(f, a.slot, 'impact', a.heavy);
          if (f.ridge) MountainCombat.contact(f,a,target,ridgeAPI);
          else hurt(target, a.amount, a.heavy, false);
        }
        if (!a.heavy) target.evasion = 0;
        f.turn++;
      } else {
        // The two transformations use a weapon ID as an audiovisual cue.
        // Only a normal attack inherits its weapon's combat data.
        const rule=a.claw||a.beam?null:WeaponRules.of(a.weapon);
        if(WeaponCatalog.support.has(a.weapon)){
          const source=f.units[a.slot];
          if(a.weapon==='belt')source.charged=true;
          else if(a.weapon==='beads')source.mp=Math.min(6,source.mp+2);
          else source.shield=true;
          f.fx.push({burst:true,x:source.x,y:source.y,r:65,born:f.time,activation:true});
          fx(source,a.weapon==='belt'?'変身・力ため':a.weapon==='beads'?'気合 ＋2':'受け流し','#a1f1ff');
          BattleSound.effect('guard');
        }else{
          f.fx.push({impact:true,x:a.impactX??a.targetX,y:a.impactY??(a.targetY-38),
            born:f.time,heavy:a.heavy,enemy:false,sign:a.sign,quick:a.quick,pierce:a.pierce,
            hand:a.weapon||a.hand});
          const source = f.units[a.slot], all = enemies(), target = all.find(t=>t.slot===a.victim);
          const radius=rule?.radius;
          if (target) {
            BattleSound.impact(a);
            damage(WeaponRules.amount(a.amount,rule,target),source,target,a.pierce||a.claw||rule?.ignoreArmor);
            if(rule && WeaponCatalog.trial(a.weapon))MotionEffects.react(f,a,source,target);
          }
          if (target && a.claw && f.aim?.enemy===target.slot && !f.aim.smash && !f.ridge) {
            f.aim=null;
            f.cast=0;
            fx(target,'挟み止め','#9af2ed');
          }
          if (target && a.beam) {
            const dx=target.x-source.x,dy=target.y-source.y;
            const length=Math.hypot(dx,dy)||1;
            for(const other of all){
              if(other===target)continue;
              const x=other.x-source.x,y=other.y-source.y;
              const along=(dx*x+dy*y)/length;
              if(along>0 && along<=560 && Math.abs(dx*y-dy*x)/length<=38) {
                damage(a.amount,source,other);
                f.fx.push({impact:true,x:other.x,y:other.y-38,born:f.time,heavy:true});
              }
            }
          } else if (target && radius) {
            f.fx.push({burst:true, weapon:a.weapon, x:target.x,y:target.y,r:radius,born:f.time});
            const splash=Math.ceil((a.splashBase??a.amount)*rule.splash);
            for (const other of all) if (other!==target && dist(other,target)<=radius)
              damage(WeaponRules.amount(splash,rule,other),source,other,rule.ignoreArmor);
          }
        }
      }
    }
    if(a.pull && !a.pulled && a.elapsed>=a.pull){
      // The cup seals first. The target follows the second pull, not the initial contact.
      a.pulled=true;
      const source=f.units[a.slot],target=enemies().find(e=>e.slot===a.victim);
      if(target){
        const foe=EnemyGroup.at(f,a.victim),r=Math.hypot(source.x-target.x,source.y-target.y)||1;
        const distance=Math.min(35,Math.max(0,r-67));
        foe.x+=(source.x-target.x)*distance/r;
        foe.y+=(source.y-target.y)*distance/r;
      }
    }
    if(a.hits && a.struck){
      a.nextHit??=1;
      while(a.nextHit<a.hits.length && a.elapsed>=a.hits[a.nextHit]){
        const t=enemies().find(t=>t.slot===a.victim),rule=WeaponRules.of(a.weapon);
        ++a.nextHit;
        if(!t)continue;
        const heavy=a.weapon==='echoBat';
        const n=heavy?a.amount:Math.ceil((a.splashBase??a.amount)/2);
        damage(WeaponRules.amount(n,rule,t),f.units[a.slot],t);
        f.fx.push({impact:true,x:t.x,y:t.y-38,sign:a.sign,born:f.time,hand:a.weapon,heavy});
        BattleSound.impact(a);
      }
    }
    if (a.elapsed < a.contact + a.hold + a.back) return;
    f.action = null;
    if (!f.units[0].hp) return end('lost');
    if (!f.hp) return end('won');
    if (f.leaving) return end('fled');
    if (a.riposte && f.units[a.victim].hp) {
      const u = f.units[a.victim];
      const attacker = enemyAt(a.slot);
      u.dir = direction(attacker.x - u.x, attacker.y - u.y);
      fx(u, '反撃！', '#fff4a9', 108);
      say(u.name + '　反撃！', 1400);
      lunge(u.slot, a.slot, 16, true, true);
    }
    if (f.story || f.episode) save();
  }
  function hurt(u, amount, heavy, smash) {
    const f = fight;
    let n = amount;
    if (u.shield) {
      n = Math.floor(n / 2);
      u.shield = false;
    }
    if (u.guard) {
      n = heavy ? 0 : Math.floor(n / 4);
      u.guard = false;
    }
    if (!u.slot && f.shoulder && !f.rescued && u.hp <= n) {
      f.rescued = true;
      n = 0;
      fx(u, '巨人が守った！', '#ffdf77', 117);
    }
    u.taken += Math.min(u.hp, n);
    u.hp = Math.max(0, u.hp - n);
    u.blink = f.time + 195;
    u.hits++;
    fx(u, n ? '−' + n : '防いだ！', n ? '#ff9c98' : '#a9efff');
    say(smash ? '巨人の拳が直撃！　' + n + 'ダメージ。'
      : u.name + '　' + (n ? n + 'ダメージ' : '攻撃を防いだ！'));
    if (!u.hp) {
      u.cover=null;
      cancel(u);
      u.ready = null;
      u.path = [];
      if (u.slot && u.slot === f.focus) {
        f.pin = false;
        assign();
      }
    }
  }
  function enemy() {
    const f = fight, heavy = f.turn % 3 === 0;
    if (!f.aim && f.cast >= f.period - (heavy ? 1950 : 1450)) {
      const list = f.units.filter((u) => u.hp > 0 && !(u.swallowed>f.time));
      // A target slot follows the fighter. Only the scripted smash locks a floor tile.
      const alive = enemies();
      const attacker = alive[(f.turn - 1) % alive.length];
      const victim=(f.ridge && attacker.species===10 && list.find(u=>u.slot)) || list[(f.turn-1)%list.length];
      f.aim = { enemy:attacker.slot, slot:victim.slot, heavy };
    }
    if (f.cast < f.period) return;
    const a = f.aim;
    f.cast = 0;
    f.aim = null;
    if (a.smash) {
      BattleSound.enemy(f, -1, 'impact', true);
      f.turn++;
      f.fx.push({ burst: true, x: a.x, y: a.y, r: a.r, born: f.time });
      const u = f.units[a.slot];
      if (dist(u, a) > a.r) {
        say('澪「よけた！　もう傷が塞がってないわ！」', 2600);
        fx(u, '回避', '#97fff2');
      } else {
        hurt(u, 12, false, true);
        if (!u.hp) return end('lost');
      }
      return;
    }
    const target = f.units[a.slot];
    const attacker = enemies().find(t=>t.slot===a.enemy) || enemies()[0];
    if(f.ridge)return MountainCombat.attack(f,attacker,target,a,ridgeAPI);
    const power=attacker.damage ?? f.damage;
    say(attacker.name + '　' + (a.heavy ? attacker.move || f.move : '攻撃') + ' → ' + target.name, 1100);
    lunge(attacker.slot, target.slot, a.heavy ? power * 2 + 4 : power, a.heavy);
    if (a.heavy && attacker.slot === -1 && ['boss','alien','invader'].includes(f.id)) {
      Object.assign(f.action,{ special:f.id, contact:420, back:100 });
    }
  }

  const ridgeAPI={spot,fx,hurt,enemies,say,damage,lunge,reinforce};
  function step(ms) {
    const f = fight;
    if (!f || dialog) return;
    f.time += ms;
    f.fx = f.fx.filter((x) => f.time - x.born < 940);
    if (f.action) return animate(ms);
    if(f.demo&&f.units.every(u=>!u.actions&&!u.queue)&&current().id===f.demo.id)return;
    if(f.ridge){
      MountainCombat.tick(f,ridgeAPI);
      if(!f.units[0].hp)return end('lost');
      if(!f.hp)return end('won');
    }
    f.cast += ms;
    for (const u of f.units) {
      if (!u.hp || u.bound>f.time) continue;
      if(u.cover==='cpu'&&isAuto(u))seekLine(u);
      walk(u, ms);
      if (u.queue && !valid(u)) {
        cancel(u);
        say('対象が範囲外か使用済みのため予約を取り消した。');
      }
      if (u.ready === null) {
        const left = (1 - u.fill) * u.ms;
        u.fill = Math.min(1, u.fill + ms / u.ms);
        if (left <= ms + 0.000001) {
          u.fill = 1;
          u.ready = f.time - ms + left;
        }
      }
    }
    // Commit an enemy action that has crossed the threshold before another
    // ready fighter starts. Contact and return pause all combat gauges equally.
    if (f.cast >= f.period) return enemy();
    assign();
    for (const u of waiting()) {
      if (u.queue) execute(u);
      else if (isAuto(u)) autoMove(u);
      if (fight !== f || dialog || f.action) return;
    }
    enemy();
    if (fight !== f || dialog) return;
    if ((f.story || f.episode) && f.time - lastSave > 840) {
      lastSave = f.time;
      save();
    }
  }
  function tick(dt) {
    if (!fight || dialog || StatusMenu.open() || document.hidden) return;
    let n = Math.min(100, dt);
    while (fight && n > 0) {
      step(Math.min(20, n));
      n -= 20;
    }
    if (fight) render();
  }
  function showResult(d) {
    const result = d.result, won = result === 'won';
    const reward = d.practice ? '模擬戦のため本編への影響はありません。'
      : result === 'lost' ? '倒れてしまった。再挑戦すると体力が回復する。'
      : result === 'fled' ? '戦闘から離脱した。報酬はありません。'
      : d.episode ? (d.episode.summary || (d.escorts.length?'敵を全員退けた。':d.name+'を退けた。'))
      : d.id === 'tanuki' ? '桜色の手ぬぐいを取り戻した。'
      : d.id === 'giant' ? '巨人の動きが止まった。'
      : d.id === 'invader' ? '男の子を襲った宇宙人を倒した。'
      : d.id === 'slime' ? '澪を助け出した。　Space → 武器で、武器の購入と装備ができます。'
      : d.ridge ? (d.escorts.length?'敵を全滅させた。':d.name+'を倒した。')+'　＋'+d.reward+'円'+(d.stolen?'　盗まれた小銭を取り戻した。':'')
      : '警備機を倒した。　＋30円';
    Music.result(won);
    modal({
      kind: 'done', report: reportCard(d, result, reward), title: result, sub: '',
      rows: d.practice ? [['again', 'もう一度'], ['exit', d.demo?'図鑑に戻る':'本編に戻る']]
        : d.episode && !won ? [['finish','再挑戦'],['suspend',d.episode.preview?'場面一覧へ':'中断する']]
        : [['finish', result === 'lost' ? '再挑戦へ　A' : result === 'fled' && EventPlay.duel ? '場面一覧へ　A' : 'つづける　A']],
    });
  }
  function end(result) {
    const d = fight;
    if (!d) return;
    if (result !== 'exit' && (d.practice || d.story || d.episode || EventPlay.duel)) {
      if (d.result) return;
      d.result = result;
      if(d.episode && result==='won'){
        const ids=d.units.filter(u=>u.role!=='guest').map(u=>u.id);
        d.growth=d.episode.preview?[]:Growth.plan(ids,Growth.reward(d));
      }
      if (d.story || d.episode) save();
      return showResult(d);
    }
    leave(result);
  }
  let restarting=false;
  function leave(result) {
    const d = fight;
    fight = null;
    held = {};
    dialog = null;
    view.destroy();
    view = null;
    if(d.demo && result==='exit' && !restarting){
      location.replace('./motion.html#'+String(d.demo.actor).padStart(2,'0')+'/act/'+d.demo.weapon);
      return;
    }
    if (d.practice) {
      Music.field();
      lock = MioField.active();
      return;
    }
    if(d.episode){
      if(d.episode.preview)auto=d.episode.auto;
      return Akane.finishBattle(d,result);
    }
    if (EventPlay.duel) return EventPlay.send(result==='won'?'won':result==='lost'?'retry':'back');
    const hero = d.units[0];
    S.drinks = d.drink;
    if (d.story) {
      const c = d.cam, x = hero.x / c.sx + c.x, y = hero.y / c.sy + c.y;
      if (MioField.pass(x, y)) Object.assign(S.mio.run, { x, y, dir: hero.dir });
      Music.field();
      return MioField.combatEnd(d, result);
    }
    S.hp = hero.hp;
    S.mp = hero.mp;
    Music.result(result === 'won');
    if (result === 'won') return victory(d);
    if (result === 'fled') {
      save();
      return townReport(d, result, '戦闘から離脱した。報酬はありません。', [['戻る　A', closePanel]]);
    }
    S.hp = maxHP();
    S.mp = 6;
    S.x = 727;
    S.y = 610;
    S.area = 0;
    refresh();
    townReport(d, result, '噴水前で住人に助けられ、HPと気合が全快した。', [
      ['もう一度挑む', () => go(d.index === 3 ? gates[5] : places[d.index])],
      ['戻る', closePanel],
    ]);
  }

  function modal(data = null) {
    held = {};
    dialog = data;
    if (dialog)
      dialog.cursor = Math.max(
        0,
        dialog.rows.findIndex((r) => !r[3]),
      );
    render();
  }
  function canFlee() {
    return !fight.episode && (!fight.story || Mountain.has(S.mio.run.map));
  }
  function pause() {
    const rows = [
      ['resume', '戦いに戻る'],
      ['mode', '仲間　' + modeName() + '　切替'],
    ];
    if(fight.episode)rows.push(['suspend',fight.episode.preview?'場面一覧へ':'中断する']);
    if (fight.practice) rows.push(['again', '最初から練習'], ['exit', fight.demo?'図鑑に戻る':'本編に戻る']);
    else if (canFlee() && !fight.action) rows.push(['flee', 'にげる']);
    modal({
      kind: 'pause',
      title: '戦闘設定',
      rows,
      sub: '「かばう」は敵と味方の間で通常攻撃を一度弾く。Ｘで構えを解く。<br>矢印・地面を押して移動。Ａ・Ｓ・Ｄ・Ｆで行動、Ｘで予約取消。<br>「たたかう」で攻撃・仕掛けの操作。Ｗ・Ｅで対象を変更。<br>通常攻撃は移動ではかわせません。「身かわし」で回避率が上がります。赤い円の地点攻撃は範囲の外へ。<br>１〜４で交代。Ｇで次のスロットへ。Space で技を入れ替え。'
    });
  }
  function option(i) {
    const row = dialog?.rows[i];
    if (!row || row[3]) return;
    const k = row[0];
    if (k === 'suspend') return leave('suspend');
    if (k === 'finish') return leave(fight.result);
    if (k === 'mode') { mode(); return pause(); }
    modal();
    if (k === 'again') { restarting=true;try{end('exit')}finally{restarting=false}return practice(); }
    if (k === 'exit') return end('exit');
    if (k === 'flee') return end('fled');
  }
  function manual(i) {
    const a = fight.units[i];
    if (!a?.hp) return;
    if (a.queue?.source === 'cpu') cancel(a);
    if(a.cover==='cpu'){a.cover='input';a.path=[];}
    focus(i, true);
    say(a.name + 'を操作中。' + (auto && i ? '１回行動するとオートに戻ります。' : ''));
  }
  function input(k) {
    if (!fight || StatusMenu.open()) return;
    if (k===' ') return StatusMenu.show();
    if (dialog) {
      if (k === 'Escape' || k === 's' || k === 'x' || k === 'p') return dialog.kind === 'done' ? (fight.practice ? end('exit') : leave(fight.result)) : modal();
      if (k === 'a' || k === 'Enter' || k === 'z') return option(dialog.cursor);
      if (k.startsWith('Arrow')) {
        const n = dialog.rows.length,
          step = ['ArrowLeft', 'ArrowUp'].includes(k) ? -1 : 1;
        do {
          dialog.cursor = (dialog.cursor + n + step) % n;
        } while (dialog.rows[dialog.cursor][3]);
        render();
      }
      return;
    }
    if (k === 'p' || k === 'Escape') return pause();
    if (k === 'm') return mode();
    if (k === 'r' && canFlee() && fight.action && !fight.practice) {
      fight.leaving = true;
      return say('攻撃が終わったら離脱します。', 1000);
    }
    if (k === 'r') return fight.practice ? end('exit') : canFlee() ? end('fled') : pause();
    if (['1', '2', '3', '4'].includes(k)) manual(Number(k) - 1);
    else if (k === 'g') Commands.switchTo(current());
    else if (k === 'w' || k === 'e') cycle(k === 'w' ? -1 : 1);
    else if (seq.includes(k)) request(current(), Commands.layout(current())[seq.indexOf(k)]);
    else if (k === 'x') {
      const a = current();
      cancel(a);
      a.path = [];
      if(a.cover){
        a.cover=null;fight.pin=false;assign();
        say('かばう構えを解いた。');
      }else say('予約と移動を取り消した。');
    }
    if (fight) render();
  }
  function key(k, down, repeat) {
    if (!down) {
      delete held[k];
      return;
    }
    if (repeat) return;
    if (!dialog && (k.startsWith('Arrow') || k === 'Shift')) {
      held[k] = true;
      if (k !== 'Shift') {
        const a = current();
        a.path = [];
      }
    } else input(k);
  }
  function point(x, y) {
    if (!fight || dialog || StatusMenu.open()) return;
    held = {};
    const u = current(),
      obj = fight.props.find(o => !o.spent && (o.id === 'disk'
        ? Math.abs(x-o.x) < 67 && y >= o.y-69 && y <= o.y+21
        : Math.hypot(x - o.x, y - o.y + 12) < 32));
    const a = auto && !u.slot && fight.units.slice(1).find((t) => t.hp && Math.hypot(t.x - x, t.y - 26 - y) < 32);
    const foe = enemies().find(t => {
      const dx = Math.abs(t.x-x), dy = t.y-y;
      if (t.slot === -1 && fight.id === 'giant') return dx < 82 && dy >= -14 && dy < 163;
      if (t.slot === -1 && fight.id === 'boss') return dx < 122 && dy >= -37 && dy < 131;
      return Math.hypot(dx,dy-24) < 58 || (dx < 44 && dy >= 0 && dy < 98);
    });
    const dest = obj || foe || a || { x, y };
    if (obj || foe) { u.target = dest.id; u.preview = 'act'; }
    if (obj && !Commands.shortcut(u,'act')) say('Space で「たたかう」を装備すると操作できます。');
    u.path = routeFor(u, dest, obj ? obj.range * 0.67 : foe ? 126 : a ? 78 : 4);
    render();
  }
  function blur() {
    held = {};
    if (fight && !dialog && !StatusMenu.open()) pause();
  }
  function render() {
    if (!view || !fight) return;
    const items = commands(current());
    view.draw({
      auto,
      dialog,
      commands: items,
      picker: aimed(current(),items),
      enemies: enemies(),
      waiting: waiting().map((u) => u.slot),
      wet: wet(),
      canFlee: canFlee(),
    });
  }
  function reset() {
    BattleSound.stop();
    view?.destroy();
    view = fight = dialog = grid = null;
    held = {};
    Music.result(false);
  }
  return { reset, story, town, episode, practice, enemies, modeName, mode, tick, key, point, option, input, blur,
    reslot, refresh:render, release:()=>{held={};} };
})();
function reportCard(d, result, reward) {
  const heading = { won: '勝利', lost: '敗北', fled: '離脱' }[result];
  const rows = d.units.map(u => `<div class="score-row"><b>${u.name}</b><span>${u.hp} / ${u.max}</span><span>${u.actions}</span><span>${u.dealt}</span><span>${u.taken}</span></div>`).join('');
  return `<div class="score" data-outcome="${result}">
    <div class="score-title"><small>${d.practice ? '模擬戦' : '戦闘結果'}</small><strong>${heading}</strong><span>${d.name}${d.escorts.length?'　計'+(1+d.escorts.length)+'体':''}</span></div>
    <div class="score-row score-legend"><span>仲間</span><span>残り HP</span><span>行動</span><span>与ダメージ</span><span>被ダメージ</span></div>
    ${rows}${result==="won"?Growth.report(d):""}<div class="score-reward">${reward}</div>
  </div>`;
}
function townReport(d, result, reward, options) {
  panel('<section class="panel score-card">' + reportCard(d, result, reward) + '@options</section>',
    options, closePanel, 'battle-window');
}

function victory(d) {
  const index = d.index;
  const f = foes[index],
    first = !S.wins[index],
    members = d.units.filter(u => u.role === 'friend' && !(S.mio.hill && u.id === 0)).map(u => u.id);
  const list = finishTarget(f.key),
    newBonds = members.filter(id => !S.bonds[id]);
  S.coins += 60;
  S.wins[index]++;
  d.growth = Growth.plan(d.units.filter(u=>u.role!=='guest').map(u=>u.id), Growth.reward(d));
  Growth.award(d.growth);
  fight = null;
  for (const id of members) S.bonds[id]++;
  if (index === 3) {
    S.hp = maxHP();
    S.mp = 6;
  }
  refresh();
  const opts = [];
  if (index === 3)
    opts.push([
      'ひなた湯へ',
      () => {
        closePanel();
        moveArea(6);
      },
      'primary',
    ]);
  if (list.length) opts.push([list[0].first + 'に報告する', () => follow(list[0].id), 'primary']);
  if (newBonds.length === 1) {
    const id = newBonds[0];
    opts.push([residents[id].first + 'と二人で過ごす', () => date(id)]);
  } else if (newBonds.length > 1) {
    opts.push(['二人で過ごす', () => dialog('二人で過ごす', '誰を誘いますか？',
      [...newBonds.map(id => [residents[id].name, () => date(id)]), ['戻る', closePanel]])]);
  }
  opts.push(['戻る', closePanel]);
  const msg =
    (first ? f.clue : '無事に追い払った。') +
    '<br><b>＋60円' +
    (first ? '　' + f.loot + 'を取り戻した！' : '') +
    '</b>' +
    (list.length ? '<br>報告できる相手　' + list.map((r) => r.first).join('、') : '') +
    (newBonds.length ? '<br>二人で過ごせる相手　' + newBonds.map(id => residents[id].first).join('・') : '') +
    (!S.mio.hill && index !== 3 && allKeys() && !S.wins[3] ? '<br>道具がそろった。南のひなた湯へ向かおう。' : '');
  townReport(d, 'won', (index === 3 ? '第一話　ひなた湯、営業再開！<br>' : '') + msg, opts);
}

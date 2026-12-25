'use strict';
// One simulation for the trail, hot spring, corridor, town encounters and practice.
let fight = null;
function battle(index) {
  if (!fight && !Mio.active() && S.mio.fused) Battle.town(index);
}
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
    fight.units.filter((u) => u.hp && u.ready !== null).sort((a, b) => a.ready - b.ready || a.slot - b.slot);
  const wet = () => fight.id === 'giant' && !S.mio.run.dry;
  const isAuto = (u) => auto && u.slot > 0 && u.slot !== fight.focus;
  const inside = (u, o) => dist(u, o) <= o.range;
  const seq = ['a', 'w', 's', 'd'];
  const human = (role, id, name, x, y, hp, max, mp, ms, fill) => ({
    role,
    id,
    name,
    x,
    y,
    hp,
    max,
    mp,
    ms,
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
    if (auto) return focus(0);
    const first = waiting()[0];
    if (first) focus(first.slot, true);
    else if (!current().hp) focus(0);
  }
  function mode() {
    auto = !auto;
    try {
      localStorage.setItem(pref, auto ? 'auto' : 'manual');
    } catch {}
    if (fight) {
      // A mode change is explicit. Keep an order the player has already given.
      for (const u of fight.units) if (u.queue?.source === 'cpu') cancel(u);
      fight.pin = false;
      if (auto) focus(0);
      else assign();
      say(auto ? '仲間は自動で行動。近づいて Z で次の指示。' : 'ゲージが満ちた順に操作。数字キーで交代。');
      render();
    }
  }
  function object(id, type, name, label, x, y, range = 77) {
    return { id, type, name, label, x, y, range, spent: false };
  }
  function town(index, practice = false) {
    if (fight) return;
    if (!practice) {
      save();
      closePanel();
    }
    const f = foes[index],
      boss = index === 3,
      fullSize = practice || (S.mio.joined && (Mio.grown() || S.time >= 1860));
    const enemy = { x: boss ? 480 : 685, y: boss ? 238 : 246 };
    const team = [
      human(
        'hero',
        -1,
        '管理人',
        boss ? 345 : 305,
        boss ? 328 : 254,
        practice ? 64 : S.hp,
        practice ? 64 : maxHP(),
        practice ? 6 : S.mp,
        2100,
        0.71,
      ),
    ];
    const buddy = practice ? 0 : S.buddy;
    if (buddy != null)
      team.push(
        human('friend', buddy, residents[buddy].first, boss ? 255 : 218, boss ? 275 : 172, 40, 40, 6, 2820, 0.44),
      );
    if (fullSize) team.push(human('giant', -2, '巨人', boss ? 445 : 197, boss ? 369 : 345, 48, 48, 6, 3220, 0.26));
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
      fullSize,
      id: f.key,
      name: f.name,
      hp: practice ? 300 : f.hp,
      damage: practice ? 8 : f.power,
      move: f.move,
      enemy,
      units: team,
      props,
      drink: practice ? 4 : S.drinks,
      shoulder: !fullSize && S.mio.joined,
    });
  }
  function practice() {
    if (!fight) town(3, true);
  }
  function story(id, target, prev) {
    const q = S.mio.run;
    if (prev?.format === 1) {
      begin(prev, true);
      return;
    }
    const boss = id === 'giant',
      alien = id === 'invader';
    const cam = boss
      ? { x: 0, y: 70, sx: 960 / 1344, sy: 414 / 800 }
      : alien
        ? { x: 324, y: 115, sx: 960 / 1020, sy: 414 / 520 }
        : { x: clamp(target.x - 480, 0, 768), y: clamp(target.y - 197, 0, 930), sx: 1, sy: 1 };
    const loc = (n) => ({ x: (n.x - cam.x) * cam.sx, y: (n.y - cam.y) * cam.sy });
    const hero = loc(q),
      enemy = loc(target);
    const team = [human('hero', -1, '管理人', hero.x, hero.y, q.hp, q.max, q.energy, 2070, 0.75)];
    if (!boss && !alien && q.ally && !S.mio.joined)
      team.push(human('friend', 0, '澪', hero.x - 53, hero.y + 52, 36, 36, 6, 3180, 0.38));
    const props = boss
      ? [
          object('west', 'drain', '対岸の旗', '巨人を呼ぶ', 139, 181, 74),
          object('disk', 'drain', '円盤', '円盤を押す', 752, 166, 87),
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
      name: boss ? '水路を塞ぐ巨人' : alien ? '誘拐犯の宇宙人' : '円盤の警備機',
      hp: boss ? 40 : alien ? 68 : 20,
      damage: boss ? 8 : alien ? 11 : 5,
      move: boss ? '鉄拳' : alien ? '怪光線' : '電撃',
      units: team,
      enemy,
      cam,
      props,
      drink: S.drinks,
      shoulder: q.kind === 'main' && S.mio.joined,
    };
    if (prev) d.hp = prev.hp;
    begin(d);
  }
  function begin(d, resume = false) {
    stop();
    held = {};
    dialog = null;
    lastSave = d.time || 0;
    if (!resume) {
      Object.assign(d, {
        format: 1,
        focus: 0,
        pin: false,
        time: 0,
        turn: 1,
        cast: 0,
        period: 4400,
        aim: null,
        max: d.hp,
        fx: [],
        rescued: false,
        cover: null,
        flinch: 0,
      });
      d.units.forEach((u, i) => (u.slot = i));
    }
    for (const u of d.units) {
      u.dealt ??= 0;
      u.taken ??= 0;
      // Legacy saves may contain a route auto-generated for an out-of-range strike.
      if (u.autoPath) u.path = [];
      delete u.autoPath;
    }
    fight = d;
    lock = true;
    if (d.story) S.mio.run.duel = d;
    grid = null;
    if (!resume) {
      const occupied = [];
      for (const u of d.units) {
        const p = spot(u.x, u.y, occupied);
        Object.assign(u, p);
        u.dir = direction(d.enemy.x - u.x, d.enemy.y - u.y);
        occupied.push(u);
      }
      for (const o of d.props) if (o.type !== 'drain') Object.assign(o, spot(o.x, o.y, occupied));
      say(
        d.practice
          ? '模擬戦　進行・持ち物は変わりません。'
          : wet()
            ? '澪「私が栓を抜きます。あの人を立たせて！」'
            : '攻撃はどこからでも届く。近くの道具は Z で使える。',
        3300,
      );
    }
    view = BattleView.mount(d);
    if (d.result) return showResult(d);
    Music.combat();
    render();
    if (d.story) save();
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
          dist(p, fight.enemy) > (fight.id === 'invader' ? 92 : 42)
        )
          return p;
      }
    }
    return { x, y };
  }
  // Navigation in arena coordinates. The story uses the exploration map's collision mask.
  function routeFor(u, dest, radius) {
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
      u.step = fight.time + 110;
    }
  }
  function commands(u) {
    let def = ['s', '防御', '次の攻撃を軽減'];
    const drink = ['d', '牛乳', 'HP ＋30　×' + fight.drink, !fight.drink || u.hp >= u.max];
    if (u.role === 'friend') {
      const skill = residents[u.id].skill;
      return [
        ['a', 'たたかう', '攻撃 8'],
        [
          'w',
          ...skills[skill],
          (skill === 0 && fight.units[0].hp >= fight.units[0].max) || (skill === 3 && fight.units[0].mp === 6),
        ],
        def,
        drink,
      ];
    }
    if (u.role === 'giant')
      return [
        ['a', '右腕で攻撃', '攻撃 12'],
        ['w', '強打', '気合 −3', u.mp < 3],
        def,
        ['d', 'かばう', '管理人を守る'],
      ];
    return [
      ['a', 'たたかう', '気合 ＋1'],
      ['w', fight.story && !S.mio.fused ? '強打' : '全力パンチ', '気合 −3', u.mp < 3],
      def,
      drink,
    ];
  }
  function nearby(u, allies = true) {
    const f = fight;
    const opts = f.props.filter((o) => !o.spent && inside(u, o)).map((o) => ({ label: o.label, object: o.id }));
    if (allies && auto && u.slot === 0)
      for (const a of f.units.slice(1))
        if (a.hp && dist(u, a) <= 108) opts.push({ ally: a.slot, label: a.name + 'に指示' });
    return opts;
  }
  function cancel(u) {
    u.queue = null;
  }
  function request(u, key, source = 'input', obj = null) {
    const item = commands(u).find((a) => a[0] === key);
    if (!u.hp || (!obj && (!item || item[3]))) {
      if (item?.[3])
        say(
          key === 'w' && u.role !== 'friend'
            ? '気合が足りない。A で攻撃か S で防御。'
            : key === 'd' && !fight.drink
              ? '牛乳を持っていない。'
              : '今は使えない。',
        );
      return;
    }
    cancel(u);
    u.queue = { key, object: obj?.object, label: obj?.label || item[1], source };
    if (source === 'input' && u === current()) fight.pin = true;
    if (u.ready !== null && !fight.action) execute(u);
    if (fight) render();
  }
  function autoMove(u) {
    if (u.role === 'friend') {
      const kind = residents[u.id].skill,
        h = fight.units[0];
      if (
        (kind === 0 && h.hp <= h.max - 12) ||
        kind === 1 ||
        (kind === 2 && !h.shield) ||
        (kind === 3 && h.mp <= 3)
      )
        return 'w';
    }
    if (u.role === 'giant' && fight.units[0].hp <= 18 && fight.cover === null) return 'd';
    if (u.role === 'giant' && u.mp >= 3) return 'w';
    return 'a';
  }
  function damage(n, source) {
    const f = fight;
    if (!n) return;
    f.flinch = f.time + 185;
    fx(f.enemy, '−' + n, '#ffe38d', 92);
    if (wet()) {
      fx(f.enemy, '全回復', '#80ffcf', 124);
      say('湯で全回復！　西の旗か東の円盤に近づいて Z。', 3300);
    } else {
      source.dealt += Math.min(f.hp, n);
      f.hp = Math.max(0, f.hp - n);
    }
  }
  function applyObject(o, u) {
    let f = fight;
    o.spent = true;
    if (o.type === 'heal') {
      for (const t of f.units)
        if (t.hp) {
          t.hp = Math.min(t.max, t.hp + 20);
          fx(t, '手当て', '#82ffb5');
        }
    } else if (o.type === 'throw') damage(17, u);
    else if (o.type === 'stun') {
      f.cast = -1300;
      f.aim = null;
      fx(f.enemy, '足止め', '#a7efff');
      damage(8, u);
    } else if (o.type === 'drain') {
      const q = S.mio.run;
      q.route = S.mio.route = o.id === 'west' ? 'call' : 'push';
      q.dry = true;
      q.step = 'dry';
      for (const a of f.props) if (a.type === 'drain') a.spent = true;
      f.enemy = { x: 912 * f.cam.sx, y: 450 * f.cam.sy };
      f.cast = f.period - 2650;
      f.aim = { x: u.x, y: u.y, r: 91, slot: 0, smash: true };
      view.change();
      say('澪「抜けた！　拳が来るわよ、よけて！」', 2800);
    }
  }

  function execute(u) {
    const f = fight,
      r = u.queue,
      k = r.key,
      h = f.units[0],
      main = u.role === 'hero',
      giant = u.role === 'giant',
      skill = u.role === 'friend' ? residents[u.id].skill : null;
    const o = r.object && f.props.find((v) => v.id === r.object);
    if ((o && (o.spent || !inside(u, o))) || (!o && commands(u).find((v) => v[0] === k)?.[3])) {
      cancel(u);
      say(u.name + 'の予約を解除。ゲージはそのまま。');
      return;
    }

    const label = r.label;
    cancel(u);
    u.last = { key: k, label, source: r.source, time: f.time };
    u.actions++;
    u.fill = 0;
    u.ready = null;
    const base = f.practice
      ? 14
      : f.story
        ? S.mio.fused
          ? 14
          : 12 + (S.mio.run.gloves ? 4 : 0)
        : 10 + 2 * level();
    let hit = 0;
    say(u.name + '　' + label, 1400);
    if (o) applyObject(o, u);
    else if (k === 's') {
      u.guard = true;
      u.mp += 2;
      fx(u, '防御', '#9ff9ff');
    } else if (k === 'd') {
      if (giant) {
        f.cover = u.slot;
        fx(u, 'かばう', '#8df7fd');
      } else {
        f.drink--;
        u.hp = Math.min(u.max, u.hp + 30);
        fx(u, '牛乳 ＋30', '#85ffc0');
      }
    } else if (k === 'a') {
      hit = main ? base : giant ? 12 : 8;
      u.mp++;
    } else if (k === 'w') {
      if (main || giant) {
        u.mp -= 3;
        hit = giant ? 22 : main && f.story && !S.mio.fused ? base + 7 : 2 * base + 4;
      } else if (skill === 0) {
        h.hp = Math.min(h.max, h.hp + 16);
        fx(h, '手当て ＋16', '#a3ffb1');
      } else if (skill === 1) hit = 20;
      else if (skill === 2) {
        for (const t of f.units) t.shield = true;
        fx(u, '受け流し', '#79ecff');
      } else {
        h.mp = Math.min(6, h.mp + 3);
        fx(h, '気合 ＋3', '#aad9ff');
      }
    }
    u.mp = Math.min(6, u.mp);
    if (hit) {
      u.dir = direction(f.enemy.x - u.x, f.enemy.y - u.y);
      lunge(u.slot, -1, hit, k === 'w');
    }
    if (!f.hp) return end('won');
    if (f.focus === u.slot) {
      f.pin = false;
      assign();
    }
    if (f.story) {
      S.drinks = f.drink;
      save();
    }
  }
  // Battle coordinates stay authoritative for field commands and for saves. The
  // renderer interpolates a lunge, while every hit resolves once at contact.
  function lunge(slot, victim, amount, heavy, counter = false) {
    const f = fight, from = slot < 0 ? f.enemy : f.units[slot];
    const to = slot < 0 ? f.units[victim] : f.enemy;
    const len = Math.max(1, dist(from, to));
    const gap = f.id === 'giant' ? 86 : f.index === 3 ? 64 : 39;
    const stop = Math.max(.35, 1 - gap / len);
    const dx = (to.x - from.x) * stop, dy = (to.y - from.y) * stop;
    const contact = Math.round(clamp(90 + len * .19, 112, 242));
    f.action = {
      slot, victim, amount, heavy, counter, dx, dy, contact, elapsed: 0,
      hold: heavy ? 106 : 72, back: 174, struck: false,
      targetX: to.x, targetY: to.y,
    };
  }
  function animate(ms) {
    const f = fight, a = f.action;
    a.elapsed += ms;
    if (!a.struck && a.elapsed >= a.contact) {
      a.struck = true;
      f.fx.push({ impact: true, x: a.targetX, y: a.targetY - 38,
        born: f.time, heavy: a.heavy, enemy: a.slot < 0 });
      if (a.slot < 0) {
        const target = f.units[a.victim];
        a.riposte = target.guard && a.heavy;
        hurt(target, a.amount, a.heavy, false, a.covered);
        f.turn++;
      } else {
        damage(a.amount, f.units[a.slot]);
      }
    }
    if (a.elapsed < a.contact + a.hold + a.back) return;
    f.action = null;
    if (!f.units[0].hp) return end('lost');
    if (!f.hp) return end('won');
    if (f.leaving) return end('fled');
    if (a.riposte && f.units[a.victim].hp) {
      const u = f.units[a.victim];
      u.dir = direction(f.enemy.x - u.x, f.enemy.y - u.y);
      fx(u, '反撃！', '#fff4a9', 108);
      say(u.name + '　反撃！', 1400);
      lunge(u.slot, -1, 16, true, true);
    }
    if (f.story) save();
  }
  function hurt(u, amount, heavy, smash, covered = false) {
    const f = fight;
    if (covered) fx(u, 'かばった！', '#fff1a2', 115);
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
      fx(u, '肩の巨人が守った！', '#ffdf77', 117);
    }
    u.taken += Math.min(u.hp, n);
    u.hp = Math.max(0, u.hp - n);
    u.blink = f.time + 195;
    u.hits++;
    fx(u, n ? '−' + n : '防いだ！', n ? '#ff9c98' : '#a9efff');
    say(smash ? '巨人の拳が直撃！　' + n + 'ダメージ。右腕は水路に落ちた。'
      : u.name + '　' + (n ? n + 'ダメージ' : '攻撃を防いだ！'));
    if (!u.hp) {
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
      const list = f.units.filter((u) => u.hp > 0);
      // A target slot follows the fighter. Only the scripted smash locks a floor tile.
      f.aim = { slot: list[(f.turn - 1) % list.length].slot, heavy };
    }
    if (f.cast < f.period) return;
    const a = f.aim;
    f.cast = 0;
    f.aim = null;
    if (a.smash) {
      f.turn++;
      f.armAt = f.time;
      f.fx.push({ burst: true, x: a.x, y: a.y, r: a.r, born: f.time });
      const u = f.units[a.slot];
      if (dist(u, a) > a.r) {
        say('澪「よけた！　円盤に拳が……右腕が水路に落ちたわ！」', 3100);
        fx(u, '回避', '#97fff2');
      } else {
        hurt(u, 12, false, true);
        if (!u.hp) return end('lost');
      }
      return;
    }
    const guard = f.units[f.cover];
    const covered = a.slot === 0 && !!guard?.hp;
    const target = covered ? guard : f.units[a.slot];
    if (covered) f.cover = null;
    say(f.name + '　' + (a.heavy ? f.move : '攻撃') + ' → ' + target.name, 1100);
    lunge(-1, target.slot, a.heavy ? f.damage * 2 + 4 : f.damage, a.heavy);
    f.action.covered = covered;
  }

  function step(ms) {
    const f = fight;
    if (!f || dialog) return;
    f.time += ms;
    f.fx = f.fx.filter((x) => f.time - x.born < 940);
    if (f.action) return animate(ms);
    f.cast += ms;
    for (const u of f.units) {
      if (!u.hp) continue;
      walk(u, ms);
      if (u.queue?.object) {
        const o = f.props.find((o) => o.id === u.queue.object);
        if (!o || o.spent || !inside(u, o)) {
          cancel(u);
          say('対象から離れたので予約を取り消した。');
        }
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
      if (!u.queue && isAuto(u)) {
        const key = autoMove(u);
        u.queue = { key, label: commands(u).find((c) => c[0] === key)[1], source: 'cpu' };
      }
      if (u.queue) execute(u);
      if (fight !== f || dialog || f.action) return;
    }
    enemy();
    if (fight !== f || dialog) return;
    if (f.story && f.time - lastSave > 840) {
      lastSave = f.time;
      save();
    }
  }
  function tick(dt) {
    if (!fight || dialog || document.hidden) return;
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
      : d.id === 'giant' ? '水路を塞いでいた巨人を倒した。'
      : d.id === 'invader' ? '男の子を襲った宇宙人を倒した。'
      : '警備機を倒した。　＋30円';
    Music.result(won);
    modal({
      kind: 'done', report: reportCard(d, result, reward), title: result, sub: '',
      rows: d.practice ? [['again', 'もう一度'], ['exit', '本編に戻る']]
        : [['finish', result === 'lost' ? '再挑戦へ　Z' : 'つづける　Z']],
    });
  }
  function end(result) {
    const d = fight;
    if (!d) return;
    if (result !== 'exit' && (d.practice || d.story)) {
      if (d.result) return;
      d.result = result;
      if (d.story) save();
      return showResult(d);
    }
    leave(result);
  }
  function leave(result) {
    const d = fight;
    fight = null;
    held = {};
    dialog = null;
    view.destroy();
    view = null;
    if (d.practice) {
      Music.field();
      lock = MioField.active();
      return;
    }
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
      return townReport(d, result, '戦闘から離脱した。報酬はありません。', [['戻る　Z', closePanel]]);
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
    return !fight.story || S.mio.run.map === 'trail';
  }
  function pause() {
    const rows = [
      ['resume', '戦いに戻る'],
      ['mode', '仲間　' + modeName() + '　切替'],
    ];
    if (fight.practice) rows.push(['again', '最初から練習'], ['exit', '本編に戻る']);
    else if (canFlee() && !fight.action) rows.push(['flee', 'にげる']);
    modal({
      kind: 'pause',
      title: '戦闘設定',
      rows,
      sub: '通常攻撃と大技は移動で避けられません。S で防御。<br>矢印・地面を押して移動。道具のそばで Z。<br>WASD で技の予約、X で取消。赤い地面の予告だけは回避可能。<br>数字キーで交代。オートの仲間には近づいて Z で次の１回を指示。<br>ゲージ順では操作中の人が行動するまで次の人は待機。',
    });
  }
  function order(i) {
    const a = fight.units[i];
    const rows = commands(a).map(([k, n, d, off]) => [k, n, d, off]);
    for (const obj of nearby(a, false)) rows.push(['z' + obj.object, obj.label, '周囲を使う']);
    rows.push(['clear', 'おまかせ', '指示を解除'], ['resume', '戻る']);
    modal({
      kind: 'order',
      slot: i,
      title: a.name + 'に指示',
      sub: '次の１回だけ指定した行動をとり、その後はオートに戻ります。',
      rows,
    });
  }
  function context(o) {
    if (o.ally) return order(o.ally);
    request(current(), 'z', 'input', o);
  }
  function nearbyAction() {
    const options = nearby(current());
    if (!options.length) {
      say('目印のある物や、オートの仲間に近づこう。');
      return;
    }
    if (options.length === 1) return context(options[0]);
    modal({
      kind: 'choose',
      title: '近くの対象',
      sub: '対象を選択',
      options,
      rows: options.map((o, i) => [String(i), o.label]).concat([['resume', '戻る']]),
    });
  }
  function option(i) {
    const d = dialog,
      row = d?.rows[i];
    if (!row || row[3]) return;
    const k = row[0];
    if (k === 'finish') return leave(fight.result);
    if (k === 'mode') {
      mode();
      return pause();
    }
    modal();
    if (k === 'resume') return;
    if (k === 'again') {
      end('exit');
      return practice();
    }
    if (k === 'exit') return end('exit');
    if (k === 'flee') return end('fled');
    if (d.kind === 'choose') return context(d.options[Number(k)]);
    if (d.kind === 'order') {
      const a = fight.units[d.slot];
      if (k === 'clear') {
        cancel(a);
        say(a.name + 'はオートに戻った。');
        return;
      }
      const o = k[0] === 'z' ? nearby(a, false).find((o) => o.object === k.slice(1)) : null;
      if (k[0] === 'z' && !o) return;
      say(a.name + 'に「' + row[1] + '」を指示。');
      request(a, o ? 'z' : k, 'order', o);
    }
  }
  function manual(i) {
    const a = fight.units[i];
    if (!a?.hp) return;
    if (a.queue?.source === 'cpu') cancel(a);
    focus(i, true);
    say(a.name + 'を操作中。' + (auto && i ? '１回行動するとオートに戻ります。' : ''));
  }
  function input(k) {
    if (!fight) return;
    if (dialog) {
      if (k === 'Escape' || k === 'x' || k === 'p') return dialog.kind === 'done' ? (fight.practice ? end('exit') : leave(fight.result)) : modal();
      if (k === 'z' || k === 'Enter' || k === ' ') return option(dialog.cursor);
      if (dialog.kind === 'order' && seq.includes(k)) return option(seq.indexOf(k));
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
    if (k === 'f' && canFlee() && fight.action && !fight.practice) {
      fight.leaving = true;
      return say('攻撃が終わったら離脱します。', 1000);
    }
    if (k === 'f') return fight.practice ? end('exit') : canFlee() ? end('fled') : pause();
    if (['1', '2', '3'].includes(k)) manual(Number(k) - 1);
    else if (k === 'z' || k === 'Enter' || k === ' ') nearbyAction();
    else if (seq.includes(k)) request(current(), k);
    else if (k === 'x') {
      const a = current();
      cancel(a);
      a.path = [];
      say('予約と移動を取り消した。');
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
    if (!fight || dialog) return;
    held = {};
    const u = current(),
      obj = fight.props.find((o) => !o.spent && Math.hypot(x - o.x, y - o.y + 12) < 32);
    const a = auto && !u.slot && fight.units.slice(1).find((t) => t.hp && Math.hypot(t.x - x, t.y - 26 - y) < 32);
    const dest = obj || a || { x, y };
    u.path = routeFor(u, dest, a ? 78 : obj ? obj.range * 0.67 : 4);
    render();
  }
  function blur() {
    held = {};
    if (fight && !dialog) pause();
  }
  function render() {
    if (view && fight)
      view.draw({
        auto,
        dialog,
        commands: commands(current()),
        near: nearby(current()),
        waiting: waiting().map((u) => u.slot),
        wet: wet(),
        canFlee: canFlee(),
      });
  }
  return { story, town, practice, modeName, mode, tick, key, point, option, input, blur };
})();
function reportCard(d, result, reward) {
  const heading = { won: '勝利', lost: '敗北', fled: '離脱' }[result];
  const rows = d.units.map(u => `<div class="score-row"><b>${u.name}</b><span>${u.hp} / ${u.max}</span><span>${u.actions}</span><span>${u.dealt}</span><span>${u.taken}</span></div>`).join('');
  return `<div class="score" data-outcome="${result}">
    <div class="score-title"><small>${d.practice ? '模擬戦' : '戦闘結果'}</small><strong>${heading}</strong><span>${d.name}</span></div>
    <div class="score-row score-legend"><span>仲間</span><span>残り HP</span><span>行動</span><span>与ダメージ</span><span>被ダメージ</span></div>
    ${rows}<div class="score-reward">${reward}</div>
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
    oldLevel = level(),
    buddy = S.buddy;
  const list = finishTarget(f.key),
    bond = buddy != null && !S.bonds[buddy];
  S.coins += 60;
  S.wins[index]++;
  fight = null;
  if (buddy != null) S.bonds[buddy]++;
  if (level() > oldLevel || index === 3) {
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
  if (bond) opts.push([residents[buddy].first + 'と二人で過ごす', () => date(buddy)]);
  opts.push(['戻る', closePanel]);
  const msg =
    (first ? f.clue : '無事に追い払った。') +
    '<br><b>＋60円' +
    (first ? '　' + f.loot + 'を取り戻した！' : '') +
    (level() > oldLevel ? '　Lv.' + level() + ' に上がった！' : '') +
    '</b>' +
    (list.length ? '<br>報告できる相手　' + list.map((r) => r.first).join('、') : '') +
    (bond ? '<br>住人帳から' + residents[buddy].first + 'と二人で過ごせるようになった。' : '') +
    (index !== 3 && allKeys() && !S.wins[3] ? '<br>道具がそろった。南のひなた湯へ向かおう。' : '');
  townReport(d, 'won', (index === 3 ? '第一話　ひなた湯、営業再開！<br>' : '') + msg, opts);
}

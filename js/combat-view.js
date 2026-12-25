'use strict';
const BattleView = (() => {
  const ink = '#161830',
    gold = '#ffda81',
    tide = '#7bf5df';
  function mount(f) {
    const root = el('combat'),
      tips = el('tips'),
      old = tips.innerHTML;
    tips.innerHTML =
      '<span><kbd>↑↓←→</kbd> 移動</span><span><kbd>Shift</kbd> 走る</span><span><kbd>WASD</kbd> 技</span><span><kbd>Z</kbd> 周囲</span><span><kbd>X</kbd> 取消</span><span><kbd>1〜3</kbd> 交代</span><span><kbd>Esc</kbd> 設定</span>';
    root.innerHTML = `<div class="cb-head">
      <div class="cb-enemy"><span><b>${f.name}</b><small></small></span><div><i></i></div></div>
      <div class="cb-risk"><span></span><div><i></i></div></div>
      <button data-key="m"></button><button data-key="p">設定・停止</button><button data-key="f">${f.practice ? '終了' : 'にげる'}</button>
    </div><div class="cb-world"><canvas width="960" height="414"></canvas><div class="cb-message"></div></div>
    <div class="cb-base">
      <div class="cb-party">${f.units.map((u) => `<button class="cb-unit" data-key="${u.slot + 1}"><kbd>${u.slot + 1}</kbd><span>${u.name}</span><span class="cb-stat"></span><span class="cb-queue"></span><div class="cb-gauge"><i></i></div></button>`).join('')}</div>
      <div class="cb-actions">
        <div class="cb-row"><span></span><button data-key="x">取消 X</button><button data-key="z"></button></div>
        <div class="cb-keys">${['a', 'w', 's', 'd'].map((k) => `<button data-key="${k}"><kbd>${k.toUpperCase()}</kbd> <span></span><small></small></button>`).join('')}</div>
      </div>
    </div>
    <div class="cb-modal" hidden></div>`;
    const $ = (s) => root.querySelector(s),
      canvas = $('canvas'),
      c = canvas.getContext('2d'),
      box = $('.cb-modal');
    root.hidden = false;
    const button = (k) => $('[data-key="' + k + '"]');
    const bg = document.createElement('canvas');
    bg.width = 960;
    bg.height = 414;
    const b = bg.getContext('2d');
    b.imageSmoothingEnabled = false;
    function change() {
      if (f.story) {
        const v = f.cam,
          map = MioField.combatBase();
        b.drawImage(map, v.x, v.y, 960 / v.sx, 414 / v.sy, 0, 0, 960, 414);
      } else if (f.index === 3) {
        b.drawImage(art.rooms, 0, 672, 1247, 573, 0, 0, 960, 414);
      } else {
        // Keep the matching play equipment, vending machines and fountain on the far side.
        const sx = [0, 947, 480][f.index];
        b.drawImage(art.town, sx, 291, 560, 260, 0, -181, 960, 327);
        b.fillStyle = '#efc886';
        b.fillRect(0, 143, 960, 271);
        let seed = 77;
        const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 3500; i++) {
          const x = Math.floor(rand() * 480) * 2,
            y = 144 + Math.floor(rand() * 135) * 2;
          b.fillStyle = ['#d29655', '#fce1a3', '#f8d895', '#dfad6f'][i % 4];
          b.fillRect(x, y, i % 3 ? 4 : 8, 2);
        }
        b.fillStyle = '#b57951';
        b.fillRect(0, 140, 960, 4);
        b.fillStyle = '#ffdf9d';
        b.fillRect(0, 144, 960, 3);
        MioArt.paint(b, ({ bush }) => {
          for (let x = 0; x < 980; x += 33) bush(x, 422, 17 + rand() * 8);
          for (let y = 140; y < 415; y += 32) for (let x of [1, 957]) bush(x, y, 17 + rand() * 6);
        });
      }
    }
    change();
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect();
      Battle.point(((e.clientX - r.left) * 960) / r.width, ((e.clientY - r.top) * 414) / r.height);
    };
    root.onclick = (e) => {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      if (btn.dataset.key) Battle.input(btn.dataset.key);
      else if (btn.dataset.choice) Battle.option(+btn.dataset.choice);
    };
    let stamp = '',
      shown = '';
    function text(node, v) {
      if (node.textContent !== v) node.textContent = v;
    }
    function bar(node, v) {
      node.style.transform = 'scaleX(' + clamp(v, 0, 1) + ')';
    }
    const unitNodes = f.units.map((u) => button(u.slot + 1));
    function draw({ auto, commands, dialog, near, waiting, wet, canFlee }) {
      const now = f.time,
        hero = f.units[f.focus],
        aim = f.aim;
      const name = f.practice ? '模擬戦　' : '';
      text($('.cb-enemy small'), f.hp + ' / ' + f.max);
      bar($('.cb-enemy i'), f.hp / f.max);
      $('.cb-risk').classList.toggle('danger', !!aim);
      text(
        $('.cb-risk span'),
        aim
          ? (aim.smash ? '地点攻撃' : aim.heavy ? f.move : '攻撃') +
              ' → ' +
              f.units[aim.slot].name +
              '　' +
              Math.max(0, (f.period - f.cast) / 1000).toFixed(1) +
              '秒'
          : name +
              (wet
                ? '湯に浸かるたびに全快'
                : f.cast < 0
                  ? '足止め中'
                  : f.turn % 3 === 0
                    ? '次は ' + f.move
                    : '次の攻撃まで'),
      );
      bar($('.cb-risk i'), f.cast / f.period);
      text(button('m'), '仲間　' + (auto ? 'オート' : 'ゲージ順') + ' M');
      button('f').hidden = !canFlee && !f.practice;
      button('f').disabled = !!f.leaving;
      text(
        $('.cb-message'),
        now < f.until
          ? f.note
          : wet
            ? '西の旗で呼ぶか、東の円盤を押す　Z'
            : aim
              ? aim.smash ? '赤い円の外へ移動！' : '狙われた仲間は S で防御'
              : f.shoulder && !f.rescued
                ? '肩の巨人が一度だけ致命傷を防ぐ'
                : '',
      );
      for (const u of f.units) {
        const row = unitNodes[u.slot],
          active = u === hero;
        row.disabled = !u.hp;
        row.classList.toggle('focused', active);
        row.classList.toggle('charged', u.ready !== null);
        text(row.querySelector('.cb-stat'), 'HP ' + u.hp + '/' + u.max);
        let caption = !u.hp
          ? '戦闘不能'
          : u.queue
            ? '予約・' + u.queue.label
            : u.guard
              ? '防御中'
              : f.cover === u.slot
                ? 'かばう'
                : !active && auto && u.slot
                  ? 'オート'
                  : u.ready !== null
                    ? active
                      ? '行動可能'
                      : '待機 ' + (waiting.filter((i) => i !== f.focus).indexOf(u.slot) + 1)
                    : Math.floor(100 * u.fill) + '%';
        text(row.querySelector('.cb-queue'), caption);
        bar(row.querySelector('i'), u.fill);
      }
      text($('.cb-row span'), hero.name + '　気合 ' + hero.mp + '/6');
      const zn = near.length > 1 ? '対象を選ぶ ×' + near.length : near[0]?.label;
      text(button('z'), 'Z　' + (zn || '周囲を調べる'));
      button('z').disabled = !zn;
      button('x').disabled = !hero.queue && !hero.path.length;
      for (const [key, label, desc, off] of commands) {
        const btn = button(key);
        text(btn.querySelector('span'), label);
        text(btn.querySelector('small'), desc);
        btn.classList.toggle('queued', hero.queue?.key === key);
        btn.disabled = !!off;
      }
      const tag = dialog && JSON.stringify([dialog.kind, dialog.title, dialog.rows]);
      if (tag !== shown) {
        shown = tag;
        box.hidden = !dialog;
        box.classList.toggle('summary', !!dialog?.report);
        box.innerHTML = dialog
          ? `<section>${dialog.report || `<h3>${dialog.title}</h3><p>${dialog.sub}</p>`}<div class="cb-options">${dialog.rows.map(([k, l, sub, disabled], i) => `<button data-choice="${i}" ${disabled ? 'disabled' : ''}>${dialog.kind === 'order' && i < 4 ? '<kbd>' + k.toUpperCase() + '</kbd> ' : ''}${l}${sub ? '<small>' + sub + '</small>' : ''}</button>`).join('')}</div></section>`
          : '';
      }
      if (dialog)
        box.querySelectorAll('button').forEach((b, i) => b.classList.toggle('chosen', dialog.cursor === i));
      const id = [Math.floor(now / 25), f.focus, wet, near.map((x) => x.label), f.fx.length, hero.queue?.key].join(
        ':',
      );
      if (id === stamp) return;
      stamp = id;
      c.imageSmoothingEnabled = false;
      c.drawImage(bg, 0, 0);
      drawStage(c, f, wet, auto);
    }
    return {
      draw,
      change,
      destroy() {
        root.onclick = null;
        root.hidden = true;
        root.innerHTML = '';
        tips.innerHTML = old;
      },
    };
  }
  function drawStage(c, f, wet, auto) {
    const now = f.time,
      bob = Math.sin(now / 260) * 3,
      E = f.enemy,
      h = f.units[f.focus];
    function ellipse(x, y, w, r, color, stroke, lw = 2) {
      c.beginPath();
      c.ellipse(x, y, w, r, 0, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = lw;
        c.stroke();
      }
    }
    function plaque(x, y, text, col = gold, size = 15) {
      c.font = 'bold ' + size + 'px Dot,sans-serif';
      c.textAlign = 'center';
      const w = Math.ceil(c.measureText(text).width / 2) + 7;
      x = clamp(x, w, 960 - w);
      y = clamp(y, 20, 409);
      c.fillStyle = ink + 'ed';
      c.fillRect(x - w, y - size - 3, w * 2, size + 9);
      c.fillStyle = col;
      c.fillText(text, x, y);
    }
    // Resolve labels after the sprites. Prefer the command and target over
    // redundant names, and reserve the top strip for the battle message.
    const labels = [], occupied = [];
    function block(x, top, w, bottom) {
      occupied.push({ left: x - w, right: x + w, top, bottom });
    }
    function label(x, y, below, text, color, size, priority) {
      labels.push({ x, y, below, text, color, size, priority });
    }
    function drawLabels() {
      for (const l of labels.sort((a, b) => b.priority - a.priority)) {
        c.font = 'bold ' + l.size + 'px Dot,sans-serif';
        const w = Math.ceil(c.measureText(l.text).width / 2) + 7;
        const x = clamp(l.x, w, 960 - w);
        for (const y of [l.y, l.below]) {
          const top = y - l.size - 3, bottom = y + 6;
          if (top < 43 || bottom > 414) continue;
          if (occupied.some(r => x + w > r.left && x - w < r.right && bottom > r.top && top < r.bottom)) continue;
          plaque(x, y, l.text, l.color, l.size);
          block(x, top - 2, w + 2, bottom + 2);
          break;
        }
      }
    }
    const a = f.aim;
    if (a?.smash) {
      ellipse(a.x, a.y, a.r, a.r, '#df364350', '#ee4749', 4);
      c.setLineDash([7, 6]);
      ellipse(a.x, a.y, a.r - 5, a.r - 5, '#0000', '#fff2ab');
      c.setLineDash([]);
      ellipse(
        a.x,
        a.y,
        Math.max(2, a.r * (1 - (f.period - f.cast) / (a.smash ? 2650 : a.heavy ? 1650 : 1280))),
        Math.max(2, a.r * (1 - (f.period - f.cast) / (a.smash ? 2650 : a.heavy ? 1650 : 1280))),
        '#ffa02955',
        '#ff393e',
        2,
      );
    }
    if (h.path.length) {
      c.fillStyle = '#fff6b4';
      h.path.forEach((p, i) => {
        if (i % 3 === 0) c.fillRect(p.x - 2, p.y - 2, 5, 5);
      });
      const p = h.path.at(-1);
      ellipse(p.x, p.y, 8, 5, '#fff39b44', ink);
    }
    MioArt.paint(c, ({ person, disk, giant, local, oval, rect, fist, silver, line }) => {
      if (f.id === 'giant') {
        if (wet) person(0, 568, 303, 3, 2.35);
        else {
          disk(767, 143);
          person(0, 568, 303, 2, 2.35);
          if (!a?.smash) {
            const k = clamp((now - (f.armAt ?? -999)) / 510, 0, 1);
            fist(768 - 20 * k, 147 + 56 * k, 0.97);
          }
        }
      }
      if (f.id === 'invader') {
        person('boy', 61, 210, 3, 1.9);
        person(0, 117, 201, 3, 2.36);
        person('girl', 67, 139, 3, 2);
      }
      for (const o of f.props) {
        if (o.spent) continue;
        const x = o.x,
          y = o.y,
          on = dist(h, o) <= o.range;
        ellipse(x, y, 26, 10, on ? '#87fff6bd' : '#17142b49', on ? tide : gold, 3);
        local(x, y, 1.5, () => {
          if (o.id === 'disk') disk(0, -6);
          else if (o.id === 'west') {
            rect(-6, -36, 4, 36, ink);
            rect(-5, -35, 2, 34, gold);
            rect(-3, -36, 22, 15, ink);
            rect(-2, -35, 20, 13, '#dd3352');
            rect(0, -34, 18, 2, '#ff995d');
          } else if (o.type === 'heal') {
            rect(-15, -21, 30, 22, ink);
            rect(-13, -19, 26, 18, '#fff6dc');
            rect(-3, -18, 6, 16, '#e84a4e');
            rect(-8, -13, 16, 6, '#e84a4e');
          } else if (o.type === 'stun') {
            rect(-9, -23, 18, 23, ink);
            rect(-7, -21, 14, 19, '#cc3c46');
            rect(-4, -20, 3, 16, '#ff906d');
            rect(-5, -31, 10, 9, ink);
            rect(-10, -31, 19, 4, ink);
            rect(-8, -30, 15, 2, '#dadfec');
            rect(7, -20, 7, 9, ink);
            rect(9, -18, 3, 6, '#cad3d8');
          } else if (o.id === 'rock') {
            oval(0, -8, 13, 9, ink);
            oval(0, -9, 11, 7, '#918ba0');
            rect(-6, -14, 9, 3, '#d5cfd4');
          } else {
            rect(-14, -15, 28, 16, ink);
            rect(-12, -14, 24, 13, '#c0743e');
            rect(-12, -7, 24, 3, '#ffe38b');
            oval(0, -15, 14, 5, ink);
            oval(0, -15, 12, 3, '#ffe187');
            if (o.id === 'ammo' && f.index !== 3)
              for (let i of [-7, 0, 7]) oval(i, i === 0 ? -21 : -17, 5, 5, i === 0 ? '#dc4963' : '#fafceb');
          }
        });
        const height = o.id === 'disk' ? 69 : o.id === 'west' ? 64 : 52;
        block(x, y - height + 7, 26, y + 11);
        label(x, y - height, y + 36, on ? 'Z ' + o.label : o.name, on ? tide : gold, 15, on ? 4 : 1);
      }
      const act = f.action;
      // Sort sprites at their displayed feet. Their home coordinates never move.
      let progress = 0;
      if (act) {
        const { elapsed, contact, hold, back } = act;
        const returning = elapsed - contact - hold;
        progress = returning > 0 ? (1 - Math.min(1, returning / back)) ** 2
          : Math.min(1, elapsed / contact) ** 1.4;
        const src = act.slot < 0 ? E : f.units[act.slot];
        if (progress > .05 && progress < .98) {
          for (let j = 0; j < 5; j++) {
            const t = clamp(progress + (returning > 0 ? 1 : -1) * (.1 + .025*j), 0, 1);
            const shade = act.slot < 0 ? '#ffa091' : '#fff6ae';
            const dy = src.y - 23 - j * 7;
            line(Math.round(src.x + act.dx*t), Math.round(dy + act.dy*t),
              Math.round(src.x + act.dx * progress), Math.round(dy + act.dy * progress), 2, j%2 ? ink : shade);
          }
        }
      }
      const list = f.units.concat([{ enemy: true, slot: -1, ...E }])
        .map(u => ({ u, dy: u.slot === act?.slot ? act.dy * progress : 0 }))
        .sort((a, b) => a.u.y + a.dy - b.u.y - b.dy);

      for (const {u, dy} of list) {
        const moving = u.slot === act?.slot;
        let x = Math.round(u.x + (moving ? act.dx * progress : 0)),
          y = Math.round(u.y + dy);
        if (u.enemy) {
          if (now < f.flinch) x += Math.sin(now / 14) * 7;
          if (f.id === 'giant') {
            if (a?.smash) {
              const k = clamp((2650 - (f.period - f.cast)) / 880, 0, 1);
              x = Math.round(407 + (x - 407) * k);
              y = Math.round(210 + (y - 210) * k);
              giant(x, y, 1.67, 'stand', now);
              const t = clamp(1 - (f.period - f.cast) / 390, 0, 1);
              if (t > 0) {
                const endX = x - 75 + (a.x - x + 75) * t,
                  endY = y - 70 + (a.y - y + 70) * t;
                line(x - 75, y - 70, endX, endY, 24, ink);
                line(x - 75, y - 70, endX, endY, 18, '#bd384a');
                fist(endX, endY, 1.6);
              }
            } else giant(x, y, 1.67, wet ? 'angry' : 'broken', now);
          } else if (f.id === 'invader') silver(x, y + bob, 3.5);
          else if (f.story) {
            local(x, y - 38 + bob, 0.97, () => disk(0, 0));
            oval(x, y - 41 + bob, 10, 10, ink);
            oval(x, y - 41 + bob, 6, 6, '#ff5555');
          } else if (f.index === 3) {
            local(x, y + bob, 2, () => {
              oval(0, -1, 66, 10, '#341c3766');
              for (let side of [-1, 1])
                for (let j = 0; j < 4; j++) {
                  for (let i = 0; i < 29; i++) {
                    const t = i / 28,
                      xx = side * (8 + j * 4 + (j + 1) * 11 * t),
                      yy =
                        -11 +
                        Math.sin(t * 4.6 + j * 0.67 + now / 480) * 6 +
                        11 * t -
                        j * 2 -
                        (j === 3 ? 18 * t * t : 0),
                      s = 7 - Math.floor(t * 4);
                    oval(xx, yy, s + 1, s + 1, ink);
                    oval(xx, yy, s, s, '#a91f4c');
                    oval(xx, yy - 2, s - 1, s - 2, '#ed4444');
                    if (i % 6 === 0) oval(xx, yy + s - 2, 2, 1, '#ffc578');
                  }
                }
              oval(0, -26, 31, 27, ink);
              oval(0, -26, 29, 25, '#a4214a');
              oval(0, -30, 27, 20, '#ed3c44');
              for (let k of [-1, 1]) {
                oval(k * 11, -26, 9, 10, ink);
                oval(k * 11, -27, 8, 8, '#fff5ce');
                oval(k * 8, -25, 4, 6, ink);
                line(k * 3, -31, k * 20, -38, 4, ink);
              }
              oval(0, -12, 11, 9, ink);
              oval(0, -13, 10, 7, '#ff8970');
              oval(0, -13, 6, 4, ink);
              rect(-19, -55, 39, 12, ink);
              rect(-17, -54, 35, 9, '#e89022');
              for (let i of [-1, 0, 1]) {
                let yy = i === 0 ? -66 : -62;
                line(13 * i, -52, 16 * i, yy, 7, ink);
                line(13 * i, -52, 16 * i, yy, 5, '#ffd251');
                oval(16 * i, yy, 4, 4, ink);
                oval(16 * i, yy, 3, 3, '#ffcd40');
              }
              rect(-18, -50, 36, 3, '#ffdb59');
              oval(0, -50, 5, 5, ink);
              oval(0, -50, 3, 4, '#67e5da');
            });
          } else {
            const scale = f.index === 3 ? 7 : 5;
            const im = field.textures.get(enemyKey(field, f.index)).getSourceImage();
            ellipse(x, y, scale * 9, scale * 2, '#2f193451');
            c.drawImage(im, x - 12 * scale, y - 18 * scale + bob, 25 * scale, 19 * scale);
          }
          const top = f.id === 'giant' ? 171 : f.story ? 101 : f.index === 3 ? 146 : 107;
          block(x, y - top + 8, f.index === 3 ? 95 : f.id === 'giant' ? 78 : 43, y + 11);
          if (!moving) label(x, y - top, y + 36, '▼ ' + f.name, '#ff9f9c', 14, 1);
          continue;
        }
        let active = u === h;
        if (!u.hp) c.globalAlpha = 0.35;
        if (u.guard || u.shield || u.slot === f.cover) ellipse(x, y - 32, 37, 48, '#84eaff59', '#bdffff', 3);
        if (active) ellipse(x, y, 30, 12, '#ffdf7b59', '#ffe375', 4);
        if (u.blink > now) x += Math.sin(now / 11) * 6;
        if (u.role === 'giant') giant(x, y, 0.74, 'pal', now);
        else person(u.id, x, y, u.dir, 2.45, moving ? (act.struck ? 3 : 1) : now < u.step ? Math.floor(u.walk / 12) % 4 : 0);
        if (!u.slot && f.shoulder) giant(x - 17, y - 43, 0.21, 'pal', now);
        const near = auto && h.slot === 0 && u.slot > 0 && dist(h, u) <= 108;
        const badge = active
          ? '▼ ' + u.name
          : near
            ? 'Z 指示'
            : u.ready !== null
              ? '待機'
              : String(u.slot + 1) + ' ' + u.name;
        block(x, y - 70, 26, y + 16);
        if (a && !a.smash && a.slot === u.slot) {
          ellipse(x, y, 32, 13, '#f2414433', '#ff665f', 3);
          label(x, y - 78, y + 39, '狙い　' + u.name, '#ffae96', 15, 5);
        } else if (!moving) label(x, y - 77, y + 39, badge, active ? gold : near ? tide : '#fff5df', 14, active ? 3 : 2);
        rect(x - 21, y + 9, 42, 6, ink);
        rect(x - 20, y + 10, Math.floor(40 * u.fill), 4, u.ready !== null ? gold : tide);
        c.globalAlpha = 1;
      }
    });
    for (const e of f.fx) {
      const age = now - e.born;
      c.save();
      if (e.impact) {
        const k = Math.min(1, age / 245);
        const radius = (e.heavy ? 62 : 43) * (1 - (1 - k) ** 3);
        c.globalAlpha = 1 - k;
        const shade = e.enemy ? '#ff7057' : '#ffc03f';
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6 + .18, dx = Math.cos(a), dy = Math.sin(a);
          const reach = (radius + 10) * (i % 2 ? .72 : 1);
          c.beginPath();
          c.moveTo(e.x + dx * radius * .44, e.y + dy * radius * .44);
          c.lineTo(e.x + dx * reach, e.y + dy * reach);
          c.strokeStyle = i % 2 ? shade : '#fffbe7';
          c.lineWidth = e.heavy ? 6 : 4;
          c.stroke();
        }
        ellipse(e.x, e.y, 16 * (1 - k), 16 * (1 - k), '#fffbe7');
      } else if (e.burst) {
        c.globalAlpha = Math.max(0, 1 - age / 460);
        ellipse(e.x, e.y, e.r, e.r, '#ffb05a8a', '#fffcce', 5);
      } else {
        c.globalAlpha = Math.min(1, (940 - age) / 290);
        const y = Math.max(66, e.y - 10 - age / 22);
        plaque(e.x + 22, y, e.text, e.color, 19);
        block(e.x + 22, y - 24, c.measureText(e.text).width / 2 + 10, y + 8);
      }
      c.restore();
    }
    drawLabels();
  }
  return { mount };
})();

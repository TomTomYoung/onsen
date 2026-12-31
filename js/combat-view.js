'use strict';
const BattleView = (() => {
  const ink = '#161830',
    gold = '#ffda81',
    tide = '#7bf5df';
  function mount(f) {
    const root = el('combat'),
      tips = el('tips'),
      old = tips.innerHTML;
    tips.innerHTML = '<span>矢印 移動</span><span><kbd>ASDF</kbd> 技</span><span><kbd>W E</kbd> 対象</span><span><kbd>X</kbd> 取消</span><span><kbd>G</kbd> スロット</span><span><kbd>1〜4</kbd> 交代</span><span><kbd>Space</kbd> ステータス</span><span><kbd>Esc</kbd> 設定</span>';
    root.innerHTML = `<div class="cb-head">
      <div class="cb-enemy"><span><b>${f.name}</b><small></small></span><div><i></i></div></div>
      <div class="cb-risk"><span></span><div><i></i></div></div>
      <button data-key="m"></button><button data-key=" ">ステータス Space</button><button data-key="p">設定</button><button data-key="r">${f.practice ? '終了' : 'にげる'}</button>
    </div><div class="cb-world"><canvas width="960" height="414"></canvas><div class="cb-message"></div></div>
    <div class="cb-base">
      <div class="cb-party${f.units.length===4?' four':''}">${f.units.map((u) => `<button class="cb-unit" data-key="${u.slot + 1}"><kbd>${u.slot + 1}</kbd><span>${u.name}</span><span class="cb-stat"></span><span class="cb-queue"></span><div class="cb-gauge"><i></i></div></button>`).join('')}</div>
      <div class="cb-actions">
        <div class="cb-row"><span></span><button data-key="g" title="次のスロットへ"><kbd>G</kbd> <b></b></button><button data-key="w">◀ W</button><b class="cb-target"></b><button data-key="e">E ▶</button><button data-key="x">取消 X</button></div>
        <div class="cb-keys">${Commands.keys.map((k) => `<button data-key="${k}"><kbd>${k.toUpperCase()}</kbd> <span></span><small></small></button>`).join('')}</div>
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
      if(f.episode){
        const {book,map,cam}=f.episode;
        const [cx,cy,z]=cam;
        b.save();
        b.translate(480,228);b.scale(z,z);
        b.translate(-clamp(cx,480/z,960-480/z),-clamp(cy,228/z,536-228/z));
        (book===2||f.episode.sharedMap?AkaneArt:EpisodeArt).battleBackground(b,map);
        b.restore();
      } else if (f.story) {
        const v = f.cam,
          map = MioField.combatBase();
        b.drawImage(map, v.x, v.y, 960 / v.sx, 414 / v.sy, 0, 0, 960, 414);
      } else if (f.index === 3) {
        b.drawImage(Bathhouse.build('bath', true), 0, 24, 1248, 580, 0, 0, 960, 414);
      } else {
        // Keep the matching play equipment, vending machines and fountain on the far side.
        const sx = [0, 947, 480][f.index];
        b.drawImage(FieldArt.town(false), sx, 291, 560, 260, 0, -181, 960, 327);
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
    let hover = null;
    root.querySelectorAll('.cb-keys button').forEach(btn=>{
      btn.onpointerenter = e=>{ if (e.pointerType === 'mouse') hover=btn.dataset.key; };
      btn.onpointerleave = ()=>{hover=null;};
    });
    let stamp = '',
      shown = '';
    function text(node, v) {
      if (node.textContent !== v) node.textContent = v;
    }
    function bar(node, v) {
      node.style.transform = 'scaleX(' + clamp(v, 0, 1) + ')';
    }
    const unitNodes = f.units.map((u) => button(u.slot + 1));
    function draw({ auto, commands, picker, dialog, enemies, waiting, wet, canFlee }) {
      const now = f.time,
        hero = f.units[f.focus],
        aim = f.aim;
      const name = f.practice ? '模擬戦　' : '';
      const group=f.escorts.length>0;
      const attacker=aim ? enemies.find(e=>e.slot===aim.enemy) : enemies[(f.turn-1)%enemies.length];
      const lane=aim&&!aim.smash&&!aim.heavy&&attacker
        ? {from:attacker,to:f.units[aim.slot],stop:AttackLine.first(f,attacker,f.units[aim.slot])}:null;
      const move=f.ridge && attacker ? MountainCombat.list[attacker.species][3] : attacker?.move || f.move;
      text($('.cb-enemy b'), group ? name+'敵 残り'+enemies.length+'/'+(f.escorts.length+1)+'体' : f.name);
      text($('.cb-enemy small'), f.hp + ' / ' + f.max);
      bar($('.cb-enemy i'), f.hp / f.max);
      $('.cb-risk').classList.toggle('danger', !!aim);
      text(
        $('.cb-risk span'),
        aim
          ? (aim.smash ? '地点攻撃' : f.ridge || aim.heavy ? move : '攻撃') +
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
                    ? '次は ' + move
                    : '次の攻撃まで'),
      );
      bar($('.cb-risk i'), f.cast / f.period);
      text(button('m'), '仲間　' + (auto ? 'オート' : 'ゲージ順') + ' M');
      button('r').hidden = !canFlee && !f.practice;
      button('r').disabled = !!f.leaving;
      $('.cb-message').classList.toggle('cb-spring',wet);
      text(
        $('.cb-message'),
        lane?.stop ? f.units[lane.stop.slot].name+'が'+lane.to.name+'への射線を遮っている！'
          : lane && hero.cover && hero!==lane.to ? '赤い射線に入って'+lane.to.name+'への攻撃を弾く'
          : now < f.until
          ? f.note
          : wet
            ? (Commands.shortcut(hero,'act') ? '西の旗か東の輸送船を選び、「たたかう」で操作' : 'Space で「たたかう」を装備し、旗か輸送船を操作')
            : aim
              ? aim.smash ? '赤い円の外へ移動！' : f.units[aim.slot].name + ' が狙われている！　' + (Commands.shortcut(f.units[aim.slot],'guard') ? Commands.shortcut(f.units[aim.slot],'guard') + ' 防御' : 'Space で防御を装備')
              : f.shoulder && !f.rescued
                ? '巨人が一度だけ致命傷を防ぐ'
                : '',
      );
      for (const u of f.units) {
        const row = unitNodes[u.slot],
          active = u === hero;
        text(row.querySelector('span'), u.name);
        row.disabled = !u.hp;
        row.classList.toggle('focused', active);
        row.classList.toggle('charged', u.ready !== null);
        text(row.querySelector('.cb-stat'), 'HP ' + u.hp + '/' + u.max);
        let caption = !u.hp
          ? '戦闘不能'
          : u.queue
            ? '予約・' + u.queue.label
            : u.cover ? 'かばう'
            : u.guard
              ? '防御中'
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
      text($('.cb-row span'), 'Lv.'+level(hero.id)+'　気合 ' + hero.mp + '/6');
      text(button('g').querySelector('b'), 'スロット ' + (Commands.bank(hero) + 1));
      const act = commands.find(c=>c.id==='act');
      const selected = commands.find(c=>c.key===hover && c.range) ||
        commands.find(c=>c.id===hero.preview && c.range && (c.targetKind==='all' || c.targetKind==='party' || c.reason)) || picker || commands.find(c=>c.range) || commands[0];
      const count = picker?.opts.length || 0;
      const target = picker?.target;
      const label = target ? target.name + (count>1 ? '　'+(picker.opts.indexOf(target)+1)+'/'+count : '') : picker ? '対象なし' : '単体技なし';
      text($('.cb-target'),label);
      $('.cb-target').style.fontSize=label.length>12?'12px':'';
      button('w').disabled = button('e').disabled = count<2;
      button('x').disabled = !hero.queue && !hero.path.length && !hero.cover;
      for (const cmd of commands) {
        const btn = button(cmd.key);
        const caption=btn.querySelector('span');
        text(caption,cmd.label);
        caption.style.fontSize=cmd.label.length>=7?'13px':'';
        text(btn.querySelector('small'),cmd.hint);
        btn.classList.toggle('queued',hero.queue?.command===cmd.id);
        btn.classList.toggle('preview',selected===cmd);
        btn.title = Commands.rangeText({...cmd,target:cmd.targetKind})+'　'+cmd.desc;
        btn.disabled = !!cmd.reason;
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
      const id = [f.action?.pose!=null?f.action.elapsed:Math.floor(now/25), f.focus, wet, target?.id, selected.id,...f.units.map(u=>Weapons.get(u).id), f.fx.length,
        hero.queue?.key, f.hp, hero.x, hero.y, f.props.filter(o=>o.spent).length].join(':');
      if (id === stamp) return;
      stamp = id;
      c.imageSmoothingEnabled = false;
      c.drawImage(bg, 0, 0);
      drawStage(c, f, wet, enemies, selected, act, lane);
    }
    return {
      draw,
      hoverKey: () => hover,
      change,
      destroy() {
        root.onclick = null;
        root.hidden = true;
        root.innerHTML = '';
        tips.innerHTML = old;
      },
    };
  }
  function drawStage(c, f, wet, enemies, selected, actCommand, lane, gallery=false) {
    const now = f.time,
      bob = Math.sin(now / 260) * 3,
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
    const isTarget = t => (selected.targetKind==='all' || selected.targetKind==='party')
      ? selected.opts.some(p=>p.id===t.id) : selected.target?.id === t.id;
    if (selected.range && !h.cover) {
      c.save();
      if (selected.id==='act' && selected.range!==240 && f.props.some(o=>!o.spent)) {
        c.setLineDash([3,7]);
        ellipse(h.x,h.y,240,240,'#0000','#ffd67e',2);
      }
      c.setLineDash([10,6]);
      ellipse(h.x,h.y,selected.range,selected.range,'#42e6d916','#11243fa8',5);
      ellipse(h.x,h.y,selected.range,selected.range,'#0000','#85ffe0',2);
      c.restore();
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
    const guest=(x,y,h)=>{
      if(gallery||!IdleSprites.draw(c,art,1,ScenarioMotion.idleAt('mio',now),x,y,h*.92,true,false))
        BattleArt.actor(c,0,x,y,true,0,false,0,h);
    };
    MioArt.withIdle(gallery?null:now,()=>MioArt.paint(c, ({ person, disk, giant, local, oval, rect, fist, silver, line }) => {
      if (!gallery && f.id === 'giant') {
        const berth=SpringStage.battle;
        if(!wet)local(berth.x,berth.y,1.5,()=>disk(0,-6));
        const p=SpringStage.toStake(now);
        const mx=(2*p.x-f.cam.x)*f.cam.sx,my=(2*p.y-f.cam.y)*f.cam.sy;
        if(now<1740 && wet) person(0,mx,my,p.dir,2.2,p.frame);
        else {
          const pull=f.aim?.smash?Math.max(0,2650-(f.period-f.cast)):500;
          const lean=1-MioScenes.beat(pull,0,330);
          guest(646-19*lean,101+4*lean,73);
        }
      }
      if (!gallery && f.id === 'invader') {
        person('boy', 61, 210, 3, 1.9);
        guest(117,201,75);
        person('girl', 67, 139, 3, 2);
      }
      if(f.dryUntil>now){
        rect(0,0,960,414,'#c9955340');
        label(480,36,64,'水が戻るまで '+Math.ceil((f.dryUntil-now)/1000)+'秒',gold,16,4);
      }
      if(f.eruptAt && f.eruptAt-now<1700)ellipse(f.props[0].x,f.props[0].y,120,88,'#ff604042','#ff9078',3);
      for (const o of f.props) {
        if (o.spent) continue;
        const x = o.x,
          y = o.y,
          on = actCommand?.opts.includes(o);
        if (isTarget(o)) ellipse(x,y,36,16,'#ffdf6a66','#fff191',4);
        ellipse(x, y, 26, 10, on ? '#87fff6bd' : '#17142b49', on ? tide : gold, 3);
        local(x, y, 1.5, () => {
          if(o.id==='scene')EpisodeArt.battleProp(c,o.name);
          else if (o.type==='ridge')MountainArt.tool(c,o.tool,0,0,42);
          else if (o.id === 'disk') disk(0, -6);
          else if (o.id === 'west') {
            rect(-6, -36, 4, 36, ink);
            rect(-5, -35, 2, 34, gold);
            rect(-3, -36, 22, 15, ink);
            rect(-2, -35, 20, 13, '#dd3352');
            rect(0, -34, 18, 2, '#ff995d');
          } else if (o.type === 'heal') {
            FieldArt.prop(c,8,0,0,33,26);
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
          } else if (o.id==='bucket' || (o.id==='ammo' && f.index===3)) {
            BattleArt.draw(c,'bucket',0,0,27);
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
        const height = o.id === 'disk' ? 84 : o.id === 'west' ? 64 : 52;
        block(x, y - height + 7, o.id === 'disk' ? 67 : 26, y + 11);
        label(x, y - height, y + 36, on ? (isTarget(o) ? actCommand.key.toUpperCase()+' ' : '') + o.label : o.name, on ? tide : gold, 15, on ? 4 : 1);
      }
      if(lane){
        const {from,to,stop}=lane;
        const trace=(a,b,col)=>{
          c.save();
          c.beginPath();c.moveTo(a.x,a.y-38);c.lineTo(b.x,b.y-38);
          c.strokeStyle='#250f22a8';c.lineWidth=6;c.stroke();
          c.setLineDash([10,5]);c.lineDashOffset=-now/32;
          c.strokeStyle=col;c.lineWidth=3;c.stroke();
          c.restore();
        };
        if(stop)trace(stop,to,'#79fff1');
        trace(from,stop||to,'#ff5354');
      }
      const act = f.action;
      // Sort sprites at their displayed feet. Their home coordinates never move.
      const pose=AttackArt.sample(act);
      let progress = 0;
      if (pose) progress=pose.progress;
      else if (act) {
        const { elapsed, contact, hold, back } = act;
        const returning = elapsed - contact - hold;
        progress = returning > 0 ? (1 - Math.min(1, returning / back)) ** 2
          : Math.min(1, elapsed / contact) ** 1.4;
        const src = act.slot < 0 ? EnemyGroup.at(f,act.slot) : f.units[act.slot];
        if (act.special) {
          progress=0;
        } else if (act.projectile) {
          if (!act.beam && elapsed < contact) WeaponArt.missile(c,act,src);
          progress=0;
        } else if ((act.dx||act.dy) && progress > .05 && progress < .98) {
          for (let j = 0; j < 5; j++) {
            const t = clamp(progress + (returning > 0 ? 1 : -1) * (.1 + .025*j), 0, 1);
            const shade = act.slot < 0 ? '#ffa091' : '#fff6ae';
            const dy = src.y - 23 - j * 7;
            line(Math.round(src.x + act.dx*t), Math.round(dy + act.dy*t),
              Math.round(src.x + act.dx * progress), Math.round(dy + act.dy * progress), 2, j%2 ? ink : shade);
          }
        }
      }
      // Spectators have no unit slot, target, gauge, collision or guard stance.
      for(const a of f.episode?.spectators||[]){
        const idle=ScenarioMotion.idleAt(a.id,f.episode.idleMs+now);
        IdleSprites.draw(c,art,a.row,idle,a.x,a.y,a.h,a.left,false,a.back);
        block(a.x,a.y-a.h,a.h*.3,a.y+5);
      }
      const list = f.units.concat(enemies.map(e=>({...e,enemy:true})))
        .map(u => ({ u, dy: u.slot === act?.slot ? act.dy * progress : 0 }))
        .sort((a, b) => {
          if (act?.sign && (a.u.slot===act.slot || b.u.slot===act.slot)) return a.u.slot===act.slot?1:-1;
          return a.u.y + a.dy - b.u.y - b.dy;
        });

      for (const {u, dy} of list) {
        const moving = u.slot === act?.slot;
        let x = Math.round(u.x + (moving ? act.dx * progress + (pose?.shift||0) : 0)),
          y = Math.round(u.y + dy);
        if (u.enemy) {
          const cycle=gallery?now:ScenarioMotion.costumeTime('foe'+u.slot,now);
          const rest=gallery||moving?null:ScenarioMotion.idleAt('foe'+u.slot,now);
          const faceLeft=x>=f.units[0].x;
          const rear=!gallery&&(moving?act.dy < -Math.abs(act.dx):
            f.units[0].y-u.y < -Math.abs(f.units[0].x-u.x));
          if (isTarget(u)) ellipse(x,y,u.slot===-1 && f.index===3?97:45,16,'#ffc13558','#ffe887',4);
          if (now < f.flinch && f.struck === u.slot) x += Math.sin(now / 14) * 7;
          if(act && act.victim===u.slot && act.struck){
            const t=(act.elapsed-act.contact)/440;
            if(t<1&&['shovel','crowbar','jack'].includes(act.weapon))
              y-=Math.round((act.weapon==='jack'?18:33)*Math.sin(Math.PI*t));
          }
          // During approach and retreat the feet follow the distance along
          // the existing attack path. Contact and special poses keep priority.
          const dash=!gallery&&moving&&progress>0&&progress<.98&&Math.hypot(act.dx,act.dy)>8;
          const step=dash?Math.hypot(act.dx,act.dy)*progress/13:0;
          if(f.episode){
            const enemy=f.episode.enemies[-u.slot-1];
            const row=enemy.row, height=enemy.height;
            const idle=rest||ScenarioMotion.idleAt('foe'+u.slot,now);
            if(!(dash&&GaitSprites.draw(c,art,row,step,x,y,height,faceLeft,true,rear))){
              IdleSprites.draw(c,art,row,idle,x,y,height,faceLeft,true,rear);
            }
          }else if(f.ridge){
            const i=u.species;
            const height=MountainArt.width[i]*1.05;
            if(!(dash&&GaitSprites.draw(c,art,104+i,step,x,y,height,faceLeft,true,rear))&&
               !(rest&&IdleSprites.draw(c,art,104+i,rest,x,y,height,faceLeft,true,rear)))
              MountainArt.foe(c,i,x,y,cycle,1.1,moving?progress:0,a?.enemy===u.slot ? .65 : 0,!faceLeft);
          }else if (f.id === 'giant') {
            if (a?.smash) {
              const k = MioScenes.beat(2650-(f.period-f.cast),350,740);
              const startX = gallery ? x - 85 : 407;
              x = Math.round(startX + (x - startX) * k);
              if(!gallery)y = Math.round(210 + (y - 210) * k);
              giant(x, y, 1.67, 'control', now,true);
              const t = clamp(1 - (f.period - f.cast) / 390, 0, 1);
              if (t > 0) {
                const endX = x - 75 + (a.x - x + 75) * t,
                  endY = y - 70 + (a.y - y + 70) * t;
                line(x - 75, y - 70, endX, endY, 24, ink);
                line(x - 75, y - 70, endX, endY, 18, '#bd384a');
                fist(endX, endY, 1.6);
              }
            } else {
              if(!(dash&&GaitSprites.draw(c,art,129,step,x,y,160,faceLeft,true,rear))&&
                 !(rest&&IdleSprites.draw(c,art,129,rest,x,y,160,faceLeft,true,rear)))
                giant(x,y,1.67,'control',now,true);
              if(wet && !moving){
                ellipse(x,y-5,70,11,'#168a8caa');
                c.save();
                c.translate(x,y-4);
                c.scale(1.33,1.4);
                RpgPaint.ripples(c,0,0,now);
                c.restore();
              }
            }
          } else if (f.id==='slime') {
            if(!gallery)guest(f.released?795:x+75,f.released?348:y-9,74);
            if (!f.released) {
              line(x,y-13,x+75,y-16,13,'#106383');
              line(x,y-15,x+75,y-18,7,'#52e2d2');
              line(x+58,y-18,x+86,y-19,4,'#a2feee');
            }
            BattleArt.shadow(c,x,y,50);
            const swollen = f.released && (f.aim || moving);
            if(!(dash&&GaitSprites.draw(c,art,swollen?141:140,step,x,y,swollen?124:110,faceLeft,true,rear,false))&&
               !(rest&&IdleSprites.draw(c,art,swollen?141:140,rest,x,y,swollen?124:110,faceLeft,true,rear,false)))
              BattleArt.draw(c,swollen?'swollen':'puddle',x,y+Math.round(bob/2),swollen?124:110);
          } else {
            const key = f.story && f.id!=='invader' ? 'drone' : u.key;
            const wind = a?.heavy && a.enemy===u.slot ? clamp((1950-f.period+f.cast)/470,0,1) : 0;
            BattleArt.foe(c,key,x,y,cycle,moving?progress:0,wind,rest,faceLeft,dash?step:null,rear);
          }
          if(gallery)continue;
          const top = f.episode?f.episode.enemies[-u.slot-1].height+8:f.ridge?MountainArt.width[u.species]+15:u.slot<-1 ? 108 : f.id === 'giant' ? 171 : f.story ? 115 : f.index === 3 ? 151 : 113;
          block(x, y - top + 8, f.index===3 && u.slot===-1 ? 131 : f.id==='giant' ? 83 : 51, y + 11);
          if (f.escorts.length) {
            rect(x-32,y+6,64,6,ink);
            rect(x-31,y+7,Math.ceil(62*u.hp/u.max),4,'#ff7c86');
            // The full name can be hidden by nearby sprites. Keep the letter on the HP bar.
            if (u.suffix && !moving) plaque(x+(x>f.enemy.x+10?36:-36),y+14,u.suffix,isTarget(u)?gold:'#fff5df',13);
          }
          if (!moving) label(x,y-top,y+37,(isTarget(u)?'▼ ':'')+u.name+(f.escorts.length?' '+u.hp:''),isTarget(u)?gold:'#ffb2ab',15,isTarget(u)?5:1);
          continue;
        }
        if(u.swallowed>now)continue;
        let active = u === h;
        if (!u.hp) c.globalAlpha = 0.35;
        if (u.guard || u.shield) ellipse(x, y - 32, 37, 48, '#84eaff59', '#bdffff', 3);
        if (u.cover && !(u.bound>now)){
          const r=AttackLine.radius(u),ready=lane?.stop?.slot===u.slot;
          ellipse(x,y-38,r,r,ready?'#00ffe448':'#86dff331',ready?'#76ffec':'#b6eafb',ready?4:2);
        }
        if (active && !gallery) ellipse(x, y, 30, 12, '#ffdf7b59', '#ffe375', 4);
        if (u.blink > now) x += Math.sin(now / 11) * 6;
        if (u.charged) {
          ellipse(x,y-2,26,8,'#ffa82e36','#ffda70',2);
          for (let i=0;i<6;i++) {
            const k=(now/800+i/6)%1;
            rect(x+(i%2?1:-1)*(22+i%3*4),y-11-k*46,3,6,'#ffdb7c');
          }
        }
        const left=moving && act.sign ? act.sign<0 : (moving?act.targetX:f.enemy.x)<u.x;
        const equipped=Weapons.get(u).id;
        const idle=!moving && !u.guard && !(now<u.step) && !u.form ? AttackArt.lookup(u,equipped) : null;
        const weapon=moving ? act.weapon||act.hand : equipped;
        const hand=u.role==='hero'||equipped!=='bare'||(weapon&&weapon!=='bare') ?
          {weapon,attacking:moving}:null;
        c.save();
        const rest=gallery||moving||!u.hp||now<u.step?null:ScenarioMotion.idleAt('party'+u.slot,now);
        const stepping=!gallery&&!moving&&u.hp&&now<u.step;
        const row=(rest||stepping)&&(u.role==='giant'?139:u.form?IdleSprites.resolve(u.form,true):u.id+1);
        const height=u.role==='giant'?84:78,face=stepping?u.dir===3:left;
        if((stepping&&GaitSprites.draw(c,art,row,u.gait??2,x,y,height,face,!!u.running,u.dir===2))||
           (rest&&IdleSprites.draw(c,art,row,rest,x,y,height,left,true,u.dir===2))){
          if(weapon&&weapon!=='bare'&&!u.guard&&!u.form){
            c.translate(x,y);
            if(face)c.scale(-1,1);
            const col=rest?IdleSprites.frame(rest,true):2;
            c.translate(u.role==='giant'?29:20+col,-41+col*2);
            WeaponArt.held(c,weapon,0,false,u.role==='giant'?7:4);
          }
        }
        else if (moving && pose) AttackArt.draw(c,act,pose,x,y);
        else if (idle!=null && equipped!=='bare') {
          // Keep the grip and silhouette of the first drawing between attacks.
          AttackArt.draw(c,{pose:idle,weapon:equipped,sign:left?-1:1},{frame:0,lift:0},x,y);
        }
        else if (u.role === 'giant') {
          c.save();
          c.translate(x,y);
          if(left)c.scale(-1,1);
          giant(0,0,.85,'pal',now,true);
          if(weapon && (!u.guard || moving)){
            c.translate(33,-22+Math.round(Math.sin(now/320)*1.105));
            WeaponArt.held(c,weapon,moving?progress:0,moving,7);
          }
          c.restore();
        }
        else if (u.form || (moving && act.kick)) {
          AkaneArt.battlePose(c,moving && act.kick ? 'yKick' : u.form,x,y,(moving?act.targetX:f.enemy.x)<u.x);
        }
        else BattleArt.actor(c,u.id,x,y,left,moving ? progress : 0,u.guard,now<u.step?u.walk/10:0,84,hand);
        c.restore();
        if (!u.slot && f.shoulder && !f.rescued) giant(x<96?x+68:x-70,y-10,.72,'pal',now);
        if(gallery)continue;
        const badge = u.bound>now?'拘束中':u.poison?'毒 ×'+u.poison:u.charged?'力ため中':active ? '▼ ' + u.name : u.ready !== null ? '待機' : String(u.slot+1)+' '+u.name;
        block(x, y - 83, 36, y + 16);
        if (a && !a.smash && a.slot === u.slot) {
          ellipse(x, y, 32, 13, lane?.stop?'#57ffe833':'#f2414433', lane?.stop?tide:'#ff665f', 3);
          label(x, y - 91, y + 39, (lane?.stop?'保護　':'狙い　') + u.name, lane?.stop?tide:'#ffae96', 15, 5);
        } else if (!moving) label(x, y - 91, y + 39, badge, active ? gold : '#fff5df', 14, active ? 3 : 2);
        rect(x - 21, y + 9, 42, 6, ink);
        rect(x - 20, y + 10, Math.floor(40 * u.fill), 4, u.ready !== null ? gold : tide);
        c.globalAlpha = 1;
      }
      if(lane?.stop)ellipse(lane.stop.x,lane.stop.y-38,6,6,'#fcffff','#0ca8b7',3);
      if(pose && act.weapon)MotionEffects.draw(c,act,f);
      if (act?.beam && Math.abs(act.elapsed-act.contact)<105) {
        const hero=f.units[act.slot],dx=act.targetX-hero.x,dy=act.targetY-hero.y;
        const scale=560/(Math.hypot(dx,dy)||1);
        c.save();c.beginPath();c.moveTo(hero.x,hero.y-39);
        c.lineTo(hero.x+dx*scale,hero.y-39+dy*scale);
        c.strokeStyle='#279cff';c.lineWidth=10;c.stroke();
        c.strokeStyle='#fffbd5';c.lineWidth=5;c.stroke();c.restore();
      }
      if (act?.special && act.elapsed < act.contact) {
        BattleArt.special(c,act,f.enemy,act.elapsed/act.contact,act.special);
      }
    }));
    for (const e of f.fx) {
      const age = now - e.born;
      c.save();
      if (e.heal) {
        BattleArt.heal(c,e.x,e.y,Math.min(1,age/770));
      } else if (e.deflect) {
        const u=Math.min(1,age/330);
        c.globalAlpha=1-u;
        ellipse(e.x,e.y,9+36*u,9+36*u,'#75f8ff66','#d2fffd',4);
        c.translate(e.x,e.y);
        for(let j=0;j<10;j++){
          c.rotate(Math.PI/5);
          c.fillStyle=j%2?'#fff7be':'#6afff5';
          c.fillRect(10+u*56,-2,18*(1-u),4);
        }
      } else if (e.impact && e.sign) {
        AttackArt.impact(c,e,age);
      } else if (e.impact) {
        BattleArt.impact(c,e.x,e.y,Math.min(1,age/(e.heavy?340:235)),e.heavy,e.enemy);
      } else if (e.fire || (e.burst && e.weapon==='fire')) {
        WeaponArt.flame(c,e,age);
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
    if(!gallery)drawLabels();
  }
  // The motion viewer plays snapshots, without the live command HUD or
  // story bystanders. Use the same positions, effects and attack geometry.
  function drawMotion(c,f,hideFoe=false){
    const enemies=hideFoe?[]:EnemyGroup.living(f);
    const a=f.aim,from=a&&!a.heavy&&!a.smash&&enemies.find(e=>e.slot===a.enemy);
    const to=from&&f.units[a.slot];
    const lane=to?{from,to,stop:AttackLine.first(f,from,to)}:null;
    drawStage(c,f,false,enemies,{},null,lane,true);
  }
  return { mount, drawMotion };
})();

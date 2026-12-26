'use strict';

// Reopened bathhouse. Travel and cleaning run on a separate clock from the estate.
const BathJobs = (() => {
  const state = () => S.bathJobs ??= {
    stage: 0,
    cleans: 0,
    best: null,
    races: 0,
    wins: 0
  };
  const labels = ['サウナの扉へ', '青いワゴンを動かす', '地下１階のボイラー室で録画を調べる', 'ランドリーの三号機を調べる', '地下２階の岩風呂へ子ザメを運ぶ', '大浴場の裏階段へ水の道を作る', '地下湯へ戻り、澪とマットを広げる', '地下湯に親子が戻った'];
  const names = {
    floor: '大浴場・洗い場',
    sauna: 'サウナと水風呂',
    landing: '地下１階・踊り場',
    boiler: '地下ボイラー室',
    wash: '地下コインランドリー',
    rock: '地下２階・地下湯'
  };
  let active;
  function menu() {
    if (S.area !== 6 || !S.wins[3]) return;
    const b = state();
    const opts = [[b.stage === 7 ? '親子を見に行く' : b.stage ? 'サメ救出の続き' : '風呂にサメが出る', () => open('shark'), 'primary'], [b.cleans ? 'もう一走' : '風呂掃除', () => open('solo')], ...(b.cleans ? [['左右対抗', () => open('race')]] : []), ['館内を見る', () => open('visit')], ['戻る', closePanel]];
    dialog('浴場の仕事', (b.stage ? 'サメ　' + labels[b.stage] : '澪「水風呂から、サメがいなくなっちゃって……」') + '<br>掃除　' + (b.cleans ? b.cleans + ' 回　最速 ' + b.best.toFixed(1) + ' 秒' : '未挑戦') + (b.races ? '　対抗 ' + b.wins + ' 勝 ' + (b.races - b.wins) + ' 敗' : ''), opts, 0, closePanel, 'ひなた湯　番台');
  }
  function open(job) {
    active?.();
    const b = state(),
      chase = job === 'shark' && b.stage < 7;
    const ctrl = new AbortController(),
      opt = {
        capture: true,
        signal: ctrl.signal
      };
    const keys = new Set();
    let run = null,
      room,
      canvas,
      clock = 0,
      frame,
      previous,
      tag = '',
      step = 0;
    let cleanup = false;
    let hero,
      goal = null,
      action = null,
      lines = [],
      after = null,
      age = 0;
    const race = job === 'race',
      clean = race || job === 'solo';
    panel('<div id="bathJob"><div class="j-top"><b></b><span id="j-left"></span><span id="j-time"></span><button id="j-back">番台に戻る</button></div>' + '<canvas id="j-map"></canvas><div class="j-foot"><div id="j-msg"></div><button id="j-do"></button></div></div>', [], exit, 'bathing');
    const ui = {
      msg: el('j-msg'),
      left: el('j-left'),
      timer: el('j-time'),
      title: el('bathJob').querySelector('b'),
      act: el('j-do')
    };
    canvas = el('j-map');
    const c = canvas.getContext('2d');
    function exit() {
      abort();
      menu();
    }
    function abort() {
      cancelAnimationFrame(frame);
      ctrl.abort();
      active = null;
    }
    active = abort;
    el('j-back').onclick = exit;
    ui.act.onclick = interact;
    function pause() {
      keys.clear();
      goal = null;
      action = null;
      run?.clear();
      previous = null;
    }
    function say(list, end = null) {
      pause();
      lines = list.slice();
      after = end;
      age = 0;
      sync();
    }
    function stage(n) {
      b.stage = n;
      save();
    }
    function warp(r, x = 240, y = 201) {
      room = r;
      pause();
      hero = {
        x,
        y,
        dir: 2
      };
      age = 0;
      canvas.width = 480;
      canvas.height = 238;
      c.imageSmoothingEnabled = false;
      ui.title.textContent = names[r];
      ui.left.textContent = chase ? 'サメ救出' : '館内見学';
      ui.timer.textContent = '';
      sync();
    }
    function play(shark) {
      pause();
      ui.title.textContent = shark ? 'サウナ救出' : race ? '左右対抗' : '風呂掃除';
      ui.act.hidden = false;
      ui.act.textContent = 'やり直す';
      ui.act.disabled = false;
      run = bathRun(canvas, shark ? 1 : 0, race, ui, (seconds, won) => {
        if (shark) {
          stage(1);
          say(['爺さん「風呂場で走る奴があるか！」', '澪「今のは私が走れって言いました」', '爺さん「じゃ、あんたもだ」', '爺さん「あのサメな、人のいないほうへばっかり突っ込んどったぞ。何を追ってたんだ？」', '用務員「水風呂の角、鏡の下、引き戸……同じ高さに青い塗料がついてる」'], () => {
            run = null;
            warp('floor', 360, 118);
          });
          return;
        }
        const best = !b.best || seconds < b.best;
        b.best = Math.min(b.best ?? Infinity, seconds);
        b.cleans++;
        if (race) {
          b.races++;
          if (won) b.wins++;
        }
        save();
        ui.left.textContent = best ? '自己新記録' : '最速 ' + b.best.toFixed(1) + ' 秒';
        Landline.knock();
        cleanup = b.cleans === 1;
        say([race ? (won ? '用務員の勝ち！' : '澪の勝ち！') + '　どちらの洗い場も掃除完了。' : '掃除完了！　' + seconds.toFixed(1) + ' 秒', ...(b.cleans === 1 ? ['澪「用務員さん。そこ、そこ」', '振り返ると、いま通った所に長靴の跡が点々とついている。', '澪「ふふっ。だから私、最後は後ろ向きに出るの」'] : []), ...(b.stage === 7 ? ['爺さんが「風呂場を走るな」の貼り紙を指さした。', '澪の字で「ただし、清掃中の係員を除く」と書き足してある。'] : [])], exit);
      });
    }
    function things() {
      const all = [];
      const add = (id, name, x, y, fn, main = false) => all.push({
        id,
        name,
        x,
        y,
        fn,
        main
      });
      const door = (r, x, y, px, py, main = false) => add(r, names[r].split('・').at(-1), x, y, () => warp(r, px, py), main);
      const goal = chase ? b.stage : -1;
      if (room === 'floor') {
        door('sauna', 391, 104, 83, 193, goal === 0);
        door('landing', 72, 104, 92, 187, goal === 2 || goal === 6);
        add('cart', '青いワゴン', 379, 194, cart, goal === 1);
        add('lobby', '番台へ', 240, 217, exit);
        if (goal === 5) {
          if (!b.mopped) add('mop', '客用通路を拭く', 245, 196, () => {
            b.mopped = true;
            save();
            say(['乾いた線の手前で背びれが向きを変えた。客用通路にはもう入れない。']);
          }, true);
          if (!b.poured) add('pour', '桶で水をまく', 149, 143, () => {
            b.poured = true;
            save();
            say(['桶の水が裏階段の濡れた跡につながった。']);
          }, true);
          if (b.mopped && b.poured) add('lead', 'サメを誘導する', 300, 142, () => {
            stage(6);
            tag = 'lead';
            say(['用務員「……ついてきた。澪さん、今そっちへ！」'], () => {
              tag = '';
              warp('landing', 94, 188);
            });
          }, true);
        }
      }
      if (room === 'sauna') {
        door('floor', 74, 205, 383, 132, goal === 1);
        add('saunaDoor', 'サウナの扉', 378, 124, () => {
          if (goal === 0) {
            tag = 'boot';
            say(['爺さん「足の下だ、馬鹿！」', '片方の長靴がすぽんと脱げた。水たまりから背びれが出ている。', '澪「乾いたマットのところで曲がった！　濡れてさえいれば、壁でも泳げるんだわ」', '澪「私が扉を開けます。モップでサウナの前の水を三筋とも切って！」'], () => {
              tag = '';
              play(true);
            });
          } else if (b.stage === 7) {
            const loot = ['黄色い洗面器', '片方のゴム長靴', '木の砂時計'];
            b.visits = (b.visits || 0) + 1;
            save();
            say(['爺さん「足の下だ！」　……今日は' + loot[b.visits % 3] + 'が転がっている。']);
          } else say([b.stage ? 'サウナは空だ。扉の下に鼻先の跡が残っている。' : '砂時計の砂が落ちていく。隣は水風呂だ。']);
        }, goal === 0);
        add('cold', '水風呂', 119, 119, () => say([goal === 0 ? '栓が抜いてある。歯形のついた黄色い洗面器が一つ。' : '水風呂の縁を手でなぞると、小さな青い塗料がついた。']));
      }
      if (room === 'landing') {
        door('boiler', 82, 103, 244, 196, goal === 2);
        door('wash', 391, 103, 244, 196, goal === 3);
        door('rock', 241, 105, 240, 199, goal === 4 || goal === 6);
        door('floor', 85, 203, 88, 128, goal === 5 || goal === 0 || goal === 1);
        add('up', '番台へ', 389, 204, exit);
      }
      if (room === 'boiler') {
        door('landing', 238, 209, 88, 131, goal !== 2);
        add('monitor', '録画を巻き戻す', 321, 122, () => {
          if (goal !== 2 && b.stage < 3) return say(['設備係「今朝の作業通路の映像なら残ってますよ」']);
          tag = 'film';
          say(['今朝６時。地下湯から出てきた澪が、濡れた足拭きマットを青いワゴンに放り込んだ。', 'マットの中で小さな背びれがくるりと回る。ワゴンの底から水が垂れ、階段へ続いていく。', '早送りすると、澪がワゴンを地下へ戻した。澪「あ、いけない。あのマット、私……」', '廊下の向こうから、洗濯の終了音が聞こえた。'], () => {
            if (goal === 2) stage(3);
            tag = '';
            sync();
          });
        }, goal === 2);
        add('meter', '増築図と温度計', 104, 125, () => say(['地上の大浴場と地下の岩風呂。湯温の計器が二つ並んでいる。', '図面の端に鉛筆で「ここから先、掘るな。湯が出た」。']));
      }
      if (room === 'wash') {
        door('landing', 240, 203, 388, 132, goal !== 3);
        add('washer', '三号機を開ける', 377, 126, () => {
          if (goal !== 3) return say([b.stage >= 4 ? '丸窓の内側に小さな歯形が残っている。' : '扉は閉まっている。']);
          say(['丸窓の向こうで、濡れたマットの上を子ザメが泳いでいる。', 'おばさん「三番？　あれ、まだお金入れてないわよ」', '澪「サメの騒ぎで呼ばれて、回すの忘れてた……」', 'マットの四隅をつかんだ。子ザメが泳ぐたび、ぐいっと腕が引かれる。地下湯まで運ぼう。'], () => {
            stage(4);
            sync();
          });
        }, goal === 3);
        add('cloth', '畳み台', 112, 169, () => say([b.cleans ? '端まで縫い直したモップの替え布が並んでいる。' : '洗い立てのシーツが畳んである。']));
      }
      if (room === 'rock') {
        door('landing', 239, 211, 238, 134, goal !== 4 && goal !== 6);
        add('spring', goal === 6 ? 'マットを広げる' : goal === 4 ? '子ザメを澪に預ける' : '岩の隙間をのぞく', 240, 143, () => {
          if (goal === 4) {
            return say(['澪「私がこの子を見てます。親の方をこっちへ呼べるかしら？」', '用務員「来たときの水の跡が、裏階段に残ってます。洗い場のほうをつなぎ直してきます」'], () => {
              stage(5);
              sync();
            });
          }
          if (goal === 6) {
            tag = 'together';
            return say(['澪「用務員さん、こっち持って！」　二人でマットを広げる。', '子ザメが跳ねて、親ザメの口の中へすっぽり入った。', '用務員「……食べちゃった！」', '澪「待って。見てて」', '岩の隙間の向こうで親が口を開くと、子ザメが泳ぎ出した。親の鼻先をひと回りして、また口へ戻った。', '後日、岩風呂の周りに乾いた石の帯ができた。ワゴンにも新しい注意書きが一枚。', '「ポケットの中の小銭と、マットの中のサメをお確かめください」'], () => {
              stage(7);
              tag = '';
              sync();
            });
          }
          say([b.stage === 7 ? '小さな背びれが大きな背びれを追い越した。今日も爺さんがいちばんに見にきた。' : '岩の隙間の向こうに、地底湖が広がっている。', '澪「祖父が増築のとき掘り当てたんです。山のお湯が止まった朝も、ここだけは湧いてたの。岩風呂一つ分だけね」']);
        }, goal === 4 || goal === 6);
      }
      return all;
    }
    function cart() {
      if (!chase || b.stage !== 1) return say([b.stage === 7 ? 'ポケットの中の小銭と、マットの中のサメをお確かめください。' : 'マット用のワゴンだ。青い塗装が角だけ剝げている。']);
      tag = 'cart';
      say(['ワゴンを引くと、サメがその後ろの戸に突っ込んだ。元へ戻すと、反対側の戸へ突っ込む。', '澪「これ、朝いちばんに地下湯のマットを集めて、こっちの洗い場を回って……」', '用務員「地下の作業通路の録画を見せてもらえますか」'], () => {
        stage(2);
        tag = '';
        sync();
      });
    }
    function closest() {
      return things().map(o => ({
        ...o,
        d: Math.hypot(o.x - hero.x, o.y - hero.y)
      })).filter(o => o.d <= 39).sort((a, b) => a.d - b.d)[0];
    }
    function sync() {
      if (lines.length) {
        ui.msg.textContent = lines[0];
        ui.act.textContent = '次へ　▼';
        ui.act.disabled = false;
      } else if (!run) {
        const near = closest();
        ui.msg.textContent = chase ? labels[b.stage] : '矢印で歩き、近くでＡ。行き先を直接押しても移動できます。';
        ui.act.textContent = near ? 'Ａ　' + near.name : 'Ａ　調べる';
        ui.act.disabled = !near;
      }
    }
    function interact() {
      if (lines.length) {
        lines.shift();
        age = 0;
        if (!lines.length && after) {
          const fn = after;
          after = null;
          fn();
        }
        if (!ctrl.signal.aborted) sync();
        return;
      }
      if (run) return play(!clean);
      const target = closest();
      if (target) {
        pause();
        target.fn();
      }
    }
    const xy = e => {
      const box = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - box.left) * 480 / box.width,
        y: (e.clientY - box.top) * 238 / box.height
      };
    };
    function point(e, press) {
      if (lines.length) {
        if (press) interact();
        return;
      }
      if (run) return run.point(e);
      const p = xy(e);
      action = things().filter(o => Math.abs(p.x - o.x) < 43 && p.y >= o.y - 47 && p.y <= o.y + 12).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      goal = action || {
        x: clamp(p.x, 31, 450),
        y: clamp(p.y, 101, 217)
      };
    }
    canvas.onpointerdown = e => {
      canvas.setPointerCapture(e.pointerId);
      point(e, true);
    };
    canvas.onpointermove = e => {
      if (e.buttons && !lines.length) point(e, false);
    };
    window.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      e.stopImmediatePropagation();
      e.preventDefault();
      if (k === 'escape' || k === 'x') {
        if (!e.repeat) exit();
        return;
      }
      if (!e.repeat && ['a', 'z', 'enter', ' '].includes(k) && (!run || lines.length)) return interact();
      if (lines.length) return;
      if (run) run.keys.add(k);else if (k.startsWith('arrow')) {
        keys.add(k);
        goal = action = null;
      }
    }, opt);
    window.addEventListener('keyup', e => {
      const k = e.key.toLowerCase();
      keys.delete(k);
      run?.keys.delete(k);
    }, opt);
    window.addEventListener('blur', pause, opt);
    document.addEventListener('visibilitychange', pause, opt);
    function move(dt) {
      const h = hero;
      let dx = +keys.has('arrowright') - keys.has('arrowleft'),
        dy = +keys.has('arrowdown') - keys.has('arrowup');
      if (goal) {
        dx = goal.x - h.x;
        dy = goal.y - h.y;
      }
      const length = Math.hypot(dx, dy);
      if (goal && length < (action ? 19 : 2)) {
        const fn = action?.fn;
        pause();
        if (fn) fn();
        return;
      }
      if (!length) {
        step = 0;
        return;
      }
      const d = Math.min(dt * 144, goal ? length : 100);
      h.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 0 : 2;
      h.x = clamp(h.x + d * dx / length, 31, 450);
      h.y = clamp(h.y + d * dy / length, 101, 217);
      step = Math.floor(clock * 11) % 4;
      sync();
    }
    function draw() {
      const t = clock,
        cyan = '#64ede0',
        cream = '#fff1c4',
        ink = '#1e2038',
        dark = '#343658',
        wood = '#995532',
        gold = '#ffc763';
      MioArt.paint(c, ({
        local,
        rect: r,
        oval: o,
        line,
        rock,
        text,
        person
      }) => {
        const box = (x, y, w, h, col) => {
          r(x - 1, y - 1, w + 2, h + 2, ink);
          r(x, y, w, h, col);
        };
        const label = (x, y, s, col = cream) => {
          const w = 12 * s.length + 10;
          box(x - w / 2, y - 13, w, 17, '#27273deb');
          text(s, x, y, 11, col);
        };
        function fish(x, y, z = 1, d = 1) {
          local(x, y, z, () => {
            c.scale(d, 1);
            const wag = Math.sin(9 * t) * 4;
            o(0, 4, 29, 7, '#156e9b85');
            line(-16, 0, -32, 8 + wag, 6, ink);
            line(-16, 0, -32, -9 + wag, 6, ink);
            line(-16, 0, -32, 8 + wag, 3, '#538ebd');
            line(-16, 0, -32, -9 + wag, 3, '#538ebd');
            o(1, 0, 23, 10, ink);
            o(1, 0, 22, 8, '#538ebd');
            o(6, 4, 16, 4, '#d4fcfe');
            for (let i = 0; i < 12; i++) r(-9 + i / 2, -17 + i, 3 + i, 1, '#3964a1');
            o(14, -3, 3, 3, cream);
            o(15, -3, 2, 2, ink);
            r(13, 2, 9, 1, ink);
          });
        }
        function cartAt(x, y) {
          for (const dx of [-17, 17]) {
            o(x + dx, y + 1, 5, 5, ink);
            o(x + dx, y + 1, 2, 2, cream);
          }
          box(x - 24, y - 25, 48, 24, '#2475ca');
          r(x - 21, y - 22, 42, 4, '#52b6ff');
          r(x - 26, y - 29, 52, 4, '#c2e1da');
          r(x + 18, y - 10, 5, 6, '#934e39');
        }
        function water(x, y, w, h) {
          box(x - 5, y - 6, w + 10, h + 14, '#ac7b52');
          box(x - 2, y - 2, w + 4, h + 5, '#ffcf8b');
          box(x, y, w, h, '#1e899c');
          for (let j = 0; j < w * h / 47; j++) r(x + 2 + (j * 41 + t * 7) % (w - 11), y + 3 + j * 19 % (h - 6), 4 + j % 4, 1, j % 2 ? cyan : '#50bec3');
        }
        const tile = room === 'boiler' || room === 'landing';
        r(0, 0, 480, 238, ink);
        for (let j = 0; j < 10; j++) for (let i = 0; i < 20; i++) {
          const x = i * 24,
            y = j * 16 + 84;
          r(x, y, 23, 15, tile ? ['#776e7c', '#918087', '#817685'][(i + j) % 3] : ['#d7b489', '#eac493', '#e5bd86'][(i + j) % 3]);
          r(x + 1, y + 1, 22, 1, tile ? '#ada6b8' : cream);
        }
        for (let i = 0; i < 40; i++) {
          r(12 * i, 0, 11, 84, tile ? '#64576a' : i % 3 ? '#b7663d' : '#ca7842');
          r(12 * i, 1, 2, 80, tile ? '#928095' : '#f3a454');
        }
        for (const y of [4, 70, 79]) box(0, y, 480, 5, wood);
        for (const x of [23, 453]) {
          box(x - 10, 14, 20, 34, '#f28b43');
          r(x - 8, 19, 16, 24, '#ffe68d');
          for (const dy of [17, 23, 39, 45]) r(x - 11, dy, 22, 2, wood);
        }
        if (room === 'floor') {
          water(121, 24, 234, 57);
          for (let i = 0; i < 6; i++) {
            box(135 + 39 * i, 80, 17, 12, '#f4c453');
            r(136 + 39 * i, 87, 15, 3, '#a5613c');
          }
          if (chase && b.stage <= 6) {
            const wet = (x, y, u, v) => {
              line(x, y, u, v, 16, '#39879d');
              line(x, y, u, v, 11, '#62d3de');
              line(x, y - 3, u, v - 3, 1, cream);
            };
            wet(350, 137, 175, 137);
            wet(120, 137, 65, 108);
            if (b.poured) wet(175, 137, 120, 137);
            wet(244, 137, 244, 176);
            if (!b.mopped) wet(244, 176, 244, 218);
            const dx = tag === 'lead' ? Math.max(72, 326 - age * 280) : tag === 'cart' ? 350 + 54 * Math.sin(t * 7) : 268 + 70 * Math.sin(t * 2);
            fish(dx, 135, 1, tag === 'lead' || Math.cos(t * 2) < 0 ? -1 : 1);
          }
          cartAt(379 + (tag === 'cart' ? Math.sin(t * 6) * 35 : 0), 181);
        } else if (room === 'sauna') {
          water(38, 30, 159, 56);
          o(86, 52, 17, 9, '#ffe132');
          o(87, 50, 14, 6, wood);
          box(332, 9, 92, 87, wood);
          for (let i = 0; i < 7; i++) r(335 + i * 13, 11, 10, 83, '#d78446');
          o(378, 41, 21, 21, ink);
          o(378, 41, 18, 18, '#395564');
          if (b.stage === 0 && chase || b.stage === 7) {
            o(378, 42, 13, 13, '#fac187');
            r(366, 30, 23, 5, cream);
            for (const x of [366, 387]) r(x, 35, 4, 10, cream);
            r(372, 39, 3, 3, ink);
            r(382, 39, 3, 3, ink);
            r(375, 47, 7, 2, ink);
          }
          if (tag === 'boot') {
            const x = hero.x - 40 + 35 * Math.cos(t * 4);
            o(hero.x - 50, hero.y, 100, 12, '#52b7c8');
            fish(x, hero.y, 1.24, 1);
            r(x + 25, hero.y, 9, 12, gold);
            r(x + 23, hero.y + 9, 15, 4, wood);
          }
        } else if (room === 'landing') {
          for (const x of [82, 391]) {
            box(x - 41, 17, 82, 69, '#49364c');
            for (let i = 0; i < 6; i++) r(x - 38 + 13 * i, 21, 11, 63, wood);
          }
          for (let i = 0; i < 7; i++) box(197, 15 + i * 12, 88, 10, i % 2 ? '#63597a' : '#998695');
          if (chase && b.stage === 6) {
            line(80, 192, 240, 113, 22, '#4fbbc8');
            fish(96 + Math.sin(t * 2) * 12, 182);
          }
        } else if (room === 'boiler') {
          for (let i = 0; i < 4; i++) box(52 + 18 * i, 0, 11, 91, i % 2 ? '#c15d3c' : '#3e87aa');
          for (const x of [94, 170]) {
            o(x, 45, 30, 30, ink);
            o(x, 45, 27, 27, cream);
            for (let i = 0; i < 11; i++) o(x - 21 * Math.cos(i * .314), 45 - 21 * Math.sin(i * .314), 1, 2, ink);
            line(x, 46, x + (x === 94 ? 12 : -7), 29, 3, '#df3a42');
            text(x === 94 ? '山' : '地下', x, 62, 10, ink);
          }
          box(249, 10, 161, 83, '#777c94');
          box(256, 16, 147, 68, '#172d48');
          if (tag === 'film') {
            const x = 285 + 83 * (age * .7 % 1);
            for (let i = 0; i < 5; i++) o(x - i * 7, 77, 2, 2, cyan);
            person(0, x - 23, 73, 1, 1.1, Math.floor(t * 8) % 4);
            cartAt(x, 71);
            fish(x, 41, .33);
            text('◀◀　06:00', 309, 29, 9, cyan);
          } else text('作業通路', 329, 55, 14, cyan);
        } else if (room === 'wash') {
          for (const x of [105, 240, 377]) {
            box(x - 48, 8, 96, 89, '#8298b4');
            box(x - 45, 9, 90, 80, '#d6e1ea');
            box(x - 37, 14, 74, 11, dark);
            text((x === 105 ? '一' : x === 240 ? '二' : '三') + '号機', x, 23, 9, cream);
            o(x, 57, 30, 30, ink);
            o(x, 57, 27, 27, '#708da7');
            o(x, 57, 23, 23, '#294c69');
            if (chase && b.stage === 3 && x === 377) {
              o(x, 62, 19, 10, cyan);
              fish(x + 6 * Math.sin(t * 3), 57, .46, 1);
            }
            if (x === 377 && b.stage >= 4) for (let j = 0; j < 5; j++) r(x + 11 + j * 2, 57 + j * 3, 1, 3, cream);
          }
          box(57, 127, 108, 33, wood);
          r(58, 128, 106, 24, '#efa965');
          if (b.cleans) for (let i = 0; i < 4; i++) box(65 + i * 24, 123, 19, 24, '#f4ebd3');
        } else {
          water(105, 17, 270, 82);
          for (let i = 0; i < 17; i++) {
            rock(109 + i * 16, 12 + Math.sin(i) * 3, .96);
            rock(109 + i * 16, 101, .7);
          }
          for (const x of [100, 383]) for (let i = 0; i < 5; i++) rock(x, 24 + i * 17, 1);
          o(239, 17, 37, 11, ink);
          if (b.stage === 7) box(101, 110, 277, 7, '#e3dbb6');
          if (b.stage >= 5) person(0, 303, 137, 3, 1.57);
          const leap = tag === 'together' && lines.length >= 6;
          if (b.stage === 7 || tag === 'together' || b.stage === 6 && chase) {
            const x = leap ? 240 : 240 + Math.sin(t * 1.2) * 75;
            const d = leap ? 1 : Math.cos(t * 1.2) > 0 ? 1 : -1;
            fish(x, 58, 1.31, d);
            if (b.stage === 7 || tag === 'together' && lines.length <= 3) fish(x + 45 * Math.cos(t * 3), 58 + 21 * Math.sin(t * 3), .48, d);
          }
          if (b.stage === 5 || b.stage === 6 && !tag || tag === 'together' && lines.length === 7) {
            box(227, 90, 76, 20, '#6eccc9');
            fish(266, 97, .49);
          }
        }
        for (const obj of things()) {
          if (['floor', 'landing', 'lobby', 'sauna', 'boiler', 'wash', 'rock', 'up'].includes(obj.id)) {
            for (let i = 0; i < 3; i++) box(obj.x - 26, obj.y - 16 + i * 6, 52, 5, '#bf9782');
          }
          if (!lines.length) {
            const obscured = Math.abs(hero.x - obj.x) < obj.name.length * 6 + 21 && hero.y > obj.y - 38 && hero.y < obj.y + 22;
            const hx = obscured ? obj.x + (obj.x > 274 ? -1 : 1) * (obj.name.length * 6 + 36) : obj.x;
            const hy = obscured && obj.y > 190 ? obj.y + 8 : obj.y - 25;
            label(hx, hy, obj.name, obj.main ? gold : cream);
          }
        }
        person(-1, hero.x, hero.y, hero.dir, 1.44, step);
        if (chase && b.stage === 4) {
          box(hero.x - 19, hero.y - 15, 38, 11, cyan);
          fish(hero.x, hero.y - 9, .39);
        }
      });
    }
    function loop(stamp) {
      if (!canvas.isConnected || ctrl.signal.aborted) return abort();
      const dt = previous ? Math.min((stamp - previous) / 1000, .09) : 0;
      previous = stamp;
      if (!document.hidden) {
        clock += dt;
        age += dt;
        if (!run && !lines.length) move(dt);
        if (ctrl.signal.aborted) return;
        if (run) {
          run.tick(dt, cleanup);
          if (cleanup) {
            const line = lines[0] || '';
            const k = line.startsWith('澪「ふふっ') ? Math.min(1, age / .95) : line.includes('貼り紙') || line.includes('書き足して') ? 1 : 0;
            MioArt.paint(c, ({
              oval,
              rect,
              person,
              line
            }) => {
              for (let i = 0; i < 6; i++) if (i > 6 * k) oval(175 + i % 2 * 7, 165 + i * 10, 3, 4, '#916250');
              for (const id of [-1, 0]) {
                const x = id < 0 ? 177 : 210,
                  y = 177 + 54 * k;
                line(x, y - 11, x + 3, y - 23, 3, '#8f5539');
                rect(x - 12, y - 23, 24, 4, '#fff7c8');
                person(id, x, y, 2, 1.07, Math.floor(k * 9) % 4);
                if (k === 1) for (const d of [-1, 1]) line(x + 10 * d, 227, x + 15 * d, 222, 2, '#fff4c1');
              }
            });
          }
        } else draw();
      }
      frame = requestAnimationFrame(loop);
    }
    if (clean) {
      warp('floor');
      if (!b.cleans) say(['澪「こっち半分、お願いしていい？　私、向こう半分やりますから」', '用務員「今、向こうを黄色い長靴が……もう折り返してきた」', '足跡と湯垢の上をモップで走ります。最初の一歩で計測開始。時間制限はありません。'], () => play(false));else play(false);
    } else {
      const start = job === 'visit' ? 'landing' : ['floor', 'floor', 'landing', 'landing', 'wash', 'floor', 'landing', 'rock'][b.stage];
      warp(start, 220, 167);
      if (chase && !b.stage) say(['澪「用務員さん、サメ、どこ行ったか知りません？」', '用務員「……何か、なくしたんですか」', '澪「さっきまで水風呂にいたんです。今、お客さんが一人、サウナから出られなくて」']);
    }
    frame = requestAnimationFrame(loop);
  }
  return {
    menu
  };
})();

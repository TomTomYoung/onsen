'use strict';
// Scene IDs persist across reloads. The field, clock, and NPCs stay frozen during a story scene.
const Mio = (() => {
  const fresh = (legacy = false) => ({
    at: legacy ? null : 'call',
    fused: legacy,
    joined: legacy,
    morning: false,
    outing: false,
    couple: false,
    photo: false,
    heroHP: 32,
    enemyHP: 40,
    log: [],
    route: '',
    checked: 0,
    message: '',
    errand: null,
    separated: false,
  });
  const scenes = {};
  let serial = 0,
    walk = null,
    replay = null;
  const state = () => S.mio;
  const active = () => !!state()?.at;
  const grown = () => !!state()?.morning;
  const day = () => Math.floor(S.time / 1440) + 1;
  const ready = () => S.time >= 2 * 1440 + 420;
  function scene(id, part, place, view, who, line, ...options) {
    if (scenes[id]) throw Error('Duplicate story node ' + id);
    scenes[id] = { part, place, view, who, line, options };
  }
  const read = (value) => (typeof value === 'function' ? value() : value);
  function enter(id, msg = '') {
    if (!scenes[id]) throw Error('Unknown story node ' + id);
    const m = state();
    m.at = id;
    if (id === 'away' || id === 'visit' || id === 'knock') m.separated = true;
    if (id === 'grown' || id === 'album' || id === 'dawn') m.separated = false;
    m.message = msg || read(scenes[id].line);
    m.log = m.log.slice(-80).concat([{ name: read(scenes[id].who), text: m.message }]);
    save();
    render();
  }
  function exit() {
    serial++;
    walk = null;
    state().at = null;
    state().log = [];
    state().message = '';
    if (replay) {
      S = replay;
      replay = null;
    }
    closePanel();
    refresh();
  }
  function transition(to) {
    const next = read(to);
    if (typeof next === 'string') enter(next);
  }
  function sceneTime(part, id) {
    if (part <= 5) return '赴任初日　早朝';
    if (part === 6) return '１日目　09:00';
    if (part === 7) return '翌朝';
    if (part === 8)
      return (
        {
          night: '初日の晩を振り返る',
          track: '朝の外出',
          next: '別の日',
          chalk: '午後の帰宅',
          dust: '朝の帰宅',
        }[id] || '外出の記録'
      );
    if (part === 12) {
      if (id === 'dawn') return '翌朝';
      return ['visit', 'reply', 'tea', 'stay'].includes(id) ? 'その夜' : '深夜便の前';
    }
    return '鈴の発表会';
  }
  function render() {
    const m = state(),
      id = m.at,
      sc = scenes[id],
      seq = ++serial;
    const { part, place, view, who, line, options } = sc;
    const opts = options.map(([label, to, kind]) => [read(label), () => transition(to), read(kind)]);
    const name = read(who),
      hero = name.startsWith('三浦 澪') || name === '澪';
    const time = sceneTime(part, id);
    const hpBar = part === 2 && !['pool', 'greeting', 'stone', 'fingers', 'crash', 'retry'].includes(id);
    const sub = hpBar
      ? `<div class="m-bars"><span>管理人　${m.heroHP} / 32${meter(m.heroHP, 32, m.heroHP <= 12)}</span><span>巨人　${m.enemyHP} / 40${meter(m.enemyHP, 40, true)}</span></div>`
      : `<div class="m-when">${time}</div>`;
    const walkable = id === 'tap' || id === 'bucket';
    let body = `<div class="m-stage" data-part="${part}"><canvas width="960" height="416" aria-label="${place}"></canvas>
      <div class="m-top"><div class="m-loc"><i></i>${place}</div>${sub}<button id="m-log">履歴</button></div>
      ${walkable ? '<div class="m-hint">矢印で移動　／　目印か下のボタンで自動移動</div>' : ''}
      </div><section class="m-lines">${hero ? face(0, 106) : ''}<div class="m-copy"><div class="m-speaker">${name}</div>
      <div class="m-say">${m.message || read(line)}</div></div>@options</section>`;
    panel(body, opts, historyPanel, 'm-story', 0);
    const canvas = el('overlay').querySelector('canvas');
    el('m-log').onclick = historyPanel;
    walk = walkable
      ? {
          id,
          x: id === 'tap' ? 744 : 480,
          y: id === 'tap' ? 352 : 222,
          tx: id === 'tap' ? 480 : 656,
          ty: id === 'tap' ? 222 : 306,
          keys: {},
        }
      : null;
    if (walk)
      canvas.onclick = (e) => {
        const r = canvas.getBoundingClientRect(),
          x = ((e.clientX - r.left) * 960) / r.width,
          y = ((e.clientY - r.top) * 416) / r.height;
        if (Math.hypot(walk.tx - x, walk.ty - 34 - y) < 75) travel();
        else {
          walk.path = [{ x: clamp(x, 210, 760), y: clamp(y, 210, 370) }];
          walk.advance = false;
        }
      };
    const t = performance.now();
    let last = t - 60;
    function draw(now) {
      if (seq !== serial || !canvas.isConnected) return;
      if (now - last > 32) {
        if (walk) stepWalk(Math.min(70, now - last));
        if (seq !== serial) return;
        last = now;
        MioArt.draw(canvas, view, now - t, m, walk);
      }
      requestAnimationFrame(draw);
    }
    draw(t);
  }
  function travel() {
    if (!walk) return;
    walk.path = [{ x: walk.tx, y: walk.ty }];
    walk.advance = true;
  }
  function stepWalk(dt) {
    const w = walk,
      to = w.path?.[0],
      k = w.keys;
    let dx = to ? to.x - w.x : +!!(k.ArrowRight || k.d) - +!!(k.ArrowLeft || k.a),
      dy = to ? to.y - w.y : +!!(k.ArrowDown || k.s) - +!!(k.ArrowUp || k.w);
    let d = Math.hypot(dx, dy),
      step = dt * 0.28;
    w.moving = d > 0;
    if (to && d < step + 1) {
      w.x = to.x;
      w.y = to.y;
      w.path.shift();
      if (w.advance) return enter(w.id === 'tap' ? 'dry' : 'answer');
    } else if (d > 0) {
      w.x = clamp(w.x + (dx / d) * step, 210, 760);
      w.y = clamp(w.y + (dy / d) * step, 210, 370);
      w.dir = direction(dx, dy);
    }
  }
  function walkKey(k, down) {
    if (!walk || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'w', 's', 'd'].includes(k))
      return false;
    if (down) {
      walk.path = null;
      walk.advance = false;
    }
    walk.keys[k] = down;
    return true;
  }
  function historyPanel() {
    serial++;
    walk = null;
    const list = state()
      .log.map((s) => `<p><b>${s.name}</b>　${s.text}</p>`)
      .join('');
    const actions = [['続きを見る', render]];
    if (replay) actions.push(['回想を終える', exit]);
    panel(
      `<section class="sheet panel">${heading('会話の履歴', '三浦 澪')}<div class="m-history">${list}</div>@options</section>`,
      actions,
      render,
    );
    el('overlay').querySelector('.m-history').scrollTop = 1e6;
  }
  function waitForReturn() {
    const m = state(),
      trip = m.errand;
    S.time = Math.max(S.time, trip.until);
    m.errand = null;
    m.separated = false;
    enter(trip.at);
  }
  function depart(at, free) {
    const m = state(),
      first = at === 'dust';
    const when = midnight(S.time) + (first ? 560 : 780);
    S.time = when + (first && S.time <= when ? 0 : 1440);
    m.errand = { until: S.time + (first ? 20 : 30), at };
    m.separated = true;
    if (free && !replay) {
      exit();
      toast('史郎は外出中。' + fmt(m.errand.until) + 'に帰ります。「澪の話」で帰りを待てます。');
    } else waitForReturn();
  }
  function wake() {
    if (!lock && !fight && !route && !active() && state()?.errand && S.time >= state().errand.until) {
      waitForReturn();
      return true;
    }
    if (!lock && !fight && !route && !active() && state()?.joined && !grown() && S.time >= 1440 + 420) {
      enter('big');
      return true;
    }
    return false;
  }
  function resume() {
    if (active()) render();
    else wake();
  }
  function reprise(id) {
    // Replays never overwrite the active file, including pagehide / blur.
    if (!replay) replay = S;
    S = JSON.parse(JSON.stringify(replay));
    S.mio = id === 'call' ? fresh() : { ...S.mio, log: [], checked: 0 };
    enter(id);
  }
  function hub() {
    const m = state();
    if (m.errand) {
      return dialog(
        '史郎は外出中',
        '帰りは' + fmt(m.errand.until) + 'の予定。史郎が離れていても合体後の力は使える。',
        [
          ['帰りを待つ', waitForReturn],
          ['自由行動へ', closePanel],
        ],
      );
    }
    const recovered = ready(),
      love = S.dates.includes(0);
    const first = grown()
      ? recovered
        ? '巨人は自分で戦える。史郎は朝まで外出できる。'
        : '巨人は自分で戦える。史郎も短い時間なら外出できる。'
      : '巨人は今、あなたの肩の上。明朝７時に様子を見よう。';
    const options = [];
    if (!grown())
      options.push([
        '源泉小屋で翌朝７時まで休む',
        () => {
          jump(Math.max(S.time, 1440 + 420));
          wake();
        },
      ]);
    else {
      options.push([
        m.outing ? '発表会を振り返る' : '史郎の外出',
        () => (m.outing ? reprise('night') : enter('night')),
        'primary',
      ]);
      if (!recovered)
        options.push([
          '源泉小屋で３日目の朝７時まで休む',
          () => {
            jump(2880 + 420);
            hub();
          },
        ]);
      if (recovered && love)
        options.push([
          m.couple
            ? '夫婦の事情を振り返る'
            : S.time % 1440 > 1260
              ? '夫婦の事情（翌日21時へ）'
              : '夫婦の事情（21時へ）',
          startShift,
        ]);
      if (m.photo) options.push(['家族写真', () => reprise('album')]);
    }
    options.push(['初日の朝を振り返る', () => reprise('call')], ['戻る', closePanel]);
    dialog(
      '三浦 澪　／　家族の話',
      first +
        '<br><br>「夫婦の事情」<br>' +
        (love ? '✓ 澪と好意を伝え合った' : '澪を誘って一緒に戦い、「二人で過ごす」で好意を伝える') +
        '<br>' +
        (recovered ? '✓ 史郎が朝まで外出できる' : '３日目の朝７時から、史郎が朝まで外出できる'),
      options,
      null,
      closePanel,
      'ひなた湯　／　' + day() + '日目',
    );
  }
  function subEnd() {
    exit();
    if (!wake()) hub();
  }
  function arrive() {
    const prior = replay;
    if (!prior) {
      S.time = 540;
      S.area = 0;
      S.x = 727;
      S.y = 610;
      S.hp = maxHP();
      S.mp = 6;
      S.track = 0;
      look = 1;
    }
    exit();
    if (!prior) toast('９時になった。自由に歩けます。続きは上の「澪の話」から。');
  }
  function hit(text, loss, where) {
    const m = state();
    m.heroHP = Math.max(0, m.heroHP - loss);
    enter(m.heroHP ? where : 'retry', m.heroHP ? text : '');
  }
  const deflect = () => hit('腕で受けても体ごと押し戻された。澪さんが湯船の縁で鎖を引いている。', 2, 'chain');
  const attack = () => {
    state().enemyHP = 28;
    return 'heal';
  };
  const resumeFight = () => {
    state().enemyHP = 40;
    hit('巨人が傷を湯に沈めた。体力が元に戻った！　反撃で８のダメージ。', 8, 'chain');
  };
  const lure = (r) => () => {
    state().route = r;
    return 'rise';
  };
  const intro = (id, place, view, who, line, ...o) => scene(id, 1, place, view, who, line, ...o);
  const mountain = (id, view, who, line, ...o) => scene(id, 2, '裏山の露天風呂', view, who, line, ...o);
  const later = (id, no, view, who, line, ...o) =>
    scene(id, no, no === 3 ? '裏山の露天風呂' : no === 4 ? '裏山の源泉' : '源泉小屋', view, who, line, ...o);
  intro(
    'call',
    'ひなた湯　正面',
    'call',
    '三浦 澪　／　電話',
    '管理人さん、朝早くごめんなさい。温泉が出なくなっちゃったの。ちょっと私と裏山まで行ってくれません？',
    ['玄関で澪を待つ', 'door'],
  );
  intro(
    'door',
    'ひなた湯',
    'door',
    '管理人',
    '面接の日、この人に「大家さん、まだですかね」って聞いたっけ。「さっきから、ずっといます」って。',
    ['澪に声をかける', 'ask'],
  );
  intro('ask', 'ひなた湯', 'door', '三浦 澪', '男湯のほう、ちょっと見てくれます？　私、女湯を見てきます。', [
    '男湯へ',
    'tap',
  ]);
  intro('tap', 'ひなた湯　男湯', 'spa', '管理人', '湯船が空っぽだ。奥の湯口を見てみよう。', [
    '湯口を調べる',
    travel,
  ]);
  intro('dry', 'ひなた湯　男湯', 'dry', '湯口', '一滴も出ていない。仕切りの向こうから、コン、コン。', [
    '耳を澄ます',
    'bucket',
  ]);
  intro(
    'bucket',
    'ひなた湯　男湯',
    'spa',
    '澪の声',
    'こっち、出ないみたい。そっちも駄目だったら、桶を二回たたいてくれます？',
    ['桶をたたく', travel],
  );
  intro('answer', 'ひなた湯　男湯', 'bucket', '管理人', 'コン、コン。', ['玄関で落ち合う', 'phone']);
  intro(
    'phone',
    'ひなた湯',
    'door',
    '三浦 澪',
    '両方だめね。夕べ、山のほうで大きい音がしたんです。……あ、あなた？　帰りに裏山に回ってくれる？　うん。あのときと同じ音。',
    ['澪と裏山の石段を上る', 'pool'],
  );
  mountain(
    'pool',
    'pool',
    '三浦 澪',
    'あの水路、あそこから団地までお湯を引いてるんです。円盤がふさいで、こっちの露天風呂にあふれてる。',
    ['湯船のそばへ', 'greeting'],
  );
  mountain('greeting', 'pool', '三浦 澪', 'すみません。下で、皆さんお待ちなんですけど。', [
    '湯船に浮かぶ腕を見る',
    'stone',
  ]);
  mountain('stone', 'stone', '管理人', '腕が……くっついた。あの人、ちぎれた腕をお湯につけただけで……。', [
    '手を見る',
    'fingers',
  ]);
  mountain('fingers', 'fingers', '管理人', '小指、薬指、中指、人さし指……親指。……澪さん、下がって！', [
    '石段から離れる',
    'battle',
  ]);
  mountain(
    'battle',
    'wet',
    '裏山の露天風呂',
    '治ったばかりの拳が石段を砕いた！　巨人が湯に浸かったまま、もう一度拳を振り上げる。',
    ['たたかう', attack],
    ['ぼうぎょ', deflect],
    ['移動', 'move'],
  );
  mountain('heal', 'hurt', '管理人', '……あれ？　今、殴ったところをお湯に……。', [
    '巨人の様子を見る',
    resumeFight,
  ]);
  mountain(
    'chain',
    'wet',
    '戦況',
    '巨人が湯の中にいる限り、殴っても傷が塞がってしまう。澪さんが鎖を引いている。',
    ['移動', 'move'],
    ['たたかう', attack],
    ['ぼうぎょ', deflect],
  );
  mountain(
    'move',
    'plug',
    '澪',
    '大掃除のときに抜く栓があるんです。あの人のお尻の下に！　ちょっと立たせてもらえますか？',
    ['対岸から挑発する', lure('call')],
    ['円盤を押す', lure('push')],
    ['戻る', 'chain'],
  );
  mountain(
    'rise',
    'stand',
    '管理人',
    () =>
      state().route === 'call'
        ? '……こっちです。ほら、こっち。\n立った！'
        : '……少し動いた。巨人が円盤を押し戻しに来る！',
    ['澪に合図する', 'drain'],
  );
  mountain(
    'drain',
    'drain',
    '澪',
    '抜けた！　管理人さん、こっち！　早く！',
    ['移動・澪の方へよける', 'crash'],
    ['正面で受ける', () => hit('体ごと石段にたたきつけられた！　澪さんの声が横から聞こえる。', 12, 'drain')],
  );
  mountain('retry', 'down', '澪', '管理人さん、起きて！　……管理人さん！', [
    '戦闘からやり直す',
    () => {
      Object.assign(state(), { heroHP: 32, enemyHP: 40, route: '' });
      return 'battle';
    },
  ]);
  mountain(
    'crash',
    'crash',
    '管理人',
    '滑った巨人が円盤に突っ込んだ！　ちぎれた右腕が、湯の残っている水路に落ちた。',
    [
      'たたかう',
      () => {
        state().enemyHP = 0;
        return 'win';
      },
    ],
  );
  later(
    'win',
    3,
    'win',
    '澪',
    'もしもし？　……出た？　よかった！　ええ、こっちもね、あんなに大きかったのが、こんなにちっちゃく……。',
    ['水路を見る', 'arm'],
  );
  later('arm', 3, 'arm', '管理人', '……澪さん、後ろ！', [
    'かばう',
    () => {
      state().heroHP = 0;
      return 'wound';
    },
  ]);
  later('wound', 3, 'wound', '澪', '管理人さん……？　血が止まらない。こんなにお湯をかけてるのに！', [
    '足音のする方を見る',
    'arrival',
  ]);
  later('arrival', 4, 'arrival', '澪', 'あなた！　お願い、管理人さんが……。', ['澪の夫が駆け寄る', 'husband']);
  later(
    'husband',
    4,
    'silver',
    '史郎',
    '澪、ちょっとどいて。すみません、先に合体させてもらっていいですか。あなた、もう心臓が止まります。',
    [
      '……お願いします',
      () => {
        state().fused = true;
        state().heroHP = 1;
        return 'fuse';
      },
    ],
  );
  later(
    'fuse',
    4,
    'fuse',
    '管理人',
    '小さな銀色の体が、胸の傷に入ってきた。……どくん。どくん。\n息が、できる。',
    ['起き上がる', 'again'],
  );
  later('again', 4, 'again', '澪', '管理人さん、まだ動いてる！', ['かばう', 'catch']);
  later('catch', 4, 'catch', '管理人', '……僕、今、片手で止めました？', ['つかんだ右腕を見る', 'small']);
  later(
    'small',
    4,
    'small',
    '胸の中の声',
    'ええ。私、今、あなたの心臓を両手で動かしてますから。……あ、その腕、もう手のひらに収まりましたね。',
    ['澪と源泉小屋へ', 'spa'],
  );
  later(
    'spa',
    5,
    'cabin',
    '澪',
    'うちの主人、史郎っていいます。十年前、そこの山に落ちてきてね。傷をこのお湯で治したら「とりあえず、ひと晩、泊めてください」って。',
    ['湯に浸かる', 'thread'],
  );
  later(
    'thread',
    5,
    'knit',
    '史郎',
    'お湯に浸かると、私の体の一部が糸みたいに伸びるんです。こうして傷を縫っていけば、そのうち治りますよ。それまでは、私もここに。',
    ['澪が手拭いを開く', 'aid'],
  );
  later('aid', 5, 'aid', '澪', 'まだ息がある。……あなたもこんなにしぼんじゃったけど、きっともとに戻れるわ。', [
    '巨人を湯に入れる',
    'guilt',
  ]);
  later('guilt', 5, 'aid', '巨人', 'よせ。それは、おれがおまえたちを襲った手だぞ。そいつの胸を突いた手だ。', [
    '澪に右腕を渡す',
    'please',
  ]);
  later('please', 5, 'aid', '澪', 'うん。怖かった。……もう、やめてね。', ['滑り落ちる腕を支える', 'hold']);
  later('hold', 5, 'hold', '管理人', '小指、薬指、中指、人さし指……。', ['澪の手を見る', 'tears']);
  later('tears', 5, 'grip', '澪', '……親指。ふふ。ちゃんと五本とも動くね。……あら、どうしたの。痛かった？', [
    '澪の指を握った巨人を見る',
    'grip',
  ]);
  later('grip', 5, 'grip', '巨人', '……おれも、連れてってくれ。\n今度は、この手で、おまえたちを守るから。', [
    '仲間に迎える',
    () => {
      state().joined = true;
      return 'sign';
    },
  ]);
  scene(
    'sign',
    6,
    'ひなた湯　正面',
    'sign',
    '管理人',
    'お湯は戻ったんですけど……湯船にでっかいタコが。あれも、ご親戚で？',
    ['返事を待つ', 'octo'],
  );
  scene(
    'octo',
    6,
    'ひなた湯　正面',
    'sign',
    '史郎と巨人',
    '「違います」\n胸の中と、肩の上から、同時に返事があった。',
    ['ひなた湯の様子を聞く', 'free'],
  );
  scene(
    'free',
    6,
    '噴水広場',
    'square',
    '三浦 澪',
    '湯だこ大王を追い出さなきゃ。蛇口と鍵、それに円盤のリモコンが要るんです。……あれ？　今、桜色の手ぬぐい、走っていかなかった？',
    ['広場へ出る', arrive],
  );
  scene(
    'big',
    7,
    '管理室',
    'big',
    '巨人',
    'おい、管理人。もう肩には乗れそうにない。源泉小屋の湯にひと晩つかってたら、この通りだ。',
    ['隣に並ぶ', 'knock'],
  );
  scene(
    'knock',
    7,
    '管理室',
    'knock',
    '史郎',
    'ちょっと、そこまで。……痛くない？　じゃあ、三分だけ。\n鈴の髪、片っぽぐらいは結ってやれるかな。',
    [
      '史郎を見送る',
      () => {
        state().morning = true;
        return 'grown';
      },
    ],
  );
  scene(
    'grown',
    7,
    '管理室',
    'big',
    '管理人',
    '……おかえりなさい。鈴ちゃん、片っぽだけ三つ編みですか？',
    [
      '史郎の外出を調べる',
      () => {
        exit();
        enter('night');
      },
    ],
    ['自由行動へ', exit],
  );

  const family = (id, v, who, line, ...o) =>
    scene(
      id,
      8,
      ['photos', 'race', 'school', 'zip', 'tickets'].includes(v)
        ? '噴水広場　／　澪のスマホ'
        : '管理室　／　史郎の外出',
      v,
      who,
      line,
      ...o,
    );
  family(
    'night',
    'night',
    '史郎',
    'あの晩は、鈴の寝顔を見に行こうとしただけで、あなたが息を詰まらせちゃって。……一緒に行ってくれましたね。',
    ['外出の記録を開く', 'track'],
  );
  family(
    'track',
    'office',
    '史郎',
    'もう二十分ぐらいなら平気そうですね。今日、９時２０分から出かけてもいいですか？',
    ['史郎の帰りを待つ', () => depart('dust', false)],
    ['送り出して自由行動へ', () => depart('dust', true)],
  );
  family('dust', 'earth', '管理人', '……頭のてっぺんに赤い土、ついてますよ。', ['別の日の外出を待つ', 'next']);
  family(
    'next',
    'office',
    '史郎',
    '今日は午後１時から、三十分ほど。……あ、時間だ。行ってきます！',
    ['史郎の帰りを待つ', () => depart('chalk', false)],
    ['送り出して自由行動へ', () => depart('chalk', true)],
  );
  family('chalk', 'chalk', '史郎', 'ただいま！　……しちは、五十四じゃなかったでしたっけ。', [
    '頭の白い粉を払う',
    () => {
      S.time = midnight(S.time) + 1440 + 600;
      return 'news';
    },
  ]);
  family(
    'news',
    'news',
    'ニュース',
    'きのう、授業参観のあとに小学二年生の男子児童が行方不明に。映像には父親と手をつなぐ姿が……。',
    ['父親の証言を聞く', 'shoes'],
  );
  family(
    'shoes',
    'news',
    '男の子の父',
    'あれは私じゃありません。息子は青い上履きのままです。両方にサメの絵が描いてあります。',
    ['澪に呼ばれて噴水へ', 'prints'],
  );

  const match = (n, id) => () => {
    state().checked |= n;
    return id;
  };
  family(
    'prints',
    'photos',
    '三浦 澪',
    '鈴の運動会と授業参観。ほら、私、ちゃんと写ってるでしょう。……どっちも行けなかったんです。',
    ['運動会を見る', 'race'],
    ['授業参観を見る', 'class'],
  );
  const other = () => (state().checked === 3 ? 'video' : state().checked === 1 ? 'class' : 'race');
  const otherLabel = () => (state().checked === 3 ? '参観日の動画を再生する' : 'もう一枚を調べる');
  family(
    'race',
    'race',
    '管理人',
    '９時２０分、運動会の親子競走。史郎さんの外出メモと照らしてみよう。',
    ['午後１時・白い粉', () => enter('race', '午後１時は授業が始まる時刻だ。写真の時計は朝の９時２０分。')],
    ['朝９時２０分・赤土', match(1, 'matchedRace')],
  );
  family(
    'matchedRace',
    'race',
    '管理人',
    '史郎さん、帰ってきたときに頭まで赤土がついてた。……二人とも、ひざが真っ赤だ。',
    [otherLabel, other],
  );
  family(
    'class',
    'school',
    '管理人',
    '授業参観は午後１時。黒板には「７×８」。この日のメモは……。',
    ['午後１時・白い粉', match(2, 'matchedClass')],
    ['朝９時２０分・赤土', () => enter('class', '赤土をつけてきた日は朝だ。こっちは給食のあとの授業。')],
  );
  family(
    'matchedClass',
    'school',
    '管理人',
    '……しちは、五十四。史郎さん、ここで一緒に九九をやってたんだろうか。',
    [otherLabel, other],
  );
  family(
    'video',
    'school',
    '動画の中の声',
    '「しちは、ごじゅうろく！」「あっ、そっかあ。五十六かあ！」……ぱちぱちぱち。',
    ['立ち上がった人の襟元で止める', 'zip'],
  );
  family(
    'zip',
    'zip',
    '三浦 澪',
    'そこ。立ち上がって拍手したとき、髪の下に……ファスナー。服じゃないの。首についてるのよ。',
    ['史郎に確かめる', 'away'],
  );
  family(
    'away',
    'tickets',
    '管理人',
    '……返事がない。史郎さん、今日は鈴ちゃんの出番の前に、ちょっと出ますって。行き先までは、僕にも……。',
    ['招待券を見る', 'invite'],
  );
  family(
    'invite',
    'tickets',
    '三浦 澪',
    '鈴の手話劇、今日は急に行けることになったんです。あの子を迎えに行かなきゃ。先生にも、私が着くまで帰さないでって頼んであるの。',
    ['集会室へ急ぐ', 'double'],
  );
  const show = (id, v, w, l, ...o) => scene(id, 9, '集会室　発表会', v, w, l, ...o);
  show(
    'double',
    'double',
    '澪',
    '……私が、一番前に座ってる。',
    ['通路から追う', 'aisle'],
    ['舞台袖へ先回り', 'wing'],
  );
  show('aisle', 'aisle', '客席の澪', 'わっ、澪！　……あ、いけない。', ['背中のファスナーを開ける', 'reveal']);
  show('wing', 'wing', '鈴', 'お父さん、今日こそ自分で脱いでよ。いつも髪の毛はさむんだから。', [
    '引き手から髪を外す',
    'reveal',
  ]);
  show(
    'reveal',
    'reveal',
    '史郎',
    '鈴がね、走ってて、こっち見て、「お母さーん」って。……あの顔、澪にも見せてやりたくて。',
    ['澪の返事を聞く', 'father'],
  );
  show('father', 'reveal', '澪', '私だって、まだ見てないよ。その顔。……そもそもどうやって、二人分着てるのよ。', [
    '鈴がもう一つの背中を開ける',
    'two',
  ]);
  show(
    'two',
    'two',
    '鈴',
    'お母さんの券と、お父さんの券。二枚にしたのに。今日ぐらい、お父さんはお父さんで来てほしかった。',
    ['廊下から鈴を呼ぶ声がする', 'fake'],
  );
  const hall = (id, v, w, l, ...o) => scene(id, 10, '集会室の廊下', v, w, l, ...o);
  hall('fake', 'fake', '廊下の史郎', '鈴、帰ろう。お父さん、迎えに来たよ。', ['澪の手のひらを見る', 'danger']);
  hall(
    'danger',
    'reach',
    '史郎',
    '私はここにいます！　窓の外を見てください。あの円盤、私たちの星でも子供をさらってた連中のだ！',
    ['鈴をかばう', 'halt'],
  );
  hall('halt', 'shoe', '管理人', '待ってください。腕は逃げようとしてるのに、足だけ、こっちに来たがってる……。', [
    '上履きを確かめる',
    'inside',
  ]);
  hall(
    'inside',
    'shoe',
    '管理人',
    '青い上履き、サメの口。まさか、あの男の子が……。史郎さん、中を見てもらえませんか。',
    ['史郎を袖口から入れる', 'yes'],
  );
  hall(
    'yes',
    'shoe',
    '史郎の声',
    'コン、コン。……います！　あの子の体に、こいつが無理やりくっついてる！',
    ['男の子に声をかける', 'heel'],
    ['防御して振り向かせる', 'turn'],
  );
  hall(
    'heel',
    'turn',
    '管理人',
    '聞こえたら、二回、床を鳴らして。……コン、コン。よし。お父さん、君を捜してるよ。足、踏ん張れる？',
    ['背中の引き手を下ろす', 'pull'],
  );
  hall('turn', 'turn', '管理人', 'もう一度、腕を伸ばしたところで……今だ。澪さん、背中が見えますか？', [
    '背中の引き手を下ろす',
    'pull',
  ]);
  hall('pull', 'pull', '澪', '手が出た！　私につかまって！　……駄目、背中に何か食いついてる。', [
    '鈴から幕の紐を受け取る',
    'rope',
  ]);
  hall('rope', 'rope', '鈴', 'お父さんが悪いやつにだけ紐を巻いたよ！　いくよ、せーのっ！', [
    '澪と反対に紐を引く',
    'clear',
  ]);
  hall('clear', 'clear', '史郎', '男の子は離れました！　管理人さん、今です！', ['全力パンチ', 'rescued']);
  hall('rescued', 'rescued', '澪', '先生、こっちです！　この子のお父さんに連絡を。……ええ、鈴は私と一緒です。', [
    '男の子と迎えを待つ',
    'safe',
  ]);
  scene(
    'safe',
    11,
    '集会室の廊下',
    'safe',
    '管理人',
    '迎えに来たお父さんの顔をじっと見て……襟をめくって、背中まで見てから、やっと抱きついた。',
    ['鈴の出番に戻る', 'seats'],
  );
  scene(
    'seats',
    11,
    '集会室　最前列',
    'seats',
    '鈴',
    'お父さん、そこじゃ写らないよ。お母さんの隣、ずっと空けといたんだよ。',
    ['史郎が自分の姿に着替える', 'camera'],
  );
  scene('camera', 11, '集会室　最前列', 'camera', '三浦 澪', 'ほら、鈴。ふたりとも、ここにいるよ。', [
    '三人の写真を撮る',
    () => {
      state().photo = true;
      return 'album';
    },
  ]);
  scene(
    'album',
    11,
    '三浦家のアルバム',
    'album',
    '三浦 澪',
    'あの運動会の写真、裏にね、ちゃんと「お父さんと一等」って書いてやったの。',
    [
      '写真をしまう',
      () => {
        state().outing = true;
        subEnd();
      },
    ],
  );
  const shift = (id, v, w, l, ...o) => scene(id, 12, '管理室　／　夫婦の事情', v, w, l, ...o);
  function startShift() {
    if (state().couple) return reprise('shift');
    const evening = midnight(S.time) + 21 * 60;
    S.time = evening + (S.time > evening ? 1440 : 0);
    enter('shift');
  }
  shift(
    'shift',
    'shift',
    '史郎',
    '今晩から、またトラックに乗れることになりました。……その前に、うちの夫婦のことで、お願いがありまして。',
    ['玄関で話を聞く', 'lamp'],
  );
  shift(
    'lamp',
    'shift',
    '史郎',
    '私の本当の姿、ご存じでしょう？　地球の男の人にある、あれがないんです。鈴がどうやってできたか、ですか？',
    ['……はい', 'blink'],
  );
  shift(
    'blink',
    'shift',
    '史郎',
    'パカパカッと光るんです。私が。切れかけの蛍光灯みたいに。それでおしまいです。',
    ['……それで？', 'brighter'],
  );
  shift(
    'brighter',
    'shift',
    '史郎',
    '澪も今のあなたと同じことを言いました。もうちょっと何とかならないかって。私も頑張ったんですが、向かいの棟から苦情が来ました。',
    ['明るくしたんですか', 'please2'],
  );
  shift(
    'please2',
    'shift',
    '史郎',
    'ええ。そっちじゃなかったんです。……一度でいいから好きな人と地球の夫婦みたいに過ごしたいって。澪の口から、あなたの名前が出ましてね。',
    ['……僕の気持ちも、知ってたんですか', 'ask2'],
  );
  shift(
    'ask2',
    'shift',
    '史郎',
    '私、あなたの心臓にしがみついて寝てたんですよ。澪が顔を近づけるたび、振り落とされそうになりました。……君。澪を頼む。',
    ['史郎を見送る', 'visit'],
  );
  shift(
    'visit',
    'visit',
    '澪',
    'あの人、ちゃんと言えた？　「今夜、澪がそっちに行ってもいいですか」って。三回も練習したのよ。',
    ['……澪さんは、どうしたいですか', 'reply'],
  );
  shift(
    'reply',
    'visit',
    '澪',
    '好きよ。……今夜、あなたと一緒にいたい。あなたは？',
    ['今夜はここにいてほしい、澪', 'stay'],
    ['今夜は話をするだけにしよう', 'tea'],
  );
  shift(
    'stay',
    'visit',
    '澪',
    'とりあえず、ひと晩、泊めてください。……ええ、史郎が十年前に言ったやつ。うちでいちばん効き目のあった口説き文句。',
    ['玄関の戸を閉める', 'dawn'],
  );
  shift(
    'dawn',
    'dawn',
    '澪',
    'あの人と違って、私、ちゃんとひと晩で帰るでしょ？　……コン、コン。……今晩、何時に帰ってくる？',
    ['朝の仕事へ', () => finishCouple('stay')],
  );
  shift(
    'tea',
    'tea',
    '澪',
    'うん。……あの人、どこから話したの？　蛍光灯？　じゃ、お茶、私が淹れるわ。そこからだと、だいぶ長いから。',
    ['お茶を飲んで見送る・翌朝へ', () => finishCouple('tea')],
  );
  function finishCouple(result) {
    state().couple = result;
    state().separated = false;
    if (!replay) S.time = midnight(S.time) + 1440 + 420;
    subEnd();
  }
  return {
    fresh,
    active,
    wake,
    resume,
    hub,
    walkKey,
    grown,
    replaying: () => !!replay,
    blur: () => {
      if (walk) walk.keys = {};
    },
    known: (id) => Object.hasOwn(scenes, id),
  };
})();

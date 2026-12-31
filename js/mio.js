'use strict';
// Scene IDs persist across reloads. The field, clock, and NPCs stay frozen during a story scene.
const Mio = (() => {
  const fresh = (legacy = false) => ({
    at: legacy ? null : 'call',
    run: null,
    fused: legacy,
    joined: legacy,
    morning: false,
    outing: false,
    couple: false,
    photo: false,
    log: [],
    route: '',
    checked: 0,
    message: '',
    errand: null,
    separated: false,
  });
  const scenes = {};
  let serial = 0,
    replay = null;
  const state = () => S.mio;
  const active = () => !!state()?.at || MioField.active();
  const grown = () => !!state()?.morning;
  const day = () => Math.floor(S.time / 1440) + 1;
  // The clock for the giant and Shiro starts on the actual day of recruitment.
  const nextMorning = () => (state().joinDate ?? 0) + 1440 + 420;
  const fullSize = () => state().joined && (grown() || S.time >= nextMorning());
  const ready = () => S.time >= nextMorning() + 1440;
  function scene(id, part, place, view, who, line, ...options) {
    if (scenes[id]) throw Error('Duplicate story node ' + id);
    scenes[id] = { part, place, view, who, line, options };
  }
  const read = (value) => {
    const v = typeof value === 'function' ? value() : value;
    return typeof v === 'string' ? v.replaceAll('＠',Commands.heroName()) : v;
  };
  function enter(id, msg = '') {
    if (id === 'call') return MioField.start();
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
    const sub = '<div class="m-when">' + time + '</div>';
    let body = `<div class="m-stage" data-part="${part}"><canvas width="960" height="416" aria-label="${place}"></canvas>
      <div class="m-top"><div class="m-loc"><i></i>${place}</div>${sub}<button id="m-log">履歴</button></div>

      </div><section class="m-lines">${hero ? face(0, 106) : ''}<div class="m-copy"><div class="m-speaker">${name}</div>
      <div class="m-say">${m.message || read(line)}</div></div>@options</section>`;
    panel(body, opts, historyPanel, 'm-story', 0);
    const canvas = el('overlay').querySelector('canvas');
    el('m-log').onclick = historyPanel;
    const t = performance.now();
    let last = t - 60;
    function draw(now) {
      if (seq !== serial || !canvas.isConnected) return;
      if (now - last > 32) {
        if (seq !== serial) return;
        last = now;
        MioArt.withIdle(now,()=>MioArt.draw(canvas, view, now - t,id));
      }
      requestAnimationFrame(draw);
    }
    draw(t);
  }
  function historyPanel() {
    serial++;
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
  // The story maps own their actors. Shiro's solo errand is free play,
  // so it must not take Mio away from either her routine or the party.
  function scenePlace() {
    const { run, at } = state();
    if (run?.kind==='hike') return null;
    if (run) return run.kind === 'show' ? '鈴の発表会' : run.freeStarted ? '源泉の調査' : '早朝の調査';
    if (at === 'call') return 'ひなた湯';
    if (['prints', 'race', 'matchedRace', 'class', 'matchedClass', 'video', 'zip', 'away', 'invite',
      'seats', 'camera', 'album', 'visit', 'reply', 'stay', 'tea', 'dawn'].includes(at))
      return scenes[at].place;
    return null;
  }
  function nextInterrupt() {
    if (state()?.errand) return state().errand.until;
    if (state()?.joined && !grown()) return nextMorning();
    return Infinity;
  }
  function wake() {
    if (lock || fight || route || active() || S.time < nextInterrupt()) return false;
    if (state().errand) waitForReturn();
    else enter('big');
    return true;
  }
  function resume() {
    if (MioField.active()) return MioField.resume();
    if (state()?.at === 'call') return MioField.start();
    if (active()) render();
    else wake();
  }
  function reprise(id) {
    // Replays never overwrite the active file, including pagehide / blur.
    if (!replay) replay = S;
    S = JSON.parse(JSON.stringify(replay));
    if (id==='call') delete S.mountain;
    S.mio = id === 'call' ? fresh() : { ...S.mio, log: [], checked: 0 };
    enter(id);
  }
  function hub() {
    const m = state();
    if (m.hill) return dialog('澪と裏山へ', (Party.has(0)
        ? '「源泉を見に行きましょう。駐輪場の先の石段よ」'
        : '「先に用事を済ませてきて。東の石段で合流しましょう」') +
        '<br>源泉を調べるまでは、ひなた湯は臨時休業です。', [
        ['裏山の石段へ案内', () => go(hillGate), 'primary'],
        ...(Party.has(0) ? [['澪と別れる', () => { Party.remove(0); closePanel(); refresh(); toast('澪とは東の石段で合流できます。'); }]] : []),
        ['戻る',closePanel],
      ], 0);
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
      : '巨人は肩の傷を療養中。明朝７時に様子を見よう。';
    const options = [];
    if (!grown())
      options.push([
        '源泉小屋で翌朝７時まで休む',
        () => {
          jump(Math.max(S.time, nextMorning()));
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
          '源泉小屋で翌朝７時まで休む',
          () => {
            jump(nextMorning() + 1440);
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
        (recovered ? '✓ 史郎が朝まで外出できる' : '巨人の肩が治った翌朝７時から、史郎が朝まで外出できる'),
      options,
      null,
      closePanel,
      'ひなた湯　／　' + day() + '日目',
    );
  }
  function subEnd() {
    if (EventPlay.current && !replay) return EventPlay.send('back');
    exit();
    if (!wake()) hub();
  }
  function arrive() {
    const prior = replay;
    if (!prior) {
      S.time = Math.max(540, S.time);
      Party.remove(0);
      S.area = 0;
      S.x = 727;
      S.y = 610;
      S.hp = maxHP();
      S.mp = 6;
      S.track = activeIds()[0]?.id ?? 0;
      look = 1;
    }
    exit();
    if (!prior) toast('団地に湯が戻った。巨人は明朝７時から戦えます。');
  }
  scene(
    'big',
    7,
    '用務員室',
    'big',
    '巨人',
    'おはよう、＠。ひと晩、源泉に浸かったら、もう肩もこの通りや。今日からはわしも戦えるで！',
    ['隣に並ぶ', 'knock'],
  );
  scene(
    'knock',
    7,
    '用務員室',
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
    '用務員室',
    'big',
    '＠',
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
        : '用務員室　／　史郎の外出',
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
  family('dust', 'earth', '＠', '……頭のてっぺんに赤い土、ついてますよ。', ['別の日の外出を待つ', 'next']);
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
    '＠',
    '９時２０分、運動会の親子競走。史郎さんの外出メモと照らしてみよう。',
    ['午後１時・白い粉', () => enter('race', MioLines.wrongRace())],
    ['朝９時２０分・赤土', match(1, 'matchedRace')],
  );
  family(
    'matchedRace',
    'race',
    '＠',
    '史郎さん、帰ってきたときに頭まで赤土がついてた。……二人とも、ひざが真っ赤だ。',
    [otherLabel, other],
  );
  family(
    'class',
    'school',
    '＠',
    '授業参観は午後１時。黒板には「７×８」。この日のメモは……。',
    ['午後１時・白い粉', match(2, 'matchedClass')],
    ['朝９時２０分・赤土', () => enter('class', MioLines.wrongClass())],
  );
  family(
    'matchedClass',
    'school',
    '＠',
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
    '＠',
    '……返事がない。史郎さん、今日は鈴ちゃんの出番の前に、ちょっと出ますって。行き先までは、僕にも……。',
    ['招待券を見る', 'invite'],
  );
  family(
    'invite',
    'tickets',
    '三浦 澪',
    '鈴の手話劇、今日は急に行けることになったんです。あの子を迎えに行かなきゃ。先生にも、私が着くまで帰さないでって頼んであるの。',
    ['噴水広場から１号棟へ', () => MioField.start('show')],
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
  const shift = (id, v, w, l, ...o) => scene(id, 12, '用務員室　／　夫婦の事情', v, w, l, ...o);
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
  shift('blink', 'shift', '史郎', 'パカパカッと光るんです。私が。切れかけの蛍光灯みたいに。それでおしまいです。', [
    '……それで？',
    'brighter',
  ]);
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
    // Only expose dialogue and artwork, never the story transition callbacks.
    dialogue(id) {
      const { place,view,who,line,options }=scenes[id];
      return { place,view,who,line,choices:options.map(([label])=>label) };
    },
    fresh,
    enter,
    arrive,
    leave: exit,
    active,
    wake,
    nextInterrupt,
    scenePlace,
    resume,
    hub,
    grown, fullSize, nextMorning,
    reset: () => { serial++; replay = null; },
    replaying: () => !!replay,
    known: (id) => id === 'call' || Object.hasOwn(scenes, id),
  };
})();

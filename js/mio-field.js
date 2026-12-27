'use strict';
// Early morning and the school performance share the same field controller.
// Interaction is resolved from world coordinates, including after click-to-walk.
const MioField = (() => {
  const zones = {
    office: [960, 536, '２号棟１階 ・ 管理室'],
    town: [1536, 1024, 'ひなた団地'],
    bandai: [960, 536, 'ひなた湯 ・ 番台'],
    bath: [1248, 630, 'ひなた湯 ・ 男湯'],
    women: [1248, 630, 'ひなた湯 ・ 女湯'],
    ...Mountain.zones,
    spring: [1344, 944, '裏山 ・ 露天風呂'],
    hut: [1248, 630, '源泉小屋'],
    stage: [1248, 850, '集会室 ・ 発表会'],
    hall: [1344, 656, '集会室 ・ 廊下'],
  };
  const seats = [];
  for (let y = 375; y <= 645; y += 126) for (let x of [225, 643]) seats.push([x, y, 316, 67]);
  const inBox = (x, y, [a, b, w, h], s = 0) => x >= a - s && x <= a + w + s && y >= b - s && y <= b + h + s;
  const Q = () => S.mio.run;
  const active = () => !!Q();
  const elQ = (id) => document.getElementById('q-' + id);
  const dot = (x, y) => ({ x, y });
  const here = () => zones[Q().map];
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const stageIs = (...states) => states.includes(Q()?.step);
  // Outer silhouette of the boulders in springMap, unchanged after draining.
  const onRim = (x,y) => ((x-556)/343)**2 + ((y-395)/193)**2 < 1;
  function pass(x, y) {
    const q = Q(),
      [w, h] = here();
    if (x < 16 || x > w - 16 || y < 20 || y > h - 14) return false;
    if (Mountain.has(q.map)) return Mountain.pass(q.map,x,y);
    switch (q.map) {
      case 'office':
        return Office.pass(x, y);
      case 'town':
        return ground(x, y, 0);
      case 'bandai':
        return Bathhouse.lobbyFloor(x, y);
      case 'bath':
      case 'women':
      case 'hut':
        return Bathhouse.floor(q.map, x, y);
      case 'spring':
        if (x < 91 || x > 1250 || y < 128 || y > 855) return false;
        if (x > 990 && x < 1120 && !(y >= 592 && y <= 709)) return false;
        if (onRim(x,y)) return false;
        return !(x < 342 && y < 224);
      case 'stage':
        return x > 78 && x < 1174 && y >= 251 && y < 814 && !seats.some((b) => inBox(x, y, b, 11));
      case 'hall':
        return x > 84 && x < 1260 && y > 195 && y < 601 && !inBox(x, y, [553, 352, 212, 93], 14);
    }
  }
  // Each line owns its shot. Continue restores that shot immediately, even
  // when the game was closed during a pan. The pan itself is never saved.
  const poolShots = {
    pair: { x: 572, y: 623, zoom: 2.15 },
    giant: { x: 570, y: 374, zoom: 1.55 },
    disk: { x: 1054, y: 372, zoom: 1.86 },
  };
  let pan = null;
  function springIntro(q) {
    q.sawSpring = true;
    Object.assign(q, { x: 536, y: 660, dir: 2, ally: false, after: 'springIntro' });
    q.talk = [
      ['＠', 'あ、あれは……', 'pair'],
      ['＠', '（な、なんだあの化け物……）', 'giant'],
      ['＠', '（温泉に浸かってる……？）', 'giant'],
      ['澪', '見て……！', 'giant'],
      ['澪', 'あのUFOが水路を塞いでしまってる……', 'disk'],
    ];
  }
  function moveShot(from, to) {
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pan = { from: poolShots[from], start: timer, duration: to === 'disk' ? 860 : to ? 780 : 520 };
    clearWalk();
  }
  function springCamera(q, fieldCam) {
    const target = q.after === 'springIntro' && poolShots[q.talk[0]?.[2]];
    if (!target && !pan) return fieldCam;
    // Center each subject in the space above the message window.
    const dest = target || { x: fieldCam.x + 480, y: fieldCam.y + 230, zoom: 1 };
    const u = pan ? Math.min(1, (timer - pan.start) / pan.duration) : 1;
    const t = u * u * (3 - 2 * u);
    const mix = key => pan ? pan.from[key] * (1 - t) + dest[key] * t : dest[key];
    const zoom = mix('zoom');
    const x = mix('x') - 480 / zoom, y = mix('y') - 230 / zoom;
    if (u === 1) pan = null;
    return { x, y, zoom };
  }
  let tex,
    screen,
    camera,
    timer = 0,
    autosave = 0,
    path = [],
    aim = null,
    lastStep = 0,
    pressed = {},
    tail = [],
    targets = [],
    pop = null,
    painted = '',
    layout = '',
    bg;
  const clearWalk = () => {
    pressed = {};
    path = [];
    aim = null;
  };
  function start(kind = 'main') {
    S.mio.at = null;
    S.mio.run = {
      kind,
      ...(kind === 'main'
        ? { map: 'office', ...Office.start, dir: 0, step: 'ring' }
        : { map: 'town', x: 766, y: 600, dir: 1, step: 'theatre' }),
      hp: S.hp,
      max: maxHP(),
      energy: S.mp,
      talk: [],
      beaten: [],
      taken: [],
      gloves: false,
      duel: null,
      ally: kind === 'show',
      dry: false,
      route: null,
    };
    if (kind === 'main') {
      S.mio.hill = null;
      S.mio.fused = false;
      S.mio.joined = false;
      S.mio.run.hp = S.mio.run.max = maxHP();
    }
    resume();
    save();
  }
  function resume() {
    const q = Q();
    pan = null;
    Mountain.migrate(q);
    if (q.map === 'spring' && q.step === 'pool' && !q.after &&
        q.talk[0]?.[1].startsWith('下の団地に湯を送る水路')) springIntro(q);
    if (q.map === 'office') Office.fitToFloor(q);
    if (q.map === 'spring' && onRim(q.x,q.y)) {
      // A restored save can lie on the new rim. Move out on the same bank.
      const angle = Math.atan2((q.y-395)/193,(q.x-556)/343);
      q.x = Math.round(556 + 349*Math.cos(angle));
      q.y = Math.round(395 + 198*Math.sin(angle));
    }
    // Old saves may still face the desk during the opening monologue.
    if (q.map === 'office' && q.step === 'ring' && !q.walked &&
        (q.after === 'ring' || !q.talk.length)) q.dir = 0;
    // Upgrade a saved walk to the mountain without replaying the phone call.
    if (q.kind === 'main' && q.map === 'town' && q.step === 'climb' && !q.talk.length && !Mio.replaying()) {
      const previous = { x:q.x, y:q.y };
      return roam(true, previous);
    }
    // Older rooms had a smaller tub and a walkable spout. Keep the scene and dialogue.
    if (['bath', 'women', 'hut'].includes(q.map) && !pass(q.x, q.y)) {
      const atTap = q.y < 305 && Math.abs(q.x - 624) < 135;
      const [x, y] = atTap ? Bathhouse.besideTap(q.map) : Bathhouse.arrival(q.map);
      Object.assign(q, { x, y, dir: atTap ? 1 : 2 });
    }
    // Old saves can be mid-conversation or waiting for the second interaction.
    if (q.kind === 'main' && (q.step === 'bench' || q.after === 'bench')) {
      const atDoor = q.map === 'town' && Math.hypot(q.x - 837, q.y - 956) <= 180;
      q.step = 'meet';
      q.talk = atDoor ? meetLines() : [];
      q.after = atDoor ? 'walkIn' : '';
      q.menu = null;
      delete q.movedBench;
    }
    // Earlier saves could be waiting for a separate trip to the wooden bucket.
    // Finish the exchange without losing the check that the player already made.
    if ((q.step === 'bucket' || q.after === 'bucket') && q.kind === 'main') {
      if (q.map === 'bath') {
        q.step = 'tap';
        q.talk = tapLines();
        q.after = 'scream';
      } else {
        q.step = 'report';
        q.talk = [['用務員', '男湯も、一滴も出ていませんでした。']];
        q.after = '';
      }
    }
    stop();
    closePanel();
    lock = true;
    field.layer.setVisible(false);
    field.cameras.main.setScroll(0, 0);
    if (!field.textures.exists('mioMap')) field.textures.createCanvas('mioMap', 960, 536);
    tex = field.textures.get('mioMap');
    screen = field.add.image(0, 0, 'mioMap').setOrigin(0).setDepth(9000).setScrollFactor(0);
    field.fx.setVisible(false);
    el('game').classList.add('expedition');
    el('quest').hidden = false;
    if (Mio.replaying() && stageIs('ring')) Landline.arm();
    elQ('drill').onclick = () => {
      Landline.ring(false);
      clearWalk();
      Battle.practice();
    };
    elQ('map').onclick = () => menu('map');
    elQ('bag').onclick = () => menu('bag');
    elQ('act').onclick = interact;
    elQ('msg').onclick = interact;
    elQ('card').onclick = (e) => {
      let b = e.target.closest('button');
      if (b) select(b.dataset.do);
    };
    clearWalk();
    tail = [];
    timer = 0;
    lastStep = 0;
    pop = null;
    layout = '';
    painted = '';
    bg = null;
    autosave = 0;
    q.walked = q.walked || 0;
    if (q.duel) {
      const prev = q.duel;
      q.duel = null;
      battle(prev.id, prev);
      return;
    }
    tick(0, 0);
  }
  function begin() {
    Landline.arm();
    const q = Q();
    if (stageIs('ring') && !q.introduced && !q.talk.length) {
      q.introduced = true;
      speak([
        'ひなた団地。真ん中に温泉がある、ちょっと珍しい団地だ。',
        'ここの温泉は一般にも開放されている。できたばかりの頃は、風呂に入る人の列が噴水のところまで続いたそうだ。',
        'それから何十年も経って、さすがに今じゃ、あちこちガタがきてるらしい。',
        'この春、僕は就職に失敗した。',
        'そんなとき、ここへひとっ風呂浴びに来て、住み込みの用務員募集の貼り紙を見つけた。',
        'すぐに応募して、なんとかすべり込めた。',
        '昨日ここに引っ越して、今日が初仕事だ。……よし、頑張ろう。',
      ].map(line=>['用務員',line]), 'ring');
      sync();
    } else Landline.ring(stageIs('ring'));
  }
  // Only story-specific progress travels with the mountain. HP, time, companions,
  // money, requests and command slots remain authoritative in the live town.
  function roam(returning = false, previous = null) {
    const q = Q();
    q.step = 'climb';
    q.menu = null;
    q.ally = true;
    q.ignore = null;
    S.mio.hill = q;
    S.area = 0;
    S.x = returning ? hillGate.x - 52 : 764;
    S.y = returning ? 614 : 965;
    if (previous && ground(previous.x,previous.y,0)) Object.assign(S,previous);
    if (!q.freeStarted) {
      if (!returning) S.time = 480;
      S.track = null;
      q.freeStarted = true;
    }
    Party.hike();
    S.hp = Math.max(1, q.hp);
    S.mp = q.energy;
    look = returning ? 3 : 1;
    leave('town');
    save();
    toast(returning && !previous ? '山道の続きを調べるときは、東の石段へ。'
      : '自由行動　住人のお願いを聞けます。裏山へは地図から「裏山の石段」を選択。', 6200);
  }
  function climb(express=false) {
    const q = S.mio.hill || (S.mio.joined && {kind:'hike',taken:[],beaten:[],duel:null,dry:true,gloves:S.mio.gloves});
    const direct = express===true && Mountain.state().links.includes(5);
    if (!q || S.area || !reachable(hillGate,92) || fight || active()) return;
    const max = maxHP();
    if (q.kind!=='hike' && !Party.hike()) {
      return exchange(0, old => {
        Party.add(0, old);
        climb(direct);
      });
    }
    S.mio.hill = null;
    S.mio.run = q;
    const [x,y]=direct?[2580,1755]:Mountain.arrival('woods');
    Object.assign(q,{map:direct?'vents':'woods',x,y,dir:2,
      step:q.kind==='hike'?'explore':'climb',ally:true,
      hp:S.hp,max,energy:S.mp,talk:[],after:'',menu:null,ignore:null});
    resume();
    save();
    notify(direct?'山頂駅に到着。北西の石段を上ると源泉です。':'Ｍで登山地図を開き、目的地を押すと自動で歩きます。',4700);
  }
  function descend(){
    const q=Q();
    if (q.kind==='hike'){
      Object.assign(S,{area:0,x:hillGate.x-52,y:614,hp:Math.max(1,q.hp),mp:q.energy});
      S.mio.gloves ||= q.gloves;
      leave('town');
      save();
      return;
    }
    if (q.step==='climb' && !Mio.replaying()) return roam(true);
    q.ally=q.step==='climb';
    go('town',1046,614,0);
  }
  function leave(to) {
    Landline.ring(false);
    const q = Q();
    clearWalk();
    screen?.destroy();
    screen = null;
    bg = null;
    el('game').classList.remove('expedition');
    el('quest').hidden = true;
    field.fx.setVisible(true);
    field.layer.setVisible(true);
    if (q.kind === 'show') {
      S.hp = Math.max(1, q.hp);
      S.mp = q.energy;
    }
    S.mio.run = null;
    closePanel();
    field.populate();
    if (to === 'town') return;
    if (to === 'morning') Mio.arrive();
    else if (to === 'return') Mio.leave();
    else Mio.enter(to);
  }
  function go(zone, x, y, dir = 2) {
    Object.assign(Q(), { map: zone, x, y, dir });
    tail = [];
    clearWalk();
    pop = null;
    layout = '';
    bg = null;
    field.cameras.main.flash(125, 225, 235, 214);
    save();
  }
  function notify(text, d = 3000) {
    pop = { text, until: timer + d };
  }
  function speak(lines, after = '') {
    clearWalk();
    pop = null;
    const q = Q();
    q.talk = lines;
    q.after = after;
    save();
  }
  function say(who, text, after = '') {
    speak([[who, text]], after);
  }
  const inactive = () => Q().talk.length || Q().duel || Q().menu;
  function menu(mode) {
    if (stageIs('walkIn')) return;
    let q = Q();
    if (q.talk.length || q.duel) return;
    clearWalk();
    q.menu = q.menu === mode ? null : mode;
    cursor = 0;
    layout = '';
  }
  function instant(id) {
    const q = Q();
    q.step = id;
    clearWalk();
    save();
  }
  function continueEvent(name) {
    const q = Q();
    if (!name || name === 'springIntro') return;
    if (name === 'walkIn') {
      q.enterMs = 0;
      return instant('walkIn');
    }
    if (name === 'climb') {
      if (!Mio.replaying()) return roam();
      q.ally = true;
      tail = [];
    }
    if (name === 'finish') return leave('morning');

    if (name === 'ring') Landline.arm();
    if (name === 'slimeFight') return battle('slime');
    if (name === 'outside') {
      q.step = 'report';
      go('town', 764, 965, 1);
      return use(objects().find(n=>n.id==='mio'));
    }
    if (name === 'fight') return battle('giant');
    if (name === 'rescue') return battle('invader');

    if (name === 'saveLife') {
      S.mio.fused = true;
      q.hp = 1;
      q.step = 'second';
      field.cameras.main.flash(390, 160, 230, 254);
      return say('用務員', '……どくん。どくん。息が、できる。');
    }
    if (name === 'join') {
      S.mio.joined = true;
      S.mio.joinDate = midnight(S.time);
      S.mio.gloves = !!q.gloves;
      q.ally = true;
      q.hp = q.max = maxHP();
      S.hp = q.hp;
      S.mp = 6;
      instant('downhill');
      return notify('巨人が仲間になった！　今日は肩に乗って同行する。', 5000);
    }
    if (name === 'transform') {
      q.step = 'foyer';
      q.ally = false;
      return speak([
        ['史郎', '鈴が走りながら、こっちを見て「お母さーん」って。あんな顔するんだよ。'],
        ['澪', 'その顔、私も見たかったな。……待って。私の下に、あなたの服まで着てるの？'],
        ['鈴', 'お父さん。今日はちゃんと自分で脱いでね。いつも髪の毛はさむんだから。'],
        ['鈴', 'お父さんの券とお母さんの券、二枚にしたのに。今日ぐらい、お父さんはお父さんで来てほしかった。'],
        ['廊下の声', '鈴、帰ろう。お父さん、迎えに来たよ。'],
        ['史郎', '……私はここです。澪の手の上です。'],
      ]);
    }
    instant(name);
  }
  const meetLines = () => [
    ['澪', 'おはよう、＠君。男湯のお湯が出るか見てきてくれる？　私はもう一度、女湯を見てくるわ。'],
    ['用務員', 'はい。見てきます。'],
  ];
  const tapLines = () => [
    ['湯口', '一滴も出ていない。仕切りの向こうで、コン、コン。'],
    ['澪の声', '＠君、そっちはどうですか？'],
    ['用務員', 'こっちも、一滴も出てません。'],
    ['澪の声', 'そっちも？　じゃあ、こっちの……あら？'],
    ['仕切りの向こう', 'カラン、カラカラッ。'],
    ['澪の声', 'きゃああっ！'],
    ['用務員', '澪さん……っ！？'],
  ];
  const texts = {
    ring: '机の電話が鳴っている',
    walkIn: '澪がひなた湯に戻る',
    scream: '下の出口から番台へ戻る',
    slime: '右奥で襲われている澪を助ける',
    meet: 'ひなた湯の前で澪と話す',
    bath: 'ひなた湯に入って男湯を調べる',
    tap: '湯船を回って奥の湯口を調べる',
    report: 'ひなた湯の前で澪と合流する',
    climb: '東の路地から裏山に向かう',
    pool: '巨人に話しかける　推奨 Lv.5',
    lure: '巨人を栓の上から動かす',
    rush: '赤い範囲の外へ走って拳をよける',
    dry: '湯が引いた。操られた巨人を止める',
    cover: '澪と右腕の間に入ってかばう',
    second: 'もう一度、澪をかばう',
    pickup: '小さくなった右腕を拾う',
    cabin: '北西の源泉小屋に入る',
    soak: '源泉小屋の湯に浸かる',
    give: '澪の所へ右腕を持っていく',
    downhill: 'ひなた湯に戻って湯を確かめる',
    plaza: '噴水の前にいる澪に会う',
    theatre: '１号棟の集会室に向かう',
    find: '客席の澪を追うか、舞台袖へ回る',
    foyer: '東の廊下で鈴を守る',
    kid: '鈴と迎えの男の間に入る',
    shoes: '男の足元を調べる',
    talk: '男の子に声をかけるか、背後へ回る',
    rope: '鈴から幕の紐を受け取る',
    split: '男の背中に回って紐を引く',
    duel: '男の子から離れた敵を倒す',
    seat: '客席に戻り、家族三人の写真を撮る',
  };
  function task() {
    const q = Q();
    if (q.map === 'office' && q.step !== 'ring')
      return stageIs('meet') ? '↓ で出口まで歩き、ひなた湯へ向かう' : '管理室を出て団地に戻る';
    if (q.map === 'town' && stageIs('meet') && q.y < 943)
      return q.y <= 620
        ? (q.x < 768 ? '噴水の左の階段を下りて、ひなた湯へ' : '噴水の右の階段を下りて、ひなた湯へ')
        : '階段を下りて、ひなた湯の前で澪と話す';
    if (Mountain.has(q.map)) return Mountain.task(q);
    if (q.kind==='hike') return '南の出口から地獄谷へ';
    if (q.map === 'town' && stageIs('tap', 'bath')) return 'ひなた湯に入る';
    if (q.map === 'bandai') {
      if (q.step === 'scream') return '右の赤い暖簾から女湯へ！';
      if (q.step === 'report') return '下の玄関から外へ出る';
      return '左の青い暖簾から男湯へ';
    }
    if (q.map === 'bath' && q.step === 'report') return '南の出口から澪の所へ戻る';
    if (q.map === 'spring' && stageIs('soak', 'give')) return '北西の源泉小屋へ戻る';
    if (q.map === 'hall' && stageIs('seat')) return '西の扉から客席へ戻る';
    if (q.map === 'town' && stageIs('find')) return '１号棟の集会室に戻る';
    return texts[q.step] || '周囲を調べる';
  }
  function objects() {
    const list = [],
      q = Q(),
      s = q.step;
    function add(id, x, y, label, kind, main = false, r = 72, who = null, stairs = null) {
      list.push({ id, x, y, label, kind, main, r, who, stairs });
    }
    if (q.map === 'office') {
      if (stageIs('ring')) add('phone', Office.phone.x, Office.phone.y, '電話に出る', 'phone', true, 117);
      add('exit', Office.exit.x, Office.exit.y, '外へ出る', 'exit', !stageIs('ring'), 56);
    }
    if (q.map === 'town') {
      add('office', Office.door.x, Office.door.y, '管理室に入る', 'door', false, 66);
      if (q.kind === 'main') {
        if (stageIs('walkIn')) return [];
        if (stageIs('meet', 'report')) add('mio', 837, 956, '澪と話す', 'npc', true, 82, 0);
        if (stageIs('plaza')) add('plaza', 785, 585, '澪と話す', 'npc', true, 84, 0);
        add(
          'bath',
          769,
          920,
          stageIs('downhill') ? '湯を確認' : 'ひなた湯',
          'door',
          stageIs('bath', 'tap', 'downhill'),
        );
        add('hill', hillGate.x, hillGate.y, hillGate.name, 'stairs', stageIs('climb'), hillGate.r, null, hillGate.stairs);
        add('vend', 1150, 524, '牛乳を買う', 'sign');
        add('pipe', 497, 603, '案内板', 'sign', false, 60);
      } else add('stage', 277, 342, '集会室に入る', 'door', true, 90);
    }
    if (q.map === 'bandai') {
      for (const door of Bathhouse.doors) {
        add(door.id, door.x, door.y, door.label + 'に入る', 'noren', s === door.step, 70);
      }
      add('exit', 480, 500, '外へ出る', 'exit', s === 'report', 63);
    }
    if (q.map === 'bath' || q.map === 'women') {
      add('exit', 624, 596, '番台へ戻る', 'exit', stageIs('scream', 'report'), 38);
      if (q.map === 'women') add('slime', 959, 313, '澪を助ける', 'slime', s === 'slime', 125);
    }
    if (q.map === 'bath' || q.map === 'hut') {
      const hot = q.map === 'hut';
      if (hot) add('exit', 615, 584, '外へ出る', 'exit', s === 'downhill', 63);
      add('tap', ...Bathhouse.tap(q.map), hot ? '湯に浸かる' : '湯口を調べる',
        'spout', hot ? s === 'soak' : s === 'tap', hot ? 112 : 134);
      if (hot && s!=='explore') add('heal', 926, 347, '澪と話す', 'npc', s === 'give', 83, 0);
      else if (!hot) add('bucket', 955, 412, '桶を調べる', 'bucket', false, 64);
      if (!q.taken.includes('kit')) add('kit', hot ? 220 : 258, 350, '救急箱を開ける', 'chest');
    }
    if (Mountain.has(q.map)) return Mountain.objects(q);
    if (q.map === 'spring') {
      const first = stageIs('pool', 'lure');
      if (stageIs('pool', 'lure', 'downhill','explore')) add('south', 611, 817, '山道へ戻る', 'exit', stageIs('downhill'), 72, null,
        {width:138, height:136, bottom:916});
      if (stageIs('downhill')) add('cut', 1165, 809, '近道で下山', 'stairs', true, 72, null,
        {width:120, height:116, bottom:902});
      add('hut', 221, 214, '源泉小屋', 'door', stageIs('cabin', 'soak', 'give'), 80);
      if (first || stageIs('rush', 'dry'))
        add(
          'giant',
          first ? 570 : stageIs('dry') ? 912 : 785,
          first ? 475 : stageIs('dry') ? 520 : 565,
          s === 'pool' ? '巨人に話しかける' : '巨人を止める',
          'giant',
          stageIs('pool', 'dry'),
          first ? 228 : 124,
        );
      if (first) {
        add('disk', 1053, 390, '円盤を押す', 'disk', stageIs('lure'), 124);
        add('west', 194, 420, '対岸から呼ぶ', 'flag', stageIs('lure'), 87);
        const beside = q.sawSpring && (s === 'pool' || q.after === 'fight');
        add('chain', beside ? 608 : 796, beside ? 660 : 639, '澪と話す', 'npc', false, 78, 0);
      }
      if (stageIs('cover', 'second', 'pickup', 'cabin')) {
        add('mio2', 768, 659, '澪と話す', 'npc', false, 66, 0);
        if (stageIs('cover', 'second')) add('cover', 869, 659, 'かばう', 'target', true, 52);
        if (stageIs('pickup')) add('arm', 944, 654, '右腕を拾う', 'hand', true, 60);
      }
    }
    if (q.map === 'stage') {
      if (stageIs('find')) {
        add('double', 586, 350, '客席の澪を追う', 'npc', true, 71, 0);
        add('wing', 1100, 265, '袖から回り込む', 'flag', true, 80);
        add('exit', 610, 790, '広場に戻る', 'exit', false, 52);
      }
      if (stageIs('foyer', 'seat')) add('hall', 1152, 540, '廊下へ', 'door', stageIs('foyer'));
      if (stageIs('seat')) add('photo', 595, 350, '写真を撮る', 'camera', true, 82);
    }
    if (q.map === 'hall') {
      if (stageIs('seat')) add('exit', 122, 514, '客席へ', 'exit', true);
      else {
        add('suzu', 299, 336, '鈴に話す', 'npc', stageIs('rope'), 76, 'girl');
        add('mom', 430, 279, '澪に話す', 'npc', false, 72, 0);
        if (stageIs('kid')) add('shield', 486, 507, '鈴をかばう', 'target', true, 64);
        if (!stageIs('duel')) {
          add(
            'father',
            882,
            480,
            stageIs('shoes') ? '上履きを調べる' : '声をかける',
            'npc',
            stageIs('shoes', 'talk'),
            88,
            'dad',
          );
          if (stageIs('talk', 'split'))
            add('back', 997, 477, stageIs('talk') ? '背中を押さえる' : '紐を引く', 'target', true, 65);
        } else add('alien', 957, 470, '敵と戦う', 'alien', true, 98);
      }
    }
    return list;
  }

  function use(n) {
    const q = Q(),
      s = q.step,
      id = n.id;
    if (!inReach(q, n)) return;
    clearWalk();
    const facing=n.kind==='site'||n.link===5?MountainArt.landmark(n):n;
    q.dir = direction(facing.x - q.x, facing.y - q.y);
    if (Mountain.has(q.map) && !(q.map==='vents' && id==='north')){
      if (id==='south' && q.map==='woods') return descend();
      return Mountain.interact(q,n,{go,menu,battle,say,speak,notify});
    }
    if (n.kind === 'chest') {
      q.taken.push(id);
      S.drinks++;
      return say('持ち物', '回復用の牛乳を１本手に入れた。');
    }
    switch (id) {
      case 'office':
        return go('office', Office.inside.x, Office.inside.y);
      case 'phone':
        Landline.ring(false);
        return speak(
          [
            ['用務員', 'はい、ひなた団地の管理室です。'],
            ['三浦 澪（電話）', '大家の三浦です。初日からごめんなさい。今、ひなた湯まで来てもらえますか？'],
            ['用務員', 'はい。何かありましたか？'],
            ['澪（電話）', '朝風呂の支度をしてたら、女湯のお湯が止まっちゃって。手伝ってもらえないかしら。私、表で待ってます。'],
            ['用務員', 'わかりました。すぐ行きます。'],
            ['用務員', '面接の帰り、角を曲がる前に振り返ったら、澪さん、まだ手を振ってくれてたっけ。'],
            ['用務員', 'あの人が大家さんでよかった。……待たせちゃ悪いな。'],
          ],
          'meet',
        );
      case 'mio':
        if (s === 'meet') return speak(meetLines(), 'walkIn');
        return speak(
          [
            ['澪', '……源泉のほうで、何かあったのかもしれないわ。'],
            ['澪', 'そういえば、ゆうべ裏山で大きな音がしたの。……ちょっと、主人に電話しますね。'],
            ['澪', 'もしもし、あなた？　ゆうべの音なんだけど……うん。やっぱり、嫌な予感がするの。'],
            ['澪', '私、＠君と上まで見てくるわ。……ええ。着いたら、もう一度かける。'],
            ['澪', '＠君。山の上まで、一緒に来てもらえるかしら。'],
            ['用務員', 'はい。道、教えてください。'],
            ['澪', '駐輪場の先を、ずっと東。突き当たりに石段があるの。'],
          ],
          'climb',
        );
      case 'bath':
        if (s === 'meet') return say('用務員', '先に大家さんに話を聞こう。');
        if (s === 'downhill')
          return speak(
            [
              ['ひなた湯', 'バタン！　戸が閉まった拍子に、澪の頭の上から「本日休業」の札が落ちてくる。'],
              ['用務員', '……そうそう。それだよ。'],
              ['巨人', 'へへっ。この右手一本で受け止めたったわ。'],
              ['用務員', 'それにしても……湯船にでっかいタコが。あれも、ご親戚で？'],
              ['史郎と巨人', '「違います」'],
              ['用務員', '……胸の中と肩の上から、一緒に返事が来た。'],
              ['澪', 'みんなを噴水の前に集めます。＠君も来てください。'],
            ],
            'plaza',
          );
        if (!stageIs('bath', 'tap', 'report')) return say('ひなた湯', '臨時休業中。');
        if (s === 'bath') q.step = 'tap';
        return go('bandai', 480, 420);
      case 'plaza':
        return speak(
          [
            ['澪', '湯だこ大王を追い出すのに、蛇口と鍵と円盤のリモコンがいるんです。'],
            ['澪', 'あれ？　＠君、今そっちに桜色の手ぬぐい、走っていきませんでした？'],
          ],
          'finish',
        );
      case 'vend':
        if (S.coins < 50) return say('自動販売機', '牛乳は１本50円。お金が足りない。');
        return menu('milk');
      case 'pipe':
        return say('団地の案内板', '北は噴水広場。裏山へは、ひなた湯の東側の路地を通ってください。');
      case 'tap':
        if (q.map === 'hut') {
          q.hp = q.max;
          return stageIs('soak')
            ? speak(
                [
                  ['澪', 'さっきの銀色の人、うちの主人。史郎っていいます。十年前、裏山に落ちてきたの。'],
                  [
                    '澪',
                    'ここの温泉で傷を治したら「とりあえず、ひと晩、泊めてください」って。それから、もう十年。',
                  ],
                  [
                    '史郎',
                    'ほら、お湯に浸かると、私の体から銀色の糸が伸びるでしょう。これであなたの傷も縫える。そのうち治りますよ。',
                  ],
                  ['澪', 'この子もまだ息があるの。あなたもこんなにしぼんじゃったけど、きっともとに戻れるわ。'],
                ],
                'give',
              )
            : say('源泉', '湯に浸かった。体力が全快した。');
        }
        if (s === 'tap') return speak(tapLines(), 'scream');
        return say('湯口', '湯は止まったままだ。');
      case 'blue':
        return go('bath', ...Bathhouse.arrival('bath'));
      case 'red':
        if (s !== 'scream') return say('用務員', '女湯は澪さんが見てくれてる。僕は男湯だ。');
        q.step = 'slime';
        return go('women', ...Bathhouse.arrival('women'));
      case 'slime':
        return say('用務員','澪さん！','slimeFight');
      case 'bucket':
        return say('桶', '湯船の横に、木の桶が置いてある。');
      case 'exit':
        if (q.map === 'office') {
          if (s === 'ring') return say('用務員', '電話に出てからにしよう。');
          return go('town', Office.street.x, Office.street.y, 0);
        }
        if (q.map === 'bath' || q.map === 'women') {
          if (q.map === 'women') q.step = 'scream';
          const door = Bathhouse.doors.find((d) => d.map === q.map);
          return go('bandai', door.x, door.y + 82, 0);
        }
        if (q.map === 'bandai') {
          if (s === 'scream') return say('用務員', '澪さんの声、女湯からだ！');
          return go('town', 743, 966, 0);
        }
        if (q.map === 'hut') return go('spring', 231, 259, 0);
        if (q.map === 'hall') return go('stage', 1100, 526, 3);
        return go('town', 270, 379, 0);
      case 'hill':
        if (s !== 'climb') return say('裏山への道', 'ひなた湯の様子を確かめてからにしよう。');
        q.ally = true;
        go('woods',...Mountain.arrival('woods'));
        return notify('澪が同行中。Ｍで登山地図を開けます。');
      case 'south':
        if (q.map === 'spring') {
          if (s === 'pool' || s === 'lure') {
            q.ally = true;
            q.step = 'climb';
          }
          return go('vents',2350,262,0);
        }
        if (s === 'climb' && !Mio.replaying()) return roam(true);
        q.ally = s === 'climb';
        return go('town', 1046, 614, 0);
      case 'north':
        if (s === 'downhill' || s==='explore') return go('spring', 611, 764);
        q.step = 'pool';
        q.ally = false;
        if (!q.sawSpring) springIntro(q);
        return go('spring', 536, 660);
      case 'giant':
        if (s === 'pool') return reveal();
        if (s === 'rush') return;
        return battle('giant');
      case 'chain':
        return s === 'pool'
          ? reveal()
          : say(
              '澪',
              '大掃除のときはいつも私が抜く栓なの。今はあの人のお尻の下！　ちょっと立たせてもらえません？',
            );
      case 'west':
      case 'disk':
        if (s === 'pool') return reveal();
        return battle('giant');
      case 'mio2':
        return say('澪', s === 'cabin' ? 'あの小屋に湯船があります。急ぎましょう。' : '……はい、もしもし。');
      case 'cover':
        if (s === 'cover') {
          q.hp = 0;
          field.cameras.main.shake(230, 0.012);
          return speak(
            [
              ['澪', '＠君！　胸が……。さっきの右腕が、水路のお湯で……！'],
              ['澪', 'どうして？　こんなにお湯をかけても血が止まらない……。あっ、あなた！'],
              [
                '史郎',
                '澪、そこをどいて。用務員さん、あなたの心臓がもうすぐ止まる。私と合体させてもらってもいいですか。',
              ],
              ['用務員', '……お願いします。'],
            ],
            'saveLife',
          );
        }
        field.cameras.main.flash(220, 255, 242, 180);
        return speak(
          [
            ['用務員', '……僕、今、片手で止めました？'],
            ['胸の中の声', 'ええ。私はあなたの心臓を両手で動かしていますから。'],
            ['用務員', '腕が縮んで、あの黒い腕輪が抜けた。……もう、使わせるもんか。'],
            ['石畳', 'ガシャッ！　用務員の靴の下で、腕輪が砕けた。'],
            ['澪', '私、この子を運ぶから、腕も拾ってきて。'],
          ],
          'pickup',
        );
      case 'arm':
        q.taken.push('arm');
        instant('cabin');
        return notify('しぼんだ右腕を拾った。澪と源泉小屋へ。');
      case 'hut':
        if (!stageIs('cabin', 'soak', 'give', 'downhill','explore'))
          return say('源泉小屋', '扉には鍵が掛かっている。澪が鍵を持っている。');
        if (s === 'cabin') q.step = 'soak';
        return go('hut', ...Bathhouse.arrival('hut'));
      case 'heal':
        if (s !== 'give')
          return say('澪', s === 'downhill' ? 'そろそろ戻りましょう。' : 'あなたもお湯に浸かって。早く。');
        return speak(
          [
            ['史郎', '澪、そいつは俺たちと戦ってる軍の兵隊だぞ。'],
            ['澪', '私たちのこと、誰もいないって言ってくれた人よ。＠君、その腕、こっちにください。'],
            ['巨人', '腕はもうええ。また、あんたらを襲ったら……。'],
            ['用務員', 'あの腕輪なら、僕が壊しました。……澪さん、腕が滑りますよ。僕が押さえます。'],
            ['巨人', '……動く。わしの思うたとおりに、指が動きよる。'],
            ['澪', 'ふふっ、私の指、そんなにぎゅっと握って。……あら、泣いてるの？　痛かった？'],
            ['巨人', '……ちゃう。……兄ちゃん。おまえ、さっき、この人の前に飛び出したやろ。'],
            ['用務員', '……はい。'],
            ['巨人', 'わしも、あれがやりたい。わしも仲間に入れてくれ。'],
          ],
          'join',
        );
      case 'cut':
        return go('town', 1046, 614, 0);
      case 'stage':
        q.step = 'find';
        go('stage', 605, 712);
        return say('澪', '……私が、一番前に座ってる。');
      case 'double':
      case 'wing':
        q.found = id;
        return speak(
          [
            [
              id === 'wing' ? '鈴' : '客席の澪',
              id === 'wing'
                ? 'あ、用務員さん。お父さん、幕のこっちに隠れてるよ。'
                : 'わっ、澪！　……あ、いけない。',
            ],
            ['用務員', '襟のところ、髪がファスナーに引っかかってますよ。'],
          ],
          'transform',
        );
      case 'hall':
        go('hall', 188, 503, 1);
        if (s === 'foyer') {
          q.step = 'kid';
          return say('廊下の史郎', '鈴、帰ろう。お父さん、迎えに来たよ。');
        }
        return;
      case 'shield':
        return speak(
          [
            ['史郎', '私はここにいます！　窓の外の円盤、私たちの星で子供をさらっていた連中のだ！'],
            ['用務員', '……待って。腕は逃げようとしてるのに、足だけ、こっちに来たがってる。'],
          ],
          'shoes',
        );
      case 'father':
        if (s === 'kid') return say('用務員', '先に鈴ちゃんを守らないと。');
        if (s === 'shoes')
          return speak(
            [
              ['用務員', '青い上履きにサメの口。ニュースの男の子が中に……？　史郎さん、袖から入れませんか。'],
              ['史郎', '……います！　背中に食いつかれてる。外からファスナーを開けてください！'],
            ],
            'talk',
          );
        if (s === 'talk')
          return speak(
            [
              ['用務員', 'お父さん、君を捜してるよ。聞こえたら足を二回鳴らして。'],
              ['上履き', 'コン、コン。'],
              ['澪', '手が出た！　私につかまって！　鈴、何か引っ張るものを！'],
            ],
            'rope',
          );
        return say('用務員', '中の子に当たる。殴れない。');
      case 'back':
        if (s === 'talk')
          return speak(
            [
              ['用務員', 'こっちです。僕が押さえてます。澪さん、今のうちに！'],
              ['澪', '手が出た！　鈴、何か引っ張るものを！'],
            ],
            'rope',
          );
        q.step = 'duel';
        return speak(
          [
            ['鈴', 'お父さんが悪いやつにだけ紐を巻いたよ！　せーのっ！'],
            ['史郎', '男の子が離れました！　用務員さん、今です！'],
          ],
          'rescue',
        );
      case 'suzu':
        return s === 'rope'
          ? say('鈴', '幕の紐！　これ、お父さんに渡して！', 'split')
          : say('鈴', 'お父さんはお母さんの手に乗ってるよ。');
      case 'mom':
        return say('澪', '鈴は私が見てます。＠君、お願いします。');
      case 'alien':
        return battle('invader');
      case 'photo':
        return leave('seats');
    }
  }
  function reveal() {
    Q().step = 'lure';
    speak(
      [
        ['澪', 'あなた？　源泉に着いたわ。……ええ。今度の人は、ものすごく大きいの。すぐ来てくれる？'],
        ['澪', 'すみませーん！　その円盤、どけていただけますか？　下のお風呂にお湯が来なくって。'],
        ['巨人', 'おお、そらすまんかった。今どけたる。……ぐうっ！'],
        ['澪', '待って！　肩から血が……。お湯に浸かっててください。＠君、今日はお風呂、お休みにしましょう。'],
        ['巨人', '……ええんか？　おっ、船に通信や。ちょっと静かにしとってくれ。'],
        ['円盤からの声', 'こちら本隊。墜落地点で、おまえの姿を現地の者に見られたか？'],
        ['巨人', '……いや。山ん中やで。誰もおらん。'],
        ['円盤からの声', '警備機の映像には二匹映ってるぞ。目撃者は処分しろ。'],
        ['巨人', 'この人ら、わしの怪我を心配してくれたんやぞ。嫌や。'],
        ['円盤からの声', '……命令違反だ。そいつの腕輪を強制操作に切り替えろ。'],
        ['巨人', '……あかん。逃げろ！！'],
      ],
      'fight',
    );
  }
  function rush(d) {
    const q = Q();
    if (q.step !== 'rush' || !d) return;
    q.rush += d;
    if (q.rush < 162) return;
    field.cameras.main.shake(190, 0.007);
    if (far(q, q.aim) < 110) {
      q.hp = Math.max(0, q.hp - 12);
      q.rush = 0;
      q.aim = dot(q.x, q.y);
      if (!q.hp) return down();
      notify('直撃！ HP −12　赤い円の外へ走ろう。');
      return;
    }
    q.step = 'dry';
    q.dry = true;
    q.aim = null;
    clearWalk();
    say('澪', 'よけた！　お湯が抜けたから、もう傷が塞がってないわ！');
  }

  let cursor = 0,
    lineStart = 0,
    lastLine = '';
  function battle(id, prev) {
    clearWalk();
    pop = null;
    cursor = 0;
    layout = '';
    const target = objects().find((n) => n.id === (id === 'invader' ? 'alien' : id));
    Battle.story(id, target, prev);
  }
  function combatBase() {
    return Mountain.has(Q().map) && bg ? bg : RpgPaint.build(Q(), here(), seats);
  }
  function combatEnd(d, outcome) {
    const q = Q();
    q.duel = null;
    q.hp = d.units[0].hp;
    q.energy = d.units[0].mp;
    cursor = 0;
    layout = '';
    clearWalk();
    if (outcome === 'lost') return down();
    if (outcome === 'fled') {
      q.ignore = d.id;
      save();
      notify(d.name+'から離れた。');
    } else {
      Growth.award(Growth.plan(d.units.map(u=>u.id), Growth.reward(d)));
      finishBattle(q, d);
    }
    if (active()) {
      save();
      tick(0, 0);
    }
  }
  function down() {
    Q().duel = null;
    Q().hp = 0;
    cursor = 0;
    clearWalk();
    Q().menu = 'defeat';
    save();
  }
  function respawn() {
    const q = Q();
    q.hp = q.max;
    q.energy = 6;
    q.duel = null;
    q.menu = null;
    q.aim = null;
    if (q.map === 'women') {
      q.step = 'slime';
      go('women', ...Bathhouse.arrival('women'));
    } else if (q.map === 'spring') {
      q.step = 'pool';
      q.dry = false;
      q.remaining = 0;
      q.route = null;
      S.mio.route = '';
      go('spring', 536, 660);
    } else if (q.map === 'hall') {
      q.step = 'duel';
      go('hall', 400, 515, 1);
    } else go(q.map,...Mountain.arrival(q.map));
    notify('体力が回復した。もう一度挑もう。');
  }
  function finishBattle(q, d) {
    field.cameras.main.flash(160, 247, 202, 112);
    if (d.id === 'slime') {
      q.step = 'rescued';
      return speak([
        ['澪','……排水溝から上がってきたのね。'],
        ['用務員','今の、見たことあるんですか？'],
        ['澪','ええ。でも、いつもなら、うちのお湯の力で近づけないはずなのに……'],
        ['澪','……手、見せて。そこ、ぬるぬるしてるとこ。痛くない？'],
        ['用務員','僕は平気です。澪さん、立てますか？'],
        ['澪','ええ。ありがとう。……ちょっと、外へ出ましょう。'],
      ],'outside');
    }
    if (d.id === 'giant') {
      q.step = 'cover';
      q.ally = false;
      return speak([
        ['巨人', '……あかん、右腕だけまだ動きよる！　こうなったら、円盤の下に挟んだる！'],
        ['用務員', 'でも、それじゃ腕が……！'],
        ['巨人', 'かまへん！'],
        ['水路', '円盤が外れた。縁が右肩に落ち、腕がちぎれた。湯が麓へ流れ出す。石畳で巨人がみるみるしぼんでいく。'],
        ['澪', 'もしもし？　お湯、出た？　よかった！　こっちもね、あんなに大きかったのが、こんなにちっちゃく……。'],
        ['巨人', '腕輪がまだ光っとる……！　おい、後ろや！！'],
      ]);
    }
    if (d.id === 'invader') {
      q.step = 'seat';
      return speak([
        ['澪', '先生、こっちです！　この子のお父さんに連絡を。……はい、鈴は私と一緒です。'],
        ['用務員', '迎えに来たお父さんの顔をじっと見て……背中まで確かめてから、やっと抱きついた。'],
        ['鈴', '次、わたしの出番だよ！　お父さんはお母さんのとなりね！'],
      ]);
    }
    if(d.ridge)return Mountain.win(q,d,notify,say);
    q.beaten.push(d.id);
    S.coins += 30;
    q.ignore = null;
    return notify('警備機を倒した！　＋30円');
  }
  function commands() {
    const q = Q();
    if (q.menu === 'defeat') return [['retry', 'もう一度挑む']];
    if (q.menu === 'cable') return [['descend','団地まで下りる'],['woods','森の駅まで下りる'],['close','やめる']];
    if (q.menu === 'camp') return [['rest','休憩'],['morning','朝まで'],['day','昼まで'],['night','夜まで'],['close','戻る']];
    if (q.menu === 'milk')
      return [
        ['buy', '牛乳を１本買う　50円'],
        ['close', 'やめる'],
      ];
    if (q.menu === 'map') return [['close', '地図を閉じる']];
    if (q.menu === 'bag') {
      const {gain,reason} = Milk.field();
      const a = [
        ['drink', '牛乳を飲む　'+(gain ? 'HP＋'+gain : reason), !gain],
        ['close', '戻る'],
      ];
      if (Mio.replaying()) a.push(['leave', '回想を終える']);
      return a;
    }
    return [];
  }
  function select(action) {
    if (!action || !active()) return;
    const q = Q(),
      item = commands().find((a) => a[0] === action);
    if (!item || item[2]) return;
    {
      q.menu = null;
      cursor = 0;
      if (action==='descend') return descend();
      if (action==='woods') return go('woods',1690,2040,0);
      if (['rest','morning','day','night'].includes(action)){
        q.hp=q.max;
        q.energy=6;
        if(action!=='rest'){
          let next=midnight(S.time)+{morning:420,day:720,night:1140}[action];
          if(next<=S.time)next+=1440;
          S.time=Math.min(next,Mio.nextInterrupt());
          q.beaten=[];
          q.ignore=null;
        }
        notify('体力と気合が全快した。'+(S.time>=Mio.nextInterrupt()?'　団地へ戻ろう。':''));
      }
      if (action === 'leave') return leave('return');
      if (action === 'retry') respawn();
      if (action === 'drink') {
        const gain = Milk.drink();
        if (gain) notify('牛乳を飲んだ。HP＋'+gain+'　残り'+S.drinks+'本');
      }
      if (action === 'buy' && S.coins >= 50) {
        S.coins -= 50;
        S.drinks++;
        notify('牛乳を１本買った');
      }
    }
    save();
    layout = '';
    sync();
  }
  function nearby() {
    const q = Q();
    return objects()
      .filter((o) => inReach(q, o))
      .sort((a, b) => Number(b.main) - Number(a.main) || far(a, q) - far(b, q))[0];
  }
  function interact() {
    if (!active() || stageIs('walkIn')) return;
    const q = Q();
    if (pan) {
      // Confirm during a pan completes the camera move, never the unread line.
      pan = null;
      tick(0, 0);
      return;
    }
    if (q.talk.length) {
      const line = q.talk.shift();
      if (q.after === 'springIntro') moveShot(line[2], q.talk[0]?.[2]);
      if (!q.talk.length) {
        const after = q.after;
        q.after = '';
        continueEvent(after);
      }
    } else if (q.menu || q.duel) return select(commands()[cursor]?.[0]);
    else {
      const n = nearby();
      if (n) use(n);
      else notify('話す・調べるには相手のそばへ。地図は M。', 1900);
    }
    if (active()) {
      save();
      sync();
    }
  }
  // 8-neighbour BFS, diagonal corner cuts prohibited. Snap only to a connected point.
  const grids = new Map();
  function routeTo(dest, radius) {
    const q = Q(),
      [w, h] = here(),
      g = q.map === 'town' ? 5 : 10,
      n = Math.ceil(w / g),
      m = Math.ceil(h / g),
      len = n * m;
    if (!grids.has(q.map)) {
      const a = new Uint8Array(len);
      for (let i = 0; i < len; i++) a[i] = pass((i % n) * g, Math.floor(i / n) * g);
      grids.set(q.map, a);
    }
    const ground = grids.get(q.map),
      prev = new Int32Array(len),
      queue = new Int32Array(len);
    const coord = (i) => dot((i % n) * g, Math.floor(i / n) * g);
    let root = Math.round(q.x / g) + Math.round(q.y / g) * n;
    if (!ground[root]) {
      const k = [-n, n, -1, 1, -n - 1, -n + 1, n + 1, n - 1].find((d) => ground[root + d]);
      if (!k) return [];
      root += k;
    }
    queue[0] = root;
    prev[root] = -1;
    let best = root,
      dist = 1e8,
      count = 1;
    for (let j = 0; j < count; j++) {
      const i = queue[j],
        u = (i % n) * g - dest.x,
        v = Math.floor(i / n) * g - dest.y,
        d = u * u + v * v;
      if (d < dist) {
        dist = d;
        best = i;
        if (d <= radius * radius) break;
      }
      for (let dy of [-n, 0, n])
        for (let dx of [-1, 0, 1]) {
          const p = i + dx + dy;
          if (ground[p] && !prev[p] && ground[i + dx] && ground[i + dy]) {
            prev[p] = i;
            queue[count++] = p;
          }
        }
    }
    let result = [];
    while (best !== root) {
      result.push(coord(best));
      best = prev[best];
    }
    return result.reverse();
  }
  function click(p) {
    const q = Q();
    if (!q || q.duel || q.menu || stageIs('walkIn')) return;
    if (q.talk.length || pan) return interact();
    let dest = dot(p.x + camera.x, p.y + camera.y);
    const ranked = objects()
      .map((o) => {
        if (onStairs(dest, o)) return [o, 0];
        if(o.kind==='site'||o.link===5){
          const a=MountainArt.landmark(o);
          if(Math.abs(dest.x-a.x)<a.w*.48 && dest.y>a.y-a.h && dest.y<a.y+7)return [o,15];
        }
        if (o.id === 'pipe' && Math.abs(dest.x - o.x - 34) < 40 && dest.y > o.y - 94 && dest.y <= o.y) return [o, 0];
        if (o.id === 'office' && Office.onDoor(dest.x, dest.y)) return [o, 0];
        if (q.map === 'office' && Office.onLabel(o.id, dest.x, dest.y)) return [o, 0];
        if (o.kind === 'noren' && Bathhouse.onCurtain(o, dest.x, dest.y)) return [o, 0];
        if (o.kind === 'exit' && ['bath', 'women', 'bandai'].includes(q.map) &&
            Bathhouse.onExit(o, dest.x, dest.y, camera.y)) return [o, 0];
        if (o.kind === 'spout' && q.map === 'hut' && Bathhouse.inPool(dest.x, dest.y)) return [o, 0];
        if (o.kind === 'spout' && Math.abs(o.x - dest.x) < 44 && dest.y > o.y - 115 && dest.y <= o.y + 22) return [o, 0];
        if (o.kind === 'slime' && dest.x >= o.x - 45 && dest.x <= o.x + 75 &&
            dest.y >= o.y - 150 && dest.y <= o.y + 16) return [o, 0];
        const head = { ...o, y: o.y - (o.kind === 'giant' ? 92 : 37) };
        return [o, Math.min(far(o, dest), far(head, dest))];
      })
      .sort((a, b) => a[1] - b[1]);
    const top = ranked[0],
      o = top && top[1] < (top[0].kind === 'giant' ? 114 : top[0].kind === 'disk' ? 86 : 53) ? top[0] : null;
    clearWalk();
    if (o && inReach(q, o)) {
      use(o);
      save();
      return;
    }
    aim = o;
    path = routeTo(o || dest, o ? o.r - 10 : 6);
    if (!path.length) {
      aim = null;
      notify('その位置には歩いて行けない。', 1250);
    }
  }
  function key(k, down, repeat = false) {
    if (!active()) return;
    const q = Q(),
      back = k === 's' || k === 'x' || k === 'Escape',
      ok = ['a', 'z', 'Enter'].includes(k);
    if (stageIs('walkIn')) return;
    if (!down) {
      delete pressed[k];
      return;
    }
    if (q.after === 'ring' && k === 'b' && !repeat) return Battle.practice();
    if (q.talk.length || pan) {
      if (!repeat && ok) interact();
      return;
    }
    if (q.duel || q.menu) {
      const list = commands();
      if (ok && !repeat) return interact();
      if (!repeat && back && !q.duel && q.menu !== 'defeat') return select('close');
      if (!repeat && ((k === 'm' && q.menu === 'map') || (k === 'i' && q.menu === 'bag'))) return select('close');
      const delta = ['ArrowLeft', 'ArrowUp'].includes(k)
        ? -1
        : ['ArrowRight', 'ArrowDown'].includes(k)
          ? 1
          : 0;
      if (delta) {
        do {
          cursor = (cursor + delta + list.length) % list.length;
        } while (list[cursor]?.[2]);
        layout = '';
      }
      return;
    }
    if (!repeat && k === 'b' && stageIs('ring', 'meet')) {
      Landline.ring(false);
      clearWalk();
      return Battle.practice();
    }
    if (!repeat && ok) return interact();
    if (!repeat && k === 'm') return menu('map');
    if (!repeat && (back || k === 'i')) {
      if (path.length && back) return clearWalk();
      return menu('bag');
    }
    if (k.startsWith('Arrow') || k === 'Shift') {
      pressed[k] = 1;
      path = [];
      aim = null;
    }
  }
  function move(ms) {
    const q = Q(),
      dx = (pressed.ArrowRight || 0) - (pressed.ArrowLeft || 0),
      dy = (pressed.ArrowDown || 0) - (pressed.ArrowUp || 0);
    let budget = Math.min(65, ms) * (pressed.Shift ? 0.41 : 0.265),
      ox = q.x,
      oy = q.y;
    if (dx || dy) {
      let d = budget / Math.hypot(dx, dy);
      q.dir = direction(dx, dy);
      if (q.map === 'town' && dy && !dx)
        for (let x of [493, 1046]) {
          if (Math.abs(q.x - x) < 39 && ((dy < 0 && q.y >= 943) || (dy > 0 && q.y <= 620 && q.y > 596))) q.x = x;
        }
      for (let j = 0; j < 6; j++) {
        const x = q.x + (dx * d) / 6,
          y = q.y + (dy * d) / 6;
        if (pass(x, q.y)) q.x = x;
        if (pass(q.x, y)) q.y = y;
      }
    } else
      while (path.length && budget > 0) {
        const z = path[0],
          d = far(q, z),
          k = Math.min(1, budget / (d || 1));
        q.dir = direction(z.x - q.x, z.y - q.y);
        q.x += (z.x - q.x) * k;
        q.y += (z.y - q.y) * k;
        budget -= d;
        if (k >= 1) path.shift();
      }
    const walked = Math.hypot(q.x - ox, q.y - oy);
    if (walked > 0.01) {
      q.walked += walked;
      lastStep = timer;
      recordTrail(tail, q, q.dir, {x:ox, y:oy}, Mountain.has(q.map)?340:182);
      if (q.step === 'rush') {
        rush(walked);
        if (q.step !== 'rush' || inactive()) return;
      }
      if (Mountain.has(q.map)) {
        for (const o of objects().filter((o) => o.kind === 'robot')) {
          if (q.ignore === o.id && far(q, o) > 115) q.ignore = null;
          if (!o.optional && q.ignore !== o.id && far(q, o) < o.alert) return battle(o.id);
        }
      }
    }
    if (aim && !path.length) {
      const n = objects().find((o) => o.id === aim.id);
      aim = null;
      if (n && inReach(q, n)) {
        use(n);
        save();
      } else notify('別の方向から近づこう。');
    }
  }

  function sync() {
    if (!active() || fight) return;
    const q = Q(),
      n = nearby(),
      open = !!q.menu,
      line = q.talk[0],
      status = pop && pop.until > timer ? pop.text : '';
    const stamp = JSON.stringify([
      q.map,
      task(),
      q.step,
      q.hp,
      q.energy,
      q.menu,
      line, Commands.heroName(), !!pan,
      cursor,
      n?.id,
      status,
      S.drinks,
      S.coins,
      q.taken,
      q.route,
      q.beaten,
    ]);
    if (stamp === layout) return;
    layout = stamp;
    el('quest').classList.toggle('spring-shot', !!pan || q.after === 'springIntro');
    el('quest').classList.toggle('panning', !!pan);
    elQ('drill').hidden = !stageIs('ring', 'meet') || (!!line && q.after !== 'ring') || open;
    elQ('region').textContent = stageIs('ring') ? '勤務初日　２号棟１階・管理室' : here()[2];
    for (const id of ['act','bag','map']) elQ(id).disabled = stageIs('walkIn');
    elQ('quest').textContent = task();
    elQ('hp').innerHTML = 'Lv.' + level() + '　HP ' + q.hp + '/' + q.max + meter(q.hp, q.max, q.hp < 12);
    elQ('act').textContent = n ? 'A　' + n.label : 'A　調べる';
    elQ('act').classList.toggle('gold', !!n);
    elQ('notice').hidden = !status || !!line || open;
    elQ('notice').textContent = status;
    elQ('msg').hidden = !line;
    if (line)
      elQ('msg').innerHTML =
        (line[0].includes('澪') ? face(0, 84) : '') +
        '<div><b>' +
        (line[0] === '＠' ? Commands.heroName() : line[0]) +
        '</b><p>' +
        line[1].replaceAll('＠',Commands.heroName()) +
        '</p></div><i class="q-next" aria-hidden="true">▼</i>';
    elQ('card').hidden = !open;
    elQ('card').className = '';
    if (!open) {
      elQ('card').innerHTML = '';
      return;
    }
    let info = '';
    if (q.menu === 'map') {
      info =
        '<b>' +
        here()[2] +
        '　／　現在地</b><canvas width="764" height="350"></canvas><div class="q-legend"><span style="color:#6efffd">● 用務員</span>　◆ 目的地　<span style="color:white">■ 出入口</span>　<span style="color:#ff706e">▲ 敵</span>　<span style="color:#ffae4a">● 宝箱</span></div>';
    } else if(q.menu==='camp') info='<b>キャンプ場</b><p>休憩すると体力と気合が全快します。時間を進めると敵も戻ります。</p>'+dayLabel(S.time)+'　'+fmt(S.time);
    else if(q.menu==='cable') info='<b>山頂駅</b><p>赤いゴンドラが停まっている。</p>';
    else if (q.menu === 'bag')
      info = `<b>用務員　HP ${q.hp} / ${q.max}　　${S.coins}円</b><p>牛乳 × ${S.drinks}　　${q.gloves ? '作業用の革手袋　攻撃＋４' : ''}${q.taken.includes('arm') && !S.mio.joined ? 'しぼんだ右腕' : ''}</p><p>${task()}</p><p>矢印で歩く　Shift で走る　A 決定　S 戻る　Space ステータス<br>地面を押すと移動。相手を押すとそばまで歩いて調べます。</p><p>${storageOK ? '進行は自動保存されます。' : 'この環境では保存できません。'}</p>`;
    else if (q.menu === 'defeat')
      info =
        '<b>力尽きた……</b><p>' +
        (q.map === 'spring'
          ? '湯に浸かっている間は傷が治る。澪と力を合わせて栓を抜こう。'
          : q.map === 'women' ? '女湯の入口からやり直します。スライムが膨らんだら防御を。'
          : q.map === 'hall'
            ? '子供たちは無事だ。敵の大技に合わせて防御しよう。'
            : '手に入れた物はそのまま。山道の入口から再開できます。') +
        '</p>';
    else info = '<b>牛乳　１本 50円</b><p>HPを最大30回復。持ち物から飲めます。　所持金 ' + S.coins + '円</p>';
    elQ('card').innerHTML =
      '<section>' +
      info +
      '<div class="q-buttons">' +
      commands()
        .map(
          ([id, name, off], i) =>
            `<button data-do="${id}" class="${i === cursor ? 'sel' : ''}" ${off ? 'disabled' : ''}>${name}</button>`,
        )
        .join('') +
      '</div></section>';
    if (q.menu === 'map'){
      const canvas=elQ('card').querySelector('canvas');
      if (!Ridges[q.map]) return RpgPaint.minimap(canvas,bg,q,objects());
      MountainArt.map(canvas,bg,q,objects(),(dest,target)=>{
        if (Q()!==q || q.menu!=='map') return;
        q.menu=null;
        layout='';
        clearWalk();
        if(target && inReach(q,target)) {use(target);save();return;}
        aim=target;
        path=routeTo(dest,target?target.r-10:6);
        if(!path.length)aim=null;
        sync();
      });
    }
  }
  function tick(time, ms) {
    const q = Q();
    if (!q) return;
    if (StatusMenu.open()) return;
    timer += ms;
    const voice = q.step + (q.talk[0]?.[1] || '');
    if (lastLine !== voice) {
      lineStart = timer;
      lastLine = voice;
    }
    Landline.ring(q.step === 'ring' && !q.talk.length && !q.menu);
    if (q.step === 'walkIn') {
      q.enterMs += Math.min(65, ms);
      if (q.enterMs >= 990) {
        delete q.enterMs;
        instant('bath');
      }
    } else if (!pan && !inactive()){
      if(q.kind==='hike' && S.rate && !document.hidden && S.time<Mio.nextInterrupt())
        S.time=Math.min(Mio.nextInterrupt(),S.time+Math.min(ms,100)*S.rate/1000);
      move(ms);
    }
    if (!active() || fight) return;
    const [width, height] = here();
    const pool = q.map === 'spring' && q.step === 'pool';
    const focus = pool ? 466 : q.map==='woods' ? 355 : 295;
    camera = {
      x: clamp(Math.round(q.x - (pool ? 300 : 480)), 0, width - 960),
      y: clamp(Math.round(q.y - focus), 0, height - 536),
    };
    if (q.map === 'spring' && (q.after === 'springIntro' || pan)) camera = springCamera(q, camera);
    if (q.talk.length && q.map === 'spring') {
      if (q.step === 'dry') camera = { x: 384, y: 192 };
      if (q.step === 'cover' && q.hp > 0) {
        const pan = RpgPaint.braced(q) ? 0 : q.talk.length === 3 ? Math.min(1,(timer-lineStart)/760) : 1;
        camera = { x:384, y:Math.round(185+151*pan) };
      }
      if (q.after === 'fight') camera = { x: 222, y: 205 };
    }
    const tag = q.map + (Mountain.has(q.map)?Mountain.phase():'') + q.dry + (stageIs('pool', 'lure', 'rush', 'dry') || RpgPaint.braced(q)) + stageIs('pool', 'lure', 'rush');
    if (!bg || painted !== tag) {
      bg = RpgPaint.build(q, here(), seats);
      painted = tag;
    }
    targets = objects();
    const frame = timer - lastStep < 115 ? Math.floor(q.walked / (art.walkCast ? 22 : 14)) % 4 : 0;
    const members = Party.story(q);
    if(q.kind==='hike' && Party.giant())members.push(-2);
    const positions = Mountain.has(q.map) ? hikingParty(q,tail,members.length,pass) : formation(q, q.dir, tail, members.length, pass, 50);
    const followers = members.map((id, i) => ({id, ...positions[i]}));
    RpgPaint.draw(tex.context, bg, q, camera, timer, frame, targets, followers, path.at(-1), timer - lineStart);
    sync();
    if (timer - autosave > 1050) {
      save();
      autosave = timer;
    }
  }
  function reset() {
    pan = null;
    clearWalk();
    screen?.destroy();
    screen = bg = null;
    lastLine = '';
    Landline.reset();
    el('quest').hidden = true;
    el('game').classList.remove('expedition');
    field.fx.setVisible(true);
    field.layer.setVisible(true);
  }
  return { begin, reset, climb, task, release:()=>{ pressed={}; }, active, start, resume, tick, click, key, blur: clearWalk, pass, combatEnd, combatBase };
})();

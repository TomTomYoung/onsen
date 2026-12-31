'use strict';
// Scene IDs persist across reloads. The field, clock, and NPCs stay frozen during a story scene.
const Mio = (() => {
  const words=GameStory.settings.messages.family;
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
  const scenes=Object.create(null);
  for(const [id,s] of GameStory.nodes){
    const {part,links}=s.live;
    scenes[id]={part,separated:s.separated,place:s.place,view:s.view,who:s.who,line:s.body,options:links};
  }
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
  const read = (value) => {
    if(Array.isArray(value)&&value[0]==='checked'){
      const [,both,yes,one,no,other]=value;
      return state().checked===both?yes:other===undefined?one:state().checked===one?no:other;
    }
    const v = typeof value === 'function' ? value() : value;
    return typeof v === 'string' ? v.replaceAll('＠',Commands.heroName()) : v;
  };
  function enter(id, msg = '') {
    if (id === 'call') return MioField.start();
    if (!scenes[id]) throw Error('Unknown story node ' + id);
    const m = state();
    m.at = id;
    if(scenes[id].separated!=null)m.separated=scenes[id].separated;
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
    if(Array.isArray(to)&&to[0]!=='checked'){
      const [action,key,arg]=to;
      switch(action){
        case 'set': state()[key]=true;return arg?enter(arg):subEnd();
        case 'enter': exit();return enter(key);
        case 'exit': return exit();
        case 'depart': return depart(...to.slice(1));
        case 'tomorrow': S.time=midnight(S.time)+1440+key;return enter(arg);
        case 'retry': return enter(key,GameStory.line(arg));
        case 'match': state().checked|=key;return enter(arg);
        case 'field': return MioField.start(key);
        case 'finish': return finishCouple(key);
        default: throw Error(words.transition.Error+action);
      }
    }
    const next = read(to);
    if (typeof next === 'string') enter(next);
  }
  function render() {
    const m = state(),
      id = m.at,
      sc = scenes[id],
      seq = ++serial;
    const { part, place, view, who, line, options } = sc;
    const range=GameStory.performances.get(id);
    const opts = options.map(([label, to, kind]) => [read(label), () => {
      if(range)Akane.mioPerformance(range,()=>transition(to));
      else transition(to);
    }, read(kind)]);
    const name = read(who),
      hero = name.startsWith('三浦 澪') || name === '澪';
    const time = words.sceneTime[id] || '';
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
  function depart(at,free,minutes,duration,tomorrow) {
    const m=state(),when=midnight(S.time)+minutes;
    S.time=when+(!tomorrow&&S.time<=when?0:1440);
    m.errand={until:S.time+duration,at};
    m.separated = true;
    if (free && !replay) {
      exit();
      toast(words.depart.toast + fmt(m.errand.until) + words.depart.toast2);
    } else waitForReturn();
  }
  // The story maps own their actors. Shiro's solo errand is free play,
  // so it must not take Mio away from either her routine or the party.
  function scenePlace() {
    const { run, at } = state();
    if (run?.kind==='hike') return null;
    if (run) return run.kind === 'show' ? words.scenePlace.text : run.freeStarted ? words.scenePlace.text2 : words.scenePlace.text3;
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
    if (m.hill) return dialog(words.hub.dialog, (Party.has(0)
        ? words.hub.dialog2
        : words.hub.dialog3) +
        '<br>'+words.closed, [
        [words.hub.dialog4, () => go(hillGate), 'primary'],
        ...(Party.has(0) ? [[words.hub.dialog5, () => { Party.remove(0); closePanel(); refresh(); toast(words.hub.toast); }]] : []),
        [words.hub.dialog6,closePanel],
      ], 0);
    if (m.errand) {
      return dialog(
        words.hub.dialog7,
        words.hub.dialog8 + fmt(m.errand.until) + words.hub.dialog9,
        [
          [words.hub.dialog10, waitForReturn],
          [words.hub.dialog11, closePanel],
        ],
      );
    }
    const recovered = ready(),
      love = S.dates.includes(0);
    const first = grown()
      ? recovered
        ? words.hub.first
        : words.hub.first2
      : words.hub.first3;
    const options = [];
    if (!grown())
      options.push([
        words.hub.text,
        () => {
          jump(Math.max(S.time, nextMorning()));
          wake();
        },
      ]);
    else {
      options.push([
        m.outing ? words.hub.text2 : words.hub.text3,
        () => (m.outing ? reprise('night') : enter('night')),
        'primary',
      ]);
      if (!recovered)
        options.push([
          words.hub.text,
          () => {
            jump(nextMorning() + 1440);
            hub();
          },
        ]);
      if (recovered && love)
        options.push([
          m.couple
            ? words.hub.text4
            : S.time % 1440 > 1260
              ? words.hub.text5
              : words.hub.text6,
          startShift,
        ]);
      if (m.photo) options.push(['家族写真', () => reprise('album')]);
    }
    options.push([words.hub.text7, () => reprise('call')], ['戻る', closePanel]);
    dialog(
      words.hub.dialog12,
      first +
        '<br><br>「夫婦の事情」<br>' +
        (love ? words.hub.dialog13 : words.hub.dialog14) +
        '<br>' +
        (recovered ? words.hub.dialog15 : words.hub.dialog16),
      options,
      null,
      closePanel,
      words.hub.dialog17 + day() + '日目',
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
    if (!prior) toast(words.arrive.toast);
  }
  function startShift() {
    if (state().couple) return reprise('shift');
    const evening = midnight(S.time) + 21 * 60;
    S.time = evening + (S.time > evening ? 1440 : 0);
    enter('shift');
  }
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

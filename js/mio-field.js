'use strict';
// Early morning and the school performance share the same field controller.
// Interaction is resolved from world coordinates, including after click-to-walk.
const MioField = (() => {
  const words=GameStory.settings.messages.explore;
  const script=GameStory.settings.field;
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
  const seats=RpgPaint.seats;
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
    disk: { x: SpringStage.wreck.x*2, y: (SpringStage.wreck.y-12)*2, zoom: 1.86 },
  };
  let pan = null;
  function springIntro(q) {
    q.sawSpring = true;
    Object.assign(q, { x: 536, y: 660, dir: 2, ally: false, after: 'springIntro' });
    q.talk = MioLines.spring();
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
    lastStep = -Infinity,
    gaitTick = 2,
    sprinting = false,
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
  function start(kind = 'main', checkpoint = null, encounter = null) {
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
      ...checkpoint,
    };
    if (checkpoint) {
      S.hp = S.mio.run.hp = S.mio.run.max = maxHP();
    } else if (kind === 'main') {
      S.mio.hill = null;
      S.mio.fused = false;
      S.mio.joined = false;
      S.mio.run.hp = S.mio.run.max = maxHP();
    }
    resume();
    if (encounter) battle(encounter);
    save();
  }
  function resume() {
    const q = Q();
    pan = interlude = null;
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
    // Older saves store the dialogue itself. Preserve the cursor when restoring
    // a scene recorded before the guard's flight and speaking cues were added.
    if(q.map==='spring' && q.talk.length){
      if(q.after==='fight' && q.talk.length<=MioLines.giant().length)
        q.talk=MioLines.giant().slice(-q.talk.length);
      else if(q.step==='cover' && q.talk.some(l=>l[0]==='黒い円盤からの声'))
        q.talk=(q.after==='saveLife'?MioLines.wound():MioLines.fall()).slice(-q.talk.length);
    }
    // A save from the old two-part rescue can resume without a second target.
    if (q.kind === 'main' && q.map === 'spring') {
      if (q.step === 'second' || q.step === 'pickup') {
        Object.assign(q,{step:'cabin',talk:[],after:''});
        S.mio.fused = true;
      } else if(q.step==='cover' && q.talk.some(l=>/右腕|腕輪|合体させてもらって/.test(l[1]))) {
        q.talk=q.after==='saveLife'?MioLines.wound():MioLines.fall();
        if(q.hp<=0)q.hp=Math.max(1,S.hp);
      }
    }
    if(q.map==='spring' && q.step==='cover' && q.talk.length) {
      const lines=q.after==='saveLife'?MioLines.wound():MioLines.fall();
      const updated=lines.slice(-q.talk.length);
      if(updated[0][1]===q.talk[0][1])q.talk=updated;
    }
    // Dialogue itself is serialized. Keep the cursor when upgrading the
    // former one-line threat, the old fusion cue or the shorter hut exchange.
    if(q.talk.length){
      const key=q.talk[0][2];
      if(q.map==='spring'&&q.step==='cover'&&!q.after&&q.talk.some(l=>l[1].includes('三匹まとめて')))
        q.talk=MioLines.fall().slice(-q.talk.length-1);
      if(q.map==='spring'&&q.step==='cabin'&&key==='fuse')q.talk=MioLines.pulse();
      if(q.map==='hut'&&q.after==='give'){
        const bath=MioLines.soak();
        const old=q.talk.some(l=>l[1].includes('自分で動けるように'));
        q.talk=old?bath.slice([0,1,2,4][5-q.talk.length]):bath.slice(-q.talk.length);
      }
      if(q.map==='hut'&&q.after==='join'&&q.talk.some(l=>l[1].includes('わしも、あれがやりたい')))
        q.talk=MioLines.heal().slice([0,1,2,3,4,6,7,8,9,10,11][11-q.talk.length]);
    }
    // Old saves can be mid-conversation or waiting for the second interaction.
    if (q.kind === 'main' && (q.step === 'bench' || q.after === 'bench')) {
      const atDoor = q.map === 'town' && Math.hypot(q.x - 837, q.y - 956) <= 180;
      q.step = 'meet';
      q.talk = atDoor ? MioLines.meet() : [];
      q.after = atDoor ? 'walkIn' : '';
      q.menu = null;
      delete q.movedBench;
    }
    // Earlier saves could be waiting for a separate trip to the wooden bucket.
    // Finish the exchange without losing the check that the player already made.
    if ((q.step === 'bucket' || q.after === 'bucket') && q.kind === 'main') {
      if (q.map === 'bath') {
        q.step = 'tap';
        q.talk = MioLines.tap();
        q.after = 'scream';
      } else {
        q.step = 'report';
        q.talk = [['＠', words.resume.text]];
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
    lastLine=previousCue='';
    lineStart=arrivalOffset=0;
    lastStep = -Infinity;
    gaitTick = 2;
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
      queue('intro');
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
    toast(returning && !previous ? words.roam.toast
      : words.roam.toast2, 6200);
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
    notify(direct?words.climb.notify:words.climb.notify2,4700);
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
    if (EventPlay.current && (to === 'morning' || to === 'return')) return EventPlay.send('back');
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
    const from = Q().map;
    if (from !== zone) {
      const pair = [zone, from];
      if (pair.includes('bath') || pair.includes('women')) globalThis.FieldSound?.action('cloth');
      else if (pair.some(z => ['office','hut','stage','hall','lodge','bandai'].includes(z)))
        globalThis.FieldSound?.action('door');
    }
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
  function queue(key){
    const {q}=GameStory.lines.get(key);
    speak(GameStory.line(key),q.after);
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
    if(!name)return;
    const action=script.steps[name];
    if(!action)return instant(name);
    if(action.init)Object.assign(q,action.init);
    if(action.climb){
      if(EventPlay.current)EventPlay.climb(q);
      else if(!Mio.replaying())return roam();
      q.ally=true;
      tail=[];
    }
    if(action.leave)return leave(action.leave);
    if(action.ring)Landline.arm();
    if(action.battle)return battle(action.battle);
    if(action.set)q.step=action.set;
    if(action.travel)go(...action.travel);
    if(action.use)return use(objects().find(n=>n.id===action.use));
    if(action.fuse){
      S.mio.fused=true;
      delete q.coverFrom;
      Music.field();
    }
    if(action.join){
      S.mio.joined=true;
      S.mio.joinDate=midnight(S.time);
      S.mio.gloves=!!q.gloves;
      q.ally=true;
      q.hp=q.max=maxHP();
      S.hp=q.hp;
      S.mp=6;
      instant(q.step);
      return notify(words.continueEvent.notify+Commands.heroName()+words.continueEvent.notify2,5000);
    }
    if(action.queue)return queue(action.byChoice?.[q.found]||action.queue);
    if(!action.hold)instant(name);
  }
  const texts=script.guides;
  function task() {
    const q = Q();
    if (q.map === 'office' && q.step !== 'ring')
      return stageIs('meet') ? words.task.text : words.task.text2;
    if (q.map === 'town' && stageIs('meet') && q.y < 943)
      return q.y <= 620
        ? (q.x < 768 ? words.task.text3 : words.task.text4)
        : words.task.text5;
    if (Mountain.has(q.map)) return Mountain.task(q);
    if (q.kind==='hike') return words.task.text6;
    if (q.map === 'town' && stageIs('tap', 'bath')) return words.task.text7;
    if (q.map === 'bandai') {
      if (q.step === 'scream') return words.task.text8;
      if (q.step === 'report') return words.task.text9;
      return words.task.text10;
    }
    if (q.map === 'bath' && q.step === 'report') return words.task.text11;
    if (q.map === 'spring' && stageIs('soak', 'give')) return words.task.text12;
    if (q.map === 'hall' && stageIs('seat')) return words.task.text13;
    if (q.map === 'town' && stageIs('find')) return words.task.text14;
    return texts[q.step] || words.task.text15;
  }
  function objects(q = Q()) {
    const list = [], s = q.step;
    const stageIs = (...states) => states.includes(s);
    function add(id, x, y, label, kind, main = false, r = 72, who = null, stairs = null) {
      list.push({ id, x, y, label, kind, main, r, who, stairs });
    }
    if (q.map === 'office') {
      if (stageIs('ring')) add('phone', Office.phone.x, Office.phone.y, words.objects.add, 'phone', true, 117);
      add('exit', Office.exit.x, Office.exit.y, '外へ出る', 'exit', !stageIs('ring'), 56);
    }
    if (q.map === 'town') {
      add('office', Office.door.x, Office.door.y, words.objects.add2, 'door', false, 66);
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
        add('vend', 1150, 524, words.objects.add3, 'sign');
        add('pipe', 497, 603, '案内板', 'sign', false, 60);
      } else add('stage', 277, 342, words.objects.add4, 'door', true, 90);
    }
    if (q.map === 'bandai') {
      for (const door of Bathhouse.doors) {
        add(door.id, door.x, door.y, door.label + 'に入る', 'noren', s === door.step, 70);
      }
      add('exit', 480, 500, '外へ出る', 'exit', s === 'report', 63);
    }
    if (q.map === 'bath' || q.map === 'women') {
      add('exit', 624, 596, words.objects.add5, 'exit', stageIs('scream', 'report'), 38);
      if (q.map === 'women') add('slime', 959, 313, words.objects.add6, 'slime', s === 'slime', 125);
    }
    if (q.map === 'bath' || q.map === 'hut') {
      const hot = q.map === 'hut';
      if (hot) add('exit', 615, 584, '外へ出る', 'exit', s === 'downhill', 63);
      add('tap', ...Bathhouse.tap(q.map), hot ? words.objects.add7 : words.objects.add8,
        'spout', hot ? s === 'soak' : s === 'tap', hot ? 112 : 134);
      if (hot && s!=='explore') add('heal', 926, 347, '澪と話す', 'npc', s === 'give', 83, 0);
      else if (!hot) add('bucket', 955, 412, words.objects.add9, 'bucket', false, 64);
      if (!q.taken.includes('kit')) add('kit', hot ? 220 : 258, 350, words.objects.add10, 'chest');
    }
    if (Mountain.has(q.map)) return Mountain.objects(q);
    if (q.map === 'spring') {
      const first = stageIs('pool', 'lure');
      if (stageIs('pool', 'lure', 'downhill','explore')) add('south', 611, 817, words.objects.add11, 'exit', stageIs('downhill'), 72, null,
        {width:138, height:136, bottom:916});
      if (stageIs('downhill')) add('cut', 1165, 809, words.objects.add12, 'stairs', true, 72, null,
        {width:120, height:116, bottom:902});
      add('hut', 221, 214, '源泉小屋', 'door', stageIs('cabin', 'soak', 'give'), 80);
      if (first || stageIs('rush', 'dry'))
        add(
          'giant',
          first ? 570 : stageIs('dry') ? SpringStage.dryGiant.x : 785,
          first ? 475 : stageIs('dry') ? SpringStage.dryGiant.y : 565,
          s === 'pool' ? words.objects.add13 : words.objects.add14,
          'giant',
          stageIs('pool', 'dry'),
          first ? 228 : 124,
        );
      if (first) {
        add('disk', SpringStage.wreck.x*2, SpringStage.wreck.y*2, words.objects.add15, 'disk', stageIs('lure'), 124);
        add('west', 194, 420, words.objects.add16, 'flag', stageIs('lure'), 87);
        const beside = q.sawSpring && (s === 'pool' || q.after === 'fight');
        add('chain', beside ? 608 : 906, beside ? 660 : 239, '澪と話す', 'npc', false, 78, 0);
      }
      if (stageIs('cover', 'cabin')) {
        add('mio2', 768, 659, '澪と話す', 'npc', false, 66, 0);
        if (s === 'cover' && !q.talk.length) add('cover', 869, 645, 'かばう', 'target', true, 28);
      }
    }
    if (q.map === 'stage') {
      if (stageIs('find')) {
        add('double', 586, 350, words.objects.add17, 'npc', true, 71, 0);
        add('wing', 1100, 265, words.objects.add18, 'flag', true, 80);
        add('exit', 610, 790, words.objects.add19, 'exit', false, 52);
      }
      if (stageIs('foyer', 'seat')) add('hall', 1152, 540, '廊下へ', 'door', stageIs('foyer'));
      if (stageIs('seat')) add('photo', 595, 350, words.objects.add20, 'camera', true, 82);
    }
    if (q.map === 'hall') {
      if (stageIs('seat')) add('exit', 122, 514, '客席へ', 'exit', true);
      else {
        add('suzu', 299, 336, '鈴に話す', 'npc', stageIs('rope'), 76, 'girl');
        add('mom', stageIs('rope','split')?784:430, stageIs('rope','split')?496:279, '澪に話す', 'npc', false, 72, 0);
        if (stageIs('kid')) add('shield', 486, 507, words.objects.add21, 'target', true, 64);
        if (!stageIs('duel')) {
          add(
            'father',
            882,
            480,
            stageIs('shoes') ? words.objects.add22 : words.objects.add23,
            'npc',
            stageIs('shoes', 'talk'),
            88,
            'dad',
          );
          if (stageIs('talk', 'split'))
            add('back', 997, 477, stageIs('talk') ? words.objects.add24 : '紐を引く', 'target', true, 65);
        } else add('alien', 957, 470, '敵と戦う', 'alien', true, 98);
      }
    }
    return list;
  }

  function use(n) {
    const q = Q(),
      s = q.step,
      id = n.id;
    if (!canUse(q, n)) return;
    clearWalk();
    const facing=n.kind==='site'||n.link===5?MountainArt.landmark(n):n;
    q.dir = direction(facing.x - q.x, facing.y - q.y);
    if (Mountain.has(q.map) && !(q.map==='vents' && id==='north')){
      if (id==='south' && q.map==='woods') return descend();
      return Mountain.interact(q,n,{go,menu,battle,say,speak,notify});
    }
    if (n.kind === 'chest') {
      globalThis.FieldSound?.action('chest');
      q.taken.push(id);
      S.drinks++;
      return say(words.use.say, words.use.say2);
    }
    switch (id) {
      case 'office':
        return go('office', Office.inside.x, Office.inside.y);
      case 'phone':
        Landline.ring(false);
        return queue('phone');
      case 'mio':
        if (s === 'meet') return queue('meet');
        return queue('report');
      case 'bath':
        if (s === 'meet') return say('＠', words.bath.say);
        if (s === 'downhill')
          return queue('returnHome');
        if (!stageIs('bath', 'tap', 'report')) return say(words.bath.say2, words.bath.say3);
        if (s === 'bath') q.step = 'tap';
        return go('bandai', 480, 420);
      case 'plaza':
        return queue('plaza');
      case 'vend':
        if (S.coins < 50) return say(words.vend.say, words.vend.say2);
        return menu('milk');
      case 'pipe':
        return say(words.pipe.say, words.pipe.say2);
      case 'tap':
        if (q.map === 'hut') {
          globalThis.FieldSound?.action('soak');
          q.hp = q.max;
          return stageIs('soak')
            ? queue('soak')
            : say(words.tap.say, words.tap.say2);
        }
        if (s === 'tap') return queue('tap');
        return say(words.tap.say3, words.tap.say4);
      case 'blue':
        return go('bath', ...Bathhouse.arrival('bath'));
      case 'red':
        if (s !== 'scream') return say('＠', words.red.say);
        q.step = 'slime';
        return go('women', ...Bathhouse.arrival('women'));
      case 'slime':
        return queue('slime');
      case 'bucket':
        return say(words.bucket.say, words.bucket.say2);
      case 'exit':
        if (q.map === 'office') {
          if (s === 'ring') return say('＠', words.exit.say);
          return go('town', Office.street.x, Office.street.y, 0);
        }
        if (q.map === 'bath' || q.map === 'women') {
          if (q.map === 'women') q.step = 'scream';
          const door = Bathhouse.doors.find((d) => d.map === q.map);
          return go('bandai', door.x, door.y + 82, 0);
        }
        if (q.map === 'bandai') {
          if (s === 'scream') return say('＠', words.exit.say2);
          return go('town', 743, 966, 0);
        }
        if (q.map === 'hut') return go('spring', 231, 259, 0);
        if (q.map === 'hall') return go('stage', 1100, 526, 3);
        return go('town', 270, 379, 0);
      case 'hill':
        if (s !== 'climb') return say(words.hill.say, words.hill.say2);
        q.ally = true;
        go('woods',...Mountain.arrival('woods'));
        return notify(words.hill.notify);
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
          : queue('plug');
      case 'west':
      case 'disk':
        if (s === 'pool') return reveal();
        return battle('giant');
      case 'mio2':
        return say('澪', s === 'cabin' ? words.mio2.say : words.mio2.say2);
      case 'cover':
        q.coverFrom={x:q.x,y:q.y};
        Object.assign(q,{x:869,y:659,dir:1});
        field.cameras.main.shake(230, 0.012);
        return queue('wound');
      case 'hut':
        if (!stageIs('cabin', 'soak', 'give', 'downhill','explore'))
          return say(words.hut.say, words.hut.say2);
        if (s === 'cabin') q.step = 'soak';
        return go('hut', ...Bathhouse.arrival('hut'));
      case 'heal':
        if (s !== 'give')
          return say('澪', s === 'downhill' ? words.heal.say : words.heal.say2);
        return queue('heal');
      case 'cut':
        return go('town', 1046, 614, 0);
      case 'stage':
        q.step = 'find';
        go('stage', 605, 712);
        return queue('stage');
      case 'double':
      case 'wing':
        q.found = id;
        return queue('discover.'+id);
      case 'hall':
        go('hall', 188, 503, 1);
        if (s === 'foyer') {
          q.step = 'kid';
          return queue('hall');
        }
        return;
      case 'shield':
        return queue('shield');
      case 'father':
        if (s === 'kid') return say('＠', words.father.say);
        if (s === 'shoes')
          return queue('shoes');
        if (s === 'talk'){
          q.held=false;
          return queue('callBoy');
        }
        return say('＠', words.father.say2);
      case 'back':
        if (s === 'talk'){
          q.held=true;
          return queue('holdBack');
        }
        q.step = 'duel';
        return queue('split');
      case 'suzu':
        return s === 'rope'
          ? queue('rope')
          : say(words.suzu.say, words.suzu.say2);
      case 'mom':
        return say('澪', words.mom.say);
      case 'alien':
        return battle('invader');
      case 'photo':
        return leave('seats');
    }
  }
  function reveal() {
    // Start both actors on the south bank, including approaches from the far bank.
    Object.assign(Q(),{step:'lure',x:536,y:660,dir:2});
    queue('giant');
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
      notify(words.rush.notify);
      return;
    }
    q.step = 'dry';
    q.dry = true;
    q.aim = null;
    clearWalk();
    queue('dried');
  }

  let cursor = 0,
    lineStart = 0,
    lastLine = '',
    arrivalOffset=0, previousCue = '', interlude=null;
  function battle(id, prev) {
    clearWalk();
    pop = null;
    cursor = 0;
    layout = '';
    const target = objects().find((n) => n.id === (script.combats[id]?.target||id));
    Battle.story(id, target, prev);
  }
  function combatBase() {
    return Mountain.has(Q().map) && bg ? bg : RpgPaint.build(Q(), here());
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
      notify(d.name+words.combatEnd.notify);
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
    notify(words.respawn.notify);
  }
  function finishBattle(q, d) {
    field.cameras.main.flash(160, 247, 202, 112);
    const result=script.combats[d.id];
    if(result?.next){
      const source=GameStory.lines.get(result.next).q;
      q.step=source.step;
      if(result.place)Object.assign(q,{x:source.x,y:source.y,dir:source.dir});
      if(result.ally!=null)q.ally=result.ally;
      return queue(result.next);
    }
    if(d.ridge)return Mountain.win(q,d,notify,say);
    q.beaten.push(d.id);
    S.coins += 30;
    q.ignore = null;
    return notify(words.finishBattle.notify);
  }
  function commands() {
    const q = Q();
    if (q.menu === 'defeat') return [['retry', words.commands.text]];
    if (q.menu === 'cable') return [['descend',words.commands.text2],['woods',words.commands.text3],['close','やめる']];
    if (q.menu === 'camp') return [['rest','休憩'],['morning','朝まで'],['day','昼まで'],['night','夜まで'],['close','戻る']];
    if (q.menu === 'milk')
      return [
        ['buy', words.commands.text4],
        ['close', 'やめる'],
      ];
    if (q.menu === 'map') return [['close', words.commands.text5]];
    if (q.menu === 'bag') {
      const {gain,reason} = Milk.field();
      const a = [
        ['drink', words.commands.a+(gain ? 'HP＋'+gain : reason), !gain],
        ['close', '戻る'],
      ];
      if (Mio.replaying()) a.push(['leave', words.commands.text6]);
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
        notify(words.select.notify+(S.time>=Mio.nextInterrupt()?words.select.notify2:''));
      }
      if (action === 'leave') return leave('return');
      if (action === 'retry') respawn();
      if (action === 'drink') {
        const gain = Milk.drink();
        if (gain) notify(words.select.notify3+gain+words.select.notify4+S.drinks+words.select.notify5);
      }
      if (action === 'buy' && S.coins >= 50) {
        S.coins -= 50;
        globalThis.FieldSound?.action('buy');
        S.drinks++;
        notify(words.select.notify6);
      }
    }
    save();
    layout = '';
    sync();
  }
  // The marker is a walk-to destination. Both input methods test the
  // player's chest against the whole beam, including away from the marker.
  function canUse(q,n){
    if(n.id!=='cover')return inReach(q,n);
    return !!SpringStage.beamStop({x:q.x/2,y:q.y/2});
  }
  function nearby() {
    const q = Q();
    return objects()
      .filter((o) => canUse(q, o))
      .sort((a, b) => Number(b.main) - Number(a.main) || far(a, q) - far(b, q))[0];
  }
  function nextLine(q,played=false) {
    const range=q.talk[0]?.[3];
    if(!played&&range?.end){
      Akane.mioPerformance(range,()=>{nextLine(q,true);save()});
      return;
    }
    const line = q.talk.shift();
    if (q.after === 'springIntro') moveShot(line[2], q.talk[0]?.[2]);
    if (!q.talk.length) {
      const after = q.after;
      q.after = '';
      continueEvent(after);
    }
  }
  function interact() {
    if (!active() || stageIs('walkIn') || interlude) return;
    const q = Q();
    if (pan) {
      // Confirm during a pan completes the camera move, never the unread line.
      pan = null;
      tick(0, 0);
      return;
    }
    if (q.talk.length) {
      // Key and touch input can both arrive before the next render.
      syncLineClock(q);
      interlude=SpringStage.transition(q,timer-lineStart);
      if(!interlude)nextLine(q);
    } else if (q.menu || q.duel) return select(commands()[cursor]?.[0]);
    else {
      const n = nearby();
      if (n) use(n);
      else notify(words.interact.notify, 1900);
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
        // Route to the clear centre aisle even when the player clicks on
        // the seated sprite, its arrow, or its name over the backrest.
        if(o.id==='double' && (inBox(dest.x,dest.y,[464,304,79,120]) ||
          inBox(dest.x,dest.y,[350,286,103,52])))return [o,0];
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
    if (o && canUse(q, o)) {
      use(o);
      save();
      return;
    }
    aim = o;
    path = routeTo(o || dest, o ? o.r - 10 : 6);
    if (!path.length) {
      aim = null;
      notify(words.click.notify, 1250);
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
      sprinting=!!pressed.Shift;
      gaitTick=GaitSprites.advance(gaitTick,walked,80,sprinting);
      globalThis.FieldSound?.walk(walked, !!pressed.Shift);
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
      if (n && canUse(q, n)) {
        use(n);
        save();
      } else notify(words.move.notify);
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
      line, Commands.heroName(), !!pan, !!interlude,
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
    el('quest').classList.toggle('spring-shot', !!pan || q.after === 'springIntro' || SpringStage.active(q) || !!MioScenes.scene(q));
    el('quest').classList.toggle('panning', !!pan);
    elQ('drill').hidden = !stageIs('ring', 'meet') || (!!line && q.after !== 'ring') || open;
    elQ('region').textContent = stageIs('ring') ? words.sync.text : here()[2];
    for (const id of ['act','bag','map']) elQ(id).disabled = stageIs('walkIn');
    elQ('quest').textContent = task();
    elQ('hp').innerHTML = 'Lv.' + level() + '　HP ' + q.hp + '/' + q.max + meter(q.hp, q.max, q.hp < 12);
    elQ('act').textContent = n ? 'A　' + n.label : words.sync.text2;
    elQ('act').classList.toggle('gold', !!n);
    elQ('notice').hidden = !status || !!line || open;
    elQ('notice').textContent = status;
    elQ('msg').hidden = !line || !!interlude;
    if (line)
      elQ('msg').innerHTML =
        (line[0].includes('澪') ? face(0, 84) : '') +
        '<div><b>' +
        (line[0] === '＠' || line[0] === '用務員' ? Commands.heroName() : line[0]) +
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
      info = `<b>用務員　HP ${q.hp} / ${q.max}　　${S.coins}円</b><p>牛乳 × ${S.drinks}　　${q.gloves ? words.sync.text3 : ''}</p><p>${task()}</p><p>矢印で歩く　Shift で走る　A 決定　S 戻る　Space ステータス<br>地面を押すと移動。相手を押すとそばまで歩いて調べます。</p><p>${storageOK ? words.sync.text4 : words.sync.text5}</p>`;
    else if (q.menu === 'defeat')
      info =
        '<b>力尽きた……</b><p>' +
        (q.map === 'spring'
          ? words.sync.text6
          : q.map === 'women' ? words.sync.text7
          : q.map === 'hall'
            ? words.sync.text8
            : words.sync.text9) +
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
        if(target && canUse(q,target)) {use(target);save();return;}
        aim=target;
        path=routeTo(dest,target?target.r-10:6);
        if(!path.length)aim=null;
        sync();
      });
    }
  }
  function syncLineClock(q) {
    const voice = q.step + (q.talk[0]?.[1] || '');
    if (lastLine !== voice) {
      // A quick first press must not snap the approaching patrol to its destination.
      const focus=q.talk[0]?.[2];
      if(q.map==='spring'&&q.after==='saveLife'&&q.talk.length===1)Music.scene('quiet');
      arrivalOffset=focus==='watch'?(previousCue==='arrival'?Math.max(SpringStage.hiddenMs,timer-lineStart):RpgPaint.arrivalMs):0;
      lineStart=timer;
      previousCue=focus;
      lastLine = voice;
    }
  }
  function tick(time, ms) {
    const q = Q();
    if (!q) return;
    if (StatusMenu.open()) return;
    timer += interlude ? Math.min(ms,90) : ms;
    if(interlude)SpringStage.advanceShot(interlude,timer-lineStart);
    if(interlude && timer-lineStart>=interlude.until){
      interlude=null;
      nextLine(q);
      save();
    }
    syncLineClock(q);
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
    if(MioScenes.scene(q))camera=MioScenes.camera(q);
    if(SpringStage.active(q))camera=SpringStage.camera(q,timer-lineStart);
    else if (q.talk.length && q.map === 'spring') {
      if (q.step === 'dry') camera = { x: 384, y: 192 };
      if (q.step === 'cover' || q.step === 'cabin') camera = {x:384,y:RpgPaint.braced(q)?188:233};
    }
    const tag = q.map + (q.map==='stage'?q.step+(q.found||''):'') + (Mountain.has(q.map)?Mountain.phase():'') + q.dry + (stageIs('pool', 'lure', 'rush', 'dry') || RpgPaint.braced(q)) + stageIs('pool', 'lure', 'rush');
    if (!bg || painted !== tag) {
      bg = RpgPaint.build(q, here());
      painted = tag;
    }
    targets = objects();
    const frame = timer - lastStep < 115 ? (sprinting?9:1)+Math.floor(gaitTick) : 0;
    const members = Party.story(q);
    if (S.mio.joined && members.length<3 && (q.kind==='hike'||(q.kind==='main' && q.map!=='hut' && q.after!=='plaza')))members.push(-2);
    const positions = Mountain.has(q.map) ? hikingParty(q,tail,members.length,pass) : formation(q, q.dir, tail, members.length, pass, 50);
    const followers = members.map((id, i) => ({id, ...positions[i]}));
    const age=timer-lineStart-(interlude?.start||0);
    MioArt.withIdle(timer,()=>RpgPaint.draw(tex.context, bg, interlude?.pose||q, camera, timer, frame, targets, followers, path.at(-1), age, S.mio.joined, age+arrivalOffset));
    sync();
    if (timer - autosave > 1050) {
      save();
      autosave = timer;
    }
  }
  function reset() {
    pan = interlude = null;
    clearWalk();
    screen?.destroy();
    screen = bg = null;
    lastLine = previousCue = '';
    Landline.reset();
    el('quest').hidden = true;
    el('game').classList.remove('expedition');
    field.fx.setVisible(true);
    field.layer.setVisible(true);
  }
  // The viewer supplies its own map state and never enters a playable scene.
  function scenery(q) {
    return { bg:RpgPaint.build(q,zones[q.map]), objects:objects(q) };
  }
  // Detached proof rendering needs object coordinates and map bounds only.
  function proofLayout(q,canvas){
    const [w,h]=zones[q.map];
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    return {bg:canvas,wet:canvas,objects:objects(q)};
  }
  return { poolShots, scenery, proofLayout, begin, reset, climb, task, release:()=>{ pressed={}; }, active, start, resume, tick, click, key, blur: clearWalk, pass, combatEnd, combatBase };
})();

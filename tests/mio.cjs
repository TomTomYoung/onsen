const { resumeSave } = require('./resume.cjs');
// Play the mandatory event on a blank save, then test both independent family events.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
const errors = [],
  parts = new Set(),
  ids = new Set(),
  clips = new Set();
async function run(browser, alt) {
  const p = await browser.newPage({ viewport: { width: alt ? 920 : 1280, height: alt ? 600 : 800 } });
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(12000);
  async function screen(id) {
    await p.waitForFunction(
      (id) => typeof S !== 'undefined' && S.mio.at === id && document.querySelector('.m-stage'),
      id,
    );
    const d = await p.evaluate(() => {
      const root = document.querySelector('.m-stage'),
        a = document.querySelector('.m-say').getBoundingClientRect(),
        b = document.querySelector('.choices').getBoundingClientRect();
      return {
        part: Number(root.dataset.part),
        at: S.mio.at,
        lit: document.querySelector('.m-say').innerText,
        frozen: lock,
        hit: a.bottom > b.top + 0.5,
        opts: [...document.querySelectorAll('[data-i]')].map((x) => x.innerText),
      };
    });
    ids.add(id);
    parts.add(d.part);
    assert.equal(d.frozen, true);
    if (d.hit) clips.add(id);
    return d;
  }
  async function steps(script) {
    for (const item of script.split(' ')) {
      const [id, n = '0'] = item.split('/');
      if (process.env.TRACE_MIO) console.log(new Date().toISOString(), id);
      const { opts } = await screen(id);
      assert(opts[+n], id);
      await p.locator('[data-i="' + n + '"]').click();
    }
  }
  const button = (name) => p.locator('#overlay').getByRole('button', { name }).first().click();
  const clickHub = () => p.locator('#familyBtn').click();
  async function reload(id) {
    const a = await p.evaluate(() => JSON.stringify(S.mio));
    await p.reload(); await resumeSave(p);
    await screen(id);
    assert.equal(await p.evaluate(() => JSON.stringify(S.mio)), a);
  }
  try {
    await require('./open-game.cjs')(p,game);
    const read = () => p.evaluate(() => S.mio.run);
    async function check(fn, arg) {
      await p.waitForFunction(fn, arg, { timeout: 9000 });
    }
    const is = (step) => check((s) => S.mio.run?.step === s && !S.mio.run.talk.length, step);
    const zone = (map) => check((m) => S.mio.run?.map === m, map);
    async function shot(name) {
      if (process.env.QA_DIR && !alt) {
        await p.waitForTimeout(150);
        await p.screenshot({ path: path.join(process.env.QA_DIR, name + '.png') });
      }
    }
    async function at(x, y) {
      await p.waitForTimeout(110);
      const pt = await p.evaluate(
        ([x, y]) => {
          const q = S.mio.run,
            [w, h] = {
              office: [960, 536],
              town: [1536, 1024],
              bandai: [960, 536],
              bath: [1248, 630],
              women: [1248, 630],
              hut: [1248, 630],
              ...Mountain.zones,
              spring: [1344, 944],
              stage: [1248, 850],
              hall: [1344, 656],
            }[q.map];
          const r = document.querySelector('#view canvas').getBoundingClientRect();
          const cx = Math.min(w - 960, Math.max(0, Math.round(q.x - (q.map === 'spring' && q.step === 'pool' ? 300 : 480)))),
            cy = Math.min(
              h - 536,
              Math.max(0, Math.round(q.y - (q.map === 'spring' && q.step === 'pool' ? 466 : q.map==='woods' ? 355 : 295))),
            );
          return [
            r.left + ((x - cx) * r.width) / 960,
            r.top + ((y - cy) * r.height) / 536,
            x - cx,
            y - cy,
            q.step,
            q.map,
          ];
        },
        [x, y],
      );
      if (process.env.TRACE_MIO) console.log(pt.slice(4).join('/'), x, y, pt[2], pt[3]);
      assert(pt[2] > 0 && pt[2] < 960 && pt[3] >= 0 && pt[3] < 536);
      await p.mouse.click(pt[0], pt[1]);
    }
    async function near(x, y, r = 22) {
      await check(([x, y, r]) => Math.hypot(S.mio.run.x - x, S.mio.run.y - y) <= r, [x, y, r]);
      await p.waitForTimeout(125);
    }
    async function walk(x, y) {
      await at(x, y);
      await near(x, y);
    }
    async function talk() {
      await check(() => S.mio.run?.talk.length);
      for (let i = 0; i < 40; i++) {
        const q=await read();
        if (!q?.talk.length) return;
        await p.keyboard.press('a');
        if(q.after==='saveLife'&&q.talk.length===1){
          await check(()=>S.mio.run.talk[0]?.[2]==='revive');
        }
        if(q.talk[0][2]==='flow'){
          await check(()=>S.mio.run.talk[0]?.[2]==='target');
          assert.equal(await p.innerText('#q-msg b'),'黒い警備機');
        }
      }
      throw Error('Dialogue not closing');
    }
    async function choose(cmd) {
      await p.locator('[data-do="' + cmd + '"]').click();
    }
    async function hold(k, millis) {
      await p.keyboard.down(k);
      await p.waitForTimeout(millis);
      await p.keyboard.up(k);
    }
    async function afterReload() {
      const q = await read();
      await p.reload(); await resumeSave(p);
      await zone(q.map);
      assert.equal((await read()).step, q.step);
    }
    async function hit(k = 'a') {
      const n = await p.evaluate(() => fight?.units[0].actions);
      if (n == null) return;
      await p.keyboard.press(k);
      await check((n) => !fight || fight.result || (fight.units[0].actions > n && !fight.action), n);
    }
    async function approach() {
      if (await p.evaluate(()=>!!fight && !fight.result && dist(fight.units[0],fight.enemy)>185)) {
        await p.evaluate(()=>Battle.point(fight.enemy.x,fight.enemy.y));
        await check(()=>!fight || fight.result || dist(fight.units[0],fight.enemy)<=185);
      }
    }
    async function win() {
      if (await p.evaluate(()=>fight?.ridge || fight?.escorts.length)) {
        // Play through the whole pack, including enemies that outlive the lead.
        await p.evaluate(()=>{
          for(let k=0;k<600 && fight && !fight.result;k++) {
            const u=fight.units[0];
            if(!u.queue && !fight.action) {
              const foe=Battle.enemies().sort((a,b)=>dist(u,a)-dist(u,b))[0];
              const gap=dist(u,foe);
              if (u.hp<=14 && fight.drink) Battle.input('f');
              else if (gap>Weapons.get(u).range) {
                if (!u.path.length) Battle.point(foe.x,foe.y);
              } else {
                u.target=foe.id;
                Battle.input(u.mp>=3 && gap<=190 && foe.hp>Commands.power(u) ? 'd' : 'a');
              }
            }
            Battle.tick(100);
          }
        });
      } else {
        await approach();
        for (let i = 0; i < 12 && (await p.evaluate(() => fight && !fight.result)); i++)
          await hit(await p.evaluate(() => (fight.units[0].mp >= 3 && dist(fight.units[0],fight.enemy)<=190 ? 'd' : 'a')));
      }
      if (await p.evaluate(() => fight?.result)) {
        assert.equal(await p.evaluate(() => fight.result), 'won');
        await p.locator('#combat .score[data-outcome=won]').waitFor();
        const firstRobot = await p.evaluate(() => S.mio.run.map === 'woods' && !S.mio.run.beaten.length);
        const coins = await p.evaluate(() => S.coins);
        const stolen = await p.evaluate(() => fight.stolen || 0);
        const xp = await p.evaluate(() => Growth.progress(-1).total);
        if (firstRobot) {
          assert.equal(xp,20);
          assert.equal(await p.evaluate(()=>fight.escorts.length),2);
          assert.match(await p.innerText('#combat .growth'),/EXP ＋51/);
        }
        if (firstRobot && !alt) {
          await p.reload(); await resumeSave(p);
          await p.locator('#combat .score[data-outcome=won]').waitFor();
          assert.equal(await p.evaluate(() => S.coins), coins);
          assert.equal(await p.evaluate(() => Growth.progress(-1).total), xp);
        }
        await shot('story-win');
        await p.keyboard.press('a');
        if (firstRobot) {
          assert.equal(await p.evaluate(() => S.coins), coins + stolen + 30);
          assert.equal(await p.evaluate(() => Growth.progress(-1).total), xp+51);
          assert.deepEqual(await p.evaluate(() => [level(),S.mio.run.max]),[1,32]);
        }
      }
      assert(!(await p.evaluate(() => !!fight)));
    }
    async function fightRobot() {
      await check(() => !!S.mio.run?.duel);
      await win();
    }
    await zone('office');
    await p.keyboard.press('a');
    await shot('opening');
    await talk();
    await is('ring');
    await p.keyboard.press('a');
    await talk();
    await is('meet');
    assert.equal((await read()).map, 'office');
    await at(480, 489);
    await zone('town');
    await shot('officeDoor');
    await walk(1046, 345);
    await walk(1046, 481);
    await walk(1046, 678);
    await walk(1046, 822);
    await walk(1046, 958);
    await at(837, 951);
    await check(() => S.mio.run?.talk.length);
    const greeting = await read();
    assert.equal(greeting.after, 'walkIn');
    assert.match(greeting.talk[0][1], /男湯.*女湯/);
    await shot('mio-greeting');
    await talk();
    await is('bath');
    assert.equal(await p.innerText('#q-quest'), 'ひなた湯に入る');
    await at(769, 921);
    await zone('bandai');
    await shot('bandai');
    if (alt) {
      await at(650, 110);
      await talk();
      await zone('bandai');
      await at(480, 501);
      await zone('town');
      await at(769, 921);
      await zone('bandai');
    }
    await at(297, 114);
    await zone('bath');
    await shot('bathroom');
    // The empty basin is still a solid obstacle.
    await hold('ArrowUp', 420);
    assert((await read()).y >= 529);
    assert.equal(await p.evaluate(() => MioField.pass(624, 237)), false);
    if (alt) {
      await at(955, 412);
      await talk();
      await is('tap');
    }
    await at(615, 232);
    await check(() => S.mio.run?.talk.length);
    const spout = await read();
    assert.equal(spout.after, 'scream');
    assert(spout.talk.some(([,line])=>line==='澪さん……っ！？'));
    assert(spout.talk.some(([who, line]) => who === '＠' && line.includes('一滴も')));
    await talk();
    await is('scream');
    await shot('spout');
    assert(await p.evaluate(() => MioField.pass(S.mio.run.x, S.mio.run.y)));
    // The return sign follows the bottom edge while the threshold is off screen.
    await at(878, 506);
    await zone('bandai');
    await shot('scream');
    if (alt) {
      await afterReload();
      await at(480, 500);
      await talk();
      await is('scream');
    }
    await at(650, 80);
    await zone('women');
    await shot('women');
    if (alt) {
      await at(624, 596);
      await zone('bandai');
      await at(650, 120);
      await zone('women');
    }
    await at(959,313);
    await check(()=>S.mio.run.talk.length);
    assert.equal((await read()).talk[0][1],'澪さん！');
    await talk();
    await check(()=>fight?.id==='slime');
    assert.equal(await p.evaluate(()=>fight.max),30);
    await hit();
    await hit('s');
    await check(()=>fight.turn===2);
    await hit();
    await win();
    await talk();
    await check(()=>!lock && !!S.mio.hill && !S.mio.run);
    assert.deepEqual(await p.evaluate(()=>[S.buddy,S.mio.fused,S.mio.joined,S.area,!!field.partner]),[0,false,false,0,true]);
    await shot('free');
    await p.keyboard.press('m');
    await shot('freeMap');
    await button('裏山の石段');
    await button('澪と裏山へ');
    await zone('woods');
    await shot('forest');
    async function onward(map,stop='north'){
      await zone(map);
      for(let n=0;n<16;n++){
        await p.keyboard.press('m');
        const canvas=p.locator('#q-card canvas');
        await canvas.waitFor();
        if(!n)await shot(map+'Map');
        await canvas.evaluate((c,id)=>{
          const q=S.mio.run;
          const dest=Mountain.objects(q).find(o=>o.id===id);
          const rect=c.getBoundingClientRect();
          c.dispatchEvent(new MouseEvent('click',{clientX:rect.left+dest.x*420/2880*rect.width/764,
            clientY:rect.top+dest.y*rect.height/2400}));
        },stop);
        // Advance the ordinary movement loop, including collisions and encounters.
        await p.evaluate(map=>{
          for(let k=0;k<320 && !fight && S.mio.run.map===map && !S.mio.run.talk.length;k++)MioField.tick(k*60,60);
        },map);
        if(await p.evaluate(()=>!!fight)){
          await fightRobot();
          continue;
        }
        if((await read()).map!==map || (await read()).talk.length)return;
        throw Error('Unreachable '+stop+' on '+map);
      }
      throw Error('Too many encounters on '+map);
    }
    await onward('woods');
    if(alt){
      await onward('trail','gloves');
      assert((await read()).gloves);
      await talk();
    }else{
      await onward('trail','milk');
      assert((await read()).taken.includes('milk'));
      await talk();
    }
    await onward('trail');
    await onward('vents');
    assert((await read()).beaten.length>=6);
    await zone('spring');
    await talk();
    await p.locator('#q-act').waitFor();
    assert.equal(await p.evaluate(()=>level()),2);
    assert.match(await p.innerText('#q-quest'),/推奨 Lv.5/);
    console.log('Spring route',alt?'gloves':'milk',await p.evaluate(()=>Growth.progress(-1)));
    if (await p.evaluate(()=>S.mio.run.hp<S.mio.run.max && S.drinks)) {
      await p.keyboard.press('i');await choose('drink');
    }
    // These short routes are below the recommended level. Spend the coins
    // earned on the way up, using the regular weapon shop before the fight.
    await p.keyboard.press('Space');
    await p.click('#status [data-tab="2"]');
    await p.click('#status [data-weapon=pipe]');
    await p.click('#status [data-equip]');
    assert.equal(await p.innerText('.st-equipped'),'鉄パイプ');
    await p.keyboard.press('Space');
    await shot('pool');
    await at(570, 475);
    await talk();
    await shot('boss');
    assert(
      !(await p
        .locator('#combat')
        .innerText()
        .then((v) => v.includes('全力パンチ'))),
    );
    await hit();
    assert.equal((await read()).duel.hp, 100);
    if (!alt) {
      await p.evaluate(() => {
        for (let i = 0; i < 210 && fight; i++) Battle.tick(100);
      });
      await p.locator('#combat .score[data-outcome=lost]').waitFor();
      await p.keyboard.press('a');
      await choose('retry');
      await is('pool');
      await at(570, 475);
      await talk();
    }
    await is('lure');
    assert.equal(await p.evaluate(()=>level()),2);
    const mark = alt ? 'disk' : 'west';
    const x = alt ? 752 : 139,
      y = alt ? 240 : 181;
    const r = await p.locator('#combat canvas').boundingBox();
    await p.mouse.click(r.x + (x * r.width) / 960, r.y + (y * r.height) / 414);
    await check((mark) => fight.props.some((o) => o.id === mark && dist(fight.units[0], o) <= o.range), mark);
    await p.keyboard.press('a');
    await check(() => S.mio.run.step === 'dry');
    await shot('dodge');
    assert.equal((await read()).route, alt ? 'push' : 'call');
    const hp = await p.evaluate(() => fight.units[0].hp);
    await p.keyboard.down('ArrowDown');
    await check(() => dist(fight.aim, fight.units[0]) > 95);
    await p.keyboard.up('ArrowDown');
    await check(() => !fight.aim);
    assert.equal(await p.evaluate(() => fight.units[0].hp), hp);
    await approach();
    await hit('a');
    assert((await read()).duel.hp < 100);
    await win();
    await talk();
    await is('cover');
    await afterReload();
    await shot('cover');
    const afterGiantHP=(await read()).hp;
    await at(869, 659);
    await check(() => S.mio.run.after === 'saveLife');
    const rescue=await read();
    assert.equal(rescue.hp,afterGiantHP);
    assert(rescue.talk.some(l=>l[2]==='hit'));
    assert(rescue.talk.some(l=>l[2]==='repel'));
    assert(rescue.talk.some(l=>l[1].includes('コア')));
    assert(!rescue.menu);
    await afterReload();
    await talk();
    await is('cabin');
    assert.equal(await p.evaluate(() => S.mio.fused), true);
    assert.equal((await read()).hp,afterGiantHP);
    assert(!(await read()).taken.includes('arm'));
    await walk(552, 684);
    await walk(202, 596);
    await walk(188, 357);
    await at(221, 214);
    await zone('hut');
    await shot('hut');
    await at(615, 350);
    await talk();
    await is('give');
    await at(926, 347);
    await talk();
    await is('downhill');
    await walk(860, 489);
    await at(615, 584);
    await zone('spring');
    await walk(214, 493);
    await walk(535, 700);
    await walk(904, 734);
    await at(1165, 809);
    await zone('town');
    await walk(1046, 813);
    await at(769, 920);
    await talk();
    await is('plaza');
    await walk(1046, 745);
    await at(785, 585);
    await talk();

    await p.waitForFunction(() => !lock && field.giant);
    assert.deepEqual(
      await p.evaluate(() => [S.area, S.stage[0], S.mio.joined, S.mio.morning, Math.floor(S.time / 60)]),
      [0, 0, true, false, 9],
    );
    await p.reload(); await resumeSave(p);
    await p.waitForFunction(() => typeof field !== 'undefined' && field?.player && !lock);
    // Boundary fixture: one hit would normally end this fight.
    await p.evaluate(() => {
      S.rate = 0;
      S.hp = 1;
      battle(3);
    });
    await p.evaluate(() => {
      for (let i = 0; i < 52; i++) Battle.tick(100);
    });
    assert.deepEqual(await p.evaluate(() => [fight.rescued, fight.units[0].hp, fight.turn]), [true, 1, 2]);
    await p.evaluate(() => {
      for (let i = 0; i < 52; i++) Battle.tick(100);
    });
    await button('戻る');
    await p.locator('#action').click();
    await button('引き受けて現地へ');
    await check(() => !!fight);
    await win();
    await button('澪に報告する');
    await button('仲間に誘う');
    await p.waitForFunction(() => S.buddy === 0 && !lock);
    if (alt) await p.evaluate(() => jump(1860));
    else {
      await clickHub();
      await button('翌朝７時まで休む');
    }
    await steps('big knock grown/1');
    await p.waitForFunction(() => !lock);
    assert.deepEqual(
      await p.evaluate(() => [S.mio.morning, S.time, S.buddy, S.wins[3], field.giant.scaleX > 0.6]),
      [true, 1860, 0, 0, true],
    );
    assert.equal(
      await p.evaluate(
        () => dist(field.giant, S) > 40 && dist(field.giant, field.partner.sprite) > 28 && field.giant.alpha === 1,
      ),
      true,
    );
    await clickHub();
    assert.equal(await p.getByRole('button', { name: /^夫婦の事情/ }).count(), 0);
    await button('戻る');
    await p.evaluate(() => battle(3));
    await p.keyboard.press('3');
    await p.keyboard.press('f');
    await check(() => fight.units[2].cover);
    // The starting position is off the attack segment. No automatic redirection.
    const startingHP=await p.evaluate(()=>fight.units[2].hp);
    await check(() => fight.turn === 2 && !fight.action);
    assert(await p.evaluate(hp=>fight.units[2].hp===hp&&fight.units[0].hp<maxHP()&&!!fight.units[2].cover,startingHP));
    await p.keyboard.press('r');
    await p.locator('#overlay .score[data-outcome=fled]').waitFor();
    await p.keyboard.press('a');
    await p.evaluate(() => battle(0));
    await win();
    await button('澪と二人で過ごす');
    await button('僕にも');
    await button('思い出を閉じる');
    assert.deepEqual(await p.evaluate(() => [S.dates.includes(0), S.buddy, S.mio.outing, S.mio.couple]), [
      true,
      0,
      false,
      false,
    ]);
    await clickHub();
    if (alt) await couple();
    await button('史郎の外出');
    await steps('night');
    const excursionTime = await p.evaluate(() => S.time);
    if (!alt) {
      await steps('track/1');
      await p.reload(); await resumeSave(p);
      await p.waitForFunction(() => typeof field !== 'undefined' && field?.player && !lock);
      assert.deepEqual(await p.evaluate(() => [S.mio.separated, S.mio.errand.at, S.buddy]), [true, 'dust', 0]);
      await p.evaluate(() => battle(1));
      assert.equal(await p.evaluate(() => fight.fullSize), true);
      await p.keyboard.press('d');
      await p.keyboard.press('x');
      await p.keyboard.press('r');
      await p.keyboard.press('a');
      await clickHub();
      await button('帰りを待つ');
    } else await steps('track');
    await steps('dust');
    if (!alt) {
      await steps('next/1');
      await p.evaluate(() => jump(S.time + 30));
    } else await steps('next');
    await steps('chalk news shoes');
    assert.equal((await p.evaluate(() => S.time)) > excursionTime, true);
    if (alt) await steps('prints/1 class/1 class matchedClass race/1 matchedRace');
    else {
      await steps('prints race race/1');
      await reload('matchedRace');
      await steps('matchedRace class matchedClass');
    }
    assert.equal(await p.evaluate(() => S.mio.checked), 3);
    await steps('video zip away invite');
    await zone('town');
    await walk(507, 523);
    await at(277, 342);
    await zone('stage');
    await talk();
    await shot('theater');
    if (alt) {
      await walk(1028, 733);
      await walk(1074, 429);
      await at(1100, 265);
    } else {
      await walk(592, 522);
      await at(586, 350);
    }
    await talk();
    await is('foyer');
    assert.equal((await read()).found, alt ? 'wing' : 'double');
    if (!alt) await walk(947, 306);
    await at(1152, 540);
    await zone('hall');
    await talk();
    await is('kid');
    await at(486, 507);
    await talk();
    await is('shoes');
    await walk(689, 522);
    await at(882, 480);
    await talk();
    await is('talk');
    await at(alt ? 997 : 882, 477);
    await talk();
    await is('rope');
    await shot('rescue');
    if (alt) await walk(618, 290);
    else await walk(558, 285);
    assert.equal(await p.locator('[data-do=punch]').count(), 0);
    await at(299, 336);
    await talk();
    await is('split');
    await walk(723, 281);
    await at(997, 477);
    await talk();
    assert.equal(await p.evaluate(() => S.mio.separated), true);
    assert.equal((await read()).duel.id, 'invader');
    await afterReload();
    await win();
    await talk();
    await is('seat');
    await walk(493, 520);
    await at(122, 514);
    await zone('stage');
    await walk(850, 312);
    await at(595, 350);
    await steps('seats camera album');

    assert.deepEqual(await p.evaluate(() => [S.mio.photo, S.mio.outing, S.mio.separated]), [true, true, false]);
    if (!alt) await couple();
    async function couple() {
      if (alt) await button('翌朝７時まで休む');
      await button('夫婦の事情');
      await steps('shift lamp blink brighter please2 ask2 visit');
      await reload('reply');
      await steps(alt ? 'reply/1 tea' : 'reply stay dawn');
      assert.deepEqual(await p.evaluate(() => [S.mio.couple, S.time]), alt ? ['tea', 4740] : ['stay', 6180]);
    }
    const before = await p.evaluate(() => JSON.stringify(S));
    await button('家族写真');
    await steps('album');
    assert.equal(await p.evaluate(() => JSON.stringify(S)), before);
    await button('初日の朝を振り返る');
    await zone('office');
    await p.keyboard.press('x');
    await choose('leave');
    assert.equal(await p.evaluate(() => JSON.stringify(S)), before);
    await clickHub();
    await button('発表会を振り返る');
    await steps('night track');
    await p.reload(); await resumeSave(p);
    await p.waitForFunction(() => typeof field !== 'undefined' && field?.player && !lock);
    assert.equal(await p.evaluate(() => JSON.stringify(S)), before);
    console.log(alt ? 'push / classroom / wing / guard / tea' : 'lure / sports / aisle / call / stay', 'ok');
    // The original save is independent. Starting over in the trial keeps it intact.
    if (alt) {
      await p.evaluate(() => {
        localStorage.setItem('onsen:hinata:1', 'old-file');
        menu();
      });
      await button('タイトルへ');
      await p.getByRole('button', { name: '最初から', exact:true }).click();
      await p.locator('#restart [data-reset]').click();
      await zone('office');
      assert.deepEqual(
        await p.evaluate(() => [localStorage.getItem('onsen:hinata:1'), S.mio.joined, S.mio.fused, S.mio.at]),
        ['old-file', false, false, null],
      );
    }
  } catch (e) {
    console.log('Map', await p.evaluate(() => S.mio.run));
    if (process.env.QA_DIR)
      await p.screenshot({ path: path.join(process.env.QA_DIR, alt ? 'issueAlt.png' : 'issue.png') });
    console.log(
      'Stopped:',
      await p.evaluate(() => [S.mio.at, document.querySelector('#overlay')?.innerText.slice(-370), S.time]),
    );
    console.log('Errors', errors.slice(0, 2));
    throw e;
  } finally {
    await p.close();
  }
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    await Promise.all(
      (process.env.ROUTE ? [process.env.ROUTE === 'alt'] : [false, true]).map((alt) => run(b, alt)),
    );
    console.log('Dialogue sections', parts.size, 'dialogues', ids.size, 'text overlaps', [...clips]);

    assert.deepEqual(errors, []);
    assert.equal(clips.size, 0);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

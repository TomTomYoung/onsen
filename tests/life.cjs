const { resumeSave } = require('./resume.cjs');
// Playwright exercises the complete in-game clock, navigation, room objects and at-home interactions.
const { chromium } = require('playwright');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
async function test() {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    // Exercise the existing field using the v0.2 save upgrade. New-game coverage is in mio.cjs.
    await p.addInitScript(() => {
      if (!localStorage.getItem('onsen:hinata:1'))
        localStorage.setItem(
          'onsen:hinata:1',
          JSON.stringify({ v: 2, area: 0, x: 727, y: 610, stage: Array(30).fill(0) }),
        );
    });
    await p.goto(game); await resumeSave(p);
    await p.waitForFunction('field?.player && !lock');
    await p.evaluate(() => document.fonts.ready);
    await p.mouse.move(640, 400);
    await p.evaluate(() => {
      const log = (window.log = { x: 640, y: 400, path: 0, clicks: [] });
      window.addEventListener('pointermove', (e) => {
        log.path += Math.hypot(e.clientX - log.x, e.clientY - log.y);
        log.x = e.clientX;
        log.y = e.clientY;
      });
      window.addEventListener(
        'click',
        (e) => log.clicks.push([e.target.closest('button')?.innerText, e.clientX, e.clientY]),
        true,
      );
    });
    await p.locator('#homesBtn').click();
    await p.locator('.unit').first().click();
    await p.waitForFunction('!route&&S.area===10');
    await p.locator('#houseAgenda').click();
    await p.locator('.period').filter({ hasText: '手ぬぐいに刺繍' }).first().click();
    await p.waitForFunction("!lock&&field.locals[0]?.state.k==='desk'");
    console.log('Visit and wait', await p.evaluate('log'));
    await p.locator('.task').first().click();
    await p.getByText('作業の話', { exact: true }).click();
    assert.ok((await p.locator('.text').innerText()).includes('糸が'));
    await p.keyboard.press('x');
    const result = await p.evaluate(() => {
      function ok(condition, msg) {
        if (!condition) throw Error(msg);
      }
      const stats = {
        activity: 0,
        samples: 0,
        rooms: 0,
        objects: 0,
        meals: 0,
        hobbies: 0,
        sleep: 0,
        commutes: 0,
        welcomes: 0,
        arrival: 0,
      };
      ok(new Set(layouts).size === 30, 'Repeated layout');
      ok(new Set(wholeDays()).size === 30, 'Repeated schedule');
      function wholeDays() {
        return residents.map((r) =>
          scheduleFor(r.id)
            .map((e) => e.at + ' ' + e.label)
            .join(','),
        );
      }
      for (let m = 0; m < 1440; m++) {
        const seen = [];
        for (const r of residents) {
          const a = lifeAt(r.id, m);
          ok(ground(a.x, a.y, a.area), 'off floor at ' + m + ' ' + r.id);
          if (!a.moving) {
            ok(
              !seen.some((b) => b.area === a.area && Math.abs(a.x - b.x) < 48 && Math.abs(a.y - b.y) < 62),
              'shared seat ' + m,
            );
            seen.push(a);
          }
          stats.samples++;
        }
      }
      for (let id = 0; id < 30; id++) {
        const events = scheduleFor(id);
        for (const e of events) {
          ok(e.at + e.duration < e.next, 'late ' + id + ' ' + e.label);
          let end = null;
          for (const leg of e.legs) {
            if (end && end.area !== leg.start.area)
              ok(dist(crossing(end.area, leg.start.area)[1], leg.start) === 0, 'bad threshold');
            const n = Math.ceil(leg.dt * 75);
            for (let i = 0; i <= n; i++) {
              let u = leg.start,
                v = leg.end;
              ok(
                ground(u.x + ((v.x - u.x) * i) / n, u.y + ((v.y - u.y) * i) / n, u.area),
                'collision ' + id + ' ' + e.label,
              );
            }
            end = leg.end;
          }
          const pos = lifeAt(id, e.at + e.duration + 0.01);
          ok(!pos.moving && pos.area === e.dest.area && dist(pos, e.dest) < 1, 'wrong place ' + e.label);
          stats.activity++;
        }
      }
      function advance() {
        let i = 0;
        while (route && i++ < 1000) walk(50);
        ok(i < 1000, 'navigation stuck in ' + S.area);
      }
      function select(label) {
        const b = [...el('overlay').querySelectorAll('[data-i]')].find((b) => b.innerText.includes(label));
        ok(!!b, 'missing button ' + label + ' ' + el('overlay').innerText);
        b.click();
      }
      function fits() {
        const rect = el('overlay').getBoundingClientRect(),
          sheet = document.querySelector('#overlay .sheet').getBoundingClientRect();
        ok(sheet.y >= rect.y - 1 && sheet.bottom <= rect.bottom + 1, 'overflow ' + el('overlay').innerText);
      }
      S.rate = 0;
      S.time = 780;
      // Test home conversations after the introduction exercised by playthrough.cjs.
      (S.episodes??={})[19]={met:true};
      for (const r of residents) {
        const id = r.id;
        toApartment(id);
        advance();
        ok(S.area === 10 + id, 'wrong home ' + id);
        stats.rooms++;
        for (const n of flatObjects(S.area).slice(0, -1)) {
          go(n);
          advance();
          ok(
            lock && el('overlay').innerText.includes(n.name) && !el('overlay').innerText.includes('undefined'),
            'inspect ' + n.station,
          );
          fits();
          closePanel();
          stats.objects++;
        }
        const events = scheduleFor(id);
        for (const k of ['desk', 'table', 'bed']) {
          const e = events.findLast((row) => row.k === k);
          jump(Math.ceil(e.at + e.duration));
          go(home(r));
          advance();
          ok(lock, 'no interaction');
          fits();
          if (k === 'desk') {
            select('作業の話');
            ok(el('overlay').innerText.includes(workLines[id]), 'work dialogue');
            stats.hobbies++;
          } else if (k === 'table') {
            S.hp = 1;
            select('食卓を囲む');
            ok(S.hp === maxHP() && el('overlay').innerText.includes(households[id].dish), 'meal');
            select('話を続ける');
            ok(!el('overlay').innerText.includes('食卓を囲む'), 'repeated reward');
            stats.meals++;
          } else {
            select('声をかける');
            ok(el('overlay').innerText.includes(r.name), 'sleep prompt');
            stats.sleep++;
          }
          fits();
          closePanel();
        }
        // Check actual rendered transitions when leaving the apartment and returning.
        const trip = events.find((e) => e.dest.area !== id + 10);
        jump(trip.at);
        ok(field.locals.length === 1, 'not home at departure');
        S.rate = 4;
        for (let n = 0; n < 150; n++) advanceTime(100);
        ok(field.locals.length === 0, 'did not leave');
        stats.commutes++;
        const ret = events.find((e) => e.at > trip.at && e.dest.area === id + 10);
        moveArea(id + 10, threshold(id + 10, 480, 470));
        jump(Math.ceil(trip.at + trip.duration));
        ok(el('action').innerText.includes('帰宅を待つ'), 'no return time ' + id);
        interact();
        ok(field.locals.length === 1 && lifeAt(id).moving, 'missed return ' + id);
        ok(ground(S.x, S.y, S.area) && el('action').innerText.includes('と話す'), 'blocked entrance ' + id);
        stats.welcomes++;
        jump(ret.at);
        for (let n = 0; n < Math.ceil(ret.duration / 0.4) + 1; n++) advanceTime(100);
        ok(field.locals.length === 1, 'did not come back');
        S.rate = 0;
        agenda(id);
        fits();
        closePanel();
      }
      // Chase real moving targets through area changes while the clock is running.
      S.rate = 1;
      for (const r of residents) {
        const id = r.id,
          e = scheduleFor(id).find((e) => e.dest.area !== id + 10);
        const land = e.legs.find((p) => p.start.area !== id + 10);
        moveArea(r.block, threshold(r.block, 480, 450));
        jump(e.at + land.t - 0.5);
        go(home(r));
        let i = 0;
        while (route && i++ < 1000) {
          advanceTime(50);
          walk(50);
        }
        ok(lock && el('overlay').innerText.includes(r.name), 'lost target ' + id);
        closePanel();
        stats.arrival++;
      }
      S.rate = 1;
      jump(1439.9);
      advanceTime(100);
      advanceTime(100);
      ok(S.time >= 1440 && lifeAt(15).k === 'bed', 'midnight');
      S.buddy = 0;
      jump(2220);
      toApartment(0);
      advance();
      ok(!field.locals.length && field.partner, 'duplicate companion');
      S.buddy = null;
      refresh();
      ok(field.locals.length === 1 && !field.partner, 'resume');
      S.rate = 0;
      save();
      return stats;
    });
    console.log(result);
    await p.reload(); await resumeSave(p);
    await p.waitForFunction('field?.player');
    assert.deepEqual(await p.evaluate('[S.area,S.time,S.rate,S.meals.length]'), [10, 2220, 0, 30]);
    await p.evaluate(() => {
      const old = { ...S, area: 0, v: 1, x: 727, y: 610, stage: Array(30).fill(3), done: 30, buddy: 3 };
      delete old.time;
      delete old.rate;
      delete old.meals;
      localStorage.setItem(saveKey, JSON.stringify(old));
      restore();
    });
    assert.deepEqual(await p.evaluate('[S.time,S.rate,S.done,S.buddy,S.meals.length]'), [540, 1, 30, 3, 30]);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

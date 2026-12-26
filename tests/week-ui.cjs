const { resumeSave } = require('./resume.cjs');
// Run the shipped game, with only time and progress advanced for setup.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
async function run() {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      if (!localStorage.getItem('onsen:hinata:1'))
        localStorage.setItem('onsen:hinata:1', JSON.stringify({
          v: 3, area: 0, x: 727, y: 610, stage: Array(30).fill(0), rate: 0,
          time: 7 * 1440 + 540, mio: { at: null, joined: true, fused: true, morning: true },
        }));
    });
    const button = (name) => p.locator('#overlay').getByRole('button', { name, exact: true }).click();
    const ready = () => p.waitForFunction('typeof field !== "undefined" && field?.player && !lock');
    await p.goto(game); await resumeSave(p);
    await ready();
    await p.evaluate(() => document.fonts.ready);
    await p.mouse.move(640, 400);
    await p.evaluate(() => {
      const log = window.walkthrough = { clicks: [], length: 0, wheel: 0, x: 640, y: 400 };
      addEventListener('pointermove', (e) => {
        log.length += Math.hypot(log.x - e.clientX, log.y - e.clientY);
        log.x = e.clientX;
        log.y = e.clientY;
      });
      addEventListener('wheel', () => log.wheel++);
      addEventListener('click', (e) =>
        log.clicks.push([e.target.closest('button')?.innerText, e.clientX, e.clientY, Math.round(log.length)]), true);
    });
    await p.locator('#bookBtn').click();
    await button('三浦 澪');
    await button('週間予定');
    assert.equal(await p.locator('.period:disabled').count(), 5);
    await p.locator('.week-day').nth(1).click();
    assert.equal(await p.evaluate('S.time'), 10620);
    await p.locator('.period').filter({ hasText: '紅子と暖簾の採寸' }).click();
    assert.ok(await p.evaluate('lifeAt(0).together && lifeAt(11).together && weekday(S.time)===1'));
    await p.locator('#toast button').click();
    await button('二人の話を聞く');
    assert.match(await p.locator('.text').innerText(), /桜を一輪/);
    console.log('Tuesday conversation', await p.evaluate('walkthrough'));
    await p.keyboard.press('x');
    await p.evaluate(() => {
      jump(10620);
      moveArea(0, threshold(0, 727, 610));
    });
    await p.mouse.move(640, 400);
    await p.evaluate(() => Object.assign(walkthrough, { clicks: [], length: 0, wheel: 0, x: 640, y: 400 }));
    await p.locator('#bookBtn').click();
    await button('三浦 澪');
    await p.locator('.choice').filter({ hasText: '紅子と暖簾の採寸まで待つ' }).click();
    await button('二人の話を聞く');
    assert.match(await p.locator('.text').innerText(), /桜を一輪/);
    assert.equal(await p.evaluate('walkthrough.clicks.length'), 4);
    console.log('Direct conversation', await p.evaluate('walkthrough'));
    await p.keyboard.press('x');
    await p.keyboard.press('r');
    await button('森 吉乃');
    await button('週間予定');
    await p.keyboard.press('e');
    assert.match(await p.locator('.week-day[aria-pressed=true]').innerText(), /水/);
    await p.keyboard.press('q');
    await p.locator('.period').filter({ hasText: '美術の授業' }).click();
    assert.ok(await p.evaluate('lifeAt(5).away && !field.locals.some(n=>n.id===5)'));
    await p.locator('#toast button').click();
    await p.getByText('17:00まで待って会う', { exact: true }).click();
    await p.waitForFunction("lock && el('overlay').innerText.includes('森 吉乃')");
    assert.ok(await p.evaluate('!lifeAt(5).away && S.time%1440===1020'));
    await p.keyboard.press('x');
    await p.reload(); await resumeSave(p);
    await ready();
    assert.deepEqual(await p.evaluate('[S.time, S.rate, weekday(S.time)]'), [12540, 0, 1]);
    const stats = await p.evaluate(() => {
      const ok = (value, message) => { if (!value) throw Error(message); };
      const stats = { sheets: 0, meetings: 0, tasks: 0 };
      for (const { id } of residents) {
        for (let offset = 0; offset < 7; offset++) {
          agenda(id, closePanel, offset);
          const sheet = document.querySelector('.schedule');
          const a = sheet.getBoundingClientRect(), b = el('overlay').getBoundingClientRect();
          ok(a.top >= b.top && a.bottom <= b.bottom, 'sheet ' + id + '/' + offset);
          for (const row of sheet.querySelectorAll('.period')) {
            for (const child of row.children)
              ok(child.scrollWidth <= child.clientWidth + 1 && child.scrollHeight <= row.clientHeight,
                 'row overflow ' + row.innerText);
          }
          stats.sheets++;
        }
        closePanel();
      }
      for (const { id } of residents) {
        for (const stage of [0, 1, 2, 3]) {
          S.stage[id] = stage;
          profile(id);
          const sheet = document.querySelector('.sheet');
          ok(sheet.clientHeight < 573, 'profile overflow ' + id + '/' + stage);
        }
        S.stage[id] = 0;
        closePanel();
      }
      // The pair is discovered by actual positions. Neither partner should
      // continue the conversation while the other is travelling with us.
      for (let day = 0; day < 7; day++) {
        const start = day * 1440;
        for (const { id } of residents) {
          const row = scheduleFor(id, start).find((e) => e.meeting && e.partner > id);
          if (!row) continue;
          jump(start + meetingTime(row, start));
          moveArea(0, row.dest);
          ok(visitOptions(id).some(([label]) => label === '二人の話を聞く'), row.label);
          join(row.partner);
          ok(!visitOptions(id).length && !field.locals.some((n) => n.id === row.partner), 'ghost guest');
          changeCompanion(null);
          refresh();
          ok(lifeAt(id).together && field.locals.filter((n) => n.id === row.partner).length === 1, 'resume');
          stats.meetings++;
        }
      }
      moveArea(flatArea(29), threshold(flatArea(29), 480, 470));
      jump(7200 - 1);
      ok(houseAction()[0].startsWith('翌'), 'midnight home wait');
      houseAction()[1]();
      ok(S.time > 7200 && lifeAt(29).moving && field.locals[0].id === 29, 'return crossing');
      jump(7200 + 30);
      act(home(residents[29]));
      ok(el('overlay').innerText.includes('08:30'), 'alarm');
      el('overlay').querySelector('[data-i="1"]').click();
      ok(S.time === 7710, 'late wake');
      jump(10079.9);
      S.rate = 4;
      advanceTime(100);
      ok(weekday(S.time) === 0 && el('clock').innerText.includes('月'), 'week rollover');
      S.rate = 0;
      // An afternoon together must not complete skipped work and chores.
      jump(10080 + 360);
      join(0);
      jump(10080 + 780);
      changeCompanion(null);
      refresh();
      ok(!roomText(0, 'laundry').includes('洗い終えた'), 'missed laundry');
      ok(!roomText(0, 'desk').includes(households[0].result), 'missed embroidery');
      jump(10080 + 1320);
      ok(roomText(0, 'desk').includes(households[0].result), 'evening work');
      for (const { id } of residents) {
        jump(6 * 1440 + 920);
        for (const k of Object.keys(flats[id].spots)) {
          ok(!roomText(id, k).includes('undefined'), 'room ' + id + '/' + k);
          stats.tasks++;
        }
      }
      jump(1440 + 900);
      join(0);
      Mio.enter('prints');
      ok(lifeAt(0).k === 'scene' && !lifeAt(11).together, 'scene and party overlap');
      Mio.leave();
      ok(lifeAt(0).k === 'buddy' && !lifeAt(11).together, 'scene did not release Mio');
      changeCompanion(null);
      refresh();
      ok(lifeAt(11).together, 'pair failed to rejoin');
      // A large wait must stop first at the mandatory event. The second
      // interruption is the real free-roaming errand, including save/reload.
      jump(540);
      S.mio.morning = false;
      agenda(0, closePanel, 5);
      el('overlay').querySelector('.period').click();
      ok(S.mio.at === 'big' && S.time === 1860 && lock, 'skipped the second morning');
      S.mio.morning = true;
      Mio.leave();
      Mio.enter('track');
      el('overlay').querySelector('[data-i="1"]').click();
      const due = S.mio.errand.until;
      ok(!lock && S.time < due, 'errand start');
      agenda(0, closePanel, 2);
      el('overlay').querySelector('.period').click();
      ok(S.mio.at === 'dust' && S.time === due && !S.mio.errand && lock, 'missed return');
      return stats;
    });
    console.log(stats);
    await p.reload(); await resumeSave(p);
    await p.waitForFunction('typeof S !== "undefined" && S.mio.at === "dust" && lock');
    assert.equal(await p.evaluate('S.time'), 2020);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
run().catch((e) => { console.error(e); process.exitCode = 1; });

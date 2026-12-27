const { resumeSave } = require('./resume.cjs');
// Run against unmodified project files, with an isolated save for each browser context.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const errors = [];
    async function start() {
      const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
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
      return p;
    }
    const p = await start();
    await p.mouse.move(640, 400);
    await p.evaluate(() => {
      const log = (window.journey = { steps: [], length: 0, x: 640, y: 400 });
      window.addEventListener('pointermove', (e) => {
        log.length += Math.hypot(e.clientX - log.x, e.clientY - log.y);
        log.x = e.clientX;
        log.y = e.clientY;
      });
      window.addEventListener(
        'click',
        (e) => log.steps.push([e.target.closest('button')?.innerText, e.clientX, e.clientY]),
        true,
      );
    });
    await p.locator('#action').click();
    await p.getByRole('button', { name: '引き受けて現地へ' }).click();
    await p.waitForFunction(()=>!!fight);
    await p.evaluate(()=>Battle.point(fight.enemy.x,fight.enemy.y));
    await p.locator('#combat [data-key=d]').click();
    await p.waitForFunction(() => fight?.units[0].actions === 1);
    await p.keyboard.press('a');
    for (const name of ['澪に報告する', '仲間に誘う'])
      await p.locator('#overlay').getByRole('button', { name }).first().click({ timeout: 12000 });
    await p.waitForFunction('S.buddy===0 && S.stage[0]===3');
    console.log('Initial route', await p.evaluate('journey'));
    await p.reload(); await resumeSave(p);
    await p.waitForFunction('field?.player && S.buddy===0');
    await p.keyboard.press('r');
    await p.keyboard.press('x');
    await p.keyboard.press('m');
    assert.equal(await p.locator('.map').count(), 1);
    await p.keyboard.press('x');
    const flags = await p.evaluate(() => {
      const wait = (ms) => {
        for (let i = 0; i < ms && fight; i += 100) Battle.tick(100);
      };
      battle(1);
      Battle.input('r');
      const fled = !fight && lock && S.wins[1] === 0 && !!document.querySelector('.score[data-outcome=fled]');
      closePanel();
      battle(1);
      wait(5900);
      const hurt = fight.units[0].hp < maxHP();
      Battle.input('f');
      const milk = fight.drink === 2;
      Battle.input('r');
      closePanel();
      const buddy = S.buddy;
      S.buddy = null;
      battle(3);
      wait(10000);
      Battle.input('s');
      wait(5900);
      const counter = fight.units[0].hp > 0 && fight.hp < fight.max - 12;
      wait(42000);
      const lost = !fight && S.wins[3] === 0 && S.hp === maxHP() && lock;
      S.buddy = buddy;
      closePanel();
      talk(1);
      el('overlay').querySelector('[data-i="2"]').click();
      const decline = S.stage[1] === 0;
      talk(3);
      el('overlay').querySelector('[data-i="1"]').click();
      talk(6);
      el('overlay').querySelector('[data-i="1"]').click();
      battle(2);
      Battle.point(fight.enemy.x,fight.enemy.y);
      for (let j = 0; fight && j < 10; j++) {
        Battle.input(fight.units[0].mp >= 3 ? 'd' : 'a');
        wait(3100);
      }
      const shared = S.stage[3] === 2 && S.stage[6] === 2;
      closePanel();
      date(0);
      el('overlay').querySelector('[data-i="1"]').click();
      const friends = S.friends.includes(0) && !S.dates.includes(0);
      return { fled, hurt, milk, counter, lost, decline, shared, friends };
    });
    console.log(flags);
    assert.ok(Object.values(flags).every(Boolean));
    await p.close();
    const q = await start();
    const result = await q.evaluate(async () => {
      const check = (v, msg) => {
        if (!v) throw Error(msg);
      };
      for (let a = 0; a <= 6; a++) {
        const from = a ? { x: 480, y: 449 } : S;
        for (const n of objects(a)) {
          const path = pathTo(from, n, a, 46);
          check(dist(path.at(-1) || from, n) < 70, 'No path ' + n.key);
          check(
            path.every((p) => ground(p.x, p.y, a)),
            'Path crosses wall',
          );
        }
      }
      function advance() {
        let n = 0;
        while (route && n++ < 1500) walk(50);
        check(n < 1500, 'Stalled while walking');
      }
      function click(i = 0) {
        const btn = el('overlay').querySelector('[data-i="' + i + '"]');
        check(btn && !btn.disabled, 'Missing command ' + i + ' ' + el('overlay').innerText);
        check(!el('overlay').innerText.includes('undefined'), 'Missing text');
        btn.click();
      }
      function win() {
        Battle.point(fight.enemy.x,fight.enemy.y);
        for (let j = 0; fight && j < 400; j++) {
          if (!fight.units[0].queue) Battle.input(fight.units[0].mp >= 3 ? 'd' : 'a');
          Battle.tick(100);
        }
        check(!fight, 'Battle stalled');
      }
      // Start Shiori's errand on the actual sandpit notice before meeting her mother.
      // This imported town save predates the giant's second morning.
      S.mio.morning=true;
      S.rate=0;
      talk(18);
      check(!el('overlay').innerText.includes('引き受けて現地へ'), 'Premature Ritsuko request');
      click();check(el('overlay').innerText.includes('掲示板へ向かう'), 'Missing directions');
      click();advance();
      check(el('overlay').innerText.includes('写真を撮ってくれる人、募集'), 'Missing poster '+el('overlay').innerText+' '+S.x+' '+S.y);
      click();click();
      for(let n=0;n<1500&&!S.episodes?.[19]?.met;n++){
        if(document.querySelector('#akane .ak-foot'))
          window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
        else await new Promise(resolve=>setTimeout(resolve,10));
      }
      check(S.episodes[19].met&&S.stage[18]===0, 'Shiori did not introduce her mother');
      document.querySelector('#akane [data-cmd=back]').click();
      // Run all request routes at the same Monday time as the original field test.
      jump(540);
      for (let id = 0; id < 30; id++) {
        book();
        click(id);
        click();
        advance();
        check(lock, 'No conversation ' + id);
        click();
        advance();
        if (fight) win();
        check(S.stage[id] === 2, 'Could not resolve ' + id+' stage '+S.stage[id]+' '+S.time+' '+el('overlay').innerText);
        click();
        advance();
        check(S.stage[id] === 3, 'Could not report ' + id);
        click();
        if (id >= 3) {
          check(lock && el('overlay').innerText.includes('誰と交代'), 'Missing member selection');
          click((id - 3) % 3);
        }
        check(Party.has(id) && Party.ids().length === Math.min(id + 1, 3), 'Could not recruit ' + id);
        go(places[id % 3]);
        advance();
        win();
        check(S.bonds[id] > 0, 'Bond failed ' + id);
        closePanel();
        book();
        click(id);
        click();
        click();
        check(S.dates.includes(id), 'Romance failed ' + id);
        closePanel();
        date(id);
        check(el('overlay').innerText.includes(residents[id].end), 'Replay failed ' + id);
        closePanel();
      }
      go(gates[5]);
      advance();
      click();
      win();
      check(S.wins[3] === 1, 'Boss failed');
      click();
      check(S.area === 6, 'Spa failed');
      go(objective().to);
      advance();
      check(S.area === 6 && lock, 'Rest failed');
      return { done: S.done, dates: S.dates.length, area: S.area, wins: S.wins };
    });
    console.log(result);
    await q.reload(); await resumeSave(q);
    await q.waitForFunction('field?.player');
    assert.deepEqual(await q.evaluate('[S.area,S.done,S.dates.length]'), [6, 30, 30]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

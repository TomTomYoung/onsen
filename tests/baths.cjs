// Opening and rescue are exercised in mio.cjs. Start here with a cleared save
// inside the old public room, where the new reception bench now stands.
const { resumeSave } = require('./resume.cjs');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const p = await browser.newPage({ viewport: { width: 960, height: 630 } });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on('pageerror', e => errors.push(String(e)));
    await p.addInitScript(() => {
      localStorage.setItem('onsen:hinata:1', JSON.stringify({
        v: 2, area: 6, x: 155, y: 330, hp: 12, mp: 2, rate: 0, wins: [1, 1, 1, 1],
        stage: [3, ...Array(29).fill(0)], bonds: [1, ...Array(29).fill(0)], done: 1, buddy: 0, track: null,
      }));
    });
    const area = a => p.waitForFunction(a => !lock && S.area === a && field?.player, a);
    const tap = async (x, y) => {
      const box = await p.locator('#view canvas').boundingBox();
      await p.mouse.click(box.x + x * box.width / 960, box.y + y * box.height / 536);
    };
    const shot = async name => {
      if (!process.env.QA_DIR) return;
      await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(process.env.QA_DIR, name + '.png') });
    };
    await p.goto(game);
    await resumeSave(p);
    await area(6);
    assert.deepEqual(await p.evaluate(() => [S.x, S.y, S.buddy, !!field.partner]), [480, 450, 0, true]);
    await shot('lobbyOpen');
    await tap(647, 135);
    await p.waitForSelector('#overlay:not([hidden])');
    assert.match(await p.innerText('#overlay'), /女湯/);
    await p.keyboard.press('s');
    await tap(298, 122);
    await area(8);
    await shot('bathOpen');
    assert.deepEqual(await p.evaluate(() => [!!field.partner, lifeAt(0).area, ground(480, 340, S.area)]),
      [false, 6, false]);
    await p.reload();
    await resumeSave(p);
    await area(8);
    await p.keyboard.press('m');
    await p.waitForSelector('#overlay .sheet');
    await p.keyboard.press('s');
    await tap(482, 330);
    await p.waitForSelector('#overlay:not([hidden])');
    assert.match(await p.innerText('#overlay'), /湯に浸かる/);
    assert(await p.evaluate(() => S.hp === maxHP() && S.mp === 6));
    await p.keyboard.press('s');
    await tap(480, 513);
    await area(6);
    assert.deepEqual(await p.evaluate(() => [S.x, S.y, !!field.partner]), [297, 270, true]);
    await tap(295, 143);
    await area(8);
    await p.click('#goal');
    await p.waitForSelector('#overlay:not([hidden])');
    assert.match(await p.innerText('#overlay'), /足湯/);
    assert.match(await p.innerText('#overlay'), /二人で過ごす/);
    await p.keyboard.press('s');
    await tap(479, 503);
    await area(0);
    assert.deepEqual(errors, []);
    console.log('Reopened baths: save upgrade, doors, map, recovery, companion, footbath and street OK');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

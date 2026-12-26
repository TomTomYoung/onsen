const { resumeSave } = require('./resume.cjs');
// Real input and a controlled clock for charge crossings at and between frames.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const path = require('node:path'),
  { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1100, height: 730 } });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    p.setDefaultTimeout(9000);
    await p.goto(game);
    await p.click('#q-begin');
    await p.waitForSelector('#q-drill');
    const key = (k) => p.keyboard.press(k),
      read = () => p.evaluate(() => JSON.parse(JSON.stringify(fight)));
    const advance = (ms) =>
      p.evaluate((ms) => {
        while (ms > 0) {
          Battle.tick(Math.min(ms, 100));
          ms -= 100;
        }
      }, ms);
    const state = () => p.evaluate(() => JSON.stringify(S));
    const shot = async (n) => {
      if (process.env.QA_DIR) await p.screenshot({ path: path.join(process.env.QA_DIR, 'test-' + n + '.png') });
    };
    const init = await state();
    await p.click('#q-drill');
    await p.waitForFunction(() => fight?.practice);
    await key('Space');
    await p.locator('#status').waitFor();
    const frozen = await read();
    await p.waitForTimeout(330);
    assert.equal((await read()).time, frozen.time);
    await key('Space');
    await key('2');
    await key('s');
    await p.waitForFunction(() => fight.units[1].actions === 1);
    let d = await read();
    assert.equal(d.units[1].last.source, 'input');
    assert.equal(d.units[1].last.key, 's');
    await p.waitForFunction(() => fight.units[1].actions === 2);
    d = await read();
    assert.equal(d.units[1].last.source, 'cpu');
    await key('r');
    assert.equal(await state(), init);
    console.log('auto / pause / one-shot / no practice writes OK');
    await key('b');
    await key('m');
    await p.waitForFunction(() => fight.units.every((u) => u.ready !== null));
    assert.equal((await read()).focus, 0);
    await shot('manual');
    await key('s');
    assert.equal((await read()).focus, 1);
    await key('3');
    assert.equal((await read()).focus, 2);
    await key('f');
    assert.equal((await read()).focus, 1);
    await key('r');
    await p.reload(); await resumeSave(p);
    if (await p.isVisible('#q-begin')) await p.click('#q-begin');
    await p.waitForSelector('#q-drill');
    await key('b');
    assert.equal(await p.evaluate(() => Battle.modeName()), 'ゲージ順');
    // Freeze Phaser only. Exercise the same simulation and actual DOM event handlers.
    await p.evaluate(() => field.scene.pause());
    await key('x');
    await key('2');
    await advance(3000);
    assert.equal((await read()).focus, 1);
    await p.click('#combat [data-key="3"]');
    assert.equal((await read()).focus, 2);
    await key('s');
    assert.equal((await read()).focus, 0);
    await key('r');
    await key('b');
    await key('d');
    await key('a');
    assert.equal((await read()).units[0].queue.key, 'a');
    await key('x');
    assert.equal((await read()).units[0].queue, null);
    await key('d');
    await advance(500);
    d = await read();
    assert.equal(d.hp, d.max);
    assert.equal(d.units[0].mp, 6);
    await advance(170);
    d = await read();
    assert.equal(d.hp, d.max);
    assert.equal(d.action.slot, 0);
    await advance(220);
    d = await read();
    assert.equal(d.hp, d.max - 32);
    assert.equal(d.units[0].mp, 3);
    await advance(1450);
    assert.equal((await read()).focus, 1);
    await advance(1900);
    assert.equal((await read()).focus, 1);
    await key('s');
    assert.equal((await read()).focus, 2);
    console.log('gauge order / no interruption / individual switch / queue replacement + cancellation OK');
    await key('r');
    await key('b');
    await p.evaluate(() => {
      const u = fight.units;
      u[0].fill = 1 - 18 / u[0].ms;
      u[1].fill = 1 - 11 / u[1].ms;
      u[2].fill = 1 - 8 / u[2].ms;
    });
    await advance(20);
    assert.equal((await read()).focus, 2);
    await key('s');
    assert.equal((await read()).focus, 1);
    await key('s');
    assert.equal((await read()).focus, 0);
    await key('r');
    await key('b');
    await key('1');
    await p.keyboard.down('ArrowLeft');
    await advance(900);
    await p.keyboard.up('ArrowLeft');
    d = await read();
    assert(d.units[0].x < 182);
    assert.equal(d.units[0].actions, 0);
    const rect = await p.locator('#combat canvas').boundingBox();
    const go = async (x, y) => p.mouse.click(rect.x + (rect.width * x) / 960, rect.y + (rect.height * y) / 414);
    await go(140, 258);
    await advance(700);
    assert.match(await p.locator('[data-key="a"]').innerText(), /桶を投げる/);
    await shot('near');
    await key('a');
    d = await read();
    assert.equal(d.hp, d.max - 17);
    assert(d.props[0].spent);
    await advance(2000);
    assert((await read()).aim);
    await shot('aim');
    await key('1');
    await p.keyboard.down('ArrowRight');
    await advance(600);
    await p.keyboard.up('ArrowRight');
    await advance(720);
    d = await read();
    assert.equal(d.units[0].hp, 56);
    assert.equal(d.turn, 2);
    await key('r');
    await key('b');
    await key('m');
    await key('3');
    await key('d');
    await advance(3250);
    d = await read();
    assert.equal(d.focus, 0);
    assert.equal(d.units[2].last.source, 'input');
    await key('r');
    assert.deepEqual(errors, []);
    console.log('simultaneous deadlines / movement / object A / locked target / auto override OK');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

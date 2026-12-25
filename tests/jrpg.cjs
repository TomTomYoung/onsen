// Real layout, audio playback, locked attacks and a transition through the result screen.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try {
    const p = await b.newPage({ viewport: { width: 883, height: 605 } });
    const errors = [];
    p.on('pageerror', e => errors.push(String(e)));
    p.setDefaultTimeout(9000);
    await p.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      window.musicLog = {};
      HTMLMediaElement.prototype.play = function () {
        if (this instanceof HTMLAudioElement) window.musicLog[Music.cue] = this;
        return play.call(this);
      };
    });
    const playing = async name => {
      await p.waitForFunction(name => {
        const a = window.musicLog[name];
        return Music.cue === name && a && !a.paused && a.currentTime > 0 && a.volume > 0
          && Object.values(window.musicLog).every(other => other === a || other.paused);
      }, name);
    };
    const press = k => p.keyboard.press(k);
    await p.goto(game);
    await p.click('#q-begin');
    await playing('town');
    await p.evaluate(async () => {
      await document.fonts.ready;
      S.mio.run.talk = [['澪', '下の団地に湯を送る水路、あの円盤が塞いでる。行き場のない湯が、こっちの露天風呂にあふれて……。']];
    });
    await p.waitForSelector('#q-msg .face');
    for (const width of [883, 650, 1280]) {
      await p.setViewportSize({ width, height: 605 });
      await p.waitForTimeout(90);
      const [face, line, next] = await p.evaluate(() =>
        ['.face', 'p', '.q-next'].map(s => document.querySelector('#q-msg ' + s).getBoundingClientRect().toJSON()));
      assert(face.right < line.left && line.right < next.left);
      assert(line.bottom < 605);
    }
    await press('z');
    await press('v');
    await p.click('#music');
    assert.equal(await p.evaluate(() => window.musicLog.town.paused), true);
    await press('v');
    await playing('town');
    console.log('portrait, text and advance arrow at 3 widths / BGM volume and mute OK');
    await press('b');
    await p.waitForFunction(() => fight?.practice);
    await p.evaluate(() => field.scene.pause());
    await playing('battle');
    await press('m');
    const read = () => p.evaluate(() => JSON.parse(JSON.stringify(fight)));
    const advance = ms => p.evaluate(ms => {
      for (; ms > 0; ms -= 20) Battle.tick(Math.min(20, ms));
    }, ms);
    const home = (await read()).units[0];
    await p.keyboard.down('ArrowLeft');
    await advance(1450);
    await p.keyboard.up('ArrowLeft');
    const start = (await read()).units[0];
    assert(start.x < home.x - 125);
    await press('w');
    let d = await read();
    const a = d.action;
    assert.equal(a.slot, 0);
    assert(Math.abs(a.dx * (d.enemy.y - start.y) - a.dy * (d.enemy.x - start.x)) < 0.01);
    assert(a.dx > 225);
    await advance(a.contact - 1);
    assert.equal((await read()).hp, d.max);
    await advance(1);
    assert.equal((await read()).hp, d.max - 32);
    await advance(a.hold + a.back);
    d = await read();
    assert.equal(d.action, null);
    assert.equal(d.units[0].x, start.x);
    assert.equal(d.units[0].dealt, 32);
    await advance(3100 - d.cast);
    assert.equal((await read()).aim.slot, 0);
    await press('1');
    await p.keyboard.down('ArrowRight');
    await advance(1300);
    await p.keyboard.up('ArrowRight');
    d = await read();
    assert(d.units[0].x > start.x + 125);
    assert.equal(d.action.slot, -1);
    assert.equal(d.action.targetX, d.units[0].x);
    await advance(d.action.contact - 1);
    assert.equal((await read()).units[0].taken, 0);
    await advance(1);
    assert.equal((await read()).units[0].taken, 8);
    await advance(500);
    assert.equal((await read()).units[0].hits, 1);
    await advance(4400);
    assert.equal((await read()).action.victim, 1);
    await advance(500);
    await press('3');
    await advance(2600);
    assert.equal((await read()).aim.heavy, true);
    await press('s');
    await advance(2140);
    d = await read();
    assert.equal(d.units[2].taken, 0);
    assert.equal(d.action.counter, true);
    await advance(500);
    assert.equal((await read()).units[2].dealt, 16);
    console.log('long-range attack / contact / return / moving target / guard and counter OK');
    await press('m');
    await press('1');
    await p.evaluate(() => {
      for (let i = 0; i < 650 && !fight.result; i++) {
        if (!fight.units[0].queue) Battle.input(fight.units[0].mp >= 3 ? 'w' : 'a');
        Battle.tick(100);
      }
    });
    d = await read();
    assert.equal(d.result, 'won');
    assert.equal(d.units.reduce((sum, u) => sum + u.dealt, 0), d.max);
    await p.locator('#combat .score[data-outcome=won]').waitFor();
    await playing('victory');
    await playing('town');
    assert.equal((await read()).time, d.time);
    await p.locator('.cb-options button').last().click();
    assert.equal(await read(), null);
    assert.deepEqual(errors, []);
    console.log('victory / actual damage totals / stopped result clock / fanfare and loop restart OK');
  } finally {
    await b.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

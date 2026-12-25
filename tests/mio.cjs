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
    if ([1, 2, 3].includes(d.part)) assert(!d.opts.includes('全力パンチ'));
    if (d.part === 10) assert.equal(d.opts.includes('全力パンチ'), id === 'clear');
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
    await p.reload();
    await screen(id);
    assert.equal(await p.evaluate(() => JSON.stringify(S.mio)), a);
  }
  try {
    await p.goto(game);
    await screen('call');
    await p.evaluate(() => document.fonts.ready);
    await p.keyboard.press('z');
    await steps('door ask');
    await screen('tap');
    if (!alt) {
      await p.keyboard.down('ArrowLeft');
      await p.waitForTimeout(160);
      await p.keyboard.up('ArrowLeft');
      await p.keyboard.press('z');
    } else await steps('tap');
    await steps('dry bucket answer phone pool greeting stone fingers');
    if (!alt) {
      await steps('battle heal');
      const line = await screen('chain');
      assert.match(line.lit, /８のダメージ/);
      assert.deepEqual(await p.evaluate(() => [S.mio.heroHP, S.mio.enemyHP]), [24, 40]);
      await reload('chain');
      await p.locator('#m-log').click();
      assert.match(await p.locator('.m-history').innerText(), /８のダメージ/);
      await p.keyboard.press('x');
      await steps('chain move rise drain/1 drain/1 retry');
      assert.deepEqual(await p.evaluate(() => [S.mio.heroHP, S.mio.enemyHP]), [32, 40]);
      await steps('battle/1 chain move/2 chain move');
    } else await steps('battle/2 move/1');
    assert.equal(await p.evaluate(() => S.mio.route), alt ? 'push' : 'call');
    await steps('rise drain crash win');
    await reload('arm');
    await steps('arm');
    assert.deepEqual(await p.evaluate(() => [S.mio.fused, S.mio.heroHP]), [false, 0]);
    await steps('wound arrival husband fuse');
    await reload('again');
    await steps('again');
    assert.deepEqual(await p.evaluate(() => [S.mio.fused, S.mio.joined, S.mio.heroHP]), [true, false, 1]);
    await steps('catch small spa thread aid guilt please hold tears grip sign octo free');
    await p.waitForFunction(() => !lock && field.giant);
    assert.deepEqual(
      await p.evaluate(() => [S.area, S.stage[0], S.mio.joined, S.mio.morning, Math.floor(S.time / 60)]),
      [0, 0, true, false, 9],
    );
    await p.reload();
    await p.waitForFunction(() => typeof field !== 'undefined' && field?.player && !lock);
    // Boundary fixture: one hit would normally end this fight.
    await p.evaluate(() => {
      S.rate = 0;
      S.hp = 1;
      battle(3);
    });
    await button('たたかう');
    assert.deepEqual(await p.evaluate(() => [fight.rescued, S.hp, fight.turn]), [true, 1, 2]);
    await button('たたかう');
    await p.waitForFunction(() => !fight);
    await button('戻る');
    await p.locator('#action').click();
    for (const name of ['引き受けて現地へ', '全力パンチ', 'たたかう', '澪に報告する', '仲間に誘う'])
      await button(name);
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
        () =>
          dist(field.giant, S) > 40 && dist(field.giant, field.partner.sprite) > 28 && field.giant.alpha === 1,
      ),
      true,
    );
    await clickHub();
    assert.equal(await p.getByRole('button', { name: /^夫婦の事情/ }).count(), 0);
    await button('戻る');
    await p.evaluate(() => battle(3));
    await button('たたかう');
    await p.keyboard.press('x');
    assert.equal(await p.evaluate(() => fight.pending), null);
    await button('たたかう');
    await button('かばう');
    assert.equal(await p.evaluate(() => fight.giantHP < 48 && S.hp === maxHP()), true);
    await button('たたかう');
    await button('防御');
    assert.equal(await p.evaluate(() => fight.turn), 3);
    await button('にげる');
    await p.evaluate(() => battle(0));
    await button('全力パンチ');
    await button('右腕で攻撃');
    if (await p.evaluate(() => !!fight)) {
      await button('たたかう');
      await button('右腕で攻撃');
    }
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
      await p.reload();
      await p.waitForFunction(() => typeof field !== 'undefined' && field?.player && !lock);
      assert.deepEqual(await p.evaluate(() => [S.mio.separated, S.mio.errand.at, S.buddy]), [true, 'dust', 0]);
      await p.evaluate(() => battle(1));
      assert.equal(await p.evaluate(() => fight.fullSize), true);
      await button('全力パンチ');
      await p.keyboard.press('x');
      await button('にげる');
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
    await steps(
      'video zip away invite ' +
        (alt ? 'double/1 wing' : 'double aisle') +
        ' reveal father two fake danger halt inside ' +
        (alt ? 'yes/1 turn' : 'yes heel') +
        ' pull rope',
    );
    await reload('clear');
    assert.equal(await p.evaluate(() => S.mio.separated), true);
    await steps('clear rescued safe seats camera album');
    assert.deepEqual(await p.evaluate(() => [S.mio.photo, S.mio.outing, S.mio.separated]), [true, true, false]);
    if (!alt) await couple();
    async function couple() {
      if (alt) await button('３日目の朝７時まで休む');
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
    await steps('call door');
    await p.keyboard.press('x');
    await button('回想を終える');
    assert.equal(await p.evaluate(() => JSON.stringify(S)), before);
    await clickHub();
    await button('発表会を振り返る');
    await steps('night track');
    await p.reload();
    await p.waitForFunction(() => typeof field !== 'undefined' && field?.player && !lock);
    assert.equal(await p.evaluate(() => JSON.stringify(S)), before);
    console.log(alt ? 'push / classroom / wing / guard / tea' : 'lure / sports / aisle / call / stay', 'ok');
    // The original save is independent. Starting over in the trial keeps it intact.
    if (alt) {
      await p.evaluate(() => {
        localStorage.setItem('onsen:hinata:1', 'old-file');
        menu();
      });
      await button('最初から');
      await button('記録を消して開始');
      await screen('call');
      assert.deepEqual(
        await p.evaluate(() => [localStorage.getItem('onsen:hinata:1'), S.mio.joined, S.mio.fused, S.mio.at]),
        ['old-file', false, false, 'call'],
      );
    }
  } catch (e) {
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
    for (const alt of [false, true]) await run(b, alt);
    console.log('Parts', parts.size, 'scenes', ids.size, 'text overlaps', [...clips]);
    assert.equal(parts.size, 12);
    assert.equal(ids.size, 91);
    assert.deepEqual(errors, []);
    assert.equal(clips.size, 0);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

// Reopen an older cleared save and finish both independent bathhouse jobs.
const {
  resumeSave
} = require('./resume.cjs');
const {
  chromium
} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {
  pathToFileURL
} = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined
  });
  try {
    const p = await browser.newPage({
      viewport: {
        width: 960,
        height: 630
      }
    });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on('pageerror', e => {
      errors.push(String(e));
      console.log(e.stack);
    });
    await p.addInitScript(() => {
      localStorage.setItem('onsen:hinata:1', JSON.stringify({
        v: 2,
        area: 6,
        x: 155,
        y: 330,
        hp: 12,
        mp: 2,
        rate: 0,
        wins: [1, 1, 1, 1],
        stage: [3, ...Array(29).fill(0)],
        bonds: [1, ...Array(29).fill(0)],
        done: 1,
        buddy: 0,
        track: null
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
      await p.screenshot({
        path: path.join(process.env.QA_DIR, name + '.png')
      });
    };
    await p.goto(game);
    await resumeSave(p);
    await area(6);
    assert.deepEqual(await p.evaluate(() => [S.x, S.y, S.buddy, !!field.partner]), [480, 450, 0, true]);
    const btn = async name => p.getByRole('button', {
      name
    }).first().click();
    const history = () => p.evaluate(() => ({
      time: S.time,
      party: Party.ids(),
      done: S.done,
      wins: S.wins,
      story: S.mio
    }));
    const before = await history();
    const go = async (x, y, run = false, delay = 300) => {
      const r = await p.locator('#j-map').boundingBox();
      await p.mouse.click(r.x + x * r.width / (run ? 384 : 480), r.y + y * r.height / 238);
      if (run) await p.waitForFunction(() => !document.getElementById('j-map').dataset.walking);else await p.waitForTimeout(delay);
    };
    const say = async n => {
      await p.waitForFunction(() => document.querySelector('#j-do')?.textContent.includes('次へ'));
      for (let i = 0; i < n; i++) await p.keyboard.press('z');
    };
    const room = async s => p.waitForFunction(s => document.querySelector('#bathJob b')?.textContent.includes(s), s);
    const step = async n => p.waitForFunction(n => S.bathJobs.stage === n, n);
    await btn('浴場の仕事');
    await p.locator("#overlay .choice").first().waitFor();
    await shot('workList');
    await btn('風呂にサメが出る');
    await say(3);
    await shot('washing');
    await go(391, 104);
    await room('サウナと水風呂');
    await go(378, 124);
    await say(4);
    await shot('shark');
    await go(228, 197, true, 1000);
    await go(144, 141, true, 1100);
    await go(255, 86, true, 1300);
    await shot("cutWater");
    await step(1);
    await say(5);
    await go(379, 194);
    await say(3);
    await step(2);
    await btn('番台に戻る');
    await p.reload();
    await resumeSave(p);
    await area(6);
    await btn('浴場の仕事');
    await btn('サメ救出の続き');
    await room('踊り場');
    await shot('basement');
    await go(82, 103);
    await room('ボイラー');
    await go(321, 122);
    await say(4);
    await step(3);
    await go(238, 209);
    await room('踊り場');
    await go(391, 103);
    await room('ランドリー');
    await shot('washers');
    await go(377, 126);
    await say(4);
    await step(4);
    await go(240, 203);
    await room('踊り場');
    await go(241, 105);
    await room('地下湯');
    await go(240, 143);
    await say(2);
    await step(5);
    await go(239, 211);
    await room('踊り場');
    await go(85, 203);
    await room('洗い場');
    await shot('guideShark');
    await go(149, 143);
    await say(1);
    await go(245, 196);
    await say(1);
    await go(300, 142);
    await say(1);
    await step(6);
    await room('踊り場');
    await go(241, 105);
    await room('地下湯');
    await go(240, 143);
    await say(7);
    await step(7);
    await shot('sharksHome');
    await btn('番台に戻る');
    console.log('Shark, three gaps, reload, cart, recording, pup, guiding, reunion OK');
    await btn('風呂掃除');
    await say(3);
    await shot('clean');
    const clean = async () => {
      for (const [x, y, ms] of [[16, 209, 1300], [365, 209, 2500], [365, 174, 600], [16, 174, 2500], [19, 77, 1000], [363, 77, 2500], [358, 122, 650], [359, 78, 650], [210, 78, 1360], [210, 120, 590], [172, 120, 590]]) await go(x, y, true, ms);
    };
    await clean();
    await shot("swept");
    await say(6);
    assert.equal(await p.evaluate(() => S.bathJobs.cleans), 1);
    const best = await p.evaluate(() => S.bathJobs.best);
    await btn('左右対抗');
    await shot('racing');
    await p.keyboard.press('ArrowLeft');
    await btn('番台に戻る');
    assert.deepEqual(await p.evaluate(() => [S.bathJobs.best, S.bathJobs.cleans, S.bathJobs.races]), [best, 1, 0]);
    await btn('左右対抗');
    await clean();
    await say(3);
    assert.deepEqual(await p.evaluate(() => [S.bathJobs.cleans, S.bathJobs.races, S.bathJobs.stage]), [2, 1, 7]);
    assert.deepEqual(await history(), before);
    assert.deepEqual(errors, []);
    console.log('23 stains, first run, abandoned run, race, separate saves and frozen time OK');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});

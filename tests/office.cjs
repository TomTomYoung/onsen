const { resumeSave } = require('./resume.cjs');
// Real input only from the ringing phone to the bath. No movement or quest state is injected.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
const failures = [];
async function run(browser) {
  const p = await browser.newPage({ viewport: { width: 1120, height: 768 } });
  p.setDefaultTimeout(10000);
  p.on('pageerror', (err) => failures.push(err.message));
  const press = (key = 'a') => p.keyboard.press(key);
  const read = () => p.evaluate(() => S.mio.run);
  const ready = () => p.waitForFunction(() => typeof field !== 'undefined' && field?.player && S.mio.run);
  async function shot(name) {
    if (!process.env.QA_DIR) return;
    await p.waitForTimeout(160);
    await p.screenshot({ path: path.join(process.env.QA_DIR, 'office-' + name + '.png') });
  }
  async function walk(key, done) {
    await p.keyboard.down(key);
    try {
      await p.waitForFunction(done);
    } finally {
      await p.keyboard.up(key);
    }
    assert(await p.evaluate(() => MioField.pass(S.mio.run.x, S.mio.run.y)));
  }
  async function finishLines() {
    for (let i = 0; i < 10 && (await read()).talk.length; i++) await press();
    assert.equal((await read()).talk.length, 0);
  }
  try {
    await p.goto(game);
    await ready();
    assert.match(await p.innerText('#restart'), /勤務初日/);
    await press();
    assert.equal((await read()).dir, 0);
    await shot('intro');
    const intro = (await read()).talk.flat().join('');
    assert.match(intro,/一般にも開放/);
    assert.match(intro,/この春、僕は就職に失敗/);
    assert.match(intro,/ひとっ風呂.*募集/);
    await finishLines();
    await p.waitForFunction(() => Landline.sounding);
    assert.equal((await read()).map, 'office');
    assert.equal((await read()).step, 'ring');
    assert.equal((await read()).dir, 0);
    assert.match(await p.innerText('#q-act'), /電話に出る/);
    assert.deepEqual(await p.evaluate(() => [art.office.naturalWidth, art.office.naturalHeight,
      MioField.pass(350, 260), MioField.pass(480, 260), MioField.pass(610, 260),
      MioField.pass(480, 448), MioField.pass(560, 448)]), [512, 342, true, false, true, true, false]);
    await shot('start');
    await p.reload();
    await p.locator('#restart [data-return]').waitFor();
    await press('n');
    assert.match(await p.innerText('#restart'), /記録を上書き/);
    await press('s');
    await press('a');
    await p.waitForFunction(() => Landline.sounding);
    assert.equal(await p.isVisible('#q-begin'), false);
    assert.equal((await read()).talk.length, 0);
    await walk('ArrowDown', () => S.mio.run.y > 449);
    await press();
    assert.equal((await read()).map, 'office');
    assert.match((await read()).talk[0][1], /電話/);
    await finishLines();
    await walk('ArrowUp', () => S.mio.run.y <= 354);
    await press();
    await press();
    assert.equal(await p.evaluate(() => Landline.sounding), false);
    const incoming = await read();
    assert.equal(incoming.dir, 2);
    assert.match(incoming.talk[0][0], /澪/);
    assert.match(incoming.talk.flat().join(''), /ひなた湯/);
    await shot('phone');
    await p.reload(); await resumeSave(p);
    await ready();
    assert.deepEqual((await read()).talk, incoming.talk);
    await finishLines();
    const after = await read();
    assert.equal(after.step, 'meet');
    assert.equal(after.map, 'office');
    assert.deepEqual([after.x, after.y], [incoming.x, incoming.y]);
    await shot('after');
    await p.reload(); await resumeSave(p);
    await ready();
    assert.equal((await read()).step, 'meet');
    await walk('ArrowDown', () => S.mio.run.y >= 449);
    await press();
    const door = await read();
    assert.equal(door.map, 'town');
    assert((await p.evaluate(() => dist(S.mio.run, Office.door))) < 40);
    await shot('street');
    await press('m');
    await shot('map');
    await press('m');
    await press();
    assert.equal((await read()).map, 'office');
    assert.equal((await read()).step, 'meet');
    await press();
    assert.equal((await read()).map, 'town');
    await walk('ArrowRight', () => S.mio.run.x >= 1031);
    await walk('ArrowDown', () => S.mio.run.y >= 532);
    await shot('stairs');
    await walk('ArrowDown', () => S.mio.run.y >= 753);
    const stairs = await read();
    await p.reload(); await resumeSave(p);
    await ready();
    assert.equal((await read()).map, 'town');
    assert(Math.abs((await read()).y - stairs.y) < 20);
    await walk('ArrowDown', () => S.mio.run.y >= 957);
    await walk('ArrowLeft', () => S.mio.run.x <= 880);
    await shot('arrival');
    assert((await read()).walked - door.walked > 875);
    assert.match(await p.innerText('#q-act'), /澪と話す/);
    await press();
    assert.match(await p.innerText('#q-msg'), /悠介君/);
    assert.match((await read()).talk.flat().join(''), /男湯.*女湯/);
    assert.equal((await read()).after, 'walkIn');
    assert.equal(await p.evaluate(()=>level()),1);
    await finishLines();
    assert.equal((await read()).step, 'walkIn');
    await press();
    await p.waitForFunction(() => S.mio.run.enterMs > 320);
    assert.equal((await read()).map, 'town');
    await shot('enter');
    await p.waitForFunction(() => S.mio.run.step === 'bath');
    assert.equal(await p.innerText('#q-quest'),'ひなた湯に入る');
    console.log('Keyboard: no early exit, mid-call reload, no teleport, re-entry, stairs, resume, meeting OK');
  } catch (e) {
    console.error(await read());
    await shot('failure');
    throw e;
  } finally {
    await p.close();
  }
  // A legacy save written before the first keypress starts at the new phone.
  const old = await browser.newPage({ viewport: { width: 850, height: 620 } });
  old.on('pageerror', (err) => failures.push(err.message));
  old.setDefaultTimeout(10000);
  await old.addInitScript(() => {
    const run = { kind: 'main', map: 'town', step: 'meet', x: 595, y: 958, walked: 0, talk: [] };
    localStorage.setItem('onsen:hinata:combat:5', JSON.stringify({
      v: 3, area: 0, x: 727, y: 610, stage: Array(30).fill(0), mio: { at: null, run },
    }));
  });
  await old.goto(game);
  await old.waitForFunction(() => typeof field !== 'undefined' && field?.player && S.mio.run?.step === 'ring');
  await old.click('#q-begin');
  while (await old.evaluate(()=>S.mio.run.talk.length)) await old.keyboard.press('a');
  const rect = await old.locator('#view canvas').boundingBox();
  const tap = (x, y) => old.mouse.click(rect.x + rect.width * x / 960, rect.y + rect.height * y / 536);
  await tap(480, 169);
  await old.waitForSelector('#q-msg', { state: 'visible' });
  while (await old.isVisible('#q-msg')) await old.click('#q-msg');
  await tap(584, 428);
  await old.waitForFunction(() => S.mio.run.map === 'town');
  await old.waitForTimeout(150);
  await tap(480, 179); // The office sign in the center of the horizontally scrolling field.
  await old.waitForFunction(() => S.mio.run.map === 'office');
  await old.keyboard.press('a');
  for (const [key, stop] of [
    ['ArrowLeft', () => S.mio.run.x <= 504],
    ['ArrowDown', () => S.mio.run.y >= 960],
    ['ArrowRight', () => S.mio.run.x >= 794],
  ]) {
    await old.keyboard.down(key);
    await old.waitForFunction(stop);
    await old.keyboard.up(key);
  }
  assert.match(await old.innerText('#q-act'), /澪と話す/);
  assert.equal(await old.evaluate(() => JSON.parse(localStorage.getItem('onsen:hinata:combat:5')).mio.run.map), 'town');
  console.log('Untouched old save, clickable signs, western staircase OK');
  await old.close();
  // The previous floor extended past both new side walls. Preserve each save
  // and let the player reach the exit from the nearest valid position.
  for (const story of [true, false]) {
    const edge = await browser.newPage();
    edge.setDefaultTimeout(10000);
    edge.on('pageerror', err => failures.push(err.message));
    await edge.addInitScript(story => {
      const run = story ? { kind:'main', map:'office', step:'meet', x:160, y:365,
        hp:32, max:32, dir:1, walked:320, talk:[], taken:[], beaten:[] } : null;
      localStorage.setItem('onsen:hinata:office:6', JSON.stringify({
        v:3, area:story ? 0 : 7, x:story ? 727 : 800, y:story ? 610 : 381,
        heroName:'旧管理室', stage:Array(30).fill(0), mio:{at:null, run},
      }));
    }, story);
    await edge.goto(game);
    await resumeSave(edge);
    await edge.waitForFunction(() => typeof field !== 'undefined' && field?.player);
    assert.deepEqual(await edge.evaluate(() => {
      const p = S.mio.run || S;
      return [S.heroName, p.x, p.y, Office.pass(p.x,p.y), field.player.sprite.displayHeight];
    }), ['旧管理室', story ? 248 : 712, story ? 365 : 381, true, 84]);
    const box = await edge.locator('#view canvas').boundingBox();
    await edge.mouse.click(box.x + box.width / 2, box.y + box.height * 460 / 536);
    await edge.waitForFunction(() => S.mio.run ? S.mio.run.map === 'town' : S.area === 0);
    await edge.close();
  }
  console.log('Old office saves on both sides recovered in story and free roam OK');
  // Before this revision a separate, mandatory bucket action followed the spout.
  for (const map of ['town', 'bath']) {
    const past = await browser.newPage();
    past.setDefaultTimeout(10000);
    past.on('pageerror', (err) => failures.push(err.message));
    await past.addInitScript((map) => {
      const run = {
        kind: 'main', map, x: map === 'town' ? 743 : 615, y: map === 'town' ? 966 : 222,
        step: 'bucket', walked: 1500, talk: [], taken: [], beaten: [], hp: 32, max: 32,
      };
      localStorage.setItem('onsen:hinata:combat:5', JSON.stringify({
        v: 3, area: 0, x: 727, y: 610, stage: Array(30).fill(0), mio: { at: null, run },
      }));
    }, map);
    await past.goto(game); await resumeSave(past);
    await past.waitForFunction(() => typeof field !== 'undefined' && field?.player && S.mio.run?.talk.length);
    for (let i = 0; i < 12 && await past.evaluate(() => S.mio.run.talk.length); i++)
      await past.keyboard.press('a');
    assert.equal(await past.evaluate(() => S.mio.run.step), map === 'bath' ? 'scream' : 'report');
    assert.equal(await past.evaluate(() => S.mio.run.map), map);
    assert(await past.evaluate(() => MioField.pass(S.mio.run.x, S.mio.run.y)));
    await past.close();
  }
  console.log('Legacy follow-up at the spout and in town OK');
  // Import a previous command-battle save during free roam. Test the map and both entrances.
  const f = await browser.newPage({ viewport: { width: 1000, height: 710 } });
  f.setDefaultTimeout(12000);
  f.on('pageerror', (err) => failures.push(err.message));
  await f.addInitScript(() => {
    localStorage.setItem('onsen:hinata:combat:5', JSON.stringify({
      v: 3, area: 0, x: 727, y: 610, stage: Array(30).fill(0), mio: { at: null, joined: true, fused: true },
    }));
  });
  await f.goto(game); await resumeSave(f);
  const here = (id) => f.waitForFunction((n) => typeof field !== 'undefined' && field?.player && !lock && S.area === n, id);
  async function checkOffice() {
    await here(7);
    // The raw 512 x 342 asset starts at a different origin from the playable room.
    assert.deepEqual(await f.evaluate(() => {
      const bg = field.layer.getChildren().find(obj => obj.texture?.getSourceImage() === Office.build());
      return bg && [bg.getTopLeft().x, bg.getTopLeft().y, bg.displayWidth, bg.displayHeight];
    }), [0, 0, 960, 536], 'free roam must display the same centered office as the story');
  }
  await here(0);
  async function map(label) {
    await f.keyboard.press('m');
    if (process.env.QA_DIR) await f.screenshot({ path: path.join(process.env.QA_DIR, 'map-' + label + '.png') });
    await f.locator('.map').getByRole('button', { name: label, exact: true }).click();
  }
  await map('管理室');
  await checkOffice();
  await f.reload(); await resumeSave(f);
  await checkOffice();
  assert.match(await f.innerText('#area'), /管理室/);
  await f.keyboard.press('h');
  assert.match(await f.innerText('#overlay'), /２号棟|2号棟/);
  await f.keyboard.press('s');
  await f.keyboard.press('a');
  await here(0);
  assert(await f.evaluate(() => dist(S, Office.door) < 40));
  await f.keyboard.press('a');
  await checkOffice();
  await map('２号棟');
  await here(2);
  assert.equal(await f.evaluate(() => residents.length), 30);
  assert.deepEqual(failures, []);
  console.log('Free roam: old save, map, office door, reload, building 2 lobby OK');
  await f.close();
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  try { await run(browser); } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });


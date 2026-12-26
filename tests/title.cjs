// Exercise the visible title buttons with real clicks and taps, without injecting a save.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;
async function check(browser, touch) {
  const p = await browser.newPage({hasTouch:touch,viewport:touch?{width:800,height:450}:{width:1280,height:800}});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8500);
  const button = name => p.getByRole('button', {name,exact:true});
  const click = name => touch ? button(name).tap() : button(name).click();
  const say = p.locator('#q-msg');
  const art = p.locator('.launch-art');
  const save = () => p.evaluate(()=>localStorage.getItem(saveKey));
  try {
    await p.goto(game);
    await art.waitFor();
    assert.equal(await button('最初から').count(),1);
    assert.equal(await p.locator('#controls').getByText('最初から').count(),0);
    await click('最初から');
    await say.waitFor();
    const first = await say.innerText();
    assert.match(first,/真ん中に温泉/);
    await say.click();
    await p.getByText(/一般にも開放/).waitFor();
    const second = await say.innerText();
    await p.reload();
    await art.waitFor();
    const record = await save();
    const rect = await art.boundingBox();
    const choice = await button('最初から').boundingBox();
    await click('最初から');
    await button('やめる').waitFor();
    assert.deepEqual(await art.boundingBox(),rect);
    assert.deepEqual(await button('やめる').boundingBox(),choice);
    await click('やめる');
    assert.equal(await save(),record);
    await click('つづきから');
    assert.equal(await say.innerText(),second);
    await p.keyboard.press('Space');
    await click('持ち物・記録');
    await click('タイトルへ');
    await click('つづきから');
    assert.equal(await p.locator('#status').isVisible(),false);
    assert.equal(await say.innerText(),second);
    await p.reload();
    await click('最初から');
    await click('記録を上書きして開始');
    await say.waitFor();
    assert.equal(await say.innerText(),first);
    assert.equal(JSON.parse(await save()).mio.run.talk.length,7);
    assert.deepEqual(errors,[]);
    console.log(touch?'touch':'mouse','one title button, start, resume, cancel, restart and save OK');
  } finally { await p.close(); }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try {await Promise.all([check(browser,false),check(browser,true)]);}
  finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

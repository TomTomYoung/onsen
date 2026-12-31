'use strict';
// Test each entry point before clicking anything. A board covered by a modal
// should fail even if the screenshots look identical.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const open=require('./open-game.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(22000);
    const errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().includes('scenario-board.js'))requests.push(r.url())});
    const portable=process.argv[2];
    const editor=pathToFileURL(resolve(portable||require.resolve('../scenario-editor.html'))).href;
    const ready=()=>page.waitForFunction(()=>document.querySelector('#se-info')?.textContent.includes('原稿'));
    async function checkPage(person,api){
      await ready();
      if(api)await page.waitForSelector('#api-list button');
      assert.equal(await page.locator('main#scenarioEditor').count(),1);
      assert.equal(await page.locator('dialog[open],#stage,#chapters,#se-close,#list').count(),0);
      assert.equal(await page.evaluate(()=>typeof ScenarioBoard+':'+typeof AkanePrologue),'undefined:undefined');
      assert.equal(await page.inputValue('#se-person'),String(person));
      assert.equal(await page.inputValue('#se-script'),await page.evaluate(k=>ScenarioDocument.original(k),person));
      assert.equal(await page.locator('#scenarioApi').count(),Number(api));
      assert.equal(await page.locator('#se-live').getAttribute('aria-pressed'),String(!api));
      assert.deepEqual(requests,[]);
    }
    await open(page,editor);
    await checkPage(1,false);
    assert.equal(await page.inputValue('#se-scene'),'0');
    assert.equal(await page.inputValue('#se-cue'),'0');
    await page.click('#se-api');
    await page.waitForSelector('#api-input');
    await page.focus('#api-input');
    await page.keyboard.press('Escape');
    await checkPage(1,false);
    await page.keyboard.press('Escape');
    await checkPage(1,false);
    console.log('Direct editor, API tab, Escape and first manuscript OK');
    if(!portable){
      await open(page,editor+'?person=30&scene=2#api');
      await checkPage(30,true);
      assert.equal(await page.inputValue('#se-scene'),'1');
      for(const tab of ['edit','api']){
        await page.goto('http://localhost:8173/scenario.html?person=3#'+tab);
        await page.waitForURL('**/scenario-editor.html?person=3#'+tab);
        await checkPage(3,tab==='api');
      }
      console.log('Direct API and old bookmarks preserve the selected heroine and skip the board');
      await open(page,pathToFileURL(require.resolve('../index.html')).href);
      await page.click('.ak-entry');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      const source=await page.evaluate(()=>JSON.stringify(localStorage));
      assert.equal(await page.locator('.ak-catalogue [data-cmd=inspect]').count(),0);
      await page.click('.ak-catalogue [data-cmd=editor]');
      await ready();
      assert.equal(await page.inputValue('#se-person'),'3');
      assert.equal(await page.locator('dialog#scenarioEditor[open]').count(),1);
      assert.equal(await page.locator('#scenarioApi').count(),0);
      await page.click('#se-api');
      await page.waitForSelector('#api-input');
      assert.equal(await page.inputValue('#se-person'),'3');
      assert.equal(await page.locator('#api-list button[data-op]').count(),33);
      assert.equal(await page.locator('#api-list button[data-action]').count(),3);
      await page.click('#se-close');
      await page.waitForSelector('#scenarioEditor',{state:'detached'});
      assert.ok(await page.isVisible('.ak-people [data-pick="2"].sel'));
      assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),source);
      assert.deepEqual(requests,[]);
      console.log('Catalogue → editor → API returns to the selected person with the save intact');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

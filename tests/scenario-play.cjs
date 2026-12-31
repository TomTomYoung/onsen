'use strict';
// Test the editor itself. Every run starts from unsaved text and uses the
// ordinary input handlers, result panel and continuation inside the iframe.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const path=require('node:path');
const {files}=require('../tools/scenario-export.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(20000);
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,360))});
    page.on('requestfailed',r=>{if(!r.failure()?.errorText?.includes('ABORTED'))console.error(r.url().slice(0,110))});
    await page.addInitScript(require('./regular-battle.cjs'));
    await page.addInitScript(()=>{localStorage.setItem('onsen:music:volume','0')});
    const url=process.argv[2]?pathToFileURL(path.resolve(process.argv[2])).href:
      pathToFileURL(require.resolve('../scenario-editor.html')).href+'#edit';
    // Use the browser's own asset loading. Intercepting hundreds of MB per
    // game with Playwright route.fulfill disables the shared HTTP cache.
    if(!process.argv[2]&&!process.env.EDITOR_URL)
      await page.addInitScript(text=>{if(parent===window)window.ON_SCENARIO=text},files());
    await page.goto(process.env.EDITOR_URL||url);
    await page.waitForSelector('#se-script');
    const saved=()=>page.evaluate(()=>JSON.stringify(localStorage)),before=await saved();
    const count=30;
    for(let k=1;k<=count;k++){
      await page.evaluate(async k=>{
        const sel=document.getElementById('se-person');sel.value=k;
        await sel.onchange({target:sel});
      },k);
      const data=await page.evaluate(k=>{
        const text=document.getElementById('se-script').value;
        const section=ScenarioBook.split(text).pages[0];
        const pos=section.offset+ScenarioDraft.parse(section.text,undefined,GameStory.settings).calls[0].end;
        const script=[
          "s.choice('試遊 "+k+"', [['別の道','testOther'],['進む','testGo','testPicked']]);",
          "s.label('testOther');",
          "s.say('確認','別の道を選んだ');",
          "s.jump('testEnd');",
          "s.label('testGo');",
          "s.record('testRead');",
          "s.jump('testTask','testPicked');",
          "s.say('確認','誤った選択肢');",
          "s.label('testTask');",
          "s.task('invitation');",
          "s.jump('testFight','dinner');",
          "s.say('確認','課題未達成');",
          "s.label('testFight');",
          "s.battle({id:'trial"+k+"',foes:[['worker','係員',32]],flags:{testWon:true}});",
          "s.jump('testAfter','testWon');",
          "s.say('確認','勝利フラグなし');",
          "s.label('testAfter');",
          "s.jump('testOK','testRead');",
          "s.say('確認','記録なし');",
          "s.label('testOK');",
          "s.say('確認','勝利後 "+k+"');",
          "s.label('testEnd');",
          "s.say('確認','合流 "+k+"');"
        ].join('\n  ');
        return {text:text.slice(0,pos)+'\n  '+script+text.slice(pos),pos:pos+6};
      },k);
      await page.locator('#se-script').evaluate((el,text)=>{
        el.value=text;el.setSelectionRange(0,0);el.dispatchEvent(new Event('input',{bubbles:true}));
      },data.text);
      await page.waitForFunction(()=>document.querySelector('#se-info').textContent.includes('編集中')||!document.querySelector('#se-error').hidden);
      assert.ok(await page.isHidden('#se-error'),await page.textContent('#se-error'));
      await page.locator('#se-script').evaluate((el,i)=>{el.setSelectionRange(i,i);el.click()},data.pos);
      await page.click('#se-trial');
      const game=await (await page.waitForSelector('#se-game')).contentFrame();
      await game.waitForSelector('.ak-actions button');
      assert.equal(await game.textContent('.ak-foot b'),'試遊 '+k);
      await game.click('.ak-actions button[data-pick="1"]');
      await game.click('[data-task="invitation"] button[data-pick="0"]');
      await game.waitForFunction(()=>fight?.episode?.id?.startsWith('trial'));
      await page.waitForFunction(()=>document.querySelector('#se-state').textContent==='通常戦闘');
      if(k===1){
        await page.keyboard.press('Space');
        await game.waitForFunction(()=>StatusMenu.open());
        await page.keyboard.press('Escape');
        await game.waitForFunction(()=>!StatusMenu.open());
      }
      assert.deepEqual(await game.evaluate(()=>[fight.episode.book,playBattle(false)]),[k,'trial'+k]);
      assert.equal(await game.evaluate(()=>fight.result),'won');
      await page.keyboard.press('a');
      await game.waitForFunction(k=>document.querySelector('.ak-text')?.textContent==='勝利後 '+k,k);
      await page.keyboard.press('z');
      await game.waitForFunction(k=>document.querySelector('.ak-text')?.textContent==='合流 '+k,k);
      await page.click('#se-live');
      assert.equal(await page.locator('#se-game').count(),0);
      assert.equal(await page.inputValue('#se-script'),data.text);
      assert.equal(await saved(),before);
      assert.deepEqual(errors,[]);
      console.log('OK',k);
    }
    console.log(count+' editors: edited choices, flags, tasks, standard combat, result, branch, merge, save isolation OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


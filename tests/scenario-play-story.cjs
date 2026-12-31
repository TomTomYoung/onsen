'use strict';
// Exercise shipped scripts as well as commands added by the author.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:840}});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,300))});
    p.setDefaultTimeout(22000);
    await p.addInitScript(require('./regular-battle.cjs'));
    await p.addInitScript(()=>localStorage.setItem('onsen:music:volume','0'));
    const href=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../scenario-editor.html'))).href;
    await require('./open-game.cjs')(p,href+'#edit');
    const ready=()=>p.waitForFunction(()=>document.querySelector('#se-info')?.textContent.includes('命令'));
    await ready();
    const saved=()=>p.evaluate(()=>JSON.stringify(localStorage)),before=await saved();
    const game=async()=> (await p.waitForSelector('#se-game')).contentFrame();
    const live=()=>p.click('#se-live');
    async function person(k){
      await p.evaluate(async k=>{
        const s=document.querySelector('#se-person');s.value=k;await s.onchange({target:s});
      },k);
      await ready();
    }
    async function from(text){
      await p.locator('#se-script').evaluate((el,text)=>{
        const at=el.value.indexOf(text);
        if(at<0)throw Error('Missing '+text);
        el.setSelectionRange(at,at);el.click();
      },text);
      await p.click('#se-trial');
      return game();
    }
    const fight=async(id,f)=>{
      await f.waitForFunction(id=>typeof fight!=='undefined'&&fight?.episode?.id===id,id);
      assert.equal(await f.locator('.cb-options').isVisible(),false);
      assert.equal(await f.evaluate(()=>playBattle(false)),id);
      await f.waitForSelector('.score[data-outcome=won]');
      await p.keyboard.press('a');
    };
    // Direct seek from the editor. Restore the cast, fight, then play both
    // guards' exit on the same timeline and continue to the next line.
    await person(2);
    const a=await from("s.battle('rescue'");
    await fight('2.rescue',a);
    await a.waitForFunction(()=>document.querySelector('.ak-text')?.textContent==='くっ、覚えてやがれ！');
    await p.keyboard.press('z');
    await a.waitForFunction(()=>document.querySelector('.ak-text')?.textContent.includes('なんだったんだ'));
    await live();
    console.log('Akane: rescue, victory, threat, retreat and next line OK');
    await person(30);
    for(let pick=0;pick<2;pick++){
      const f=await from("s.choice('凛と一緒に聞きに行く'");
      await f.click('.ak-actions [data-pick="'+pick+'"]');
      await p.waitForFunction(k=>document.querySelector('#se-scene').value===String(k),16+pick);
      assert.ok((await p.textContent('#se-place')).includes(pick?'自販機':'惣菜屋'));
      await live();
    }
    console.log('Madoka: both chapter targets OK');
    await person(1);
    const first=await from("s.choice('澪にどう答える？'");
    await first.click('.ak-actions [data-pick="1"]');
    await first.waitForFunction(()=>document.querySelector('.ak-text')?.textContent.includes('劇団の旗'));
    await live();
    // Mio's four duels are regular field encounters, not episode battles.
    await p.click('#se-trial');
    for(const [i,key] of ['slime','giant','tanuki','invader'].entries()){
      await p.selectOption('#se-fights',{index:i+1});
      const f=await game();
      const nested=await (await f.waitForSelector('.ak-play iframe')).contentFrame();
      await nested.waitForFunction(()=>!!globalThis.document.querySelector('#combat:not([hidden])')&&typeof fight!=='undefined'&&!!fight);
      assert.equal(await nested.evaluate(()=>EventPlay.current.key),key);
      if(key==='giant')assert.equal(await nested.evaluate(()=>S.mio.run.dry),true);
      const result=await nested.evaluate(()=>{
        const d=fight,h=d.units[0];
        for(let i=0;i<1200&&!d.result;i++){
          const e=Battle.enemies()[0];
          if(e&&!h.queue&&!d.action){
            if(!h.path?.length)Battle.point(e.x,e.y-24);
            if(h.hp<=14&&d.drink)Battle.input('f');
            else if(dist(h,e)<175)Battle.input(h.mp>=3?'d':'a');
          }
          Battle.tick(100);
        }
        return [d.result,d.name,h.hp,d.hp,d.notice];
      });
      assert.equal(result[0],'won',key+' '+JSON.stringify(result));
      await nested.click('.cb-options button[data-choice="0"]');
      await f.waitForSelector('.ak-play',{state:'detached'});
      await p.waitForFunction(()=>document.querySelector('#se-state').textContent!=='通常戦闘');
      console.log('Mio: '+key+' victory and continuation OK');
    }
    await live();
    // No unprinted continuation after the final API instruction.
    await person(3);
    const input=await p.inputValue('#se-script');
    await p.click('#se-api');await p.waitForSelector('#si-body');
    await p.selectOption('#si-op','battle');
    await p.click('#si-play');
    const example=await game();
    await fight('practice',example);
    await p.waitForFunction(()=>document.querySelector('.api-trial p')?.textContent.includes('最後まで'));
    assert.deepEqual(await example.evaluate(()=>ON_TRIAL.api.steps.map(s=>s.op)),['cut','battle']);
    await p.click('#se-live');
    await ready();
    assert.equal(await p.inputValue('#se-script'),input);
    assert.equal(await saved(),before);
    assert.deepEqual(errors,[]);
    console.log('API trial, return to script and save isolation OK');
    if(process.argv[2])return;
    // Open the editor from a *running* theatre. The battle must never replace
    // its parent game or advance the line behind the editor.
    await require('./open-game.cjs')(p,pathToFileURL(require.resolve('../index.html')).href);
    await p.click('.ak-entry');
    await p.click('.ak-people [data-pick="2"]');
    await p.click('.ak-grid [data-pick="0"]');
    await p.waitForSelector('#akane .ak-text');
    const state=()=>p.evaluate(()=>[document.querySelector('#akane .ak-text').textContent,
      JSON.stringify(S),JSON.stringify(localStorage)]);
    const original=await state();
    await p.keyboard.press('i');await ready();
    await p.click('#se-trial');
    await p.selectOption('#se-fights',{index:1});
    const embedded=await game();
    await fight('3.1',embedded);
    await embedded.waitForFunction(()=>Akane.open()&&!fight);
    await p.click('#se-close');
    await p.waitForSelector('#scenarioEditor',{state:'detached'});
    assert.deepEqual(await state(),original);
    assert.deepEqual(errors,[]);
    console.log('Game editor: original line, state and save preserved after combat');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


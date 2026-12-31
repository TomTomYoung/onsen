'use strict';
// Start the real game with edited text files. These are not rendering mocks.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {files,project}=require('../tools/scenario-export.cjs');
(async()=>{
  const input=files(),{ScenarioBook,ScenarioDraft}=project(input);
  for(const [n,name] of JSON.parse(input['common.json']).files.entries()){
    const k=n+1,raw=input[name];
    const page=ScenarioBook.split(raw).pages[0];
    const end=page.offset+ScenarioDraft.parse(page.text).calls[0].end;
    input[name]=raw.slice(0,end)+
      (k===1?"\n  s.face('mioLook','hero','right',180);":"")+
      "\n  s.enter('entryTest','testResident',[762,355,-112,'w"+k+"'],100);"+
      "\n  s.walk('walkTest','testResident',{to:[680,355],ms:330});"+
      "\n  s.face('faceTest','testResident','left',100);"+
      "\n  s.record('testSeen');"+
      "\n  s.jump('testTarget','testSeen');"+
      "\n  s.say('wrongTest','testResident','分岐失敗');"+
      "\n  s.label('testTarget');"+
      "\n  s.say('sayTest','testResident','動作確認 "+k+"');"+
      "\n  s.emote('testResident','joy');"+
      "\n  s.choice('agreeTest','進めますか？','進む','agreed');"+
      "\n  s.task('invitation');"+
      "\n  s.enter('enemyTest','visitor',[838,335,-112,'worker'],100);"+
      "\n  s.battle('battleTest',{id:'testFight',foes:[['worker','係員','visitor']],flags:{cleared:true}});"+
      "\n  s.exit('enemyOut','visitor',120);"+
      "\n  s.exit('exitTest','testResident',120);"+raw.slice(end);
  }
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
    await page.addInitScript(require('./regular-battle.cjs'));
    await page.addInitScript(input=>{window.ON_SCENARIO=input;localStorage.setItem('onsen:music:volume','0')},input);
    page.setDefaultTimeout(12000);
    await require('./open-game.cjs')(page,pathToFileURL(require.resolve('../index.html')).href);
    await page.click('#q-begin');
    const line=k=>page.waitForFunction(n=>document.querySelector('#akane .ak-text')?.textContent==='動作確認 '+n,k);
    async function challenge(k){
      await page.keyboard.press('z');
      await page.click('#akane .ak-actions [data-pick="0"]');
      await page.click('#akane [data-task="invitation"] [data-pick="0"]');
      await page.waitForFunction(()=>fight?.episode?.id==='testFight');
      assert.deepEqual(await page.evaluate(k=>{
        const state=k===1?S.mio.performance:(k===2?S.akane:S.episodes[k]).run;
        return [state.flags.agreed,state.flags.dinner,fight.episode.book,playBattle()];
      },k),[true,true,k,'testFight']);
    }
    await page.keyboard.press('z');
    await line(1);
    await challenge(1);
    await page.waitForFunction(()=>!Akane.open()&&S.mio.run.talk.length===6);
    assert.equal(await page.evaluate(()=>S.mio.scriptFlags.testSeen&&S.mio.scriptFlags.cleared),true);
    for(let k=2;k<=30;k++){
      await page.evaluate(k=>{
        const run={ch:0,pos:0,version:k===2?10:7,flags:{},frame:{cast:{},cam:[480,259,1]}};
        S.mio=Mio.fresh(true);S.mio.morning=true;S.rate=0;
        S.stage[k-1]=3;
        if(k===2){S.akane={run};Akane.option()[1]()}
        else{(S.episodes??={})[k]={run};Akane.episodeOption(k)[1]()}
      },k);
      await line(k);
      const result=await page.evaluate(k=>{
        const state=(k===2?S.akane:S.episodes[k]).run;
        const {x,k:rig}=state.frame.cast.testResident;
        return [x,rig,state.flags.testSeen,GameStory.scenes(k)[0].steps[state.pos].emotion.kind];
      },k);
      assert.deepEqual(result,[680,'w'+k,true,'joy']);
      await challenge(k);
      await page.waitForFunction(k=>{
        const run=(k===2?S.akane:S.episodes[k])?.run;
        return run?.flags.cleared&&!run.frame.cast.testResident&&!document.querySelector('#akane .ak-text')?.textContent.startsWith('動作確認');
      },k).catch(async err=>{console.error(k,await page.locator('#akane').innerText());throw err});
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>!Akane.open());
    }
    assert.deepEqual(errors,[]);
    console.log('30 live chapters with injected entry, walk, facing, record, jump, speech, emote, choice, task, regular battle, victory and exit. Mio field resumed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

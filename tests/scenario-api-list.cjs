'use strict';
// Drive the visible command buttons, including unused commands. Check that
// running or correcting a sample cannot replace the manuscript.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {files}=require('../tools/scenario-export.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,280))});
    p.setDefaultTimeout(18000);
    await p.addInitScript(require('./regular-battle.cjs'));
    const standalone=process.argv[2];
    if(!standalone&&!process.env.EDITOR_URL)await p.addInitScript(text=>{
      if(parent===window)window.ON_SCENARIO=text;
    },files());
    await p.goto(standalone?pathToFileURL(path.resolve(standalone)).href+'#api':
      (process.env.EDITOR_URL||pathToFileURL(require.resolve('../scenario-editor.html')).href)+'#api');
    const btn=op=>'#api-list button[data-op="'+op+'"]';
    await p.waitForSelector(btn('walk'));
    const saved=()=>p.evaluate(()=>JSON.stringify(localStorage)),before=await saved();
    const fit=()=>p.evaluate(()=>['scenarioEditor','se-catalogue','api-list'].every(id=>{
      const el=document.getElementById(id);
      return el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight;
    }));
    assert.ok(await fit(),'entire list visible');
    const run=async op=>{
      await p.click(btn(op));
      const frame=await (await p.waitForSelector('#se-game')).contentFrame();
      await frame.waitForFunction(()=>window.ON_TRIAL&&typeof Akane!=='undefined');
      return frame;
    };
    const source=await p.inputValue('#se-script');
    // Navigate the two alternatives from the same list button.
    const a=await run('choice');
    await a.click('.ak-actions [data-pick="0"]');
    await p.waitForFunction(()=>document.querySelector('.api-trial p')?.textContent.includes('最後まで'));
    const b=await run('choice');
    await b.click('.ak-actions [data-pick="1"]');
    await p.waitForFunction(()=>document.querySelector('.api-trial p')?.textContent.includes('最後まで'));
    const c=await run('task');
    await c.click('.ak-actions [data-pick="0"]');
    const d=await run('battle');
    await d.waitForFunction(()=>typeof fight!=='undefined'&&fight?.episode?.id==='practice');
    assert.equal(await d.evaluate(()=>playBattle(false)),'practice');
    await d.waitForSelector('.score[data-outcome=won]');
    await p.keyboard.press('a');
    await p.waitForFunction(()=>document.querySelector('.api-trial p')?.textContent.includes('最後まで'));
    assert.deepEqual(await d.evaluate(()=>ON_TRIAL.api.steps.map(s=>s.op)),['cut','battle']);
    await p.click(btn('walk'));
    assert.equal(await p.locator('#se-game').count(),0);
    assert.equal(await p.inputValue('#se-script'),source);
    assert.equal(await saved(),before);
    console.log('Choice, task, normal victory, end of input and script isolation OK');
    await p.fill('#api-find','歩く');
    assert.equal(await p.locator('#api-list button:visible').count(),1);
    await p.fill('#api-find','');
    await p.fill('#api-input',(await p.inputValue('#api-input')).replace('520','495'));
    await p.press('#api-input','Control+Enter');
    assert.match(await p.textContent('#si-summary'),/495/);
    await p.fill('#api-input','window.invalid=true;');
    await p.click('#api-run');
    assert.ok(await p.isVisible('#api-message.error'));
    assert.equal(await p.evaluate(()=>window.invalid),undefined);
    await p.click('#api-reset');
    assert.match(await p.inputValue('#api-input'),/520/);
    for(const [op,n] of [['face',4],['emote',12],['act',3],['pose',14]]){
      await p.click(btn(op));
      const values=op==='emote'?
        await p.locator('#api-list [data-effect=emote]').evaluateAll(nodes=>nodes.map(n=>n.dataset.kind)):
        await p.locator('#api-variant option').evaluateAll(nodes=>nodes.map(n=>n.value));
      assert.equal(values.length,n);
      for(const v of values){
        if(op==='emote')await p.click('#api-list [data-effect=emote][data-kind="'+v+'"]');
        else await p.selectOption('#api-variant',v);
        assert.equal(await p.textContent('#api-message'),'実行しました',op+' '+v);
        assert.ok((await p.inputValue('#api-input')).includes('"'+v+'"'));
      }
    }
    console.log('33 direction, emotion, combat and pose variants OK');
    for(let k=1;k<=30;k++){
      await p.evaluate(async k=>{
        const s=document.querySelector('#se-person');s.value=k;await s.onchange({target:s});
      },k);
      await p.waitForSelector(btn('walk'));
      await p.evaluate(k=>{
        const el=id=>document.getElementById(id);
        const buttons=[...el('api-list').querySelectorAll('button[data-op]')],ops=Scenario.commands;
        if(buttons.length!==ops.length||!ops.every(op=>buttons.some(b=>b.dataset.op===op)))
          throw Error('Missing API '+k);
        const raw=el('se-script').value;
        el('api-unused').click();
        if(el('api-list').querySelector('[data-action]:not([data-op]):not([hidden])'))throw Error('Shortcut in unused commands');
        for(const b of buttons){
          const op=b.dataset.op;
          if(b.hidden!==raw.includes('s.'+op+'('))throw Error('Usage filter '+k+' '+op);
        }
        el('api-unused').click();
        for(const b of buttons){
          const op=b.dataset.op;
          if(['battle','choice','task'].includes(op))continue;
          b.click();
          if(!el('api-input').value.includes('s.'+op+'(')||!el('si-origin').textContent.includes(residents[k-1].name)||
            el('api-message').classList.contains('error'))
            throw Error(k+' '+op+' '+el('api-message').textContent);
        }
        if(raw!==el('se-script').value)throw Error('Modified manuscript '+k);
      },k);
      if(process.env.API_ALL){
        for(const op of ['choice','task','battle']){
          const frame=await run(op);
          await frame.waitForFunction(([op,k])=>window.ON_TRIAL.person===k&&
            (op==='battle'?typeof fight!=='undefined'&&fight?.episode?.id==='practice':
              !!document.querySelector('.ak-actions [data-pick]')),[op,k]);
          if(op==='battle'){
            assert.equal(await frame.evaluate(()=>playBattle(false)),'practice');
            await frame.waitForSelector('.score[data-outcome=won]');
            await p.keyboard.press('a');
            await p.waitForFunction(()=>document.querySelector('.api-trial p')?.textContent.includes('最後まで'));
          }else await frame.click('.ak-actions [data-pick="0"]');
        }
        await p.click(btn('walk'));
        console.log('Direct choices, tasks and victory '+k+' OK');
      }
    }
    console.log('30 heroines × 33 buttons, usage filters, 900 direct previews OK');
    await p.setViewportSize({width:375,height:812});
    await p.click(btn('say'));
    await p.click('#api-run');
    assert.ok(await p.evaluate(()=>document.getElementById('scenarioEditor').scrollWidth<=innerWidth));
    await p.click('#se-live');
    assert.ok(await p.isVisible('#se-script'));
    assert.equal(await saved(),before);
    assert.deepEqual(errors,[]);
    console.log('Mobile, switch back, save isolation OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

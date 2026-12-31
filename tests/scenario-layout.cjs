'use strict';
// Measure visible boxes rather than backing-buffer sizes. Captions change
// the canvas pixel height but must never shift the stage or transport.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
    const file=path.resolve(process.argv[2]||require.resolve('../scenario-editor.html'));
    await require('./open-game.cjs')(p,pathToFileURL(file).href+'#api');
    const ready=()=>p.waitForSelector('#api-list button');
    await ready();
    const areas=['#scenarioEditor','.se-left','#se-split','#si-screen','#si-time',
      '#se-catalogue','#api-list','#api-split','.api-console','#api-input','#api-run'];
    const bounds=()=>p.evaluate(selectors=>Object.fromEntries(selectors.map(s=>{
      const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
      return [s,[x,y,width,height].map(n=>Math.round(n))];
    })),areas);
    async function stable(ref,action){
      const next=await bounds();
      for(const s of areas)assert.deepEqual(next[s],ref[s],action+' shifted '+s);
    }
    async function drag(selector,dx,dy){
      const r=await p.locator(selector).boundingBox();
      const x=r.x+r.width/2,y=r.y+r.height/2;
      await p.mouse.move(x,y);
      await p.mouse.down();
      await p.mouse.move(x+dx,y+dy,{steps:5});
      await p.mouse.up();
    }
    async function commands(ref){
      for(const key of ['idle','emotion','emote']){
        await p.click('#api-list [data-action="'+key+'"]');
        await stable(ref,key);
        assert.ok(await p.isVisible('#api-actor')&&await p.isHidden('#api-variant'));
        const last=p.locator('#api-list [data-effect="'+key+'"]:visible').last();
        await last.click();
        await stable(ref,'button '+key);
        assert.equal(await last.getAttribute('aria-pressed'),'true');
        assert.ok(await p.locator('#api-list [data-kind]:visible').evaluateAll(nodes=>
          nodes.every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)),'button label clipped');
      }
      const ops=await p.locator('#si-op option').evaluateAll(list=>list.map(el=>el.value));
      assert.equal(ops.length,33);
      for(const op of ops){
        await p.selectOption('#si-op',op);
        await stable(ref,'s.'+op);
        assert.equal(await p.locator('#api-message.error').count(),0,op);
      }
    }
    async function trial(ref){
      await p.click('#api-list [data-op="choice"]');
      const frame=await p.waitForSelector('#se-game');
      const box=await frame.boundingBox();
      assert.deepEqual([box.x,box.y,box.width,box.height].map(n=>Math.round(n)),ref['#si-screen']);
      const next=await bounds();
      for(const s of ['#se-catalogue','#api-list','#api-input','#api-run'])
        assert.deepEqual(next[s],ref[s],'choice shifted '+s);
      await p.click('.api-trial button');
      await stable(ref,'return from choice');
    }
    async function edit(ref){
      await p.selectOption('#si-op','pose');
      const raw=await p.inputValue('#api-input');
      await p.fill('#api-input',raw+'\n// 長い入力'.repeat(60));
      assert.ok(await p.locator('#api-input').evaluate(el=>el.scrollHeight>el.clientHeight));
      await stable(ref,'typing');
      await p.click('#api-run');
      await stable(ref,'run');
      await p.fill('#api-input','s.pose(');
      await p.click('#api-run');
      await p.waitForSelector('#api-message.error');
      await stable(ref,'error');
      await p.click('#api-reset');
      await p.fill('#api-find','s.pose');
      assert.equal(await p.locator('#api-list button:visible').count(),1);
      await stable(ref,'search');
      await p.fill('#api-find','');
      await p.click('#api-unused');
      await stable(ref,'unused');
      await p.click('#api-unused');
    }
    assert.ok(await p.isHidden('#se-scene')&&await p.isHidden('#se-open'));
    const original=await bounds();
    await drag('#se-split',64,0);
    await drag('#api-split',0,-60);
    const chosen=await bounds();
    assert.ok(Math.abs(chosen['.se-left'][2]-original['.se-left'][2]-64)<=1);
    assert.ok(Math.abs(chosen['#api-input'][3]-original['#api-input'][3]-60)<=1);
    await commands(chosen);
    await edit(chosen);
    await trial(chosen);
    await p.evaluate(async()=>{
      const e=document.querySelector('#se-person');e.value='3';await e.onchange({target:e});
    });
    await ready();
    await stable(chosen,'cast');
    await p.click('#se-live');
    assert.equal(Math.round((await p.locator('.se-left').boundingBox()).width),chosen['.se-left'][2]);
    await p.click('#se-api');
    await ready();
    await stable(chosen,'mode');
    await p.locator('#api-split').press('ArrowUp');
    assert.ok((await bounds())['#api-input'][3]>chosen['#api-input'][3]);
    await p.locator('#api-split').press('Enter');
    await p.dblclick('#se-split');
    await stable(original,'reset');
    for(const [width,height] of [[1659,850],[1280,720],[970,640],[375,812],[320,658]]){
      await p.setViewportSize({width,height});
      const ref=await bounds();
      if(width===375){
        await drag('#se-split',0,-32);
        const stacked=await bounds();
        assert.ok(Math.abs(stacked['.se-left'][3]-ref['.se-left'][3]+32)<=1);
        await drag('#api-split',0,-36);
        const mobile=await bounds();
        assert.ok(Math.abs(mobile['#api-input'][3]-stacked['#api-input'][3]-36)<=1);
        await edit(mobile);
        await trial(mobile);
        await p.locator('#se-split').press('Enter');
        await p.locator('#api-split').press('Enter');
        await stable(ref,'mobile reset');
      }
      await commands(ref);
      assert.ok(await p.evaluate(()=>['#scenarioEditor','.se-top','.si-bar','#si-body','#se-catalogue','#api-list','.api-console'].every(s=>{
        const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1;
      })),width+' horizontal overflow');
      console.log(width+'×'+height+' all 33 commands stable');
    }
    assert.deepEqual(errors,[]);
    console.log('Manual resizing, editing, errors, filtering, cast, tabs and reset OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

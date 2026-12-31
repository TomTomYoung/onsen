'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const local=name=>pathToFileURL(path.resolve(__dirname,'..',name)).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1160,height:780}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(20000);
    const value=id=>p.locator('#si-'+id).textContent();
    const filter=op=>p.selectOption('#si-op',op);
    const ready=()=>p.waitForSelector('#scenarioApi[open] #si-body');
    const close=async()=>{
      await p.keyboard.press('Escape');
      await p.waitForSelector('#scenarioApi',{state:'detached'});
    };
    const checkHeader=async()=>{
      assert.ok(await p.evaluate(()=>{
        const h=document.querySelector('.ak-list header');
        const frame=document.querySelector('#akane').getBoundingClientRect();
        const limit=document.querySelector('.ak-grid').getBoundingClientRect().top;
        return [...h.querySelectorAll('button,a')].every(el=>{
          const r=el.getBoundingClientRect();
          return r.top>=frame.top-1&&r.bottom<=limit+1&&r.right<=frame.right+1&&
            el.scrollWidth<=el.clientWidth+1;
        });
      }),'header elements stay above scene grid');
    };
    await require('./open-game.cjs')(p,local('index.html'));
    await p.click('.ak-entry');
    await checkHeader();
    const saved=await p.evaluate(()=>JSON.stringify(localStorage));
    await p.click('.ak-catalogue [data-cmd=editor]');
    await p.waitForFunction(()=>document.querySelector('#se-info')?.textContent.includes('原稿'));
    await p.click('#se-api');
    await ready();
    assert.equal(await value('method'),'s.walk');
    assert.match(await value('code'),/approach/);
    await p.click('#si-after');
    await p.click('#si-before');
    await p.click('#si-forwardframe');
    assert.ok(Number(await p.inputValue('#si-time'))>0);
    assert.match(await value('phase'),/歩行.*2 \/ 4/);
    await p.click('#si-backframe');
    assert.equal(await p.inputValue('#si-time'),'0');
    await p.selectOption('#si-rate','0.25');
    await filter('stepBack');
    assert.equal(await value('method'),'s.stepBack');
    assert.match(await value('code'),/back/);
    await p.click('#si-before');
    assert.equal(await value('state'),'命令の直前');
    await p.click('#si-play');
    await p.waitForFunction(()=>Number(document.getElementById('si-time').value)>0);
    await p.click('#si-after');
    assert.equal(await p.inputValue('#si-time'),'1000');
    await p.click('#si-prev');
    assert.equal(await value('method'),'s.cut');
    await p.click('#si-next');
    assert.equal(await value('method'),'s.stepBack');
    assert.equal(await p.locator('#si-op option').count(),33);
    for(const op of ['offer','receive','open','visit','choice','task','battle','pose']){
      await filter(op);
      assert.equal(await value('method'),'s.'+op);
      const source=await p.inputValue('#api-input');
      assert.ok(source.endsWith(');'));
      assert.ok(source.includes(await value('code')));
      if(op==='offer')assert.doesNotMatch(source,/s\.receive/);
      if(op==='receive')assert.ok(source.indexOf('s.offer(')<source.indexOf('s.receive('));
      if(op==='battle')assert.doesNotMatch(source,/s\.say|s\.exit/);
    }
    await p.selectOption('#api-actor','child');
    await p.click('#si-before');await p.click('#si-forwardframe');
    assert.match(await value('phase'),/麦.*地面を調べる.*2 \/ 4/);
    await filter('walk');
    assert.equal(await p.locator('#api-actor option').count(),75);
    for(const op of ['walk','run']){
      await filter(op);
      const bad=await p.evaluate(()=>{
        const a=document.querySelector('#api-actor'),errors=[];
        for(const id of [...a.options].map(opt=>opt.value)){
          a.value=id;a.onchange();
          const msg=document.getElementById('api-message');
          if(msg.classList.contains('error'))errors.push([id,msg.textContent]);
        }
        return errors;
      });
      assert.deepEqual(bad,[]);
    }
    await close();
    await p.click('.ak-people [data-pick="1"]');
    await checkHeader();
    assert.ok(await p.isVisible('.ak-list [data-cmd=inspect]'));
    await p.click('.ak-grid [data-pick="0"]');
    await p.waitForSelector('#akane .ak-text');
    assert.equal(await p.locator('.ak-text').textContent(),'キャーッ！！');
    await p.keyboard.press('i');await ready();
    assert.equal(await value('method'),'s.voice');
    assert.match(await value('code'),/s\.voice/);
    await filter('walk');await p.click('#si-prev');
    await p.click('#se-close');await p.waitForSelector('#scenarioApi',{state:'detached'});
    assert.equal(await p.locator('.ak-text').textContent(),'キャーッ！！');
    await p.keyboard.press('a');
    assert.equal(await p.locator('.ak-text').textContent(),'なんだ！？');
    assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),saved);
    await require('./open-game.cjs')(p,process.argv[2]?local(process.argv[2])+'#api':local('scenario.html'));
    await p.setViewportSize({width:375,height:800});
    if(!process.argv[2])await p.click('#inspect');
    await ready();
    if(!process.argv[2])assert.match(await value('code'),/s\.voice/);
    await filter('open');
    assert.ok(await p.evaluate(()=>document.querySelector('#scenarioApi').scrollWidth<=window.innerWidth));
    await close();
    if(process.argv[2]){
      assert.ok(await p.isVisible('main#scenarioEditor #se-script'));
      assert.equal(await p.locator('#stage').count(),0);
    }else{
      await p.click('#next');
      assert.match(await p.textContent('#count'),/02 \/ 16/);
    }
    assert.deepEqual(errors,[]);
    console.log('33 APIs, visible dependencies, walking/running, return and mobile OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

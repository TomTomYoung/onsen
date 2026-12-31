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
    p.setDefaultTimeout(90000);
    const value=id=>p.locator('#si-'+id).textContent();
    // The operation selector opens the isolated example. Explicitly pick
    // manuscript row zero to test the authored scene with all its actors.
    const filter=async op=>{
      await p.selectOption('#si-op',op);
      assert.match(await value('origin'),/全命令の用例/);
      await p.selectOption('#si-cue',{index:0});
    };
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
          return r.top>=frame.top-1&&r.bottom<=limit+1&&r.right<=frame.right+1;
        });
      }),'header elements stay above scene grid');
    };
    await require('./open-game.cjs')(p,local('index.html'));
    await p.click('.ak-entry');
    await checkHeader();
    const saved=await p.evaluate(()=>JSON.stringify(localStorage));
    await p.click('[data-cmd=inspect]');
    await ready();
    assert.equal(await value('method'),'s.walk');
    assert.match(await value('code'),/approach/);
    await p.click('#si-loop');
    await p.click('#si-before');
    await p.click('#si-forwardframe');
    assert.ok(Number(await p.inputValue('#si-time'))>0);
    assert.match(await value('phase'),/原画 8 \/ 8/);
    await p.click('#si-backframe');
    assert.equal(await p.inputValue('#si-time'),'0');
    await p.selectOption('#si-rate','0.25');
    await p.click('#si-picks [data-cue="stepAside"]');
    assert.equal(await value('method'),'s.stepBack');
    assert.match(await value('code'),/stepAside/);
    await p.click('#si-before');
    assert.equal(await value('state'),'命令の直前');
    await p.click('#si-play');
    await p.waitForFunction(()=>Number(document.getElementById('si-time').value)>0);
    await p.click('#si-after');
    assert.equal(await p.inputValue('#si-time'),'1000');
    await p.keyboard.press('ArrowRight');
    assert.match(await value('code'),/runToMother/);
    await p.click('#si-picks [data-cue="flee"]');
    assert.equal(await value('method'),'s.run');
    assert.match(await value('summary'),/戦闘員2人.*同時に走ります/);
    assert.match(await value('code'),/alongside/);
    assert.equal(await p.locator('#si-op option').count(),34);
    const stats=await p.evaluate(()=>{
      const sel=document.getElementById('si-cue');
      const total=sel.options.length,ops=new Set();
      const fire=target=>target.dispatchEvent(new Event('change'));
      const all=AkanePrologue.flatMap(scene=>Scenario.calls(scene));
      for(let i=0;i<total;i++){
        sel.selectedIndex=i;fire(sel);
        const text=id=>document.getElementById('si-'+id).textContent;
        const op=text('method').slice(2);
        ops.add(op);
        if(i<all.length&&(op!==all[i].op||!text('code').includes(JSON.stringify(all[i].args[0]))))
          throw Error('wrong author call at '+i);
        for(const id of ['code','summary','diff','args','origin']){
          if(!text(id)||/undefined|NaN/.test(text(id)))throw Error(i+' '+id+' '+text(id));
        }
        for(const id of ['before','after'])document.getElementById('si-'+id).click();
      }
      const demos=[...sel.options].filter(o=>o.parentElement.label.includes('全命令の用例'));
      if(!Scenario.commands.every(op=>demos.filter(o=>o.textContent.includes('s.'+op+'　')).length===1))
        throw Error('Expected one isolated example per command');
      return {total,source:all.length,ops:ops.size};
    });
    assert.deepEqual(stats,{total:297,source:242,ops:33});
    assert.equal(await p.locator('#si-person option').count(),31);
    await p.selectOption('#si-action','contact');
    await p.selectOption('#si-person','30');
    assert.equal(await value('method'),'s.strike');
    assert.match(await value('origin'),/黒田/);
    await p.selectOption('#si-action','runUp');
    assert.equal(await value('method'),'s.run');
    const moods=p.locator('#si-moods button');
    assert.equal(await moods.count(),12);
    for(let i=0;i<12;i++){
      const b=moods.nth(i);
      await b.click();
      assert.equal(await b.getAttribute('aria-pressed'),'true');
      assert.ok((await value('summary')).includes(await b.textContent()));
      assert.equal(await p.locator('#si-cue option').count(),13);
    }
    await p.click('#si-moods [data-mood="surprise"]');
    assert.equal(await value('method'),'s.emote');
    assert.match(await value('summary'),/驚き/);
    await filter('offer');assert.match(await value('diff'),/男（悠介に提示）/);
    await filter('receive');assert.match(await value('diff'),/男（悠介に提示）→悠介/);
    await filter('open');assert.match(await value('diff'),/射的の封筒集金袋の中→悠介/);
    await filter('visit');await p.click('#si-after');assert.equal(await value('state'),'到着後の場面');
    await filter('battle');assert.equal(await p.locator('#si-rounds button').count(),0);
    assert.match(await value('diff'),/戦闘員Ａ・戦闘員Ｂ/);
    await filter('choice');assert.match(await value('diff'),/refundShooting/);
    await filter('pause');assert.match(await value('origin'),/練習用/);
    await filter('pose');assert.match(await value('diff'),/物を取り出す/);
    assert.match(await value('code'),/takeOut/);
    await p.click('#si-poses [data-kind="inspectGround"]');
    await p.selectOption('#si-cast','2');
    await p.click('#si-before');await p.click('#si-forwardframe');
    assert.match(await value('phase'),/麦.*しゃがむ.*2 \/ 16/);
    await p.click('#si-poses [data-kind="idle"]');
    assert.match(await value('code'),/idle/);
    assert.equal(await p.locator('#si-cast option').count(),104);
    await p.selectOption('#si-cast','31');
    await p.click('#si-poses [data-kind="angry"]');
    assert.match(await value('origin'),/黒田/);
    await p.selectOption('#si-cast','80');
    assert.equal(await p.locator('#si-poses button').count(),3);
    assert.match(await value('code'),/walkIn/);
    await p.click('#si-poses [data-kind="wait"]');
    assert.equal(await value('method'),'s.pause');
    await p.click('#si-poses [data-kind="runOut"]');
    assert.match(await value('code'),/runOut/);
    await filter('shot');assert.equal(await p.locator('#si-cue option').count(),25);
    await p.click('#si-all');assert.match(await value('code'),/悲鳴/);
    await close();
    await p.click('.ak-people [data-pick="1"]');
    await checkHeader();
    await p.click('.ak-grid [data-pick="0"]');
    await p.waitForSelector('#akane .ak-text');
    assert.equal(await p.locator('.ak-text').textContent(),'キャーッ！！');
    await p.keyboard.press('i');await ready();
    assert.equal(await value('method'),'s.voice');
    assert.match(await value('code'),/scream/);
    await filter('walk');await p.click('#si-next');
    await p.click('#si-close');await p.waitForSelector('#scenarioApi',{state:'detached'});
    assert.equal(await p.locator('.ak-text').textContent(),'キャーッ！！');
    await p.keyboard.press('a');
    assert.equal(await p.locator('.ak-text').textContent(),'なんだ！？');
    assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),saved);
    await require('./open-game.cjs')(p,local(process.argv[2]||'scenario.html'));
    await p.setViewportSize({width:375,height:800});
    if(!process.argv[2])await p.click('#inspect');
    await ready();
    if(!process.argv[2])assert.match(await value('code'),/scream/);
    await filter('open');
    assert.ok(await p.evaluate(()=>document.querySelector('#scenarioApi').scrollWidth<=window.innerWidth));
    await close();
    await p.click('#next');
    assert.match(await p.textContent('#count'),/02 \/ 16/);
    assert.deepEqual(errors,[]);
    console.log('33 APIs, 242 chapter calls, 55 example calls and 440 cast samples, motion, battle, save isolation, mobile and return OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

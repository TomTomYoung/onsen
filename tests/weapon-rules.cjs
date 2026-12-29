// Verify independent damage and drawing classifications through actual attacks.
'use strict';
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:360,height:850}});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    const file=path.resolve(process.argv[2]||path.join(__dirname,'../motion.html'));
    await p.goto(pathToFileURL(file).href+'#01/act/katana/compare?weak=slash');
    const ready=()=>p.waitForSelector('#loading[hidden]',{state:'attached'});
    await ready();
    const read=()=>p.evaluate(()=>[document.querySelector('#attribute').textContent,document.querySelector('#family').textContent,
      document.querySelector('#damage').textContent,MotionGallery.position,MotionGallery.playing]);
    assert.deepEqual(await read(),['斬撃','両手振り下ろし','29 ／ 14',1120,false]);
    await p.selectOption('#affinity','resist=slash');
    assert.deepEqual(await read(),['斬撃','両手振り下ろし','10 ／ 14',1120,false]);
    await p.selectOption('#stock','shinai');
    assert.deepEqual(await read(),['斬撃','両手振り下ろし','10 ／ 12',1120,false]);
    await p.reload();await ready();
    assert.deepEqual(await read(),['斬撃','両手振り下ろし','10 ／ 12',1120,false]);
    await p.selectOption('#order','attribute');
    const ids=await p.locator('#weapons button').evaluateAll(bs=>bs.map(b=>b.dataset.weapon));
    assert.equal(Math.abs(ids.indexOf('katana')-ids.indexOf('knife')),1);
    await p.click('[data-weapon=knife]');
    assert.deepEqual(await read(),['斬撃','片手斬り','6 ／ 7',970,false]);
    assert.equal(await p.isVisible('#compare'),true);
    await p.selectOption('#affinity','');
    assert.deepEqual(await read(),['斬撃','片手斬り','11 ／ 14',970,false]);
    await p.selectOption('#order','motion');
    await p.click('[data-weapon=nailBat]');await p.selectOption('#stock','bat');
    await p.selectOption('#affinity','weak=puncture');
    assert.deepEqual(await read(),['刺突','両手横振り','30 ／ 17',1170,false]);
    for(const size of [320,360,768,1280]){
      await p.setViewportSize({width:size,height:830});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    const result=await p.evaluate(()=>{
      const u=MotionSim.allies[0],hit=(id,rates)=>MotionSim.record(u,'act',id,rates);
      const strikes=[];
      for(const item of Weapons.list){
        const {attribute}=WeaponRules.of(item.id);
        const one=hit(item.id),two=hit(item.id,{[attribute]:150});
        const a=one.frames[one.impact.time/10].action;
        const b=two.frames[two.impact.time/10].action;
        if(one.impact.time!==two.impact.time||a.pose!==b.pose||a.dx!==b.dx||a.dy!==b.dy)
          throw Error('Affinity changed animation '+item.id);
        const loss=q=>{const enemy=EnemyGroup.lead(q.f);return enemy.max-enemy.hp};
        const base=loss(one);
        if(loss(two)!==(attribute==='neutral'?base:Math.ceil(base*1.5)))throw Error('Affinity missed '+item.id);
        strikes.push(item.id);
      }
      const a=hit('wrench',{blunt:50}),b=hit('hammer',{blunt:50});
      return [strikes.length,a.u.dealt,b.u.dealt,WeaponRules.of('wrench').ignoreArmor,WeaponRules.of('hammer').ignoreArmor];
    });
    assert.deepEqual(result,[15,11,13,true,false]);
    assert.deepEqual(errors,[]);
    console.log('Independent attributes and poses, 15 loadouts, target rates, comparison links and frame lock OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

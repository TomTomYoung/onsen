// Exercise the same bottle count in town, on the mountain and in a fight.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {resumeSave} = require('./resume.cjs');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
    p.setDefaultTimeout(10000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const key=k=>p.keyboard.press(k);
    const state=()=>p.evaluate(()=>[S.mio.run?.hp??S.hp,S.drinks]);
    const shot=async name=>{
      if (process.env.QA_DIR) await p.screenshot({path:path.join(process.env.QA_DIR,'milk-'+name+'.png')});
    };
    const fit=()=>p.evaluate(()=>[...document.querySelectorAll('.st-panel,.st-help,.st-log,.st-row,.menu-banner,.menu-shortcuts,.q-buttons')]
      .filter(e=>e.scrollWidth>e.clientWidth+1 || e.scrollHeight>e.clientHeight+1).map(e=>e.className));
    await p.goto(game);
    await p.click('#q-begin');
    // Start just after the rescue when the player can explore the town.
    await p.evaluate(()=>{
      S.rate=0;
      Object.assign(S.mio.run,{step:'report',map:'town',hp:23,energy:4,
        talk:[['澪','駐輪場の先を、ずっと東。突き当たりに石段があるの。']],after:'climb'});
    });
    await key('a');
    await p.waitForFunction(()=>!lock && S.mio.hill && !S.mio.run);
    await p.evaluate(()=>document.fonts.ready);
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      const m=window.measure={x:640,y:400,px:0,clicks:[],keys:[],wheels:0};
      addEventListener('pointermove',e=>{
        m.px+=Math.hypot(e.clientX-m.x,e.clientY-m.y);
        m.x=e.clientX;m.y=e.clientY;
      });
      addEventListener('click',e=>m.clicks.push(e.target.closest('button')?.innerText),true);
      addEventListener('keydown',e=>m.keys.push(e.key),true);
      addEventListener('wheel',()=>m.wheels++,true);
    });
    await shot('town');
    await p.click('#bagBtn');
    await shot('before');
    assert.match(await p.innerText('[data-drink]'),/HP＋9/);
    await p.click('[data-drink]');
    await shot('after');
    const m=await p.evaluate(()=>window.measure);
    console.log('1280x800, center start',m.clicks,Math.round(m.px),'CSS px',m.keys.length,'keys',m.wheels,'scrolls');
    assert.deepEqual([m.clicks.length,m.keys.length,m.wheels],[2,0,0]);
    assert.match(await p.innerText('.st-healed'),/HPが9回復/);
    assert.match(await p.innerText('#stats'),/HP 32/);
    assert.deepEqual(await fit(),[]);
    assert(await p.isDisabled('[data-drink]'));
    await key('a');
    assert.deepEqual(await state(),[32,2]);
    await key('s');
    assert(await p.isHidden('#status'));
    await p.reload();await resumeSave(p);
    assert.deepEqual(await state(),[32,2]);

    // Use two bottles, including a partial heal. Selecting a healthy companion
    // or holding down the key must not waste one.
    await p.evaluate(()=>{S.experience[-1]=1800;S.hp=5;hud()});
    await key('i');await key('2');await key('a');
    assert.deepEqual(await state(),[5,2]);
    await key('1');await p.keyboard.down('a');await p.keyboard.down('a');await p.keyboard.up('a');
    assert.deepEqual(await state(),[35,1]);
    assert.match(await p.innerText('[data-drink]'),/HP＋13/);
    await key('Enter');await key('a');
    assert.deepEqual(await state(),[48,0]);
    await key('i');
    await p.evaluate(()=>{S.hp=10;hud()});
    await key('Space');await key('Tab');await key('a');
    assert.match(await p.innerText('[data-drink]'),/残り０本/);
    assert.deepEqual(await state(),[10,0]);
    await key('Space');

    // Small touchscreen with no keyboard tips. The underlying menu must also update.
    await p.setViewportSize({width:800,height:450});
    await p.evaluate(()=>{S.drinks=4});
    await p.tap('#menuBtn');await shot('menu');
    await p.tap('[data-bag]');await p.tap('[data-drink]');await shot('touch');
    assert.deepEqual(await fit(),[]);
    await p.tap('[data-back]');
    assert.equal(await p.innerText('[data-menu-hp]'),'40');
    await p.tap('.main-menu .back');
    await p.tap('#stats');await p.tap('[data-tab="1"]');await p.tap('[data-drink]');
    await p.tap('[data-close]');
    assert.deepEqual(await state(),[48,2]);
    await p.setViewportSize({width:960,height:636});

    // Status is read-only for items during combat. A real combat command still uses one.
    await p.evaluate(()=>{field.scene.pause();S.hp=39;battle(0)});
    await key('Space');await key('Tab');await key('a');
    assert.equal(await p.locator('[data-drink]').count(),0);
    assert.deepEqual(await p.evaluate(()=>[Milk.drink(),fight.units[0].hp,fight.drink]),[0,39,2]);
    await key('Space');await key('f');
    await p.evaluate(()=>{for(let i=0;i<10;i++)Battle.tick(100)});
    assert.deepEqual(await p.evaluate(()=>[fight.units[0].hp,fight.drink]),[48,1]);
    await key('r');await key('a');
    assert.deepEqual(await state(),[48,1]);

    // The expedition has its own HP record. Neither a full gauge nor 0 HP can drink.
    await p.evaluate(()=>{
      field.scene.resume();
      S.x=hillGate.x-50;S.y=hillGate.y;
      MioField.climb();
      S.mio.run.hp=14;S.drinks=2;
    });
    await p.waitForFunction(()=>S.mio.run?.map==='woods');
    await key('i');await p.waitForSelector('[data-do=drink]');await shot('woods');
    assert.match(await p.innerText('[data-do=drink]'),/HP＋30/);
    await key('a');
    assert.deepEqual(await state(),[44,1]);
    assert.match(await p.innerText('#q-notice'),/HP＋30/);
    await p.reload();await resumeSave(p);
    assert.deepEqual(await state(),[44,1]);
    await key('Space');await key('i');await key('a');await key('Space');
    assert.deepEqual(await state(),[48,0]);
    await p.evaluate(()=>{S.drinks=1;S.mio.run.hp=0});
    await key('i');await p.waitForSelector('[data-do=drink]');
    assert(await p.isDisabled('[data-do=drink]'));
    await key('a');
    assert.deepEqual(await state(),[0,1]);
    assert.deepEqual(errors,[]);
    console.log('Field, battle, status, touch, save, repeated use, empty bottles and HP limits OK');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

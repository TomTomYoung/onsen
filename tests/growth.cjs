const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {resumeSave} = require('./resume.cjs');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;

(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p = await b.newPage({viewport:{width:1280,height:800}});
    const errors = [];
    p.on('pageerror', e=>errors.push(e.message));
    p.setDefaultTimeout(12000);
    const key = k=>p.keyboard.press(k);
    const click = s=>p.click('#status '+s);
    const state = ()=>p.evaluate(()=>[S.coins,S.gear.equipped,S.experience]);
    const reload = async()=>{await p.reload();await resumeSave(p)};
    await p.goto(game);
    await p.click('#q-begin');
    await p.evaluate(()=>document.fonts.ready);
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      const m=window.measure={x:640,y:400,px:0,clicks:0,keys:0};
      addEventListener('pointermove',e=>{
        m.px+=Math.hypot(e.clientX-m.x,e.clientY-m.y);
        m.x=e.clientX;m.y=e.clientY;
      });
      addEventListener('click',()=>m.clicks++,true);
      addEventListener('keydown',()=>m.keys++,true);
    });
    await p.click('#q-status');
    await click('[data-tab="2"]');
    assert.equal(await p.locator('[data-weapon]').count(),15);
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.gear-grid button')].every(b=>b.scrollWidth<=b.clientWidth)));
    assert.match(await p.innerText('.st-exp'),/次まで 300/);
    await click('[data-weapon=sword]');
    assert.equal(await p.textContent('.gear-note b'),'両手振り下ろし');
    assert.equal(await p.textContent('.gear-note strong'),'打撃');
    assert.deepEqual(await p.locator('.gear-grid .related').evaluateAll(bs=>bs.map(b=>b.dataset.weapon)),['stick','shinai','katana']);
    assert.match(await p.innerText('.compare'),/12\s*→\s*16/);
    await click('[data-equip]');
    assert.equal(await p.innerText('.st-equipped'),'木刀');
    const m=await p.evaluate(()=>window.measure);
    assert.deepEqual([m.clicks,m.keys],[4,0]);
    console.log('Buy and equip sword, 1280x800:',m.clicks,'clicks,',m.keys,'keys,',Math.round(m.px),'CSS px');
    await click('[data-weapon=katana]');
    assert.equal(await p.textContent('.gear-note strong'),'斬撃');
    assert.equal(await p.textContent('.gear-note b'),'両手振り下ろし');
    await key('ArrowUp');
    assert.equal(await p.getAttribute('.gear-grid .on','data-weapon'),'fire');
    await click('[data-weapon=fire]');
    assert.equal(await p.isDisabled('[data-equip]'),true);
    await key('a');
    assert.deepEqual(await state(),[20,{'-1':'sword'},{}]);
    await key('Space');
    await reload();
    assert.deepEqual(await state(),[20,{'-1':'sword'},{}]);

    // Temporary loadouts affect actual commands but never the saved inventory.
    await key('b');
    await p.waitForSelector('.cb-target');
    await p.evaluate(()=>field.scene.pause());
    await key('Space'); await key('w');
    await click('[data-weapon=fire]'); await key('a');
    assert.equal(await p.innerText('.st-equipped'),'火炎瓶');
    await key('Space');
    await p.evaluate(()=>{fight.units[0].target='enemy';Battle.tick(40)});
    await key('a');
    const shot=await p.evaluate(()=>{
      const u=fight.units[0], x=u.x;
      // This order starts with a partially filled gauge.
      for(let i=0;i<28&&!fight.action?.struck;i++) Battle.tick(100);
      return [fight.hp,fight.escorts[0].hp,u.dealt,u.x-x,Weapons.get(u).id];
    });
    assert.deepEqual(shot,[266,23,34,0,'fire']);
    await key('r');
    assert.deepEqual(await state(),[20,{'-1':'sword'},{}]);

    // Exercise each hit at a fixed distance with both targets in splash range.
    const hits=await p.evaluate(()=>{
      const results={};
      for(const w of Weapons.list){
        Battle.practice();
        const u=fight.units[0];
        Weapons.equip(u,w);
        Object.assign(u,{fill:1,ready:0,target:'enemy',mp:0,x:360,y:238});
        fight.escorts[0].x=550;fight.escorts[0].y=238;
        Battle.input('a');
        for(let i=0;i<20&&!fight.action?.struck;i++)Battle.tick(100);
        results[w.id]=[u.dealt,40-fight.escorts[0].hp,u.mp];
        Battle.input('r');
      }
      return results;
    });
    assert.deepEqual(hits,{
      bare:[12,0,1],stick:[14,0,1],knife:[15,0,1],sword:[18,0,1],pipe:[20,0,1],
      sling:[14,0,1],broom:[24,8,1],bat:[21,0,2],fire:[34,17,1],hammer:[26,0,1],
      wrench:[22,0,1],paddle:[36,12,1],shinai:[16,0,1],katana:[23,0,1],nailBat:[24,0,1]
    });
    assert.deepEqual(await state(),[20,{'-1':'sword'},{}]);
    // Enemy reach and the 240-pixel interaction radius must be independent.
    const range=await p.evaluate(()=>{
      function tryAttack(id,toolDistance) {
        Battle.practice();
        const u=fight.units[0], prop=fight.props[0];
        Weapons.equip(u,Weapons.byId[id]);
        Object.assign(u,{fill:1,ready:0,target:prop.id,x:110,y:238});
        Object.assign(prop,{x:u.x+toolDistance,y:238});
        const interval=u.ms;
        Battle.input('a');
        for(let i=0;i<11;i++) Battle.tick(100);
        const result=[u.dealt,prop.spent,u.x,interval];
        Battle.input('r');
        return result;
      }
      return [tryAttack('knife',210),tryAttack('sling',260),tryAttack('hammer',260)];
    });
    assert.deepEqual(range,[[17,true,110,1659],[14,false,110,2016],[0,false,110,2583]]);
    const armor=await p.evaluate(()=>{
      const q=S.mio.run;
      Object.assign(q,{map:'vents',step:'climb',talk:[],after:'',ally:false});
      S.time=520;
      const o=Mountain.objects(q).find(n=>n.species===20);
      Object.assign(q,{x:o.x,y:o.y+50});
      const gear=JSON.stringify(S.gear);
      function hit(id) {
        S.gear.owned.push(id);S.gear.equipped[-1]=id;
        Battle.story(o.id,o);
        const u=fight.units[0];
        Object.assign(u,{fill:1,ready:0,target:'enemy'});
        Battle.input('a');
        for(let i=0;i<10;i++) Battle.tick(100);
        Battle.reset();q.duel=null;
        return u.dealt;
      }
      const result=[hit('hammer'),hit('wrench')];
      S.gear=JSON.parse(gear);
      return result;
    });
    assert.deepEqual(armor,[14,20]);
    await p.evaluate(()=>{
      S.mio.run=null;S.mio.fused=true;S.mio.joined=true;
      S.stage[0]=S.stage[1]=S.stage[2]=3;Party.set([0,1,2]);
      S.experience={'-1':1774,0:1750,1:1770,2:1750};S.hp=maxHP();
    });
    await key('Space');await key('w');await key('2');
    await click('[data-weapon=sword]');await key('a');await key('Space');
    const before=await state();
    assert.deepEqual(before.slice(0,2),[20,{'-1':'sword',0:'sword'}]);
    await p.evaluate(()=>battle(0));
    await key('Space');await key('w');
    await click('[data-weapon=stick]');
    assert(await p.isDisabled('[data-equip]'));
    await key('Space');await key('r');
    assert.deepEqual(await state(),before);
    await p.evaluate(()=>{
      closePanel();S.wins=[1,1,1,0];battle(3);
      fight.hp=1;
      Object.assign(fight.units[0],{target:'enemy',fill:1,ready:0});
      Battle.input('a');
      const a=fight.action;
      for(let ms=a.contact+a.hold+a.back;ms>0;ms-=100)Battle.tick(Math.min(100,ms));
    });
    assert.equal(await p.locator('.growth .up').count(),4);
    assert.deepEqual(await state(),[80,before[1],{'-1':1839,0:1815,1:1835,2:1815}]);
    assert.deepEqual(await p.evaluate(()=>[S.hp,S.mp,level(),level(0),level(3)]),[68,6,5,5,1]);
    await reload();
    assert.deepEqual(await state(),[80,before[1],{'-1':1839,0:1815,1:1835,2:1815}]);

    const caps=await p.evaluate(()=>{
      const lim=Growth.limit;
      S.experience[-1]=lim-1;
      const rows=Growth.plan([-1,0,0],65);
      Growth.award(rows);
      Growth.award(Growth.plan([-1],10000));
      save();
      return [[0,299,300,1799,1800,2499,2500,lim-1,lim,lim+1].map(Growth.at),
        rows.length,rows[0].gain,level(),Growth.progress(-1).remaining,maxHP(),S.experience[-1]===lim];
    });
    assert.deepEqual(caps,[[1,1,2,4,5,5,6,98,99,99],2,1,99,0,444,true]);
    await reload();
    await key('Space');
    assert.match(await p.innerText('.st-exp'),/Lv\.99\s+EXP\s+MAX/);
    await key('Space');
    // Import a real pre-EXP format, retain the level and initialize usable gear.
    await p.addInitScript(()=>{
      const saveKey='onsen:hinata:office:6';
      const saved=JSON.parse(localStorage.getItem(saveKey));
      delete saved.gear;delete saved.experience;
      saved.wins=[12,10,9,5];saved.done=6;saved.hp=108;
      localStorage.setItem(saveKey,JSON.stringify(saved));
    });
    await reload();
    assert.deepEqual(await p.evaluate(()=>[level(),S.hp,Weapons.get({id:-1}).id]),[15,108,'stick']);
    assert.deepEqual(errors,[]);
    console.log('All weapons, trials, splash damage, party EXP, persistence, Lv.99 and legacy migration OK');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

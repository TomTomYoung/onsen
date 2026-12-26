const { resumeSave } = require('./resume.cjs');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await browser.newPage({ viewport: { width: 960, height: 636 } });
  const key = k => p.keyboard.press(k);
  const errors = [];
  const shot = async name => {
    if (process.env.QA_DIR) await p.screenshot({path:path.join(process.env.QA_DIR,'party-'+name+'.png')});
  };
  const party = () => p.evaluate(() => Party.ids());
  const bank = () => p.evaluate(() => Commands.bank(fight.units[fight.focus]));
  const press = i => p.click('#overlay [data-i="'+i+'"]');
  const flags = () => p.evaluate(() => [S.time, S.buddy, field.partners.length, !!field.giant]);
  const legacy = ['guard','act','skill','item'];
  p.setDefaultTimeout(9000);
  p.on('pageerror', e => { errors.push(String(e)); console.error(e); });
  try {
    await p.addInitScript(legacy => {
      if (!localStorage.getItem('onsen:hinata:office:6')) localStorage.setItem('onsen:hinata:office:6', JSON.stringify({
        v:3, area:0, x:665, y:605, buddy:0, joinedAt:400, heroName:'テスト君',
        commandSlots:{'-1':legacy}, mio:{at:null, joined:true, morning:true, fused:true},
        stage:[3,3,3,3,...Array(26).fill(0)], done:4, rate:0, time:2100, track:null,
      }));
    },legacy);
    await p.goto(game);
    await resumeSave(p);
    await p.waitForFunction(()=>field?.player && !lock);
    await p.evaluate(()=>document.fonts.ready);
    assert.deepEqual(await flags(),[2100,0,1,true]);
    assert.deepEqual(await p.evaluate(()=>Commands.layout({id:-1})),legacy);
    await key('p'); await press(1); await press(2);
    await shot('formation');
    assert.deepEqual(await party(),[0,1,2]);
    assert.deepEqual(await flags(),[2100,0,3,false]);
    assert.deepEqual(await p.evaluate(()=>Party.ids().map(id => Party.since(id))), [400,2100,2100]);
    await press(3); await key('s'); assert.deepEqual(await party(),[0,1,2]);
    await press(3); await press(1); assert.deepEqual(await party(),[0,3,2]);
    await press(3); assert.deepEqual(await party(),[0,2]);
    await press(1); await key('s');
    assert.deepEqual(await party(),[0,2,1]);
    await p.keyboard.down('ArrowRight');
    await p.waitForFunction(()=>S.x>862);
    await p.keyboard.up('ArrowRight');
    await shot('walk');
    assert(await p.evaluate(()=>field.partners.every((u,i,a)=>
      ground(u.sprite.x,u.sprite.y,S.area) && !field.locals.some(n=>n.id===u.id) &&
      (i===0 ? S.x : a[i-1].sprite.x)-u.sprite.x>30 && lifeAt(u.id).k==='buddy')));
    await key('s'); await shot('menu'); await key('s');
    await key('r'); await shot('book'); await key('s');
    await key('Space'); await key('4'); await key('g');
    await p.click('#status [data-slot="3"]');
    await p.click('#status [data-command="1"]');
    await shot('status');
    assert.deepEqual(await p.evaluate(()=>Commands.layout({id:1})),['act','throw','sweep','guard']);
    await key('2'); await key('g');
    await key('1');
    assert.deepEqual(await p.evaluate(()=>Commands.layout({id:-1})),legacy);
    await key('Space');
    await p.reload(); await resumeSave(p);
    await p.waitForFunction(()=>field?.player && !lock);
    assert.deepEqual(await party(),[0,2,1]);
    assert.deepEqual(await p.evaluate(()=>[Commands.bank({id:1}), Commands.layout({id:1})]),[1,['act','throw','sweep','guard']]);
    assert.equal(await p.evaluate(()=>Commands.bank({id:0})),1);
    console.log('Old save, three followers, exchange/cancel, individual departure, movement and independent loadouts OK');

    await p.evaluate(()=>{ field.scene.pause(); Battle.practice(); });
    assert.deepEqual(await p.evaluate(()=>fight.units.map(u=>u.id)),[-1,0,2,1]);
    await key('2'); assert.equal(await bank(),1);
    await key('g'); await key('g'); await key('g');
    await key('4'); assert.equal(await bank(),1);
    await p.click('#combat [data-key=g]'); assert.equal(await bank(),2);
    await key('g'); await key('g'); assert.equal(await bank(),0);
    await key('1'); await key('d');
    await key('g');
    await shot('combat');
    assert.equal(await bank(),1);
    assert.equal(await p.evaluate(()=>fight.units[0].queue.command),'skill');
    await p.evaluate(()=>{for(let i=0;i<13;i++) Battle.tick(100);});
    assert.deepEqual(await p.evaluate(()=>[fight.units[0].actions, fight.units[0].last.command,fight.units[0].mp]),[1,'skill',3]);
    await key('Space');
    const frozen = await p.evaluate(()=>fight.time);
    for (const i of [2,3,0]) {
      await key('g');
      assert.equal(await bank(),i);
      await p.evaluate(()=>Battle.tick(100));
      assert.equal(await p.evaluate(()=>fight.time),frozen);
    }
    await key('Space');
    assert.deepEqual(await p.evaluate(()=>fight.units.map(u=>Commands.bank(u))),[0,0,0,0]);
    await key('r');
    await p.evaluate(()=>{ battle(0); Battle.point(fight.enemy.x,fight.enemy.y); });
    await p.evaluate(()=>{
      for(let i=0;i<500&&fight;i++){
        if(!fight.units[0].queue) Battle.input('s');
        Battle.tick(100);
      }
    });
    assert.deepEqual(await p.evaluate(()=>S.bonds.slice(0,4)),[1,1,1,0]);
    assert.equal(await p.locator('.score-row:not(.score-legend)').count(),4);
    await shot('win');
    await p.locator('#overlay button').filter({hasText:'二人で過ごす'}).click();
    assert.equal(await p.locator('#overlay [data-i]').count(),4);
    await key('s');
    await p.evaluate(()=>{moveArea(6);moveArea(Bathhouse.menArea);});
    assert.equal(await p.evaluate(()=>field.partners.length),0);
    assert.deepEqual(await p.evaluate(()=>Party.ids().map(id=>lifeAt(id).area)),[6,6,6]);
    await p.evaluate(()=>moveArea(6));
    assert.equal(await p.evaluate(()=>field.partners.length),3);
    await p.evaluate(()=>{field.scene.resume();moveArea(0);});
    await key('p'); await press(0); await key('s');
    assert.deepEqual(await p.evaluate(()=>[Party.ids(), !!field.giant]),[[2,1],true]);
    assert.deepEqual(errors,[]);
    console.log('Four combatants, banks 1–4, pending input, pause, victory, three bonds, baths and giant OK');
  } catch (e) {
    await shot('error');
    throw e;
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });

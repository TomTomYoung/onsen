// Test the live Web Audio graph, including which member of a group actually hits.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../index.html'))).href;
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => {
      window.played = [];
      window.signature = buf => {
        const samples = buf.getChannelData(0);
        let sum=0, hash=0;
        for (const s of samples) {
          sum += s*s;
          hash = Math.imul(hash,31) + Math.round(s*32000) | 0;
        }
        const rms = Math.sqrt(sum / samples.length);
        if (!(rms>.03 && rms<.7)) throw Error('Unexpected level: '+rms);
        return hash;
      };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function(...args) {
        if (this.buffer?.sampleRate === 24000 && !this.loop) played.push(signature(this.buffer));
        return start.apply(this,args);
      };
    });
    await p.goto(game);
    await p.click('#q-begin');
    await p.keyboard.press('b');
    await p.waitForFunction(()=>fight?.practice);
    await p.evaluate(()=>field.scene.pause());
    await p.keyboard.press('m');
    const counts = await p.evaluate(() => {
      const ctx = new OfflineAudioContext(1,1,24000);
      window.expected = (id,stage,heavy=false) => signature(EnemySound.render(ctx,id,stage,heavy));
      const ids = [...foes.map(f=>f.key),'slime','giant','invader','cub','thug','drone',...MountainCombat.list.keys()];
      return ['cry','effort','launch','impact'].map(stage=>new Set(ids.map(id=>expected(id,stage))).size);
    });
    assert.deepEqual(counts,[34,34,34,34]);
    assert(await p.evaluate(()=>played.length===1 && played[0]===expected('boss','cry')));
    // Leave one tick immediately before contact. The guard sound replaces a hit.
    async function strike(slot, defense='', heavy=false) {
      const result = await p.evaluate(({slot,defense,heavy})=>{
        const f=fight, h=f.units[0];
        Object.assign(h,{hp:h.max,guard:defense==='guard',evasion:defense==='dodge'?100:0});
        f.aim={enemy:slot,slot:0,heavy}; f.cast=f.period;
        played.length=0;
        const advance=n=>{while(n>0){Battle.tick(Math.min(n,20)); n-=20;}};
        advance(1);
        const a=f.action;
        advance(a.contact-1);
        const before=played.slice();
        advance(1);
        const after=played.slice();
        advance(a.hold+a.back);
        return {before,after,done:played.slice(),hp:h.hp,max:h.max};
      },{slot,defense,heavy});
      assert.deepEqual(result.done,result.after);
      return result;
    }
    const sound = (id,heavy=false)=>p.evaluate(({id,heavy})=>
      ['effort','launch','impact'].map(stage=>expected(id,stage,heavy)),{id,heavy});
    const king=await sound('boss',true), cub=await sound('cub');
    const first=await strike(-1,'',true);
    assert.deepEqual(first.before,king.slice(0,2));
    assert.deepEqual(first.after,king);
    const second=await strike(-2);
    assert.deepEqual(second.after,cub);
    const miss=await strike(-2,'dodge');
    assert.deepEqual(miss.after,cub.slice(0,2));
    assert.equal(miss.hp,miss.max);
    const block=await strike(-2,'guard');
    assert.equal(block.after.length,3);
    assert.notEqual(block.after[2],cub[2]);
    await p.click('#battleVoice');
    assert.deepEqual((await strike(-2)).after,cub.slice(1));
    await p.click('#attackSound');
    assert.deepEqual((await strike(-2)).after,[]);
    await p.click('#battleVoice');
    assert.deepEqual((await strike(-2)).after,cub.slice(0,1));
    await p.click('#attackSound');
    await p.evaluate(()=>{
      const f=fight;
      Object.assign(f,{ridge:true,species:13,escorts:[],hp:31,max:31,name:'円盤の偵察機',move:'増援要請',
        aim:{slot:0,enemy:-1,heavy:false},cast:f.period});
      played.length=0;
      Battle.tick(1);
    });
    assert(await p.evaluate(()=>fight.escorts[0].species===18 && played.length===1 && played[0]===expected(18,'cry')));
    assert.deepEqual((await strike(-2)).after,await sound(18));
    assert.deepEqual(errors,[]);
    console.log('34 distinct profiles × 4 stages, leader, escort, summon, guard, dodge and independent audio toggles OK');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

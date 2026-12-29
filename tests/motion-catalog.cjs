// Exercise every named demo using the viewer, then the game's practice scene.
// CHROME=/path/to/chromium node tests/motion-catalog.cjs [portable.html]
'use strict';
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
    args:['--allow-file-access-from-files']});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const root=pathToFileURL(path.resolve(__dirname,'..')+'/').href;
    const url=process.argv[2]?pathToFileURL(path.resolve(process.argv[2])).href:root+'motion.html';
    await p.goto(url+'#01/act/plunger');
    await p.waitForSelector('#loading[hidden]',{state:'attached'});
    const totals=await p.evaluate(()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      const picker=document.getElementById('actList');
      check(picker.options.length===44,'selector');
      check(Weapons.list.length===15&&WeaponCatalog.trials.length===58,'shop and trials');
      const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d',{willReadFrequently:true});
      sheet.width=128;sheet.height=112;
      const stage=document.createElement('canvas');stage.width=960;stage.height=480;
      const c=stage.getContext('2d');
      const keys=new Set(),sources=new Set();
      let cells=0,flight=0,compared=0;
      for(const f of WeaponCatalog.families){
        picker.value=f.code;picker.dispatchEvent(new Event('change'));
        const {a}=MotionGallery.current;
        check(a===MotionSim.allies[f.actor]&&a.id===WeaponCatalog.actorId(f.actor),f.code+' actor');
        check(!document.getElementById('drawings').hidden,f.code+' missing drawings');
        if(!window.ON_ART)check(document.querySelector('#rehearse').href.endsWith('rehearse='+f.base+'&performer='+a.code),f.code+' link');
        const source=AttackArt.lookup(a,f.base),clip=AttackData[source];
        check(clip.starts.length===25&&clip.starts.every((t,i)=>!i||t>clip.starts[i-1]),f.code+' timeline');
        sources.add(source);
        let base;
        for(const w of f.members){
          const ok=(truth,why)=>check(truth,f.code+'/'+w+' '+why);
          ok(!keys.has(w)&&WeaponMotion.of(w)===f&&WeaponRules.of(w),'unique classification');
          keys.add(w);
          ok(AttackArt.lookup(a,w)===source,'unexpected body');
          const q=w===f.base?MotionGallery.current:MotionSim.record(a,'act',w);
          const act=q.frames.filter(s=>s.action),hit=q.frames[q.impact.time/10];
          ok(act.length>0&&hit.action.pose===source&&hit.action.weapon===w,'actual weapon');
          const cursor=act.map(s=>AttackArt.sample(s.action).frame);
          ok(new Set(cursor).size===25&&!q.frames.at(-1).action,'exposure or recovery');
          ok(AttackArt.sample(hit.action).tick===clip.contact,'mistimed contact');
          ok(q.frames[q.impact.time/10-1].hp===q.f.max,'damage before contact');
          if(WeaponCatalog.support.has(w)){
            ok(q.f.hp===q.f.max&&q.impact.label==='補助','support dealt damage');
            ok(hit.action.victim===null,'support attacked enemy');
            ok(w==='portal'?q.u.shield:w==='beads'?q.u.mp===2:q.u.charged,'support effect');
          }else{
            ok(q.f.hp<q.f.max&&q.impact.label==='命中','did not connect');
            const count=q.marks.filter(m=>m.label==='命中').length;
            ok(count===(hit.action.hits?.length||1),'hit count '+count);
          }
          if(clip.launch!=null){
            const launch=q.marks.find(m=>m.label==='発射');
            ok(launch&&launch.time<q.impact.time,'release after contact');
            ok(AttackArt.sample(q.frames[launch.time/10].action).tick===clip.launch,'launch');
            flight++;
          }
          // Draw before, during and after all projectile and extra-hit windows.
          const snap=JSON.stringify(hit);
          for(const s of [q.frames[0],...act.filter((s,j)=>j%5===0),hit,q.frames.at(-1)])BattleView.drawMotion(c,s,q.solo);
          ok(JSON.stringify(hit)===snap,'renderer altered state');
          const frames=[];
          for(let i=0;i<25;i++){
            ctx.clearRect(0,0,128,112);AttackArt.cell(ctx,source,i,0,0,128,112,w);
            const pixels=new Uint32Array(ctx.getImageData(0,0,128,112).data.buffer);
            let painted=0;
            for(let j=0;j<pixels.length;j++)if(pixels[j]){
              if(j<128||j>=128*111||j%128===0||j%128===127)throw Error(w+' clipped drawing '+i);
              painted++;
            }
            ok(painted>650,'blank '+i);
            frames.push(pixels);cells++;
          }
          if(w===f.base){base=frames;continue}
          let changes=0;
          for(let i=0;i<25;i++)if(frames[i].some((v,j)=>v!==base[i][j]))changes++;
          ok(changes>=5,'missing variant');
          compared++;
        }
      }
      return {weapons:keys.size,bodies:sources.size,cells,compared,flight};
    });
    assert.deepEqual([totals.weapons,totals.bodies,totals.cells,totals.compared],[72,43,1800,29]);
    console.log('Gallery',totals);
    assert.deepEqual(errors,[]);
    if(process.argv[2])return;
    await p.selectOption('#actList','M28');
    await p.evaluate(()=>localStorage.setItem('motion-test','keep'));
    await p.click('#rehearse');
    await p.waitForFunction(()=>typeof fight!=='undefined'&&fight?.demo?.weapon==='plunger');
    await p.evaluate(()=>field.scene.pause());
    await p.keyboard.press('a');
    assert.equal(await p.evaluate(()=>fight.action?.weapon),'plunger');
    const count=await p.evaluate(()=>{
      const advance=n=>{while(n>0){Battle.tick(Math.min(n,100));n-=100}};
      const initial=JSON.stringify([S.gear,S.coins,S.experience]);
      const store=JSON.stringify(Object.entries(localStorage));
      let runs=0;
      for(const f of WeaponCatalog.families)for(const weapon of f.members){
        Battle.reset();
        const id=WeaponCatalog.actorId(f.actor);
        Battle.practice({actor:f.actor,weapon,id});
        const u=fight.units[fight.focus],hp=fight.hp;
        const ok=(v,s)=>{if(!v)throw Error(f.code+'/'+weapon+' '+s)};
        ok(u.id===id&&Weapons.get(u).id===weapon,'wrong focus');
        Battle.input('a');
        const a=fight.action;
        ok(a?.weapon===weapon&&a.pose===AttackArt.lookup(u,weapon),'missing action');
        advance(a.contact-1);
        ok(!a.struck&&fight.hp===hp,'too early');
        advance(1);
        ok(a.struck&&((fight.hp===hp)===WeaponCatalog.support.has(weapon)),'hit');
        if(weapon==='plunger'){
          ok(fight.enemy.x===480,'pulled on first touch');
          advance(a.pull-a.elapsed);
          ok(fight.enemy.x<480,'missing second pull');
        }
        const total=a.contact+a.hold+a.back;
        advance(total-a.elapsed);
        ok(!fight.action,'incomplete return');
        ok(!a.hits||a.nextHit===a.hits.length,'extra strikes');
        save();
        ok(JSON.stringify([S.gear,S.coins,S.experience])===initial&&JSON.stringify(Object.entries(localStorage))===store,'persisted trial');
        runs++;
      }
      return runs;
    });
    assert.equal(count,72);
    await p.keyboard.press('r');
    await p.waitForURL('**/motion.html#17/act/robot');
    assert.deepEqual(errors,[]);
    console.log('72 rehearsal loadouts, timing, return to gallery and save isolation OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

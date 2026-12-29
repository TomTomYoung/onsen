// Target selection, individual HP, saved fights and experience scaling.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {resumeSave} = require('./resume.cjs');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(12000);
    const reload=async()=>{
      await p.reload();
      await resumeSave(p);
      await p.evaluate(()=>field.scene.pause());
    };
    await p.goto(game);
    await p.click('#q-begin');
    await p.evaluate(()=>document.fonts.ready);
    const totals=await p.evaluate(()=>{
      field.scene.pause();S.time=480;S.rate=0;
      const q=S.mio.run;
      Object.assign(q,{kind:'main',freeStarted:true,step:'climb',ally:true,
        beaten:[],taken:[],talk:[],after:'',menu:null,duel:null});
      S.mountain=null;Party.hike();
      const sizes=[0,0,0];
      let xp=0, count=0;
      for(const map of ['woods','trail','vents']){
        q.map=map;
        for(const o of Mountain.objects(q).filter(n=>n.kind==='robot'&&!n.optional)){
          Object.assign(q,{x:o.x,y:o.y+60});
          MioField.resume();
          if(!fight)Battle.story(o.id,o);
          const group=Battle.enemies();
          if(group.length!==o.pack.length+1 || fight.id!==o.id)throw Error(o.id);
          sizes[group.length-1]++;
          xp+=Growth.reward(fight);
          count+=group.length;
          if(group.reduce((n,t)=>n+t.hp,0)!==fight.max)throw Error('HP '+o.id);
          for(const t of group.slice(1)){
            if(!MioField.pass(t.x+fight.cam.x,t.y+fight.cam.y))throw Error('Terrain '+o.id);
            if(group.some(other=>other!==t && dist(other,t)<75))throw Error('Overlap '+o.id);
          }
          Battle.reset();q.duel=null;
        }
      }
      return {sizes,xp,count,lv:Growth.at(xp+20)};
    });
    console.log('Morning encounters (solo/pair/trio)',totals);
    assert.equal(totals.sizes.reduce((n,t)=>n+t,0),45);
    assert(totals.sizes.every(n=>n>0));
    assert.deepEqual([totals.count,totals.xp,totals.lv],[92,2025,5]);

    const start=async(weapon,id='woods9')=>p.evaluate(([weapon,id])=>{
      const q=S.mio.run;
      Battle.reset();q.duel=null;q.map='woods';q.ignore=null;
      const o=Mountain.objects(q).find(o=>o.id===id);
      Object.assign(q,{x:o.x,y:o.y+60});
      if(!S.gear.owned.includes(weapon))S.gear.owned.push(weapon);
      S.gear.equipped[-1]=weapon;
      MioField.resume();
      if(!fight)Battle.story(o.id,o);
    },[weapon,id]);
    const hp=()=>p.evaluate(()=>Battle.enemies().map(t=>[t.id,t.hp]));
    const advance=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)Battle.tick(100);},n);
    await start('sling');
    assert.deepEqual(await hp(),[['enemy',24],['extra',14],['extra2',14]]);
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      const m=window.measure={x:640,y:400,px:0,clicks:[],keys:0,wheels:0};
      addEventListener('pointermove',e=>{
        m.px+=Math.hypot(e.clientX-m.x,e.clientY-m.y);
        m.x=e.clientX;m.y=e.clientY;
      });
      addEventListener('click',e=>m.clicks.push(e.target.closest('button')?.dataset.key),true);
      addEventListener('keydown',()=>m.keys++,true);
      addEventListener('wheel',()=>m.wheels++,true);
    });
    const click=k=>p.click('#combat [data-key="'+k+'"]');
    await click('e');
    const target=await p.evaluate(()=>fight.units[0].target);
    assert(['extra','extra2'].includes(target));
    await click('a');
    const m=await p.evaluate(()=>window.measure);
    assert.deepEqual([m.clicks,m.keys,m.wheels],[['e','a'],0,0]);
    console.log('1280x800, center to target switch and attack',m.clicks,Math.round(m.px),'CSS px');
    const reachContact=()=>p.evaluate(()=>{
      for(let i=0;i<30&&!fight.action?.struck;i++)Battle.tick(100);
      if(!fight.action?.struck)throw Error('Attack did not reach its target');
    });
    await reachContact();
    const h=await hp();
    assert.deepEqual(h,[['enemy',24],['extra',target==='extra'?2:14],['extra2',target==='extra2'?2:14]]);
    await p.evaluate(()=>save());
    await reload();
    assert.deepEqual(await hp(),h);
    assert.equal(await p.evaluate(()=>fight.units[0].target),target);
    // Finish the resumed release and recovery before starting another action.
    await p.evaluate(()=>{for(let i=0;i<12&&fight.action;i++)Battle.tick(100)});
    assert.deepEqual(await hp(),h);
    await p.evaluate(()=>{
      fight.turn=3;fight.aim=null;fight.cast=fight.period-10;Battle.tick(20);
    });
    assert.equal(await p.evaluate(()=>fight.action.slot),-3);
    await advance(7);
    assert.equal(await p.evaluate(()=>fight.units[0].hits),1);
    await p.keyboard.press('r');await p.keyboard.press('a');
    assert.deepEqual(await p.evaluate(()=>[!!fight,Growth.progress(-1).total]),[false,0]);

    // The other enemies keep their names and slots after the leader falls.
    await start('pipe');
    await p.keyboard.press('d');await advance(12);
    assert.deepEqual(await hp(),[['extra',14],['extra2',14]]);
    assert.deepEqual(await p.evaluate(()=>Battle.enemies().map(t=>t.name)),['凶暴カラス B','凶暴カラス C']);
    assert.equal(await p.evaluate(()=>fight.hp),28);
    await start('fire');
    await p.keyboard.press('a');await reachContact();
    assert.deepEqual(await hp(),[['enemy',9]]);
    assert.deepEqual(await p.evaluate(()=>[fight.units[0].dealt,Growth.reward(fight)]),[43,51]);
    await p.keyboard.press('a');
    // Both throws and the companion’s strike take two seconds each, plus gauge time.
    await p.evaluate(()=>{for(let i=0;i<110 && !fight.result;i++)Battle.tick(100)});
    assert.equal(await p.evaluate(()=>fight.result),'won');
    assert.match(await p.innerText('#combat .growth'),/EXP ＋51/);
    await p.keyboard.press('a');
    assert.deepEqual(await p.evaluate(()=>[Growth.progress(-1).total,Growth.progress(0).total]),[51,51]);

    // Load a fight written before escorts were arrays. Converting the EXP
    // unit must preserve each bar and never run twice.
    const duo=await p.evaluate(()=>Mountain.objects(S.mio.run).find(o=>o.pack?.length===1).id);
    await start('stick',duo);
    const pair=await hp();
    await p.evaluate(()=>save());
    // Load after the outgoing page has finished its final automatic save.
    await p.addInitScript(()=>{
      if(sessionStorage.converted)return;
      const saveKey='onsen:hinata:office:6';
      const old=JSON.parse(localStorage.getItem(saveKey)),d=old.mio.run.duel;
      delete old.expScale;
      old.experience={'-1':201,0:179};
      d.extra=d.escorts[0];delete d.escorts;
      localStorage.setItem(saveKey,JSON.stringify(old));
      sessionStorage.converted='1';
    });
    for(let i=0;i<2;i++){
      await reload();
      assert.deepEqual(await hp(),pair);
      assert.deepEqual(await p.evaluate(()=>[S.expScale,level(),level(0),S.experience[-1],S.experience[0]]),
        [10,5,4,2010,1790]);
      await p.evaluate(()=>save());
    }
    const town=await p.evaluate(()=>{
      Battle.reset();S.mio.run=null;S.mio.joined=S.mio.fused=true;Party.set([0,1,2]);
      return [[0,0],[0,1],[0,2],[1,0],[1,1],[2,0],[3,0]].map(([index,wins])=>{
        S.wins[index]=wins;battle(index);
        const data=[Battle.enemies().length,Growth.reward(fight)];
        Battle.reset();return data;
      });
    });
    assert.deepEqual(town,[[1,16],[2,32],[3,48],[2,42],[3,63],[3,62],[1,65]]);
    assert.deepEqual(errors,[]);
    console.log('Group targeting, attacks, splash, escape, save migration and town formations OK');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

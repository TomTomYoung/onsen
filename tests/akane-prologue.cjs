// Start on foot, finish at the Tsukiji handoff. Run the field pathfinder,
// input handlers, saved checkpoints and actual scene renderer together.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require.resolve('../index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1120,height:720}});
    p.setDefaultTimeout(90000);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await p.addInitScript(require('./regular-battle.cjs'));
    await require('./open-game.cjs')(p,url);
    await p.waitForSelector('.ak-entry');
    await p.evaluate(()=>{
      document.querySelector('#q-begin').click();
      S.mio={...Mio.fresh(true),morning:true};
      Object.assign(S,{area:0,x:498,y:550,time:4*1440+960,rate:0});
      field.populate();
      keys.ArrowLeft=true;walk(50);walk(50);walk(50);
    });
    const ready=async n=>p.waitForFunction(n=>document.querySelector('#akane .ak-head span')?.textContent.startsWith(n),n);
    // Use the normal confirm key to finish movements and acknowledge dialogue.
    const play=async stop=>p.evaluate(stop=>{
      const press=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key}));
      const foot=()=>document.querySelector('#akane .ak-foot');
      const seen=[];
      for(let n=0;n<180&&foot();n++){
        if(fight){
          if(stop==='battle')break;
          seen.push(playBattle());continue;
        }
        const s=foot().innerText;
        if(s)seen.push(s);
        if(stop&&s.includes(stop))break;
        press('a');
      }
      return seen.join('\n');
    },stop);
    async function travel(pending,area){
      const result=await p.evaluate(()=>{
        const a=JSON.parse(localStorage.getItem(saveKey)).akane;
        document.querySelector('#overlay [data-i="0"]').click();
        for(let i=0;i<600&&route;i++)walk(50);
        return [a.pending,S.area,weekday(S.time),Akane.open()];
      });
      assert.deepEqual(result,[pending,area,0,true]);
    }
    await ready('01');
    // The map picker must not start the previous two-thug request.
    assert.deepEqual(await p.evaluate(()=>EventPlay.mapsFor(1).map(p=>p.key)),
      ['ask1','phone1','door1','story1','date1']);
    const first=await play('battle');
    assert.match(first,/キャーッ！！[\s\S]*そこ、どいて！！[\s\S]*殺されるー！[\s\S]*深刻なアザ[\s\S]*あらぬ誤解[\s\S]*児相に電話[\s\S]*現実的な対応/);
    const snapshot=await p.evaluate(()=>{
      const d=fight;
      const draw=IdleSprites.draw, frames=new Set();
      IdleSprites.draw=(c,a,row,pose,x,y,h,left,battle,...rest)=>{
        const ok=draw(c,a,row,pose,x,y,h,left,battle,...rest);
        if(ok&&c.canvas.closest('#combat')){
          if(row===31){
            if(battle)throw Error('Mugi took a combat stance');
            if(left)throw Error('Mugi turned away from the battle');
            frames.add(IdleSprites.frame(pose,battle));
          }
          if(row===80&&!battle)throw Error('Enemy without a stance');
        }
        return ok;
      };
      for(let i=0;i<21;i++)Battle.tick(100);
      IdleSprites.draw=draw;
      if(frames.size<4||d.units.some(u=>u.id===30)||Battle.enemies().length!==2)
        throw Error('Bad actors or frozen spectator');
      if(!d?.episode)throw Error('No normal battle');
      Battle.tick(100);
      Battle.key('e',true);
      const target=d.units[0].target;
      Battle.key('Escape',true);Battle.option(2);
      if(fight||Akane.open())throw Error('Did not suspend');
      restore();Akane.option()[1]();
      return [d.time,d.hp,target,d.episode.spectators.map(a=>a.id),d.episode.enemies.map(a=>a.name)];
    });
    assert.deepEqual(snapshot.slice(3),[['mugi'],['戦闘員Ａ','戦闘員Ｂ']]);
    await p.waitForFunction(()=>fight?.episode);
    const victory=await p.evaluate(saved=>{
      if(fight.time<saved[0]||fight.hp!==saved[1]||fight.units[0].target!==saved[2])throw Error('State reset');
      const id=playBattle(false);
      const earned=fight.growth[0].gain;
      Battle.option(0);
      return [id,!!S.akane.run.battle,earned];
    },snapshot);
    assert.deepEqual(victory,['2.rescue',false,36]);
    const reunion=await play();
    assert.match(reunion,/覚えてやがれ[\s\S]*麦！[\s\S]*怪我とかしてない[\s\S]*行政を介入[\s\S]*改造人間[\s\S]*野中茜です/);
    await travel('phone',7);
    await ready('02');
    const phone=await play();
    assert.match(phone,/管理室です[\s\S]*麦の母[\s\S]*何人いるの[\s\S]*すぐ行きます/);
    await travel('door',1);
    await ready('02');
    const door=await play('「金魚すくい」の封筒');
    assert.match(door,/お釣り[\s\S]*用務員さーん[\s\S]*はい[\s\S]*はい[\s\S]*一〇一[\s\S]*詐欺師[\s\S]*2\.extortion[\s\S]*勘弁[\s\S]*何言ってんだ[\s\S]*二度と来るな[\s\S]*射的/);
    assert.match(door,/また来たのか？　さっき払ったじゃないか.*ちがいます！　今度は返しに来たんです！.*金魚すくいのやつはもう払った/s);
    const money=await p.evaluate(()=>{
      const coins=S.coins;
      document.querySelector('#akane [data-cmd="back"]').click();
      restore();
      const flags=S.akane.run.flags;
      if(!flags.refundShooting||flags.refundFish||flags.refundCandy||S.stage[1])throw Error('refund checkpoint');
      // Simulate the previous release at the goldfish stand, after refund #1.
      S.akane.run={...S.akane.run,version:6,pos:71};
      Akane.option()[1]();
      return coins;
    });
    await ready('02');
    const rest=await play();
    assert.match(rest,/金魚すくい.*綿あめ屋さんはもう払った.*射的屋はもう払った.*一周したぞ.*笑美ちゃん/s);
    assert.match(rest,/たこ焼き.*へー.*そのタコがねえ.*なにか問題が？.*腰痛めちゃった.*代わりの人、まだ、見つかんないの？.*魚屋さんのメモ.*魚辰.*澪さん/s);
    assert.doesNotMatch(rest,/店をたたん|挨拶状|何人いるの|[{}｛｝]/);
    await ready('03');
    const result=await p.evaluate(()=>{
      const {flags,ch}=JSON.parse(localStorage.getItem(saveKey)).akane.run;
      return [ch,S.coins,S.stage[1],flags.refundShooting,flags.refundFish,flags.refundCandy];
    });
    assert.deepEqual(result,[2,money+80,3,true,true,true]);
    const migrated=await p.evaluate(async()=>{
      const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
      key('Escape');
      S.akane={run:{ch:1,version:5,pos:42,flags:{away:true},frame:{cast:{}}}};
      Akane.option()[1]();
      await new Promise(resolve=>requestAnimationFrame(resolve));
      const old=S.akane.run;
      return [old.ch,old.version,old.flags.away,old.frame.map];
    });
    assert.deepEqual(migrated,[1,12,true,'receiver']);
    assert.deepEqual(errors,[]);
    console.log('OK: plaza, two enemies, reload, weekday call, landing, three refunds, Tsukiji');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

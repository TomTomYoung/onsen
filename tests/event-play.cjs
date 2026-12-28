// Enter, fight, restart and leave through the same UI as a player. Accelerate
// the game clock for combat but do not replace damage, party or victory logic.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    p.setDefaultTimeout(18000);
    const key=k=>p.keyboard.press(k);
    const click=s=>p.click('#akane '+s);
    const tab=n=>click('[data-mode="'+n+'"]');
    const choose=id=>click('[data-play="'+id+'"]');
    const record=()=>p.evaluate(()=>[localStorage.getItem(saveKey),JSON.stringify(S)]);
    const room=async()=>{
      const iframe=await p.waitForSelector('.ak-play iframe');
      const f=await iframe.contentFrame();
      await f.waitForFunction(()=>typeof field!=='undefined' && field?.player && el('boot').hidden && document.hasFocus());
      return f;
    };
    const leave=async()=>{
      await p.click('.ak-play [data-return]');
      await p.waitForSelector('.ak-list');
    };
    await p.goto(url);
    await p.click('#q-begin');
    for(let i=0;i<8;i++)await key('a');
    await p.waitForFunction(()=>S.mio.run.after==='meet');
    const line=await p.innerText('#q-msg');
    await p.reload();await p.waitForSelector('.ak-entry');
    const original=await record();
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      const m=window.journey={x:640,y:400,px:0,clicks:0,keys:0,scrolls:0};
      addEventListener('pointermove',e=>{
        m.px+=Math.hypot(m.x-e.clientX,m.y-e.clientY);
        m.x=e.clientX; m.y=e.clientY;
      });
      addEventListener('click',()=>m.clicks++,true);
      addEventListener('keydown',()=>m.keys++,true);
      addEventListener('wheel',()=>m.scrolls++,true);
    });
    await p.click('.ak-entry');await click('.ak-people button:first-child');
    await tab(1);await choose('giant');await click('.ak-line');
    let f=await room();
    const m=await p.evaluate(()=>window.journey);
    assert.deepEqual([m.clicks,m.keys,m.scrolls],[5,0,0]);
    console.log('1280x800, title to giant',m.clicks,'clicks,',Math.round(m.px),'CSS px');
    assert.deepEqual(await f.evaluate(()=>[fight.id,level(),fight.units[0].max,fight.drink,Weapons.get(fight.units[0]).id,S.mio.fused]),['giant',5,48,5,'pipe',false]);
    await f.evaluate(()=>{
      field.scene.pause();
      for(let i=0;i<500&&!fight.result;i++)Battle.tick(100);
    });
    await f.waitForSelector('[data-outcome=lost]');
    await Promise.all([p.waitForEvent('framedetached',child=>child===f),key('a')]);
    const retry=await room();
    assert.notEqual(retry,f);
    assert.deepEqual(await retry.evaluate(()=>[S.mio.run.dry,fight.units[0].hp,fight.hp]),[false,48,100]);
    await key('Backspace');await p.waitForSelector('.ak-fights');
    assert.equal(await p.locator('.ak-grid .sel').getAttribute('data-play'),'giant');
    assert.deepEqual(await record(),original);

    // Advance the entire reel, making the correct choice at each photograph.
    await p.tap('.ak-all');
    const seen=new Set();
    for(const id of ['slime','giant','tanuki','invader','end']){
      const result=await p.evaluate(async()=>{
        const $=s=>document.querySelector('#akane '+s), visited=[];
        let last='';
        for(let j=0;j<300;j++){
          if(document.querySelector('.ak-play'))return {visited,done:false};
          if($('.ak-foot [data-cmd=start]'))return {visited,done:true};
          if(!$('.ak-foot').innerText){
            const deadline=performance.now()+8000;
            while(!$('.ak-line')&&performance.now()<deadline)await new Promise(requestAnimationFrame);
            if(!['黒い警備機','澪'].includes($('.ak-line b')?.textContent))throw Error('Interlude stalled');
          }
          visited.push($('.ak-head span').textContent.slice(0,2));
          if($('.ak-actions')&&$('.ak-foot').innerText.includes('写真に合う')&&last.includes('運動会'))
            $('.ak-actions [data-pick="1"]').click();
          else{
            last=$('.ak-foot').innerText;
            window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
          }
        }
        throw Error('Scene did not finish');
      });
      for(const ch of result.visited)seen.add(ch);
      assert.equal(result.done,id==='end');
      if(result.done)break;
      f=await room();
      const info=await f.evaluate(()=>{
        field.scene.pause();
        const hero=fight.units[0];
        const info=[fight.id,fight.units.map(u=>[u.id,level(u.id),Weapons.get(u).id,u.hp===u.max&&u.mp===6])];
        const wait=fn=>{for(let i=0;i<140&&!fn();i++)Battle.tick(100);if(!fn())throw Error('No progress '+el('combat').innerText)};
        if(fight.id==='giant'){
          const flag=fight.props[0];
          Battle.point(flag.x,flag.y);
          wait(()=>dist(hero,flag)<=flag.range);
          Battle.input('a');
          wait(()=>S.mio.run.dry);
          Battle.key('ArrowDown',true);
          wait(()=>dist(hero,fight.aim)>95);
          Battle.key('ArrowDown',false);
          wait(()=>!fight.aim);
        }
        Battle.point(fight.enemy.x,fight.enemy.y);
        for(let i=0;i<300&&!fight.result;i++){
          if(!hero.queue&&!fight.action&&dist(hero,fight.enemy)<=190)Battle.input(hero.mp>=3?'d':'a');
          Battle.tick(100);
        }
        return [...info,fight.result,hero.actions];
      });
      console.log(...info);
      assert.equal(info[0],id);assert.equal(info[2],'won');
      assert.equal(info[1].length,id==='tanuki'?4:1);
      assert(info[1].every(u=>u[3]&&u[2]!=='bare'));
      await key('a');
      await p.waitForSelector('.ak-play',{state:'detached'});
      assert.deepEqual(await record(),original);
    }
    assert.equal(seen.size,23);
    await key('s');await key('e');
    await p.setViewportSize({width:800,height:450});
    const ids=await p.locator('.ak-maps button').evaluateAll(bs=>bs.map(b=>b.dataset.play));
    assert.equal(ids.length,24);
    for(const id of ids){
      await p.tap('[data-play="'+id+'"]');
      f=await room();
      const start=await f.evaluate(()=>{
        const q=S.mio.run;
        return [EventPlay.current.key,q?MioField.pass(q.x,q.y):ground(S.x,S.y,S.area),q?q.hp===q.max:S.hp===maxHP()];
      });
      assert.deepEqual(start,[id,true,true]);
      if(['morning','outing','couple'].includes(id)){
        await f.tap('#familyBtn');
        const [choice,scene]={morning:['翌朝７時まで休む','big'],outing:['史郎の外出','night'],couple:['夫婦の事情（','shift']}[id];
        await f.locator('#overlay button').filter({hasText:choice}).tap();
        assert.equal(await f.evaluate(()=>S.mio.at),scene);
      }
      if(id==='spring'||id==='rope'||id==='women'||id==='summit'||id==='woods'){
        const after=await f.evaluate(()=>{
          field.scene.pause();
          const q=S.mio.run;
          function walk(k,ticks){
            MioField.key(k,true);
            for(let i=0;i<ticks&&!fight&&!q.talk.length;i++)MioField.tick(i*60,60);
            MioField.key(k,false);
          }
          function ok(){MioField.key('a',true);MioField.key('a',false)}
          const id=EventPlay.current.key;
          if(id==='women'){
            walk('ArrowUp',11);if(q.map==='bandai')ok();
            if(q.map!=='women')throw Error('Door');
            MioField.tick(0,0);
            MioField.click({x:959-144,y:313-94});
            for(let i=0;i<150&&!q.talk.length;i++)MioField.tick(i*60,60);
          }else if(id==='woods'||id==='summit')walk('ArrowUp',14);
          else if(id==='rope')walk('ArrowLeft',9);
          if(!fight&&!q.talk.length)ok();
          if(id!=='summit')for(let i=0;i<40&&!fight&&q.talk.length;i++)ok();
          return [q.map,q.step,fight?.id,fight?.units.length,q.x,q.y];
        });
        console.log(id,after);
        if(id==='woods')assert.equal(after[3],4);
        if(id==='summit')assert.equal(after[0],'spring');
        if(id==='women')assert.equal(after[2],'slime');
        if(id==='rope')assert.equal(after[2],'invader');
        if(id==='spring')assert.equal(after[2],'giant');
      }
      await leave();
    }
    await key('s');
    for(const id of [1,2]){
      await click('.ak-people [data-pick="'+id+'"]');await tab(2);await choose('story'+id);
      f=await room();
      await f.click('#goal');await f.getByText('もう一つの話',{exact:true}).click();
      await f.getByText(id===1?'手伝う':'この回を予約する',{exact:true}).click();
      await f.getByText('出発する',{exact:true}).click();
      await f.waitForSelector('#akane .ak-foot');
      await leave();await key('s');
    }
    await key('s');
    assert.deepEqual(await record(),original);
    await p.click('#restart [data-return]');
    assert.equal(await p.innerText('#q-msg'),line);
    assert.deepEqual(errors,[]);
    console.log('24 starts, four fights, retry, resident stories, isolation and resume OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

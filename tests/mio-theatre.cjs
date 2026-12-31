const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
    p.setDefaultTimeout(14000);
    const record=()=>p.evaluate(()=>[localStorage.getItem(saveKey),JSON.stringify(S)]);
    const key=k=>p.keyboard.press(k);
    const click=s=>p.click('#akane '+s);
    await require('./open-game.cjs')(p,url);
    await p.waitForSelector('.ak-entry');
    await p.evaluate(()=>document.fonts.ready);
    const before=await record();
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      const m=window.journey={x:640,y:400,distance:0,clicks:[],keys:0,wheels:0};
      addEventListener('pointermove',e=>{
        m.distance+=Math.hypot(m.x-e.clientX,m.y-e.clientY);
        m.x=e.clientX;m.y=e.clientY;
      });
      addEventListener('click',e=>m.clicks.push(e.target.closest('button')?.innerText),true);
      addEventListener('keydown',()=>m.keys++,true);
      addEventListener('wheel',()=>m.wheels++,true);
    });
    await p.click('.ak-entry');
    const people=p.locator('.ak-people button');
    assert.equal(await people.count(),30);
    assert.match(await people.first().innerText(),/^01\s+三浦 澪/);
    assert.match(await people.nth(1).innerText(),/^02\s+野中 茜/);
    await people.first().click();
    assert.equal(await p.locator('.ak-grid button:not(.ak-all)').count(),23);
    await click('[data-pick="0"]');
    assert.match(await p.innerText('.ak-text'),/真ん中に温泉/);
    const m=await p.evaluate(()=>window.journey);
    console.log('1280x800, center to first line',m.clicks,Math.round(m.distance),'CSS px');
    assert.deepEqual([m.clicks.length,m.keys,m.wheels],[3,0,0]);
    await key('a');await key('Backspace');
    assert.match(await p.innerText('.ak-text'),/真ん中に温泉/);
    await click('[data-cmd=pause]');await key('a');
    assert.match(await p.innerText('.ak-text'),/真ん中に温泉/);
    await click('[data-cmd=pause]');await key('s');
    await p.setViewportSize({width:800,height:450});
    // Replay both branches, try a wrong answer in both photos, and check
    // the dialogue against the actual box on a small landscape screen.
    const result=await p.evaluate(async()=>{
      const $=s=>document.querySelector('#akane '+s);
      const press=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
      const overflow=[],reports=[];
      const inspect=()=>{
        const foot=$('.ak-foot').getBoundingClientRect();
        for(const e of document.querySelectorAll('#akane .ak-line>span,#akane .ak-head,#akane .ak-actions,#akane .ak-actions button')){
          const r=e.getBoundingClientRect();
          if((e.closest('.ak-foot')&&(r.bottom>foot.bottom+1||r.top<foot.top-1))||
            e.scrollWidth>e.clientWidth+2 || e.scrollHeight>e.clientHeight+2)
            overflow.push(e.innerText.slice(0,45));
        }
      };
      async function watch(i,alt){
        $('.ak-grid [data-pick="'+i+'"]').click();
        const lines=[],seen=new Set();
        for(let j=0;j<100;j++){
          if($('.ak-foot [data-cmd=start]')) {
            if(!lines.length)throw Error('Empty '+i);
            $('[data-cmd=back]').click();
            return lines.join(' ');
          }
          inspect();
          const text=$('.ak-foot').innerText;
          if(!text){
            // Rapid advance cannot bypass the silent return or read its next line.
            assertInterlude();
            press('a');
            assertInterlude();
            const deadline=performance.now()+8000;
            while(!$('.ak-line')&&performance.now()<deadline)await new Promise(requestAnimationFrame);
            if($('.ak-line b')?.textContent!==(i===8?'黒い警備機':'澪'))throw Error('Missing line after interlude');
            continue;
          }
          if(text.includes('＠')||text.includes('undefined'))throw Error(text);
          lines.push(text);
          const options=[...document.querySelectorAll('#akane .ak-actions [data-pick]')];
          if(options.length){
            let pick=alt?1:0;
            if(text.includes('写真に合う')){
              const sports=$('.ak-head span').textContent;
              const last=lines.at(-2);
              pick=last.includes('運動会')?1:0;
              const id=sports+pick;
              if(alt&&!seen.has(id)){seen.add(id);pick=1-pick;}
            }
            options[pick].click();
          }else press('a');
        }
        throw Error('Loop '+i+' '+lines.slice(-3));
      }
      function assertInterlude(){
        if(!/^09|^10/.test($('.ak-head span').textContent)||$('.ak-line'))throw Error('Unexpected interlude');
      }
      for(let i=0;i<23;i++)reports.push(await watch(i,false));
      const alt=[];
      for(const i of [7,16,17,18,20,22])alt.push(await watch(i,true));
      return {reports,alt,overflow:[...new Set(overflow)]};
    });
    assert.deepEqual(result.overflow,[]);
    const {reports,alt}=result;
    assert.match(reports[0],/大家の三浦/);
    assert.match(reports[6],/逃げろ/);
    assert.match(reports[8],/我々に逆らうつもりか。.*ええい、まとめて始末してくれる/s);
    assert.match(reports[9],/合体/);
    assert.match(reports[10],/ナノマシン.*男気が目に染みたんや.*弟子にしてくれ.*働かせてくれ.*いいの！？/s);
    assert.match(reports[16],/ファスナー/);
    assert.match(alt[1],/赤土をつけてきた日/);
    assert.match(alt[1],/午後１時は授業/);
    assert.match(alt[1],/ファスナー/);
    assert.match(alt[2],/幕のこっち/);
    assert.match(alt[3],/僕が押さえて/);
    assert.match(alt[4],/鈴の劇団/);
    assert.match(alt[5],/お茶/);
    assert.match(reports[22],/今晩/);
    // One visible speaker. The grounded transporter is only a battle interaction.
    assert.match(reports[6],/わしの輸送船/);
    assert.match(reports[6],/そこの岩陰にいる男と女/);
    assert.match(alt[0],/輸送船の方へ/);
    assert.doesNotMatch([reports[6],reports[8],reports[9]].join(' '),/こちら本隊|警備機、|円盤からの声|離脱しろ/);
    const flight=await p.evaluate(()=>{
      const shots=MioTheatre.prepare().slice(6,10).flatMap(ch=>ch.steps).filter(s=>s.q);
      const state=cue=>shots.find(s=>s.focus===cue).q;
      const at=(cue,t)=>RpgPaint.patrolPose(state(cue),t);
      const actors=(cue,t)=>SpringStage.actors(state(cue),t);
      const cam=SpringStage.camera(state('question'),0);
      const above=(2*(SpringStage.hover.y-39)-cam.y)*cam.zoom;
      const phone=state('flow'),early=SpringStage.returnFlight(phone,0),late=SpringStage.returnFlight(phone,8500);
      const path=shot=>Array.from({length:71},(_,i)=>RpgPaint.patrolPose(shot.pose,shot.pose.returnAt+i*20));
      return {
        before:at('care',5000),entry:[0,1250,2340,2520,3130,3830].map(t=>at('arrival',t)),
        speakers:shots.filter(s=>s.who==='黒い警備機').map(s=>s.focus),
        hover:at('question',0),wreck:SpringStage.wreck,above,
        shot:at('control',300),leaving:at('control',920),gone:at('control',1350),
        absent:['regroup','recover','lift','flow'].map(k=>at(k,1570)),
        battle:MioTheatre.prepare()[7].steps.filter(s=>s.q).map(s=>RpgPaint.patrolPose(s.q,2000)),
        phone:at('flow',12000),early:path(early),late:path(late),target:at('target',0),
        beforeReturn:RpgPaint.patrolPose(early.pose,early.pose.returnAt-1),
        turn:early.pose.returnAt,exit:at('repel',1800).x,after:at('landIn',0),
        waiting:actors('arrival',100),first:actors('arrival',1150),second:actors('arrival',1740),cover:actors('arrival',2350),
        pulse:actors('control',1050),out:actors('control',1800),last:actors('control',2720),
        ready:actors('control',3200),
        held:actors('search',2200),caught:actors('found',330),
        start:actors('shield',0),block:actors('shield',840),
        fallen:actors('hit',800),kneel:actors('worry',720),
      };
    });
    assert.deepEqual(flight.speakers,['question','found','charge','target','lockOn','repel']);
    assert.equal(flight.before,null);
    assert.deepEqual(flight.entry.slice(0,3),[null,null,null]);
    assert(flight.entry[3].x>672 && flight.entry[4].x<672);
    assert.equal(flight.entry[5].x,flight.hover.x);
    assert.equal(flight.entry[5].y,flight.hover.y);
    assert.equal(flight.wreck.x,flight.hover.x);
    assert(flight.wreck.y-flight.hover.y>90 && flight.above>54);
    for(const who of ['hero','mio']){
      assert(flight.cover[who].x < flight.waiting[who].x-65);
      assert.equal(flight.pulse[who].x,flight.cover[who].x);
      assert.equal(flight.cover[who].duck,1);
      assert.equal(flight.held[who].duck,1);
      assert(flight.caught[who].duck<1);
    }
    assert.equal(flight.first.mio.x,flight.waiting.mio.x);
    assert.equal(flight.second.hero.x,flight.cover.hero.x);
    assert.equal(flight.out.mio.x,flight.cover.mio.x);
    assert(flight.out.hero.x>flight.cover.hero.x);
    assert.equal(flight.last.hero.x,flight.ready.hero.x);
    assert(flight.last.mio.x>flight.cover.mio.x);
    assert.equal(flight.shot.x,flight.hover.x);
    assert(flight.leaving.x>flight.hover.x && flight.leaving.x<672);
    assert.equal(flight.gone,null);
    assert(flight.absent.concat(flight.battle).every(x=>x===null));
    assert.equal(flight.phone,null);
    assert.equal(flight.beforeReturn,null);
    assert(flight.turn>990);
    assert.deepEqual(flight.early,flight.late);
    assert(flight.early[0].x-43*flight.early[0].scale>672);
    assert(flight.early[23].x<630 && flight.early[23].y<190);
    assert(flight.early[44].y>210 && flight.early[44].y<270);
    for(const [i,pose] of flight.early.entries()){
      const prev=flight.early[i-1]||pose;
      assert(pose.x<=prev.x && pose.y>=prev.y && Math.hypot(pose.x-prev.x,pose.y-prev.y)<7);
    }
    assert.deepEqual(flight.early.at(-1),flight.target);
    assert(flight.start.hero.x<flight.start.mio.x);
    assert(flight.block.mio.x<flight.block.hero.x && flight.block.hero.x<flight.target.x);
    assert.equal(flight.fallen.hero.fall,1);
    assert(flight.kneel.mio.x>flight.fallen.mio.x && flight.kneel.mio.duck);
    assert(flight.exit>672+43);
    assert.equal(flight.after,null);
    // Check both paths through every later staged scene on the actual canvas.
    const staged=await p.evaluate(()=>{
      const chapters=MioTheatre.prepare();
      const c=document.createElement('canvas');c.width=960;c.height=456;
      const ctx=c.getContext('2d');
      const seen=new Set();
      for(const chapter of chapters.slice(6))for(const s of chapter.steps){
        if(!s.q&&!s.view)continue;
        const k=s.q?MioScenes.scene(s.q):s.id;
        if(k)seen.add(k);
        for(const t of [0,300,810,1400,2520,4000])MioTheatre.draw(ctx,s,s,t);
      }
      return [...seen];
    });
    for(const k of ['soak','window','sign','fountain','knock','sleeve','pull','father','unzip','camera','visit','tea'])assert(staged.includes(k),k);
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.deepEqual(await p.evaluate(()=>{
      const steps=MioTheatre.prepare()[6].steps;
      const q=k=>steps.find(s=>s.focus===k).q;
      return [RpgPaint.patrolPose(q('arrival'),0),SpringStage.actors(q('arrival'),0).mio.duck,
        RpgPaint.patrolPose(q('watch'),0).x,RpgPaint.patrolPose(q('control'),0)];
    }),[null,1,flight.hover.x,null]);
    await p.emulateMedia({reducedMotion:'no-preference'});
    // Start continuous playback via touch. Use the real advance key to
    // fast-forward ordinary lines. Take the correct answer at both prompts.
    await p.tap('#akane .ak-all');
    const chain=await p.evaluate(async()=>{
      const $=s=>document.querySelector('#akane '+s);
      const visited=new Set();
      let last='';
      for(let j=0;j<300;j++){
        if($('.ak-foot [data-cmd=start]'))return [...visited];
        if(!$('.ak-foot').innerText){
          const deadline=performance.now()+8000;
          while(!$('.ak-line')&&performance.now()<deadline)await new Promise(requestAnimationFrame);
          if(!$('.ak-line'))throw Error('Return flight stalled');
        }
        visited.add($('.ak-head span').textContent.slice(0,2));
        if($('.ak-actions')&&$('.ak-foot').innerText.includes('写真に合う')&&last.includes('運動会'))
          $('.ak-actions [data-pick="1"]').click();
        else{
          last=$('.ak-foot').innerText;
          window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
        }
      }
      throw Error('Continuous replay did not finish');
    });
    assert.equal(chain.length,23);
    await key('s');await key('s');
    assert.match(await p.innerText('.ak-people .sel'),/三浦 澪/);
    await key('ArrowRight');await key('a');
    assert.match(await p.innerText('.ak-list header'),/野中 茜/);
    await key('s');await key('PageDown');await key('ArrowUp');
    await key('s');
    assert.deepEqual(await record(),before);

    // Leave the game halfway through an actual call, inspect the ending,
    // then continue on the same line. The real save must be untouched.
    await p.tap('#q-begin');
    for(let i=0;i<8;i++)await key('a');
    await p.waitForFunction(()=>S.mio.run.after==='meet');
    const line=await p.innerText('#q-msg');
    await p.reload();await p.waitForSelector('.ak-entry');
    const saved=await record();
    await p.tap('.ak-entry');await p.tap('.ak-people button:first-child');
    await p.tap('.ak-grid [data-pick="22"]');
    assert.match(await p.innerText('.ak-line'),/あの人、ちゃんと/);
    await p.tap('[data-cmd=back]');await p.tap('[data-cmd=exit]');
    assert.deepEqual(await record(),saved);
    await p.click('#restart [data-return]');
    assert.equal(await p.innerText('#q-msg'),line);
    await require('./open-game.cjs')(p,url+'?events=mio');
    await p.waitForSelector('#akane .ak-list');
    assert.match(await p.innerText('.ak-list header'),/三浦 澪/);
    // The first row is solid. A tap on the actor or label should reach the
    // same accessible spot as a tap on the original aisle interaction.
    const seat=await browser.newPage({viewport:{width:1056,height:660}});
    seat.on('pageerror',e=>errors.push(e.message));
    seat.setDefaultTimeout(12000);
    await require('./open-game.cjs')(seat,url);
    await seat.click('#q-begin');
    await seat.waitForFunction(()=>S.mio?.run?.talk?.length>0);
    for(const [x,y] of [[586,350],[500,350],[502,391],[408,311]]){
      await seat.evaluate(()=>MioField.start('show',{map:'stage',x:592,y:522,dir:2,step:'find',ally:true}));
      await seat.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      await seat.evaluate(([x,y])=>MioField.click({x:x-112,y:y-227}),[x,y]);
      await seat.waitForFunction(()=>S.mio.run.found==='double');
      assert.equal(await seat.evaluate(()=>S.mio.run.after),'transform');
      await seat.evaluate(()=>MioField.reset());
    }
    assert.deepEqual(errors,[]);
    console.log('Mio: 23 scenes, six alternative paths, continuous play, touch and mid-call resume OK');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

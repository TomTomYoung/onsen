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
    await p.goto(url);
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
    const result=await p.evaluate(()=>{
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
      function watch(i,alt){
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
      for(let i=0;i<23;i++)reports.push(watch(i,false));
      const alt=[7,16,17,18,20,22].map(i=>watch(i,true));
      return {reports,alt,overflow:[...new Set(overflow)]};
    });
    assert.deepEqual(result.overflow,[]);
    const {reports,alt}=result;
    assert.match(reports[0],/大家の三浦/);
    assert.match(reports[6],/逃げろ/);
    assert.match(reports[9],/合体/);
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
    assert.match(alt[0],/輸送船の方へ/);
    assert.doesNotMatch([reports[6],reports[8],reports[9]].join(' '),/こちら本隊|警備機、|円盤からの声|離脱しろ/);
    const flight=await p.evaluate(()=>{
      const shots=MioTheatre.prepare().slice(6,10).flatMap(ch=>ch.steps).filter(s=>s.q);
      const at=(cue,t)=>RpgPaint.patrolPose(shots.find(s=>s.focus===cue).q,t);
      return {
        before:RpgPaint.patrolPose(shots[0].q,2000),
        speakers:shots.filter(s=>s.who==='黒い警備機').map(s=>s.focus),
        x:[0,530,920,1700].map(t=>at('arrival',t).x),
        ask:at('question',0).x, swoop:[at('flow',0).x,at('flow',820).x,at('flow',1500).x],
        target:at('target',0).x, exit:at('repel',1800).x, after:at('landIn',0)
      };
    });
    assert.deepEqual(flight.speakers,['question','found','charge','target','repel']);
    assert.equal(flight.before,null);
    assert(flight.x[0]>615+43 && Math.abs(flight.x[1]-527)<20 && flight.x[2]<410);
    assert.equal(flight.x[3],flight.ask);
    assert(flight.ask<285 && flight.swoop[0]<flight.swoop[1] && flight.swoop[1]<flight.target);
    assert.equal(flight.swoop[2],flight.target);
    assert(flight.exit>672+43);
    assert.equal(flight.after,null);
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await p.evaluate(()=>{
      const s=MioTheatre.prepare()[6].steps.find(s=>s.focus==='arrival');
      return RpgPaint.patrolPose(s.q,0).x;
    }),flight.ask);
    await p.emulateMedia({reducedMotion:'no-preference'});
    // Start continuous playback via touch. Use the real advance key to
    // fast-forward ordinary lines. Take the correct answer at both prompts.
    await p.tap('#akane .ak-all');
    const chain=await p.evaluate(()=>{
      const $=s=>document.querySelector('#akane '+s);
      const visited=new Set();
      let last='';
      for(let j=0;j<300;j++){
        if($('.ak-foot [data-cmd=start]'))return [...visited];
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
    await p.goto(url+'?events=mio');
    await p.waitForSelector('#akane .ak-list');
    assert.match(await p.innerText('.ak-list header'),/三浦 澪/);
    assert.deepEqual(errors,[]);
    console.log('Mio: 23 scenes, six alternative paths, continuous play, touch and mid-call resume OK');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

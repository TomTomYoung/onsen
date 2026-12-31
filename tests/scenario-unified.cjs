'use strict';
// Exercise the editing surface AND the game's manuscript loader. Do not infer
// API support from which commands happen to appear in the shipped stories.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const open=require('./open-game.cjs');
const url=pathToFileURL(require.resolve('../scenario-editor.html')).href+'#edit';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:812}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await open(page,url);
    await page.waitForSelector('#se-script');
    await page.click('#se-api');
    await page.waitForSelector('#api-list button');
    const counts=await page.evaluate(async()=>{
      const check=(ok,what)=>{if(!ok)throw Error(what)};
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.canvas.width=960;ctx.canvas.height=456;
      const combined={...window.ON_SCENARIO},books=[];
      const marker='checkDirect';
      const total={people:0,scenes:0,commands:0,direct:0};
      const ops=Scenario.commands;
      check(new Set(ops).size===33,'API registry');
      // In every original chapter insert a performance after the first command,
      // BEFORE adding any new cut. Then append identical API calls to each story.
      for(let k=1;k<=30;k++){
        const file=ScenarioDocument.names[k-1],raw=ScenarioDocument.original(k);
        const book=ScenarioBook.split(raw);
        // Read the exact calls offered by the UI. Combine them only in this
        // loader test, since full chapters require completed item transfers.
        const sample={title:'全命令の照合',stage:'combined',actors:{hero:'悠介',heroine:residents[k-1].name,guest:'係員'},
          rigs:{hero:'hero',heroine:'w'+k,guest:'worker'},props:['pouch','envelope'],
          items:{pouch:{owner:'hero'},envelope:{inside:'pouch'}}};
        const order=ops.filter(op=>!['offer','give','put','label','jump'].includes(op)).concat('give','put','jump');
        const demo=Scenario.define(sample,s=>{
          for(const op of order){
            const sel=document.getElementById('si-op');
            sel.value=op;sel.onchange();
            const text=document.getElementById('api-input').value;
            const {calls}=ScenarioDraft.read(text,sample);
            for(const c of calls){
              const a=c.args;
              if(c.op==='cut')a[0]='begin'+op;
              if(c.op==='label'||c.op==='jump')a[0]='end';
              if(c.op==='voice')a[1]='guest';
              s[c.op](...a);
            }
          }
        });
        const extra=ScenarioDraft.source(demo).split('}, s => {')[1].split('\n});')[0]
          .replaceAll("'end'","'catalogueEnd'").replaceAll("'cancel'","'catalogueCancel'").replaceAll('pouch','trialPouch').replaceAll('envelope','trialEnvelope')
          .replaceAll("'guest'","'trialGuest'").replaceAll('guest:', 'trialGuest:')
          .replace(/(s\.(?:cut|enter|exit|walk|run|stepBack|slide|act|face|strike|pose|stage|camera|pause|say|voice|offer|receive|give|put|open|visit|choice|battle)\(')/g,'$1check.');
        const out=[];
        for(const p of book.pages){
          const {spec,calls}=ScenarioDraft.parse(p.text);
          const params={...spec,
            props:[...spec.props||[],'trialPouch','trialEnvelope'],
            items:{...spec.items,trialPouch:{owner:'hero'},trialEnvelope:{inside:'trialPouch'}},
            performers:{...spec.performers,trialGuest:sample.actors.guest,heroine:residents[k-1].name},
            rigs:{...spec.rigs,trialPouch:'pouch',trialEnvelope:'envelope',trialGuest:'worker',heroine:'w'+k}};
          const i=calls[0].end;
          const original=p.text.slice(p.text.indexOf('}, s => {')+9,i);
          const direct=[
            "s.enter('checkEnter','apiActor',[838,350,-108,'w"+k+"'],320);",
            "s.walk('"+marker+"','apiActor',{to:[630,350]});",
            "s.run('checkRun','apiActor',{to:[895,350]});",
            "s.exit('checkExit','apiActor',200);"
          ].join('\n');
          out.push('// @scene '+p.name+'\nScenario.define('+JSON.stringify(params)+', s => {'+
            original+'\n'+direct+'\n'+p.text.slice(i,p.text.lastIndexOf('});'))+extra+'\n});');
        }
        combined[file]=book.header+'\n\n'+out.join('\n\n');
        books.push([file,Scenario.calls(demo).length]);
      }
      const game=ScenarioBook.read(combined);
      for(const [n,[file,count]] of books.entries()){
        const k=n+1;
        await ScenarioPreview.load(k);
        const edited=ScenarioDocument.compile(combined[file],k);
        total.people++;
        for(const [i,part] of edited.pages.entries()){
          const where=file+' / '+(i+1);
          const scene=game.scenes(k)[i],source=Scenario.calls(scene),result=part.result;
          check(JSON.stringify(scene)===JSON.stringify(result.scene),where+' game/editor mismatch');
          const walk=source.find(c=>c.args[0]===marker);
          const rows=result.rows;
          const direct=rows[walk.pos].beat;
          check(direct.prev.cast.apiActor.x===838&&direct.frame.cast.apiActor.x===630,where+' origin');
          check(direct.step.motion.tracks.apiActor.action.steps>0,where+' walk cycle');
          check(!rows[walk.pos+2].beat.frame.cast.apiActor,where+' exit');
          for(const r of rows.slice(walk.pos-1,walk.pos+3)){
            ctx.reset();ScenarioPreview.draw(ctx,r.beat,.5,350,900);
          }
          total.direct++;
          const calls=source.slice(-count),used=new Set();
          const run=ScenarioPlayer.start(i);
          for(const c of calls){
            const r=rows[c.pos],s=scene.steps[c.pos],b=r.beat;
            const at=where+' / '+c.op;
            const pos=result.calls[source.indexOf(c)];
            check(part.text.slice(pos.from,pos.end).startsWith('s.'+c.op+'('),at+' editor offset');
            if(c.op==='walk'){
              check(b.prev.cast.heroine.x===655&&b.frame.cast.heroine.x===520,at+' walk');
              check(b.step.motion.tracks.heroine.action.rig==='w'+k,at+' identity');
            }
            if(c.op==='move')check(b.step.action.steps>0&&b.frame.cast.hero.x===540,at+' gait');
            if(c.op==='screen')check(b.step.fx[0]==='flash',at+' effect');
            if(c.op==='enter')check(b.frame.cast.trialGuest,at+' entry');
            if(c.op==='emote')check(s.emotion?.kind==='question',at+' emote');
            if(c.op==='shot')check(s.shot?.progress===1,at+' exposure');
            if(c.op==='pose')check(s.gesture?.kind==='inspectGround',at+' pose');
            if(c.op==='voice')check(!b.frame.cast.trialGuest,at+' offstage');
            if(c.op==='exit'){
              check(b.prev.cast.trialGuest&&!b.frame.cast.trialGuest,at+' exit');
              if(c.args[0]==='check.gone')check(Object.keys(b.prev.cast).join()==='trialGuest'&&
                !Object.keys(b.frame.cast).length,at+' exit must leave an empty stage');
            }
            if(c.op==='act')check(s.action.row===0&&Object.keys(b.frame.cast).join()==='hero'&&
              !!b.frame.cast.hero.guarding===(s.action.op==='brace'),at+' solo action');
            if(c.op==='strike')check(s.action.slot===k&&!b.frame.cast.hero,at+' strike');
            if(c.op==='receive')check(s.world.items.trialPouch.owner==='heroine',at+' transfer');
            if(c.op==='give')check(s.world.items.trialEnvelope.owner==='hero',at+' give');
            if(c.op==='field')check(s.q.talk.length===1,at+' dialogue');
            if(c.op==='battle')check(s.encounter.foes.length===1,at+' battle');
            if(c.op==='visit')check(s.visit==='door',at+' visit');
            if(c.op==='task'){
              run.pos=c.pos;const view=EpisodeGames.view(s,run,game.settings);
              view.act(0);check(run.flags.dinner&&run.pos===c.pos+1,at+' decision');
            }
            if(c.op==='record'||c.op==='jump'){
              run.pos=c.pos;ScenarioPlayer.advance(scene,run,s);
              check(run.flags.checked,at+' flag');
              if(c.op==='jump')check(scene.steps[run.pos]?.label==='catalogueEnd',at+' target');
            }
            check(Number.isFinite(r.ms)&&r.ms>0,at+' duration');
            ctx.reset();ScenarioPreview.draw(ctx,b,.46,400,1600);
            used.add(c.op);
          }
          check(ops.every(op=>used.has(op)),where+' missing operation');
          total.scenes++;total.commands+=used.size;
        }
      }
      return total;
    });
    await page.click('#se-live');
    console.log(counts);
    assert.deepEqual(counts,{people:30,scenes:465,commands:15345,direct:465});
    // Check both visible menus for every manuscript. Exercise each filter,
    // including commands which have no occurrences in the original file.
    for(let k=1;k<=30;k++){
      await page.evaluate(async k=>{
        const get=id=>document.getElementById('se-'+id),p=get('person');
        p.value=String(k);
        await p.onchange({target:p});
        const options=[...get('filter').options].slice(1).map(o=>o.value);
        if(options.join()!==Scenario.commands.join()||!get('error').hidden)
          throw Error('Editor command list '+k+' '+get('error').textContent);
        get('api').click();
      },k);
      await page.waitForSelector('#si-body');
      await page.evaluate(k=>{
        const get=id=>document.getElementById('si-'+id),menu=get('op');
        if(menu.options.length!==33)throw Error('API list '+k);
        for(const op of Scenario.commands){
          menu.value=op;menu.dispatchEvent(new Event('change'));
          if(get('method').textContent!=='s.'+op||!get('code').textContent.includes('s.'+op+'('))
            throw Error('Missing example '+k+'/'+op);
          if(k!==2&&!get('origin').textContent.includes(residents[k-1].name))
            throw Error('Wrong heroine '+k+'/'+op);
          get('before').click();get('after').click();
        }
        document.getElementById('se-live').click();
      },k);
    }
    console.log('Both menus and before/after previews: 30 x 33 OK');
    await page.selectOption('#se-person','3');
    await page.waitForFunction(()=>document.querySelector('#se-info').textContent.includes('766 命令'));
    const raw=await page.inputValue('#se-script');
    assert.equal(await page.locator('#se-filter option').count(),34);
    await page.selectOption('#se-filter','walk');
    await page.waitForSelector('#si-body');
    assert.equal(await page.inputValue('#si-op'),'walk');
    assert.match(await page.textContent('#si-origin'),/直美/);
    await page.click('#si-after');
    assert.match(await page.inputValue('#api-input'),/s\.walk\("approach"/);
    await page.click('#se-live');
    assert.equal(await page.inputValue('#se-script'),raw);
    assert.deepEqual(errors,[]);
    console.log('Unused operation, actor-specific rehearsal, edit and return OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

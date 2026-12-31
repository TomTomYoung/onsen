'use strict';
// Check who and what is allowed on screen, not just the object that changed.
// Also compare the whole exit image to a separately drawn, empty playground.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1590,height:865}}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const url=pathToFileURL(resolve(process.argv[2]||require.resolve('../scenario.html'))).href;
    await require('./open-game.cjs')(p,url+'#api');
    await p.waitForSelector('#api-list button');
    const result=await p.evaluate(async()=>{
      const get=id=>document.getElementById(id);
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      const fire=(id,v,type='change')=>{
        const node=get(id);node.value=v;node.dispatchEvent(new Event(type));
      };
      const select=op=>get('api-list').querySelector('[data-op="'+op+'"]').click();
      const before=()=>get('si-before').click(),after=()=>get('si-after').click();
      const edit=text=>{fire('api-input',text,'input');get('api-run').click()};
      // One set means unchanged membership. Two sets mean before and after.
      const cast={
        cut:'',enter:['','guest'],exit:['guest',''],walk:'heroine',run:'heroine',stepBack:'heroine',
        slide:'pouch',act:'hero',face:'heroine',strike:'guest heroine',emote:'heroine',pose:'heroine',
        stage:['','hero heroine'],camera:'',pause:'heroine',say:'heroine',voice:'',
        offer:'hero heroine pouch',receive:'hero heroine pouch',give:'envelope hero heroine',
        put:'heroine pouch',open:['heroine pouch','envelope heroine pouch'],
        visit:'',choice:'',battle:'guest hero',shot:'hero',field:'hero',move:'hero',
        screen:'',task:'',label:'',jump:'',record:''
      };
      check(Scenario.commands.length===Object.keys(cast).length&&Scenario.commands.every(op=>op in cast),'coverage');
      const reference=document.createElement('canvas');
      reference.width=960;reference.height=456;
      const blank=Scenario.define({stage:'blank',title:'背景',actors:{}},s=>s.cut('empty','play','遊び場',{}));
      ScenarioInspector.paint(reference,ScenarioPlayer.rehearse(blank).beats[0],1,0);
      const pixels=canvas=>new Uint32Array(canvas.getContext('2d').getImageData(0,0,960,456).data.buffer);
      const empty=pixels(reference);
      const clean=where=>{
        const screen=get('si-screen'),data=pixels(screen);
        check(screen.height===456,where+' extra caption');
        for(let i=0;i<data.length;i++)if(data[i]!==empty[i])throw Error(where+' residue at '+i%960+','+Math.floor(i/960));
      };
      const original=ScenarioPlayer.draw;
      let frame,draws=0;
      ScenarioPlayer.draw=function(ctx,beat,...args){
        frame=beat;
        return original.call(this,ctx,beat,...args);
      };
      function inspect(k,op,phase,expected=cast[op]){
        const where=k+' '+op+' '+phase;
        frame=undefined;
        if(phase===0)before();
        else if(phase===1)after();
        else fire('si-time',500,'input');
        check(frame,where+' missing redraw');
        const ids=Object.keys(frame.frame.cast).sort().join(' ');
        const allow=Array.isArray(expected)?expected[Number(phase>0)]:expected;
        check(ids===allow,where+' expected ['+allow+'] got ['+ids+']');
        const step=frame.step;
        const tracks=Object.keys(step.motion.tracks||{});
        check(tracks.every(id=>Object.hasOwn(frame.frame.cast,id)),where+' unexpected motion '+tracks);
        if(ids.includes('heroine'))check(frame.frame.cast.heroine.k==='w'+k,where+' wrong costume');
        if(!['say','emote','voice','field','choice','task'].includes(op))
          check(get('si-screen').height===456,where+' extra text panel');
        if(!ids&&frame.frame.map==='play'&&['exit','enter','stage','label','record','jump'].includes(op))clean(where);
        draws++;
      }
      let runs=0,edits=0;
      try{
        for(let k=1;k<=30;k++){
          const selectPerson=get('se-person');selectPerson.value=k;
          await selectPerson.onchange({target:selectPerson});
          for(let i=0;i<360&&!get('api-list')?.children.length;i++)await new Promise(requestAnimationFrame);
          check(get('api-list')?.children.length===33,'list '+k);
          const raw=get('se-script').value;
          const order=Object.keys(cast);
          // Recreate the reported leak before repeating with a new order.
          select('open');after();select('exit');before();after();clean(k+' open → exit');
          for(const op of k%2?order:order.reverse()){
            // Preview interactive entries here. Their actual game frames,
            // choices and results are exercised separately in scenario-api-list.
            if(['choice','battle','task'].includes(op))fire('si-op',op);
            else select(op);
            check(get('si-origin').textContent.includes('全命令の用例')&&get('api-input').value.startsWith('s.'+op+'('),k+' wrong example '+op);
            for(const phase of [0,.5,1])inspect(k,op,phase);
            runs++;
            if(op==='act'){
              fire('api-actor','heroine');
              for(const kind of ['brace','lunge','recoil']){
                fire('api-variant',kind);
                for(const phase of [0,.5,1])inspect(k,op,phase,'heroine');
              }
            }
            if(!['choice','battle','task'].includes(op)){
              // Reparse the exact same call in a different spelling.
              edit(get('api-input').value.replace('(','( '));
              check(!get('api-message').classList.contains('error'),k+' '+op+' '+get('api-message').textContent);
              inspect(k,op,1,op==='act'?'heroine':cast[op]);
              edits++;
            }
          }
          select('give');after();select('exit');
          edit("s.exit('again','guest',575);");
          check(get('si-origin').textContent.includes('again'),k+' not edited');
          inspect(k,'exit',0);inspect(k,'exit',1);
          get('api-reset').click();inspect(k,'exit',0);inspect(k,'exit',1);
          check(get('se-script').value===raw,'manuscript changed '+k);
        }
      }finally{ScenarioPlayer.draw=original}
      return {runs,edits,draws};
    });
    console.log(result);
    assert.equal(result.runs,990);
    assert.equal(result.edits,900);
    // Open two variants of the same command and return to the first.
    // The second must never borrow the first actor or the first draft.
    const raw=await p.inputValue('#se-script');
    for(const [i,actor] of ['hero','heroine','hero'].entries()){
      await p.click('#api-list [data-op="act"]');
      await p.selectOption('#api-actor',actor);
      await p.click('#si-edit');
      await p.waitForSelector('#se-script:visible');
      const text=await p.inputValue('#se-script');
      assert.ok(text.includes("s.act('ready', '"+actor+"', 'brace'"));
      assert.equal(text.includes('customDraft'),i===2);
      if(i===0){
        await p.fill('#se-script',text+'\n// customDraft');
        await p.waitForFunction(()=>document.querySelector('#se-info').textContent.includes('編集中'));
      }
      await p.click('#se-return');
      await p.waitForFunction(()=>document.querySelector('#se-return').hidden);
      assert.equal(await p.inputValue('#se-script'),raw);
      await p.click('#se-api');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// Exercise the visible presets and observe the actual drawing calls, including
// the sustained stance after the short transition to battle idle.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const file=path.resolve(process.argv[2]||require.resolve('../scenario-editor.html'));
    await require('./open-game.cjs')(p,pathToFileURL(file).href+'#api');
    await p.waitForSelector('#api-list [data-action]');
    const quick=p.locator('#api-list [data-action]');
    assert.deepEqual(await quick.locator('span').allTextContents(),['待機モーション','感情動作','フキダシ']);
    const button=(key,kind)=>p.locator('#api-list button[data-effect="'+key+'"][data-kind="'+kind+'"]');
    const kinds=p.locator('#api-list button[data-kind]:visible');
    assert.equal(await kinds.count(),60);
    for(const [word,key,n] of [['背面','idle',2],['おびえる','emotion',2],['ふきだし','emote',46],['s.emote','emote',46],['照れ','emote',1]]){
      await p.fill('#api-find',word);
      assert.equal(await p.locator('#api-list [data-action]:visible').getAttribute('data-action'),key);
      assert.equal(await kinds.count(),n,word);
    }
    await p.fill('#api-find','');
    await button('emote','blush').click();
    await p.selectOption('#api-actor','child');
    await button('emotion','say.scared').click();
    assert.equal(await p.inputValue('#api-actor'),'child');
    assert.match(await p.inputValue('#api-input'),/s\.say\("react", "child".*reaction: "scared"/);
    await button('emotion','scared').click();
    assert.match(await p.inputValue('#api-input'),/s\.pose\("react", "child", "scared"/);
    await p.selectOption('#api-actor','heroine');
    await button('idle','battleBack').click();
    await p.waitForFunction(()=>document.querySelector('#si-cue').selectedIndex===2);
    const counts=await p.evaluate(async()=>{
      const get=id=>document.getElementById(id);
      const check=(ok,reason)=>{if(!ok)throw Error(reason)};
      const values=id=>[...get(id).options].map(o=>o.value);
      const click=key=>get('api-list').querySelector('[data-action="'+key+'"]').click();
      function change(key,value,event='change'){
        const el=get(key);
        el.value=value;
        check(el.value===String(value),key+' missing '+value);
        el.dispatchEvent(new Event(event));
      }
      const active=key=>get('api-list').querySelector('[data-action][aria-pressed=true]')?.dataset.action===key;
      const selected=()=>get('api-list').querySelector('button[data-kind][aria-pressed=true]')?.dataset.kind;
      const buttons=key=>[...get('api-list').querySelectorAll('button[data-effect="'+key+'"]:not([hidden])')];
      function press(key,kind){
        const btn=buttons(key).find(b=>b.dataset.kind===kind);
        check(btn&&!btn.disabled&&btn.offsetWidth>0,key+' missing button '+kind);
        btn.click();
        check(get('api-variant').hidden,key+' unexpected dropdown');
      }
      const roster=['hero',...Array.from({length:30},(_,i)=>'w'+(i+1)),'child',...ScenarioMotion.supporting,
        ...Array.from({length:24},(_,i)=>'q'+i),...Array.from({length:19},(_,i)=>'e'+i).filter(IdleSprites.canFace)];
      const ids=values('api-actor');
      const rig=(id,k)=>id==='heroine'?'w'+k:id==='hero'?'hero':roster[ids.indexOf(id)+29];
      const result={idle:0,emotion:0,emote:0};
      let beat,drawn,bubble;
      const draw=ScenarioPlayer.draw,idle=IdleSprites.draw,emotion=ScenarioGait.emotion;
      ScenarioPlayer.draw=function(ctx,b,...rest){
        beat=b;drawn=bubble=null;
        return draw.call(this,ctx,b,...rest);
      };
      IdleSprites.draw=function(ctx,assets,row,time,x,y,h,left,battle=false,back=false,...rest){
        const ok=idle.call(this,ctx,assets,row,time,x,y,h,left,battle,back,...rest);
        if(ok)drawn={row,battle,back,cel:IdleSprites.frame(time,battle)};
        return ok;
      };
      ScenarioGait.emotion=function(ctx,actor,kind,...rest){
        bubble={actor,kind};
        return emotion.call(this,ctx,actor,kind,...rest);
      };
      function sample(key,id,kind,k,ops){
        press(key,kind);
        const tag=[k,key,id,kind].join(' ');
        check(!get('api-message').classList.contains('error'),tag+' '+get('api-message').textContent);
        const src=get('api-input').value;
        const calls=ScenarioDraft.read(src,{stage:'api',actors:{},title:'API'}).calls;
        check(calls.map(c=>c.op).join(' ')===ops&&get('si-cue').length===calls.length,tag+' unexpected script');
        if(get('si-cue').selectedIndex!==calls.length-1)change('si-cue',calls.length-1);
        change('si-time',500,'input');
        const cast=beat.frame.cast,unit=cast[id],step=beat.step;
        check(unit&&Object.keys(cast).length===1&&unit.k===rig(id,k),tag+' wrong cast '+JSON.stringify(cast));
        check(active(key)&&get('api-actor').value===id&&selected()===kind,tag+' lost selection');
        if(key==='idle'){
          const battle=kind.startsWith('battle'),back=/back/i.test(kind);
          check(drawn?.row===IdleSprites.resolve(rig(id,k),true)&&drawn.battle===battle&&drawn.back===back,
            tag+' wrong sprite '+JSON.stringify(drawn));
          const cels=new Set([drawn.cel]);
          for(const t of [575,650,725]){
            change('si-time',t,'input');
            cels.add(drawn.cel);
          }
          check(cels.size>=2,tag+' stationary');
        }else if(key==='emotion'){
          const action=kind.startsWith('say.')?step.reaction:step.gesture||step.posture;
          check(action?.id===id&&action.kind===kind.split('.').at(-1)&&!bubble,tag+' wrong body reaction');
        }else{
          check(step.emotion.id===id&&bubble?.kind===kind&&bubble.actor===unit,tag+' wrong bubble');
        }
        result[key]++;
      }
      try{
        check(ids.length===113&&new Set(ids).size===113,'missing characters');
        for(let k=1;k<=30;k++){
          if(k!==1){
            const person=get('se-person');person.value=k;
            await person.onchange({target:person});
            for(let i=0;i<300&&!get('api-list')?.children.length;i++)await new Promise(requestAnimationFrame);
          }
          // The last non-heroine tested in the first file remains selected
          // across the switch to file 2. Later switches follow the heroine.
          const previous=k===2?ids.at(-1):'heroine';
          check(active('idle')&&selected()==='battleBack'&&get('api-actor').value===previous,'switch '+k);
          check(get('api-input').value.includes('"'+rig(previous,k)+'"'),'wrong costume after switch '+k);
          const text=get('se-script').value;
          const subjects=k===1?ids:['heroine'];
          for(const id of subjects){
            change('api-actor',id);
            for(const kind of ['normal','back','battle','battleBack'])
              sample('idle',id,kind,k,kind.startsWith('battle')?'cut act pause':'cut pause');
          }
          click('emotion');
          check(values('api-actor').join(' ')==='hero heroine child','unsupported gesture actor');
          for(const id of k===1?values('api-actor'):['heroine']){
            change('api-actor',id);
            const kinds=buttons('emotion').map(b=>b.dataset.kind);
            check(kinds.length===(id==='heroine'?10:11),'missing gestures '+id);
            for(const kind of kinds)sample('emotion',id,kind,k,kind.startsWith('say.')?'cut say':'cut pose');
          }
          click('emote');
          check(buttons('emote').length===46,'missing bubbles');
          for(const id of subjects){
            change('api-actor',id);
            for(const kind of Object.keys(ScenarioMotion.emotions))sample('emote',id,kind,k,'cut say emote');
          }
          press('idle','battleBack');
          check(get('se-script').value===text,'modified manuscript '+k);
        }
      }finally{
        ScenarioPlayer.draw=draw;IdleSprites.draw=idle;ScenarioGait.emotion=emotion;
      }
      return result;
    });
    assert.deepEqual(counts,{idle:568,emotion:322,emote:6532});
    console.log(counts);
    await p.click('#api-list [data-action=emote]');
    await p.selectOption('#api-actor','child');
    const original=await p.inputValue('#api-input');
    await p.click('#api-list [data-action=emote]');
    assert.equal(await p.inputValue('#api-input'),original);
    assert.ok(await p.locator('#api-input').evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop<2));
    const edited=original.replace('あれ？','どうしたの？').replace('"question"','"joy"');
    await p.fill('#api-input',edited);
    await p.click('#api-run');
    assert.match(await p.textContent('#si-summary'),/喜び/);
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}}));
    await p.click('#api-copy');
    assert.equal(await p.evaluate(()=>window.copied),edited);
    await p.fill('#api-input',edited.replace(/^s\.say.*$/m,''));
    await p.click('#api-run');
    assert.equal(await p.locator('#api-message.error').count(),1);
    assert.equal(await p.locator('#si-cue option').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Edited input, full copy and required speech OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

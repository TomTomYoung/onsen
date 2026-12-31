'use strict';
// Start every battle entry directly from its authored line, including the
// interactive challenges which lead to a battle. Field duels are covered by
// scenario-play-story.cjs. No skipped choice or victory is applied on seek.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {files}=require('../tools/scenario-export.cjs');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await b.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
    await p.addInitScript(data=>{if(window===parent)window.ON_SCENARIO=data;localStorage.setItem('onsen:music:volume','0')},files());
    await p.goto(process.env.EDITOR_URL||pathToFileURL(require.resolve('../scenario-editor.html')).href+'#edit');
    await p.waitForSelector('#se-script');
    const targets=await p.evaluate(()=>residents.slice(1).flatMap(({id})=>
      GameStory.scenes(id+1).flatMap((scene,ch)=>scene.steps.flatMap((step,pos)=>
        step.encounter||step.battleTrial?[{k:id+1,ch,pos,enemy:step.encounter?.id}]:[]))));
    let last=0,total=0;
    for(const t of targets){
      if(t.k!==last){
        await p.evaluate(async k=>{
          const s=document.querySelector('#se-person');s.value=k;await s.onchange({target:s});
        },t.k);
        last=t.k;
      }
      await p.evaluate(({ch,pos})=>{
        const el=document.querySelector('#se-script'),s=ScenarioBook.split(el.value).pages[ch];
        const parsed=ScenarioDraft.parse(s.text,undefined,GameStory.settings);
        const i=Scenario.calls(parsed.scene).findIndex(c=>c.pos===pos);
        const at=s.offset+parsed.calls[i].from;
        el.setSelectionRange(at,at);el.click();
      },t);
      await p.click('#se-trial');
      const f=await (await p.waitForSelector('#se-game')).contentFrame();
      await p.waitForFunction(()=>['通常戦闘','課題','実行エラー'].includes(document.querySelector('#se-state')?.textContent));
      if(await p.textContent('#se-state')==='実行エラー')throw Error(JSON.stringify(t)+' '+await p.textContent('#se-help'));
      if(t.enemy){
        await f.waitForFunction(()=>typeof fight!=='undefined'&&!!fight);
        assert.equal(await f.evaluate(()=>fight.episode.id),t.enemy);
        await f.waitForSelector('#combat canvas');
      }else await f.waitForSelector('#akane .ak-actions button, #combat canvas');
      assert.deepEqual(errors,[]);
      console.log(++total,t.k,t.ch+1,t.enemy||'task');
      await p.click('#se-live');
    }
    assert.equal(total,targets.length);
    console.log(total+' authored entries OK');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


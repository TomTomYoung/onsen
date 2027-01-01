'use strict';
// Compare the actual theatre and standalone board on the same local origin so
// canvas pixels are readable. The route never contacts a network service.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const url='http://localhost:8173/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const ctx=await browser.newContext({viewport:{width:1220,height:840}});
    const errors=[];
    ctx.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
    await ctx.route('**/*',route=>{
      const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
      if(u.origin+'/'!==url||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
      return route.fulfill({path:file});
    });
    await ctx.addInitScript(()=>{
      window.digest=canvas=>{
        const pixels=canvas.getContext('2d').getImageData(0,0,960,456).data;
        let hash=2166136261;
        for(const n of new Uint32Array(pixels.buffer))hash=Math.imul(hash^n,16777619);
        return hash>>>0;
      };
    });
    const p=await ctx.newPage();
    p.setDefaultTimeout(90000);
    await p.addInitScript(require('./regular-battle.cjs'));
    await require('./open-game.cjs')(p,url+'index.html');
    await p.click('.ak-entry');
    await p.click('.ak-people [data-pick="1"]');
    assert.equal(await p.locator('a[href="scenario.html"]').count(),1);
    await p.evaluate(async()=>{
      await document.fonts.load('23px Dot');
      const draw=ScenarioPlayer.draw;
      window.actual={};
      window.liveIdle=[];
      ScenarioPlayer.draw=(ctx,beat,...rest)=>{
        draw(ctx,beat,...rest);
        const {frame,step}=beat;
        liveIdle.push({cue:step.cue,time:rest[1],idle:rest[3],offset:step.loopOffset});
        if(!step.shot||actual[step.cue])return;
        const canvas=document.createElement('canvas');
        canvas.width=960;canvas.height=456;
        draw(canvas.getContext('2d'),beat,step.shot.progress);
        const node=document.querySelector('#akane .ak-line');
        actual[step.cue]={frame,pixels:digest(canvas),line:node?{
          who:node.querySelector('b').textContent,body:node.querySelector('.ak-text').textContent
        }:null};
      };
    });
    const saved=await p.evaluate(()=>JSON.stringify(localStorage));
    const board=await ctx.newPage();
    if(process.argv[2])await board.route(url+'scenario.html',r=>r.fulfill({path:path.resolve(process.argv[2])}));
    await require('./open-game.cjs')(board,url+'scenario.html');
    await board.evaluate(()=>ScenarioBoard.ready.then(()=>true));
    assert.equal(await board.locator('#scenarioEditor').count(),0);
    for(const ch of [0,1]){
      await p.click('.ak-grid [data-pick="'+ch+'"]');
      await p.waitForSelector('#akane .ak-foot');
      if(ch===0){
        await p.waitForFunction(()=>liveIdle.some(s=>s.idle>135));
        const samples=await p.evaluate(()=>{
          const press=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key}));
          const previous=liveIdle.at(-1);
          for(let i=0;i<20&&liveIdle.at(-1).cue!=='help';i++)press('a');
          return liveIdle.slice(liveIdle.indexOf(previous));
        });
        assert.ok(samples.length>4&&samples.at(-1).cue==='help');
        assert.ok(samples.slice(1).every(s=>s.time===0&&s.idle===samples[0].idle));
        await p.waitForFunction(()=>liveIdle.at(-1).time>300);
        const lines=await p.evaluate(()=>{
          const last=liveIdle.at(-1);
          const next=()=>{
            window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
            return {...liveIdle.at(-1),who:document.querySelector('#akane .ak-line b')?.textContent};
          };
          return [last,next(),next()];
        });
        assert.equal(lines[1].cue,'bruises');
        assert.equal(lines[1].who,'女の子');
        assert.equal(lines[1].offset,lines[0].time%800);
        assert.equal(lines[1].time,0);
        assert.equal(lines[2].cue,'protest');
        assert.equal(lines[2].who,'チンピラ');
        assert.equal(lines[2].offset,undefined);
      }
      const actual=await p.evaluate(()=>{
        // At the end of a chapter another A would launch the next one.
        for(let i=0;i<180&&document.querySelector('#akane .ak-foot');i++){
          if(fight){playBattle();continue}
          if(document.querySelector('.ak-foot [data-cmd="next"]'))break;
          window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
        }
        const frames=window.actual;
        window.actual={};
        return frames;
      });
      const expected=await board.evaluate(async ch=>{
        const reels=await ScenarioBoard.ready;
        ScenarioBoard.show(ch);
        const output={};
        for(const [i,{step,frame}] of reels[ch].shots.entries()){
          ScenarioBoard.select(i);
          output[step.cue]={frame,pixels:digest(document.getElementById('stage')),
            line:ScenarioPlayer.dialogue(step,Commands.heroName())};
        }
        return output;
      },ch);
      assert.equal(Object.keys(expected).length,ch===0?16:8);
      // Combat opens its own canvas. Only the board displays its setup still.
      if(ch===0){
        assert.ok(expected.rescue.frame.cast.mugi);
        assert.ok(!actual.rescue);
        delete expected.rescue;
      }
      assert.deepEqual(Object.keys(actual),Object.keys(expected));
      for(const cue of Object.keys(expected))assert.deepEqual(actual[cue],expected[cue],cue);
      await p.click('[data-cmd="back"]');
    }
    await board.setViewportSize({width:375,height:820});
    await board.click('#all');
    assert.equal(await board.locator('#list button').count(),127);
    assert.equal(await board.evaluate(()=>document.documentElement.scrollWidth),375);
    assert.equal(await board.evaluate(()=>JSON.stringify(localStorage)),saved);
    assert.deepEqual(errors,[]);
    console.log('24 stills match game pixels, dialogue, camera, cast and item state. No save writes.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

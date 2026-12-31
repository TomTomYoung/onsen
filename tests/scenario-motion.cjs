'use strict';
// Exercise the production compiler and renderer. Test planted shoe coordinates
// and silhouettes after cancelling camera, translation, scale and vertical bob.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('http://test.local/**',route=>{
      const file=path.resolve(root,'.'+decodeURIComponent(new URL(route.request().url()).pathname));
      return file.startsWith(root+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
    });
    await require('./open-game.cjs')(page,'http://test.local/scenario.html');
    const checks=await page.evaluate(async()=>{
      const reels=await ScenarioBoard.ready;
      const results=[],canvas=document.createElement('canvas');
      canvas.width=canvas.height=210;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const draw=ScenarioGait.draw;
      let art;
      ScenarioGait.draw=(g,assets,m)=>{art=assets;draw(g,assets,m)};
      ScenarioPlayer.draw(ctx,reels[0].beats.find(b=>b.step.cue==='runToMother'),.4);
      ScenarioGait.draw=draw;
      function silhouette(gait){
        ctx.clearRect(0,0,210,210);
        ctx.save();ctx.translate(105-gait.x*150/gait.h,180-gait.y*150/gait.h);
        ctx.scale(150/gait.h,150/gait.h);
        draw(ctx,art,gait);
        ctx.restore();
        const px=ctx.getImageData(0,133,210,56).data;
        // Bounding the x extent of opaque shoe/leg pixels ignores the shadow.
        let l=210,r=0;
        for(let a=3;a<px.length;a+=4)if(px[a]>180){
          const x=(a>>2)%210;l=Math.min(l,x);r=Math.max(r,x);
        }
        return r-l;
      }
      for(const reel of reels)for(const {step,frame,prev} of reel.beats)for(const action of step.actions||[step.action]){
        if(!action)continue;
        const {id,steps,op,axis}=action;
        const sample=(p,reduced=false)=>EpisodeStage.sample(step.motion,id,p,prev.cast[id],frame.cast[id],reduced);
        if(!steps){
          if(sample(.5).gait)throw Error('non-walk: '+step.cue);
          continue;
        }
        if(sample(0).gait||sample(1).gait||sample(.4,true).gait)throw Error('endpoints');
        const poses=new Set();
        let last=null,air=0,clearance=Infinity;
        const snapshot=JSON.stringify(sample(.63));
        for(let i=0;i<=150;i++){
          const s=sample(i/150),g=s.gait;
          if(!g)continue;
          if(last){
            if(g.n<last.n)throw Error('reversed walk');
            for(const [k,f] of g.feet.entries()){
              const before=last.feet[k];
              if(f.planted&&before.planted&&Math.hypot(before.x-f.x,before.y-f.y)>.001)throw Error(step.cue+' shoe slip');
            }
          }
          if(step.cue==='runToMother'&&Math.abs(s.x-frame.cast.hero.x)<50)
            clearance=Math.min(clearance,s.y-g.h-7-frame.cast.hero.y);
          if(g.air)air++;
          if(i%6===0)poses.add(silhouette(g));
          last=g;
        }
        if(clearance<3)throw Error('not enough headroom '+clearance);
        if(op==='walk'&&air||op==='run'&&!air)throw Error('invalid ground contact '+step.cue);
        if(axis==='side'&&action.rig!=='grunt'&&poses.size<6)throw Error('stationary legs '+step.cue);
        if(snapshot!==JSON.stringify(sample(.63)))throw Error('unstable seek');
        results.push([step.cue,op,poses.size,id]);
      }
      // Measure the supporting sole in the rendered alpha mask. Logical
      // foot marks alone cannot detect a misregistered source drawing.
      for(const rig of ['hero','akane','child']){
        const scene=Scenario.define({stage:'shoes',title:'接地',actors:{a:'役'},rigs:{a:rig}},s=>{
          s.cut('start','play','広場',{a:[160,330,180,rig]});
          s.walk('out','a',{to:[700,330]});
          s.walk('back','a',{to:[160,330]});
        });
        for(const {step} of ScenarioPlayer.rehearse(scene).beats.slice(1)){
          const {action,motion}=step,track=motion.tracks.a;
          let p=0;
          for(let i=1;i<action.steps*4;i++){
            p=ScenarioMotion.stepFrame(motion,action,p,1);
            if(i%4===2)continue; // On heel strike both shoes can touch.
            const m=ScenarioMotion.sample(track,p).gait;
            const mark=track.a.x+Math.round(i/4)*(track.b.x-track.a.x)/action.steps;
            ctx.clearRect(0,0,210,210);
            ctx.save();ctx.translate(105-mark,180-m.y);
            draw(ctx,art,m);ctx.restore();
            const px=ctx.getImageData(0,176,210,5).data;
            // The next heel may be just above ground already. Follow
            // only the connected flat sole crossing the planted mark.
            const mask=new Uint8Array(210);
            for(let j=3;j<px.length;j+=4)if(px[j]>185)mask[(j>>2)%210]=1;
            let l=105,r=105;
            while(mask[l-1])l--;
            while(mask[r+1])r++;
            if(r-l<15||Math.abs((l+r)/2-105)>6)
              throw Error([rig,step.cue,i,l,r,'planted sole offset'].join(' '));
          }
        }
      }
      return results;
    });
    assert.deepEqual(errors,[]);
    assert.deepEqual(checks.filter(([cue])=>cue==='flee').map(r=>r[3]).sort(),['grunt','other']);
    assert.equal(checks.length,24);
    console.log(checks.length,'routes, stance, airtime, normalized silhouettes, rendered soles, clearance and endpoints OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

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
      const file=path.resolve(root,'.'+new URL(route.request().url()).pathname);
      return file.startsWith(root+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
    });
    await page.goto('http://test.local/scenario.html');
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
      for(const reel of reels)for(const beat of reel.beats){
        const {step,frame,prev}=beat,action=step.action;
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
        results.push([step.cue,op,poses.size]);
      }
      return results;
    });
    assert.deepEqual(errors,[]);
    assert.equal(checks.length,20);
    console.log(checks.length,'routes, stance, airtime, normalized silhouettes, clearance and endpoints OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

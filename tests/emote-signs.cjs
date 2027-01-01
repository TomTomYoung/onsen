'use strict';
// Exercise the actual playground scene, including the wait for dialogue advance.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await require('./open-game.cjs')(p,pathToFileURL(require.resolve('../scenario-editor.html')).href+'?person=2#api');
    await p.waitForSelector('#api-list [data-kind=rays]');
    const result=await p.evaluate(async()=>{
      await ScenarioPreview.load(2);
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=80;
      const icons=new Set([canvas.toDataURL()]);
      for(const kind of Object.keys(ScenarioMotion.emotions)){
        ScenarioBubbles.icon(canvas,kind);
        const data=canvas.toDataURL();
        if(icons.has(data))throw Error('Duplicate or blank symbol '+kind);
        icons.add(data);
      }
      const scene=ScenarioPreview.scenes(2)[0],run=ScenarioPlayer.start(),beats={};
      for(const raw of scene.steps){
        const beat=ScenarioPlayer.prepare(scene,run);
        beats[raw.cue]=beat;
        if(raw.cue==='call')break;
        ScenarioPlayer.advance(scene,run,beat.step);
      }
      canvas.width=960;canvas.height=456;
      const g=canvas.getContext('2d',{willReadFrequently:true});
      const draw=g.drawImage.bind(g),mark=ScenarioBubbles.draw;
      let state;
      g.drawImage=(img,...args)=>{
        if(img.src?.includes('cycleCry'))state.sprites.push(args.slice(0,4));
        return draw(img,...args);
      };
      ScenarioBubbles.draw=(ctx,unit,kind,t,reduced,cast,loop)=>{
        const box=mark(ctx,unit,kind,t,reduced,cast,loop);
        state.marks.push([kind,unit===cast.mugi,loop,box?.x,box?.y]);
        return box;
      };
      const render=(cue,t)=>{
        state={sprites:[],marks:[]};
        const beat=beats[cue],ms=beat.step.motion.duration;
        ScenarioPlayer.draw(g,beat,ms?Math.min(1,t/ms):1,t,0,7200+t);
        if(cue==='help'||cue==='bruises'){
          const pixels=g.getImageData(525,195,76,40).data;
          state.gold=Array.from(pixels).filter((_,i)=>i%4===0&&pixels[i]>238&&pixels[i+1]>148&&pixels[i+2]<60).length;
        }
        return state;
      };
      try{
        // Advance 550 ms into the loop. Both channels must keep their phase.
        ScenarioPlayer.continueLoop(beats.help.step,beats.bruises.step,2150);
        return {icons:icons.size-1,body:beats.help.step.body,
          continuation:[0,50,250,800].map(t=>render('bruises',t)),
          other:['excuse','protest','phone','call'].map(c=>render(c,400)),
          help:[0,200,400,600,800,2500,30000].map(t=>render('help',t))};
      }finally{ScenarioBubbles.draw=mark}
    });
    assert.equal(result.icons,46);
    assert.equal(result.body,'いやー！　助けて！　殺されるー！');
    for(const s of result.other)assert.deepEqual(s,{sprites:[],marks:[]});
    result.help.forEach((s,i)=>{
      const col=[0,1,2,3,0,0,2][i];
      assert.deepEqual(s.sprites,[[627*(col%2),627*(col>>1),627,627]]);
      assert.deepEqual(s.marks,[['rays',true,true,563,217]]);
      assert.ok(s.gold>200,'missing rays on exposure '+i);
    });
    result.continuation.forEach((sample,i)=>{
      assert.deepEqual(sample,result.help[[2,3,0,2][i]]);
    });
    assert.deepEqual(errors,[]);
    console.log('46 distinct symbols. Mugi and rays loop through 30 s and clear on advance.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

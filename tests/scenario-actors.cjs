'use strict';
// Use the actual game drawing calls. A data-only check cannot catch a
// reversed sheet row, a silent static pose or an undrawn reaction.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'scenario.html')).href);
    const result=await page.evaluate(async()=>{
      const reels=await ScenarioBoard.ready,saved=JSON.stringify(localStorage);
      const canvas=document.createElement('canvas');
      canvas.width=960;canvas.height=456;
      const ctx=canvas.getContext('2d'),calls=[];
      const image=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,...args)=>{
        if(img.width===264&&img.height===10416)calls.push(['walk',...args]);
        if(img.width===1600&&img.height===1040){
          const matrix=ctx.getTransform();
          calls.push(['cel',args[0]/160,args[1]/208,Math.sign(matrix.a),matrix.e,matrix.f]);
        }
        if(img.width===2400&&img.height===1456){
          const m=ctx.getTransform();
          calls.push(['pose',Math.floor(args[0]/800),4*args[1]/208+(args[0]/200)%4,m.e,m.f]);
        }
        if(img.width===3200&&img.height===3920)calls.push(['attack',...args]);
        image(img,...args);
      };
      const render=(beat,p)=>{
        calls.length=0;ScenarioPlayer.draw(ctx,beat,p);
        return calls.at(-1);
      };
      const verify=(ok,hint)=>{if(!ok)throw Error(hint)};
      let directions=0,hits=0;
      for(let slot=0;slot<31;slot++){
        const test=Scenario.define({stage:'check',title:'共通動作',actors:{a:'動作役',foe:'相手'},rigs:{a:'w'+slot}},s=>{
          s.cut('start','play','広場',{a:[390,350,134],foe:[686,350,140,'grunt']});
          s.face('turn','a','left',340);
          s.walk('left','a',{to:[174,350]});
          s.run('up','a',{to:[174,194]});
          s.face('front','a','down');
          s.walk('down','a',{to:[174,350]});
          s.run('right','a',{to:[390,350]});
          s.strike('hit','a','foe');
        });
        const beats=Object.fromEntries(ScenarioPlayer.rehearse(test).beats.map(b=>[b.step.cue,b]));
        const turn=render(beats.turn,.5);
        verify(slot===0?turn[0]==='cel'&&turn[1]===0&&turn[2]===3:turn[2]===slot*336,'no intermediate turn '+slot);
        for(const [row,key] of ['down','right','up','left'].entries()){
          const beat=beats[key],frames=new Set();
          for(const p of [.1,.18,.32,.45,.64,.82,1]){
            const [kind,x,y,sign]=render(beat,p);
            if((slot===0||slot===2)&&key==='left'){
              verify(kind==='cel'&&y===slot/2&&sign===-1,'wrong profile '+slot);
            }else if(slot===0&&key==='down'){
              verify(kind==='cel'&&y===3&&x<4,'wrong front');
            }else if((slot===0||slot===2)&&key==='right'&&p===1){
              verify(kind==='cel'&&y===slot/2&&sign===1&&x===8,'wrong rest '+slot);
            }else if(slot===0&&key==='up'&&p===1){
              verify(kind==='cel'&&y===3&&x===4,'wrong back');
            }else verify(kind==='walk'&&y===slot*336+row*84,'incorrect row '+slot+' '+key);
            frames.add(x);
          }
          verify(frames.size>=3,'frozen stride '+slot+' '+key);directions++;
        }
        const pose=slot?slot-1:31,clip=AttackData[pose],contact=clip.contact/120;
        const before=render(beats.hit,contact-.02);
        const [kind,x,y]=render(beats.hit,contact);
        const f=clip.starts.findLastIndex(t=>t<=clip.contact);
        verify(kind==='attack'&&x===pose%5*640+f%5*128&&y===Math.floor(pose/5)*560+Math.floor(f/5)*112,'wrong contact '+slot);
        verify(before[0]==='attack'&&render(beats.hit,1)[0]===([0,2].includes(slot)?'cel':'walk'),'no recovery '+slot);
        const a=beats.hit.frame.cast.a,b=beats.hit.frame.cast.foe;
        const mirror=ScenarioMotion.strike(slot,b,a,contact);
        verify(mirror.sign===-1&&mirror.tick===clip.contact,'left strike '+slot);
        verify(a.x===390&&a.y===350,'changed mark');hits++;
      }
      // Check the actual atlas exposures and the root transform, including
      // stop, reverse playback and the two actors with a cast alias.
      for(const [rig,row] of [['hero',0],['akane',1],['child',2],['w0',0],['w2',1]]){
        const scene=Scenario.define({stage:'test',title:'歩行',actors:{a:'役'},rigs:{a:rig}},s=>{
          s.cut('start','play','広場',{a:[160,330,150,rig]});
          s.walk('out','a',{to:[700,330]});
          s.walk('back','a',{to:[160,330]});
        });
        for(const beat of ScenarioPlayer.rehearse(scene).beats.slice(1)){
          const dir=beat.step.cue==='out'?1:-1;
          const poses=[];
          for(let i=1;i<128;i++){
            const frame=render(beat,i/128);
            const [kind,col,line,sign,x]=frame;
            verify(kind==='cel'&&line===row&&sign===dir,'wrong cel '+rig);
            const last=poses.at(-1);
            if(last&&last[1]===col)verify(x===last[4],'sliding held cel '+rig);
            else{
              if(last)verify((x-last[4])*dir>0,'reversed '+rig);
              poses.push(frame);
            }
          }
          const columns=poses.map(f=>f[1]);
          verify(columns[0]===8&&columns.at(-1)===8,'idle '+rig);
          verify(columns.slice(1,9).join()==='7,0,1,2,3,4,5,6','broken walk cycle '+rig);
          verify(poses.length===beat.step.action.steps*4+1,'skipped cel '+rig);
          const at=render(beat,.35);render(beat,.89);
          verify(JSON.stringify(at)===JSON.stringify(render(beat,.35)),'unstable seek '+rig);
        }
      }
      // Full-body gestures must draw the intended actor and freeze/release
      // at the correct frame, regardless of playback direction.
      const renderPose=(beat,p,time=0)=>{
        calls.length=0;ScenarioPlayer.draw(ctx,beat,p,time);
        return calls.find(([tag])=>tag==='pose');
      };
      for(let slot=0;slot<3;slot++){
        const scene=ScenarioInspector.basics(slot);
        const beats=ScenarioPlayer.rehearse(scene).beats.slice(1);
        verify(beats.length===7,'missing basic motion');
        for(const beat of beats){
          const {gesture:g}=beat.step;
          const seen=new Set();
          for(let i=g.frames.length-1;i>=0;i--){
            const f=g.frames[i],p=(f.end-f.ms/2)/g.total;
            const [,actor,cel,x,y]=renderPose(beat,p);
            verify(actor===slot&&cel===f.cel,'incorrect pose cell');
            const [cx,cy,z]=beat.frame.cam;
            verify(Math.abs(x-480-(beat.frame.cast.actor.x-cx)*z)<.01&&
              Math.abs(y-228-(366-cy)*z)<.01,'pose drift');
            seen.add(cel);
          }
          const row=ScenarioMotion.gestures[g.kind].row;
          for(let i=0;i<4;i++)verify(seen.has(4*row+i),'missing '+g.kind+' frame '+i);
          verify(renderPose(beat,1)[2]===24,'failed recovery');
        }
      }
      const call=reels[0].beats.find(b=>b.step.cue==='call');
      verify(renderPose(call,1,3000)[2]===11,'phone disappeared');
      const scream=reels[0].beats.find(b=>b.step.cue==='scream');
      for(const [clock,cel] of [[0,24],[720,25],[1540,26],[1600,27],[1790,24]]){
        verify(renderPose(scream,1,clock)[2]===cel,'missing idle animation');
      }
      const original=ScenarioGait.emotion,moods=[];
      ScenarioGait.emotion=(g,a,name,p,reduced)=>{moods.push(name);original(g,a,name,p,reduced)};
      for(const reel of reels)for(const beat of reel.beats.filter(b=>b.step.emotion)){
        const {step}=beat;
        verify(!step.ms&&step.motion.duration===step.emotion.ms,'blocking reaction');
        render(beat,.43);
      }
      verify(JSON.stringify(localStorage)===saved,'save changed');
      return {directions,hits,moods};
    });
    assert.deepEqual(result,{directions:124,hits:31,moods:['surprise','question','sweat']});
    assert.deepEqual(errors,[]);
    console.log(result);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// Inspect real decoded buffers and dispatch times, including the instant before contact.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(9000);
    await p.addInitScript(()=>{
      window.events=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        const b=this.buffer;
        if (b && !this.loop) {
          const off=args[1] || 0, sec=args[2] || b.duration;
          const samples=b.getChannelData(0).slice(Math.round(off*b.sampleRate),Math.round((off+sec)*b.sampleRate));
          const rms=Math.sqrt(samples.reduce((a,x)=>a+x*x,0)/samples.length);
          const voice=args.length>1 ? Object.keys(Kiai.clips).find(k=>Kiai.clips[k][0]===off) : '';
          events.push({voice,rms,time:fight?.time,rate:this.playbackRate.value,duration:sec});
        }
        return start.apply(this,args);
      };
    });
    await p.goto(game);
    await p.click('#q-begin');
    await p.keyboard.press('b');
    await p.waitForFunction(()=>fight?.practice);
    await p.evaluate(()=>field.scene.pause());
    await p.keyboard.press('m');
    const advance=n=>p.evaluate(n=>{while(n>0){Battle.tick(Math.min(20,n));n-=20;}},n);
    const strike=async(slot,id,key='a')=>{
      await p.evaluate(([slot,id])=>{
        const f=fight, u=f.units[slot];
        f.hp=f.max;
        f.cast=0; f.aim=null;
        Object.assign(u,{trialWeapon:id,ready:f.time,fill:1,x:355,y:282,target:'enemy',mp:6});
        events.length=0;
      },[slot,id]);
      await p.keyboard.press(String(slot+1));
      await p.keyboard.press(key);
      const a=await p.evaluate(()=>fight.action);
      assert(a,JSON.stringify([slot,id,key,await p.evaluate(()=>fight.note)]));
      assert.equal(a.slot,slot);
      await advance(a.contact-1);
      const before=await p.evaluate(()=>events.slice());
      await advance(1);
      const after=await p.evaluate(()=>events.slice());
      await advance(a.back+a.hold);
      assert.deepEqual(await p.evaluate(()=>events),after);
      assert(after.every(e=>e.rms>.01 && Number.isFinite(e.rms)));
      return {before,after};
    };
    await p.waitForTimeout(200);
    assert.deepEqual(await p.evaluate(()=>events.splice(0).map(e=>e.duration)), [.78]);
    await p.keyboard.press('a');
    await p.keyboard.press('x');
    assert.deepEqual(await p.evaluate(()=>events),[]);
    for (const slot of [0,2]){
      const gender=slot ? 'f':'m';
      for (const [i,id] of ['stick','pipe','bare'].entries()){
        const {before,after}=await strike(slot,id,i===2?'d':'a');
        assert.equal(before.length,2);
        assert.equal(before[0].voice,gender+(i+1));
        assert.equal(after.length,3);
        assert(after[2].time>before[0].time);
      }
    }
    console.log('Six decoded cries, swing before contact, single impact and no replay on return OK');
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      window.travel=0;
      let x=640,y=400;
      addEventListener('pointermove',e=>{
        travel+=Math.hypot(x-e.clientX,y-e.clientY);x=e.clientX;y=e.clientY;
      });
    });
    await p.click('#battleVoice');
    console.log('1280x800, pointer from center to voice off, 1 click, distance', await p.evaluate(()=>travel));
    for (const id of await p.evaluate(()=>Weapons.list.map(w=>w.id))){
      const {before,after}=await strike(0,id);
      assert.equal(before.length,1);
      assert.equal(after.length,2);
      assert(!after.some(e=>e.voice));
    }
    await p.click('#attackSound');
    assert.equal((await strike(1,'sword')).after.length,0);
    await p.click('#battleVoice');
    const voiceOnly=(await strike(1,'bare')).after;
    assert.equal(voiceOnly.length,1);
    assert(voiceOnly[0].voice.startsWith('f'));
    await p.reload();
    assert.equal(await p.getAttribute('#attackSound','aria-pressed'),'false');
    assert.equal(await p.getAttribute('#battleVoice','aria-pressed'),'true');
    for (const width of [320,650,883,960,1101,1280]) {
      await p.setViewportSize({width,height:600});
      assert(await p.evaluate(()=>[...document.querySelectorAll('#controls>button')].every(b=>{
        const r=b.getBoundingClientRect();
        return r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight && r.height>0;
      })));
    }
    assert.deepEqual(errors,[]);
    console.log('15 equipment choices, independent sound and voice toggles, persistence and layout OK');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

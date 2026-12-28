// Inspect Web Audio output as well as desired mixer state. Run with CHROME=... node tests/field-sound.cjs
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href;
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  const p=await b.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.addInitScript(()=>{
    const live=new Set(), proto=AudioBufferSourceNode.prototype;
    const {start,stop}=proto;
    window.observe=()=>[...live].filter(v=>v.loop).map(v=>v.buffer.duration);
    window.hits=[];
    proto.start=function(...args){
      live.add(this);
      if(!this.loop)hits.push([this.buffer.duration,this.playbackRate.value,args[1]]);
      this.addEventListener('ended',()=>live.delete(this),{once:true});
      return start.apply(this,args);
    };
    proto.stop=function(...args){
      if(!args[0])live.delete(this);
      return stop.apply(this,args);
    };
    window.distinct=()=>new Set([...live].filter(v=>v.loop).map(x=>x.buffer)).size===observe().length;
  });
  try{
    await p.goto(game);
    await p.click('#q-begin');
    const waitSound=(page,id)=>page.waitForFunction(id=>FieldSound.state().loops?.some(t=>t.id===id&&t.gain>0),id);
    await waitSound(p,'room');
    const verified=await p.evaluate(async()=>{
      let decoded=0,pcm=0;
      const ctx=BattleSound.context;
      for(const s of Object.values(FieldBank.samples)){
        if(s.pcm){pcm++;continue;}
        const b=await ctx.decodeAudioData(Uint8Array.from(atob(s.mp3),c=>c.charCodeAt(0)).buffer);
        const d=b.getChannelData(0),a=Math.round(s.offset*b.sampleRate),end=Math.round((s.offset+s.seconds)*b.sampleRate);
        if(end>=d.length || !d.some(v=>Math.abs(v)>.0001))throw Error('silent or short');
        let delta=0;
        for(let i=a;i<end;i++)delta+=(d[i+1]-d[i])**2;
        if(Math.abs(d[end-1]-d[a])>6*Math.sqrt(delta/(end-a)))throw Error('loop seam');
        decoded++;
      }
      return [decoded,pcm];
    });
    assert.deepEqual(verified,[18,23]);
    console.log('Decoded loops and PCM clips',verified);
    const gates=await p.evaluate(()=>{
      const q=S.mio.run, l=s=>FieldMix.layers(s);
      const shots=['recover','lift','flow','target'].map(t=>FieldSound.scene({...q,map:'spring',step:'cover',dry:true,talk:[['','',t]]}));
      const x=1054,y=653;
      return [shots.map(s=>s.flow),shots.map(s=>!!l({...s,x,y}).river),[0,1].map(i=>!!l({map:'vents',time:720,x:2580,y:1700,power:!!i}).motor),
        [0,1].map(i=>!!l({map:'bath',time:720,x:624,y:351,flow:!!i}).fountain),
        [0,1].map(i=>!!l({map:'bandai',time:720,x:287,y:205,boiler:!!i}).boiler)];
    });
    assert.deepEqual(gates,[[false,false,true,true],[false,false,true,true],[false,true],[false,true],[false,true]]);
    const surfaces=await p.evaluate(()=>{
      const check=[['woods',1440,2090],['woods',1506,1840],['trail',1440,904],['trail',1440,1502],
        ['trail',1088,1201],['grotto',571,256],['spring',1054,650],['vents',1790,1180],['bath',519,235]];
      return check.map(([map,x,y])=>{
        if(Mountain.has(map)&&!Mountain.pass(map,x,y))throw Error('not walkable '+map);
        return FieldMix.groundAt({map,x,y});
      });
    });
    assert.deepEqual(surfaces,['dirt','grass','wood','wood','gravel','water','wood','metal','stone']);
    const start=await p.evaluate(()=>{
      const q=S.mio.run;
      S.rate=0;
      Object.assign(q,{step:'meet',talk:[],after:'',map:'office',x:248,y:380});
      hits.length=0;
      return FieldSound.state().count;
    });
    await p.keyboard.down('ArrowLeft');await p.waitForTimeout(500);await p.keyboard.up('ArrowLeft');
    assert.equal(await p.evaluate(()=>FieldSound.state().count),start);
    await p.keyboard.down('ArrowRight');
    await p.waitForFunction(n=>FieldSound.state().count>=n+2,start);
    await p.keyboard.up('ArrowRight');
    const walking=await p.evaluate(()=>hits.slice());
    assert(walking.length>=2 && walking[0][2]!==walking[1][2]);
    await p.keyboard.down('Shift');await p.keyboard.down('ArrowRight');
    await p.waitForFunction(()=>hits.some(x=>x[1]>1.1));await p.keyboard.up('ArrowRight');await p.keyboard.up('Shift');
    console.log('Wall silent, two wood takes and sprint',await p.evaluate(()=>hits.slice(-4)));
    await p.evaluate(()=>{Object.assign(S.mio.run,{map:'town',x:767,y:556,step:'report',talk:[['澪','出発']],after:'climb'});});
    await p.keyboard.press('a');
    await p.waitForFunction(()=>!S.mio.run && !lock);
    await p.evaluate(()=>{S.time=760;S.x=768;S.y=550;});
    await waitSound(p,'fountain');
    await p.waitForTimeout(520);
    const steps=await p.evaluate(()=>{const n=FieldSound.state().count;go(point('','',1050,600));return n;});
    await p.waitForFunction(n=>FieldSound.state().count>n && !route,steps);
    const near=await p.evaluate(()=>{
      const l=x=>FieldMix.layers({x,y:250,map:'trail',time:980});
      return [l(1150).falls.gain,l(840).falls.gain,l(500).falls?.gain||0,l(840).falls.pan,l(1620).falls.pan];
    });
    assert(near[0]>near[1]&&near[1]>near[2]&&near[2]===0&&near[3]>0&&near[4]<0);
    console.log('Click movement and waterfall falloff',near);
    await p.evaluate(()=>{
      S.x=768;S.y=550;
      for(let i=0;i<60;i++){S.time=[420,720,1020,1260][i%4];FieldSound.tick();if(!distinct())throw Error('duplicate loop');}
    });
    await waitSound(p,'night');await p.waitForTimeout(580);
    assert(await p.evaluate(()=>distinct()&&observe().length===4&&!FieldSound.state().loops.some(t=>t.id==='morning'||t.id==='evening')));
    const house=await p.evaluate(()=>{
      const found=new Set();
      for(let i=0;i<30;i++){
        S.area=10+i;
        for(const act of scheduleFor(i)){
          S.time=act.at+act.duration+1;
          const s=FieldSound.scene(null);
          if(!s.activity)continue;
          const {x,y,k}=s.activity;
          const mix=FieldMix.layers({...s,x,y});
          if(mix.boil||mix.fountain||mix.bubbles||mix.pipe)found.add(k);
        }
      }
      S.area=0;S.time=720;return [...found].sort();
    });
    assert.deepEqual(house,['laundry','sink','stove','tub']);
    console.log('Resident schedule',house);
    await p.evaluate(()=>{S.wins[3]=1;S.mio.joined=S.mio.fused=true;S.mio.hill=null;S.mio.morning=true;moveArea(6,{x:297,y:305});});
    await waitSound(p,'boiler');
    await p.evaluate(()=>moveArea(8));
    await waitSound(p,'fountain');
    await p.waitForTimeout(550);
    assert(await p.evaluate(()=>distinct()&&FieldSound.state().loops.every(l=>l.gain>0)));
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      const m=window.travel={x:640,y:400,d:0,clicks:0,wheel:0};
      addEventListener('pointermove',e=>{m.d+=Math.hypot(e.clientX-m.x,e.clientY-m.y);m.x=e.clientX;m.y=e.clientY;});
      addEventListener('click',()=>m.clicks++,true);
      addEventListener('wheel',()=>m.wheel++);
    });
    await p.click('#ambience');
    console.log('1280x800, centre to ambience high',await p.evaluate(()=>travel));
    await p.click('#ambience');
    assert(await p.evaluate(()=>!observe().length&&FieldSound.state().values.join()==='0,2'&&Music.cue==='town'));
    await p.click('#footsteps');
    await p.click('#ambience');
    await waitSound(p,'fountain');
    await p.evaluate(()=>{moveArea(0,{x:412,y:526});battle(0);});
    await p.waitForFunction(()=>!!fight);
    assert(await p.evaluate(()=>observe().length===0 && Music.cue==='battle'));
    await p.reload();await p.waitForSelector('.ak-entry');
    assert.deepEqual(await p.evaluate(()=>FieldSound.state().values),[1,3]);
    await p.click('.ak-entry');await p.click('.ak-people button:first-child');
    await p.click('[data-mode="2"]');
    await p.click('[data-play="trail"]');
    for(let i=0;i<2;i++){
      const f=await (await p.waitForSelector('.ak-play iframe')).contentFrame();
      await f.waitForSelector('#boot',{state:'hidden'});
      await f.locator('#ambience').click();
      await waitSound(f,'river');
      await f.waitForTimeout(500);
      assert(await f.evaluate(()=>distinct()&&observe().length>0));
      assert(await p.evaluate(()=>!observe().length&&Music.cue==='quiet'));
      if(i===0)await Promise.all([p.waitForEvent('framedetached'),p.click('[data-restart]')]);
    }
    await p.click('.ak-play [data-return]');await p.waitForSelector('.ak-list');
    assert(await p.evaluate(()=>!observe().length && !document.querySelector('iframe')));
    assert.deepEqual(errors,[]);
    console.log('Battle, persisted controls, event map, retry and return OK');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

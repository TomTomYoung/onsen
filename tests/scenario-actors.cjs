'use strict';
// Use the actual game drawing calls. A data-only check cannot catch a
// reversed sheet row, a silent static pose or an undrawn reaction.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // file:// images taint the canvas in Chrome. Give the local board and
    // its sheets a single origin when testing without a portable HTML file.
    if(process.argv[2])await require('./open-game.cjs')(page,pathToFileURL(path.resolve(process.argv[2])).href);
    else{
      const root=path.resolve(__dirname,'..'),origin='http://localhost:8173';
      await page.route('**/*',route=>{
        const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
        if(u.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
        return route.fulfill({path:file});
      });
      await require('./open-game.cjs')(page,origin+'/scenario.html');
    }
    const result=await page.evaluate(async()=>{
      function entrance(slot){
        const rig=ScenarioMotion.supporting[slot],actor='actor';
        return Scenario.define({stage:'extra'+slot,title:'入退場　'+actor,actors:{actor},rigs:{actor:rig}},s=>{
          s.cut('ready','play','遊び場',{actor:[1080,367,-181]});
          s.walk('walkIn','actor',{to:[488,367],ms:2250});
          s.pause('wait',2200);
          s.run('runOut','actor',{to:[-126,367]});
          s.exit('off','actor',120);
        });
      }
      function basics(slot){
        const rig=['hero','akane','child','w1'][slot]||'w'+(slot-1);
        return Scenario.define({stage:'poses'+slot,title:'基本動作',
          actors:{actor:'actor'},rigs:{actor:rig}},s=>{
          s.cut('ready','play','遊び場',{actor:[466,366,slot===2?165:221,rig]},[480,262,1.7]);
          s.pose('idle','actor','idle',3200);
          for(const [kind,ms] of Object.entries({crouch:1180,inspectGround:2290,takeOut:1240,
            angry:1330,scared:1350,handsUp:1520})){
            s.pose(kind,'actor',kind,ms,{hold:false});
          }
        });
      }
      const reels=await ScenarioBoard.ready,saved=JSON.stringify(localStorage);
      const canvas=document.createElement('canvas');
      canvas.width=960;canvas.height=456;
      const ctx=canvas.getContext('2d'),calls=[];
      const image=ctx.drawImage.bind(ctx),cels=[];
      // Decode actual source coordinates independently of the runtime lookup.
      const urls=new Map(Object.entries(window.ON_ART||{}).map(([id,url])=>[url,id]));
      ctx.drawImage=(img,...args)=>{
        const id=urls.get(img.src)||img.src?.split('/').pop().split('.')[0];
        const m=ctx.getTransform(),[sx,sy,w,h]=args;
        const match=/^cycle(Idle|Gait|Pose|Lead|Act|Hero)(\d+)$/.exec(id);
        if(match){
          const type=match[1],page=Number(match[2]),hd=type==='Hero';
          const halves=type==='Pose'||type==='Lead'||type==='Act'?3:2;
          const line=sy/h,part=sx/w,col=part%4;
          const row=hd?0:page*8+Math.floor(line/halves);
          const kind=hd?page*4+line:({Idle:0,Gait:4,Pose:8,Lead:14,Act:20})[type]+line%halves*2+(part>>2);
          cels.push({type,sheet:img,row,col,kind,x:m.e,y:m.f});
          if(kind<4)calls.push(['rest',row,col,m.e,m.f,Math.sign(m.a),kind]);
          else if(kind<8)calls.push(['gait',col,row,Math.sign(m.a),m.e,m.f,kind]);
          else if(kind<20)calls.push(['pose',row,4*(kind-14)+col,m.e,m.f]);
          else if(kind===24)calls.push(['attack',sx,sy]);
        }
        if(img.width===3200&&img.height===3920)calls.push(['attack',...args]);
        if(id==='akReunion')calls.push(['embrace',Math.floor(sx/448),Math.floor(sy/496)]);
        if(id==='cycleHeld'){
          cels.push({type:'Held',row:sy/144,col:sx/144});
          if(sy===144||sy===432)calls.push(['rest',sy/144,sx/144,m.e,m.f,Math.sign(m.a)]);
        }
        if(img.width===1728)cels.push({sheet:img,width:img.width,col:sx/w,row:sy/h,x:m.e,y:m.f});
        image(img,...args);
      };
      const render=(beat,p,time)=>{
        calls.length=cels.length=0;ScenarioPlayer.draw(ctx,beat,p,time);
        // A stationary opponent also has an idle cel. Inspect the active figure.
        if(beat.frame.cast.foe&&beat.frame.cast.a)return calls.find(c=>c[0]!=='rest'||c[3]!==686);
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
        verify(turn[0]==='rest'&&turn[1]===slot,'no intermediate turn '+slot);
        for(const [row,key] of ['down','right','up','left'].entries()){
          const beat=beats[key],frames=new Set();
          const run=key==='up'||key==='right';
          for(let i=1;i<64;i++){
            const [kind,x,y,sign]=render(beat,i/64);
            if(kind==='rest')continue;
            verify(kind==='gait'&&y===slot&&cels.some(a=>a.row===slot&&a.kind===4+Number(run)+2*Number(key==='up'))&&sign===(key==='left'?-1:1),
              'incorrect row '+slot+' '+key);
            frames.add(x);
          }
          const stop=render(beat,1);
          verify(stop[0]==='rest'&&stop[1]===slot&&stop[6]===(key==='up'?2:0),'wrong rest '+slot+' '+key);
          verify(frames.size===Math.min(4,Math.ceil(beat.step.motion.duration/200)),'stride '+slot+' '+key);directions++;
        }
        const pose=slot?slot-1:31,clip=AttackData[pose],contact=clip.contact/120;
        const before=render(beats.hit,contact-.02);
        const [kind,x,y]=render(beats.hit,contact);
        const col=Math.floor(contact*4);
        verify(kind==='attack'&&(slot===0?x===360*col&&y===0:x===144*col&&y===(slot%8*3+2)*144&&cels.some(a=>a.row===slot&&a.kind===24)),'wrong contact '+slot);
        verify(before[0]==='attack'&&render(beats.hit,1)[0]==='rest','no recovery '+slot);
        const a=beats.hit.frame.cast.a,b=beats.hit.frame.cast.foe;
        const mirror=ScenarioMotion.strike(slot,b,a,contact);
        verify(mirror.sign===-1&&mirror.tick===clip.contact,'left strike '+slot);
        verify(a.x===390&&a.y===350,'changed mark');hits++;
      }
      // Check the actual atlas exposures and the root transform, including
      // stop, reverse playback and the two actors with a cast alias.
      for(const [rig,row] of [['hero',0],['akane',2],['child',31],['w0',0],['w2',2]]){
        const scene=Scenario.define({stage:'test',title:'歩行',actors:{a:'役'},rigs:{a:rig}},s=>{
          s.cut('start','play','広場',{a:[160,330,150,rig]});
          s.walk('out','a',{to:[700,330]});
          s.walk('back','a',{to:[160,330]});
        });
        for(const beat of ScenarioPlayer.rehearse(scene).beats.slice(1)){
          const dir=beat.step.cue==='out'?1:-1;
          const poses=[];
          const duration=beat.step.motion.duration;
          verify(render(beat,0)[0]==='rest'&&render(beat,1)[0]==='rest','endpoints '+rig);
          for(let t=1;t<duration;t+=25){
            const frame=render(beat,t/duration);
            verify(frame[0]==='gait'&&frame[2]===row&&frame[3]===dir,'wrong cel '+rig);
            verify(frame[1]===Math.floor(t/200)%4,'wrong drawing '+rig);
            if(poses.length)verify((frame[4]-poses.at(-1)[4])*dir>=0,'reversed '+rig);
            poses.push(frame);
          }
          const at=render(beat,.35);render(beat,.89);
          verify(JSON.stringify(at)===JSON.stringify(render(beat,.35)),'unstable seek '+rig);
        }
      }
      // Full-body gestures must draw the intended actor and freeze/release
      // at the correct frame, regardless of playback direction.
      const renderPose=(beat,p,time)=>{
        calls.length=cels.length=0;ScenarioPlayer.draw(ctx,beat,p,time);
        const c=calls.find(([tag])=>tag==='pose')||calls.find(([tag])=>tag==='rest');
        return c?.[0]==='rest'?['pose',c[1],24+c[2],c[3],c[4]]:c;
      };
      for(let slot=0;slot<3;slot++){
        const scene=basics(slot);
        const beats=ScenarioPlayer.rehearse(scene).beats.slice(1);
        verify(beats.length===7,'missing basic motion');
        for(const beat of beats){
          const {gesture:g}=beat.step;
          const seen=new Set();
          for(let i=g.frames.length-1;i>=0;i--){
            const f=g.frames[i],p=(f.end-f.ms/2)/g.total;
            const [,actor,cel,x,y]=renderPose(beat,p);
            verify(actor===[0,2,31][slot]&&cel===f.cel,'incorrect pose cell');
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
      verify(renderPose(call,1)[2]===11,'phone disappeared');
      render(call,1,3000);
      verify(calls.some(([kind,row,col])=>kind==='rest'&&row===3&&col>=0&&col<4),'phone idle missing');
      const scream=reels[0].beats.find(b=>b.step.cue==='scream');
      const idleCels=new Set();
      for(let clock=0;clock<6200;clock+=40){
        render(scream,1,clock);
        const rest=calls.find(([kind,row])=>kind==='rest'&&row===0);
        verify(rest&&rest[1]===0,'hero idle missing');idleCels.add(rest[2]);
      }
      verify([0,1,2,3].every(c=>idleCels.has(c)),'missing idle animation');
      // Compare the actual bystander pixels at fixed marks. The actor's
      // own cue clock can jump from mid-action to zero with no idle jump.
      const group=ScenarioInspector.ensemble();
      const [intro,inspect,coin,mine]=group.cuts.map(c=>c.beat);
      function samples(beat,p,clock,idleMs){
        ScenarioPlayer.draw(ctx,beat,p,clock,0,idleMs);
        return Object.entries(beat.frame.cast).map(([id,u])=>{
          const pixels=ctx.getImageData(u.x-48,u.y-18-Math.abs(u.h),96,Math.abs(u.h)).data;
          let hash=0;
          for(const n of new Uint32Array(pixels.buffer))hash=(Math.imul(hash,31)+n)>>>0;
          return hash;
        });
      }
      const a=samples(inspect,.5,1145,3500),b=samples(inspect,.5,1145,3920);
      const c=samples(coin,1,0,3920),d=samples(mine,1,0,3920);
      const e=samples(intro,.6,540,3920);
      for(const [i,id] of Object.keys(group.actors).entries()){
        verify(c[i]===d[i],'dialogue reset '+id);
        if(id==='hero')continue;
        verify(a[i]!==b[i],'frozen during inspection '+id);
        verify(b[i]===c[i]&&b[i]===e[i],'phase changed with action or bubble '+id);
      }
      const residents=new Set(),costumes=new Set();
      for(let i=0;i<29;i++){
        const beats=ScenarioPlayer.rehearse(basics(i+3)).beats.slice(1);
        verify(beats.length===7,'resident motions '+i);
        const row=i===0?1:i+2,used=new Set();
        for(const beat of beats){
          const clip=beat.step.gesture;
          verify(clip.slot===i+3,'role '+i);
          for(const f of clip.frames){
            const [,actor,cel]=renderPose(beat,(f.end-.5*f.ms)/clip.total);
            verify(actor===row&&cel===f.cel,'resident '+row+' '+f.cel);
            if(cel<24)residents.add(cels[0].sheet);
            used.add(cel);
          }
          verify(renderPose(beat,1)[2]===24,'resident did not recover '+i);
        }
        verify(used.size===28,'resident missing cels '+i);
      }
      for(let i=0;i<72;i++){
        const [,enter,wait,exit,off]=ScenarioPlayer.rehearse(entrance(i)).beats;
        const used=new Set();
        const profile=ScenarioMotion.idleProfile('actor');
        for(let frame=0;frame<16;frame++){
          render(wait,.5,frame*profile.period/16);
          const a=cels[0];
          verify(a.row===32+i&&a.kind===0,'incorrect idle row '+i);
          verify(a.x===488&&a.y===367,'idle drift '+i);used.add(a.col);
        }
        verify(used.size===4,'static wait '+i);
        for(const beat of [enter,exit]){
          const sprint=beat.step.op==='run',frames=new Set();
          for(let j=1;j<128;j++){
            render(beat,j/128);
            const a=cels[0];
            verify(a.row===32+i&&a.kind===4+Number(sprint),'wrong gait '+i);
            costumes.add(a.sheet);frames.add(a.col);
          }
          verify(frames.size===4,'incomplete '+beat.step.cue+' '+i);
        }
        verify(!off.frame.cast.actor,'actor still present '+i);
      }
      verify(residents.size===4&&costumes.size===9,'reused atlas');
      const hug=reels[0].beats.find(b=>b.step.cue==='embrace');
      for(const [i,col] of [0,1,2,3,3,2,1,0].entries()){
        render(hug,(i+.5)/8,100*i);
        const parts=calls.filter(([name])=>name==='embrace');
        verify(parts.length===(i===7?1:col?3:2),'wrong layer count '+i);
        verify(parts.every(([,c,r],j)=>c===col&&r===j),'wrong layer order '+i);
        verify(calls.filter(([name])=>name==='rest').length===1,'duplicate actors '+i);
        if(i===7)verify(cels.some(c=>c.kind===21&&c.row===31),'Mugi must step back');
      }
      for(const cue of ['letGo','quiet','embrace','worried','lure','what','violence','administration','relieved','homeward']){
        const beat=reels[0].beats.find(b=>b.step.cue===cue);
        render(beat,1,1280);
        verify(calls.filter(([name])=>name==='rest').length===3,'expected three solo drawings '+cue);
        verify(!calls.some(([name])=>name==='embrace'),'pose held into dialogue '+cue);
        verify(!cels.some(a=>a.width===1728&&a.row<2),'combined drawing '+cue);
      }
      const home=reels[0].beats.find(b=>b.step.cue==='walkHome');
      render(home,.49,2320);
      verify(calls.filter(([kind])=>kind==='gait').length===3,'three walking tracks');
      for(const [cue,row,n] of [['bow',2,4],['disbelief',20,4]]){
        const beat=reels[0].beats.find(b=>b.step.cue===cue);
        const count=new Set();
        for(let i=0;i<24;i++){
          render(beat,i/24);
          const a=cels.find(c=>row===2?c.type==='Held'&&c.row===0:c.kind===row);
          verify(a,'wrong reunion row '+cue);count.add(a.col);
        }
        verify(count.size===n,'reunion cels '+cue);
      }
      const surface=document.createElement('canvas');
      surface.width=surface.height=200;
      const pen=surface.getContext('2d');
      const symbol=(name,p,reduced=false)=>{
        pen.clearRect(0,0,200,200);
        ScenarioGait.emotion(pen,{x:75,y:243,h:88},name,p,reduced);
        const data=pen.getImageData(0,0,200,200).data;
        let sum=0;
        for(let i=0;i<data.length;i++)sum=(Math.imul(sum,31)+data[i])>>>0;
        return sum;
      };
      const symbols=new Set();
      for(const name of Object.keys(ScenarioMotion.emotions)){
        verify(!symbol(name,0)&&!symbol(name,1),'leaking '+name);
        const pose=symbol(name,.55);
        symbols.add(pose);
        verify(symbol(name,.17)!==pose,'no motion '+name);
        verify(symbol(name,.55)===pose,'unstable seek '+name);
        verify(symbol(name,0,true)===symbol(name,1,true)&&symbol(name,0,true),'reduced '+name);
      }
      verify(symbols.size===46,'duplicate mood');
      const original=ScenarioGait.emotion,moods=[];
      ScenarioGait.emotion=(g,a,name,p,reduced,cast,loop)=>{
        moods.push(name);
        const box=original(g,a,name,p,reduced,cast,loop);
        verify(box&&box.cost<100&&box.y>90&&box.y<420,'placement '+name);
      };
      for(const reel of reels)for(const beat of reel.beats.filter(b=>b.step.emotion)){
        const {step}=beat;
        verify(!step.ms&&step.motion.duration===step.emotion.ms,'blocking reaction');
        render(beat,.43);
      }
      verify(JSON.stringify(localStorage)===saved,'save changed');
      return {directions,hits,moods};
    });
    assert.deepEqual(result,{directions:124,hits:31,moods:['surprise','rays','rays','confusion','joy','surprise','question','sweat','fear','anger','exasperation','heart','idea','blush','sadness']});
    assert.deepEqual(errors,[]);
    console.log(result);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

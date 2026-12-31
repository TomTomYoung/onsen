'use strict';
// All reads are on one local origin so we can inspect the *decoded* WebP cells.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const origin='http://localhost:8173';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',route=>{
      const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
      if(u.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
      return route.fulfill({path:file});
    });
    await require('./open-game.cjs')(p,origin+'/index.html');
    await p.waitForSelector('.ak-entry');
    const result=await p.evaluate(async()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      field.game.loop.sleep();
      el('restart').hidden=true;
      const {source,resolve,names}=IdleSprites;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=144;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const cells=new Set(),pixels=new Set(),periods=new Set(),fights=new Set();
      function sample(row,battle,back){
        for(const phase of [0,.25,.5,.75]){
          const cell=source(row,{phase,fightPhase:phase},battle,back);
          const mark=[cell.key,cell.x,cell.y].join('/');
          check(!cells.has(mark),'alias '+mark);
          cells.add(mark);
          const image=art[cell.key];
          check(image?.width>=cell.x+cell.w&&image.height>=cell.y+cell.h,'missing '+cell.key);
          c.clearRect(0,0,144,144);
          c.drawImage(art[cell.key]||image,cell.x,cell.y,cell.w,cell.h,0,0,144,144);
          const data=c.getImageData(0,0,144,144).data;
          let hash=0,count=0;
          for(const n of new Uint32Array(data.buffer)){
            hash=(Math.imul(hash,31)+n)>>>0;
            if(n>>>24>128)count++;
          }
          check(count>700&&count<18000,'bad transparency '+mark);
          check(!pixels.has(hash),'repeated pixels '+mark);
          pixels.add(hash);
        }
      }
      for(let row=0;row<142;row++){
        sample(row,false,false);sample(row,true,false);
        sample(row,false,true);sample(row,true,true);
        const profile=ScenarioMotion.idleProfile('actor'+row);
        periods.add(profile.period);fights.add(profile.fightPeriod);
      }
      // Compare actual pixels with the original open-mouthed drawing at 1:1.
      // Changing expressions must not select another body cel or affect a back.
      function checkMouth(draw,closed){
        const render=assets=>{
          c.clearRect(0,0,144,144);
          check(draw(assets),'mouth cel missing');
          return new Uint32Array(c.getImageData(0,0,144,144).data.buffer);
        };
        const base=render({...art,quietMouth:null}),actual=render(art);
        let changed=0;
        for(let i=0;i<actual.length;i++)if(actual[i]!==base[i])changed++;
        check(closed?changed>24&&changed<250:changed===0,'mouth pixels '+changed);
      }
      for(const [id,row] of [['second',resolve('shout',true)],['punk',resolve('punk')]]){
        const times=[[],[]];
        for(let t=0;t<60000;t+=10){
          const idle=ScenarioMotion.idleAt(id,t);
          times[Number(idle.mouthOpen)].push(t);
        }
        check(times[1].length>=160&&times[1].length<=240,'mouth cadence '+id);
        const t=times[1][0],pose=ScenarioMotion.idleAt(id,t);
        check(!ScenarioMotion.idleAt(id,t+200).mouthOpen&&ScenarioMotion.idleAt(id,t+190).mouthOpen,'mouth duration');
        const same=times[0].find(ms=>source(row,ScenarioMotion.idleAt(id,ms)).col===source(row,pose).col);
        check(idleKey(field,row,id,same,1)!==idleKey(field,row,id,t,1),'cached lips '+id);
        for(const back of [false,true])for(const battle of [false,true]){
          for(const phase of [0,.25,.5,.75])for(const mouthOpen of [false,true]){
            const idle={phase,fightPhase:phase,mouthOpen};
            checkMouth(a=>IdleSprites.draw(c,a,row,idle,72,140,134,true,battle,back),!back&&!mouthOpen);
          }
          for(let col=0;col<4;col++){
            checkMouth(a=>GaitSprites.draw(c,a,row,col,72,124,119,false,battle,back),!back);
          }
        }
      }
      const postures=new Set();
      for(let page=0;page<18;page++){
        const key=ActorPoses.names[page],image=art[key]||new Image();
        if(!art[key])await IdleSprites.loadSheet(image,asset(key));
        check(image.width===1152&&image.height===3456,'posture page '+key);
        const man=resolve('shout',true);
        if(key===ActorPoses.names[man>>3]){
          for(const [kind,p] of [['bow',0],['bow',.2],['bow',.4],['fall',.2],['fall',.4],['fall',.6],['down',1],['sleep',1]]){
            checkMouth(a=>ActorPoses.draw(c,{...a,[key]:image},man,kind,p,null,72,140,134,false),kind==='bow'||kind==='fall');
          }
        }
        for(let row=8*page;row<8*page+8&&row<142;row++){
          const cols=new Map();
          for(let i=0;i<48;i++){
            for(const kind of ['nod','bow','fall','wake','rise','sleep']){
              const cell=ActorPoses.source(row,kind,i/48,{phase:i/48});
              check(row===0?cell.key.startsWith('cycleHero'):cell.key===key&&Math.floor(cell.y/432)===row%8,'wrong actor '+row);
              cols.set(kind+cell.col,cell);
            }
          }
          check(cols.size===24,'unreachable posture '+row);
          check(ActorPoses.source(row,'fall',1).col===ActorPoses.source(row,'down',0).col,'unstable hold '+row);
          check(!ActorPoses.source(row,'wake',1)&&!ActorPoses.source(row,'rise',1),'failed recovery '+row);
          for(const cell of cols.values()){
            c.clearRect(0,0,144,144);
            c.drawImage(art[cell.key]||image,cell.x,cell.y,cell.w,cell.h,0,0,144,144);
            const px=new Uint32Array(c.getImageData(0,0,144,144).data.buffer);
            let count=0,hash=0;
            for(const n of px){
              if(n>>>24>128)count++;
              hash=(Math.imul(hash,31)+n)>>>0;
            }
            check(count>500&&count<18000,'posture transparency '+row+'/'+cell.col);
            const address=[cell.key,cell.x,cell.y].join('/');
            check(!postures.has(address),'duplicate posture '+address);
            postures.add(address);
          }
        }
      }
      for(let id=0;id<30;id++){
        const n={id,state:{k:'bed',x:0,y:0},sprite:field.player.sprite,shadow:field.player.shadow};
        const keys=new Set(),marks=new Set();
        for(let ms=0;ms<2600;ms+=120){
          poseResident(field,n,ms);keys.add(n.sprite.texture.key);marks.add([n.sprite.x,n.sprite.y].join());
        }
        check(keys.size===4&&marks.size===1,'sleep cycle '+id);
      }
      for(const row of [142,143,144])check(!source(row,{phase:0}),'paired idle drawing '+row);
      for(const row of Object.values(IdleSprites.held))sample(row,false,false);
      check(periods.size===142&&fights.size===142,'clock collision');
      for(let i=0;i<=30;i++){
        check(resolve('w'+i)===i&&resolve('b'+i)===i,'lead '+i);
        check(IdleSprites.leadRow(ScenarioMotion.poseSlot('w'+i))===i,'pose '+i);
      }
      ScenarioMotion.supporting.forEach((k,i)=>check(resolve(k,true)===32+i,'extra '+k));
      for(let i=0;i<24;i++)check(resolve('q'+i)===104+i,'ridge '+i);
      for(const k of ['e3','e4','e14','e15','e16','e19'])check(resolve(k)==null,'prop '+k);
      check(ScenarioMotion.idleAt('paused',null)===null,'still image');
      // Use a real map and a town encounter with two identically dressed escorts.
      S.area=0;S.x=720;S.y=426;S.buddy=0;S.followers=[1,2];S.mio.fused=true;S.wins[1]=2;
      field.populate();
      const actors=[field.player,...field.partners,...field.figures.filter(f=>f.id==null)];
      const tracks=actors.map(()=>new Set());
      for(let ms=0;ms<2700;ms+=70){
        field.tick(ms,0);
        actors.forEach(({sprite},i)=>{
          check(sprite.scaleX===sprite.scaleY,'stretched field sprite');
          tracks[i].add(sprite.texture.key);
        });
      }
      check(tracks.every(t=>t.size===4),'field frames '+tracks.map(t=>t.size));
      const native=IdleSprites.draw,streams=new Map(),during=new Set();
      IdleSprites.draw=function(ctx,assets,row,pose,x,y,h,left,battle,...rest){
        const ok=native(ctx,assets,row,pose,x,y,h,left,battle,...rest);
        if(ok&&ctx.canvas.closest('#combat')){
          const key=row===133?row+'@'+y:row;
          const cell=source(row,pose,battle);
          check(battle&&cell.kind==='battle','normal in combat');
          if(!streams.has(key))streams.set(key,[]);
          streams.get(key).push(cell.col);
          if(fight.action&&row===133)during.add(cell.col);
        }
        return ok;
      };
      Battle.town(1);
      for(let i=0;i<70;i++){
        if(i===18)Battle.input('a');
        Battle.tick(80);
      }
      const enemies=[...streams].filter(([k])=>typeof k==='string').map(([,v])=>v);
      check(enemies.length===3&&enemies.every(a=>new Set(a).size===4),'enemy clocks');
      check(new Set(enemies.map(a=>a.join(''))).size===3,'synchronized escorts');
      check(during.size>=3,'stopped during action');
      for(let i=0;i<4;i++)check(new Set(streams.get(i)).size===4,'party '+i);
      return {sheets:names.length,cells:cells.size,postures:postures.size,field:tracks.length,battle:streams.size};
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.cells,2280);
    assert.equal(result.postures,3408);
    console.log('Idle atlas, map and battle OK',result);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

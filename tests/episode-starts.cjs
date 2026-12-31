// Check playable story gates, cancellations, checkpoint isolation and reloads.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const p=await browser.newPage({viewport:{width:1000,height:650}});
   p.setDefaultTimeout(12000);
   const errors=[];
   p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
   await p.addInitScript(require('./regular-battle.cjs'));
    await require('./open-game.cjs')(p,pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href);
   await p.waitForSelector('.ak-entry');
   await p.evaluate(()=>document.querySelector('#q-begin').click());
   const times=[0,0,960,570,1200,840,930,660,420,870,690,990,990,900,630,780,1080,1020,540,390,600,810,810,1230,1110,1050,510,960,540,900,1200];
   const all=await p.evaluate(async times=>{
     const buttons=()=>[...document.querySelectorAll('#overlay button')];
     const pick=x=>{
       const el=buttons().find(b=>b.textContent===x);
       if(!el)throw Error(S.track+' Missing '+x+' '+document.querySelector('#overlay').innerText);
       el.click();
     };
     const ensure=(x,tag)=>{if(!x)throw Error(S.track+' '+tag)};
     const sleep=()=>new Promise(r=>setTimeout(r,10));
     const check=async()=>{for(let i=0;i<1200;i++){if(document.querySelector('#akane .ak-foot'))return;await sleep()}throw Error('Timeout '+S.track)};
     const results=[];
     S.mio=Mio.fresh(true);S.mio.morning=true;S.rate=0;
     for(let k=2;k<=30;k++){
       const id=k-1;
       S.track=id;S.time=480;S.stage[id]=k===19?0:2;
       S.episodes={};S.akane=null;
       profile(id);
       if(k!==19&&k!==3)ensure(!buttons().some(b=>b.textContent==='もう一つの話'),'report bypass');
       if(k!==19)S.stage[id]=3;
       if([3,4,15,17].includes(k)){
         S.mio.fused=false;profile(id);pick('もう一つの話');
         ensure(S.time===480&&document.querySelector('#overlay').innerText.includes('合体'),'fusion gate');
         S.mio.fused=true;
       }
       if([4,15,17].includes(k)){
         S.mio.separated=true;profile(id);pick('もう一つの話');
         ensure(document.querySelector('#overlay').innerText.includes('史郎が戻'),'return gate');
         S.mio.separated=false;
       }
       let confirm='この回を予約する';
       if(k===19){
         S.area=0;S.x=235;S.y=525;
         talk(id);ensure(!buttons().some(b=>b.textContent.includes('引き受け')),'early request');
         act(places.find(b=>b.key==='slide'));
         confirm='写真を撮ってくれる人、募集';
       }else{
         for(let d=0;d<7;d++){
           const start=480+1440*d;
           const w=EpisodeVisits.work(id,start);
           ensure(w&&w.from<w.until&&w.from>=start,'work hours');
           ensure(lifeAt(id,w.from).label===households[id].work,'wrong task');
         }
         const w=EpisodeVisits.work(id,S.time);
         S.time=w.from;
         const {area,x,y}=lifeAt(id);Object.assign(S,{area,x,y});
         profile(id);pick('もう一つの話');
         if(k===2)confirm='手伝う';
       }
       const now=S.time;
       pick(confirm);pick('予約を取り消す');
       ensure(S.time===now&&!Akane.open(),'cancel moved clock');
       pick(k===19?'砂場の掲示板':'もう一つの話');pick(confirm);pick('出発する');
       await check();
       ensure(S.time%1440===times[k],'start '+S.time);
       const progress=k===2?S.akane:S.episodes[k];
       ensure(progress.run?.ch===0,'start chapter');
       if(k===3)ensure(progress.run.flags.known,'known Naomi');
       if(k===19)ensure(!progress.run.flags.known,'new Ritsuko');
       document.querySelector('#akane [data-cmd=back]').click();
       results.push([k,S.time]);
     }
     return results;
   },times);
   assert.equal(all.length,29);
   console.log('29 appointments, 196 weekly slot searches, cancellation and fusion OK');
   const keys=async(k,ch,flags={})=>{
     await p.evaluate(({k,ch,flags})=>{
       document.querySelector('#akane [data-cmd=back]')?.click();
       S.episodes={};S.akane=null;
       const run={version:2,ch:ch-1,pos:0,flags,frame:{cam:[480,259,1],cast:{}}};
       if(k===2){S.akane={run,reserved:true};Akane.option()[1]()}
       else{S.episodes[k]={run};Akane.episodeOption(k)[1]()}
     },{k,ch,flags});
     await p.waitForSelector('#akane .ak-foot');
   };
   const through=async target=>p.evaluate(async target=>{
     const el=s=>document.querySelector('#akane '+s);
     const seen=[];
     for(let j=0;j<500;j++){
       if(fight&&target==='battle')return fight.episode.id;
       if(fight){playBattle();continue}
       const foot=el('.ak-foot');
       if(!foot){await new Promise(r=>setTimeout(r,12));continue}
       const ch=Number(el('.ak-head span').textContent.slice(0,2));
       if(foot.innerText.includes(target)||foot.dataset.task===target)return seen.join(' ');
       seen.push(foot.innerText);
       window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
     }
     throw Error('missing '+target+' '+seen.join(' ').slice(-180));
   },target);
   const choose=s=>p.locator('#akane .ak-foot').getByText(s,{exact:true}).click();
   await p.evaluate(()=>{S.hp=1;Party.set([])});await keys(2,12);
   assert.equal(await through('battle'),'2.fish');
   await p.evaluate(()=>{
     for(let n=0;n<1800&&!fight.result;n++)Battle.tick(100);
     if(fight.result!=='lost')throw Error('Defeat did not use regular results '+JSON.stringify([fight.result,fight.time,fight.hp,fight.units.map(u=>u.name)]));
     Battle.option(0);
     if(fight.episode.id!=='2.fish'||!S.akane.run.flags.redCore||fight.units[0].hp!==maxHP())throw Error('Retry reset the story');
     playBattle();
   });
   await keys(19,3);const intro=await through('ひとりで帰ろう');
   assert.match(intro,/母の大庭律子/);assert.doesNotMatch(intro,/うちの娘/);
   await p.keyboard.press('a');
   assert.equal(await p.evaluate(()=>S.episodes[19].met),true);
   await keys(20,1);await through('ring');await p.keyboard.press('s');
   assert.equal(await p.evaluate(()=>S.episodes[20].run.flags.refused),true);
   await choose('指輪を受け取る');
   assert.equal(await p.evaluate(()=>S.episodes[20].run.flags.ring),true);
   for(const paused of [true,false]){
     await keys(10,5,{searchMs:paused?1000:59900});await through('search');
     if(paused)await p.keyboard.press('Space');
     await p.waitForTimeout(800);
     if(paused)await p.keyboard.press('Space');
     await choose('階段へ');await choose('地下搬送機へ');await choose('声を掛ける');
     await p.keyboard.press('Escape');
     const result=await p.evaluate(()=>JSON.parse(localStorage.getItem(saveKey)).episodes[10].run.flags);
     assert.equal(result.late,!paused);
     assert.equal(result.metEmi,true);
   }
   await keys(29,6);
   await through('prints');await choose('この枠で焼く');
   await p.keyboard.press('Escape');
   const before=await p.evaluate(()=>JSON.parse(localStorage.getItem(saveKey)).episodes[29].run.flags.darkroom);
   assert.deepEqual(before,{left:29,wide:false,last:30,sheet:'露光済み'});
   await p.reload();
   await p.locator('#restart button').first().click();
   await p.evaluate(()=>Akane.episodeOption(29)[1]());
   await choose('乾かす');await choose('手渡す');
   assert.deepEqual(await p.evaluate(()=>S.episodes[29].run.flags.darkroom),{left:29,wide:false,last:31});
   assert.deepEqual(errors,[]);
   console.log('Akane loss, Ritsuko introduction, S refusal and undried print across reload OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

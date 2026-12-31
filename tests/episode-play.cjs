// Run the resident-profile entry point and the actual saved game, including the subsequent town battle.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
 try{
   const p=await browser.newPage({viewport:{width:800,height:450},hasTouch:true});
   const errors=[];
   p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
   await p.addInitScript(require('./regular-battle.cjs'));
    await require('./open-game.cjs')(p,url);
   await p.click('#q-begin');
   const run=async(list)=>p.evaluate(async list=>{
     const $=s=>document.querySelector('#akane '+s);
     const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
     const results=[];
     for(const [k,alternate={},again=false] of list){
       S.mio=Mio.fresh(true);S.mio.morning=true;S.rate=0;S.time=480;
       S.stage[k-1]=3;
       if(!again&&S.episodes)delete S.episodes[k];
       await EpisodeArt.load(EpisodeBooks[k]);
       const shots=EpisodeDirector.prepare(EpisodeBooks[k]);
       if(k===19)Object.assign(S,{area:0,x:235,y:525});
       else{
         S.time=EpisodeVisits.work(k-1,S.time).from;
         const {area,x,y}=lifeAt(k-1);Object.assign(S,{area,x,y});
       }
       Akane.episodeOption(k)[1]();
       for(const label of [k===19?'写真を撮ってくれる人、募集':'この回を予約する','出発する']){
         const start=[...document.querySelectorAll('#overlay button')].find(e=>e.textContent===label);
         if(!start)throw Error('No '+label+' for '+k+' '+document.querySelector('#overlay').innerText);
         start.click();
       }
       const route=[];
       for(let limit=0;Akane.open()&&limit<50;limit++){
         await new Promise(r=>setTimeout(r,1));
         const n=S.episodes[k].run.ch+1;
         route.push(n);
         // Only the search step counts real, unscaled time.
         if(k===10&&n===5&&alternate[n]==='時間切れ'){
           const saved=S.episodes[k].run;
           saved.flags.searchMs=60000;
           $('[data-cmd=back]').click();
           Akane.episodeOption(k)[1]();
           await new Promise(r=>setTimeout(r,10));
         }
         for(let j=0;$('.ak-foot')&&j<500;j++){
           if(fight){playBattle();continue}
           const opts=[...document.querySelectorAll('#akane .ak-actions button')];
           if(!opts.length){key('a');continue}
           const state=structuredClone(S.episodes[k].run);
           const step=shots[n-1].steps[state.pos];
           const view=step.task?EpisodeGames.view(step,state):step;
           const target=opts.find(o=>o.textContent===alternate[n]);
           (target||opts[view.solution??0]).click();
           if(j===499)throw Error('Stalled at '+k+'.'+n+' '+$('.ak-foot').innerText);
         }
       }
       if(Akane.open())throw Error('Loop in '+k+' at '+route.join(','));
       results.push({k,route,progress:JSON.parse(localStorage.getItem(saveKey)).episodes[k]});
     }
     return results;
   },list);
   const routes=await run(Array.from({length:28},(_,i)=>[i+3]));
   for(const {k,progress,route} of routes)assert.ok(progress.done&&!progress.run,'Normal route failed '+k+': '+route);
   const [short,late,long,arrest,other,returning]=await run([
     [10,{2:'求人に応募する',5:'時間切れ'}],
     [10,{5:'時間切れ'}],
     [10,{2:'求人に応募する',8:'笑美と常世荘へ行く'}],
     [4,{20:'仕切りを外す',24:'姿を消して待つ'}],
     [30,{25:'航にしたことを話す'}],[8,{6:'お父さんに引き渡す'}]
   ]);
   assert.deepEqual(short.route,[1,2,4,5,6,7]);
   assert.ok(short.progress.missed&&late.progress.missed&&!late.progress.done);
   assert.ok(long.progress.chiyo&&long.route.includes(10));
   assert.ok(arrest.route.includes(22)&&arrest.route.includes(27)&&!arrest.route.includes(25));
   assert.ok(other.route.includes(33)&&!other.route.includes(34));
   assert.ok(returning.progress.missed);
   const team=await p.evaluate(()=>{
     Party.set([9]);Battle.town(0);
     return fight.units.map(u=>[u.name,u.role,u.hp]);
   });
   assert.equal(team.filter(u=>u[1]==='guest'&&u[0]==='千代'&&u[2]>0).length,1);
   assert.ok(team.length<=4);
   assert.deepEqual(errors,[]);
   console.log('28 story clears, six other routes and Chiyo assistance passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

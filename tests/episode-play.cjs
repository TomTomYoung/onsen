// Run the resident-profile entry point and the actual saved game, including the subsequent town battle.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
 const browser=await chromium.launch();
 try{
   const p=await browser.newPage({viewport:{width:800,height:450},hasTouch:true});
   const errors=[];
   p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
   await p.goto(url);
   await p.click('#q-begin');
   const run=async(list)=>p.evaluate(async list=>{
     const $=s=>document.querySelector('#akane '+s);
     const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
     const results=[];
     for(const [k,alternate={},again=false] of list){
       S.mio=Mio.fresh(true);
       S.stage[k-1]=3;
       if(!again&&S.episodes)delete S.episodes[k];
       await EpisodeArt.load(EpisodeBooks[k]);
       Akane.episodeOption(k)[1]();
       if(!Akane.open()){
         const start=[...document.querySelectorAll('#overlay button')].find(e=>e.textContent==='始める');
         if(!start)throw Error('No start for '+k+' '+document.querySelector('#overlay').innerText);
         start.click();
       }
       const route=[];
       for(let limit=0;Akane.open()&&limit<50;limit++){
         await new Promise(r=>setTimeout(r,1));
         const n=S.episodes[k].run.ch+1;
         route.push(n);
         const accepted=new Set();
         for(let j=0;$('.ak-foot')&&j<500;j++){
           const opts=[...document.querySelectorAll('#akane .ak-actions button')];
           if(opts.length>1){
             const s=EpisodeBooks[k].shots[n-1],msg=$('.ak-foot b').textContent;
             const target=alternate[n]&&!accepted.has(msg)?opts.find(o=>o.textContent===alternate[n]):null;
             const solution=s.puzzle&&opts.find(o=>o.textContent===s.puzzle[1]);
             (target||solution||opts[0]).click();
             accepted.add(msg);
           }else key('a');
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
     [10,{2:'求人に応募する',5:'先に別棟を捜す'}],
     [10,{5:'先に別棟を捜す'}],
     [10,{2:'求人に応募する',8:'笑美と常世荘へ行く'}],
     [4,{20:'仕切りを外す',24:'姿を消して待つ'}],
     [30,{25:'航にしたことを話す'}],[8,{6:'父に引き渡す'}]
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

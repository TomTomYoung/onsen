// Enumerate every reachable checkpoint for main play and verify local action jumps.
const {readFileSync}=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=n=>readFileSync(path.join(__dirname,'../js/'+n+'.js'),'utf8');
const [books,director,games,scenes]=vm.runInNewContext(
 ['episodes','episode-scenes','episode-trials','episode-games','episode-director'].map(read).join('\n')+
 '\n;[EpisodeBooks,EpisodeDirector,EpisodeGames,EpisodeScenes]',{structuredClone});
let total=0,paths=0,fights=0;
for(const b of Object.values(books)){
 const shots=director.prepare(b),visited=new Set();
 const key=i=>b.k+'.'+(i+1);
 const walk=(i,flags={},chain=[])=>{
   if(i<0 || i===shots.length-1){paths++;return}
   assert.ok(!chain.includes(i),'cycle '+key(i));
   const shot=shots[i];
   assert.ok(shot,key(i));
   visited.add(i);
   const tail=[...chain,i];
   const task=shot.steps.find(s=>s.task==='trial'&&s.trial==='screen'||s.task==='sumo'||s.task==='slope');
   if(task){
     const run={ch:i,pos:0,flags:{...flags}};
     if(task.task==='slope'||task.task==='sumo'){
       const count=task.task==='slope'?2:1;
       for(let n=0;n<count;n++)games.view(task,run).act(0);
     }
     const count=games.view(task,run).options.length;
     for(let j=0;j<count;j++){
       const state=structuredClone(run);games.view(task,state).act(j);
       if(state.next!=null)walk(state.next,state.flags,tail);
     }
   }
   flags=structuredClone(flags);
   for(const step of shot.steps)if(step.record)scenes.record(step.record,{ch:i,flags});
   if(shot.steps.some(s=>s.task==='prints')){
     // The darkroom runs the entire narrow exposure in scene 6. Scene 8
     // previews that same input sequence from print 51 in the catalogue.
     const state={ch:i,pos:0,flags:structuredClone(flags)};
     const step=shot.steps.find(s=>s.task==='prints');
     const open=games.view(step,state);
     open.act(open.options.findIndex(([label])=>label==='覆いを外してネガを見る'));
     assert.equal(state.next,10);
     walk(state.next,state.flags,tail);
   }
   const branches=Array.isArray(shot.route)?shot.route.slice(1):null;
   if(branches)for(const [,n,flag] of branches)walk(n-1,flag?{...flags,[flag]:true}:flags,tail);
   else walk(director.next(shot,flags,i),flags,tail);
 };
 for(const [i,s] of shots.entries())if(s.errand){assert.equal(s.route,0);walk(i,{})}
 for(const flags of [{},{loveBefore:true},{friendBefore:true},{late:true}])walk(0,flags);
 for(const [i,s] of shots.entries()){
   if(s.steps.some(t=>t.record==='narrow51')){
     const run={ch:i,pos:0,flags:{}};
     scenes.record('narrow51',run);
     assert.equal(run.flags.darkroom.last,50);
     const step=s.steps.find(t=>t.task==='prints');
     for(let n=0;n<30&&run.next==null;n++)games.view(step,run).act(0);
     assert.equal(run.next,8);
     walk(run.next,run.flags);
   }else assert.ok(visited.has(i)||s.date,'unreachable '+key(i));
   const labels=s.steps.map(x=>x.label).filter(Boolean);
   assert.equal(labels.length,new Set(labels).size,key(i));
   if(s.cue?.[0].startsWith('!')){
     const duel=s.steps.find(x=>x.task==='duel');
     if(duel){
       assert.ok(s.steps.some(x=>x.attack&&!x.counter),key(i));
       const run={ch:i,pos:0,flags:{}};
       games.view(duel,run).act(0);
       const reply=games.view(duel,run);
       assert.ok(reply.attack&&reply.counter,key(i));
     }else assert.ok(s.steps.some(x=>x.task==='trial'),key(i));
     fights++;
   }
   for(const step of s.steps){
     const jump=l=>{if(typeof l==='string')assert.ok(labels.includes(l),key(i)+' '+l)};
     jump(step.to);
     step.options?.forEach(([,t])=>jump(t));
     if(step.body&&!step.options)assert.ok(step.body.length<=50,key(i));
   }
   total++;
 }
}
assert.equal(total,416);
const route=(k,n,flags)=>director.next(director.prepare(books[k])[n-1],flags,n-1)+1;
assert.equal(route(10,6,{}),8);
assert.equal(route(10,6,{late:true}),7);
assert.equal(route(23,5,{exchange:true}),6);
assert.equal(route(23,5,{}),7);
assert.equal(route(25,14,{friendBefore:true}),16);
assert.equal(route(25,14,{loveBefore:true}),15);
assert.equal(route(25,14,{}),17);
assert.equal(route(30,32,{asked:true}),34);
assert.equal(route(30,32,{}),33);
console.log(total+' scenes including '+fights+' fights and '+paths+' traversals across four starting states.');

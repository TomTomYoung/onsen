// Enumerate every reachable checkpoint for main play and verify local action jumps.
const {readFileSync}=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=n=>readFileSync(path.join(__dirname,'../js/'+n+'.js'),'utf8');
const [books,director]=vm.runInNewContext(read('episodes')+'\n'+read('episode-director')+'\n;[EpisodeBooks,EpisodeDirector]');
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
   const branches=Array.isArray(shot.route)?shot.route.slice(1):null;
   if(branches)for(const [,n,flag] of branches)walk(n-1,flag?{...flags,[flag]:true}:flags,tail);
   else walk(director.next(shot,flags,i),flags,tail);
 };
 for(const flags of [{},{loveBefore:true},{friendBefore:true},{late:true}])walk(0,flags);
 for(const [i,s] of shots.entries()){
   assert.ok(visited.has(i)||s.date,'unreachable '+key(i));
   const labels=s.steps.map(x=>x.label).filter(Boolean);
   assert.equal(labels.length,new Set(labels).size,key(i));
   if(s.cue?.[0].startsWith('!')){
     assert.ok(s.steps.some(x=>x.attack&&!x.counter),key(i));
     assert.ok(s.steps.some(x=>x.attack&&x.counter),key(i));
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
assert.equal(total,408);
const route=(k,n,flags)=>director.next(books[k].shots[n-1],flags,n-1)+1;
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

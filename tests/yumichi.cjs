const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = fs.readFileSync(path.join(__dirname, '../js/yumichi.js'), 'utf8');
const hill = vm.runInNewContext(script + '\nYumichi;');
const silent = {say(){},notify(){}};
const start = () => ({x:320,y:2110,step:'climb',beaten:[],taken:[],hp:1,max:32});
const q=start();
assert(!hill.pass(q,540,1860));
assert(hill.pass(q,840,1860));
assert(!hill.pass(q,1680,1860));
hill.use(q,'thorns',silent);
assert(!q.thorns);
q.gloves=true;
hill.use(q,'thorns',silent);
assert(q.thorns);
hill.use(q,'bridge',silent);
assert(hill.pass(q,1680,1860));
hill.use(q,'herb',silent);
assert.equal(q.hp,25);
const list=q=>{
  const ids=[];
  hill.objects(q,id=>ids.push(id));
  return ids;
};
assert(!list(q).includes('herb'));
assert(list(q).includes('large'));
assert(!hill.pass(q,2340,642));
q.step='downhill';
assert(!hill.pass(q,840,1860));
assert(!hill.pass(q,1000,754));
assert(!list(q).includes('large'));
assert(hill.pass(q,1680,1860));
for(const bridge of [false,true])for(const gate of [false,true])for(const latch of [false,true]){
  const s={...start(),step:'downhill',bridge,gate,latch};
  if(!latch)hill.use(s,'latch',silent);
  for(let y=430;y<=2040;y+=10)assert(hill.pass(s,2340,y),'east lane '+y);
  for(let x=2340;x>=320;x-=10)assert(hill.pass(s,x,2040),'south path '+x);
  assert(list(s).includes('south'));
  if(gate && bridge){
    hill.use(s,'gate',{go:(_,x,y)=>{assert(hill.pass(s,x,y));assert.equal(y,1490)}});
    for(let y=1580;y<=2040;y+=10)assert(hill.pass(s,1680,y));
  }
}
console.log('Dry channel, broken bridge, optional gloves, herb, flood and all 8 descent states OK');

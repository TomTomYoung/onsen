'use strict';
// Check the master drawings, playback grid and live controls separately.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../js/scenario-motion.js'),'utf8');
const {SpriteCycles:api,GaitSprites:gait,ScenarioMotion:motion,ActorPoses:poses,IdleSprites:idle}=
  vm.runInNewContext(source+'\n;({SpriteCycles,GaitSprites,ScenarioMotion,ActorPoses,IdleSprites})');
const addresses=new Set();
for(let row=0;row<142;row++){
  const actions=row===0?26:row<32?20:14;
  for(const [k,key] of api.keys.entries()){
    if(k>=actions){assert.equal(api.cell(row,key,0),undefined);continue}
    for(let i=0;i<4;i++){
      const c=api.cell(row,key,i),addr=[c.key,c.x,c.y].join('/');
      assert(!addresses.has(addr),addr);addresses.add(addr);
      assert.equal(c.row,row);
      assert.equal(c.col,i);
    }
  }
}
assert.equal(addresses.size,(142*14+32*6+6)*4);
const profile=motion.idleProfile('guard-2');
const clip=motion.gesture('hero','hero','angry','idle',false);
assert.equal(clip.total,800);
assert.equal(clip.frames.map(c=>c.ms).join(','),'200,200,200,200');
for(const n of [1,2,3,4,5,6,8,11,64]){
  for(const ms of [100,800,1133,1600,60000]){
    api.configure({frameCount:n,durationMs:ms,individual:false});
    assert.equal(motion.idleProfile('guard-2'),profile);
    assert.equal(profile.period,ms);
    assert.equal(poses.duration.bow,ms);
    assert.equal(motion.gesture('a','child','scared').frames.length,n);
    for(let i=0;i<n;i++){
      const p=(i+.5)/n,t=p*ms;
      assert.equal(api.index(p),i);
      assert.equal(motion.gestureIndex(clip,p),i);
      assert.equal(motion.combatFrame('brace',p).count,n);
      assert.equal(idle.source(70,{phase:p}).col,Math.floor(4*i/n));
      assert.equal(gait.source(141,gait.tick(t),true,true).index,i);
      assert.equal(poses.source(31,'fall',p).col,n===1?3:Math.round(3*i/(n-1)));
      assert.equal(motion.gestureCel(clip,p),12+poses.source(31,'fall',p).col);
    }
    assert.equal(gait.tick(ms),0);
    assert.equal(poses.source(104,'fall',1).col,3);
    assert.equal(poses.source(104,'rise',1),undefined);
  }
}
api.reset();
for(const value of [0,1.1,NaN,65])assert.throws(()=>api.configure({frameCount:value}),/コマ/);
for(const value of [0,99,Infinity,60001])assert.throws(()=>api.configure({durationMs:value}),/コマ/);
assert.equal(api.frameMs,200);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1200,height:840}}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const open=require('./open-game.cjs');
    await open(p,pathToFileURL(require.resolve('../scenario-editor.html')).href+'#gait');
    const form=p.locator('#si-timing');
    await form.waitFor({state:'visible'});
    assert.equal(await p.locator('#si-costume option').count(),143);
    await p.selectOption('#si-costume','141');
    await p.click('#si-rear');
    await p.fill('#si-frames','6');
    await p.fill('#si-ms','1500');
    await p.uncheck('#si-individual');
    await form.locator('button[type=submit]').click();
    assert.equal(await p.textContent('#si-frame-time'),'1コマ 250 ms');
    assert.equal(await p.inputValue('#si-costume'),'141');
    assert.match(await p.textContent('#si-words'),/各6コマ/);
    assert.equal(await p.locator('#si-rear').getAttribute('aria-pressed'),'true');
    await open(p,pathToFileURL(require.resolve('../index.html')).href);
    const read=()=>p.evaluate(()=>[OnsenMotion.frameCount,OnsenMotion.durationMs,
      ScenarioMotion.idleProfile('guard-2').period,ActorPoses.duration.rise]);
    assert.deepEqual(await read(),[6,1500,1500,1500]);
    await p.evaluate(()=>OnsenMotion.reset());
    const [n,ms,period,rise]=await read();
    assert.deepEqual([n,ms,rise],[4,800,800]);
    assert(period>768&&period<832);
    assert.deepEqual(errors,[]);
    console.log('OK',addresses.size,'active addresses, 45 timing combinations, 142 costumes, editor → game, reset');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

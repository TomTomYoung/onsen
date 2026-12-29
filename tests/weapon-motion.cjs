// Compare the actual game renderer, motion samples and gallery controls.
'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
    args:['--allow-file-access-from-files']}); // read local sheet pixels in this test only
  try{
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:360,height:900}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const file=path.resolve(process.argv[2]||path.join(__dirname,'../motion.html'));
    await p.goto(pathToFileURL(file).href+'#01/act/bat/compare');
    await p.waitForSelector('#loading[hidden]',{state:'attached'});
    const result=await p.evaluate(()=>{
      const check=(ok,reason)=>{if(!ok)throw Error(reason)};
      const eq=(a,b,label)=>check(JSON.stringify(a)===JSON.stringify(b),label);
      const ids=WeaponMotion.families.flatMap(f=>f.members);
      eq(ids.sort(),Weapons.list.map(w=>w.id).sort(),'Missing or duplicate weapon in family list');
      let pairs=0,full=0,cells=0;
      const canvas=document.createElement('canvas');
      canvas.width=128;canvas.height=112;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const render=(id,i,weapon)=>{
        c.clearRect(0,0,128,112);AttackArt.cell(c,id,i,0,0,128,112,weapon);
        return new Uint32Array(c.getImageData(0,0,128,112).data.buffer);
      };
      for(const a of MotionSim.allies)for(const family of WeaponMotion.families){
        const [base,...siblings]=family.members;
        const pose=AttackArt.lookup(a,base);
        for(const w of siblings){
          const label=a.code+'/'+base+'/'+w;
          eq(AttackArt.lookup(a,w),pose,label+' source');
          pairs++;
          for(const sign of [1,-1]){
            function path(weapon){
              const action={targetX:480,targetY:224,victim:-1};
              AttackArt.attach(action,{...a,x:480-140*sign,y:225},{},weapon);
              return action;
            }
            const source=path(base),variant=path(w);
            eq(source,variant,label+' mismatch in travel, timing or contact point');
            check(variant.sign===sign,label+' facing');
          }
          if(pose==null)continue;
          full++;
          const one=MotionSim.record(a,'act',base),two=MotionSim.record(a,'act',w);
          const samples=q=>q.frames.map(f=>{
            const v=f.action;
            return v&&[v.dx,v.dy,v.struck,AttackArt.sample(v)];
          });
          eq(samples(one),samples(two),label+' desynchronized');
          const dealt=q=>{const e=EnemyGroup.lead(q.f);return e.max-e.hp};
          check(dealt(two)-dealt(one)===Weapons.byId[w].atk-Weapons.byId[base].atk,label+' attack power');
          check(two.u.mp===1&&one.u.mp===(base==='bat'?2:1),label+' MP');
          const clip=AttackData[pose];
          for(let i=0;i<25;i++){
            const dst=render(pose,i,w),src=render(pose,i,base);
            let changed=0,common=0;
            for(let k=0;k<dst.length;k++){
              if(dst[k]===src[k]){if(src[k])common++;continue}
              changed++;
              const x=k%128,y=Math.floor(k/128);
              check(x>0&&x<127&&y>0&&y<111,label+' clipped weapon '+i);
              if(!dst[k])continue;
              check([-129,-128,-127,-1,1,127,128,129].some(d=>dst[k+d]),label+' stray pixel '+i);
            }
            const hidden=clip.id==='mioBat'&&i===17;
            check(common>800&&changed<800&&(hidden?changed===0:changed>10),label+' drawing '+i);
            if(clip.starts[i]===clip.contact){
              const tip=(104-clip.height)*128+60+clip.reach;
              // The original wrench registers in the gap between its two jaws.
              const contact=clip.id==='wrench'?src[tip-256]&&src[tip+256]:src[tip];
              check(contact&&dst[tip]&&dst[tip]!==src[tip],label+' tip misses spark');
            }
            cells++;
          }
        }
      }
      return [pairs,full,cells];
    });
    assert.deepEqual(result,[224,10,250]);
    assert.equal(await p.textContent('#phase'),'命中　13/25');
    await p.click('#back');
    const snapshot=()=>p.evaluate(()=>[MotionGallery.position,MotionGallery.playing,document.querySelector('#phase').textContent]);
    const before=await snapshot();
    await p.click('[data-weapon=pipe]');
    assert.deepEqual(await snapshot(),before);
    assert.equal(await p.evaluate(()=>location.hash),'#01/act/pipe/compare');
    assert.match(await p.textContent('#description'),/鉄パイプ/);
    await p.click('#compare');
    assert.equal(await p.evaluate(()=>location.hash),'#01/act/pipe/art');
    await p.click('#drawings');
    assert.equal(await p.evaluate(()=>location.hash),'#01/act/pipe');
    await p.click('[data-weapon=broom]');await p.click('#compare');
    assert.match(await p.textContent('#phase'),/命中.*15\/25/);
    const broom=await snapshot();
    await p.click('[data-weapon=paddle]');assert.deepEqual(await snapshot(),broom);
    await p.click('[data-weapon=knife]');assert.equal(await p.isVisible('#compare'),true);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.deepEqual(errors,[]);
    console.log('224 family pairs, both facings, 250 shared drawings, stats and frame-locked switching OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

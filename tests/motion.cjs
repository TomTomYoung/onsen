// Test both the multi-file viewer and its portable build against actual combat.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../motion.html'))).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:820}});
    const errors=[],requests=[];
    p.setDefaultTimeout(10000);
    // The self-contained gallery and the full game also decode their local art on navigation.
    p.setDefaultNavigationTimeout(30000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>requests.push(r.url()));
    await p.addInitScript(()=>{
      localStorage.setItem('test','unchanged');
      window.sounds=0;
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){window.sounds++;return start.apply(this,args)};
    });
    await p.goto(url);
    const ready=()=>p.waitForSelector('#loading[hidden]',{state:'attached'});
    await ready();
    assert.equal(await p.locator('[data-unit]').count(),32);
    assert.equal(await p.textContent('#name'),'三浦 澪');
    const pos=()=>p.evaluate(()=>MotionGallery.position);
    await p.click('#hit');
    const impact=await pos();
    assert.equal(await p.evaluate(()=>MotionGallery.playing),false);
    assert.equal(await p.evaluate(()=>MotionGallery.current.impact.label),'弾く');
    await p.click('#back');assert.equal(await pos(),impact-10);
    await p.keyboard.press('ArrowRight');assert.equal(await pos(),impact);
    await p.fill('#search','大レンチ');await p.press('#search','Enter');
    assert.equal(await p.evaluate(()=>location.hash),'#00/act/wrench');
    await p.fill('#search','手ぬぐい打ち');await p.press('#search','Enter');
    assert.equal(await p.evaluate(()=>location.hash),'#01/act/bare');
    assert.equal(await p.textContent('#motion'),'たたかう');
    await p.click('#hit');
    assert.match(await p.textContent('#phase'),/命中.*14\/25/);
    for(const [query,id,sheet,time,hit] of [
      ['カッター','knife','mioKnife',970,14],
      ['木刀の振り下ろし','sword','mioSword',1120,15],
      ['金属バット','bat','mioBat',1170,13]
    ]){
      await p.fill('#search',query);await p.press('#search','Enter');
      assert.equal(await p.evaluate(()=>location.hash),'#01/act/'+id);
      await p.click('#hit');assert.equal(await pos(),time);
      await p.click('#drawings');
      assert.equal(await p.evaluate(()=>location.hash),'#01/act/'+id+'/art');
      assert.equal(await p.textContent('#phase'),'命中　'+hit+'/25');
      await p.keyboard.press('ArrowLeft');assert.equal(await p.textContent('#phase'),'原画　'+(hit-1)+'/25');
      await p.keyboard.press('ArrowRight');assert.equal(await pos(),time);
      const cells=await p.evaluate(expected=>{
        const seek=document.querySelector('#seek'),ctx=document.querySelector('#stage').getContext('2d');
        const draw=ctx.drawImage,distinct=new Set();
        ctx.drawImage=function(sheet,x,y,...args){
          if(sheet!==art[expected])throw Error('Extra layer in artwork view');
          distinct.add(x+','+y);
          return draw.call(this,sheet,x,y,...args);
        };
        seek.value=0;seek.dispatchEvent(new Event('input'));
        for(let i=1;i<=25;i++){
          if(!document.querySelector('#phase').textContent.endsWith('　'+i+'/25'))throw Error('step '+i);
          document.querySelector('#forward').click();
        }
        ctx.drawImage=draw;return distinct.size;
      },sheet);
      assert.equal(cells,25);
      await p.reload();await ready();assert.equal(await p.getAttribute('#drawings','aria-pressed'),'true');
      await p.click('#drawings');await p.click('#hit');
    }
    await p.click('[data-weapon="bare"]');await p.click('#hit');
    assert.match(await p.textContent('#description'),/手ぬぐい打ち/);
    await p.click('[data-action="cover"]');
    assert.equal(await p.isVisible('#drawings'),false);
    await p.fill('#search','茜');await p.press('#search','Enter');
    assert.equal(await p.textContent('#name'),'野中 茜');
    assert.equal(await p.textContent('#motion'),'かばう');
    await p.fill('#search','助太刀');await p.press('#search','Enter');
    assert.equal(await p.textContent('#motion'),'助太刀');
    await p.fill('#search','');
    await p.click('[data-action="act"]');
    await p.click('[data-weapon="fire"]');
    await p.click('#hit');
    assert.equal(await p.evaluate(()=>location.hash),'#02/act/fire');
    assert.equal(await p.locator('[data-weapon]').count(),73);
    assert.equal(await p.evaluate(()=>window.sounds),0);
    await p.selectOption('#speed','1.5');
    await p.click('#sound');await p.click('#loop');await p.click('#rewind');
    await p.waitForFunction(()=>!MotionGallery.playing&&MotionGallery.position===MotionGallery.current.duration);
    assert.ok(await p.evaluate(()=>window.sounds>0));
    await p.click('#sound');await p.click('#bg');await p.click('#bg');
    assert.match(await p.textContent('#bg'),/方眼/);
    await p.click('[data-group="enemy"]');
    assert.equal(await p.locator('[data-unit]').count(),34);
    await p.click('[data-unit="e06"]');await p.click('[data-action="smash"]');
    await p.click('#hit');
    assert.equal(await p.textContent('#motion'),'地点攻撃');
    await p.reload();await ready();
    assert.equal(await p.textContent('#motion'),'地点攻撃');
    await p.setViewportSize({width:360,height:800});
    await p.click('#expand');await p.click('[data-unit="e34"]');
    assert.equal(await p.textContent('#name'),'半グレ');
    await p.click('[data-group="ally"]');await p.click('[data-action="act"]');
    for(const width of [320,360,390,768,1100]){
      await p.setViewportSize({width,height:800});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
    }
    await p.click('#hit');
    const counts=await p.evaluate(()=>{
      const ctx=document.createElement('canvas').getContext('2d');
      const counts={ally:0,enemy:0,weapons:0};
      const draw=ctx.drawImage,held=WeaponArt.held;
      let layers=[],equipment=[],variant;
      const variantsByActor={'00':{stick:32,shinai:32,katana:32,hammer:33},'01':{stick:35,katana:35,shinai:35,pipe:36,nailBat:36}};
      ctx.drawImage=function(image,...args){
        if(image===variant)layers.push('variant');
        if (image===art.battleCast) layers.push('original');
        if (image===art.battleReady) layers.push('empty');
        if (MotionClips.list.some(k=>image===art[k.sheet]))layers.push('body');
        if (MotionClips.list.some(k=>k.variants&&Object.values(k.variants).some(v=>image===art[v])))layers.push('prop');
        if (image===art.partyAttacks) layers.push('full');
        for(const {sheet} of WeaponAttacks)if(image===art[sheet])layers.push(sheet);
        return draw.call(this,image,...args);
      };
      WeaponArt.held=(c,id,...args)=>{
        if(c===ctx)equipment.push(id);
        return held(c,id,...args);
      };
      const missile=WeaponArt.missile;
      WeaponArt.missile=(c,action,u)=>{
        if(action.beam)throw Error('Unwanted projectile on beam');
        missile(c,action,u);
      };
      for(const a of MotionSim.cast){
        const moves=MotionSim.actions(a);
        for(const {key} of moves){
          const variants=a.group==='ally'&&key==='act'?Weapons.list.map(w=>w.id):['bare'];
          for(const w of variants){
            const clip=MotionSim.record(a,key,w);
            const {impact,frames,solo,duration,f}=clip;
            const check=(ok,reason)=>{if(!ok)throw Error([a.code,key,w,reason].join(' '))};
            counts[w==='bare'?a.group:'weapons']++;
            check(impact&&impact.time>0&&impact.time<duration,'contact');
            check(frames.length===duration/10+1,'frames');
            check(frames.some(s=>s.fx.length),'effects');
            const hit=frames[impact.time/10];
            if(key==='cover'){
              check(hit.fx.some(v=>v.deflect),'deflect');
              check(f.units.every(u=>u.hp===100),'lost HP on deflection');
              check(frames.some(s=>s.units.some(u=>u.cover&&u.path.length)),'no movement');
            }
            if(clip.reactive){
              check(!frames[impact.time/10-1].angry&&!frames[impact.time/10-1].escorts.length,'premature reaction');
              check(key==='rage'?hit.angry:hit.escorts.length===1,'reaction');
            }
            if(key==='skill'&&[8,22].includes(a.species))check(hit.hp>frames[0].hp,'absorb');
            if(key==='guard')check(clip.marks.some(m=>m.label==='反撃命中'),'counter');
            if(key==='act'&&a.group==='ally'){
              check(hit.action.weapon===w&&f.hp<f.max,'weapon impact');
              check(frames[impact.time/10-1].hp===f.max&&hit.hp===f.hp,'hit count');
            }
            const sheet=a.code==='01'&&({knife:'mioKnife',sword:'mioSword',bat:'mioBat'})[w];
            const alt=variantsByActor[a.code]?.[w];
            variant=alt&&WeaponRig.compose(alt,w);
            const study=AttackData[AttackArt.lookup(a,w)]?.study;
            const heroSheet=a.role==='hero'&&['wrench','sword'].includes(w);
            if(key==='act' && a.group==='ally' && (study||alt||sheet||w==='bare'||heroSheet)) {
              const poses=frames.filter(f=>f.action).map(f=>AttackArt.sample(f.action)?.frame);
              check(!poses.includes(undefined)&&new Set(poses).size===25,'full body poses');
              check(!frames.at(-1).action,'incomplete return');
            }
            if(key==='recover')check(clip.u.hp===62 && clip.u.mp===4,'heal');
            if(key==='charge')check(clip.u.charged,'charge');
            if(key==='quick'||key==='pierce')check(f.hp<f.max && hit.action.struck && hit.hp===f.hp,'single hit');
            const before=JSON.stringify(hit);
            for(const s of [frames[0],frames[impact.time/10-1],hit,frames.at(-1),hit]){
              layers=[];equipment=[];
              BattleView.drawMotion(ctx,s,solo);
              if(key!=='act'||a.group!=='ally'||w==='bare')continue;
              check(!layers.includes('original'),'personal prop behind equipment');
              if(study){
                const expected=AttackData[AttackArt.lookup(a,w)].variants?'body,prop':'body';
                check(layers.join()===expected&&!equipment.length,'missing full pose or double weapon');
              }else if(alt){
                check(layers.join()==='variant'&&!equipment.length,'missing or duplicate alternate');
              }else if(sheet){
                check(layers.join()===sheet&&!equipment.length,'wrong hand or duplicate blade');
              }else if(heroSheet||s.action?.pose!=null){
                check(layers.join()==='full'&&!equipment.length,'extra weapon on full pose');
              }else{
                if(a.role!=='giant')check(layers.join()==='empty','wrong base');
                check(equipment.length===1&&equipment[0]===w,'equipment mismatch');
                if(s.action&&!s.action.projectile){
                  const attack=s.action;
                  check(attack.sign*(attack.impactX-s.units[0].x-attack.dx)>35,'hidden hand');
                }
              }
            }
            check(before===JSON.stringify(hit),'drawing changed snapshot');
          }
        }
      }
      WeaponArt.missile=missile;
      WeaponArt.held=held;
      return counts;
    });
    assert.deepEqual(counts,{ally:387,enemy:75,weapons:448});
    assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage)),[['test','unchanged']]);
    if(await p.evaluate(()=>!!window.ON_ART)){
      assert.deepEqual(requests.filter(u=>!u.startsWith(url)&&!u.startsWith('data:')),[]);
    }else{
      await p.setViewportSize({width:1280,height:800});
      await p.goto(new URL('index.html',url).href);
      await p.click('.ak-entry');
      assert.equal(await p.getAttribute('.ak-motion','href'),'motion.html#01/cover');
      for(let i=0;i<30;i++){
        await p.click('[data-pick="'+i+'"]');
        assert.equal(await p.getAttribute('.ak-motion','href'),'motion.html#'+String(i+1).padStart(2,'0')+'/skill');
        await p.click('[data-cmd=catalogue]');
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Motion gallery OK',counts);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

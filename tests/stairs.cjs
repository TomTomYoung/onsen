// Regress the 76 px interaction circle ending before the 82 px trail cap.
const {chromium} = require('playwright');
const {resumeSave} = require('./resume.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  const p=await browser.newPage({viewport:{width:1397,height:872},hasTouch:true});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(10000);
  try {
    await p.goto(url);
    await p.click('#q-begin');
    await p.evaluate(()=>{
      S.time=530; S.rate=0;
      Object.assign(S.mio.run,{map:'vents',x:2331,y:252,step:'climb',talk:[],after:'',ally:true});
      MioField.tick(0,0);
    });
    await p.keyboard.down('Shift');
    await p.keyboard.down('ArrowUp');
    await p.waitForFunction(()=>S.mio.run.y<83);
    await p.keyboard.up('ArrowUp');
    await p.keyboard.up('Shift');
    const prompt=p.locator('#q-act');
    assert.match(await prompt.innerText(),/源泉へ/);
    await p.evaluate(()=>save());
    await p.reload();
    await resumeSave(p);
    await p.waitForFunction(()=>S.mio.run?.map==='vents' && S.mio.run.y<83);
    assert.match(await prompt.innerText(),/源泉へ/);
    await p.mouse.move(698,436);
    await p.evaluate(()=>{
      window.travel=0; let x=698,y=436;
      addEventListener('pointermove',e=>{
        travel+=Math.hypot(x-e.clientX,y-e.clientY); x=e.clientX; y=e.clientY;
      });
    });
    await p.keyboard.press('a');
    await p.waitForFunction(()=>S.mio.run.map==='spring');
    assert.equal(await p.evaluate(()=>S.mio.run.talk[0][1]),'あ、あれは……');
    assert.equal(await p.evaluate(()=>travel),0);
    console.log('1397x872, 100%, after reload at the far edge, pointer (698,436): A once, 0 CSS px');
    // Test all walkable feet positions in each flight and its approach, plus
    // the actual controller at the ends of straight and diagonal dashes.
    const stats=await p.evaluate(()=>{
      const q=S.mio.run;
      const enter=(map,x,y,step)=>{
        MioField.blur();
        Object.assign(q,{map,x,y,step,talk:[],after:'',menu:null,ally:true});
        MioField.tick(0,0);
      };
      const check=(ok,msg)=>{if(!ok)throw Error(msg);};
      const tick=()=>MioField.tick(0,65);
      const act=()=>{MioField.key('a',true);MioField.key('a',false);};
      let pixels=0,walks=0,taps=0;
      for(const [i,map] of Mountain.maps.entries()){
        for(const side of ['north','south']){
          const north=side==='north', dir=north?-1:1;
          const to=north?Mountain.maps[i+1]||'spring':Mountain.maps[i-1]||'town';
          const [x,y]=Ridges[map][side],step=north?'climb':'downhill';
          const start=()=>enter(map,x,y-dir*110,step);
          start();
          const n=Mountain.objects(q).find(o=>o.id===side);
          check(!inReach(q,n),map+' premature entry '+side);
          for(let dx=-89;dx<=89;dx++){
            for(let t=north?-76:-83;t<=82;t++){
              const pos={x:x+dx,y:y+dir*t};
              if(!MioField.pass(pos.x,pos.y))continue;
              check(inReach(pos,n),[map,side,dx,t].join('/'));
              pixels++;
            }
          }
          for(const dx of [-1,0,1]){
            for(const dash of [true,false]){
              start();
              const keys=[north?'ArrowUp':'ArrowDown'];
              if(dash)keys.push('Shift');
              if(dx)keys.push(dx>0?'ArrowRight':'ArrowLeft');
              for(const k of keys)MioField.key(k,true);
              let seen=false;
              for(let j=0;j<22;j++){
                tick();
                const active=document.getElementById('q-act').textContent.includes(n.label);
                check(!seen||active,'lost prompt '+[map,side,dx,dash]);
                seen ||= active;
              }
              for(const k of keys)MioField.key(k,false);
              check(seen && dist(q,n)>76 && q.map===map,'missed cap '+[map,side,dx,dist(q,n)]);
              act();tick();
              check(q.map===to,'wrong destination '+[map,side,to,q.map]);
              walks++;
            }
          }
          // Select the far upper or lower corner of the artwork, outside the old tap radius.
          start();
          const py=y+dir*(north?105:90);
          MioField.click({x:480+68,y:py-(north?0:2400-536)});
          for(let k=0;k<20&&q.map===map;k++)tick();
          check(q.map===to,'field tap '+map+side);
          taps++;
          start();
          MioField.key('m',true);MioField.key('m',false);tick();
          const c=document.querySelector('#q-card canvas'),rect=c.getBoundingClientRect();
          c.dispatchEvent(new MouseEvent('click',{clientX:rect.left+(x-68)*420/2880*rect.width/764,
            clientY:rect.top+py*rect.height/2400}));
          for(let k=0;k<20&&q.map===map;k++)tick();
          check(q.map===to,'minimap tap '+map+side);
          taps++;
        }
      }
      for(const [x,y,label,to] of [[543,855,'山道へ戻る','vents'],[1224,855,'近道で下山','town']]){
        enter('spring',x,y,'downhill');
        check(MioField.pass(x,y)&&document.getElementById('q-act').textContent.includes(label),label);
        act();check(q.map===to,'spring '+label);
      }
      enter('town',1496,620,'climb');
      act();check(q.map==='woods','town entrance');
      enter('vents',2331,81,'climb');
      return {pixels,walks,taps};
    });
    console.log(stats);
    // One touch on the stairs themselves, at the right edge below the HUD.
    const rect=await p.locator('#game canvas').first().boundingBox();
    await p.touchscreen.tap(rect.x+rect.width*568/960,rect.y+rect.height*103/536);
    await p.waitForFunction(()=>S.mio.run.map==='spring');
    assert.deepEqual(errors,[]);
    console.log('All six ridge stairs, spring exits, town ascent and one-touch transition OK');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

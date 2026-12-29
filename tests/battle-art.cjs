// Verify the actual source frames requested by each scene and the last input before combat.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p = await browser.newPage({viewport:{width:960,height:640}});
    const errors = [];
    p.setDefaultTimeout(12000);
    p.on('pageerror',e=>errors.push(e.message));
    const press = () => p.keyboard.press('a');
    const shot = async name => {
      if (!process.env.QA_DIR) return;
      await p.waitForTimeout(220);
      await p.screenshot({path:path.join(process.env.QA_DIR,name+'.png')});
    };
    await p.goto(game);
    await p.click('#q-begin');
    await p.waitForFunction(()=>S.mio.run?.talk.length);
    const ids = await p.evaluate(()=>{
      const ctx = document.createElement('canvas').getContext('2d');
      window.cells = [];
      const proto = CanvasRenderingContext2D.prototype, original = proto.drawImage;
      // The hero now idles on the first equipped drawing, not the empty-hand atlas.
      const stick=WeaponRig.compose(32,'stick');
      proto.drawImage = function (img,...args) {
        if(img===stick)cells.push('u0');
        if (img===art.battleFoes || img===art.battleCast || img===art.battleReady) {
          const foe = img===art.battleFoes, [x,y,w,h] = args;
          if (!(x>=0 && y>=0 && x+w<=img.width && y+h<=img.height))
            throw Error('Frame exceeds the sheet');
          cells.push(foe ? Math.floor(x/132)+5*Math.floor(y/108) : 'u'+(x/96 + y/96*8));
        }
        return original.call(this,img,...args);
      };
      for (let i=-1; i<30; ++i) BattleArt.actor(ctx,i,100,100);
      BattleArt.actor(ctx,-1,100,100,false,1);
      const ids = cells.splice(0);
      Object.assign(S.mio.run,{map:'spring',step:'pool',x:609,y:666,talk:[],after:'',ally:false,dry:false});
      MioField.tick(0,0);
      return ids;
    });
    assert.deepEqual(ids,Array.from({length:32},(_,i)=>'u'+i));
    await press();
    await p.waitForFunction(()=>S.mio.run.after==='fight');
    const lines = await p.evaluate(()=>S.mio.run.talk);
    assert.deepEqual(lines.at(-1),['巨人','……あかん、体が勝手に……。逃げろ！！','control']);
    for (let i=1;i<lines.length;i++) await press();
    await p.waitForFunction(()=>document.querySelector('#q-msg').innerText.includes('逃げろ'));
    await shot('warning');
    const used = () => p.evaluate(()=>[...new Set(cells.splice(0))]);
    await p.waitForFunction(()=>cells.includes(1));
    const normal = await used();
    assert(normal.indexOf(0)>=0 && normal.indexOf(0)<normal.indexOf(1));
    await p.click('#q-msg');
    await p.waitForFunction(()=>fight?.id==='giant' && cells.includes(1));
    assert.equal(await p.evaluate(()=>S.mio.run.talk.length),0);
    await shot('first-red');
    // Mio walks to the stake before the stationary battle actor takes over.
    await p.waitForFunction(()=>fight.time>=1740 && cells.includes('u1'));
    const combat = await used();
    assert(combat.includes(1) && combat.includes('u0') && combat.includes('u1'));
    console.log('31 combatants and attack frame / last line directly to red giant OK');
    await used();
    await p.evaluate(()=>{
      const d=fight;
      Battle.reset();
      Object.assign(S.mio.run,{dry:true,x:735,y:595});
      MioField.combatEnd(d,'won');
    });
    await p.waitForFunction(()=>RpgPaint.braced(S.mio.run));
    await shot('braced');
    let phase=await used();
    assert(phase.includes(13) && !phase.includes(11));
    for(let i=0;i<3;i++)await press();
    await p.waitForFunction(()=>S.mio.run.talk[0]?.[2]==='lift' && cells.includes(13));
    await shot('lift');
    await press();
    await p.waitForFunction(()=>S.mio.run.talk[0]?.[2]==='flow' && !RpgPaint.braced(S.mio.run));
    phase=await used();
    assert(phase.includes(13)&&!phase.includes(11));
    await p.evaluate(()=>{
      S.mio.joined=true;
      Object.assign(S.mio.run,{map:'town',x:769,y:959,talk:[],after:'',step:'downhill'});
      MioField.tick(0,0);
    });
    await press();
    await p.waitForFunction(()=>S.mio.run.after==='plaza' && cells.includes(13));
    await p.waitForTimeout(570);
    await shot('sign');
    console.log('Recovery / lifting the saucer / returning giant OK');
    await p.evaluate(()=>{ Battle.practice(); field.scene.pause(); });
    await used();
    await p.evaluate(()=>{
      fight.turn=3;
      fight.cast=fight.period-940;
      Battle.tick(40);
    });
    phase=await used();
    assert(phase.includes(2) && phase.includes(3) && phase.includes(4));
    await shot('king');
    assert.equal(await p.evaluate(()=>{
      fight.cast=fight.period-5;
      Battle.tick(20);
      return fight.action.special;
    }),'boss');
    // Inspect one rendered frame, excluding the stationary bucket on the floor.
    const count = await p.evaluate(()=>{
      for (let i=0;i<4;i++) Battle.tick(40);
      cells.length=0;
      Battle.tick(40);
      return cells.filter(id=>id===4).length;
    });
    assert.equal(count,9);
    await shot('buckets');
    assert.deepEqual(errors,[]);
    console.log('Eight-arm king, bucket volley, no page errors OK');
  } finally {await browser.close();}
})().catch(e=>{ console.error(e);process.exitCode=1; });

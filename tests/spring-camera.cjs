// Enter from the actual north exit. Inspect the source rectangle used for each shot.
const {chromium} = require('playwright');
const {resumeSave} = require('./resume.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:800}});
    p.setDefaultTimeout(8000);
    const errors=[];
    p.on('pageerror', e=>errors.push(e.message));
    await p.addInitScript(()=>{
      window.shots=[];
      const proto=CanvasRenderingContext2D.prototype, draw=proto.drawImage;
      proto.drawImage=function(img,...args){
        if (this.canvas.width===960 && this.canvas.height===536 && img.width===1344 && args.length===8) {
          const [x,y,w]=args, z=960/w;
          shots.push([Math.round(x+w/2), Math.round(y+230/z), +z.toFixed(2)]);
        }
        return draw.call(this,img,...args);
      };
    });
    await p.goto(game);
    await p.click('#q-begin');
    const approach=()=>p.evaluate(()=>{
      Object.assign(S.mio.run,{map:'vents',step:'climb',x:2350,y:191,dir:2,talk:[],after:'',ally:true,dry:false});
      MioField.tick(0,0);
    });
    const press=()=>p.keyboard.press('z');
    const settled=async()=>{
      await p.waitForFunction(()=>!document.querySelector('#quest').classList.contains('panning'));
      await p.waitForFunction(()=>window.shots.length);
    };
    const shot=async(speaker,text,x,y)=>{
      await settled();
      const msg=p.locator('#q-msg');
      await msg.waitFor({state:'visible'});
      assert.equal(await msg.locator('b').innerText(),speaker);
      assert.equal(await msg.locator('p').innerText(),text);
      assert.deepEqual(await p.evaluate(()=>shots.at(-1).slice(0,2)),[x,y]);
      assert(!await p.locator('.q-nav').isVisible());
      assert(!await p.locator('#q-act').isVisible());
    };
    await approach();
    await press();
    await shot('悠介','あ、あれは……',572,623);
    await p.mouse.move(640,400);
    await p.evaluate(()=>{
      window.cameraTestDistance=0;
      let x=640,y=400;
      addEventListener('pointermove',e=>{
        cameraTestDistance+=Math.hypot(x-e.clientX,y-e.clientY);
        x=e.clientX; y=e.clientY;
      });
    });
    await press();
    await shot('悠介','（な、なんだあの化け物……）',570,374);
    assert(await p.evaluate(()=>shots.some(([,y])=>y>390 && y<615)));
    await press();
    await shot('悠介','（温泉に浸かってる……？）',570,374);
    await press();
    await shot('澪','見て……！',570,374);
    await press();
    await shot('澪','あのＵＦＯが水路を塞いでしまってる……。あれじゃあ、ひなた湯にお湯が届かないわ。',1054,516);
    assert(await p.evaluate(()=>shots.some(([x])=>x>600 && x<1020)));
    await press();
    await shot('悠介','えっ、ＵＦＯ！？　……ちょ、ちょっと待ってください！　あのでっかいの、今、こっち見ましたよ！？',570,374);
    await press();
    await shot('悠介','えーっと、澪さん。やけに落ち着いてらっしゃいますけど……。',572,623);
    await press();
    await shot('澪','そうね。説明するのは難しいんだけれど……ここの温泉では、よくあることなの。',572,623);
    await press();
    await shot('悠介','（よくあるんだ……！？）',572,623);
    await press();
    await settled();
    assert.equal(await p.evaluate(()=>cameraTestDistance),0);
    assert.match(await p.innerText('#q-act'),/巨人に話しかける/);
    assert.equal(await p.evaluate(()=>shots.at(-1)[2]),1);
    console.log('1280x800, first line to free movement: Z x 9, no pointer travel');
    await approach(); await press();
    assert.equal(await p.evaluate(()=>S.mio.run.talk.length),0);
    // A save from the former single-line explanation migrates only once.
    await p.evaluate(()=>{
      const q=S.mio.run;
      delete q.sawSpring;
      q.talk=[['澪','下の団地に湯を送る水路、あの円盤が塞いでる。']];
      S.heroName='太郎';
      save();
    });
    await p.reload(); await resumeSave(p);
    await shot('太郎','あ、あれは……',572,623);
    await p.click('#q-msg');
    await press();
    await shot('太郎','（な、なんだあの化け物……）',570,374);
    await p.reload(); await resumeSave(p);
    await shot('太郎','（な、なんだあの化け物……）',570,374);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.setViewportSize({width:800,height:450});
    for(let i=0;i<3;i++) await p.click('#q-msg');
    await shot('澪','あのＵＦＯが水路を塞いでしまってる……。あれじゃあ、ひなた湯にお湯が届かないわ。',1054,516);
    for(let i=0;i<5;i++)await p.click('#q-msg');
    await p.click('#q-act');
    assert.equal(await p.evaluate(()=>S.mio.run.after),'fight');
    // Confirming the phone must show a complete entrance, even if the
    // phone line is advanced on the very same frame as the previous line.
    await p.emulateMedia({reducedMotion:'no-preference'});
    const flight=await p.evaluate(()=>{
      field.scene.pause();
      const q=S.mio.run,draw=RpgPaint.draw,frames=[];
      RpgPaint.draw=(...args)=>{
        const pose=args[2],ship=SpringStage.patrolPose(pose,args[11]);
        frames.push([pose.talk[0]?.[2],ship?.x,ship?.y]);
        return draw(...args);
      };
      const ok=()=>{MioField.key('a',true);MioField.key('a',false)};
      Object.assign(q,{step:'cover',dry:true,after:'',talk:MioLines.fall().slice(-5)});
      MioField.tick(0,0);
      ok();ok();ok();
      for(let i=0;i<45;i++){
        MioField.tick(0,50);
        if(i%5===0)MioField.click({x:500,y:320});
      }
      const hidden=document.querySelector('#q-msg').hidden;
      for(let i=0;i<8;i++)MioField.tick(0,50);
      RpgPaint.draw=draw;
      return {frames,hidden,cue:q.talk[0][2],saved:q.returnAt!=null};
    });
    assert(flight.hidden&&!flight.saved);
    assert.equal(flight.cue,'target');
    assert.equal(await p.innerText('#q-msg b'),'黒い警備機');
    const path=flight.frames.filter(f=>f[1]!=null);
    assert(path[0][1]>672 && path.some(([k,x,y])=>k==='flow'&&x<610&&y<190));
    assert(path.some(([k,x,y])=>k==='flow'&&x<555&&y>210&&y<260));
    assert.deepEqual(path.filter(f=>f[0]==='flow').at(-1).slice(1),path.at(-1).slice(1));
    const rescue=await p.evaluate(()=>{
      const q=S.mio.run,press=()=>{MioField.key('a',true);MioField.key('a',false)};
      const step=n=>{for(let i=0;i<n;i++)MioField.tick(0,50)};
      press();press();press();step(1);
      Object.assign(q,{x:869,y:694});step(1);press();
      const missed=q.after!=='saveLife';
      Object.assign(q,{x:942,y:636});step(1);press();
      const inLine=q.after==='saveLife'&&q.coverFrom?.x===942;
      q.talk=MioLines.wound().slice(-1);step(1);
      const beats=[],orig=BattleSound.effect;
      BattleSound.effect=(id,...args)=>{if(id==='heartbeat')beats.push(id);orig(id,...args)};
      press();press();step(35);press();
      const waiting=[q.talk[0]?.[2],beats.length,document.querySelector('#q-msg').hidden];
      step(35);BattleSound.effect=orig;
      return {missed,inLine,waiting,finished:[q.talk[0]?.[2],beats.length,S.mio.fused]};
    });
    assert.deepEqual(rescue,{missed:true,inLine:true,waiting:['land',1,true],finished:['revive',2,true]});
    assert.deepEqual(errors,[]);
    console.log('Spring revisit, legacy save, fast advance, resume, reduced motion and next event OK');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

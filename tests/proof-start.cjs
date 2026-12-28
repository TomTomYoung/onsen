'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require.resolve('../index.html')).href+'?events=proof';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:850}});
    const errors=[];
    p.setDefaultTimeout(60000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      window.writes=[];
      const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==='onsen:hinata:office:6')window.writes.push(key);
        return original.call(this,key,value);
      };
    });
    const check=async expected=>{
      await p.goto(url);
      await p.waitForSelector('#spWork:visible');
      assert.match(await p.innerText('#spTotal'),/30人.*454場面/);
      await p.click('#spDemo');
      await p.click('#spCheck');
      await p.click('#spPlay');
      await p.waitForSelector('.ak-text');
      await p.evaluate(()=>{for(let i=0;i<7;i++)document.querySelector('.ak-line').click()});
      assert.match(await p.innerText('.ak-text'),/初出勤/);
      await p.click('[data-cmd=back]');
      await p.waitForSelector('#spWork:visible');
      await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
      assert.deepEqual(await p.evaluate(()=>window.writes),[]);
      assert.equal(await p.evaluate(()=>localStorage.getItem(saveKey)),expected);
    };
    await check(null);
    await p.click('#spClose');
    await p.click('#akane [data-cmd=exit]');
    await p.click('#q-begin');
    await p.waitForFunction(()=>S.mio.run?.talk.length>0);
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    const saved=await p.evaluate(()=>localStorage.getItem(saveKey));
    assert.ok(JSON.parse(saved)?.mio.run.talk.length);
    await check(saved);
    assert.deepEqual(errors,[]);
    console.log('Direct proof entry, replay, blur and return OK. New and in-progress saves protected. Normal play saves after exit.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

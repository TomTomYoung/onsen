'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {manuscript}=require('../tools/scenario-export.cjs');
const local=name=>pathToFileURL(path.resolve(__dirname,'..',name)).href;
(async()=>{
  const file=manuscript();
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:800},permissions:['clipboard-read','clipboard-write']});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
    page.setDefaultTimeout(15000);
    const get=id=>page.locator('#se-'+id);
    const text=id=>get(id).textContent();
    const wait=match=>page.waitForFunction(s=>document.querySelector('#se-info')?.textContent.includes(s),match);
    const saved=()=>page.evaluate(()=>JSON.stringify(localStorage));
    const close=async()=>{
      await page.keyboard.press('Escape');
      await page.waitForSelector('#scenarioEditor',{state:'detached'});
    };
    await require('./open-game.cjs')(page,process.argv[2]?local(process.argv[2]):local('scenario.html')+'#edit');
    await wait('原稿');
    const before=await saved();
    assert.equal(await get('person').inputValue(),'2');
    assert.match(await text('scope'),/5命令/);
    const original=await get('script').inputValue();
    const clip=()=>page.evaluate(()=>navigator.clipboard.readText());
    await page.mouse.move(0,0);
    await page.evaluate(()=>{
      window.travel={x:0,y:0,d:0,n:0};
      document.addEventListener('pointermove',e=>{
        const t=window.travel;
        t.d+=Math.hypot(t.x-e.clientX,t.y-e.clientY);t.x=e.clientX;t.y=e.clientY;
      });
      document.addEventListener('pointerdown',()=>window.travel.n++);
    });
    await get('full').click();
    await wait('コピーしました');
    const travel=await page.evaluate(()=>window.travel);
    console.log('Open editor to copy scene:',travel.n,'clicks',Math.round(travel.d),'CSS px');
    assert.equal(await clip(),original);
    const select=async(a,b)=>get('script').evaluate((el,[a,b])=>{
      el.focus();el.setSelectionRange(a,b);el.click();
    },[a,b]);
    const start=original.indexOf("s.act('recoil'"),stop=original.indexOf("s.say('threat'");
    assert.ok(start>0&&stop>start);
    await select(start,stop);
    assert.match(await text('scope'),/2命令/);
    await get('copy').click();
    await page.waitForFunction(async s=>(await navigator.clipboard.readText())===s,original.slice(start,stop));
    const a=original.indexOf('くっ、覚えてやがれ！');
    await select(a,a+'くっ、覚えてやがれ！'.length);
    await page.keyboard.insertText('台詞を変更しました');
    await wait('編集中');
    assert.equal(await text('line'),'台詞を変更しました');
    await get('copy').click();
    await page.waitForFunction(async()=>(await navigator.clipboard.readText()).startsWith("s.say('threat'"));
    await get('script').focus();
    await page.keyboard.press('Control+a');
    await page.keyboard.insertText('window.unwanted=true;');
    await get('error').waitFor();
    assert.match(await text('error'),/1 行/);
    assert.equal(await page.evaluate(()=>window.unwanted),undefined);
    assert.equal(await text('line'),'台詞を変更しました');
    await page.keyboard.press('Control+a');
    await page.evaluate(s=>navigator.clipboard.writeText(s),original);
    await page.keyboard.press('Control+v');
    await wait('原稿');
    assert.equal(await get('script').inputValue(),original);
    await get('person').selectOption('3');
    await page.waitForFunction(()=>document.querySelector('#se-cue').options[0]?.textContent.includes('001 cut'));
    await get('cue').selectOption('4');
    await get('time').evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input'))});
    assert.match(await text('cast'),/393, 395/);
    const book=await get('script').inputValue();
    const pos=book.indexOf('393, 395',book.indexOf('通してあげてください'));
    assert.ok(pos>0);
    await select(pos,pos+3);
    await page.keyboard.insertText('337');
    await wait('編集中');
    await get('time').evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input'))});
    assert.match(await text('cast'),/337, 395/);
    await get('file').setInputFiles({name:'台本.txt',mimeType:'text/plain',buffer:Buffer.from(file)});
    await wait('465 場面');
    assert.equal(await get('scene').locator('option').count(),465);
    assert.match(await text('line'),/ひなた団地/);
    await get('scene').selectOption({index:464});
    await wait('原稿');
    assert.match(await get('script').inputValue(),/person: 30,/);
    await get('person').selectOption('3');
    await wait('編集中');
    assert.match(await get('script').inputValue(),/337, 395/);
    await get('restore').click();await get('restore').click();
    await wait('原稿');
    assert.equal(await get('script').inputValue(),book);
    await page.setViewportSize({width:375,height:812});
    assert.ok(await page.evaluate(()=>['scenarioEditor','se-script'].every(id=>{
      const el=document.getElementById(id);
      return el.clientWidth>=el.scrollWidth-1;
    })));
    await close();
    assert.equal(await saved(),before);
    const totals=await page.evaluate(async bundle=>{
      const pages=bundle.trim().split(/^\/\/ @scene .+$/gm).slice(1);
      const c=document.createElement('canvas');c.width=960;c.height=456;
      const ctx=c.getContext('2d');
      let scenes=0,steps=0;
      for(let k=1;k<=30;k++){
        await ScenarioPreview.load(k);
        for(const source of ScenarioPreview.scenes(k)){
          const code=pages[scenes++].trim();
          const {rows,scene}=ScenarioDraft.compile(code);
          if(JSON.stringify(source)!==JSON.stringify(scene))throw Error(source.title);
          for(const {beat} of rows){
            ctx.reset();ScenarioPreview.draw(ctx,beat,.49,460,1325);steps++;
          }
        }
      }
      return {scenes,steps};
    },file);
    assert.deepEqual(totals,{scenes:465,steps:7288});
    assert.deepEqual(errors,[]);
    console.log('Import, export, preview and clipboard OK',totals);
    if(process.argv[2])return;
    await page.setViewportSize({width:1160,height:780});
    // This is a silent review. Only the main game requests the optional BGM.
    await page.addInitScript(()=>localStorage.setItem('onsen:music:volume','0'));
    await require('./open-game.cjs')(page,local('index.html'));
    await page.click('.ak-entry');
    const savedGame=await saved();
    await page.click('[data-cmd=inspect]');
    await page.click('#si-edit');
    await wait('原稿');
    await close();
    await page.click('#si-close');
    await page.click('.ak-people [data-pick="2"]');
    await page.click('.ak-grid [data-pick="0"]');
    await page.waitForSelector('#akane .ak-text');
    const line=await page.locator('.ak-text').textContent();
    await page.keyboard.press('i');await wait('原稿');
    assert.equal(await get('person').inputValue(),'3');
    assert.equal(await text('line'),line);
    await get('script').focus();await page.keyboard.type('asd');
    await close();
    assert.equal(await page.locator('.ak-text').textContent(),line);
    assert.equal(await saved(),savedGame);
    assert.deepEqual(errors,[]);
    console.log('Theatre: inspector, direct scene edit, no key leakage or save writes');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

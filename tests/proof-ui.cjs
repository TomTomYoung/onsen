'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const fileUrl=p=>pathToFileURL(path.resolve(p)).href;
const url=fileUrl(process.env.ONSEN||require.resolve('../index.html'));
const readFile=async download=>JSON.parse(fs.readFileSync(await download.path(),'utf8'));
const input=obj=>({name:'review.plotnote.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
async function plotEdit(browser,project,errors){
  const p=await browser.newPage({viewport:{width:1366,height:850}});
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(fileUrl(path.join(process.env.PLOTNOTE,'index.html')));
  const click=k=>p.locator('[data-do="'+k+'"]').first().click();
  await click('files');
  const fc=p.waitForEvent('filechooser');
  await click('import');await (await fc).setFiles(input(project));await click('confirm');
  const body=p.locator('textarea[data-field=body]');
  await p.waitForSelector('[data-node=s01]');
  assert.equal(await body.inputValue(),project.chapters[0].nodes[0].body);
  await body.fill((await body.inputValue()).replace('ひなた団地。','はじめまして。'));
  await p.click('[data-do=chapter][data-i="1"]');
  await body.fill((await body.inputValue()).replace('キャーッ！！','きゃああっ！'));
  await p.click('[data-do=chapter][data-i="2"]');
  await body.fill((await body.inputValue()).replace('通してあげてください','道をあけてください'));
  await click('files');
  const download=p.waitForEvent('download');await click('export');
  const updated=await readFile(await download);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('plotnote.workspace.v1')).p.chapters.length),30);
  await p.close();return updated;
}
async function run(browser,width){
  const touch=width<500;
  const p=await browser.newPage({viewport:{width,height:850},hasTouch:touch});
  p.setDefaultTimeout(35000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  const click=sel=>p.locator(sel).first()[touch?'tap':'click']();
  const state=()=>p.evaluate(()=>JSON.stringify([S,localStorage.getItem(saveKey),AkaneStory,EpisodeBooks]));
  const load=async data=>{
    await p.setInputFiles('#spFile',input(data));
    await p.waitForFunction(()=>!document.querySelector('#spWork').inert);
  };
  const fit=async()=>assert.equal(await p.evaluate(()=>['storyProof','spTable'].every(id=>{
    const el=document.getElementById(id);return el.scrollWidth<=el.clientWidth+1;
  })),true,'horizontal overflow');
  await p.waitForSelector('.ak-entry');
  await p.evaluate(()=>document.fonts.ready);
  const before=await state();
  if(!touch)await p.mouse.move(width/2,425);
  await p.evaluate(()=>{
    const m=window.travel={x:innerWidth/2,y:425,distance:0,clicks:[],scrolls:0};
    addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      m.distance+=Math.hypot(m.x-e.clientX,m.y-e.clientY);m.x=e.clientX;m.y=e.clientY;
    });
    addEventListener('click',e=>m.clicks.push(e.target.id||e.target.closest('button')?.innerText),true);
    addEventListener('scroll',e=>{if(e.target.closest?.('#storyProof'))m.scrolls++},true);
  });
  const report=async name=>{
    const m=await p.evaluate(()=>{const m=structuredClone(travel);travel.distance=travel.scrolls=0;travel.clicks=[];return m});
    console.log(width,name,touch?'touch':Math.round(m.distance)+' CSS px',m.clicks,m.scrolls+' dialog scrolls');
  };
  await click('.ak-entry');await click('[data-cmd=manuscript]');
  await p.waitForSelector('#spWork:visible');await fit();
  assert.match(await p.innerText('#spTotal'),/30人.*465場面/);
  const download=p.waitForEvent('download');
  await click('#spExport');const original=await readFile(await download);
  await report('export');
  await click('#spDemo');
  assert.match(await p.innerText('#spStatus'),/変更 4.*一致 461/);
  assert.equal(await p.isDisabled('#spPlay'),true);
  await fit();await click('#spCheck');await click('#spPlay');
  await p.waitForSelector('.ak-text');await report('demo');
  await p.evaluate(()=>{for(let i=0;i<7;i++)document.querySelector('.ak-line').click()});
  assert.match(await p.innerText('.ak-text'),/初出勤/);
  await click('[data-cmd=back]');await click('#spNext');
  assert.equal(await p.isDisabled('#spPlay'),true);
  await click('#spCheck');
  const patchDownload=p.waitForEvent('download');await click('#spPatch');const patch=await readFile(await patchDownload);
  await load(patch);
  assert.match(await p.innerText('#spStatus'),/変更 1.*一致 0/);
  assert.equal(await p.isDisabled('#spPlay'),true);
  await click('#spCheck');await click('#spPlay');
  await p.evaluate(()=>{for(let i=0;i<40&&document.querySelector('.ak-line');i++)document.querySelector('.ak-line').click()});
  assert.equal(await p.innerText('.ak-actions button:first-child'),'対岸に立って呼ぶ');
  await click('.ak-actions button:first-child');assert.match(await p.innerText('.ak-text'),/巨人がこちら/);
  await click('[data-cmd=back]');await load({...patch,basis:'古い版'});
  assert.match(await p.innerText('#spError'),/失敗/);
  assert.equal(await p.isDisabled('#spPlay'),true);
  if(!touch){
    const edited=process.env.PLOTNOTE?await plotEdit(browser,original,errors):structuredClone(original);
    if(!process.env.PLOTNOTE){
      for(const [i,from,to] of [[0,'ひなた団地。','はじめまして。'],[1,'キャーッ！！','きゃああっ！'],[2,'通してあげてください','道をあけてください']]){
        const node=edited.chapters[i].nodes[0];node.body=node.body.replace(from,to);
      }
    }
    await load(edited);
    assert.match(await p.innerText('#spStatus'),/変更 3.*一致 462/);
    for(const [i,text] of ['はじめまして。','きゃああっ！','道をあけてください'].entries()){
      if(i)await click('#spNext');
      await click('#spCheck');await click('#spPlay');
      if(i===2){
        await p.waitForSelector('.ak-text');
        await p.evaluate(()=>{for(let j=0;j<3;j++){
          const line=document.querySelector('.ak-line');if(line)line.click();
        }});
        await p.waitForFunction(()=>document.querySelector('.ak-text')?.textContent.includes('すみません'));
        await click('.ak-line');
      }
      await p.waitForFunction(t=>document.querySelector('.ak-text')?.textContent.includes(t),text);
      await click('[data-cmd=back]');await fit();
    }
    await click('#spReset');await p.selectOption('#spPerson','30');
    assert.equal(await p.locator('#spScene option').count(),38);
    await p.selectOption('#spScene','onsen-30/s38');
    const file=p.waitForEvent('download');await click('#spOne');const one=await readFile(await file);
    assert.equal(one.chapters.length,1);
    one.chapters[0].nodes.find(n=>n.id==='s38').body=one.chapters[0].nodes.find(n=>n.id==='s38').body.replace('「','「テスト');
    await load(one);assert.match(await p.innerText('#spStatus'),/変更 1.*一致 37/);
    await click('#spCheck');await click('#spPlay');await p.waitForSelector('.ak-text');
    await click('[data-cmd=back]');await click('#spReset');
    const old={format:'PlotNote/1',chapters:[{storyId:'mio-phone',nodes:[{id:'n1',body:'管理人「旧稿です」'}]}]};
    await loadLegacy(old);
    async function loadLegacy(data){await p.setInputFiles('#spFile',input(data));await p.waitForSelector('#prReview:visible')}
    assert.match(await p.innerText('#prTable'),/旧稿です/);
    await click('#prClose');await click('[data-cmd=manuscript]');
  }
  await click('#spClose');
  assert.equal(await state(),before);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
  try{for(const w of [1366,390])await run(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

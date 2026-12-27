// Exercise the real controls, including fast-forward at every input boundary.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
 const p=await browser.newPage({viewport:{width:900,height:600},hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
 p.on('requestfailed',r=>console.log(r.url().slice(-80)));
 try{
 await p.goto(url);
 await p.waitForSelector('.ak-entry',{timeout:12000});
 const before=await p.evaluate(()=>[localStorage.getItem(saveKey),JSON.stringify(S)]);
 await p.tap('.ak-entry');
 assert.equal(await p.locator('.ak-people button').count(),30);
 const total=await p.evaluate(async()=>{
  const $=s=>document.querySelector('#akane '+s);
  const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
  const click=q=>{const b=$(q);if(!b)throw Error('missing '+q+' : '+document.querySelector('#akane').innerText.slice(0,80));b.click()};
  const metrics={shots:0,choices:0,overflow:[],empty:[],missing:[],loops:[]};
  const testRect=e=>{
    const root=document.querySelector('#akane').getBoundingClientRect();
    const r=e.getBoundingClientRect();
    if((!e.closest(".ak-grid")&&r.bottom>root.bottom+2)||r.right>root.right+2||r.left<root.left-1||e.scrollWidth>e.clientWidth+4&&e.clientWidth>0)
      if(metrics.overflow.length<15)metrics.overflow.push([metrics.shots,e.className,e.innerText.slice(0,65)]);
  };
  for(const book of Object.values(EpisodeBooks)){
    await EpisodeArt.load(book);
    click('.ak-people [data-pick="'+(book.k-1)+'"]');
    const shots=EpisodeDirector.prepare(book);
    for(const el of document.querySelectorAll('.ak-grid button'))testRect(el);
    for(const [i,shot] of shots.entries()){
      const tag=book.k+'.'+(i+1);
      if(shot.script.filter(x=>x===null).length!==1)metrics.missing.push(tag);
      click('.ak-grid [data-pick="'+i+'"]');
      await new Promise(r=>setTimeout(r,0));
      if(!$('.ak-foot'))throw Error('load failed at '+tag);
      metrics.shots++;
      let j=0,n=0;
      const visits=new Set();
      while(!$('.ak-foot [data-cmd="start"]')&&j++<500){
        if(!$('.ak-foot'))throw Error('Unexpected close at '+tag);
        for(const b of document.querySelectorAll('#akane .ak-head,#akane .ak-text,#akane .ak-actions button,#akane .ak-foot b'))testRect(b);
        const options=[...document.querySelectorAll('#akane .ak-actions [data-pick]')];
        if($('.ak-text')||options.length)n++;
        if(options.length>1)metrics.choices++;
        const t=$('.ak-foot').innerText;
        if(options.length>1&&shot.puzzle){
          const best=options.find(b=>b.textContent===shot.puzzle[1]);
          if(best){if(!visits.has(t)){visits.add(t);options.find(b=>b!==best).click()}else best.click();continue}
        }
        key('a');
      }
      if(!n)metrics.empty.push(tag);
      if(j>=500)metrics.loops.push(tag);
      click('[data-cmd="back"]');
    }
    click('[data-cmd="catalogue"]');
  }
  click('[data-cmd="exit"]');
  return metrics;
 });
 console.log(JSON.stringify(total));
 assert.equal(total.shots,408);
 for(const a of [total.overflow,total.empty,total.missing,total.loops,errors])assert.deepEqual(a,[]);
 assert.deepEqual(await p.evaluate(()=>[localStorage.getItem(saveKey),JSON.stringify(S)]),before);
 await p.evaluate(()=>{
   document.querySelector('#q-begin').click();
   S.mio=Mio.fresh(true);
   S.stage[9]=3;
   profile(9,false);
 });
 await p.getByText('もう一つの話',{exact:true}).click();
 await p.getByText('始める',{exact:true}).click();
 await p.waitForSelector('.ak-line');
 await p.keyboard.press('a');
 const line=await p.locator('#akane .ak-text').innerText();
 await p.click('#akane [data-cmd="back"]');
 const checkpoint=await p.evaluate(()=>JSON.parse(localStorage.getItem(saveKey)).episodes[10].run);
 await p.reload();
 await p.locator('#restart button').first().click();
 assert.deepEqual(await p.evaluate(()=>S.episodes?.[10]?.run),checkpoint);
 await p.evaluate(()=>profile(9));
 await p.getByText('笑美の話を再開',{exact:true}).click();
 await p.waitForSelector('.ak-line');
 assert.equal(await p.locator('#akane .ak-text').innerText(),line);
 for(let n=0;n<12;n++){
   if(!await p.locator('#akane').isVisible())break;
   await p.waitForSelector('#akane .ak-foot');
   await p.evaluate(()=>{
     for(let i=0;i<400;i++){
       if(!document.querySelector('#akane .ak-foot'))return;
       window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
     }
     throw Error('loop in main story');
   });
 }
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(saveKey)).episodes[10].done),true);
 assert.deepEqual(errors,[]);
 console.log('Checkpoints, completion and theatre isolation passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

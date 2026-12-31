// Walk the actual title and event UI. Confirm both paths, checkpoints,
// story isolation, and no clipped captions on a narrow viewport.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME || undefined});
  const p=await browser.newPage({viewport:{width:800,height:450},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
  p.setDefaultTimeout(12000);
  try{
    await p.addInitScript(require('./regular-battle.cjs'));
    await require('./open-game.cjs')(p,url);
    const saved=()=>p.evaluate(()=>localStorage.getItem(saveKey));
    await p.waitForSelector('.ak-entry');
    const original=await saved();
    await p.tap('.ak-entry');
    await p.tap('.ak-people [data-pick="1"]');
    assert.equal(await p.locator('.ak-grid button').count(),27);
    async function walk(alt,normal=false){
      const out=await p.evaluate(({alt,normal})=>{
        const result=[],overflow=[];
        const $=s=>document.querySelector('#akane '+s);
        const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
        const used=new Set();
        for(let j=0;j<160;j++){
          if(fight){result.push(playBattle());continue}
          if(!$('.ak-foot') || $('[data-cmd="next"]') || $('.ak-foot [data-cmd="start"]'))return {result,overflow};
          let msg=$('.ak-foot').innerText;
          if($('.ak-text') || $('.ak-actions'))result.push(msg);
          for(const e of document.querySelectorAll('#akane .ak-text,#akane .ak-actions,#akane .ak-head,#akane .ak-foot b')){
            const rect=e.getBoundingClientRect(),root=document.querySelector('#akane').getBoundingClientRect();
            if(rect.bottom>root.bottom+1||rect.right>root.right+1||e.scrollWidth>e.clientWidth+2&&e.clientWidth>0)overflow.push(msg);
          }
          if($('input')){
            key('a');
            const range=$('input');range.value=5.8;range.dispatchEvent(new Event('input'));
          }
          const choices=document.querySelectorAll('#akane .ak-actions [data-pick]');
          if(!msg.includes('再装填')&&alt&&choices.length>1&&!used.has(msg)){
            used.add(msg);choices[1].click();
          }else key('a');
        }
        throw Error('Story loop: '+$('.ak-foot')?.innerText);
      },{alt,normal});
      assert.deepEqual(out.overflow,[]);
      return out.result.join('\n');
    }
    let count=0;
    for(const i of [...Array(26).keys(),9,14,17,20,22,23,25]){
      await p.click('.ak-grid [data-pick="'+i+'"]');
      await p.waitForSelector('.ak-foot');
      const alt=count++>=26;
      const lines=await walk(alt);
      assert.match(lines,/./);
      if(i===4)assert.ok(lines.indexOf('こっちよ')<lines.indexOf('八年前'));
      if(i===9)assert.equal(lines.indexOf('給水塔')<lines.indexOf('階段が見える'),alt);
      if(i===20)assert.equal(lines.includes('途中まで'),alt);
      if(i===23)assert.match(lines,/つぶってろ/);
      if(i===25)assert.match(lines,/ようむいんさん/);
      await p.click('[data-cmd="back"]');
    }
    await p.tap('[data-cmd="exit"]');
    assert.equal(await saved(),original);
    assert.deepEqual(errors,[]);
    console.log('Theatre: all 26 scenes, seven alternate routes, no save writes or overflow');
    await p.evaluate(()=>{
      document.querySelector('#q-begin').click();
      S.mio=Mio.fresh(true);
      S.stage[1]=3;S.area=11;S.time=770;
      const spot=lifeAt(1); S.x=spot.x;S.y=spot.y;
      S.bonds[1]=2;
      profile(1,false);
    });
    await p.getByText('もう一つの話',{exact:true}).click();
    await p.getByText('手伝う',{exact:true}).click();
    await p.getByText('出発する',{exact:true}).click();
    await p.waitForSelector('.ak-foot');
    await p.keyboard.press('a');
    await p.waitForSelector('.ak-line');
    await p.click('[data-cmd="back"]');
    assert.equal(JSON.parse(await saved()).akane.run.ch,0);
    await p.evaluate(()=>profile(1));
    await p.getByText('茜の話を再開',{exact:true}).click();
    for(let i=0;i<26;i++){
      await p.waitForFunction(i=>document.querySelector('.ak-head span')?.textContent.startsWith(String(i+1).padStart(2,'0')),i);
      await walk(true,true);
    }
    const state=JSON.parse(await saved());
    assert.equal(state.akane.done,true);
    assert.equal(state.bonds[1],4);
    for(const flag of ['roofFirst','riverDone','roofDone','redCore','blueFound','blueCore','leg','winch','voice'])assert.equal(state.akane.flags[flag],true,flag);
    assert.deepEqual(errors,[]);
    console.log('Story: reservation, interrupt/resume, alternate choices, both cores and return OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

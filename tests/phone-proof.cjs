const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
// Exercise the game's actual theatre, dialogue, and navigation. Isolate world rendering, sound and persistence.
async function prepare(p){
  const source=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const scripts=[...source.matchAll(/<script src="(js\/[^"?]+).*?"/g)].map(m=>m[1])
    .filter(n=>/^js\/(office|mio|mio-lines|mio-scenes|mio-spring-stage|mio-theatre|akane|phone-proof|episode-director)\.js$/.test(n));
  const page=source.split('<script')[0].replace(/<link.*?>/g,'');
  await p.setContent(page);
  for(const name of ['style.css','akane.css'])await p.addStyleTag({path:path.join(root,name)});
  await p.addScriptTag({content:`
    const el=id=>document.getElementById(id),residents=[{first:'澪',name:'三浦 澪'}],S={};
    const Music={scene(){}},BattleSound={stop(){}},keys0={},AkaneStory=[],StartMenu={open:()=>true};
    const EventPlay={mapsFor:()=>[],battles:[],requestFor:()=>null,close(){}},Commands={heroName:()=>'悠介'};
    const MioField={scenery:q=>({bg:{width:960,height:600},objects:[]})},RpgPaint={draw(){}};
    const save=()=>{throw Error('Unexpected save')},face=()=>'',clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
    let keys={};const zoom=Math.min(innerWidth/960,(innerHeight-65)/600);
    el('frame').style.width=960*zoom+'px';el('frame').style.height=600*zoom+'px';
    el('game').style.transform='scale('+zoom+')';el('boot').hidden=true;
  `});
  for(const file of scripts)await p.addScriptTag({path:path.join(root,file)});
  await p.evaluate(()=>Akane.theatre(1));
}
module.exports=prepare;
if(require.main===module)(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:850},hasTouch:width<500});
   p.setDefaultTimeout(3000);
   const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await prepare(p);
   const click=q=>p.locator(q).first()[width<500?'tap':'click']();
   const before=await p.evaluate(()=>JSON.stringify([S,MioLines.phone()]));
   await click('[data-cmd=proof]');await click('#prDemo');
   assert.equal(await p.isDisabled('#prPlay'),true);
   assert.match(await p.textContent('#prInfo'),/ゲーム 7 行、原稿 4 行/);
   await click('#prCheck');
   const load=async obj=>p.setInputFiles('#prFile',{name:'test.plotnote.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
   await load({});await p.waitForFunction(()=>document.querySelector('#prInfo').textContent.includes('失敗'));
   assert.equal(await p.isDisabled('#prPlay'),true);
   await load({format:'PlotNote/1',chapters:[{storyId:'mio-phone',nodes:[{id:'n1',body:'管理人「はい、管理室です」\n澪「大家です」',
      exits:[{label:'<確認する>'}],assets:[{type:'背景',status:'設定済み',name:'new.webp'}]}]}]});
   await p.waitForSelector('#prReview:visible');
   assert.match(await p.textContent('#prTable'),/new.webp/);assert.match(await p.textContent('#prTable'),/<確認する>/);
   await click('#prCheck');
   const d=p.waitForEvent('download');await click('#prSave');const file=await (await d).path();
   const converted=JSON.parse(fs.readFileSync(file,'utf8'));
   assert.equal(converted.lines[0][0],'＠');assert.equal(converted.lines[1][0],'三浦 澪（電話）');
   assert.equal(await p.evaluate(()=>document.querySelector('#phoneProof').scrollWidth<=document.querySelector('#phoneProof').clientWidth),true);
   await click('#prPlay');await p.waitForSelector('.ak-text');
   assert.equal(await p.textContent('.ak-text'),'はい、管理室です');
   await click('.ak-line');await p.waitForFunction(()=>document.querySelector('.ak-text').textContent==='大家です');
   await click('.ak-line');await p.waitForSelector('.ak-actions button');
   assert.equal(await p.textContent('.ak-actions button'),'<確認する>');
   await click('.ak-actions button');await click('.ak-foot [data-cmd=back]');
   await p.waitForSelector('[data-cmd=proof]');
   assert.equal(await p.locator('.ak-grid button:not(.ak-all)').count(),23);
   assert.equal(await p.evaluate(()=>JSON.stringify([S,MioLines.phone()])),before);
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

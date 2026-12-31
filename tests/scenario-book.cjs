'use strict';
// Only substitute the .txt response. Both HTML files and all JavaScript remain unchanged.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {source,project}=require('../tools/scenario-export.cjs');
const local=file=>pathToFileURL(require.resolve('../'+file)).href;
const original=source();
const edited=original
  .replace('澪「抜けた！　拳が来るわよ、よけて！」','差し替え確認・戦闘')
  .replace('その赤い鈴、ちょっと鳴らしてくれる？　狐の口にある方。','差し替え確認・裏山')
  .replace('鈴が背伸びしても、まだ湯の字に届かないの。','差し替え確認・待ち合わせ')
  .replace('はい、ひなた団地の管理室です。','差し替え確認・電話')
  .replace('キャーッ！！','差し替え確認・広場')
  .replace("sprite: 'child',\n        x: 80,","sprite: 'child',\n        x: 106,")
  .replace("['grunt', '戦闘員Ｂ', 'other']","['grunt', '隊員乙', 'other']")
  .replace("s.say('悠介', '通してあげてください'","s.say('悠介', '差し替え確認・店先'")
  .replace("move: [['H', 393, 395]]","move: [['H', 352, 395]]");
const {GameStory,ScenarioBook,MioLines,MioTheatre,EpisodeBooks,EpisodeStage}=project(edited);
const pages=ScenarioBook.split(edited).pages;
assert.equal(pages.length,465);
assert.equal(GameStory.nodes.size,33);
assert.equal(MioLines.phone()[0][1],'差し替え確認・電話');
MioLines.phone().shift();
assert.equal(MioLines.phone()[0][1],'差し替え確認・電話');
for(const play of [true,false])
  assert.ok(MioTheatre.prepare(play)[0].steps.some(s=>s.body==='差し替え確認・電話'));
const shop=EpisodeBooks[3].shots[0];
const step=shop.steps.find(s=>s.body==='差し替え確認・店先');
assert.equal(EpisodeStage.direct(shop.stage,step).move[0][1],352);
const all=GameStory.settings.books.flatMap((_,i)=>GameStory.scenes(i+1)).flatMap(s=>s.steps);
assert.equal(all.length,7288);
assert.equal(all.filter(s=>s.battleTrial&&s.encounterSpec?.foes.length).length,14);
assert.equal(all.filter(s=>s.encounter).length,55);
assert.throws(()=>ScenarioBook.read(edited.replace('s.field(','window.run(')),/01\.01.*行/);
assert.throws(()=>ScenarioBook.read(edited+'\n// @scene duplicate\n'+pages[0].text),/重複/);
assert.throws(()=>ScenarioBook.read(edited.replace('chapter: 1,','chapter: 0,')),/章番号|chapter/);
assert.throws(()=>ScenarioBook.read(edited.replace('差し替え確認・店先','<b>文</b>')),/HTML/);
assert.throws(()=>ScenarioBook.read(edited.replace('"format": 1','"format": 99')),/台本の版/);
assert.throws(()=>ScenarioBook.read(edited.replace("'隣に並ぶ', 'knock'","'隣に並ぶ', 'missing'")),/接続先/);
const open=require('./open-game.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(30000);
    let data=edited,hits=0;
    await page.route('**/scenarios/Onsen-Scenarios.txt',route=>{
      hits++;
      return route.fulfill({body:data,contentType:'text/plain; charset=utf-8'});
    });
    await page.addInitScript(()=>localStorage.setItem('onsen:music:volume','0'));
    await open(page,local('index.html'));
    const extra=await page.evaluate(()=>{
      S.mountain=undefined;
      let shrine;
      Mountain.interact({map:'woods'},{id:'visitor',who:4,kind:'visitor'},{speak:lines=>shrine=lines});
      return [GameStory.settings.field.combats.giant.drained,meetings.curtain[4],shrine[0][1]];
    });
    assert.deepEqual(extra,['差し替え確認・戦闘','差し替え確認・待ち合わせ','差し替え確認・裏山']);
    await page.click('#q-begin');
    await page.waitForFunction(()=>S.mio.run?.talk.length);
    const phone=await page.evaluate(()=>{
      const press=()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
      for(let i=0;i<30&&S.mio.run.talk.length;i++)press();
      press();
      return S.mio.run.talk[0]?.[1];
    });
    assert.equal(phone,'差し替え確認・電話');
    await page.evaluate(()=>{
      S.mio={...Mio.fresh(true),morning:true};
      Object.assign(S,{area:0,x:498,y:550,time:4*1440+960,rate:0});
      field.populate();keys.ArrowLeft=true;walk(50);walk(50);walk(50);
    });
    await page.waitForSelector('#akane .ak-head');
    const battle=await page.evaluate(()=>{
      const lines=[];
      for(let i=0;i<100&&!fight;i++){
        lines.push(document.querySelector('.ak-foot').textContent);
        window.dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
      }
      return [lines.join(''),fight.episode.spectators[0].x,fight.episode.enemies[1].name];
    });
    assert.match(battle[0],/差し替え確認・広場/);
    assert.deepEqual(battle.slice(1),[106,'隊員乙']);
    await open(page,local('scenario.html')+'#edit');
    await page.waitForSelector('#se-script');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・広場/);
    await page.selectOption('#se-person','3');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・店先/);
    assert.equal(hits,2);
    data=original;
    await page.reload();
    await page.waitForSelector('#se-script');
    assert.doesNotMatch(await page.inputValue('#se-script'),/差し替え確認/);
    assert.equal(hits,3);
    await page.goto(local('scenario.html')+'#edit');
    await page.waitForSelector('#storyLoad[open]');
    const choose=body=>page.setInputFiles('#storyLoad input',
      {name:'book.txt',mimeType:'text/plain',buffer:Buffer.from(body)});
    await choose(edited.replace('s.field(','window.run('));
    await page.waitForFunction(()=>document.querySelector('#storyLoad p').textContent.includes('01.01'));
    assert.equal(await page.locator('#scenarioEditor').count(),0);
    await choose(edited);
    await page.waitForSelector('#se-script');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・広場/);
    assert.deepEqual(errors,[]);
    console.log('Text-only replacement: field phone, cutscene, combat, editor, reload and local recovery OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

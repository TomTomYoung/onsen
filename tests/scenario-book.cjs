'use strict';
// Substitute the data files only. Both HTML files and all JavaScript remain unchanged.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {source,project,files}=require('../tools/scenario-export.cjs');
const local=file=>pathToFileURL(require.resolve('../'+file)).href;
const original=files();
const common='common.json';
const names=JSON.parse(original[common]).files;
const [mio,akane,naomi,,kaori]=names;
const change=text=>text
  .replace('澪「抜けた！　拳が来るわよ、よけて！」','差し替え確認・戦闘')
  .replace('その赤い鈴、ちょっと鳴らしてくれる？　狐の口にある方。','差し替え確認・裏山')
  .replace('鈴が背伸びしても、まだ湯の字に届かないの。','差し替え確認・待ち合わせ')
  .replace('はい、ひなた団地の管理室です。','差し替え確認・電話')
  .replace('キャーッ！！','差し替え確認・広場')
  .replace("sprite: 'child',\n        x: 80,","sprite: 'child',\n        x: 106,")
  .replace("['grunt', '戦闘員Ｂ', 'other']","['grunt', '隊員乙', 'other']")
  .replace("s.say('悠介', 'ちょっと！　何やってるんですか！'","s.say('悠介', '差し替え確認・店先'")
  .replace("move: [['H', 407, 269, 'H']]","move: [['H', 352, 269, 'H']]");
const revised=Object.fromEntries(Object.entries(original).map(([name,text])=>[name,change(text)]));
const {GameStory,ScenarioBook,MioLines,MioTheatre,EpisodeBooks,EpisodeStage}=project(revised);
assert.deepEqual(Object.keys(original),[common,...names]);
assert.deepEqual(Object.keys(original).filter(n=>original[n]!==revised[n]),[common,mio,akane,naomi,kaori]);
const {pages}=ScenarioBook.unpack(revised);
for(const [i,name] of names.entries()){
  assert.ok(original[name].startsWith('// @heroine\n'));
  assert.equal(pages.filter(page=>page.file===name).length,GameStory.scenes(i+1).length);
}
const invalid=(name,text)=>()=>ScenarioBook.read({...original,[name]:text});
assert.throws(invalid(naomi,undefined),/03-堤直美.*ありません/);
assert.throws(invalid(mio,original[akane]),/01-三浦澪.*人物番号/);
assert.throws(invalid(akane,original[akane].replace('person: 2,','person: 3,')),/02-野中茜.*別の人物/);
assert.throws(invalid(common,original[common].replace(mio,'../01-other.txt')),/ファイル名/);
assert.throws(invalid(common,original[common].replace('"settings": {','"settings": {"holds": 1,')),/重複/);
const edited=source(revised);
assert.equal(ScenarioBook.read(edited).book(30).title,GameStory.book(30).title);
assert.equal(pages.length,465);
assert.equal(GameStory.nodes.size,33);
assert.equal(MioLines.phone()[0][1],'差し替え確認・電話');
MioLines.phone().shift();
assert.equal(MioLines.phone()[0][1],'差し替え確認・電話');
for(const play of [true,false])
  assert.ok(MioTheatre.prepare(play)[0].steps.some(s=>s.body==='差し替え確認・電話'));
const shop=EpisodeBooks[3].shots[0];
const step=shop.steps.find(s=>s.body==='差し替え確認・店先');
assert.ok(step);
const arrival=shop.steps[shop.steps.indexOf(step)-1];
assert.equal(EpisodeStage.direct(shop.stage,arrival).move[0][1],352);
const all=GameStory.settings.books.flatMap((_,i)=>GameStory.scenes(i+1)).flatMap(s=>s.steps);
assert.equal(all.length,7326);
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
    let data=revised;
    const hits=[];
    await page.route('**/scenarios/*',route=>{
      const name=decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop());
      hits.push(name);
      if(!Object.hasOwn(data,name))return route.fulfill({status:404});
      return route.fulfill({body:data[name],contentType:'text/plain; charset=utf-8'});
    });
    const loaded=()=>{
      assert.deepEqual(hits.splice(0).sort(),Object.keys(original).sort());
    };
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
    loaded();
    await open(page,local('scenario-editor.html')+'?person=2#edit');
    await page.waitForSelector('#se-script');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・広場/);
    await page.selectOption('#se-person','3');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・店先/);
    loaded();
    data=original;
    await page.reload();
    await page.waitForSelector('#se-script');
    assert.doesNotMatch(await page.inputValue('#se-script'),/差し替え確認/);
    loaded();

    // Pick just Akane, including her title. Everything else comes from the web.
    const choose=inputs=>page.setInputFiles('#storyLoad input:not([webkitdirectory])',
      Object.entries(inputs).map(([name,text])=>({name,mimeType:'text/plain',buffer:Buffer.from(text)})));
    const one={[akane]:revised[akane].replace('今度はあたしを倒してくれ','茜のみ変更')};
    const check=async page=>{
      await page.waitForFunction(()=>typeof storyReady!=='undefined');
      await page.evaluate(()=>storyReady);
      const [title,phone,third]=await page.evaluate(()=>[GameStory.book(2).title,MioLines.phone()[0][1],
        JSON.stringify(GameStory.scenes(3)).includes('差し替え確認')]);
      assert.deepEqual([title,phone,third],['茜のみ変更','はい、ひなた団地の管理室です。',false]);
    };
    for(const name of ['index.html','scenario-editor.html']){
      await page.goto('http://localhost:8173/'+name+'?scenario=local&person=2#edit');
      await page.waitForSelector('#storyLoad[open]');
      await choose(one);
      await check(page);
      if(name==='index.html'){
        await page.waitForSelector('.ak-entry');
        await page.evaluate(()=>EventPlay.launch(EventPlay.mapsFor(0)[0],()=>{}));
        const frame=await (await page.waitForSelector('.ak-play iframe')).contentFrame();
        await check(frame);
      }else{
        await page.waitForSelector('#se-script');
        assert.match(await page.inputValue('#se-script'),/差し替え確認・広場/);
      }
      assert.deepEqual(hits.splice(0).sort(),Object.keys(original).filter(n=>n!==akane).sort());
    }

    // Local files can arrive in any order. Missing or invalid scripts must not
    // boot a partial project, and a corrected selection must work immediately.
    await page.goto(local('scenario-editor.html')+'?person=2#edit');
    await page.waitForSelector('#storyLoad[open]');
    await choose(one);
    await page.waitForFunction(()=>document.querySelector('#storyLoad p').textContent.includes('common.json がありません'));
    await choose({...revised,[mio]:revised[mio].replace('s.field(','window.run(')});
    await page.waitForFunction(()=>document.querySelector('#storyLoad p').textContent.includes('01.01'));
    assert.equal(await page.locator('#scenarioEditor').count(),0);
    await choose(Object.fromEntries(Object.entries(revised).reverse()));
    await page.waitForSelector('#se-script');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・広場/);
    await page.reload();
    await page.waitForSelector('#storyLoad[open]');
    await page.setInputFiles('#storyLoad input[webkitdirectory]',require('node:path').resolve(__dirname,'../scenarios'));
    await page.waitForSelector('#se-script');
    assert.doesNotMatch(await page.inputValue('#se-script'),/差し替え確認/);
    await page.reload();
    await page.waitForSelector('#storyLoad[open]');
    await choose({'old-export.txt':edited});
    await page.waitForSelector('#se-script');
    assert.match(await page.inputValue('#se-script'),/差し替え確認・広場/);
    assert.deepEqual(errors,[]);
    console.log('30 scripts + common, single heroine override, event frame, editor, folder and legacy import OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

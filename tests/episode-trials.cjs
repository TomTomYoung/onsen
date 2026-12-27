// Real menus and game saves, including a reload in each multi-phase battle.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  const p=await b.newPage({viewport:{width:1024,height:660}});
  const errors=[];
  p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(12000);
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href);
  await p.waitForSelector('.ak-entry');
  await p.evaluate(()=>{document.querySelector('#q-begin').click();S.mio=Mio.fresh(true);S.mio.morning=true;S.rate=0});
  const pick=async(...labels)=>{
    for(const l of labels){
      const button=p.locator('#akane .ak-actions').getByText(l,{exact:true});
      if(!await button.count())throw Error('Missing '+l+' in '+await p.locator('.ak-foot').innerText());
      await button.click();
    }
  };
  const frame=async k=>p.evaluate(k=>JSON.parse(localStorage.getItem(saveKey)).episodes[k].run,k);
  const launch=async(k,ch,flags={},version=3)=>{
    await p.evaluate(({k,ch,flags,version})=>{
      document.querySelector('#akane [data-cmd=back]')?.click();
      S.stage[k-1]=3;
      S.episodes={[k]:{run:{version,ch:ch-1,pos:version===2?8:0,flags,frame:{cam:[480,259,1],cast:{}}}}};
      Akane.episodeOption(k)[1]();
    },{k,ch,flags,version});
    await p.waitForSelector('.ak-foot');
  };
  const to=async label=>p.evaluate(async label=>{
    for(let i=0;i<240;i++){
      const foot=document.querySelector('#akane .ak-foot');
      if(!foot){await new Promise(r=>setTimeout(r,15));continue}
      if(foot.innerText.includes(label))return;
      if(foot.dataset.task&&foot.dataset.task!=='fortEntry')throw Error('Unanticipated choice '+foot.innerText);
      dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));
    }
    throw Error('Did not reach '+label);
  },label);
  const reload=async k=>{
    const a=await frame(k);
    await p.keyboard.press('Escape');await p.reload();
    await p.locator('#restart button').first().click();
    await p.evaluate(k=>Akane.episodeOption(k)[1](),k);await p.waitForSelector('.ak-foot');
    const b=await frame(k);
    assert.deepEqual([b.task,b.flags,b.ch,b.pos],[a.task,a.flags,a.ch,a.pos]);
  };
  const capture=async s=>{
    if(process.env.TRIAL_SHOTS){
      await p.waitForTimeout(640);
      await p.locator('#akane').screenshot({path:path.join(process.env.TRIAL_SHOTS,s+'.png')});
    }
  };
  // Old positions from the condensed script must not skip the new encounter.
  await launch(4,18,{prior:true},2);
  await to('一コマ送る');
  await pick('一コマ送る','枠を広げる','紫乃に見せる');
  assert.match(await p.locator('#akane .ak-foot').innerText(),/額の裏/);
  await pick('一コマ送る','戻す','枠を広げる','枠を広げる','枠を広げる');
  await reload(4);await capture('negative');
  assert.ok((await frame(4)).flags.prior);
  await pick('紫乃に見せる');
  assert.ok((await frame(4)).flags.proof);
  await launch(7,5);await to('たたかう');await pick('たたかう');
  assert.equal((await frame(7)).task.hp,60);
  await pick('八秒戻す');
  assert.equal((await frame(7)).task.hp,100);
  await pick('携帯送信機を狙う','夏帆と挟む','取り押さえる','夏帆と挟む','取り押さえる');
  assert.equal((await frame(7)).flags.rewinds,1);
  await launch(19,6);await to('四枚組を調べる');await pick('四枚組を調べる','左上');
  await capture('photo');await pick('左下','四枚組を調べる','右上','栞が封印する');
  assert.equal((await frame(19)).flags.photograph,2);
  await launch(20,8);await to('運搬機に接続');await pick('修理機を調べる','運搬機に接続','中央の射線に入れる','修理機へ');
  await to('修理機に接続');
  await pick('修理機に接続','人形を修理','突進を避ける','車輪を止める','突進を避ける','車輪を止める');
  await reload(20);
  const machine=await frame(20);
  assert.ok(machine.task.cleared&&!machine.flags.disarmed);
  await pick('修理機に接続','停止中の砲台を解体','リザルト');
  assert.ok((await frame(20)).flags.disarmed);
  await launch(28,5);await to('中央を走る');
  await p.waitForFunction(()=>document.querySelector('#akane .ak-head span')?.textContent.includes('自宅'),null,{timeout:25000});
  assert.equal((await frame(28)).ch,5);
  await launch(15,7,{saved:41});
  await to('非常用電源を使う');
  await pick('非常用電源を使う','スーツを脱ぐ','椅子の脇を通る','拘束を外す','正面カメラ','背面カメラ');
  await capture('camera');
  await pick('透明化して背面へ','予備電源を外す');await reload(15);
  assert.equal((await frame(15)).flags.cell,true);
  await pick('蘭の機体へ運ぶ');await to('取り付ける');
  await pick('取り付ける','通常攻撃');
  assert.equal((await frame(15)).task.life,75);
  await capture('shield');
  await pick('装甲突進','悠介と挟む');await reload(15);
  assert.equal((await frame(15)).flags.brokenShield,true);
  await pick('突進を受ける','蘭と反撃','突進を受ける','蘭と反撃','二人で脱出');
  assert.equal((await frame(15)).flags.saved,43);
  await launch(26,13,{forts:1});await to('右岸へ');
  await pick('右岸へ','大刀を受け流す','反撃');await reload(26);
  assert.deepEqual((await frame(26)).task.shore,[100,75]);
  await pick('大刀を受け流す','反撃','右岸の橋板を下ろす');
  assert.deepEqual((await frame(26)).task.shore,[100,50]);
  assert.equal((await frame(26)).task.bridges,2);
  await pick('左岸へ','小刀を見切る','反撃','小刀を見切る','反撃','左岸の橋板を下ろす','決闘場へ','小刀だけを倒す');
  assert.equal((await frame(26)).task.split,1);
  await capture('island');
  await pick('巻上機を回す','二人同時に斬る','勝利を確認');await to('北・安土城');
  assert.equal((await frame(26)).flags.forts,3);
  await pick('北・安土城');await to('櫓を空き地へ');
  await pick('櫓を空き地へ','砲台を空き地へ','堀','刀を受ける','雪と斬り込む');
  assert.equal((await frame(26)).task.hp,75);
  await pick('刀を受ける','雪と斬り込む','信長を攻撃');
  await reload(26);assert.equal((await frame(26)).task.left,2);await capture('castle');
  await pick('信長を攻撃','信長を攻撃');
  assert.equal((await frame(26)).task.left,3);
  await pick('無人の本丸へ');
  const resumed=await frame(26);
  assert.equal(resumed.task.hp,50);assert.equal(resumed.flags.forts,3);assert.ok(!resumed.flags.nobunaga);
  await pick('抜刀を受ける','城門で反撃','抜刀を受ける','城門で反撃','番所へ戻る');
  await to('南・十文字槍堂');
  assert.equal((await frame(26)).flags.forts,11);
  assert.deepEqual((await frame(26)).flags.nobunaga,{hp:0,retries:1});
  // Change real battle keys, check W/E, resume and the save boundary.
  await launch(21,3,{belt:true},3);
  await to('ゴングを外す');
  await p.keyboard.press('e');
  assert.equal(await p.locator('#akane .ak-actions .sel').textContent(),'小狼を先に倒す');
  await p.keyboard.press('w');
  assert.equal(await p.locator('#akane .ak-actions .sel').textContent(),'ゴングを外す');
  await p.keyboard.press('Space');
  assert.ok(await p.isVisible('#akane .ak-dark'));
  await p.keyboard.press('a');await p.keyboard.press('s');
  assert.deepEqual((await frame(21)).flags.actionKeys,[1,0,2,3]);
  assert.equal((await frame(21)).flags.belt,true);
  assert.ok(!((await frame(21)).flags.wolf));
  await capture('status');
  await p.keyboard.press('Space');await reload(21);
  await p.keyboard.press('a');
  assert.equal((await frame(21)).flags.wolf,'pup');
  assert.equal((await frame(21)).task.energy,1);
  await p.keyboard.press('s');
  assert.equal((await frame(21)).task.hp,50);
  await launch(3,23);
  await to('右手');
  await pick('左手','右手','本体');
  assert.equal((await frame(3)).task.hp,50);
  await reload(3);await capture('grip');
  await pick('左手','本体','悠介が右手を退ける','直美が左手を受け流す');
  assert.equal((await frame(3)).flags.chairmanFree,true);
  await launch(20,3);
  await to('打撃を受ける');
  await pick('打撃を受ける','駆動部を壊す','悠介を守る','機体を攻撃');
  await reload(20);
  assert.ok((await frame(20)).task.caught);
  await pick('解放レバー','駆動部を壊す');
  assert.match(await p.locator('#akane .ak-foot').innerText(),/運搬機二台を停止/);
  await launch(29,6,{darkroom:{left:1,last:59,wide:false}});
  await to('焼き直せません');await pick('覆いを外してネガを見る');
  await to('母とうなずき合う');
  assert.equal((await frame(29)).flags.darkroom.left,1);
  await pick('母とうなずき合う','最後の一枚を母へ');
  console.log('Battle layout, W/E, three more reloads, carry, darkroom OK');
  assert.deepEqual(errors,[]);console.log('Negative, rewind, photos, armor, Ran, Musashi, Nobunaga, slope timeout, migration and 6 reloads OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// Exercise the real compiled books, detached stage and portable PlotNote format.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.env.ONSEN||require.resolve('../index.html'))).href;
async function tests(browser){
  const page=await browser.newPage({viewport:{width:1366,height:850}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await require('./open-game.cjs')(page,url);
  await page.waitForSelector('.ak-entry',{timeout:60000});
  const counts=await page.evaluate(()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    const json=JSON.stringify, P=ProofProject,D=ProofDiff;
    const before=json([S,localStorage.getItem(saveKey),AkaneStory,EpisodeBooks]);
    const m=ProofProject.create();
    const saved=JSON.parse(json(m.project));
    const r=D.compare(m,saved);
    check(!r.some(x=>x.diffs.length),'unexpected changes');
    const stats={people:saved.chapters.length,scenes:r.length,steps:0,nodes:0,lines:0,choices:0,tasks:0};
    for(const row of r){
      const {id,n,nodes,scene}=row.item;
      const chapter=saved.chapters[row.k-1];
      const restored=P.restore(saved.onsen.source[id],n,chapter.nodes);
      check(json(restored)===json(scene),id+' game to project to game');
      check(json(D.preview(m,row))===json(scene),id+' preview');
      check(nodes.every(node=>node.exits.every(e=>chapter.nodes.some(t=>e.to===t.id))),id+' dangling target');
      stats.steps+=scene.steps.length;
      stats.nodes+=nodes.length;
      stats.lines+=scene.steps.filter(s=>s.who!=null).length;
      stats.choices+=scene.steps.filter(s=>s.options).length;
      stats.tasks+=scene.steps.filter(s=>s.task).length;
    }
    for(let k=1;k<=30;k++){
      const copy=P.exportFor(m,k);
      const base=D.compare(m,copy);
      check(base.length===saved.chapters[k-1].nodes.filter(n=>/^s\d+$/.test(n.id)).length,'scope '+k);
      const node=copy.chapters[0].nodes.find(n=>n.body);
      node.body=node.body.replace('「','「試験');
      const changed=D.compare(m,copy).filter(r=>r.diffs.length);
      check(changed.length===1&&changed[0].changes===1,'not isolated '+k);
      const patch=JSON.parse(json(D.patch(changed[0])));
      const review=D.compare(m,patch)[0];
      check(!review.diffs.some(r=>r.where.includes('リンク切れ')),'patch target '+k);
      const newScene=D.preview(m,review);
      check(newScene.steps.some(s=>s.body?.startsWith('試験')),'text did not survive '+k);
      check(json(newScene)===json(D.preview(m,changed[0])),'patch '+k);
      patch.basis+='x';
      let rejected=false;try{D.compare(m,patch)}catch{rejected=true}
      check(rejected,'stale patch '+k);
    }
    const c=P.exportFor(m,1),ns=c.chapters[0].nodes;
    const first=ns[0],newText='改稿　「おはよう」';
    first.body=first.body.replace('わかりました。すぐ行きます。',newText);
    const branch=ns.find(x=>x.id==='s08');
    branch.exits[0].label='<img src=x onerror=alert(1)>';
    branch.exits[0].to='s08_Least';
    first.assets.push({type:'SE',name:'https://invalid.example/sound',status:'設定済み'});
    for(const type of ['登退場','立ち位置','動作順','戦闘','カメラ']){
      const node=ns.find(n=>n.memo.includes(type+' '));
      check(node,'no '+type);
      node.memo=node.memo.replace(new RegExp('^'+type+' (.*)$','m'),'$& 改稿');
    }
    const result=D.compare(m,c),types=new Set(result.flatMap(x=>x.diffs).map(d=>d.type));
    for(const key of ['台詞','選択肢','分岐先','登退場','立ち位置','動作順','戦闘','カメラ','素材'])check(types.has(key),key+' not compared');
    const phone=D.preview(m,result[0]);
    check(phone.steps[7].q.talk[4][1]===newText,'remaining dialogue');
    const options=D.preview(m,result[7]).steps.find(s=>s.options).options;
    check(options[0][0].startsWith('<img')&&options[0][1]==='west','target isolation');
    const edited=P.exportFor(m,2),a=edited.chapters[0].nodes;
    const removed=a.findIndex(n=>n.id==='s02');
    edited.chapters[0].nodes=a.filter(n=>!n.id.startsWith('s02'));
    edited.chapters[0].nodes.push({...a[removed],id:'newScene'});
    const diff=D.compare(m,edited);
    check(diff.some(x=>x.state==='原稿のみ')&&diff.some(x=>x.state==='ゲームのみ'),'one-sided scenes');
    const v=P.exportFor(m,3),n=v.chapters[0].nodes[0];
    n.body='直美「追加」\n'+n.body;
    const added=D.compare(m,v)[0];
    check(added.diffs.length===1&&added.diffs[0].state==='原稿のみ'&&!added.changes,'added line alignment');
    n.body=n.body.split('\n').slice(2).join('\n');
    check(D.compare(m,v)[0].diffs[0].state==='ゲームのみ','deleted line');
    n.body='not a dialogue\n'+n.body;
    check(!D.compare(m,v)[0].changes,'invalid notation');
    const dup=structuredClone(v);dup.chapters.push(dup.chapters[0]);
    const dupNode=structuredClone(v);dupNode.chapters[0].nodes.push(n);
    for(const bad of [null,{},dup,dupNode,{format:'PlotNote/1',chapters:[{nodes:[{id:'s01',body:15}]}]}]){
      let rejected=false;try{D.compare(m,bad)}catch{rejected=true}
      check(rejected,'malformed project');
    }
    const reOrdered=P.exportFor(m,2);
    const firstNode=reOrdered.chapters[0].nodes[0];
    firstNode.memo=firstNode.memo.split('\n').reverse().join('\n');
    check(D.compare(m,reOrdered)[0].diffs.some(r=>r.type==='動作順'),'memo order');
    const stale=P.exportFor(m,1);
    stale.onsen.source['onsen-01/s01'].steps[0].q.x++;
    check(D.compare(m,stale)[0].blocked,'untrusted stage');
    check(before===json([S,localStorage.getItem(saveKey),AkaneStory,EpisodeBooks]),'mutation');
    window.proofTest=saved;
    return stats;
  });
  console.log(counts);
  assert.deepEqual(counts,{people:30,scenes:465,steps:7288,nodes:1179,lines:4550,choices:575,tasks:53});
  const project=JSON.parse(await page.evaluate(()=>JSON.stringify(window.proofTest)));
  if(process.env.PLOTNOTE){
    const dir=path.resolve(process.env.PLOTNOTE);
    const Plot=require(path.join(dir,'src/engine.js'));
    Plot.validate(project);
    for(const ch of project.chapters){
      assert.deepEqual(Plot.inspect(ch).filter(x=>!x.warning),[]);
      const restored=Plot.parse(Plot.script(ch.nodes),ch.nodes);
      for(const [i,n] of ch.nodes.entries()){
        for(const f of ['body','exits','assets','memo','id','title','place','kind','cast','effects'])
          assert.deepEqual(restored[i][f],n[f],ch.storyId+'/'+n.id+' '+f);
      }
    }
    console.log('PlotNote/1, text notation and graph OK');
  }
  if(process.env.EXPORT_PROOF)fs.writeFileSync(process.env.EXPORT_PROOF,JSON.stringify(project),{flag:'wx'});
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
  try{await tests(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

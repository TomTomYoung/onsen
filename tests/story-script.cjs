const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.resolve(__dirname,'..');
const list=['data','mio-lines','mio','mio-theatre','scenario-motion','scenario','akane-prologue','akane-story','episodes','episode-trials','episode-games','episode-scenes','episode-visits','episode-director']
let root=fs.readFileSync(dir+'/index.html','utf8')
let files=[...root.matchAll(/src="js\/([\w-]+)\.js/g)].map(m=>m[1]).filter(n=>list.includes(n)||/^episode-/.test(n)&&n!=='episode-art')
let {books,g,res,preview}=vm.runInNewContext(files.map(x=>fs.readFileSync(dir+'/js/'+x+'.js','utf8')).join('\n')+'\n;({books:{1:MioTheatre.prepare(true),2:AkaneStory,...Object.fromEntries(Object.values(EpisodeBooks).map(b=>[b.k,EpisodeDirector.prepare(b)]))},g:EpisodeGames,res:residents,preview:MioTheatre.prepare(false)})',{Office:{start:{x:0,y:0}},structuredClone,midnight:t=>Math.floor(t/1440)*1440});
// Read the exact dialogue from the same ordered scripts that the theatre loads.
// Run the input handlers too. Keep one solution and other available commands
// separately. Do not promote a sampled HUD value to a fixed line of dialogue.
const assert=require('node:assert/strict');
const text=s=>(s??'').replaceAll('＠','悠介').replace(/\r?\n/g,'　').trim();
const two=n=>String(n).padStart(2,'0');
const boss={slime:'女湯のスライム',giant:'裏山の巨人',tanuki:'遊び場のタヌキ',invader:'史郎に化けた宇宙人'};
const conditions={class:'授業参観を照合済み',race:'運動会を照合済み',known:'面識あり',broken:'前扉が壊れた',withoutShiro:'史郎が不在',fountain:'噴水の裏と先に伝えた',hall:'廊下に呼んだ',dinner:'食事を受けた',balcony:'貴賓席から進んだ',father:'洋が申し込んだ',exchange:'交代が済んだ',played:'本編の記録あり',paths:'近道を開けた',fifty:'父の顔が写った',later:'後日まで残す',friends:'友人',late:'制限時間を過ぎた',alley:'裏路地を経由',score:'楽譜を入手済み',belt:'ベルトを入手済み',loveBefore:'好意を伝えた',friendBefore:'友人',asked:'時期を先に聞いた',default:'それ以外'};
const dest=n=>n>0?'第'+two(n)+'場':n===0?'ここで中断':'このルートの終わり';
function sequence(s,ch){
 const labels=new Set(),path=[],tips=new Set();
 const seed=[s.task==='prints'&&ch===7?{darkroom:{left:10,last:50,wide:false}}:{}, {doll:50,army:'源',known:true,withoutShiro:true,guests:0,gifts:0,forts:15,paths:15,searchMs:66000}];
 if(s.task==='forts')seed.push({forts:1},{forts:2},{forts:4},{forts:8});
 if(s.task==='trial'&&s.trial==='mist')seed.push({sealed:7});
 if(s.task==='wide')seed.push({darkroom:{wide:true,left:5,last:55}});
 const queue=seed.map(flags=>({ch,pos:0,flags}));
 // Follow the actual autoplay solution from a fresh checkpoint, even for
 // encounters whose last commands occur too late for the alternative search.
 for(let run of queue.slice()){
   let first=run===queue[0];
   run=structuredClone(run);
   for(let i=0;i<180&&!run.pos&&!run.leave;i++){
     const v=g.view(s,run),j=v.solution??0;
     if(v.encounter){if(first)path.push('通常戦闘　'+v.encounter.foes.map(f=>f[1]).join('・'));v.onVictory();continue}
     const names=v.options.map(o=>o[0]);assert.ok(names[j],s.task);
     names.forEach(x=>labels.add(x));
     if(first)path.push(names[j]);
     if(v.detail?.includes('「'))tips.add(v.detail);
     if(v.body?.includes('「'))tips.add(v.body);
     queue.push(structuredClone(run));v.act(j);
   }
   assert.ok(run.pos||run.leave,'No solution '+s.task+' '+s.trial+' '+ch);
 }
 const seen=new Set();
 for(let i=0;i<queue.length&&seen.size<450;i++){
   const run=queue[i],view=g.view(s,run);
   const sig=JSON.stringify([run.flags,run.task],(k,x)=>['anim','note'].includes(k)?undefined:x);
   if(seen.has(sig))continue;seen.add(sig);
   if(view.body?.includes('「'))tips.add(view.body);
   for(let j=0;j<view.options.length;j++){
     labels.add(view.options[j][0]);
     const copy=structuredClone(run);g.view(s,copy).act(j);
     if(!copy.pos&&!copy.leave)queue.push(copy);
   }
 }
 const other=[...labels].filter(name=>!path.includes(name));
 const parts=[];
 for(let i=0;i<path.length;){
   let span=1,count=1;
   for(let w=1;w<7&&i+2*w<=path.length;w++){
     let n=1;
     while(i+w*(n+1)<=path.length&&path.slice(i,i+w).every((a,k)=>path[i+k+w*n]===a))n++;
     if(n>1){span=w;count=n;break}
   }
   const part=path.slice(i,i+span).join(' → ');
   parts.push(count===1?part:'（'+part+'）×'+count);i+=span*count;
 }
 return {parts,other,tips:[...tips],labels:[...labels]};
}
const script={};
for(const [k,chapters] of Object.entries(books)){
 const person=script[k]=[];
 for(const [ch,c] of chapters.entries()){
  const rows=[],buttons=[],bodies=[],speeches=[];
  const scene={title:text(c.title),rows,buttons,bodies,speeches};person.push(scene);
  const label=new Map(),fork=new Map();
  const cmds=c.steps;
  for(const s of cmds){
    for(const [name,to] of s.options||[])if(typeof to==='string'&&to&&!label.has(to))label.set(to,name);
    if(s.when&&s.to.endsWith('Yes'))fork.set(s.to,conditions[s.when]);
  }
  if(k==='29'&&ch===7)rows.push('**途中からの確認**　狭い枠で五十枚目まで渡した状態から。通常は第06場で同じ操作を続ける。');
  if(k==='1'&&ch===7)rows.push('**開戦**　前の場面の「逃げろ！！」で戦闘開始。旗のある対岸から呼ぶか、輸送船を押して巨人の気を引く。');
  for(const s of cmds){
    if(s.when&&fork.has(s.to)){rows.push('**分岐**　「'+fork.get(s.to)+'」に当てはまる場合は次の分岐先へ。');continue}
    if(s.label){
      let title=label.get(s.label)||fork.get(s.label);
      if(title)rows.push('**分岐先**　'+title);
      else if(s.label.endsWith('End')||['video','rope','print'].includes(s.label))rows.push('**合流**');
      continue;
    }
    if(s.film)rows.push('**映像**　左右で送り、車が来る前にＡで止める。');
    if(s.encounter)rows.push('**通常戦闘**　'+s.encounter.foes.map(f=>f[1]).join('・'));
    if(s.duel&&s.duel!=='giant')rows.push('**戦闘**　'+boss[s.duel]);
    if(s.task){
       const info=sequence(s,ch);
       buttons.push(...info.labels);
       rows.push('**操作例**　'+info.parts.join(' → '));
       if(info.other.length)rows.push('**別の操作・再挑戦**　'+info.other.join(' ／ '));
       for(const tip of info.tips)rows.push('**場面中の表示**　'+text(tip));
       continue;
    }
    if(s.body){
       const line=text(s.body),who=text(s.who);
       bodies.push(line);
       if(s.options){
         rows.push('**操作**　'+line);
         rows.push(s.options.map(([a,n])=>'「'+text(a)+'」'+(typeof n==='number'?' → '+dest(n):'')).join(' ／ '));
         buttons.push(...s.options.map(o=>text(o[0])));
       }else{
         if(who)speeches.push([who,line]);
         rows.push(who?'**'+who+'**　'+line:line);
       }
    }else if(text(s.caption))rows.push('**画面**　'+text(s.caption));
  }
  if(k==='1'&&ch===7){
    rows.push('**戦闘中**　湯の中では全回復する。西の旗か東の輸送船を攻撃対象にし、澪が栓を抜いた後に巨人を倒す。');
    const extra=preview[ch].steps.filter(s=>s.body&&!bodies.includes(text(s.body)));
    for(const s of extra)rows.push('**場面のみ**　'+text(s.body)+(s.options?'　'+s.options.map(o=>o[0]).join(' ／ '):''));
  }
  const branching={
    '4.20':'紫乃に変装する → 第21場 ／ 仕切りを外す → 第22場',
    '6.6':'前扉が壊れたら第07場、守り切れば第08場。',
    '10.5':'声を掛けるまでの探索時間が60秒以上なら第07場、60秒未満なら第08場に進む。判定は第06場の後。',
    '11.9':'鐘を止められなければ第08場からやり直す。',
    '15.8':'倒れた場合は第07場で予備電源を回収し直す。',
    '26.11':'東 → 第12場 ／ 西 → 第13場 ／ 南 → 第14場 ／ 北 → 第15場。四城の攻略順は自由。四つ集めて第16場へ。',
    '28.5':'乗らない → 第06場 ／ 役員 → 第07場 ／ 三つ子 → 第08場',
    '28.12':'見届ける → 第13場 ／ 澄子を呼ぶ → 第14場',
    '29.6':'母に預ける → 第07場 ／ 狭い枠で使い切る → 第09場 ／ 覆いを外す → 第11場',
    '29.8':'母に預ける → 第07場 ／ 狭い枠で使い切る → 第09場 ／ 覆いを外す → 第11場',
    '29.13':'母に任せる → 第14場 ／ 後日にする → 第07場。残りは住人帳から再開できる。'
  }[k+'.'+(ch+1)];
  if(branching)rows.push('**進行**　'+branching);
  if(typeof c.route==='number')rows.push('**進行**　'+(c.route===0?'このルートの終わり':dest(c.route)));
  else if(c.route&&!Array.isArray(c.route))rows.push('**進行**　'+Object.entries(c.route).map(([flag,n])=>conditions[flag]+' → '+dest(n)).join(' ／ '));
  if(k>=3&&ch===chapters.length-1)rows.unshift('**後日談**　住人帳から開く。');
  assert.ok(rows.length&&!rows.some(x=>!x||x.includes('undefined')),k+'.'+(ch+1));
  for(const key of [...bodies,...buttons])assert.ok(rows.some(x=>x.includes(key)),key);
 }
}
assert.equal(Object.keys(script).length,30);
assert.equal(Object.values(script).flat().length,465);
assert.equal(script[1][6].bodies.at(-1),'……あかん、体が勝手に……。逃げろ！！');
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(script));
else for(const [n,items] of Object.entries(script))
 console.log(two(n),res[n-1].name,items.length,items.reduce((a,c)=>a+c.bodies.length,0),items.reduce((a,c)=>a+c.buttons.length,0));


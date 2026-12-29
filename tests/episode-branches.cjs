// Execute each chapter using the same compiled instructions as Akane.play.
// Round-trip the game state through JSON between every pair of decisions.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const files=['episodes','episode-trials','episode-scenes','episode-games','episode-director','episode-visits'];
const {director,books,games,scenes,visits}=vm.runInNewContext(files.map(n=>fs.readFileSync(path.join(__dirname,'../js/'+n+'.js'),'utf8')).join('\n')+
  '\n;({director:EpisodeDirector,books:EpisodeBooks,games:EpisodeGames,scenes:EpisodeScenes,visits:EpisodeVisits})',{structuredClone,midnight:t=>Math.floor(t/1440)*1440});
let dialogs=0;
function chapter(k,n,flags={},choose=()=>{}){
 const chapter=director.prepare(books[k])[n-1],script=chapter.steps;
 let run={ch:n-1,pos:0,flags},lines=[],limit=1000;
 while(!run.leave&&run.pos<script.length){
   const x=script[run.pos];
   if(--limit<=0)throw Error(k+'.'+n+' stuck at '+run.pos+' '+lines.slice(-2));
   if(x.to&&(!x.when||(x.when[0]==='!'?!run.flags[x.when.slice(1)]:run.flags[x.when]))){
     run.pos=script.findIndex(s=>s.label===x.to);assert.ok(run.pos>=0);continue;
   }
   if(x.record)scenes.record(x.record,run);
   const b=x.task?games.view(x,run):x;
   if(b.body)lines.push(b.body);
   if(!b.options){run.pos++;continue}
   dialogs++;
   const names=b.options.map(v=>v[0]),answer=choose(names,b,run);
   const i=typeof answer==='string'?names.indexOf(answer):answer??b.solution??0;
   assert.ok(names[i],k+'.'+n+' missing '+answer+' from '+names);
   if(b.task)b.act(i);
   else{
     const [,to,flag]=b.options[i];
     if(flag)run.flags[flag]=true;
     if(typeof to==='number')run.next=to-1;
     run.pos=typeof to==='string'?script.findIndex(s=>s.label===to):run.pos+1;
     assert.ok(run.pos>=0);
   }
   run=JSON.parse(JSON.stringify(run));
 }
 return {next:1+(run.next??director.next(chapter,run.flags,n-1)),f:run.flags,text:lines.join('')};
}
const play=(k,n,choices=[],flags={})=>{
 const result=chapter(k,n,flags,names=>names.includes(choices[0])?choices.shift():undefined);
 assert.deepEqual(choices,[]);return result;
};
assert.equal(visits.slot(30,1200),2640);
assert.equal(visits.slot(19,10),1830);
// Test outcomes as well as reachability. Retry actions must not grant a victory.
const opened=play(4,18,['紫乃に見せる','一コマ送る','枠を広げる','紫乃に見せる','一コマ送る','戻す','枠を広げる','枠を広げる','枠を広げる','紫乃に見せる']);
assert.match(opened.text,/額の裏/);assert.ok(opened.f.proof);
const panel=play(7,4,['夏帆の輪を掛ける','遮断器を切る','時報を待つ','遮断器を切る','夏帆の輪を掛ける']);
assert.match(panel.text,/同じ一分/);assert.ok(panel.f.kahoForgot&&panel.f.powerOff);
assert.equal(play(7,5,['恭平を狙う','携帯送信機を狙う']).f.rewinds,2);
const bust=play(9,11,['大黒を攻撃','おやつ防衛軍','投げ返す','花が源を逃がす','巨大化 ＋ 念動','二人で反撃']);
assert.match(bust.text,/試作機に弾かれた/);assert.ok(bust.f.bust);
const bell=play(11,9,['均を狙う','均を狙う']);
assert.equal(bell.next,8);assert.ok(!bell.f.returned);
const pearl=play(11,9,['貯蔵槽を割る','吊り綱を切る','光を走らせる','光の前に出る','環の受け流し','持ち主へ戻す']);
assert.match(pearl.text,/出口がまだお父さんの方/);assert.match(pearl.text,/直後から再開/);assert.ok(pearl.f.returned);
const minister=chapter(15,6,{saved:40});
assert.ok(minister.f.rescuedMinister);assert.equal(minister.f.saved,41);
const ran=play(15,7,['正面カメラ','背面カメラ','透明化して背面へ','予備電源を外す','蘭の機体へ運ぶ'],minister.f);
assert.ok(ran.f.freed&&ran.f.cell&&ran.f.delivered);
const fail=play(15,8,['取り付ける',...Array(4).fill('通常攻撃'),'放送室前から'],ran.f);
assert.equal(fail.next,7);assert.equal(fail.f.saved,41);
assert.ok(!fail.f.installed&&!fail.f.brokenShield&&!fail.f.captain&&!fail.f.cell);
const win=play(15,8,['起動を試す','取り付ける','通常攻撃','装甲突進','悠介と挟む','二人で脱出'],chapter(15,7,fail.f).f);
assert.ok(win.f.installed&&win.f.brokenShield&&win.f.captain&&!win.f.cell);assert.equal(win.f.saved,43);
for(const balcony of [true,false]){
  let r=play(17,5,[balcony?'二階の貴賓席':'正面の大階段']);
  assert.equal(r.next,balcony?7:6);
  r=chapter(17,r.next,r.f);
  assert.equal(r.next,8);assert.equal(r.f.hounds,+balcony);
  while(r.next<=11)r=chapter(17,r.next,r.f);
  assert.equal(r.f.hounds,0);assert.equal(!!r.f.lastDog,balcony);
}
assert.match(play(17,12,['照明をつける','左の伯爵','右の伯爵','中央の伯爵']).text,/すり抜けた/);
assert.ok(play(17,13,['口を狙う','鉄球を転がす','二人三脚']).f.stone);
const photo=play(19,6,['左上','左下','左下','右上']);
assert.equal(photo.f.photograph,2);assert.match(photo.text,/分身だった/);
const riders=play(19,7,['降車を促す','停車ボタンを押す','封印する','降車を待つ','降車を待つ','降車を待つ','封印する']);
assert.match(riders.text,/まだお客さん/);assert.equal(riders.f.passengers,0);
const doll=play(20,8,['修理機を調べる','運搬機に接続','中央の射線に入れる']);
assert.equal(doll.f.doll,65);
const repair=play(20,9,['人形を修理','車輪を止める','車輪を止める','停止中の砲台を解体','リザルト'],doll.f);
assert.equal(repair.f.doll,100);assert.ok(repair.f.disarmed);
assert.ok(play(20,9,['停止中の砲台を解体','車輪を止める','リザルト']).f.disarmed);
for(const [action,method] of [['行灯を消す','lamp'],['影の刀を壊す','blade']]){
  const r=play(26,12,['右の灯り','左の灯り','本体を打つ',action]);
  assert.equal(r.f.shadow,method);assert.equal(r.f.forts,1);
}
for(const second of [false,true]){
  const r=play(26,13,[second?'右岸へ':'左岸へ','大刀だけを倒す','小刀だけを倒す','巻上機を回す','巻上機を戻す','巻上機を回す','二人同時に斬る']);
  assert.deepEqual(r.f.island,{order:second?[1,0]:[0,1],bridges:3,split:2,hp:[0,0]});assert.equal(r.f.forts,2);
}
const spear=play(26,14,['鶴の穴','稽古槍を入れる','星の穴','稽古槍を入れる','月の穴','稽古槍を入れる','正面を守る','回転壁を回す']);
assert.equal(spear.f.bells,3);assert.equal(spear.f.forts,4);assert.match(spear.text,/もう一つの紋/);
const castleRetry=play(26,15,['信長を攻撃','信長を攻撃','無人の本丸へ',...Array(4).fill('正面から攻撃'),'やり直す','無人の本丸へ','城門で反撃'],{forts:5});
assert.equal(castleRetry.f.forts,13);assert.deepEqual(castleRetry.f.nobunaga,{hp:0,retries:0});
assert.match(play(30,31,['防御','攻撃を続ける','防御','刀を落とす']).text,/踏みとどまった/);
assert.equal(chapter(28,5,{},(names,b)=>b.timeoutIndex).next,6);
assert.equal(play(28,5,['中央を走る','飛び乗る','役員に止めてもらう']).next,7);
assert.equal(play(28,5,['中央を走る','飛び乗る','三つ子を呼ぶ']).next,8);
assert.equal(play(30,31,['正面から攻める','構え直す'],{duelLife:30}).next,30);
const paths=[];
for(const b of Object.values(books)){
 const chapters=director.prepare(b);
 for(let i=1;i<=chapters.length;i++)chapter(b.k,i);
 let f={},n=1,path=[];
 while(n>0&&n<chapters.length){
   assert.ok(path.length<55,'loop '+b.k);
   path.push(n);const r=chapter(b.k,n,f);n=r.next;f=r.f;
 }
 assert.ok(n===chapters.length||n===0,'did not finish '+b.k);
 paths.push(path.length);
}
assert.match(chapter(3,1,{known:true}).text,/用務員さん、ありがとうございます/);
assert.match(chapter(3,1).text,/私、１号棟の堤です/);
let attempts=0;
const r=chapter(4,15,{},(options,b,run)=>{
 if(b.task!=='seats')return;
 if(attempts<3){
   if(run.task.phase===0)return '席 3';
   if(run.task.phase===1)return '席 1';
   assert.equal(b.ceiling,attempts++);return '撮影';
 }
 if(run.task.phase===0)assert.equal(b.ceiling,0);
});
assert.equal(attempts,3);assert.match(r.text,/やり直す/);
for(const first of ['坂口','店の奥さん','五号棟の爺さん']){
  for(const second of ['坂口','店の奥さん','五号棟の爺さん'].filter(n=>n!==first)){
    const r=play(5,3,[first,second]);
    for(const clue of ['風呂がぬるくて','店先の水道','金魚の水替え'])assert.equal(r.text.split(clue).length,2);
  }
}
assert.match(play(5,13,['香織を呼ぶ','間に飛び込む','賢二が引きつける','かばう','二人の間に入る']).text,/この体はまだ返さんぞ.*香織さんまでついてくる.*今です/);
assert.doesNotMatch(play(5,13,['ここで待つ','賢二が引きつける']).text,/この体はまだ返さんぞ|香織さんまでついてくる/);
assert.equal(play(5,16,['今日は帰る']).next,0);
assert.equal(play(5,16,['岩風呂を見に行く']).next,17);
assert.equal(chapter(5,17).f.geta,true);
assert.match(chapter(5,7).text,/二号井.*岩の割れ目/);
assert.equal(play(6,6,['窓の手を払う','扉を押さえる']).next,7);
assert.equal(chapter(6,6).next,8);
assert.match(play(6,7,['窓をたたく'],{broken:true}).text,/前扉が割れた/);
assert.doesNotMatch(play(6,7,['下から窓をたたく'],{withoutShiro:true}).text,/姿を消/);
assert.match(play(7,5,['旅行のお金の話からします']).text,/階段の下.*私、それを聞いて/);
assert.match(chapter(7,5).text,/噴水の裏へ/);
for(const [choice,re] of [['奥で話す',/扉を閉める/],['誠一を廊下に呼ぶ',/千夏ちゃんに聞いた/]]){
 const r=play(8,6,[choice]);assert.match(chapter(8,r.next,r.f).text,re);
}
assert.equal(play(9,2,['源を止める']).f.army,'源');
assert.equal(chapter(9,2).f.army,'杏');
for(const t of [0,59999,60000,70000]){
 const f=chapter(10,5,{searchMs:t}).f;
 f.searchMs+=60000;
 assert.equal(chapter(10,6,f).next,t<60000?8:7);
}
assert.match(chapter(11,3).text,/父にもつなげません/);
const explanation=play(12,4,['父の椅子を千代の方に向ける']);
assert.equal(explanation.next,6);
assert.doesNotMatch(chapter(12,6).text,/反対のこと/);
assert.match(chapter(12,7).text,/もうこの子を舞台に出さないで.*封筒.*お母さん.*今のは/);
assert.match(chapter(15,3).text,/人質四十人.*放送中は監視卓/);
assert.match(chapter(15,6).text,/大臣を確保した.*非常用電源.*保護 41.*榊さん/);
assert.match(chapter(13,2).text,/まだ書いてない/);
assert.match(play(14,6,['老人','菓子職人','斉','老人','斉']).text,/頼み直す/);
assert.equal(chapter(15,5).f.saved,40);
assert.deepEqual(play(16,3,['廊下の奥']).f.visits,['廊下の奥','階段側']);
assert.match(play(17,10,['右の牢を開ける','右の三人を誘導','小糸に声を掛ける','拍手を二回']).text,/先生も来るよね.*小糸がたたいたのは何回/);
for(const book of [true,false]){
 const f=play(18,9,[book?'洋の名前で申し込む':'書かずに点呼の列へ戻る']).f;
 const text=chapter(18,13,f).text;assert.equal(text.includes('波多野洋さん'),book);assert.equal(text.includes('地上で洋'),!book);
}
assert.equal(chapter(19,2).f.guests,2);
assert.doesNotMatch(chapter(19,3,{known:true}).text,/母の大庭/);
assert.equal(play(20,1,['Ｓ　断る']).f.refused,true);
assert.equal(play(20,1,['指輪を受け取る']).f.ring,true);
assert.equal(play(21,3,['小狼を先に倒す']).f.wolf,'pup');
assert.equal(chapter(21,3).f.wolf,'gong');
assert.equal(play(22,3,['前年','三点を照合','翌年']).f.letter,1);
assert.match(chapter(23,9,{exchange:true}).text,/両方の靴/);
assert.match(chapter(23,9).text,/左の靴/);
assert.equal(play(24,13,['右門を閉じる','左門を閉じる','正門を閉じる','元「退け」']).f.gates,7);
assert.equal(play(25,9,['左の窓','左の窓','中央の窓','カメラを引く']).f.audience,2000);
function permute(a){return !a.length?[[]]:a.flatMap(n=>permute(a.filter(x=>x!==n)).map(rest=>[n,...rest]))}
for(const path of permute([12,13,14,15])){
 let index=0;
 function route(names){
   if(names[0]==='中庭へ戻る')return 0;
   const label=['東・','西・','南・','北・'][path[index]-12];
   if(label&&names.some(s=>s.startsWith(label)))return names.findIndex(s=>s.startsWith(label));
 }
 let r=chapter(26,11,{},route);
 for(const n of path){
   assert.equal(r.next,n);index++;
   r=chapter(26,n,r.f,route);
 }
 assert.equal(r.next,16);assert.equal(r.f.forts,15);
}
const retreat=play(26,12,['番所に戻る']);
assert.equal(retreat.next,11);assert.equal(retreat.f.paths,1);assert.ok(!retreat.f.forts);
assert.match(play(26,15,Array(3).fill('信長を攻撃')).text,/間に合わなかった/);
assert.equal(play(27,8,['打撃','肩を上げる','投げ','耐える','試合をやり直す']).f.pin,true);
assert.match(play(28,12,['息子を呼ぶ','消防団員','見届ける']).text,/取り直し/);
assert.equal(play(28,12,['継ぎ目へ','澄子を呼ぶ']).next,14);
const narrow=chapter(29,6,{},names=>names.includes('この枠で焼く')?0:undefined);
assert.equal(narrow.next,9);assert.equal(narrow.f.darkroom.left,0);
const early=play(29,6,['この枠で焼く','乾かす','手渡す','母に残りを預ける']);
assert.equal(early.next,7);assert.equal(early.f.darkroom.left,29);assert.ok(!early.f.fifty);
const wide=play(29,6,['覆いを外してネガを見る']);assert.equal(wide.next,11);assert.equal(wide.f.darkroom.left,30);
const later=play(29,13,['誕生日に続きを焼く'],wide.f);assert.equal(later.next,7);assert.equal(later.f.darkroom.left,30);
assert.equal(chapter(29,13,wide.f).f.darkroom.last,59);
for(const n of [6,30,31])assert.match(chapter(30,n).text,/ヨシオは　おおきく　ふりかぶった！/);
console.log(paths.length+' complete paths, all 24 castle orders, '+dialogs+' serialized inputs and branch assertions OK');
// Compare consequences of the alternate commands, not just the final slide.
assert.equal(chapter(3,9).f.rescued,3);
assert.equal(play(4,20,['紫乃に変装する']).next,21);
assert.equal(play(4,20,['仕切りを外す']).next,22);
for(const n of [3,4])assert.match(chapter(9,n).text,/予定どおりお休みください/);
const staff=play(9,10,['かばう','退勤させる','お迎え','かばう','退勤させる','カメを取り返す','お迎え']);
assert.match(staff.text,/二人はまだ室内/);assert.equal(staff.f.staffHome,2);
assert.match(play(12,4,['窓を右へずらす','ここで止める','窓を閉じる']).text,/毎晩、楽屋で泣いてるの/);
assert.equal(play(16,9,['お邪魔します']).f.dinner,true);
assert.match(play(16,9,['また今度']).text,/朔と別れた/);
assert.equal(chapter(19,8).f.mimicStopped,true);
assert.equal(play(19,12,['右のスピーカーを壊す','左のスピーカーを壊す','封印']).f.ritsukoHP,1);
assert.match(play(20,3,['悠介を守る','機体を攻撃','解放レバー']).text,/先に紬を降ろそう/);
assert.equal(chapter(21,1).f.pearl,true);
for(const [first,second] of [[3,4],[4,3]]){
 const a=chapter(21,first),b=chapter(21,a.next,a.f);
 assert.equal(a.next,second);assert.equal(b.next,5);assert.ok(b.f.belt&&b.f.score);
}
for(let gifts=0;gifts<8;gifts++){
 const put=['真珠を置く','ベルトを置く','楽譜を置く'].filter((_,i)=>gifts>>i&1);
 const dinner=play(21,7,[...put,'時計塔へ']);
 assert.equal(dinner.f.gifts,gifts);
 for(let sealed=0;sealed<8;sealed++){
   const boxes=[1,2,3].filter(i=>sealed>>(i-1)&1);
   const crypt=play(21,8,[...boxes.map(i=>'棺 '+i+' を開ける'),'玉座を開ける'],structuredClone(dinner.f));
   assert.equal(crypt.f.guestsFought,7^gifts);
   assert.equal(crypt.f.sealed,sealed);
   let count=0;
   const fight=chapter(21,9,crypt.f,names=>{if(names.includes('霧を攻撃')){count++;return '霧を攻撃'}});
   assert.ok(fight.f.chainCut);assert.equal(count,3-boxes.length);
 }
}
assert.match(play(24,7,['魔王城','王都','うち']).text,/会わなきゃ.*兵隊/);
let earlyCastle={};
for(const n of [3,4,5,6,7,8]){
 earlyCastle=chapter(26,n,earlyCastle).f;
 if(n<=6)assert.equal(earlyCastle.locks,n-2);
}
assert.ok(earlyCastle.chief&&earlyCastle.innerOpen);
assert.equal(play(27,3,['荷台を閉じる','待つ','セコンドを倒す','投げ']).f.wins,1);
assert.equal(play(27,4,['投げ','台車を動かす','投げ','打撃']).f.wins,2);
assert.equal(play(27,5,['肩を上げる',...Array(4).fill('打撃')]).f.qualifier,'HP');
assert.equal(chapter(27,5).f.qualifier,'pin');
assert.match(narrow.text,/この先は焼き直せません/);
for(const last of [50,51]){
 const f={darkroom:{last,left:60-last,wide:true}};
 let played=0;
 chapter(29,13,f,(names,v,r)=>{
   if(names.includes('母とうなずき合う')){assert.equal(r.flags.darkroom.last,51);played++}
 });
 assert.equal(played,1);
}
console.log('Extra paths, two investigation orders, 64 banquet / coffin combinations, three qualifiers OK');

const hands=play(3,23,['左手','右手','本体','右手','左手','本体','悠介が右手を退ける','直美が左手を受け流す']);
assert.ok(hands.f.chairmanFree);assert.match(hands.text,/まだつかまれている/);
for(const asked of [true,false]){
 const branch=chapter(30,32,{asked});assert.equal(branch.next,asked?34:33);
 const spoken=chapter(30,branch.next,branch.f);
 assert.equal(spoken.next,35);
 assert.match(chapter(30,spoken.next,spoken.f).text,/よかった.*黒くなれ.*私、手.*刀のほうを離せた/);
}
console.log('Chairman and both hospital routes OK');

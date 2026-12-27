// Execute each chapter using the same compiled instructions as Akane.play.
// Round-trip the game state through JSON between every pair of decisions.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const files=['episodes','episode-scenes','episode-games','episode-director','episode-visits'];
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
assert.match(chapter(5,7).text,/腰を落とす/);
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
assert.match(chapter(12,6).text,/反対のこと/);
assert.match(chapter(13,2).text,/まだ書いてない/);
assert.match(play(14,6,['老人','菓子職人','斉','老人','斉']).text,/頼み直す/);
assert.equal(chapter(15,5).f.saved,40);
assert.deepEqual(play(16,3,['廊下の奥']).f.visits,['廊下の奥','階段側']);
assert.match(play(17,10,['右の牢を開ける','右の三人を誘導','拍手を二回']).text,/七人がそろった/);
for(const book of [true,false]){
 const f=play(18,9,[book?'洋の名前で申し込む':'引率の列へ戻る']).f;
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
const narrow=chapter(29,6,{},names=>names.includes('一枚焼く')?0:undefined);
assert.equal(narrow.next,9);assert.equal(narrow.f.darkroom.left,0);
const early=play(29,6,['一枚焼く','乾かす','手渡す','母に預ける']);
assert.equal(early.next,7);assert.equal(early.f.darkroom.left,29);assert.ok(!early.f.fifty);
const wide=play(29,6,['覆いを外す']);assert.equal(wide.next,11);assert.equal(wide.f.darkroom.left,30);
const later=play(29,13,['誕生日に続きを焼く'],wide.f);assert.equal(later.next,7);assert.equal(later.f.darkroom.left,30);
assert.equal(chapter(29,13,wide.f).f.darkroom.last,59);
for(const n of [6,30,31])assert.match(chapter(30,n).text,/ヨシオは　おおきく　ふりかぶった！/);
console.log(paths.length+' complete paths, all 24 castle orders, '+dialogs+' serialized inputs and branch assertions OK');

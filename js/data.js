'use strict';
// The animation catalogue only needs the actor roster. Both story views
// load the requests and endings from the selected scenario.
const residents = [
  ["三浦 澪",32],
  ["野中 茜",29],
  ["堤 直美",38],
  ["久野 紫乃",40],
  ["安井 香織",35],
  ["森 吉乃",44],
  ["佐伯 夏帆",31],
  ["緒方 萩乃",42],
  ["伊東 里奈",28],
  ["平松 笑美",36],
  ["浅田 環",39],
  ["真壁 紅子",34],
  ["片桐 藍",33],
  ["笠原 桃",30],
  ["藤森 蘭",41],
  ["桐島 静香",45],
  ["神谷 千景",37],
  ["波多野 泉",35],
  ["大庭 律子",46],
  ["西尾 紬",34],
  ["深沢 渚",32],
  ["根岸 ふみ",43],
  ["小暮 美弥",39],
  ["奥村 玲子",52],
  ["南野 ひかり",31],
  ["荒井 雪",36],
  ["今村 梢",40],
  ["八木 澄子",55],
  ["岸本 翠",38],
  ["黒田 円",47],
].map(([name,age],id)=>{
  const data={id,name,first:name.split(' ')[1],age,block:1+Math.floor(id/6),
    room:[101,102,201,202,301,302][id%6],skill:id%4};
  if(typeof GameStory==='undefined')return data;
  const {request}=GameStory.book(id+1);
  if(id===0){
    for(const key of ['ask','thanks','date'])data[key]=GameStory.line(key)[0][1];
    for(const key of ['answer','end'])data[key]=GameStory.line(key);
  }
  return {...data,...request};
});
const foes = [
  {
    key: 'tanuki',
    name: '手ぬぐいタヌキ',
    hp: 32,
    power: 6,
    move: 'しっぽ払い',
    loot: '赤い蛇口',
    clue: typeof GameStory==='undefined' ? '' : GameStory.settings.field.clues.tanuki,
  },
  {
    key: 'punk',
    name: 'リーゼントの竜',
    hp: 46,
    power: 8,
    move: 'トサカ突き',
    loot: 'ボイラーの鍵',
    clue: typeof GameStory==='undefined' ? '' : GameStory.settings.field.clues.punk,
  },
  {
    key: 'alien',
    name: '湯さらい星人',
    hp: 54,
    power: 9,
    move: '吸い上げ光線',
    loot: '円盤のリモコン',
    clue: typeof GameStory==='undefined' ? '' : GameStory.settings.field.clues.alien,
  },
  {
    key: 'boss',
    name: '湯だこ大王',
    hp: 148,
    power: 13,
    move: '八本おけ投げ',
    loot: 'ひなた湯の湯気',
    clue: typeof GameStory==='undefined' ? '' : GameStory.settings.field.clues.boss,
  },
];
const skills = [
  ['手当て', '用務員のHPを16回復'],
  ['助太刀', '連撃で20ダメージ'],
  ['受け流し', '全員の次の被害を半減'],
  ['激励', '用務員の気合を3回復'],
];
const landmarks = {
  tanuki: ['遊び場', 'タヌキを追い払う', 319, 537],
  punk: ['自販機前', 'チンピラを退ける', 1257, 578],
  alien: ['噴水の東', '宇宙人を追い返す', 1020, 479],
  bench: ['北西のベンチ', 'ベンチを調べる', 653, 397],
  slide: ['すべり台', 'すべり台を調べる', 209, 514],
  bike: ['駐輪場', '赤い自転車を調べる', 1332, 525],
  flower: ['南東の花壇', '花壇を調べる', 956, 554],
  vend: ['自販機', '自販機を調べる', 1140, 514],
  bath: ['ひなた湯', '暖簾を調べる', 768, 913],
};
const finds = typeof GameStory==='undefined' ? [] : GameStory.settings.books.map(b=>b.find);
const doors = [
  [277, 304],
  [769, 304],
  [1267, 304],
  [275, 918],
  [1270, 918],
  [768, 918],
];

'use strict';
// Dialogue, movement, gameplay and stills are authored in playback order.
// A shot records the current cue. Only dialogue goes in the speech window.
const AkanePrologue = (()=>{
const adult=144,child=109;
return [
  Scenario.define({
    stage:'2.intro0',title:'序１　噴水広場',
    actors:{hero:'悠介',mugi:'女の子',man:'男Ａ',second:'男Ｂ',grunt:'戦闘員',other:'戦闘員',akane:'女の人'},
    rigs:{hero:'hero',akane:'akane',mugi:'child',grunt:'grunt',other:'grunt',man:'tech',second:'shout'},
    marks:{
      west:[198,340],challenge:[217,379],front:[306,329],behindHero:[115,366],
      nearGirl:[258,370],entrance:[780,351],mother:[568,365],
      clearPath:[258,278],besideMother:[476,374],home:[480,349]
    }
  },s=>{
    const wide=[480,228,1];
    s.cut('square','west','噴水広場',{hero:[258,340,-adult]},wide);
    s.walk('walkWest','hero',{to:'west'});
    s.voice('scream','mugi','キャーッ！！',{as:''});
    s.shot('悲鳴');
    s.say('startled','hero','なんだ！？');
    s.emote('hero','surprise');

    // Mugi heads left. A closes the gap from upstage. B stays behind her.
    s.cut('playground','play','遊び場',{
      man:[351,249,adult,'tech',0,'right'],mugi:[680,350,-child],second:[795,319,adult,'shout',0,'left']
    },[559,226,1.45]);
    s.run('escapeLeft','mugi',{to:[563,350],ms:495});
    s.run('blockWay','man',{to:[440,331],face:'right',ms:465});
    s.say('letGo','mugi','そこ、どいて！！');
    s.shot('遊び場');
    s.say('quiet','man','おとなしくしやがれ、このガキ！');
    s.enter('runIn','hero',[-100,379,adult,'dash'],400,{cam:wide});
    s.run('stop','hero',{to:'challenge'});
    s.say('challenge','hero','なにやってんだ、あんたら！',{reaction:'angry'});
    s.shot('悠介が駆けつける',.52);
    s.face('noticeHero','man','left',220);
    s.say('clickTongue','second','ちっ');
    s.walk('approach','hero',{to:'front'});
    s.say('excuse','man','いやー、なんでもありませんよ。ちょっとウチの娘が反抗期でね');
    s.say('help','mugi','いやー！　助けて！　殺されるー！');
    s.pose('phone','hero','takeOut',700,{cam:[555,254,1.2]});
    s.say('call','hero','こんな状況で放っておけるか！　児相に電話するからちょっと待ってろ！');
    s.shot('児童相談所');
    s.camera('focusMen',[578,271,1.47],350);
    s.say('practical','second','くっ、現実的な対応をとるんじゃねぇ、この野郎！');
    s.shot('男Ｂの反応');
    s.camera('pullBack',wide,320);
    s.stage('transform',460,{
      hero:[306,329,adult,'hero'],grunt:[440,331,adult,'grunt'],other:[795,319,adult,'grunt']
    },{remove:['man','second'],sound:'metal',fx:['flash',613,254]});
    s.shot('戦闘員の正体');
    s.run('takeCover','mugi',{to:'behindHero',bend:87});
    s.walk('regroup','grunt',{to:[610,361],face:'left',ms:740});
    s.act('guard','hero','brace',[345,379,adult,'pro'],370);
    s.act('rush','other','lunge',[790,322,adult,'rush'],300);
    s.battle('rescue',{id:'2.rescue',weapon:'wrench',foe:'grunt',enemy:'戦闘員Ａ',tell:'戦闘員Ａが飛びかかってきた！',
      defend:'腕を受け止める',strike:'レンチで反撃',partner:{foe:'other',enemy:'戦闘員Ｂ',fallen:[646,435,adult,'fallen']}});
    s.shot('戦闘員二人との戦闘');
    s.stage('lowerWrench',300,{hero:[345,379,adult,'hero'],other:[790,322,adult,'grunt']},{music:'town'});
    s.act('recoil','grunt','recoil',[678,368,adult,'recoil'],360);
    s.act('retreat','other','recoil',[843,322,adult],290);
    s.say('threat','other','くっ、覚えてやがれ！');
    s.shot('捨て台詞');
    s.run('flee','other',{to:[914,320]});
    s.shot('逃走',0.8);
    s.run('runOff','other',{to:[1070,320]});
    s.run('follow','grunt',{to:[1070,366],remove:['other']});
    s.exit('gone','grunt',540);
    s.say('puzzled','hero','なんだったんだあいつら……');
    s.emote('hero','confusion');
    s.shot('広場に残った二人',.55);
    s.face('turn','hero','left',200);
    s.walk('walkOver','hero',{to:'nearGirl'});
    s.stage('faceGirl',440,{hero:[258,370,-adult,'look'],mugi:[115,366,child,'child']},{cam:[260,300,1.86]});
    s.say('safe','hero','大丈夫かいきみ？');
    s.shot('女の子に声をかける');
    s.say('yes','mugi','うん！');
    s.camera('hearVoice',wide,460);
    s.voice('motherCalls','akane','麦！',{as:'女の声',reveal:{mugi:'麦'}});
    s.shot('画面外からの呼び声');
    s.stage('turnToVoice',210,{hero:[258,370,adult,'hero'],mugi:[115,366,child,'child'],akane:[1070,351,adult,'momRun']});
    s.run('arrive','akane',{to:'entrance'});
    s.say('mom','mugi','お母さん！');
    s.emote('mugi','joy');
    s.shot('母親が駆けつける',.55);
    s.run('reach','akane',{to:'mother'});
    s.stepBack('stepAside','hero',{to:'clearPath',face:'right',pose:'look'});
    s.run('runToMother','mugi',{to:'besideMother',bend:38});
    s.pose('embrace','akane','crouch',1050,{hold:false,cam:[419,263,1.3]});
    s.say('worried','akane','麦ぃ……。探したよ、急にいなくなっちゃうから……');
    s.say('lure','mugi','ごめんね、お母さん。あたしね、おもちゃにつられて悪の組織にかどわかされそうになっちゃった');
    s.say('what','akane','えっ');
    s.say('violence','mugi','そしたらね、このお兄ちゃんが暴力で解決してくれたの！');
    s.say('objection','hero','（ちょっと待ってくれ！　説明の最初と最後がいろいろとおかしい！）');
    s.say('remember','mugi','あっ、そうだった');
    s.say('administration','mugi','最初は児童相談所に電話して行政の力で解決しようとしてくれたんだよ');
    s.say('nod','akane','うんうん',{reaction:'nod'});
    s.say('blunt','mugi','そしたら男の人が二人とも戦闘員になっちゃったから、仕方なく鈍器で頭をぶん殴ったの！');
    s.say('admit','hero','……たしかにその通りなんだけど！',{reaction:'handsUp'});
    s.say('startledMother','akane','そ、そう……');
    s.say('explain','hero','いや、あの、いきなり悪の組織だの戦闘員だの言われても、');
    s.say('unbelievable','hero','信じてもらえないとは思うんですけど……');
    s.pose('checkArms','mugi','nod',450);
    s.pose('relax','akane','nod',420);
    s.say('relieved','akane','よかったぁ、麦……');
    s.shot('母娘の再会');
    s.say('cyborg','akane','危うく改造人間にされるところだったねぇ……');
    s.say('disbelief','hero','ええーーっ！？',{reaction:'startled'});
    s.camera('stand',[413,267,1.25],450);
    s.pose('bow','akane','bow',520,{hold:true});
    s.say('thanks','akane','……この子を助けてくださって、本当に、ありがとうございました');
    s.say('introduce','akane','一号棟の一〇二に住んでます。野中茜です',{reveal:{akane:'茜'}});
    s.shot('野中茜の名乗り');
    s.pose('straighten','akane','akane',490);
    s.say('prompt','akane','ほら、麦。あんたもお礼は？');
    s.say('askName','mugi','……お兄ちゃん、お名前は？');
    s.say('answerName','hero','悠介。ここの団地の用務員だよ');
    s.say('childThanks','mugi','悠介お兄ちゃん、ありがとう');
    s.say('welcome','hero','どういたしまして');
    s.say('holdHands','akane','さ、帰ろうか。麦は真ん中ね');
    s.walk('turnHome','mugi',{to:[425,366]});
    s.say('escort','hero','……じゃあ、一号棟まで');
    s.cut('homeward','homeward','一号棟前',{
      hero:[366,436,adult,'hero',0,'up'],mugi:[480,444,child,'child',0,'up'],akane:[592,436,adult,'akane',0,'up']
    },wide);
    s.walk('walkHome','mugi',{to:'home',ms:1260,alongside:{hero:[366,341],akane:[592,341]}});
    s.shot('一号棟へ',0.5);
  }),

  Scenario.define({
    stage:'2.intro1',title:'序２　管理室の電話',
    actors:{hero:'悠介',mugi:'麦',akane:'茜',man:'男',vendor:'射的屋',fish:'金魚すくいの店主',candy:'綿あめ屋',emi:'弁当屋の女性'},
    rigs:{hero:'hero',akane:'akane',mugi:'child',man:'worker'},
    marks:{door:[325,318],byWall:[783,224],stairs:[457,637],next:[285,305],outside:[-96,372],box:[654,384]},
    props:['pouch','envelopes','envelope','marked','box','paper'],
    items:{
      pouch:{owner:'man'},shooting:{inside:'pouch'},goldfish:{inside:'pouch'},cotton:{inside:'pouch'},
      box:{owner:'emi'},paper:{owner:'akane'}
    }
  },s=>{
    const hall=[480,246,1];
    s.cut('office','receiver','管理室',{hero:[464,319,adult,'handset']});
    s.say('hello','hero','はい、ひなた団地管理室です');
    s.voice('caller','akane','あ、よかった。この間はどうも。麦の母です',{as:'女の声'});
    s.say('howMugi','hero','麦ちゃん、どうですか？');
    s.voice('fine','akane','元気だよ。今も横で、あんたと代われってうるさくてさ。……ちょっと待ちな、先にお母さん！');
    s.voice('impatient','man','まだですかねー？　はやくしてくれませんかねー',{as:'男の声'});
    s.voice('caretakers','akane','あのさ、この団地、用務員さんって、何人いるの？');
    s.shot('管理室への電話');
    s.say('alone','hero','へっ？　僕一人だと思いますけど');
    s.emote('hero','question');
    s.voice('request','akane','だよねー、ちょっとウチまできてくんない？　なんかややこしいことになってて……');
    s.say('onMyWay','hero','分かりました。すぐ行きます');
    s.pose('hangUp','hero','hero',330,{sound:'wood'});
    s.visit('goToDoor','door');

    s.cut('door','landing','一号棟　一〇二号室前',{akane:[731,277,-adult],man:[542,298,-adult,'collector']},[586,200,1.33]);
    s.say('change','man','奥さん、一万円札でもいいんですよ。お釣りありますから');
    s.shot('玄関前の集金');
    s.enter('stairs','hero',[454,657,adult],480,{cam:hall});
    s.run('arrive','hero',{to:'door',bend:32,face:'right'});
    s.say('callCaretaker','akane','あ、用務員さーん！');
    s.say('fakeAnswers','man','はい');
    s.say('realAnswers','hero','はい');
    s.face('turnAround','man','left',340);
    s.shot('二人の用務員');
    s.say('confusing','akane','……ね。ややこしいだろ？');
    s.say('agree','hero','……はい');
    s.say('explain','akane','この人、ひなた団地の用務員だって。温泉寺の縁日に店を出すなら、');
    s.say('fee','akane','今週から団地にも場所代を払ってくれってさ');
    s.say('paid','man','ほかの三軒は、もう払ってくれましたよ。奥さんだけ途中で帰っちゃうから、');
    s.say('trouble','man','わざわざこっちまで……');
    s.pose('question','hero','question',450,{cam:[492,245,1.32]});
    s.say('whoSent','hero','あの、どなたに頼まれて集めてるんですか？');
    s.say('landlord','man','ここの大家さんですよ');
    s.say('together','hero','じゃあ、ちょっと一緒に聞きに行きましょうか');
    s.say('where','man','どこへ？');
    s.say('nextDoor','hero','隣です。大家さん、一〇一号室なんで');
    s.shot('隣の大家さん');
    s.say('identity','man','……あんた、誰？');
    s.emote('man','sweat');
    s.say('caretaker','hero','ひなた団地の用務員です');
    s.camera('hallway',hall,620);
    s.say('stepBack','man','奥さん、下がっててください');
    s.stepBack('clearDoor','akane',{to:'byWall',face:'left'});
    s.say('accuse','man','こいつですよ！　最近、用務員を名乗って金をだまし取ってる詐欺師は！');
    s.say('me','hero','僕ぅ！？');
    s.say('catch','man','とっ捕まえてやる！');
    s.act('guard','hero','brace',[320,356,adult,'pro'],185);
    s.act('punch','man','lunge',[478,346,adult,'swing'],230);
    s.shot('男が殴りかかる');
    s.battle('collector',{id:'2.extortion',foe:'man',enemy:'チンピラ',tell:'男の拳が飛んできた！',
      defend:'腕を押さえる',strike:'みぞおちに反撃'});
    s.act('recoil','man','recoil',[522,326,adult,'swing'],300,{music:'town'});
    s.offer('offerBag','pouch','man','hero',570,{hero:[320,356,adult,'look'],man:[522,326,adult,'offer']},{cam:[430,260,1.64]});
    s.say('mercy','man','すんませんでしたっ！　これで勘弁してください！');
    s.emote('man','fear');
    s.shot('集金袋を差し出す',.55);
    s.say('money','hero','……これ、さっき集めたお金ですよね？');
    s.say('three','man','はいっ！　三軒分、そっくり差し上げますんで！');
    s.say('confused','hero','（何言ってんだ、こいつ……）');
    s.stage('releaseBag',330,{man:[522,326,adult,'emptyHanded'],pouch:[455,269]});
    s.receive('receiveBag','pouch','man','hero',320,{pouch:[381,285]},{sound:'wood'});
    s.pose('ashamed','man','ashamed',230);
    s.say('dismiss','hero','あんたの金じゃないだろ！　二度と来るな！');
    s.emote('hero','anger');
    s.camera('wideHall',hall,380);
    s.run('runAway','man',{to:'stairs'});
    s.exit('gone','man',380);
    s.open('openBag','pouch','hero',430,{envelopes:[474,400]},{afterExit:'man'});
    s.say('askShops','hero','茜さん、この三軒の人、今どこにいます？');
    s.say('temple','akane','今ならみんなお寺の参道にいるよ。土日の支度でさ。あたしは麦が帰ってくるんで、');
    s.say('leftEarly','akane','先に抜けてきたんだ');
    s.say('returnMoney','hero','じゃあ、僕、これ返してきます');
    s.say('thanks','akane','ありがとね。麦が帰ってきたら、あたしらもお寺に行くよ');

    s.cut('shootingStall','stalls','温泉寺の参道　射的',{hero:[368,383,adult,'refund'],vendor:[529,381,adult]});
    s.say('greet','hero','すみません、ひなた団地の用務員です');
    s.say('again','vendor','おいおい、また来たのか？　さっき払ったじゃないか');
    s.say('refund','hero','ちがいます！　今度は返しに来たんです！');
    s.shot('射的屋への返金');
    s.choice('chooseShooting','射的屋','「射的」の封筒を返す','refundShooting');
    s.offer('offerShooting','shooting','hero','vendor',420,{hero:[368,383,adult,'hero'],pouch:[340,328],envelope:[430,313]});
    s.receive('returnShooting','shooting','hero','vendor',400,{envelope:[500,334]},{sound:'wood'});
    s.say('suspicion','vendor','いや、俺もおかしいとは思ったんだよ。金魚すくいのやつはもう払ったって言うからさ');
    s.walk('nextShop','hero',{to:'next',face:'right',remove:['envelope','pouch']});

    s.cut('fishStall','stalls','温泉寺の参道　金魚すくい',{hero:[305,307,adult,'refund'],fish:[447,309,-adult,'fishSeller']},[385,226,1.39]);
    s.choice('chooseFish','金魚すくい','事情を話して「金魚すくい」の封筒を返す','refundFish');
    s.offer('offerFish','goldfish','hero','fish',380,{hero:[305,307,adult,'hero'],pouch:[284,266],envelope:[356,268]});
    s.receive('returnFish','goldfish','hero','fish',400,{envelope:[418,257]},{sound:'wood'});
    s.say('fishReply','fish','あたしだって、綿あめ屋さんはもう払ったって言うから……');

    s.cut('candyStall','stalls','温泉寺の参道　綿あめ',{hero:[496,320,adult,'refund'],candy:[647,321,-adult,'dad']},[571,227,1.32]);
    s.choice('chooseCandy','綿あめ屋','「綿あめ」の封筒を返す','refundCandy');
    s.offer('offerCandy','cotton','hero','candy',370,{hero:[496,320,adult,'hero'],pouch:[469,274],envelope:[552,272]});
    s.receive('returnCandy','cotton','hero','candy',410,{envelope:[614,260]},{sound:'wood'});
    s.slide('emptyBag','pouch',[533,276],280,{remove:['envelope']});
    s.say('candyReply','candy','いやあ、射的屋はもう払ったって言うからさ');
    s.say('circle','hero','（……一周したぞ）');
    s.emote('hero','exasperation');
    s.stage('putAway',380,{},{remove:['pouch']});
    s.voice('callFromStall','mugi','お兄ちゃーん！',{as:''});
    s.run('findVoice','hero',{to:'outside',cam:[480,228,1]});

    s.cut('bento','bento','参道　平松弁当',{
      hero:[180,383,adult,'look'],akane:[345,328,adult],emi:[801,341,-adult],mugi:[540,384,-child,'child'],marked:[536,407],box:[730,290]
    });
    s.walk('help','mugi',{to:'box',face:'left'});
    s.give('takeBox','box','emi','akane',570,{box:[397,285]});
    s.say('stack','akane','笑美ちゃん、これも上に積んどくよ',{reveal:{emi:'笑美'}});
    s.say('volunteer','mugi','あたしやる！');
    s.give('passBox','box','akane','mugi',510,{box:[610,333]});
    s.put('setDown','box','mugi',400,{box:[536,362,88,'marked']},{sound:'wood'});
    s.say('highEnough','emi','麦ちゃん、そこまででいいよ。もう看板より目立ってるから');
    s.shot('平松弁当の看板');
    s.say('helper','mugi','お母さん、今日もお兄ちゃんに助けてもらったね');
    s.say('invite','akane','そうだねえ。ね、用務員さん。土曜の縁日、うちの店に食べにおいでよ。今度こそお礼させて');
    s.say('whatStall','hero','何のお店なんですか？');
    s.say('takoyaki','mugi','たこ焼き！　お母さんの、おっきいんだよ。中のタコが！');
    s.emote('mugi','heart');
    s.say('impressed','hero','へー');
    s.say('octopus','akane','そのタコがねえ……');
    s.say('problem','hero','なにか問題が？');
    s.say('supplier','akane','いつも仕入れ任せてる魚屋さんが腰痛めちゃったらしくて……');
    s.say('substitute','mugi','代わりの人、まだ、見つかんないの？');
    s.say('askHelp','akane','うん。……用務員さん、団地で魚を仕入れてる人、誰か知らないかい？');
    s.say('fishShop','hero','魚なら、そこの平松さんは？');
    s.emote('hero','idea');
    s.say('alreadyAsked','akane','笑美ちゃんにも聞いたんだ。取引先は鮭と干物だけだって。……ね、');
    s.say('comeOver','akane','帰りにうちに寄ってかない？　魚屋のおじさんが地図を描いてくれたんだけどさ');

    s.cut('apartment','A3','１号棟１０２号室　野中家',{hero:[296,378,adult],akane:[566,370,-adult],mugi:[663,369,-child],paper:[449,361]},[486,301,1.37]);
    s.say('uncle','akane','いつもはおじさんが、土曜と日曜の朝にうちの分だけゆでて、お寺まで届けてくれるんだ。');
    s.say('backPain','akane','腰が治るまでは築地に仕入れに行けないってさ');
    s.say('goMyself','mugi','あたしがタコ、取りに行ってあげようか？');
    s.say('lastTime','akane','あんた、こないだおじさんにもらった足、うちに着く前に一本食べちゃったじゃないか');
    s.emote('mugi','blush');
    s.choice('readMap','魚屋さんのメモ','裏の地図を見る');
    s.say('fishmonger','akane','魚辰、おじさんの仕入れ先だよ。土曜は届けるけど日曜は取りに来てくれってさ。あたし、');
    s.say('sunday','akane','日曜の朝はもう境内で火を入れてるんだよ');
    s.say('delivery','hero','ほかに運んでくれる人がいればいいんですね');
    s.say('morning','akane','うん。店の人がね、朝、車が出てく前なら、ほかの店の運転手にも聞けるって。金曜の朝、');
    s.say('intended','akane','行ってくるつもりだったんだけど……');
    s.say('homeAlone','mugi','……朝なら、あたし、まだ寝てるよ');
    s.say('wake','akane','途中で目が覚めて、お母さんいなかったら？');
    s.say('silence','mugi','…………');
    s.emote('mugi','sadness');
    s.say('mother','akane','ね。あたしも嫌だよ');
    s.say('husband','akane','旦那が出張から帰るのは金曜の夜だしね。……ねえ、用務員さん。朝のうち、');
    s.say('tsukiji','akane','あたしの代わりに築地を回ってもらえないかい');
    s.say('quality','hero','僕、いいタコとか、分かりませんよ');
    s.say('usualShop','akane','タコは魚辰のおやじさんが選んでくれるよ。日曜も届けてくれるところを探してほしいんだ。');
    s.say('anotherShop','akane','ほかの魚屋でもいいからさ');
    s.give('handNote','paper','akane','hero',460,{paper:[325,373]},{sound:'wood'});
    s.say('conditions','akane','こっちの条件で運んでくれるとこが見つかったら、電話ちょうだい。値段はあたしが話すから');
    s.say('promise','hero','分かりました。金曜の朝、見回りを代わってもらえるか、澪さんに聞いてみます');
  })
];
})();

'use strict';
// One ordered script per scene. Targets between scenes use the manuscript numbering (1-based).
const EpisodeBooks = {
  3: {"k":3,"name":"直美","full":"堤 直美","title":"極道ゾンビ大戦争",shots:[
  Scenario.define({"person":3,"chapter":1,"title":"商店街・八百屋の前","loc":"商店街　八百屋の前","map":"m0","actors":"F,205,375 H,393,395 teen,562,378,110 suit,692,322","cue":["!チンピラ/体当たり","直美の前に入る"],"stage":"3.1","history":{"removed":[3,5,16,27,29],"dropped":[5,7,8,10,11]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["H",-75,404]]}});
    s.say("", "八百屋の軒先で、細い縁の眼鏡をかけた女性が、買い物袋を両手で抱え直す。", {"talk":false,"focus":"wide"});
    s.say("", "店へ戻ろうにも、男たちに道を塞がれている。", {"talk":false,"focus":"wide"});
    s.say("直美", "すみません。お豆腐、崩れちゃいますから……", {"talk":true,"focus":"partner"});
    s.say("悠介", "通してあげてください", {"talk":true,"focus":"lead","direction":{"move":[["H",393,395]]}});
    s.battle({"id":"3.1","foes":[["teen","チンピラ",60,7,"体当たり"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"teen","music":"town","takeDown":true});
    s.say("", "女性は八百屋の方へ、次に悠介の方へ向き直って何度も頭を下げる。", {"talk":false,"focus":"wide","direction":{"pose":{"F":"bow"},"move":[["teen",1040,410],["suit",1040,310]]}});
    s.jump("knownYes", "known");
    s.say("直美", "私、１号棟の堤です。よろしかったら今晩、うちでご飯でも召し上がっていきませんか。", {"talk":true,"focus":"partner"});
    s.say("直美", "主人にもちゃんとお礼を言わせたいので", {"talk":true,"focus":"partner"});
    s.jump("knownEnd");
    s.label("knownYes");
    s.say("直美", "用務員さん、ありがとうございます。よろしかったら今晩、うちでご飯でも召し上がっていきませんか。", {"talk":true,"focus":"partner"});
    s.say("直美", "主人にもちゃんとお礼を言わせたいので", {"talk":true,"focus":"partner"});
    s.label("knownEnd");
    s.say("", "夕方。", {"talk":false,"focus":"wide"});
    s.say("", "管理室に直美が迎えに来る。", {"talk":false,"focus":"wide"});
    s.say("", "１号棟を通り過ぎ、商店街を抜けても、まだ歩く。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……お宅、１号棟じゃ？", {"talk":true,"focus":"lead"});
    s.say("直美", "ええ。今日は主人のほうで", {"talk":true,"focus":"partner"});
    s.say("", "直美の後を歩いて大きな日本家屋の門に着く。", {"talk":false,"focus":"wide"});
    s.say("", "門が開くと、左右の黒服が一斉にこちらを向く。", {"talk":false,"focus":"wide"});
    s.say("", "姐さん、お帰りなさいませ！！", {"talk":false,"focus":"wide"});
    s.say("", "悠介が門の外で止まる。", {"talk":false,"focus":"wide"});
    s.say("", "直美が二歩戻ってくる。", {"talk":false,"focus":"wide"});
    s.say("直美", "あら。私、言ってませんでしたっけ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":2,"title":"堤組・奥座敷","loc":"堤組　奥座敷","map":"m3","actors":"yaku-,329,344,112 H,447,378 F-,632,348 suit,770,303","stage":"3.2","history":{"removed":[4,6,8,10,15,17,19,26,32,34,36,40,42],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "座敷の上座に紋付の大男が座っている。", {"talk":false,"focus":"wide"});
    s.say("", "床の間に「堤組」の看板。", {"talk":false,"focus":"wide"});
    s.say("", "悠介の後ろで襖が閉まる。", {"talk":false,"focus":"wide"});
    s.say("登", "お前か。うちの女房にちょっかい出したっちゅうのは", {"talk":true,"focus":"yaku"});
    s.say("悠介", "えっ", {"talk":true,"focus":"lead","direction":{"bubble":["H","surprise"]}});
    s.say("直美", "あなた。逆です", {"talk":true,"focus":"partner"});
    s.say("登", "……おう！ そうかそうか！ まあ座れや！", {"talk":true,"focus":"yaku"});
    s.say("", "榊が座布団を運び、登が上座から悠介の隣へ移る。", {"talk":false,"focus":"wide"});
    s.say("", "松が鍋を開ける。", {"talk":false,"focus":"wide"});
    s.say("登", "なあ、こいつの工房、夜は何時ごろまで明かりついとる？", {"talk":true,"focus":"yaku"});
    s.say("悠介", "九時を過ぎても、ついてる日がありますね", {"talk":true,"focus":"lead"});
    s.say("登", "ほな、晩飯はいつ食うとるんや。まさかまた、パン一個で……", {"talk":true,"focus":"yaku"});
    s.say("直美", "あなた。聞きたいことがあるんなら、毎晩ちゃんと帰ってきて、私に聞いたらどうですか", {"talk":true,"focus":"partner"});
    s.say("松", "姐さんがこっちへ越して来はったら、毎晩一緒に飯食えますやん", {"talk":true,"focus":"wide"});
    s.say("榊", "松、お前……", {"talk":true,"focus":"wide"});
    s.say("", "直美が箸を止める。", {"talk":false,"focus":"wide"});
    s.say("", "直美が門の方を向く。", {"talk":false,"focus":"wide"});
    s.say("直美", "松ちゃん。私、この人があの門から出てくるの、何年待ったと思う？", {"talk":true,"focus":"partner"});
    s.say("登", "俺が足洗うた日にな", {"talk":true,"focus":"yaku"});
    s.say("", "「二人が結婚した日」。", {"talk":false,"focus":"wide"});
    s.say("", "黒服の列はなく、門の外に婚姻届を持った直美が一人。", {"talk":false,"focus":"wide"});
    s.say("登", "先代に挨拶して門出たら、こいつ、婚姻届持って立っとんねん", {"talk":true,"focus":"yaku"});
    s.say("", "鍋の煮える音で、今の座敷へ戻る。", {"talk":false,"focus":"wide"});
    s.say("直美", "『カタギになったら結婚しよう』って、あなたがおっしゃったんでしょう？", {"talk":true,"focus":"partner"});
    s.say("登", "そら言うたけど、タクシーまで待たせてあるとは思わんがな", {"talk":true,"focus":"yaku"});
    s.say("直美", "その日のうちに二人で婚姻届を出して、新居に借りたのが１号棟の201号室なんです", {"talk":true,"focus":"partner"});
    s.say("", "直美が登の器に豆腐をよそう。", {"talk":false,"focus":"wide"});
    s.say("直美", "私までこっちに来ちゃったら、あなた、どこに帰るの？", {"talk":true,"focus":"partner"});
    s.say("登", "……明日、何時ごろ帰ったらええ？", {"talk":true,"focus":"yaku"});
    s.say("直美", "七時。用務員さんも、またいらしてくださいね", {"talk":true,"focus":"partner"});
    s.say("", "帰り際、門まで送ってきた登がひなた湯の卓球台はまだあるかと聞く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":3,"title":"ひなた湯・卓球台","loc":"ひなた湯　卓球台","map":"hall","actors":"ping,477,362 H,250,396 yaku,695,373,109 pin,551,290","cue":["打ち返す","球の正面へ回り込む"],"puzzle":["登のサーブが台の端で跳ねた","角へ打ち返す","中央で待つ","球がラケットの脇を抜けた。登がもう一本、同じ所へ打ってきた。"],"stage":"3.3","history":{"removed":[9,11,22,24,26],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "翌日。", {"talk":false,"focus":"wide"});
    s.say("", "ひなた湯の下駄箱の前から噴水まで黒服が並んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "子供を連れた客が引き返す。", {"talk":false,"focus":"wide"});
    s.say("澪", "用務員さん、あの方たち、みんなお風呂に入るの？", {"talk":true,"focus":"wide"});
    s.say("松", "いえ。親父が上がるのを待ってます", {"talk":true,"focus":"wide"});
    s.say("澪", "じゃあ、おうちで待ちましょうね", {"talk":true,"focus":"wide"});
    s.say("", "風呂上がりの登が浴衣で出てくる。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が組員を帰したと聞くと、笑いながら卓球のラケットを二本持ってくる。", {"talk":false,"focus":"wide"});
    s.say("登", "俺、もう十年負けなしやぞ", {"talk":true,"focus":"yaku"});
    s.label("ask");
    s.choice("登のサーブが台の端で跳ねた", [["中央で待つ","no"],["角へ打ち返す","yes"]], {"solution":1});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "球がラケットの脇を抜けた。登がもう一本、同じ所へ打ってきた。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",298,349]],"flash":false});
    s.say("", "悠介のサーブが決まる。", {"talk":false,"focus":"wide"});
    s.say("", "登はしばらく台の向こうを見ている。", {"talk":false,"focus":"wide"});
    s.say("登", "……今の、お前んとこでは入っとるんか？", {"talk":true,"focus":"yaku"});
    s.say("悠介", "はい。こっちの端に当たりました", {"talk":true,"focus":"lead"});
    s.say("登", "松はいつも、そっからちょっと出てました言うて……", {"talk":true,"focus":"yaku"});
    s.say("", "何本打っても同じサーブが決まる。", {"talk":false,"focus":"wide"});
    s.say("", "大差で敗れた登は台を離れない。", {"talk":false,"focus":"wide"});
    s.say("澪", "登さん。直美さんからお電話。『あと五分で七時ですよ』って", {"talk":true,"focus":"wide"});
    s.say("", "登がラケットを二本とも悠介に預け、脱衣所へ駆け込む。", {"talk":false,"focus":"wide"});
    s.say("", "翌朝、管理室に電話。", {"talk":false,"focus":"wide"});
    s.say("", "登『今日、何時に仕事終わる？", {"talk":false,"focus":"wide"});
    s.record("tableTennis");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":4,"title":"商店街・食堂","loc":"商店街　食堂","map":"m41","actors":"chef-,301,341 plate,406,349 o9!,561,363,81 H-,668,387","cue":["受け取る","焼き飯の出前を二軒に届ける"],"stage":"3.4","history":{"removed":[16,19,60],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "数日後、登が昼の管理室をのぞく。", {"talk":false,"focus":"wide"});
    s.say("登", "ちょっと付き合えや。うまいもん食わしたる", {"talk":true,"focus":"yaku"});
    s.say("", "着いた店の暖簾をくぐるなり、登は「今月の分、もらいに来たで」。", {"talk":false,"focus":"wide"});
    s.say("", "店主は入院中。", {"talk":false,"focus":"wide"});
    s.say("", "娘の千春が一人で電話を取り、焦げた鍋から煙が上がっている。", {"talk":false,"focus":"wide"});
    s.say("千春", "今日の昼の売り上げが入ったら、少しだけでも……", {"talk":true,"focus":"wide"});
    s.say("登", "貸せ", {"talk":true,"focus":"yaku"});
    s.say("登", "そっちやない。お玉", {"talk":true,"focus":"yaku"});
    s.say("", "登が割烹着を着る。", {"talk":false,"focus":"wide"});
    s.say("", "注文がたまった岡持ちを二つ、悠介に渡す。", {"talk":false,"focus":"wide"});
    s.choice("注文がたまった。まずどこへ？", [["理髪店へ届ける",null,null]]);
    s.choice("次の包みを取った。", [["詰所へ届ける",null,null]]);
    s.say("", "理髪店にカツ丼、工事現場の詰所に焼き飯。", {"talk":false,"focus":"wide"});
    s.say("", "詰所で一口食べた男が、岡持ちを提げて帰りかけた悠介を呼び止める。", {"talk":false,"focus":"wide"});
    s.say("作業員", "おい、これ、堤さんの焼き飯だろ。団地の食堂、また開いたのか？", {"talk":true,"focus":"wide"});
    s.choice("焼き飯の出前を二軒に届ける", [["受け取る"]]);
    s.move(790, {"focus":"wide","sound":"bell","move":[["plate",513,341]],"flash":false});
    s.say("悠介", "いえ、今日は商店街の千春さんのところで……", {"talk":true,"focus":"lead"});
    s.say("作業員", "おーい！ 今日、千春んとこ行きゃ、堤さんの焼き飯が食えるぞ！", {"talk":true,"focus":"wide"});
    s.say("", "商店街へ戻ると、別の金貸しの手下がレジを持って出てくる。", {"talk":false,"focus":"wide"});
    s.say("登", "おい。俺が朝から稼いだ金やぞ", {"talk":true,"focus":"yaku"});
    s.say("悠介", "お昼からです", {"talk":true,"focus":"lead"});
    s.say("", "二人でレジを取り戻す。", {"talk":false,"focus":"wide"});
    s.say("", "千春が二人の前にカツ丼を置く。", {"talk":false,"focus":"wide"});
    s.say("", "登は飯を半分、悠介の丼へ移す。", {"talk":false,"focus":"wide"});
    s.say("登", "味見、しすぎたわ", {"talk":true,"focus":"yaku"});
    s.say("", "千春が下げに来る前に、登は丼の下へ札を二枚置く。", {"talk":false,"focus":"wide"});
    s.say("", "帰り道。", {"talk":false,"focus":"wide"});
    s.say("悠介", "結局、お金は？", {"talk":true,"focus":"lead"});
    s.say("登", "……今日のことは直美に言うなよ", {"talk":true,"focus":"yaku"});
    s.say("", "午後二時過ぎ、団地へ戻る。", {"talk":false,"focus":"wide"});
    s.say("", "登が自転車の並んだ修理工房の前で足を止める。", {"talk":false,"focus":"wide"});
    s.say("悠介", "さっき、出前先で聞かれたんです。団地の食堂、また開いたのかって", {"talk":true,"focus":"lead"});
    s.say("登", "ここやで", {"talk":true,"focus":"yaku"});
    s.say("", "自転車の奥のガラスケースを調べる。", {"talk":false,"focus":"wide"});
    s.say("", "工具の棚の下に、日に焼けた焼き飯の見本と値札が一つ残っている。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……ここ、直美さんの工房ですよね？", {"talk":true,"focus":"lead"});
    s.say("登", "おう。新婚の頃は、ここが俺らの飯屋やったんや。俺が鍋振って、直美が自転車で出前や", {"talk":true,"focus":"yaku"});
    s.say("登", "昼時にパンクしてみい。自転車屋を待っとったら麺がのびる。あいつ、とうとう自分で直すようになってな", {"talk":true,"focus":"yaku"});
    s.say("悠介", "どうして、組に戻ったんですか？", {"talk":true,"focus":"lead"});
    s.say("登", "堤組の先代が亡くなってな。次は誰やいうて、組が真っ二つに割れたんや", {"talk":true,"focus":"yaku"});
    s.say("登", "ある晩、片っぽの連中が店に来てな", {"talk":true,"focus":"yaku"});
    s.say("", "工房と同じ間取りの食堂に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "入口に男たちが並び、一斉に頭を下げる。", {"talk":false,"focus":"wide"});
    s.say("", "兄貴が継いでくれるんやったら、うちは引きます", {"talk":false,"focus":"wide"});
    s.say("悠介", "もう片方の人たちは？", {"talk":true,"focus":"lead"});
    s.say("登", "裏口に来とった。おんなじこと言いに", {"talk":true,"focus":"yaku"});
    s.say("", "裏口にも一列、頭を下げた男たち。", {"talk":false,"focus":"wide"});
    s.say("", "ガラスケースの前に戻る。", {"talk":false,"focus":"wide"});
    s.say("登", "どっちも俺が若頭の頃に面倒見とった連中や。俺が断ったら、明日にもあいつら同士で殺し合いや", {"talk":true,"focus":"yaku"});
    s.say("", "登が工房の脇に残っている料理見本のケースを指す。", {"talk":false,"focus":"wide"});
    s.say("", "調べると、色あせた焼き飯の横に、手書きの札が立っている。", {"talk":false,"focus":"wide"});
    s.say("", "本日休業", {"talk":false,"focus":"wide"});
    s.say("登", "俺が跡目を継いだ日に、ここに『閉店』て貼ったんや。ほんなら直美の奴、勝手に書き直しよって", {"talk":true,"focus":"yaku"});
    s.say("登", "……えらい長い一日になってもうたなあ", {"talk":true,"focus":"yaku"});
    s.record("diner");
    s.choice("工房の裏口", [["直美に声を掛ける",null,null]]);
    s.say("直美", "ちょうどよかった。そこの二台、外に出してくれる？", {"talk":true,"focus":"partner"});
    s.choice("引き戸の前", [["自転車をどける",null,null]]);
    s.move(590, {"sound":"wood","place":"工房の奥　厨房"});
    s.say("直美", "あなた、ついでに鍋、焼いといて", {"talk":true,"focus":"partner"});
    s.say("登", "こないだもやったやろ", {"talk":true,"focus":"yaku"});
    s.say("直美", "ひと月も前よ", {"talk":true,"focus":"partner"});
    s.move(580, {"sound":"fire"});
    s.say("直美", "……ほらね。あの人、鍋のこと言うと帰ってこられるの", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":5,"title":"倉庫街・海沿い","loc":"倉庫街　海沿い","map":"m2","actors":"H,357,381 door,509,304 chain,393,165,393,330 guy,664,381 yaku,771,371,112 pin,391,135","cue":["鎖を引く","登が松を連れ出すまで鉄扉を支える"],"stage":"3.5","history":{"removed":[6,8,13,20],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["yaku",1040,366],["guy",null]]}});
    s.say("", "ひなた湯の卓球台に登が来ない。", {"talk":false,"focus":"wide"});
    s.say("", "組の前で榊が電話を切る。", {"talk":false,"focus":"wide"});
    s.say("", "揉めている相手に松をさらわれた。", {"talk":false,"focus":"wide"});
    s.say("", "登は「一人で来い」と言われ、もう出たという。", {"talk":false,"focus":"wide"});
    s.say("", "倉庫街で追いつく。", {"talk":false,"focus":"wide","direction":{"move":[["yaku",757,365]]}});
    s.say("登", "一人で来い言われとるんや", {"talk":true,"focus":"yaku"});
    s.say("悠介", "じゃ、僕が松さんを連れて帰ります。帰りは三人で", {"talk":true,"focus":"lead"});
    s.say("", "海沿いの倉庫を抜け、二人で見張りを倒す。", {"talk":false,"focus":"wide"});
    s.say("", "一番奥から松の返事がする。", {"talk":false,"focus":"wide"});
    s.say("", "扉の横の鎖を引いている間だけ、鉄扉が持ち上がる。", {"talk":false,"focus":"wide"});
    s.choice("登が松を連れ出すまで鉄扉を支える", [["鎖を引く"]]);
    s.move(790, {"focus":"wide","sound":"metal","move":[["door",509,172],["yaku",640,389],["guy",497,390]],"flash":false});
    s.say("", "悠介が鎖を引くと登が中へ入り、松を連れて戻ってくる。", {"talk":false,"focus":"wide"});
    s.record("matsu");
    s.say("", "帰り道、松を迎えの車に乗せてから、二人で屋台に寄る。", {"talk":false,"focus":"wide"});
    s.say("", "登が小さな盃を悠介の前に置く。", {"talk":false,"focus":"wide"});
    s.say("登", "どうや。俺と兄弟にならんか", {"talk":true,"focus":"yaku"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":6,"title":"屋台・兄弟盃","loc":"屋台　兄弟盃","map":"A0.n","actors":"H,379,389 yaku,579,380,118 o14,476,370,46","stage":"3.6","history":{"removed":[1,3,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "僕、ヤクザになるつもりは……", {"talk":true,"focus":"lead"});
    s.say("登", "誰がヤクザになれ言うた。俺とお前の話や", {"talk":true,"focus":"yaku"});
    s.say("", "悠介が受けた盃を飲み、登に返す。", {"talk":false,"focus":"wide"});
    s.say("", "登も飲む。", {"talk":false,"focus":"wide"});
    s.say("登", "ほな兄弟。明日こそ、あのサーブの取り方教えてくれや", {"talk":true,"focus":"yaku"});
    s.record("brothers");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":7,"title":"１号棟・夜回り","loc":"１号棟　夜回り","map":"bld.n","actors":"P,281,383,127 yaku-,167,338,117 zom*,672,394,154","cue":["!噛みつく男/噛みつき","男"],"stage":"3.7","history":{"removed":[20,28,30,32,34],"dropped":[3,5,6,8,9]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "夜間に人が襲われる事件が三晩続く。", {"talk":false,"focus":"wide"});
    s.say("", "１号棟の階段で男が住人の腕に噛みつこうとしている。", {"talk":false,"focus":"wide"});
    s.battle({"id":"3.7","foes":[["zom","噛みつく男",60,7,"噛みつき"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"zom","music":"town","takeDown":true});
    s.say("", "男を押さえると、助けた住人のほうが悲鳴を上げる。", {"talk":false,"focus":"wide"});
    s.say("", "嘘だろ。俺、先週この人の葬式に行ってきたんだぞ！", {"talk":false,"focus":"wide"});
    s.say("", "駆け下りてきた妻が男の名を呼ぶと、男は一度、いつもの調子で「おう」と返事をする。", {"talk":false,"focus":"wide"});
    s.say("", "妻が差し出した手に、歯をむく。", {"talk":false,"focus":"wide"});
    s.say("妻", "昨日まではちゃんと二人でご飯を食べてたんです。……私のことも、分かってたんですよ", {"talk":true,"focus":"wide"});
    s.say("", "通夜の晩に「もう一度ご主人と暮らせる」と持ちかけられ、死蝋会（しろうかい）から買ったゾンビ薬。", {"talk":false,"focus":"wide"});
    s.say("", "葬儀のあとに使うと、夫は火葬場へ向かう車の中で起き上がった。", {"talk":false,"focus":"wide"});
    s.say("", "名刺の裏には「お困りの際は引き取りに伺います」。", {"talk":false,"focus":"wide"});
    s.say("", "妻が震える手で番号を押す。", {"talk":false,"focus":"wide"});
    s.say("", "男を見張る間に悠介が名刺の写真を送ると、登がすぐに駆けつける。", {"talk":false,"focus":"wide"});
    s.say("登", "……あのアホ。とうとう外に売りよったんか", {"talk":true,"focus":"yaku"});
    s.say("", "登が悠介を階段の踊り場へ呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("登", "何年か前にな。俺が堤組を継いで、しばらく経った頃や。今度は本家の会長が、ぽっくり逝ってもうてな", {"talk":true,"focus":"yaku"});
    s.say("登", "うちも死蝋会も、その人の傘下や。次の会長は俺や言う連中と、死蝋会の組長、犬養修二を推す連中で、", {"talk":true,"focus":"yaku"});
    s.say("登", "今にもドンパチや", {"talk":true,"focus":"yaku"});
    s.say("登", "俺と犬養は兄弟分やぞ。二人してやめえ言うてんのに、誰も聞きよらん。あいつらを黙らせられるんは、", {"talk":true,"focus":"yaku"});
    s.say("登", "親父一人やった", {"talk":true,"focus":"yaku"});
    s.say("悠介", "……それで、この薬を？", {"talk":true,"focus":"lead"});
    s.say("登", "おう。犬養と俺で、会長を生き返らせたんや", {"talk":true,"focus":"yaku"});
    s.say("悠介", "その会長さんも、人を襲ったりするんですか", {"talk":true,"focus":"lead"});
    s.say("登", "腹いっぱい肉食わせときゃ大人しい。犬養が毎日、豚一頭入れとる言うてたわ", {"talk":true,"focus":"yaku"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":8,"title":"回収車の後","loc":"回収車の後","map":"m39.n","actors":"van!,650,352,170 H,252,365 yaku-,368,396,118","cue":["追う","川を越えた白い車を追う"],"stage":"3.8","history":{"removed":[2,9,15,18],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "引き取りの電話を入れた妻が、化粧を直して別の服に着替えている。", {"talk":false,"focus":"wide"});
    s.say("悠介", "あれ、奥さんも行かれるんですか", {"talk":true,"focus":"lead"});
    s.say("妻", "ええ。向こうで家族の話を聞くからって。上の階のお嫁さんも、一緒に行ったそうですよ", {"talk":true,"focus":"wide"});
    s.say("", "上階では弟が、義姉は兄を送っていったきり三日も帰らない、と言う。", {"talk":false,"focus":"wide"});
    s.say("", "もう一軒の娘は、母の迎えに付き添った父を捜してすでに警察に届けていた。", {"talk":false,"focus":"wide"});
    s.say("", "二人の携帯はつながらない。", {"talk":false,"focus":"wide"});
    s.say("", "戻ってきた悠介の前で、妻が後部座席に乗り込もうとしている。", {"talk":false,"focus":"wide"});
    s.say("登", "奥さん、悪い。ちょっとだけ、この子の話聞いたってくれへんか", {"talk":true,"focus":"yaku"});
    s.say("", "付き添った二人の話を聞くと、妻が車を降りる。", {"talk":false,"focus":"wide"});
    s.say("", "回収係は登の顔を見て、無理に連れていくのを諦める。", {"talk":false,"focus":"wide"});
    s.say("", "澪に妻を頼み、回収車の番号を警察に知らせる。", {"talk":false,"focus":"wide"});
    s.say("", "回収車の後を追う。", {"talk":false,"focus":"wide"});
    s.choice("川を越えた白い車を追う", [["追う"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["van",824,235]],"flash":false});
    s.say("登", "……この先、親父んちしかないで", {"talk":true,"focus":"yaku"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":9,"title":"屋敷の地下・牢","loc":"屋敷の地下　牢","map":"m64","actors":"W,267,333 guy,195,371 door,346,334 H-,442,358 yaku,726,390,115 tech^,630,376","cue":["牢を開ける","反対の牢から二人が呼んでいる。"],"stage":"3.9","history":{"removed":[13,20,24,31,33],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "悠介が警察に居場所を伝える。", {"talk":false,"focus":"wide"});
    s.say("", "裏門の守衛は登に一礼して通す。", {"talk":false,"focus":"wide"});
    s.say("", "地下では回収車から降ろされた死者が鉄格子の中へ押し込まれる。", {"talk":false,"focus":"wide"});
    s.say("", "反対の牢から呼ばれる。", {"talk":false,"focus":"wide"});
    s.say("", "用務員さん！ ここ！ 上の階の……", {"talk":false,"focus":"wide"});
    s.say("", "隣にはもう一軒の父親がいる。", {"talk":false,"focus":"wide"});
    s.say("", "二人とも歩ける。", {"talk":false,"focus":"wide"});
    s.say("", "さらに奥では組員が、両手を縛られた別の男を連れていく。", {"talk":false,"focus":"wide"});
    s.say("組員", "会長、お食事です", {"talk":true,"focus":"wide"});
    s.say("", "悲鳴。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が戸を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "登が駆け寄ると老人がこちらを向く。", {"talk":false,"focus":"wide"});
    s.say("登", "……親父？", {"talk":true,"focus":"yaku"});
    s.say("会長", "おお、登か。久しぶりやなあ", {"talk":true,"focus":"big"});
    s.say("", "会長は座布団を一枚、隣へ引き寄せる。", {"talk":false,"focus":"wide"});
    s.say("会長", "お前も食うか？", {"talk":true,"focus":"big"});
    s.say("", "登は止まったまま。", {"talk":false,"focus":"wide"});
    s.say("", "倒れた男のところに「……助けて」。", {"talk":false,"focus":"wide"});
    s.say("悠介", "登さん、この人、生きてます！", {"talk":true,"focus":"lead"});
    s.choice("倒れている男にまだ息がある。", [["引き離す",null,null]]);
    s.say("", "登が男を抱え上げた。同行 負傷者一人", {"talk":false,"focus":"wide"});
    s.choice("反対の牢から二人が呼んでいる。", [["牢を開ける"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["door",490,136]],"flash":false});
    s.choice("二人が続いた。", [["戸を閉める",null,null]]);
    s.battle({"id":"3.9.rearGuard","foes":[["suit","見張り"]],"flags":{"rescued":3}});
    s.say("", "救急隊に三人を引き渡した。", {"talk":false,"focus":"wide"});
    s.say("担架の男", "奥にも、もう一部屋ある。俺が戸を叩くと、向こうからも返ってきたんだ", {"talk":true,"focus":"wide"});
    s.say("悠介", "どこへ行くんですか", {"talk":true,"focus":"lead"});
    s.say("登", "犬養んとこや", {"talk":true,"focus":"yaku"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":10,"title":"死蝋会事務所","loc":"死蝋会事務所","map":"m3","actors":"H,228,373 yaku-,363,360,126 suit,655,358,118","stage":"3.10","history":{"removed":[1,7,9,11,14,16,18,20,22,29,31,33],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("犬養", "おう、兄弟。珍しいな、こんなとこまで", {"talk":true,"focus":"suit"});
    s.say("", "登がいきなり犬養を殴り飛ばす。", {"talk":false,"focus":"wide"});
    s.say("", "応接机の上の灰皿が跳ねる。", {"talk":false,"focus":"wide"});
    s.say("", "犬養が床から登を見上げる。", {"talk":false,"focus":"wide"});
    s.say("犬養", "……なんや、いきなり", {"talk":true,"focus":"suit"});
    s.say("登", "親父に何食わせとんねん", {"talk":true,"focus":"yaku"});
    s.say("犬養", "…………", {"talk":true,"focus":"suit"});
    s.say("登", "豚肉いうとったやんけ！！", {"talk":true,"focus":"yaku"});
    s.say("", "犬養は立とうとして、ソファの縁に腰を落とす。", {"talk":false,"focus":"wide"});
    s.say("犬養", "最初は豚でよかったんや。……だんだん、口つけんようになってな", {"talk":true,"focus":"suit"});
    s.say("登", "それでよその人間さらうて来たんか、お前！", {"talk":true,"focus":"yaku"});
    s.say("犬養", "俺かて何遍も、もう勘弁してくれ言うたわ", {"talk":true,"focus":"suit"});
    s.say("登", "ほんならなんでや！", {"talk":true,"focus":"yaku"});
    s.say("犬養", "……妹や", {"talk":true,"focus":"suit"});
    s.say("", "登の手が止まる。", {"talk":false,"focus":"wide"});
    s.say("犬養", "こないだ、あいつが親父に茶ぁ持っていってな。帰ったあとで親父が言いよった。次、", {"talk":true,"focus":"suit"});
    s.say("犬養", "用意できひんかったら、今の子でええわ、って", {"talk":true,"focus":"suit"});
    s.say("犬養", "俺、妹を食われる思うたら、もう……", {"talk":true,"focus":"suit"});
    s.say("", "応接間の登と悠介が並んで聞いている。", {"talk":false,"focus":"wide"});
    s.say("登", "……あいつ、まだ俺のこと、のぼる兄ちゃんて呼びよんねんぞ", {"talk":true,"focus":"yaku"});
    s.say("犬養", "すまん……兄弟、すまん……", {"talk":true,"focus":"suit"});
    s.say("登", "なんで俺に相談せえへんかったんや", {"talk":true,"focus":"yaku"});
    s.say("", "悠介の前で、登が犬養の腕を引いて立たせる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":11,"title":"兄弟盃の屋台","loc":"兄弟盃の屋台","map":"A0.d","actors":"H,338,377 yaku,593,391,124","stage":"3.11","history":{"removed":[4,6,16,18,24,26,28],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "その晩、兄弟盃の屋台。", {"talk":false,"focus":"wide"});
    s.say("", "登の隣に座っても返事がない。", {"talk":false,"focus":"wide"});
    s.say("", "目の前の皿から湯気が消える。", {"talk":false,"focus":"wide"});
    s.say("悠介", "会長とは、いつからですか", {"talk":true,"focus":"lead"});
    s.say("登", "俺な、ガキの頃、よう万引きしとったんや。ある日とうとう捕まって、店の親父にしばかれとったとこを、", {"talk":true,"focus":"yaku"});
    s.say("登", "あの人に助けてもろてな", {"talk":true,"focus":"yaku"});
    s.say("", "飯食わせてもろて、寝床もろて。……まあ、ろくな大人にはならんかったけどな", {"talk":false,"focus":"wide"});
    s.say("", "「初めて飯食わしてくれた日も、ああやってな。座布団、隣に引いてくれてん」。", {"talk":false,"focus":"wide"});
    s.say("", "食事部屋で会長が隣に一枚、座布団を引いたところだけが戻る。", {"talk":false,"focus":"wide"});
    s.say("会長", "お前も食うか？", {"talk":true,"focus":"big"});
    s.say("", "すぐに屋台で皿を下げる音。", {"talk":false,"focus":"wide"});
    s.say("", "屋台の親父が冷めた皿を鍋のそばへ下げる。", {"talk":false,"focus":"wide"});
    s.say("登", "兄弟。俺、親父を殺すわ", {"talk":true,"focus":"yaku"});
    s.say("悠介", "……はい", {"talk":true,"focus":"lead"});
    s.say("登", "俺らが生き返らせたんや。俺らが始末せなあかん", {"talk":true,"focus":"yaku"});
    s.say("", "翌日。", {"talk":false,"focus":"wide"});
    s.say("", "犬養は黙って聞き終えてから、自分が会長の側近を遠ざけ、地下の大広間まで案内すると申し出る。", {"talk":false,"focus":"wide"});
    s.say("犬養", "俺もやる。お前一人に親殺しなんぞさせられるかい", {"talk":true,"focus":"suit"});
    s.say("犬養", "急ぐで。今夜、奥の部屋も空にする言うとる", {"talk":true,"focus":"suit"});
    s.say("悠介", "登さん、僕を裏門から入れてください。奥の部屋、まだ人がいます", {"talk":true,"focus":"lead"});
    s.say("登", "警察には？", {"talk":true,"focus":"yaku"});
    s.say("悠介", "場所は話しました。表に来てくれるそうです。僕、中から開けます", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":12,"title":"地下大広間","loc":"地下大広間","map":"m6","actors":"P,265,379,120 yaku-,157,328,118 zom,580,362,136 zom,738,414,131 suit,821,234,90","cue":["!ゾンビの群れ/つかみかかり","左のゾンビ"],"stage":"3.12","history":{"removed":[2,5,8,12,17,19,21,24,26,36],"dropped":[20,22,23,25,26]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(580, {"place":"約束の夜　裏門","sound":"metal"});
    s.say("登", "こっちや。奥の戸、開けたってくれ", {"talk":true,"focus":"yaku"});
    s.choice("奥の部屋", [["掛け金を外す",null,null]]);
    s.say("悠介", "このまま表へ。警察がいます", {"talk":true,"focus":"lead"});
    s.choice("二人が裏門を出た", [["大広間へ",null,null]]);
    s.say("犬養", "上の連中、どかしてくる", {"talk":true,"focus":"suit"});
    s.say("", "大広間には誰もいない。", {"talk":false,"focus":"wide"});
    s.say("", "背後で鉄扉が落ちる。", {"talk":false,"focus":"wide"});
    s.say("登", "……犬養？", {"talk":true,"focus":"yaku"});
    s.say("", "大広間の四方の戸が開く。", {"talk":false,"focus":"wide"});
    s.say("", "地下で見た回収車と同じ、死蝋会の紋を付けた檻。", {"talk":false,"focus":"wide"});
    s.say("", "中から一斉に死人が出てくる。", {"talk":false,"focus":"wide"});
    s.say("犬養", "すまんなあ、兄弟", {"talk":true,"focus":"suit"});
    s.say("登", "お前……妹は……", {"talk":true,"focus":"yaku"});
    s.say("犬養", "妹？", {"talk":true,"focus":"suit"});
    s.say("犬養", "あいつ、今、旦那とハワイ行っとるわ", {"talk":true,"focus":"suit"});
    s.say("登", "…………", {"talk":true,"focus":"yaku"});
    s.say("犬養", "親父が人間食うようになってから、俺の頼みは何でも聞いてくれるんやぞ。なんで俺が殺さなあかんねん", {"talk":true,"focus":"suit"});
    s.say("", "ほんで今晩、俺が親殺しを止めた。お前、これで次の会長、どっちやと思う？", {"talk":false,"focus":"wide"});
    s.battle({"id":"3.12","foes":[["zom","ゾンビの群れＡ",36,7,"つかみかかり"],["zom","ゾンビの群れＢ",36,7,"つかみかかり"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"zom","music":"town","takeDown":true});
    s.say("登", "兄弟、左や！ あの戸の向こう、外へ抜けとる！", {"talk":true,"focus":"yaku"});
    s.say("", "左の通路を塞ぐ大男を二人で倒す。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が先に敷居をまたぐ。", {"talk":false,"focus":"wide"});
    s.say("", "回廊から一発。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が崩れ落ちる。", {"talk":false,"focus":"wide","direction":{"pose":{"P":"fall"}}});
    s.say("", "犬養の手に拳銃。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":13,"title":"地下通路・出口","loc":"地下通路　出口","map":"m13","actors":"yaku-,313,367,124 door,498,344 chain,396,136,381,314 H-,644,382","stage":"3.13","history":{"removed":[6,11,13,15,20],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "登が悠介を抱き起こす。", {"talk":false,"focus":"wide"});
    s.say("", "銃声を聞きつけた死人が背後に迫る。", {"talk":false,"focus":"wide"});
    s.say("", "登が振り払った一体が、その腕に食いつく。", {"talk":false,"focus":"wide"});
    s.say("", "突き当たりに、松を助けた倉庫と同じ手鎖の鉄扉。", {"talk":false,"focus":"wide"});
    s.say("", "登が鎖を引き、悠介を先に通す。", {"talk":false,"focus":"wide"});
    s.say("悠介", "代わります。登さん、こっちに……", {"talk":true,"focus":"lead"});
    s.say("", "外側には鎖がない。", {"talk":false,"focus":"wide"});
    s.say("", "登の背後から死人が押し寄せる。", {"talk":false,"focus":"wide"});
    s.say("", "登は噛まれた腕で鎖を巻き取っている。", {"talk":false,"focus":"wide"});
    s.say("登", "俺はもうあかんわ", {"talk":true,"focus":"yaku"});
    s.say("悠介", "まだ……！", {"talk":true,"focus":"lead"});
    s.say("登", "お前まで死んだら、誰が直美に教えたんねん", {"talk":true,"focus":"yaku"});
    s.say("", "一体を蹴り返す。", {"talk":false,"focus":"wide"});
    s.say("", "登が一度だけこちらを向く。", {"talk":false,"focus":"wide"});
    s.say("登", "直美を頼んだ、兄弟", {"talk":true,"focus":"yaku"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",790,389],["door",498,374]],"flash":false});
    s.say("", "鉄扉が落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "扉を調べると、向こうからまだ登の怒鳴り声と、何かがひっくり返る音がする。", {"talk":false,"focus":"wide"});
    s.say("", "やがて静かになる。", {"talk":false,"focus":"wide"});
    s.say("", "夜の団地。", {"talk":false,"focus":"wide"});
    s.say("", "歩くたびに足が遅くなる。", {"talk":false,"focus":"wide"});
    s.say("", "１号棟の二階、201号室の窓にまだ明かりがついている。", {"talk":false,"focus":"wide"});
    s.say("", "呼び鈴を押す。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":14,"title":"１号棟２０１号室","loc":"１号棟２０１号室","map":"m38.n","actors":"H+,508,349 pin,605,237","cue":["呼び鈴を押す","直美の家までたどり着いた"],"stage":"3.14","history":{"removed":[1,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("直美", "はーい", {"talk":true,"focus":"partner"});
    s.say("", "戸が開く。", {"talk":false,"focus":"wide"});
    s.say("直美", "……えっ？", {"talk":true,"focus":"partner"});
    s.choice("直美の家までたどり着いた", [["呼び鈴を押す"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":15,"title":"堤組・封書","loc":"堤組　封書","map":"m3","actors":"F,212,372 H-,643,366 panel,465,180~破門状/堤組組長　堤_登/死蝋会会長 o21,462,367,88","cue":["確認","封書に書かれた会長の名を確かめる"],"stage":"3.15","history":{"removed":[2,7,11,23],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"pose":{"H":"sleep","F":"sleep"},"move":[["F",392,367,"F",110],["H",540,372,"H-",110]],"decor":"resting","place":"療養中"}});
    s.say("", "悠介が起きようとすると、布団のそばで眠っていた直美が目を覚ます。", {"talk":false,"focus":"wide","direction":{"pose":{"H":"wake","F":"wake"}}});
    s.say("直美", "あ……よかった。気がついたんですね。お水、飲めます？", {"talk":true,"focus":"partner"});
    s.say("", "コップを両手で支えてくれる。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が飲み終わるのを待つ。", {"talk":false,"focus":"wide"});
    s.say("直美", "……あの、主人は？", {"talk":true,"focus":"partner"});
    s.say("悠介", "登さん、僕を外に出して……", {"talk":true,"focus":"lead"});
    s.say("", "呼び鈴。", {"talk":false,"focus":"wide"});
    s.say("", "玄関に榊が立っている。", {"talk":false,"focus":"wide"});
    s.say("直美", "榊さん。主人は？", {"talk":true,"focus":"partner"});
    s.say("榊", "……姐さん。事務所まで、お越しいただけますか", {"talk":true,"focus":"wide"});
    s.say("", "堤組。", {"talk":false,"focus":"wide","direction":{"move":[["F",244,372],["H",665,366]],"decor":"hall","map":"m3","place":"堤組　座敷"}});
    s.say("", "最初の夜に鍋を囲んだ座敷。", {"talk":false,"focus":"wide"});
    s.say("", "登が座り直した場所に、白い布を掛けた遺体がある。", {"talk":false,"focus":"wide"});
    s.say("", "布をめくる。", {"talk":false,"focus":"wide"});
    s.say("", "肩から胸まで噛み傷。", {"talk":false,"focus":"wide"});
    s.say("榊", "今朝、御本家から……こちらも一緒に", {"talk":true,"focus":"wide","direction":{"decor":"letter","place":"堤組　封書"}});
    s.say("", "直美の手から紙が落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "> 破門状 > > 堤組組長", {"talk":false,"focus":"wide"});
    s.say("", "堤 登 > > 右の者、当会会長の殺害を企てしにつき、破門に処す。", {"talk":false,"focus":"wide"});
    s.choice("封書に書かれた会長の名を確かめる", [["確認"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "暗転。", {"talk":false,"focus":"wide"});
    s.say("", "読経が聞こえる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":16,"title":"堤組・告別式","loc":"堤組　告別式","map":"m4","actors":"mourning-,365,372,106 H-,509,377 suit,830,295","stage":"3.16","history":{"removed":[16,18,20,26,28,34,36,38,41,43,55,57,59,61,63],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "その日の夕刻。", {"talk":false,"focus":"wide"});
    s.say("", "堤組の座敷で、近しい人だけを呼んで執り行う葬式。", {"talk":false,"focus":"wide"});
    s.say("", "遺影の中の登が、歯を見せて笑っている。", {"talk":false,"focus":"wide"});
    s.say("", "入口に松が立っている。", {"talk":false,"focus":"wide"});
    s.say("", "看板を外した跡が壁に白く残っている。", {"talk":false,"focus":"wide"});
    s.say("松", "本家から、堤の葬式に顔出した奴は、そいつも破門やって。……誰が来たか聞かれても、俺、", {"talk":true,"focus":"wide"});
    s.say("松", "名前なんか覚えてませんから", {"talk":true,"focus":"wide"});
    s.say("", "松は受付の芳名帳を伏せる。", {"talk":false,"focus":"wide"});
    s.say("", "玄関に見覚えのある岡持ちが幾つも積まれている。", {"talk":false,"focus":"wide"});
    s.say("", "千春が割烹着のまま台所と座敷を往復している。", {"talk":false,"focus":"wide"});
    s.say("", "ひなた湯の澪が焼香に立つ。", {"talk":false,"focus":"wide"});
    s.say("", "後ろには作業着の男たち。", {"talk":false,"focus":"wide"});
    s.say("", "登に焼き飯を作ってもらった詰所の連中だ。", {"talk":false,"focus":"wide"});
    s.say("", "悠介も焼香を済ませ、末席へ下がろうとする。", {"talk":false,"focus":"wide"});
    s.say("", "喪主の直美が、隣の座布団を軽く叩く。", {"talk":false,"focus":"wide"});
    s.say("悠介", "そこ、ご親族の……", {"talk":true,"focus":"lead"});
    s.say("直美", "主人から電話があったんです。こないだ、夜中に。『お前に弟ができたぞ』って", {"talk":true,"focus":"partner"});
    s.say("直美", "だから、ここ。私のお隣です", {"talk":true,"focus":"partner"});
    s.say("", "悠介が直美の隣に座る。", {"talk":false,"focus":"wide"});
    s.say("", "松が、ひなた湯で使った登のラケットを二本、棺の脇に置いていく。", {"talk":false,"focus":"wide"});
    s.say("", "晃が迎えに来た実母と帰り、松が最後の弔問客を送っていく。", {"talk":false,"focus":"wide"});
    s.say("", "直美がラケットを一本、棺に納める。", {"talk":false,"focus":"wide"});
    s.say("悠介", "もう一本は、僕が持っていきます。……いつか、向こうに行くときに", {"talk":true,"focus":"lead"});
    s.say("直美", "そんなの、ずうっと先でいいんですよ", {"talk":true,"focus":"partner"});
    s.say("", "出棺前に人払いを頼む。", {"talk":false,"focus":"wide"});
    s.say("", "二人きりになる。", {"talk":false,"focus":"wide"});
    s.say("直美", "今朝から、みんな私に、主人がどうしてあんなことをしたんだろうって聞くんです。……", {"talk":true,"focus":"partner"});
    s.say("直美", "一緒にいらしたんでしょう。聞かせてください", {"talk":true,"focus":"partner"});
    s.say("悠介", "登さんと犬養さんが、会長を生き返らせたんです。僕も見ました。あの人が、生きてる人を食べてるところを", {"talk":true,"focus":"lead"});
    s.say("直美", "それで、主人は会長を……", {"talk":true,"focus":"partner"});
    s.say("悠介", "犬養さんは妹さんを食われるって言ってました。でも、僕らを閉じ込めてから、自分で笑って……妹は今、", {"talk":true,"focus":"lead"});
    s.say("悠介", "ハワイだって", {"talk":true,"focus":"lead"});
    s.say("直美", "主人、あなたを置いて逃げたりは、しませんでしたか", {"talk":true,"focus":"partner"});
    s.say("悠介", "……逆です", {"talk":true,"focus":"lead"});
    s.say("", "直美が顔を上げる。", {"talk":false,"focus":"wide"});
    s.say("悠介", "僕を外に出して、自分は中に残りました", {"talk":true,"focus":"lead"});
    s.say("", "手鎖の鳴る音。", {"talk":false,"focus":"wide"});
    s.say("", "地下の鉄扉が下りる直前、登だけが向こう側で鎖を引いていた一場面に戻る。", {"talk":false,"focus":"wide"});
    s.say("登", "直美を頼んだ、兄弟", {"talk":true,"focus":"yaku"});
    s.say("", "鎖の音が途切れ、喪主の隣に座る悠介へ戻る。", {"talk":false,"focus":"wide"});
    s.say("", "直美は棺の縁に手を掛け、ようやく声を上げて泣く。", {"talk":false,"focus":"wide"});
    s.say("", "何度も夫の名を呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は隣に座ったまま待つ。", {"talk":false,"focus":"wide"});
    s.say("", "やがて、直美が喪服の袖で眼鏡を拭く。", {"talk":false,"focus":"wide"});
    s.say("直美", "犬養さん、今も会長のお屋敷に？", {"talk":true,"focus":"partner"});
    s.say("悠介", "その後は、分かりません", {"talk":true,"focus":"lead"});
    s.say("直美", "そう。……じゃあ、榊さんに車を出してもらいましょう", {"talk":true,"focus":"partner"});
    s.say("悠介", "どこへ行くんですか", {"talk":true,"focus":"lead"});
    s.say("直美", "主人の仇を討ちに", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":17,"title":"斎場・座敷","loc":"斎場　座敷","map":"m4","actors":"coffin,744,263 P,367,392,126 mourning-,248,347,111 suit*,572,383,123 teen,790,403,117","cue":["!榊の手下/背後からの一撃","手下"],"stage":"3.17","history":{"removed":[5,22,24,34,36],"dropped":[24,26,27,29,30]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "悠介が廊下で声を掛けると、榊が黒服を二人連れてくる。", {"talk":false,"focus":"wide"});
    s.say("榊", "車でしたら、もう回してあります。あんたは病院まで送らせますわ", {"talk":true,"focus":"wide"});
    s.say("", "悠介が断るより早く、黒服が左右に立つ。", {"talk":false,"focus":"wide"});
    s.say("", "目の前で襖が閉まる。", {"talk":false,"focus":"wide"});
    s.say("直美", "榊さん。犬養さんの居場所、分かりますね", {"talk":true,"focus":"partner"});
    s.say("榊", "今夜は本家です。会長から跡目の内祝いに呼ばれまして。私もこれからご挨拶に", {"talk":true,"focus":"wide"});
    s.say("直美", "あなたも？", {"talk":true,"focus":"partner"});
    s.say("榊", "ええ。昨日のうちに犬養さんとは話ついてましたから。私が応援を出さんかったら、", {"talk":true,"focus":"wide"});
    s.say("榊", "堤は私がもらういうことで", {"talk":true,"focus":"wide"});
    s.say("直美", "……それで、あの人を迎えに行かなかったの", {"talk":true,"focus":"partner"});
    s.say("", "榊が直美の前に膝をつく。", {"talk":false,"focus":"wide"});
    s.say("榊", "姐さんも、いつまでも死んだ男のそばにおらんでもええでしょう", {"talk":true,"focus":"wide"});
    s.say("直美", "手をお放しなさい", {"talk":true,"focus":"partner"});
    s.say("榊", "親父のもんは、全部俺がいただくことになってましてね", {"talk":true,"focus":"wide"});
    s.say("", "榊が腕を掴んで引き寄せる。", {"talk":false,"focus":"wide"});
    s.say("", "廊下で悠介が黒服を振り切り、襖を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "目の前を榊が横切り、畳に叩きつけられる。", {"talk":false,"focus":"wide"});
    s.say("", "直美が眼鏡を外して、祭壇の脇に置く。", {"talk":false,"focus":"wide"});
    s.say("", "結い上げていた髪が腰まで落ちる。", {"talk":false,"focus":"wide"});
    s.say("直美", "誰の女に手ぇ出しとるんじゃ、この三下がァ！！", {"talk":true,"focus":"partner"});
    s.say("悠介", "……直美さん？", {"talk":true,"focus":"lead"});
    s.say("直美", "用務員さん。傷、開きますから、そこ、どいててくださいね", {"talk":true,"focus":"partner"});
    s.say("", "悠介が後ろから直美に飛びかかった一人を止める。", {"talk":false,"focus":"wide"});
    s.battle({"id":"3.17","foes":[["suit","榊の手下",60,7,"背後からの一撃"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"suit","music":"town","takeDown":true});
    s.say("悠介", "後ろは僕が見ます", {"talk":true,"focus":"lead"});
    s.say("直美", "……じゃあ、お願いします", {"talk":true,"focus":"partner"});
    s.say("", "榊の最後の突進を悠介が横から止め、直美が正面から蹴り飛ばす。", {"talk":false,"focus":"wide"});
    s.say("", "台の折れる音。", {"talk":false,"focus":"wide"});
    s.say("", "全員が止まる。", {"talk":false,"focus":"wide"});
    s.say("", "榊の背中が棺にぶつかった。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":18,"title":"斎場・棺の前","loc":"斎場　棺の前","map":"m4","actors":"coffin,485,328 yaku,491,281,127 mourning-,280,381,110 H,159,394 suit^,685,378","stage":"3.18","history":{"removed":[5,7,10,15,17,19,24,26,28,30,34,36],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","move":[["yaku",null]]});
    s.say("", "……痛ぇなあ", {"talk":false,"focus":"wide"});
    s.say("", "榊が声のした方を向いたまま二歩下がる。", {"talk":false,"focus":"wide"});
    s.say("", "誰や。人が寝とるとこに", {"talk":false,"focus":"wide"});
    s.say("榊", "お、お、お、おやじぃぃぃぃ！？", {"talk":true,"focus":"wide"});
    s.say("登", "榊ぃ", {"talk":true,"focus":"yaku"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["yaku",562,371,"yaku",127]],"flash":false});
    s.say("榊", "は、はいっ！", {"talk":true,"focus":"wide"});
    s.say("登", "お前、さっきから、うちの女房に何しとんねん", {"talk":true,"focus":"yaku"});
    s.say("榊", "……聞こえてたんですか", {"talk":true,"focus":"wide"});
    s.say("登", "お前の声だけ、よう通んねん", {"talk":true,"focus":"yaku"});
    s.say("", "榊が今度は廊下まで吹っ飛ぶ。", {"talk":false,"focus":"wide","direction":{"move":[["suit",1080,370]]}});
    s.say("直美", "……あなた？", {"talk":true,"focus":"partner"});
    s.say("登", "おう", {"talk":true,"focus":"yaku"});
    s.say("直美", "あなたぁっ！", {"talk":true,"focus":"partner"});
    s.say("", "直美が登の正面に駆け込む。", {"talk":false,"focus":"wide"});
    s.say("", "直美は登の胸に顔を埋めたままだ。", {"talk":false,"focus":"wide"});
    s.say("", "登が直美の肩越しに悠介を見つける。", {"talk":false,"focus":"wide"});
    s.say("登", "……おう、兄弟", {"talk":true,"focus":"yaku"});
    s.say("悠介", "登さん……", {"talk":true,"focus":"lead"});
    s.say("登", "お前、生きとったか！", {"talk":true,"focus":"yaku"});
    s.say("悠介", "……それ、こっちの台詞ですよ", {"talk":true,"focus":"lead"});
    s.say("", "登が手を伸ばし、悠介の肩も抱き寄せる。", {"talk":false,"focus":"wide"});
    s.say("", "傷に響いて悠介がうずくまる。", {"talk":false,"focus":"wide","direction":{"gesture":["H","crouch"]}});
    s.say("直美", "あなたっ、この人、撃たれてるの！", {"talk":true,"focus":"partner"});
    s.say("登", "おお、すまん。……すまん、兄弟。ほんまに、よう帰ってくれた", {"talk":true,"focus":"yaku"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":19,"title":"斎場・出発前","loc":"斎場　出発前","map":"m4","actors":"H,290,358 mourning-,412,398,109 yaku,610,354,117","stage":"3.19","history":{"removed":[4,10,12,14,18,20,22,24,26,28,32,34,41],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "松が廊下を駆けてくる。", {"talk":false,"focus":"wide"});
    s.say("", "榊をまたいだところで登と目が合う。", {"talk":false,"focus":"wide"});
    s.say("松", "……お焼香、もう一遍したほうがええですか", {"talk":true,"focus":"wide"});
    s.say("登", "お前、先にそいつ縛っとけ", {"talk":true,"focus":"yaku"});
    s.say("", "直美が登の襟を合わせようとする。", {"talk":false,"focus":"wide"});
    s.say("", "胸の傷が開いたままだ。", {"talk":false,"focus":"wide"});
    s.say("", "指を当てる。", {"talk":false,"focus":"wide"});
    s.say("", "しばらく待っても、鼓動がない。", {"talk":false,"focus":"wide"});
    s.say("悠介", "登さん、あのとき腕を噛まれましたよね。……誰か、登さんにあの薬を？", {"talk":true,"focus":"lead"});
    s.say("直美", "いいえ。帰ってきてからは、ずっと私がそばにいました", {"talk":true,"focus":"partner"});
    s.say("登", "薬を使うた親父と、同じや。……俺は噛まれただけやのにな", {"talk":true,"focus":"yaku"});
    s.say("", "登は腕を曲げ伸ばしする。", {"talk":false,"focus":"wide"});
    s.say("", "直美は一度その手を握り、離す。", {"talk":false,"focus":"wide"});
    s.say("直美", "犬養さん、今夜は本家ですって。会長と跡目のお祝いをするそうです。榊さんも、あの人と組んでました", {"talk":true,"focus":"partner"});
    s.say("登", "あいつ、昨日、俺が出てく時に『ご武運を』言いよったぞ", {"talk":true,"focus":"yaku"});
    s.say("直美", "私ね、あなたの仇を討ちに行こうと思ってたんですよ", {"talk":true,"focus":"partner"});
    s.say("登", "おう。じゃあ俺も行くわ", {"talk":true,"focus":"yaku"});
    s.say("直美", "え？", {"talk":true,"focus":"partner"});
    s.say("登", "俺を殺したんやぞ。俺が行かんでどうすんねん", {"talk":true,"focus":"yaku"});
    s.say("", "登は棺のそばに転がっていた守り刀を拾い、白装束の懐へ入れる。", {"talk":false,"focus":"wide"});
    s.say("", "直美も祭壇の脇に置いた眼鏡を取り、立ち上がる。", {"talk":false,"focus":"wide"});
    s.say("登", "兄弟。もういっぺん、付き合うてくれるか", {"talk":true,"focus":"yaku"});
    s.say("悠介", "今度は、三人で帰りましょう", {"talk":true,"focus":"lead"});
    s.say("", "松に榊たちを警察へ引き渡してから、本家の門まで応援に来てほしいと頼む。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は澪に、回収車を団地に入れず、行方の分からない家族がほかにもいたら連絡してほしいと伝える。", {"talk":false,"focus":"wide"});
    s.say("", "玄関。", {"talk":false,"focus":"wide"});
    s.say("", "松が一人で靴を探している。", {"talk":false,"focus":"wide"});
    s.say("松", "親父の靴……あっ、棺に入れてもうた", {"talk":true,"focus":"wide"});
    s.say("登", "ほな取ってこい！", {"talk":true,"focus":"yaku"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":20,"title":"屋敷・庭園","loc":"屋敷　庭園","map":"m7.n","actors":"H,310,362 mourning-,191,386 yaku-,406,407,107 W-,619,347 o25!,518,365,54","cue":["受け取る","給仕から配膳口の鍵を受け取る"],"stage":"3.20","history":{"removed":[5,18,23,25],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "門前に黒塗りの車が並んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "白装束の登と喪服の直美が並んで歩いていく。", {"talk":false,"focus":"wide"});
    s.say("", "遅れて悠介が門をくぐる。", {"talk":false,"focus":"wide"});
    s.say("門番", "本日はどちら様の……", {"talk":true,"focus":"wide"});
    s.say("登", "堤や。犬養に御祝儀持ってきた", {"talk":true,"focus":"yaku"});
    s.say("門番", "堤の……どなたで？", {"talk":true,"focus":"wide"});
    s.say("登", "死んだほうや", {"talk":true,"focus":"yaku"});
    s.say("", "正門の組員を倒す。", {"talk":false,"focus":"wide"});
    s.say("", "庭園の石橋を渡ると、鎖を引きずったゾンビ犬が池の両側から来る。", {"talk":false,"focus":"wide"});
    s.say("", "登の足元を素通りして、悠介と直美ばかり狙う。", {"talk":false,"focus":"wide"});
    s.say("登", "俺、犬にまで死んどる思われてんのか", {"talk":true,"focus":"yaku"});
    s.say("", "犬を退けて大広間に入る。", {"talk":false,"focus":"wide"});
    s.say("", "内祝いの膳が並び、屏風の向こうで給仕がゾンビになった組員たちに囲まれている。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が一体を引きつけ、直美が別の一体の腕を受け流す。", {"talk":false,"focus":"wide"});
    s.say("", "登が給仕と群れの間に入る。", {"talk":false,"focus":"wide"});
    s.say("給仕", "下で人が暴れだして、運んでた連中が逃げちゃって……。私、鍵を預かったままで", {"talk":true,"focus":"wide"});
    s.choice("給仕から配膳口の鍵を受け取る", [["受け取る"]]);
    s.move(460, {"focus":"wide","sound":"metal","flash":false});
    s.say("", "差し出された手の甲に血がにじんでいる。", {"talk":false,"focus":"wide"});
    s.say("", "登が膳をまたいで、その手に顔を近づける。", {"talk":false,"focus":"wide"});
    s.say("直美", "……あなた？", {"talk":true,"focus":"partner"});
    s.say("登", "……ああ。兄弟、鍵もろてくれ", {"talk":true,"focus":"yaku"});
    s.say("", "直美は給仕に布を巻き、門に着いた松たちに出口で引き渡す。", {"talk":false,"focus":"wide"});
    s.say("松", "榊は警察に渡しました。外は任せてください", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":21,"title":"地下牢・鉄扉","loc":"地下牢　鉄扉","map":"m64","actors":"H,371,380 chain,414,137,405,335 door,484,326 yaku,603,363,113 mourning,720,345","stage":"3.21","history":{"removed":[11,18,20,36,38,40],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["H",367,422]]}});
    s.say("", "配膳口の鍵で地下へ降りる。", {"talk":false,"focus":"wide"});
    s.say("", "保管室に団地の遺族が見せたものと同じ薬が何箱もある。", {"talk":false,"focus":"wide"});
    s.say("", "回収先の名簿には悠介たちが助けた三人のほかに、今日の日付で二人。", {"talk":false,"focus":"wide"});
    s.say("", "澪から電話。", {"talk":false,"focus":"wide"});
    s.say("", "昨夜の騒ぎのあとも、別の車で二人が連れていかれている。", {"talk":false,"focus":"wide"});
    s.say("", "名前が合う。", {"talk":false,"focus":"wide"});
    s.say("", "牢を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "中の一人が立ち上がれない。", {"talk":false,"focus":"wide"});
    s.say("", "登が背負おうと近づく。", {"talk":false,"focus":"wide"});
    s.say("", "男が怯えて、壁際まで下がる。", {"talk":false,"focus":"wide"});
    s.say("登", "……せやな。俺、この格好やもんな", {"talk":true,"focus":"yaku"});
    s.say("", "男の膝から血が出ている。", {"talk":false,"focus":"wide"});
    s.say("", "登のほうから離れる。", {"talk":false,"focus":"wide"});
    s.say("登", "直美。悪い。お前が背負うたってくれるか", {"talk":true,"focus":"yaku"});
    s.say("", "出口には昨夜の鉄扉。", {"talk":false,"focus":"wide"});
    s.say("", "登が手鎖に手を伸ばすより早く、悠介が握る。", {"talk":false,"focus":"wide"});
    s.say("悠介", "今日は僕が持ちます。登さん、こっちにいてください", {"talk":true,"focus":"lead"});
    s.move(790, {"focus":"wide","sound":"metal","move":[["door",484,171],["yaku",238,279],["mourning",535,385]],"flash":false});
    s.say("", "悠介が鉄扉を二度叩く。", {"talk":false,"focus":"wide"});
    s.say("", "外からも、二度。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が鎖を引く。", {"talk":false,"focus":"wide"});
    s.say("", "戸の下から松の靴が見える。", {"talk":false,"focus":"wide"});
    s.say("", "直美が一人を背負い、もう一人がその後ろを通る。", {"talk":false,"focus":"wide"});
    s.say("", "松たちが二人を受け取る。", {"talk":false,"focus":"wide"});
    s.say("", "直美が内側へ戻る。", {"talk":false,"focus":"wide","direction":{"move":[["mourning",644,382]]}});
    s.say("", "悠介が手を離す。", {"talk":false,"focus":"wide"});
    s.say("", "鉄扉が落ちる。", {"talk":false,"focus":"wide","direction":{"move":[["door",484,326]]}});
    s.say("", "今度は三人とも同じ側にいる。", {"talk":false,"focus":"wide"});
    s.say("松の声", "兄貴！ 二人とも救急車に乗りました！", {"talk":true,"focus":"wide"});
    s.say("", "悠介が松に、保管室の場所と残りの薬の確保を警察に伝えてくれるよう頼む。", {"talk":false,"focus":"wide"});
    s.say("", "帳場に残っていた組員から、犬養が会長を連れて奥座敷へ下がったと聞く。", {"talk":false,"focus":"wide"});
    s.say("", "階段の途中、登が直美を呼び止める。", {"talk":false,"focus":"wide"});
    s.say("登", "さっきの人、よう背負わんかった", {"talk":true,"focus":"yaku"});
    s.say("直美", "……ええ", {"talk":true,"focus":"partner"});
    s.say("登", "近くに寄ったら、俺、あの人に噛みついとったわ", {"talk":true,"focus":"yaku"});
    s.say("", "直美はしばらく階段の上で待つ。", {"talk":false,"focus":"wide"});
    s.say("", "登が追いついてから、二人並んで上がっていく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":22,"title":"奥座敷・祝い膳","loc":"奥座敷　祝い膳","map":"m3","actors":"P,359,399,128 mourning-,280,301,110 yaku-,157,368,122 suit*,661,380,136 zom,810,346,119","cue":["!犬養修二/発砲","犬養修二"],"stage":"3.22","history":{"removed":[5,7,9,11,15,22,24,26,31,43,45,51],"dropped":[24,26,27,29,30]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "金屏風の前に二つの席。", {"talk":false,"focus":"wide"});
    s.say("", "会長は箸を置いたまま。", {"talk":false,"focus":"wide"});
    s.say("", "犬養が傘下の組長たちに酒を注いでいる。", {"talk":false,"focus":"wide"});
    s.say("", "襖が開く。", {"talk":false,"focus":"wide"});
    s.say("犬養", "……登？", {"talk":true,"focus":"suit"});
    s.say("登", "よう、兄弟", {"talk":true,"focus":"yaku"});
    s.say("犬養", "なんでお前が生きてんねん！", {"talk":true,"focus":"suit"});
    s.say("登", "死んどるわ！！", {"talk":true,"focus":"yaku"});
    s.say("", "列席者が総立ちになる。", {"talk":false,"focus":"wide"});
    s.say("", "直美が末席から一人ずつ顔を見ていく。", {"talk":false,"focus":"wide"});
    s.say("直美", "叔父さん方。うちの人の葬式に来られへんいうのは、こちらがお忙しかったんですね", {"talk":true,"focus":"partner"});
    s.say("", "誰も目を合わせない。", {"talk":false,"focus":"wide"});
    s.say("", "直美が襖をもう一枚開ける。", {"talk":false,"focus":"wide"});
    s.say("直美", "お帰りは、あちらです", {"talk":true,"focus":"partner"});
    s.say("", "一人が頭を下げて出ていく。", {"talk":false,"focus":"wide"});
    s.say("", "犬養のそばには、生きていた頃の代紋をつけた用心棒だけが残る。", {"talk":false,"focus":"wide"});
    s.say("犬養", "お前も今に分かるわ。腹が減って、ほんまに辛うなったら、言え。いくらでも用意したる", {"talk":true,"focus":"suit"});
    s.say("登", "……お前、親父にもそう言うたんか", {"talk":true,"focus":"yaku"});
    s.say("犬養", "助かった言うて、泣いて喜んどったで。あの親父が、俺の手ぇ取って", {"talk":true,"focus":"suit"});
    s.say("", "登が拳を握る。", {"talk":false,"focus":"wide"});
    s.say("", "犬養の銃口が登から悠介へ移る。", {"talk":false,"focus":"wide"});
    s.say("犬養", "ほな、まずそいつから片づけよか", {"talk":true,"focus":"suit"});
    s.say("登", "二遍もやらすかい！", {"talk":true,"focus":"yaku"});
    s.battle({"id":"3.22","foes":[["suit","犬養修二",60,7,"発砲"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"suit","music":"town","takeDown":true});
    s.say("", "今度は登が割って入る。", {"talk":false,"focus":"wide"});
    s.say("", "直美が懐へ入り銃を畳に落とす。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が犬養の退路を塞ぐ。", {"talk":false,"focus":"wide"});
    s.say("犬養", "待て、姐さん。こいつもいっぺんは俺と一緒に親父を生き返らせたんや。あんた、そこんとこ聞いとるんか！", {"talk":true,"focus":"suit"});
    s.say("直美", "ええ。この人から、ちゃんと", {"talk":true,"focus":"partner"});
    s.say("", "直美が悠介のほうを一度見る。", {"talk":false,"focus":"wide"});
    s.say("直美", "それから先のことも、全部", {"talk":true,"focus":"partner"});
    s.say("", "直美の一撃で犬養が上座まで吹っ飛ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "倒れたまま、会長の膝にすがりつく。", {"talk":false,"focus":"wide"});
    s.say("犬養", "親父……俺や。修二や。助けてくれ……", {"talk":true,"focus":"suit"});
    s.say("会長", "遅かったなあ、修二。待ちくたびれたわ", {"talk":true,"focus":"big"});
    s.say("", "犬養の肩から力が抜ける。", {"talk":false,"focus":"wide"});
    s.say("会長", "今日は、お前か", {"talk":true,"focus":"big"});
    s.say("", "屏風が倒れる。", {"talk":false,"focus":"wide"});
    s.say("", "向こうから一度だけ犬養の声がする。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":23,"title":"庭園・会長戦","loc":"庭園　会長戦","map":"m7.n","actors":"P,249,402,127 mourning-,146,335,110 yaku-,486,331,114 big,670,399,239 ret,570,295,39","cue":["!死蝋会会長/握りつぶす","右手"],"game":"trial","trial":"chairman","stage":"3.23","history":{"removed":[8,11,19,21],"dropped":[14]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "金屏風の下から犬養の盃が転がってくる。", {"talk":false,"focus":"wide"});
    s.say("", "会長が立つ。", {"talk":false,"focus":"wide"});
    s.say("", "膳が次々にひっくり返る。", {"talk":false,"focus":"wide"});
    s.say("", "柱が一本倒れ、障子ごと縁側が庭に落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "何年も人を食い続けた身体が、やっと座敷から出てくる。", {"talk":false,"focus":"wide"});
    s.say("", "肩には破れた紋付が引っ掛かっている。", {"talk":false,"focus":"wide"});
    s.say("", "顔は、登が知っている人のままだ。", {"talk":false,"focus":"wide"});
    s.say("会長", "登。直美ちゃん来とるやないか。こっち座ってもらえ", {"talk":true,"focus":"big"});
    s.say("", "畳の上で大きな手が座布団を引く。", {"talk":false,"focus":"wide"});
    s.say("登", "……親父。もう、ええわ", {"talk":true,"focus":"yaku"});
    s.say("", "会長の手が直美へ伸びる。", {"talk":false,"focus":"wide"});
    s.say("", "登が飛び込む。", {"talk":false,"focus":"wide"});
    s.battle({"id":"3.23.chairman","foes":[["big","死蝋会会長"]],"flags":{"chairmanFree":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "登の正面が空く。", {"talk":false,"focus":"wide"});
    s.say("会長", "登ぅ。腹減ったなぁ", {"talk":true,"focus":"big"});
    s.say("登", "……せやなあ。俺もや", {"talk":true,"focus":"yaku"});
    s.say("登", "親父。遅うなって、すんまへんでした", {"talk":true,"focus":"yaku"});
    s.say("", "登が会長を仕留める。", {"talk":false,"focus":"wide"});
    s.say("", "会長の手が座布団から離れる。", {"talk":false,"focus":"wide"});
    s.say("", "登がそのそばに膝をつく。", {"talk":false,"focus":"wide"});
    s.say("", "直美が主人の隣に座る。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が倒れた柱の向こうから、二人のところへ戻ってくる。", {"talk":false,"focus":"wide"});
    s.say("", "東の空が白み始めている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":24,"title":"夜明けの庭","loc":"夜明けの庭","map":"m7","actors":"mourning-,308,375,114 yaku!,637,361,113","cue":["話す","飛び石を渡り、登の隣へ"],"route":["登のいる庭へ",["飛び石を渡る",25]],"stage":"3.24","history":{"removed":[7,10,15,17,19,25,27,29,31,35,37,41,44,46,54],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet","direction":{"move":[["H",150,393]]}});
    s.say("", "松から電話が入る。", {"talk":false,"focus":"wide"});
    s.say("", "最後の救急車が出た。", {"talk":false,"focus":"wide"});
    s.say("", "門の前で待っているという。", {"talk":false,"focus":"wide"});
    s.say("", "直美が草履を片方、飛び石の間から拾って履く。", {"talk":false,"focus":"wide"});
    s.choice("松が門の向こうで待っている。", [["悠介を門の外へ",null,null]]);
    s.move(560, {"move":[["H",-110,378]],"focus":"wide","sound":"wood"});
    s.choice("飛び石を渡り、登の隣へ", [["話す"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["mourning",542,364]],"flash":false});
    s.say("直美", "ねえ、あなた。お店の『本日休業』、もう外してもいいでしょう？", {"talk":true,"focus":"partner"});
    s.say("直美", "帰りましょう、あなた", {"talk":true,"focus":"partner"});
    s.say("", "返事がない。", {"talk":false,"focus":"wide"});
    s.say("", "直美がもう半歩近づく。", {"talk":false,"focus":"wide"});
    s.say("登", "直美。ちょっと離れてくれるか", {"talk":true,"focus":"yaku"});
    s.say("直美", "……どうしたんですか", {"talk":true,"focus":"partner"});
    s.say("登", "さっきからよ", {"talk":true,"focus":"yaku"});
    s.say("", "登が妻を見る。", {"talk":false,"focus":"wide"});
    s.say("登", "お前が、うまそうに見えてしょうがないんや", {"talk":true,"focus":"yaku"});
    s.say("", "直美の手がゆっくり下がる。", {"talk":false,"focus":"wide"});
    s.say("", "直美が棺の中に、夫の手に添えて入れたものだ。", {"talk":false,"focus":"wide"});
    s.say("直美", "……嫌です", {"talk":true,"focus":"partner"});
    s.say("登", "頼む", {"talk":true,"focus":"yaku"});
    s.say("直美", "嫌です。せっかく、帰ってきてくれたのに", {"talk":true,"focus":"partner"});
    s.say("登", "俺があの爺さんみたいになるとこ、お前、見たいか", {"talk":true,"focus":"yaku"});
    s.say("", "直美は目を伏せる。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が一歩寄る。", {"talk":false,"focus":"wide"});
    s.say("悠介", "登さん。僕が……", {"talk":true,"focus":"lead"});
    s.say("登", "兄弟", {"talk":true,"focus":"yaku"});
    s.say("", "悠介が止まる。", {"talk":false,"focus":"wide"});
    s.say("登", "あの晩、頼んだこと。まだ、頼んどいてええか", {"talk":true,"focus":"yaku"});
    s.say("悠介", "……はい", {"talk":true,"focus":"lead"});
    s.say("", "直美が短刀を受け取る。", {"talk":false,"focus":"wide"});
    s.say("直美", "用務員さん。少しだけ、二人にしていただけますか", {"talk":true,"focus":"partner"});
    s.say("悠介", "門のところにいます", {"talk":true,"focus":"lead"});
    s.say("", "悠介が庭を出る。", {"talk":false,"focus":"wide"});
    s.say("", "門の外で振り返り、そこに立つ。", {"talk":false,"focus":"wide"});
    s.say("", "池の向こうで鳥が鳴く。", {"talk":false,"focus":"wide"});
    s.say("", "登は飛び石の先、縁側の残ったところに腰を下ろしている。", {"talk":false,"focus":"wide"});
    s.say("", "直美をそこまで歩かせる。", {"talk":false,"focus":"wide"});
    s.say("", "話しかけると登が少し横にずれて、直美の座る場所を空ける。", {"talk":false,"focus":"wide"});
    s.say("登", "なあ、直美", {"talk":true,"focus":"yaku"});
    s.choice("登のいる庭へ", [["飛び石を渡る",25]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":25,"title":"夜明けの庭・登","loc":"夜明けの庭","map":"m7.s","actors":"mourning-,435,359,116 yaku,531,368,120","stage":"3.25","history":{"removed":[1,3,5,7,9,13,15,17,19,21,23,25,27,32,34,36,41,43,48,50,52,59,61],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("直美", "はい", {"talk":true,"focus":"partner"});
    s.say("登", "俺の葬式、誰が来てくれた？", {"talk":true,"focus":"yaku"});
    s.say("直美", "……そんなこと、気になるの？", {"talk":true,"focus":"partner"});
    s.say("登", "そら気になるがな。声は聞こえても、誰の顔も見えへんねんぞ", {"talk":true,"focus":"yaku"});
    s.say("直美", "こっちからは、あなたのお顔、よく見えてましたよ", {"talk":true,"focus":"partner"});
    s.say("", "二人が少し笑う。", {"talk":false,"focus":"wide"});
    s.say("直美", "澪さん。商店街の皆さん。ほら、あなたが焼き飯を届けた工事の人たちも", {"talk":true,"focus":"partner"});
    s.say("登", "あれ、運んだんは兄弟や。俺は作っただけや", {"talk":true,"focus":"yaku"});
    s.say("直美", "そうでした。千春ちゃんはね、お店、お休みにして。うちの台所でずっと、お斎の支度をしてくれて", {"talk":true,"focus":"partner"});
    s.say("登", "あいつ、親父さんの病院代が要るのに……", {"talk":true,"focus":"yaku"});
    s.say("直美", "松ちゃんがね、卓球のラケット、持ってきてくれたの", {"talk":true,"focus":"partner"});
    s.say("登", "入れてくれたんか？", {"talk":true,"focus":"yaku"});
    s.say("直美", "ええ。一本だけ。もう一本は、用務員さんが今度そっちに行くときに持ってくって", {"talk":true,"focus":"partner"});
    s.say("登", "……あいつは、当分来んでええわ", {"talk":true,"focus":"yaku"});
    s.say("直美", "私も、そう言っときました", {"talk":true,"focus":"partner"});
    s.say("", "登が笑う。", {"talk":false,"focus":"wide"});
    s.say("", "さっきと同じ膝の上の手。", {"talk":false,"focus":"wide"});
    s.say("", "今はもう一方の手で手首を押さえている。", {"talk":false,"focus":"wide"});
    s.say("登", "……あいつ、どこ座らせた？", {"talk":true,"focus":"yaku"});
    s.say("直美", "私の隣。あなたの弟でしょう", {"talk":true,"focus":"partner"});
    s.say("登", "……そうか", {"talk":true,"focus":"yaku"});
    s.say("", "夜が明ける。", {"talk":false,"focus":"wide"});
    s.say("", "池の水が、端のほうから金色に変わっていく。", {"talk":false,"focus":"wide"});
    s.say("登", "いい葬式やったか？", {"talk":true,"focus":"yaku"});
    s.say("直美", "はい。立派なお葬式でしたよ", {"talk":true,"focus":"partner"});
    s.say("登", "そら、よかった", {"talk":true,"focus":"yaku"});
    s.say("", "登が庭へ降り、朝日のほうを向いて座り直す。", {"talk":false,"focus":"wide"});
    s.say("", "直美がその後ろに立つ。", {"talk":false,"focus":"wide"});
    s.say("登", "直美", {"talk":true,"focus":"yaku"});
    s.say("直美", "はい", {"talk":true,"focus":"partner"});
    s.say("登", "おおきにな", {"talk":true,"focus":"yaku"});
    s.move(1090, {"focus":"wide","move":[["mourning",470,303]]});
    s.move(1150, {"sound":"slash","dark":true,"caption":"夜明けの庭"});
    s.move(1410, {"dark":true,"caption":"　"});
    s.say("", "朝日が二人のところまで届く。", {"talk":false,"focus":"wide"});
    s.say("", "庭から鳥の声だけが聞こえる。", {"talk":false,"focus":"wide"});
    s.say("", "しばらくして、門の内側から小さな声がする。", {"talk":false,"focus":"wide"});
    s.say("直美", "……用務員さん", {"talk":true,"focus":"partner"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":3,"chapter":26,"title":"二人で過ごす","loc":"夕方　駐輪場","map":"shop","actors":"H,327,408 F-,514,401 p14,661,401,108","date":["今日は遠回りしよう","「坂の上までね」直美があなたのシャツの裾をつまんだ。","二人で返却場所を一周して番号札を取り付ける。"],"stage":"3.26","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("直美", "あなたと歩くと自転車、邪魔だね", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["今日は遠回りしよう","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「坂の上までね」直美があなたのシャツの裾をつまんだ。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "二人で返却場所を一周して番号札を取り付ける。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  4: {"k":4,"name":"紫乃","full":"久野 紫乃","title":"殺人鬼から生き延びた少女",shots:[
  Scenario.define({"person":4,"chapter":1,"title":"久野家・星見部屋","loc":"久野家　星見部屋","map":"i3","actors":"H,315,365 F-,655,376 o20!,482,348,131","cue":["調べる","机に広げた七海のアルバム"],"stage":"4.1","history":{"removed":[6,8,10,12,21,26],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "１号棟202号室。", {"talk":false,"focus":"wide"});
    s.say("", "玄関で紫乃が「どうぞ。今ここ、私しかいないから。主人は船、娘は寮」。", {"talk":false,"focus":"wide"});
    s.say("", "望遠鏡のそばで「壁の写真を見る」。", {"talk":false,"focus":"wide"});
    s.say("", "星雲、月、南の海の星空。", {"talk":false,"focus":"wide"});
    s.say("", "最後の一枚を開くと、右下に指先が一本だけ入っている。", {"talk":false,"focus":"wide"});
    s.say("悠介", "これ、指が入っちゃってますよ", {"talk":true,"focus":"lead"});
    s.say("紫乃", "ああ、それ主人が撮ったやつ", {"talk":true,"focus":"partner"});
    s.say("悠介", "よく分かりますね", {"talk":true,"focus":"lead"});
    s.say("紫乃", "わざと入れてるのよ。どれが自分の撮った写真か、私がすぐ分かるようにって", {"talk":true,"focus":"partner"});
    s.say("紫乃", "主人は測量船の航海士でね。一年のほとんどが海の上。結婚してから、", {"talk":true,"focus":"partner"});
    s.say("紫乃", "南の海から送ってくるのはこんなのばっかり", {"talk":true,"focus":"partner"});
    s.say("", "机で「アルバムをめくる」。", {"talk":false,"focus":"wide"});
    s.say("", "最初の一枚は赤ん坊の七海を抱いた紫乃。", {"talk":false,"focus":"wide"});
    s.say("", "次の頁から、高専の寮へ入る日まで七海が大きくなっていく。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "帰ってくるたび、一緒に星を撮りに行くのよ", {"talk":true,"focus":"partner"});
    s.say("", "二人が揃って写っているのは最初の一枚だけだ。", {"talk":false,"focus":"wide"});
    s.choice("机に広げた七海のアルバム", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "そこへ七海から電話がかかってくる。", {"talk":false,"focus":"wide"});
    s.say("", "七海『お母さん、卒業式来られる？", {"talk":false,"focus":"wide"});
    s.say("紫乃", "行くわよ。いいカメラ持っていくから", {"talk":true,"focus":"partner"});
    s.say("", "七海『今度は一緒に撮ろうよ』", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……考えとく", {"talk":true,"focus":"partner"});
    s.say("", "電話を切った紫乃は、悠介がまだアルバムを開いているのに気づいて笑う。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "撮られるの、苦手なのよ。昔から", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":2,"title":"見学廊・写真展","loc":"見学廊　写真展","map":"m10","actors":"H,231,394 cop,662,336,110 p10,527,373,109 F-,823,381","cue":["話す","展示を手伝う大庭巡査部長"],"stage":"4.2","history":{"removed":[12,15,17,19,21,23],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "数日後。", {"talk":false,"focus":"wide"});
    s.say("", "団地の創立五十周年を記念して、地下の浄水設備に併設された見学廊で「ひなた団地の五十年」", {"talk":false,"focus":"wide"});
    s.say("", "という写真展が開かれることになった。", {"talk":false,"focus":"wide"});
    s.say("", "団地の建設風景、商店街の祭り、まだ苗木だった桜の下での集合写真。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は悠介の仕事で展示用のパネルを運んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "展示を取り仕切る白井は、近所で写真館を営む老人だ。", {"talk":false,"focus":"wide"});
    s.say("", "若い頃は隣町の地方新聞社でカメラマンをしていた。", {"talk":false,"focus":"wide"});
    s.say("", "実演用の暗室を設営している白井に、澪が展示物の搬入表を預かっておくと声を掛ける。", {"talk":false,"focus":"wide"});
    s.say("", "もう一人、制服姿で脚立を運んでいるのが大庭巡査部長だ。", {"talk":false,"focus":"wide"});
    s.say("", "長年この地域を担当し、子供たちには「大庭のおじちゃん」と呼ばれている。", {"talk":false,"focus":"wide"});
    s.say("", "もうすぐ定年を迎える。", {"talk":false,"focus":"wide"});
    s.choice("展示を手伝う大庭巡査部長", [["話す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("大庭", "いやあ、助かるよ。さすがにこの歳になると、腰がねえ", {"talk":true,"focus":"cop"});
    s.say("悠介", "そっちも運びますよ", {"talk":true,"focus":"lead"});
    s.say("大庭", "頼むよ。明日には久野さんも来るからね", {"talk":true,"focus":"cop"});
    s.say("悠介", "久野さん？", {"talk":true,"focus":"lead"});
    s.say("大庭", "あの人が刑事になったのは、まあ、私にも少しばかり関係があってね", {"talk":true,"focus":"cop"});
    s.say("", "大庭は嬉しそうに笑った。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":3,"title":"浄水設備・見学廊","loc":"浄水設備　見学廊","map":"m19","actors":"H,285,407 F-!,622,361 o21,340,375,60","cue":["渡す","紫乃に封筒を届ける"],"stage":"4.3","history":{"removed":[4,25],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "写真展の前日、午後八時。", {"talk":false,"focus":"wide"});
    s.say("", "２号棟の管理室にいる悠介のもとへ、大家の三浦澪から電話が入る。", {"talk":false,"focus":"wide"});
    s.say("", "澪『悠介君、ちょっとお願いしてもいい？", {"talk":false,"focus":"wide"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.say("", "澪『写真屋の白井さんが亡くなったの』", {"talk":false,"focus":"wide"});
    s.say("悠介", "……えっ？", {"talk":true,"focus":"lead","direction":{"bubble":["H","confusion"]}});
    s.say("", "澪『殺されたらしいのよ。", {"talk":false,"focus":"wide"});
    s.say("", "それを聞いた久野さんが、急に写真展の会場へ行っちゃって』", {"talk":false,"focus":"wide"});
    s.say("", "紫乃はさっきまで澪と一緒に、展示に使う資料を確認していたという。", {"talk":false,"focus":"wide"});
    s.say("", "電話で白井の死を知らされると、資料を置いたまま飛び出していった。", {"talk":false,"focus":"wide"});
    s.say("", "澪『白井さんから預かってるものがあるの。", {"talk":false,"focus":"wide"});
    s.say("", "久野さんに届けてもらえる？", {"talk":false,"focus":"wide"});
    s.say("", "それと、できればしばらく一緒にいてあげて。", {"talk":false,"focus":"wide"});
    s.say("", "あの人、様子がおかしかったから』", {"talk":false,"focus":"wide"});
    s.say("", "澪から封筒を受け取る。", {"talk":false,"focus":"wide"});
    s.say("", "中には機材の搬入表と、展示の最後の一枚に添える予定だった古い新聞の切り抜きが入っている。", {"talk":false,"focus":"wide"});
    s.say("", "連続監禁殺人事件 少女を無事救出", {"talk":false,"focus":"wide"});
    s.say("", "紙面を開く。", {"talk":false,"focus":"wide"});
    s.say("", "泣いている少女を抱き上げた若い巡査。", {"talk":false,"focus":"wide"});
    s.say("", "二十八年前の記事だ。", {"talk":false,"focus":"wide"});
    s.say("", "撮影は白井。", {"talk":false,"focus":"wide"});
    s.say("", "印刷されている写真は少女と巡査のところで切れている。", {"talk":false,"focus":"wide"});
    s.say("", "封筒を持って、浄水設備の見学廊にいる紫乃を訪ねる。", {"talk":false,"focus":"wide"});
    s.choice("紫乃に封筒を届ける", [["渡す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":4,"title":"写真展・新聞の切り抜き","loc":"写真展　新聞の切り抜き","map":"m10","actors":"H,304,358 F-,531,335 o18!,424,340,86","cue":["渡す","二十八年前の新聞を紫乃に見せる"],"stage":"4.4","history":{"removed":[7,13,19,22,24,26,28,34,36,38],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "悠介が会場に着くと、紫乃と大庭がいた。", {"talk":false,"focus":"wide"});
    s.say("", "白井の死で写真展は延期になり、大庭が展示用の幕を取り外している。", {"talk":false,"focus":"wide"});
    s.say("", "脚立から下りてきた大庭に話しかける。", {"talk":false,"focus":"wide"});
    s.say("大庭", "懐かしいねえ、その写真", {"talk":true,"focus":"cop"});
    s.say("", "大庭は紫乃の方を見た。", {"talk":false,"focus":"wide"});
    s.say("大庭", "この子がね、今じゃ立派な刑事だよ", {"talk":true,"focus":"cop"});
    s.say("悠介", "……この女の子、久野さんなんですか？", {"talk":true,"focus":"lead"});
    s.say("大庭", "そうだとも。明日ここで、もう一度二人で写真を撮ってもらうはずだったんだがねえ", {"talk":true,"focus":"cop"});
    s.say("", "大庭が紫乃の隣、新聞の巡査と同じ側に一歩寄る。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃はその分だけ離れる。", {"talk":false,"focus":"wide"});
    s.say("大庭", "このときと同じ格好でね", {"talk":true,"focus":"cop"});
    s.say("紫乃", "その話は、お断りしたはずです", {"talk":true,"focus":"partner"});
    s.say("", "紫乃は大庭の方を見ようともしない。", {"talk":false,"focus":"wide"});
    s.say("", "気まずい沈黙のあと、大庭は脚立を畳んで搬出口へ消えた。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は紫乃に新聞を渡す。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃はしばらく黙って写真を眺めていた。", {"talk":false,"focus":"wide"});
    s.choice("二十八年前の新聞を紫乃に見せる", [["渡す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("紫乃", "ねえ、悠介君", {"talk":true,"focus":"partner"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "この写真、私がお巡りさんにしがみついてるように見える？", {"talk":true,"focus":"partner"});
    s.say("悠介", "……違うんですか？", {"talk":true,"focus":"lead"});
    s.say("", "新聞をもう一度開く。", {"talk":false,"focus":"wide"});
    s.say("", "今度は少女の両手まで寄る。", {"talk":false,"focus":"wide"});
    s.say("", "巡査の胸に両方の手のひらが当たっている。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が話し出すまで、その一枚のまま待つ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "押してるのよ", {"talk":true,"focus":"partner"});
    s.say("悠介", "押してる？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "お母さんのところへ戻りたくて", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":5,"title":"二十八年前・撮影室","loc":"二十八年前　撮影室","map":"m13.past","actors":"seats,0,360 lil-,396,357,82 W-,704,367","stage":"4.5","history":{"removed":[4,17,19,21,24,27,29],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "紫乃が新聞の下の方に載っている、前の二件の記事を指す。", {"talk":false,"focus":"wide"});
    s.say("", "当時、隣町では何者かが人をさらい、窓のない部屋に閉じ込める事件が続いていた。", {"talk":false,"focus":"wide"});
    s.say("", "最初の事件で二人、次の事件で三人が亡くなった。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "三件目が、私とお母さん。私、十二だった", {"talk":true,"focus":"partner"});
    s.say("", "新聞の少女を残し、周囲を暗くする。", {"talk":false,"focus":"wide"});
    s.say("", "「二十八年前 隣町」。", {"talk":false,"focus":"wide"});
    s.say("", "灯りがつくと、同じ少女が母の隣にいる。", {"talk":false,"focus":"wide"});
    s.say("", "部屋には椅子や机、時計、人形、カメラが置いてある。", {"talk":false,"focus":"wide"});
    s.say("", "母親の手元には一枚の見本写真。", {"talk":false,"focus":"wide"});
    s.say("", "天井のスピーカーから男の声がする。", {"talk":false,"focus":"wide"});
    s.say("", "男『見本と同じ写真を撮ってください』", {"talk":false,"focus":"wide"});
    s.say("", "大きなバツ。", {"talk":false,"focus":"wide"});
    s.say("", "母が椅子を動かして撮り直す。", {"talk":false,"focus":"wide"});
    s.say("", "またバツ。", {"talk":false,"focus":"wide"});
    s.say("", "次の一枚では母はもう立てず、椅子の横に膝をついている。", {"talk":false,"focus":"wide"});
    s.say("母", "紫乃、そっちの椅子に座って", {"talk":true,"focus":"W"});
    s.say("紫乃", "もうやだあ……", {"talk":true,"focus":"partner"});
    s.say("母", "大丈夫。お母さん、分かったから", {"talk":true,"focus":"W"});
    s.say("", "母親は紫乃を椅子に座らせる。", {"talk":false,"focus":"wide"});
    s.say("母", "ほら、帽子曲がってる", {"talk":true,"focus":"W"});
    s.say("", "母親が紫乃の黄色い通学帽を直す。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "お母さんもこっち来てよ……", {"talk":true,"focus":"partner"});
    s.say("母", "うん。すぐ隣にいるからね", {"talk":true,"focus":"W"});
    s.say("", "シャッター音。", {"talk":false,"focus":"wide"});
    s.say("", "さっきバツがついた位置に、今度は赤い二重丸。", {"talk":false,"focus":"wide"});
    s.say("", "右下を大きく見せる。", {"talk":false,"focus":"wide"});
    s.say("", "内側の丸から耳が二つ出ている。", {"talk":false,"focus":"wide"});
    s.say("", "それと同時に天井が止まり、出口の重い鉄扉が上がった。", {"talk":false,"focus":"wide"});
    s.say("母", "ほら！ 開いた！", {"talk":true,"focus":"W"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":6,"title":"二十八年前・鉄扉","loc":"二十八年前　鉄扉","map":"m13.past","actors":"W,431,255,84 lil-,520,375,78 cop,782,391,122","stage":"4.6","history":{"removed":[2,4,10,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先に外へ出た紫乃は、少し離れたところに制服姿の警察官を見つける。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "お母さん！ お巡りさんいるよ！", {"talk":true,"focus":"partner"});
    s.say("母", "呼んできて！ あっ、紫乃、ちょっとだけその戸を押さえててね。お母さんもすぐ行くから！", {"talk":true,"focus":"W"});
    s.say("", "鉄扉に寄る。", {"talk":false,"focus":"wide"});
    s.choice("お母さんがまだ中にいる。", [["戸を押さえる"]]);
    s.move(560, {"move":[["lil",483,348,"lil-"],["hand",474,291,"ret",35]],"focus":"wide","sound":"wood"});
    s.choice("片手で戸を支えたまま、もう一方の手を上げる。", [["巡査を呼ぶ"]]);
    s.say("紫乃", "お巡りさーん！", {"talk":true,"focus":"partner"});
    s.say("", "巡査が駆け寄ってくる。", {"talk":false,"focus":"wide","direction":{"move":[["cop",598,366]]}});
    s.say("紫乃", "中にお母さんがいるの！ 助けて！", {"talk":true,"focus":"partner"});
    s.say("", "巡査が紫乃を抱き上げたところで、手の小窓が消える。", {"talk":false,"focus":"wide"});
    s.move(560, {"move":[["hand",null],["cop",570,369],["lil",513,333]],"focus":"wide","sound":"wood"});
    s.say("紫乃", "お母さん！", {"talk":true,"focus":"partner"});
    s.say("", "少女が巡査の胸を両手で押す。", {"talk":false,"focus":"wide"});
    s.say("", "シャッター音で静止。", {"talk":false,"focus":"wide"});
    s.say("", "白井の撮った新聞の写真に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "紙面を下へ送る。", {"talk":false,"focus":"wide"});
    s.say("", "母親は室内で死亡。七人のうち生還したのは少女一人。犯人は逃走。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":7,"title":"見学廊","loc":"見学廊","map":"m19","actors":"H,311,355 F-,519,349","stage":"4.7","history":{"removed":[4,6,8,14,17,19],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "見学廊。", {"talk":false,"focus":"wide"});
    s.say("", "幕を外したままの展示台。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が新聞を畳む。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "お母さん、最後の問題、ちゃんと解いたのよ", {"talk":true,"focus":"partner"});
    s.say("悠介", "……", {"talk":true,"focus":"lead"});
    s.say("紫乃", "私があの戸を押さえてさえいれば、お母さんも出られたの", {"talk":true,"focus":"partner"});
    s.say("紫乃", "ほんのちょっとでよかったのにね", {"talk":true,"focus":"partner"});
    s.say("紫乃", "あのあと何度も夢に見た。お母さんの声がして、私の手が離れて、ドンって。カメラを向けられると、", {"talk":true,"focus":"partner"});
    s.say("紫乃", "あの部屋にいるみたいで息ができなくなるの", {"talk":true,"focus":"partner"});
    s.say("紫乃", "どうにかしたくて、自分でカメラを持ってみたの。人を撮るのも怖かったから、最初は夜、空に向けて", {"talk":true,"focus":"partner"});
    s.say("悠介", "それで、あの望遠鏡のところに……", {"talk":true,"focus":"lead"});
    s.say("", "紫乃がうなずく。", {"talk":false,"focus":"wide","direction":{"pose":{"F":"nod"}}});
    s.say("紫乃", "お母さんを殺した奴を、自分の手で捕まえたかったの。それで刑事になったんだけど。……もう二十八年よ", {"talk":true,"focus":"partner"});
    s.say("紫乃", "それがね。昨日、白井さんから電話があったのよ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":8,"title":"昨日の電話","loc":"昨日の電話","map":"m11.past","actors":"ins-,323,374 camera,493,317 o18,624,370,121","stage":"4.8","history":{"removed":[1,3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "白井さんが、どうして今になって？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "展示用に大きく焼くからって、昔いた新聞社にネガを借りに行ったの。", {"talk":true,"focus":"partner"});
    s.say("紫乃", "新聞に入らなかった端まで見直したんだって", {"talk":true,"focus":"partner"});
    s.say("", "「昨日 久野家」。", {"talk":false,"focus":"wide"});
    s.say("", "机にアルバムのある星見部屋で、紫乃が電話を取る。", {"talk":false,"focus":"wide"});
    s.say("", "白井の側は声だけ。", {"talk":false,"focus":"wide"});
    s.say("", "白井『紫乃ちゃん。", {"talk":false,"focus":"wide"});
    s.say("", "君、昔、私に言ったよね。", {"talk":false,"focus":"wide"});
    s.say("", "自分が手を離したから戸が閉まったんだって』", {"talk":false,"focus":"wide"});
    s.say("", "紫乃『……はい』", {"talk":false,"focus":"wide"});
    s.say("", "白井『あのね。", {"talk":false,"focus":"wide"});
    s.say("", "今、昔の写真を見てるんだけどね』", {"talk":false,"focus":"wide"});
    s.say("", "白井『君が手を離したあとも、戸は開いてたよ』", {"talk":false,"focus":"wide"});
    s.say("", "紫乃『えっ？", {"talk":false,"focus":"wide"});
    s.say("", "白井『新聞に載らなかったところに、お母さんが写ってるんだ』", {"talk":false,"focus":"wide"});
    s.say("", "会場でその写真を見せてもらう約束をした。", {"talk":false,"focus":"wide"});
    s.say("", "ところが今日、白井は殺された。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が澪のところから飛び出してきたのは、一刻も早く自分の目で確かめたかったからだ。", {"talk":false,"focus":"wide"});
    s.say("", "電話の声が切れ、今の見学廊に戻る。", {"talk":false,"focus":"wide"});
    s.say("", "奥へ歩く紫乃についていく。", {"talk":false,"focus":"wide"});
    s.say("", "最後の額を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "白井が焼き直したはずの写真が入っていない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":9,"title":"見学廊・写真を比較","loc":"見学廊　写真を比較","map":"m10","actors":"H,174,369 F-,800,387 blank,361,250,172,207 rabbit,405,305 blank,589,250,172,207 rabbit,635,305 ret,408,299,38 ret,636,299,38","stage":"4.9","history":{"removed":[1,3,15,17,21,23],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("悠介", "白井さんは、どうやって亡くなったんですか？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "写真館の撮影室で見つかったの", {"talk":true,"focus":"partner"});
    s.say("", "白井の店には、大人数の集合写真を撮るときに照明や背景幕の高さを調節できる、", {"talk":false,"focus":"wide"});
    s.say("", "大きな昇降式の鉄骨があった。", {"talk":false,"focus":"wide"});
    s.say("", "今夕、撮影室の床すれすれまでその鉄骨が下りていて、白井は下敷きになって亡くなっていた。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が同僚から届いた現場の画像を開く。", {"talk":false,"focus":"wide"});
    s.say("", "撮影室の外に一枚の写真が落ちていたという。", {"talk":false,"focus":"wide"});
    s.say("", "現場にあった見本と同じ姿勢で椅子に座った白井。", {"talk":false,"focus":"wide"});
    s.say("", "右下に、兎の耳がついた赤い二重丸。", {"talk":false,"focus":"wide"});
    s.say("", "二枚の右下を同じ大きさで並べる。", {"talk":false,"focus":"wide"});
    s.say("", "まったく同じ兎だ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "この兎のことは、警察は一度も公表してないの", {"talk":true,"focus":"partner"});
    s.say("悠介", "じゃあ……", {"talk":true,"focus":"lead"});
    s.say("紫乃", "二十八年前の犯人が、また動き出した可能性がある", {"talk":true,"focus":"partner"});
    s.say("", "紫乃はもう一度、白井の写真を見た。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "白井さん、正解してるのよ", {"talk":true,"focus":"partner"});
    s.say("悠介", "え？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "この兎は、正解したときにつく印なの。だから白井さんは、助かるはずだった", {"talk":true,"focus":"partner"});
    s.say("紫乃", "お母さんのときも、そうだった", {"talk":true,"focus":"partner"});
    s.say("", "正解すれば助かるはずのゲームで、正解した人間が二人とも殺されている。", {"talk":false,"focus":"wide"});
    s.say("", "白井が残そうとした写真を探すことにする。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":10,"title":"見学廊・空の額縁","loc":"見学廊　空の額縁","map":"m10","actors":"blank,469,135,241,152 ret,562,183,27 pin,566,113 H+,461,352 F-,624,343 card,-200,259,144,69~切れ端　★ card,-380,259,144,69~母の袖　★","cue":["調べる","裏板の隅に挟まった印画紙"],"stage":"4.10","history":{"removed":[10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(510, {"focus":"ret","zoom":1.36});
    s.choice("裏板の隅に挟まった印画紙", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "額の隅から印画紙を抜いた。", {"talk":false,"focus":"wide"});
    s.say("", "紺の布地に白い星。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が手帳の写真を開く。", {"talk":false,"focus":"wide"});
    s.choice("紫乃の手帳と印画紙の切れ端。", [["袖口を比べる"]]);
    s.move(560, {"move":[["card",365,259],["card_2",585,259]],"focus":"wide","sound":"wood"});
    s.say("", "母のブラウスにも同じ白い星。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……本当に、ここまで持ってきてくれてたんだ", {"talk":true,"focus":"partner"});
    s.say("", "白井は母親の写った写真を実際に焼き、この額に入れていた。", {"talk":false,"focus":"wide"});
    s.say("", "誰かが中身を抜き取ったのだ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":11,"title":"写真館・引き伸ばし機","loc":"写真館　引き伸ばし機","map":"m11","actors":"H,339,403 F-,515,395 pin,210,221","cue":["調べる","白井が使っていた機材を確かめる"],"stage":"4.11","history":{"removed":[8,10,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "悠介は澪から預かった搬入表を開く。", {"talk":false,"focus":"wide"});
    s.say("", "会場の一角で昔の写真現像を実演するために、フィルムのネガを印画紙に拡大して焼き付ける「引き伸ばし", {"talk":false,"focus":"wide"});
    s.say("", "機」が運び込まれている。", {"talk":false,"focus":"wide"});
    s.say("", "ところが実演台に機械がない。", {"talk":false,"focus":"wide"});
    s.say("", "澪に電話をする。", {"talk":false,"focus":"wide"});
    s.say("", "澪『白井さん、その機械だけは設定を変えないでくれって言ってたわよ。", {"talk":false,"focus":"wide"});
    s.say("", "久野さんが来たら、本人に見てもらいながら、もう一度焼き直すからって』", {"talk":false,"focus":"wide"});
    s.say("紫乃", "待って。ということは……", {"talk":true,"focus":"partner"});
    s.choice("白井が使っていた機材を確かめる", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("悠介", "ネガがまだ機械に入ってるかもしれない？", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":12,"title":"搬出口","loc":"搬出口","map":"m1","actors":"wheel,585,196 H,316,387 F,216,354 ret,596,247,41","cue":["照合する","片側だけ二重の跡と搬入表を比べる"],"stage":"4.12","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "床に、実演台から搬出口へ続く台車の跡がある。", {"talk":false,"focus":"wide"});
    s.say("", "片側だけ二重の線。", {"talk":false,"focus":"wide"});
    s.say("", "搬入表の備考欄と照らし合わせると、引き伸ばし機を載せた台車だけが、", {"talk":false,"focus":"wide"});
    s.say("", "補修のため片方の車輪を二枚重ねにしてある。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"wheel","zoom":1.36});
    s.choice("片側だけ二重の跡と搬入表を比べる", [["照合する"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "表の返却先は「地上駐車場・移動写真館」。", {"talk":false,"focus":"wide"});
    s.say("", "白井が昔、団地を巡回して家族写真を撮っていた古いトラックだ。", {"talk":false,"focus":"wide"});
    s.say("", "荷台には、その場で写真を現像するための暗室がある。", {"talk":false,"focus":"wide"});
    s.say("", "二人は地上へ向かう。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":13,"title":"移動写真館","loc":"移動写真館","map":"m12","actors":"H,408,377 F-,495,377 pin,523,228","cue":["調べる","透明なまま荷台へ回り込む"],"stage":"4.13","history":{"removed":[6,13,15,17,21,25,28,30,32],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "駐車場の隅にトラックが停まっている。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃は無線で車の位置を伝え、応援を要請する。", {"talk":false,"focus":"wide"});
    s.say("", "ほかの仲間が同行していれば、地上への案内を頼む。", {"talk":false,"focus":"wide"});
    s.say("", "荷台から女性の悲鳴が上がった。", {"talk":false,"focus":"wide"});
    s.say("", "開けて！ お願い！ 誰か！", {"talk":false,"focus":"wide"});
    s.say("紫乃", "中に人がいる！", {"talk":true,"focus":"partner"});
    s.say("", "もう天井が！ 早く！", {"talk":false,"focus":"wide"});
    s.say("", "後部扉の小窓から、椅子と天井に挟まれた女性の腕が見える。", {"talk":false,"focus":"wide"});
    s.say("", "モーターが回り、女性の頭上の天井が下がり始める。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "下がって！", {"talk":true,"focus":"partner"});
    s.say("", "二人が物陰に入ると白い枠が消え、機械音が止まった。", {"talk":false,"focus":"wide"});
    s.say("悠介", "人の顔が映ると、天井が下がるんですね", {"talk":true,"focus":"lead"});
    s.say("紫乃", "カメラを何とかしないと近づけないわ", {"talk":true,"focus":"partner"});
    s.say("悠介", "ちょっと待ってください", {"talk":true,"focus":"lead"});
    s.choice("小窓のカメラが扉の前を映している。", [["透明になる"]]);
    s.move(560, {"move":[["H",408,377,"H?"]],"focus":"wide","sound":"wood"});
    s.say("紫乃", "……え？", {"talk":true,"focus":"partner"});
    s.say("", "紫乃は驚いて手を伸ばす。", {"talk":false,"focus":"wide"});
    s.say("", "見えない悠介の腕に触れる。", {"talk":false,"focus":"wide"});
    s.choice("透明なまま荷台へ回り込む", [["調べる"]]);
    s.move(790, {"focus":"wide","sound":"snap","move":[["H",630,325,"H?"]],"flash":false});
    s.say("紫乃", "いる……", {"talk":true,"focus":"partner"});
    s.say("悠介", "いますよ", {"talk":true,"focus":"lead"});
    s.say("紫乃", "……よし。行って", {"talk":true,"focus":"partner"});
    s.choice("カメラの死角に入った。", [["布をかける"]]);
    s.move(560, {"move":[["pin",null],["H",612,347,"H"]],"focus":"wide","sound":"wood"});
    s.choice("白い枠は出ていない。", [["後部扉を開ける"]]);
    s.say("紫乃", "せーのっ！", {"talk":true,"focus":"partner"});
    s.say("", "異様に軽い。", {"talk":false,"focus":"wide"});
    s.say("", "床に転がったのは、展示用のマネキンだった。", {"talk":false,"focus":"wide"});
    s.say("", "足元のスピーカーから、さっきと同じ抑揚で声が流れる。", {"talk":false,"focus":"wide"});
    s.say("", "開けて！ お願い！ 誰か！", {"talk":false,"focus":"wide"});
    s.say("紫乃", "降りて！", {"talk":true,"focus":"partner"});
    s.say("", "二人が後ろを向くより早く扉が閉まり、トラックが発進した。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":14,"title":"移動写真館・暗室","loc":"移動写真館　暗室","map":"m11","actors":"H+,454,388 F,298,375 o23!,466,210,80","cue":["調べる","引き伸ばし機の金具を確かめる"],"stage":"4.14","history":{"removed":[11,20],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "後部扉を破ろうとした悠介の前で、壁のモニターが点灯する。", {"talk":false,"focus":"wide"});
    s.say("", "椅子に縛られた大庭が映っている。", {"talk":false,"focus":"wide"});
    s.say("", "頭上には、さっき荷台で見たのと同じように上下する天井。", {"talk":false,"focus":"wide"});
    s.say("", "男『壁を壊したら、この人の部屋の天井を下ろします』", {"talk":false,"focus":"wide"});
    s.say("大庭", "うっ……やめてくれ！", {"talk":true,"focus":"cop"});
    s.say("", "悠介が拳を下ろす。", {"talk":false,"focus":"wide"});
    s.say("", "天井が止まった。", {"talk":false,"focus":"wide"});
    s.say("", "男『紫乃ちゃん。", {"talk":false,"focus":"wide"});
    s.say("", "お巡りさんも連れてきましたよ』", {"talk":false,"focus":"wide"});
    s.say("", "二十八年前、母と一緒に聞いた男の声だった。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……あんたなの？", {"talk":true,"focus":"partner"});
    s.say("", "返事はない。", {"talk":false,"focus":"wide"});
    s.say("", "金属で囲まれた荷台では無線も通じない。", {"talk":false,"focus":"wide"});
    s.say("", "大庭の命がかかっている以上、悠介はもう一度扉を殴って試すわけにもいかない。", {"talk":false,"focus":"wide"});
    s.say("", "二重になった片輪の上に、探していた引き伸ばし機がある。", {"talk":false,"focus":"wide"});
    s.say("", "フィルムを固定する金具を開くと、三コマの連続写真を含むネガが、", {"talk":false,"focus":"wide"});
    s.say("", "白井が焼き直しに備えて残したままの状態で出てくる。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が内ポケットにしまう。", {"talk":false,"focus":"wide"});
    s.choice("引き伸ばし機の金具を確かめる", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "長い坂を上ってトラックが止まる。", {"talk":false,"focus":"wide"});
    s.say("", "荷台の奥が開いた。", {"talk":false,"focus":"wide"});
    s.say("", "車は建物の搬入口にぴたりと横付けされている。", {"talk":false,"focus":"wide"});
    s.say("", "向こうに四脚の椅子と一台のカメラが見える。", {"talk":false,"focus":"wide"});
    s.say("", "男『それでは、始めましょう』", {"talk":false,"focus":"wide"});
    s.say("", "二人は撮影室へ移る。", {"talk":false,"focus":"wide"});
    s.say("", "背後の鉄扉が閉じた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":15,"title":"第一問・撮影見本","loc":"第一問　撮影見本","map":"m13","actors":"seats,0,366 H,201,440 F-,732,441 rabbit,734,170","cue":["裏返す","見本と実物で兎の耳が逆になっている"],"game":"seats","stage":"4.15","history":{"removed":[5,7,9,18,21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "窓のない部屋。", {"talk":false,"focus":"wide"});
    s.say("", "四脚の椅子。", {"talk":false,"focus":"wide"});
    s.say("", "壁掛け時計と片方の耳が欠けた木彫りの兎。", {"talk":false,"focus":"wide"});
    s.say("", "天井には押し潰された照明器具がいくつも食い込んでいる。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……同じだ", {"talk":true,"focus":"partner"});
    s.say("悠介", "何がですか？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "私とお母さんが閉じ込められた部屋と、まったく同じ", {"talk":true,"focus":"partner"});
    s.say("", "男『見本と同じ写真を撮ってください。", {"talk":false,"focus":"wide"});
    s.say("", "撮り直しは、天井がつかえるまで』", {"talk":false,"focus":"wide"});
    s.say("", "カメラの側から見て左から一番、二番、三番、四番。", {"talk":false,"focus":"wide"});
    s.say("", "見本では一番に帽子なしの人、三番に黄色い通学帽の人が座り、二番と四番が空いている。", {"talk":false,"focus":"wide"});
    s.say("", "椅子に置かれた黄色い通学帽のひさしの裏には、ひらがなで「しの」。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃は帽子から手を引っ込めた。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が代わりに拾う。", {"talk":false,"focus":"wide","direction":{"gesture":["H","inspectGround"]}});
    s.say("悠介", "じゃあ、僕がこっちですね", {"talk":true,"focus":"lead"});
    s.say("", "悠介は見るからに小さな通学帽を頭に載せる。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……似合ってるわよ", {"talk":true,"focus":"partner"});
    s.say("", "見本の時計は左が３、右が９。", {"talk":false,"focus":"wide"});
    s.say("", "木彫りの兎も、見本では向かって右耳が欠けているのに、実物は左耳が欠けている。", {"talk":false,"focus":"wide"});
    s.task("seats");
    s.move(460, {"focus":"wide","sound":"snap","flash":true});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":16,"title":"第一問・撮影席","loc":"第一問　撮影席","map":"m13","actors":"seats,0,370 H,394,370 F-,705,373 camera,526,461 tag,400,202~黄色い帽子","cue":["撮影する","二番に悠介、四番に紫乃を座らせた"],"stage":"4.16","history":{"removed":[1,7,9,11,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("二番に悠介、四番に紫乃を座らせた", [["撮影する"]]);
    s.move(790, {"focus":"wide","sound":"snap","move":[["F",704,361],["H",390,361]],"flash":true});
    s.say("", "右下に兎の二重丸がついた写真が出てくる。天井が止まり、出口が開いた。", {"talk":false,"focus":"wide"});
    s.say("", "二番には黄色い帽子をかぶった自分、四番には母。", {"talk":false,"focus":"wide"});
    s.say("", "今、自分が座っていたのは、あの日の母の席だった。", {"talk":false,"focus":"wide"});
    s.say("悠介", "行きましょう", {"talk":true,"focus":"lead"});
    s.say("紫乃", "待って", {"talk":true,"focus":"partner"});
    s.say("悠介", "どうしました？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "お母さんがこれを解いたあと、私はもう外に出られたの", {"talk":true,"focus":"partner"});
    s.say("", "開いた扉の向こうには、さらに別の部屋が続いている。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……今日は、まだ終わりじゃないのね", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":17,"title":"白井のネガ・１コマ目","loc":"白井のネガ　１コマ目","map":"m13.past","actors":"W,446,246 lil-,537,335,79 cop,746,368,115 pic,489,267,171","cue":["紫乃に見せる","一コマ目。片手は扉、もう片方は巡査に向いている。"],"stage":"4.17","history":{"removed":[3,8,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "次の部屋の中央に、下から光を当ててネガを確認するための透写台がある。", {"talk":false,"focus":"wide"});
    s.say("", "壁のモニターには、相変わらず縛られた大庭が映っている。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "悠介君。少しだけ、時間をもらっていい？", {"talk":true,"focus":"partner"});
    s.say("", "枠の外は暗い。", {"talk":false,"focus":"wide"});
    s.say("", "幼い紫乃が片手で鉄扉を押さえ、もう一方の手で巡査を呼んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "母親はまだ室内にいる。", {"talk":false,"focus":"wide"});
    s.choice("一コマ目。片手は扉、もう片方は巡査に向いている。", [["紫乃に見せる"]]);
    s.move(460, {"focus":"wide","sound":"metal","flash":false});
    s.say("紫乃", "ここまでは覚えてる", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":18,"title":"白井のネガ・２コマ目","loc":"白井のネガ　２コマ目","map":"m13.past","actors":"passage,551,377 W-,635,357,123 cop,292,355,118 lil-,248,354,85","game":"trial","trial":"negative","stage":"4.18","history":{"removed":[4,6,8,10,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.task("trial", {"trial":"negative","id":"4.18.negative","battleTrial":false});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "少女の両手は巡査の胸にある。その右に、母が自分の足で立っている。鉄扉は開いたままだ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……お母さん", {"talk":true,"focus":"partner"});
    s.say("悠介", "久野さん、ここ", {"talk":true,"focus":"lead"});
    s.say("紫乃", "うん", {"talk":true,"focus":"partner"});
    s.say("悠介", "もう、手、離してますよ", {"talk":true,"focus":"lead"});
    s.say("紫乃", "……うん", {"talk":true,"focus":"partner"});
    s.say("", "紫乃はしばらく写真を見続ける。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "白井さん、ほんとだ", {"talk":true,"focus":"partner"});
    s.say("紫乃", "私が放しても、開いてた", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":19,"title":"白井のネガ・３コマ目","loc":"白井のネガ　３コマ目","map":"m13.past","actors":"lil-,596,365,83 cop,649,363,117 tag,475,174~鉄扉","cue":["一コマ送る","少女の両手と、開いた鉄扉を確かめた。"],"stage":"4.19","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(510, {"focus":"cop","zoom":1.36});
    s.choice("少女の両手と、開いた鉄扉を確かめた。", [["一コマ送る"]]);
    s.move(460, {"focus":"wide","sound":"metal","flash":false});
    s.say("", "一コマ送ると、鉄扉が完全に閉じ、母親の姿が消えている。", {"talk":false,"focus":"wide"});
    s.say("", "少女の背に回った大庭の右手に、小さな黒い物が見える。", {"talk":false,"focus":"wide"});
    s.say("", "少女の身体に隠れていて、何を持っているかまでは分からない。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……じゃあ、どうして閉まったの？", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":20,"title":"撮影室・監視映像","loc":"撮影室　監視映像","map":"m11","actors":"tv,473,164,293,174 cop,476,235,125 P,266,397,115 F-,689,384","cue":["もう一度、拳を上げてみる","くしゃみの印と、拳を上げる時刻を比べる。"],"stage":"4.20","history":{"removed":[2,6,13,20,22,27,29,49,51,56,58],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "モニターの中の大庭がくしゃみをする。", {"talk":false,"focus":"wide"});
    s.say("大庭", "……へっくしょん！", {"talk":true,"focus":"cop"});
    s.say("", "しばらくすると、もう一度。", {"talk":false,"focus":"wide"});
    s.say("大庭", "……へっくしょん！", {"talk":true,"focus":"cop"});
    s.say("紫乃", "悠介君。ちょっと待って", {"talk":true,"focus":"partner"});
    s.say("", "くしゃみの時刻に印がつく。", {"talk":false,"focus":"wide"});
    s.say("", "時計が数十秒戻る。", {"talk":false,"focus":"wide"});
    s.say("", "大庭が顔を上げ、印のところでまたくしゃみ。", {"talk":false,"focus":"wide"});
    s.say("", "続いて天井が下がる。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "ちょっと、壁を殴るふりしてみて", {"talk":true,"focus":"partner"});
    s.choice("くしゃみの印と、拳を上げる時刻を比べる。", [["もう一度、拳を上げてみる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "悠介が拳を上げた時刻に二つ目の印。", {"talk":false,"focus":"wide"});
    s.say("", "何も起きない。", {"talk":false,"focus":"wide"});
    s.say("", "下ろして待つ。", {"talk":false,"focus":"wide"});
    s.say("", "また最初の印でくしゃみ、その直後に天井が下がる。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……録画？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "そうみたいね", {"talk":true,"focus":"partner"});
    s.say("", "モニターの裏に、隣室を確認できる小窓がある。", {"talk":false,"focus":"wide"});
    s.say("", "映像と同じ椅子に、ほどいた縄が置かれている。", {"talk":false,"focus":"wide"});
    s.say("", "大庭の姿はない。", {"talk":false,"focus":"wide"});
    s.say("悠介", "大庭さん、逃げられたんでしょうか", {"talk":true,"focus":"lead"});
    s.say("紫乃", "逃げたのかもしれない。犯人に連れていかれたのかもしれない", {"talk":true,"focus":"partner"});
    s.say("紫乃", "……最初から、自分であそこに座ったのかもしれない", {"talk":true,"focus":"partner"});
    s.say("", "今の大庭の居場所も、誰が映像を流しているのかも分からない。", {"talk":false,"focus":"wide"});
    s.say("", "小窓の向こうの部屋も行き止まりだ。", {"talk":false,"focus":"wide"});
    s.say("", "外壁は厚いコンクリートで、その先は土に埋まっている。", {"talk":false,"focus":"wide"});
    s.say("", "証明写真を撮るボックスが二台並んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "間は薄い仕切り一枚。", {"talk":false,"focus":"wide"});
    s.say("", "奥に独立した出口が一つずつある。", {"talk":false,"focus":"wide"});
    s.say("", "男『一人ずつお入りください』", {"talk":false,"focus":"wide"});
    s.say("", "男『見本と同じ顔の人だけ、外へ出ることができます』", {"talk":false,"focus":"wide"});
    s.say("", "二人がそれぞれの見本を確認する。", {"talk":false,"focus":"wide"});
    s.say("", "左は第一問で四番に座っていた紫乃の顔。", {"talk":false,"focus":"wide"});
    s.say("", "右も紫乃の顔だ。", {"talk":false,"focus":"wide"});
    s.say("", "撮影は二台一斉に一度だけ。", {"talk":false,"focus":"wide"});
    s.say("", "不合格の側には天井が落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が左を覗くと「撮影できます」。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が右を覗くと「顔が違います」。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が右へ移ると「撮影できます」。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……なるほどね", {"talk":true,"focus":"partner"});
    s.say("悠介", "これ、僕はどうやって出ればいいんでしょう", {"talk":true,"focus":"lead"});
    s.say("紫乃", "こいつ、私だけを外に出したいんだわ", {"talk":true,"focus":"partner"});
    s.say("", "二十八年前にも、自分が先に外へ出た。", {"talk":false,"focus":"wide"});
    s.say("", "その後ろで、母が死んだ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "ふざけんな……", {"talk":true,"focus":"partner","direction":{"gesture":["F","angry"]}});
    s.say("悠介", "久野さん？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "あんたを置いていくぐらいなら、こんなところから出なくていい", {"talk":true,"focus":"partner"});
    s.say("", "背後の戸が閉まり、天井が下がり始める。", {"talk":false,"focus":"wide"});
    s.say("", "残り三手。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"screen","id":"4.20.screen","battleTrial":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":21,"title":"第二問・変装","loc":"第二問　変装","map":"m14","actors":"F,329,328 F-,640,331 tag,327,170~悠介 tag,641,170~紫乃","cue":["二人で正面を向く","両方の鏡が「撮影できます」に変わった。"],"route":23,"stage":"4.21","history":{"removed":[1,3,5,10,12,14,19,21,23],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","move":[["F",315,395,"H"]]});
    s.say("悠介", "顔だけで判定してるんですよね？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "そうね", {"talk":true,"focus":"partner"});
    s.say("悠介", "ちょっと、こっち向いてもらえますか？", {"talk":true,"focus":"lead"});
    s.choice("悠介が紫乃の顔を正面から見る。", [["紫乃に変装する"]]);
    s.move(560, {"move":[["F",315,395,"F"]],"focus":"wide","sound":"wood"});
    s.say("", "紫乃の目の前に、もう一人の紫乃が現れる。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "…………", {"talk":true,"focus":"partner"});
    s.say("悠介", "どうです？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "ちょっと待ちなさい", {"talk":true,"focus":"partner"});
    s.say("", "紫乃は自分そっくりの相手をまじまじと見る。", {"talk":false,"focus":"wide"});
    s.say("", "声だけは悠介のままだ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "さっき消えたのもそうだけど、あんた、一体何なの？", {"talk":true,"focus":"partner"});
    s.say("悠介", "それはあとで……", {"talk":true,"focus":"lead"});
    s.say("紫乃", "今までこれで何したかも、あとで全部聞くからね", {"talk":true,"focus":"partner"});
    s.choice("両方の鏡が「撮影できます」に変わった。", [["二人で正面を向く"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["F",315,395,"F"],["F_2",664,390]],"flash":false});
    s.say("", "両方の写真に兎の二重丸がつき、二つの出口が開く。", {"talk":false,"focus":"wide"});
    s.say("", "二人が土間に出ると、悠介が変装を解く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":22,"title":"第二問・仕切りを外す","loc":"第二問　仕切りを外す","map":"m14","actors":"H+,536,366 F-,622,354 camera,415,366","cue":["身を伏せて紫乃を撮る","紫乃だけが鏡に映っている。"],"stage":"4.22","history":{"removed":[3,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "薄い仕切りを外した。", {"talk":false,"focus":"wide"});
    s.choice("隣のボックスが空いた。", [["二人で片方に入る",null,null]]);
    s.say("悠介", "久野さん、鏡を見ててください。", {"talk":true,"focus":"lead"});
    s.choice("紫乃だけが鏡に映っている。", [["身を伏せて紫乃を撮る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":true});
    s.say("", "カメラに写るのは紫乃の顔だけ。", {"talk":false,"focus":"wide"});
    s.say("", "二人のいる側の出口が開き、空になった隣のボックスに天井が落ちた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":23,"title":"旧職員棟・２階","loc":"旧職員棟　２階","map":"m38.n","actors":"H,361,387 F-,577,389 panel,465,156~ひなた団地　旧職員棟/２階　北口　→","cue":["調べる","廊下の案内板で現在地を確かめる"],"stage":"4.23","history":{"removed":[4,6,8,11,14,19,24,30],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "薄暗い土間の壁に、大きな夜景の写真が掛かっている。", {"talk":false,"focus":"wide"});
    s.say("", "見覚えのある白い団地。", {"talk":false,"focus":"wide"});
    s.say("", "二階のベランダには天体望遠鏡がある。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……これ、うちだわ", {"talk":true,"focus":"partner"});
    s.say("悠介", "え？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "あのベランダ、私の部屋。ほら、望遠鏡があるでしょ", {"talk":true,"focus":"partner"});
    s.say("", "写真の下の方に赤い布が見える。", {"talk":false,"focus":"wide"});
    s.say("悠介", "あれ、ひなた湯の暖簾じゃないですか？", {"talk":true,"focus":"lead"});
    s.say("", "次の瞬間、赤い暖簾が風に揺れた。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……えっ？", {"talk":true,"focus":"partner"});
    s.say("", "悠介が近づいて調べる。", {"talk":false,"focus":"wide"});
    s.say("", "額に見えたのは大きな窓の枠だった。", {"talk":false,"focus":"wide"});
    s.say("", "眼下の噴水の横を、応援に来たパトカーが走っていく。", {"talk":false,"focus":"wide"});
    s.say("悠介", "ここ、団地の中ですよ！", {"talk":true,"focus":"lead"});
    s.say("", "ひなた団地の敷地のはずれに建つ旧職員棟、その二階。", {"talk":false,"focus":"wide"});
    s.say("", "建物は山の斜面にあって、裏の坂を上れば二階の搬入口まで車をつけられる。", {"talk":false,"focus":"wide"});
    s.say("", "トラックは遠回りして、同じ団地に戻ってきていた。", {"talk":false,"focus":"wide"});
    s.choice("廊下の案内板で現在地を確かめる", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "案内板の「北口」を見た悠介は悠介の鍵束を開く。", {"talk":false,"focus":"wide"});
    s.say("", "一度も使ったことのない「旧職員棟・北口」の鍵がある。", {"talk":false,"focus":"wide"});
    s.say("", "窓際で無線が通じた。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "久野です。旧職員棟、北側二階。被監禁者二名、生存。もう一名の所在を確認中。正面と北口、", {"talk":true,"focus":"partner"});
    s.say("紫乃", "両方に人を回してください", {"talk":true,"focus":"partner"});
    s.say("", "外廊下で足音がした。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":24,"title":"鉄扉の向こう","loc":"鉄扉の向こう","map":"m13","actors":"H,190,399 F,306,375 cop,628,326,117 camera,783,295","route":["大庭が出口に立っている",["二人で走る",25],["姿を消して待つ",26]],"stage":"4.24","history":{"removed":[3,6,15,17,19],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "紫乃ちゃん！", {"talk":false,"focus":"wide"});
    s.say("", "開いている最後の鉄扉の向こうに、制服姿の大庭が立っている。", {"talk":false,"focus":"wide"});
    s.say("大庭", "よかった！ 無事だったんだね！", {"talk":true,"focus":"cop"});
    s.say("", "大庭は両手を広げる。", {"talk":false,"focus":"wide"});
    s.say("大庭", "もう大丈夫だ。こっちへおいで！", {"talk":true,"focus":"cop"});
    s.say("", "紫乃は動けなくなる。", {"talk":false,"focus":"wide"});
    s.say("", "重い鉄扉。", {"talk":false,"focus":"wide"});
    s.say("", "その向こうから自分を呼ぶ、制服姿の巡査。", {"talk":false,"focus":"wide"});
    s.say("", "そして今度も、自分の背後にはまだ部屋から出ていない人が一人いる。", {"talk":false,"focus":"wide"});
    s.say("", "大庭の斜め後ろに三脚が立っている。", {"talk":false,"focus":"wide"});
    s.say("", "カメラのレンズは、扉と大庭の両腕を横から撮影する位置に向いている。", {"talk":false,"focus":"wide"});
    s.say("", "大庭は右手を背中に回している。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "悠介君", {"talk":true,"focus":"partner"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "あの日、あの人も、あそこにカメラがあるのを知ってたのかしら", {"talk":true,"focus":"partner"});
    s.choice("大庭が出口に立っている", [["二人で走る",25],["姿を消して待つ",26]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":25,"title":"旧職員棟・裏階段","loc":"旧職員棟　裏階段","map":"m38.n","actors":"F,258,375 H,365,376 o25!,648,324,83","cue":["鍵を選ぶ","裏階段を通って先回りする"],"route":28,"puzzle":["大庭が向かったのは？","旧職員棟・北口","正門","正門には警官がいる。廊下の案内板には、もう一つ階段があった。"],"stage":"4.25","history":{"removed":[9,11,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "悠介と紫乃が一緒に出口へ走る。", {"talk":false,"focus":"wide"});
    s.say("", "二人目の姿を見た大庭の表情が変わった。", {"talk":false,"focus":"wide"});
    s.say("大庭", "なんで……", {"talk":true,"focus":"cop"});
    s.say("", "短い電子音。", {"talk":false,"focus":"wide"});
    s.say("", "大庭の背後で黒い送信機が光り、鉄扉が一段下がる。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が敷居に入ると扉が止まる。", {"talk":false,"focus":"wide"});
    s.say("", "落下音。", {"talk":false,"focus":"wide"});
    s.say("", "三脚が倒れ、大庭は階段へ走る。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "北口へ行った！", {"talk":true,"focus":"partner"});
    s.say("悠介", "僕、そこの鍵を持ってます！", {"talk":true,"focus":"lead"});
    s.say("", "大庭は途中で防火扉を閉める。", {"talk":false,"focus":"wide"});
    s.label("ask");
    s.choice("大庭が向かったのは？", [["旧職員棟・北口","yes"],["正門","no"]], {"solution":0});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "正門には警官がいる。廊下の案内板には、もう一つ階段があった。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"metal","flash":false});
    s.say("", "北側に呼んでおいた警察官と挟み撃ちにし、紫乃が大庭を逮捕する。", {"talk":false,"focus":"wide"});
    s.say("", "黒い送信機を押収。", {"talk":false,"focus":"wide"});
    s.say("", "倒れたカメラに写っていたのは床だけだ。", {"talk":false,"focus":"wide"});
    s.say("", "後に旧職員棟の録画機器から人質映像の続きが見つかる。", {"talk":false,"focus":"wide"});
    s.say("", "大庭は自分で縄をほどき、カメラの前で何度も少女を抱き上げる練習をしていた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":26,"title":"旧職員棟・鉄扉","loc":"旧職員棟　鉄扉","map":"m13","actors":"H,379,395 F,497,375 cop,676,367,120 camera,798,294","cue":["鉄扉を支える","大庭の右手が背中に隠れた。"],"stage":"4.26","history":{"removed":[1,3,5,11,13,15,19,23,25,27,29,33,47],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "久野さん。一人で出ていってください", {"talk":true,"focus":"lead"});
    s.say("紫乃", "何言ってんのよ", {"talk":true,"focus":"partner"});
    s.say("悠介", "僕はここにいます", {"talk":true,"focus":"lead"});
    s.choice("紫乃のすぐ隣で。", [["透明になる"]]);
    s.move(560, {"move":[["H",379,395,"H?"]],"focus":"wide","sound":"wood"});
    s.say("", "紫乃は誰もいないように見える場所に手を伸ばす。", {"talk":false,"focus":"wide"});
    s.say("", "トラックの前でそうしたように、悠介の腕に触れる。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……いる", {"talk":true,"focus":"partner"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "よし", {"talk":true,"focus":"partner"});
    s.say("", "紫乃が一人で鉄扉をくぐる。", {"talk":false,"focus":"wide"});
    s.say("", "大庭の顔が喜びに満ちる。", {"talk":false,"focus":"wide"});
    s.say("大庭", "紫乃ちゃん！", {"talk":true,"focus":"cop"});
    s.say("", "大庭が両腕を広げる。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃はその胸に両手をつき、二十八年前と同じ言葉を口にする。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "お巡りさん", {"talk":true,"focus":"partner"});
    s.say("大庭", "なんだい？", {"talk":true,"focus":"cop"});
    s.say("紫乃", "中にまだ一人いるんです。助けてください", {"talk":true,"focus":"partner"});
    s.choice("大庭の右手が背中に隠れた。", [["鉄扉を支える"]]);
    s.move(790, {"focus":"wide","sound":"metal","move":[["H",381,373,"H?"]],"flash":false});
    s.say("", "大庭が微笑む。", {"talk":false,"focus":"wide"});
    s.say("大庭", "今度は、ちゃんと抱きついてくれよ", {"talk":true,"focus":"cop"});
    s.say("", "電子音。", {"talk":false,"focus":"wide"});
    s.say("", "鉄扉の落下音に、奥の椅子が押し潰される音が続く。", {"talk":false,"focus":"wide"});
    s.say("", "大庭の背に隠れた右手はこの角度からは見えない。", {"talk":false,"focus":"wide"});
    s.say("", "ところが、鉄扉は途中で止まっている。", {"talk":false,"focus":"wide"});
    s.say("大庭", "……？", {"talk":true,"focus":"cop"});
    s.say("", "もう一度、送信機を押す。", {"talk":false,"focus":"wide"});
    s.say("", "動かない。", {"talk":false,"focus":"wide"});
    s.choice("電子音がもう一度鳴った。", [["支えたまま姿を戻す"]]);
    s.move(560, {"move":[["H",381,373,"H"]],"focus":"wide","sound":"wood"});
    s.say("", "鉄扉の下に、両手で扉を支えている悠介の姿が現れる。", {"talk":false,"focus":"wide"});
    s.say("大庭", "なっ……！", {"talk":true,"focus":"cop"});
    s.say("", "紫乃が送信機を持った大庭の腕をつかむ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "ねえ、お巡りさん", {"talk":true,"focus":"partner"});
    s.say("紫乃", "あの日も私、こうやって頼んだよね", {"talk":true,"focus":"partner"});
    s.say("", "大庭が一歩退く。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が正面に回り込む。", {"talk":false,"focus":"wide"});
    s.choice("紫乃が大庭の正面に回り込んだ。", [["手錠を掛ける"]]);
    s.say("", "金具が二度鳴るが、閉まる音がしない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":27,"title":"三脚のカメラ","loc":"三脚のカメラ","map":"m13","actors":"H,238,379 F,380,345 cop,601,340,128 o15*,677,322,59 camera,787,358","cue":["再生する","大庭の背中側から撮った一枚"],"stage":"4.27","history":{"removed":[1,3,5,7,22],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "久野さん、代わりますか？", {"talk":true,"focus":"lead"});
    s.say("紫乃", "そこ、放さないで！", {"talk":true,"focus":"partner"});
    s.say("悠介", "……はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "すぐ済むから", {"talk":true,"focus":"partner"});
    s.say("", "手錠の掛かる音がする。", {"talk":false,"focus":"wide"});
    s.say("", "応援の警察官に大庭を引き渡し、紫乃は鉄扉を支えている悠介のところへ戻る。", {"talk":false,"focus":"wide","direction":{"move":[["F",320,429,"F-"]]}});
    s.say("紫乃", "悠介君、こっち", {"talk":true,"focus":"partner"});
    s.say("", "扉の下にいる悠介を外側の一マスへ動かす。", {"talk":false,"focus":"wide"});
    s.say("", "敷居が空いても扉はまだ止まっている。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が悠介の足元を確かめる。", {"talk":false,"focus":"wide","direction":{"gesture":["F","inspectGround"]}});
    s.say("紫乃", "もういいよ。今度は、放していい", {"talk":true,"focus":"partner"});
    s.say("", "二人の背後で重い鉄扉が落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "二十八年前と同じ音だった。", {"talk":false,"focus":"wide"});
    s.say("", "今度は二人とも外にいる。", {"talk":false,"focus":"wide"});
    s.say("", "二十八年前、少女の背中に隠れていた大庭の右手。", {"talk":false,"focus":"wide"});
    s.say("", "今度の一枚には、黒い送信機のボタンを押す親指まで写っていた。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が大庭の欲しがっていた写真を証拠品の袋に収める。", {"talk":false,"focus":"wide"});
    s.choice("大庭の背中側から撮った一枚", [["再生する"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":28,"title":"最初の救出","loc":"最初の救出","map":"m13.past","actors":"cop-,336,351,115 W-,563,344 H-,718,408 tag,448,160~最初の救出","route":["署内　白井が撮った三コマ",["捜査資料を開く",29],["二コマ目に進む",30]],"stage":"4.28","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "「逮捕から数日後 署内」。", {"talk":false,"focus":"wide"});
    s.say("", "同僚が紫乃の前に押収した送信機を置く。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "お母さんまで出られたのに、どうして閉めたんですか", {"talk":true,"focus":"partner"});
    s.choice("署内　白井が撮った三コマ", [["捜査資料を開く",29],["二コマ目に進む",30]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":29,"title":"残された記録","loc":"残された記録","map":"m13.d","actors":"seats,0,334 camera,471,413 panel,476,131~最初の事件/二人とも解けなかった","stage":"4.29","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.label("files");
    s.choice("駐在所　最初の救出", [["川から引き上げた少年の写真を見る",null,null]]);
    s.say("大庭の供述", "学校の帰り、四時十分になるとね、向こうの角から声がするんです", {"talk":true,"focus":"wide"});
    s.say("少年の声", "お巡りさーん！", {"talk":true,"focus":"wide"});
    s.choice("転居を知らせるはがき", [["巡回記録を重ねる",null,null]]);
    s.say("", "川沿いを何度も往復した跡がある。", {"talk":false,"focus":"wide"});
    s.say("大庭の供述", "誰も落ちませんでした。あんなに毎日、通ったんですけどね", {"talk":true,"focus":"wide"});
    s.say("", "一件目の監視写真。天井の下には二人。隣の写真では三人。どちらの扉の外にも制服の大庭がいる。", {"talk":false,"focus":"wide"});
    s.choice("二件の死者　計五人", [["聴取記録を聞く",null,null]]);
    s.say("聴取官", "途中で止められましたね", {"talk":true,"focus":"wide"});
    s.say("大庭", "はい", {"talk":true,"focus":"cop"});
    s.say("聴取官", "どうして", {"talk":true,"focus":"wide"});
    s.say("大庭", "開けた時、私を見てほしかったんです。自分で解いて出てくるまで、待ってました", {"talk":true,"focus":"cop"});
    s.choice("三件目　母が席を選び直した時刻", [["白井への通話を再生する",null,null]]);
    s.say("大庭", "入口に来てください。今から私が助けます", {"talk":true,"focus":"cop"});
    s.choice("署内", [["資料を閉じる",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":30,"title":"鉄扉の前・右手","loc":"鉄扉の前　右手","map":"m13.past","actors":"lil-,526,381,78 cop,584,377,136 o15*,659,336,53","stage":"4.30","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("白井の写真", [["二コマ目に進む",null,null]]);
    s.say("", "抱き上げられた紫乃の両手が、大庭の胸を押している。右端の戸口には母。", {"talk":false,"focus":"wide"});
    s.choice("三コマ目", [["二枚を重ねる",null,null]]);
    s.say("", "母の立っていた戸口が切れている。紫乃の両手は一度も大庭の背中に回っていない。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "……あの時だ。写真展の話、私が断った時", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":31,"title":"大庭の机","loc":"大庭の机","map":"m9.past","actors":"F,349,354 cop,599,354,113 o20,452,259,93","stage":"4.31","history":{"removed":[3,13,15,17,19],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "額に収まっているのは、母が切れている方の新聞写真だ。", {"talk":false,"focus":"wide"});
    s.say("", "大庭は二十八年間、この写真を指しては人に話していた。", {"talk":false,"focus":"wide"});
    s.say("大庭", "この子、今は刑事なんですよ", {"talk":true,"focus":"cop"});
    s.say("大庭", "私に憧れて警察官になったんです", {"talk":true,"focus":"cop"});
    s.say("", "「定年の二か月前」。", {"talk":false,"focus":"wide"});
    s.say("", "写真展の企画書がその額の横に置かれる。", {"talk":false,"focus":"wide"});
    s.say("", "大庭が紫乃に記念撮影を持ちかける。", {"talk":false,"focus":"wide"});
    s.say("大庭", "せっかくだから、昔と同じ格好で撮ろうじゃないか", {"talk":true,"focus":"cop"});
    s.say("", "紫乃は断った。", {"talk":false,"focus":"wide"});
    s.say("大庭", "君が私に憧れて警察官になったって話も、一緒に紹介してもらおうと思ってね", {"talk":true,"focus":"cop"});
    s.say("", "紫乃は、長年我慢していたことを初めて口にした。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "私、お母さんを殺した奴を捕まえたくて刑事になったんです", {"talk":true,"focus":"partner"});
    s.say("大庭", "……え？", {"talk":true,"focus":"cop"});
    s.say("紫乃", "あなたに憧れたことなんて、一度もありません", {"talk":true,"focus":"partner"});
    s.say("紫乃", "あの写真だって、私、あなたを押してるんですよ。お母さんのところへ戻りたかったから", {"talk":true,"focus":"partner"});
    s.say("", "大庭の机に写真展の企画書が残った。", {"talk":false,"focus":"wide"});
    s.move(730, {"place":"旧職員棟","sound":"metal"});
    s.say("", "巡回用の鍵で戸を開けた大庭が、一番の札の椅子を運び込んだ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":32,"title":"写真館・白井の証言","loc":"写真館　白井の証言","map":"m11.past","actors":"ins-,341,372,113 cop,661,378,116 camera,518,329","stage":"4.32","history":{"removed":[3,6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "その準備が進んでいた頃、白井が写真の右端に紫乃の母を見つけた。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃に電話したあと、当時そこにいたもう一人にも連絡していた。", {"talk":false,"focus":"wide"});
    s.say("白井", "大庭さん、ちょっと聞きたいことがあるんですがね", {"talk":true,"focus":"ins"});
    s.say("白井", "お母さん、まだ生きてたんですよ。あの子を抱き上げたときに", {"talk":true,"focus":"ins"});
    s.say("白井", "あのあと、何があったんです？", {"talk":true,"focus":"ins"});
    s.say("", "大庭は写真展の準備を手伝う立場を利用して白井の店に入り、", {"talk":false,"focus":"wide"});
    s.say("", "既存の照明と背景幕の昇降設備を使って白井を殺した。", {"talk":false,"focus":"wide"});
    s.say("", "見本どおりに座った白井の写真に、あの兎を残した。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が見れば、母と同じように正解した人がまた死んだと気づく。", {"talk":false,"focus":"wide"});
    s.say("", "店からネガの保管袋を持ち去り、見学廊の額からも写真を抜いた。", {"talk":false,"focus":"wide"});
    s.say("", "白井が切り分けた一続きのフィルムだけは、まだ引き伸ばし機に挟まっていた。", {"talk":false,"focus":"wide"});
    s.say("", "大庭はそれを見落とし、台車ごと機材をトラックへ戻した。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃なら白井が残した写真を探しに来る。", {"talk":false,"focus":"wide"});
    s.say("", "搬出口の先には、女性が助けを求める声を仕込んだ移動写真館が待っている。", {"talk":false,"focus":"wide"});
    s.say("", "見学廊で悠介と紫乃に別れた大庭は、搬出口から運転席へ先回りしていた。", {"talk":false,"focus":"wide"});
    s.say("", "当初は第一問のもう一人の席に、帽子をかぶせた人形を置くつもりだった。", {"talk":false,"focus":"wide"});
    s.say("", "ところが、紫乃と一緒に悠介が乗り込んだ。", {"talk":false,"focus":"wide"});
    s.say("", "大庭にとっては願ってもないことだった。", {"talk":false,"focus":"wide"});
    s.say("大庭の供述", "今度も一人だけ助けたら、私を頼ってくれると思ったんです", {"talk":true,"focus":"wide"});
    s.say("", "署内。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が供述調書を閉じる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":33,"title":"写真展・片付け","loc":"写真展　片付け","map":"m10","actors":"H,330,383 F-,511,362 camera,608,370","stage":"4.33","history":{"removed":[3,5,7,17,23,25,27,29],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "延期になった写真展の会場。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が貸し出した脚立を回収しに行くと、紫乃が一人で展示物を片づけている。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "取り調べの内容、聞いたわ", {"talk":true,"focus":"partner"});
    s.say("悠介", "……はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "お母さんが出てきたら、私がお母さんのほうに行っちゃうからだって", {"talk":true,"focus":"partner"});
    s.say("", "悠介は何も言えない。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "そりゃ、行くわよ", {"talk":true,"focus":"partner"});
    s.say("紫乃", "お母さんだもん", {"talk":true,"focus":"partner"});
    s.say("", "そのすぐ後ろで、出口までたどり着いている母親。", {"talk":false,"focus":"wide"});
    s.say("", "左右の端まで入った一枚だ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "こんなところまで来てたんだね、お母さん", {"talk":true,"focus":"partner"});
    s.say("", "あとほんの数歩で外へ出られるところだった。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "私さ。ずっと、あの部屋の椅子に座ってるお母さんのことばっかり思い出してたの", {"talk":true,"focus":"partner"});
    s.say("紫乃", "帽子、曲がってるって", {"talk":true,"focus":"partner"});
    s.say("", "声だけが一度重なる。", {"talk":false,"focus":"wide"});
    s.say("母", "ほら、帽子曲がってる", {"talk":true,"focus":"W"});
    s.say("", "紫乃が見ている写真の母は、椅子を立って戸口まで来ている。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "私、ちゃんとお巡りさんを呼んだんだよね", {"talk":true,"focus":"partner"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "お母さんに言われたとおりに", {"talk":true,"focus":"partner"});
    s.say("悠介", "はい", {"talk":true,"focus":"lead"});
    s.say("紫乃", "……よりにもよって、あいつを呼んじゃったんだね", {"talk":true,"focus":"partner"});
    s.say("", "しばらく二人とも黙っている。", {"talk":false,"focus":"wide"});
    s.say("", "やがて紫乃は、空になっていた額縁を悠介に渡した。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "これ、入れるの手伝ってくれる？", {"talk":true,"focus":"partner"});
    s.say("", "空の額に写真を置く。", {"talk":false,"focus":"wide"});
    s.say("", "「額に収める」。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が額の反対側を支え、二人で壁に掛ける。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":34,"title":"卒業式","loc":"卒業式","map":"m16","actors":"H,204,393 camera,275,362 F,514,341 school,675,341,92 pic,592,304,131","stage":"4.34","history":{"removed":[3,14,16,22,31,34],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "後日、悠介のもとに紫乃から電話がかかってくる。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃『悠介君、今度の日曜日、空いてる？", {"talk":false,"focus":"wide"});
    s.say("悠介", "はい。何かありました？", {"talk":true,"focus":"lead"});
    s.say("", "紫乃『娘の卒業式なのよ』", {"talk":false,"focus":"wide"});
    s.say("悠介", "おめでとうございます", {"talk":true,"focus":"lead"});
    s.say("", "紫乃『それでね。", {"talk":false,"focus":"wide"});
    s.say("", "ちょっと、写真を撮ってほしくて』", {"talk":false,"focus":"wide"});
    s.say("悠介", "僕がですか？ 久野さんのほうが上手じゃ……", {"talk":true,"focus":"lead"});
    s.say("", "紫乃『私も写りたいのよ』", {"talk":false,"focus":"wide"});
    s.say("", "卒業式当日。", {"talk":false,"focus":"wide"});
    s.say("", "卒業証書を手にした七海の隣に紫乃が立つ。", {"talk":false,"focus":"wide"});
    s.say("", "紺色のブラウスの袖口には、小さな白い星の刺繍が一つ。", {"talk":false,"focus":"wide"});
    s.say("七海", "お母さん、大丈夫？ 嫌だったら無理しなくていいよ", {"talk":true,"focus":"school"});
    s.say("紫乃", "ちょっと待って", {"talk":true,"focus":"partner"});
    s.say("", "ファインダーに母娘を入れる。", {"talk":false,"focus":"wide"});
    s.say("", "七海との間が一歩空いたまま。", {"talk":false,"focus":"wide"});
    s.say("", "「ちょっと待って」の間はシャッターを切らず、紫乃の方から声を掛けるのを待つ。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "七海、あんた、もうちょっとこっち来なさい", {"talk":true,"focus":"partner"});
    s.say("七海", "ん？", {"talk":true,"focus":"school"});
    s.say("", "紫乃が娘を思い切り抱き締める。", {"talk":false,"focus":"wide"});
    s.say("七海", "ちょっと、お母さん！ 苦しいって！", {"talk":true,"focus":"school"});
    s.say("", "七海は笑いながら母親の胸を両手で押す。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃が七海に寄ったら「撮る」。", {"talk":false,"focus":"wide"});
    s.say("", "シャッター音のあと、卒業写真が一枚だけ出る。", {"talk":false,"focus":"wide"});
    s.say("", "紫乃は娘を抱き締め、七海は笑って母の胸を両手で押している。", {"talk":false,"focus":"wide"});
    s.say("", "昔の新聞写真は重ねない。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……撮り直しましょうか？", {"talk":true,"focus":"lead"});
    s.say("", "紫乃は写真を確かめて笑う。", {"talk":false,"focus":"wide"});
    s.say("紫乃", "ううん。今の、私が抱きついたんだって、ちゃんと写ってる？", {"talk":true,"focus":"partner"});
    s.say("", "後日、管理室にも一枚届いた卒業写真。", {"talk":false,"focus":"wide"});
    s.say("", "右下には、カメラに不慣れな悠介の指がほんの少し写り込んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "海の上で同じ写真を見た航から、悠介に短いメールが届く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":4,"chapter":35,"title":"二人で過ごす","loc":"星見部屋の外","map":"C1.n","actors":"H,363,373 F-,534,368 o3,652,389,73","date":["僕のことだけ考えていて","「今、それを白状したつもりよ」紫乃が横目で笑った。","七海から送られてきた星の写真を、紫乃と二人で撮影者別に分ける。紫乃が星を一つも見ずに「これは航」。右下に丸い指の先が少しだけ写っている。"],"stage":"4.35","history":{"removed":[1,3,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("悠介", "代わりましょうか", {"talk":true,"focus":"lead"});
    s.say("紫乃", "ううん。今日は私も写る。タイマー、お願い", {"talk":true,"focus":"partner"});
    s.choice("三脚のカメラ", [["タイマーを押して戻る",null,null]]);
    s.choice("どう答える？", [["僕のことだけ考えていて","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「今、それを白状したつもりよ」紫乃が横目で笑った。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "七海から送られてきた星の写真を、紫乃と二人で撮影者別に分ける。紫乃が星を一つも見ずに「これは航」。", {"talk":false,"focus":"wide"});
    s.say("", "右下に丸い指の先が少しだけ写っている。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  5: {"k":5,"name":"香織","full":"安井 香織","title":"風呂から上がれない",shots:[
  Scenario.define({"person":5,"chapter":1,"title":"風呂から上がれない","loc":"14:00　２号棟・管理室","layout":"5-7","map":"desk","actors":"H+,451,385,112","stage":"layout.5.1","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(490, {"sound":"bell"});
    s.choice("管理室の電話", [["受話器を取る"]]);
    s.say("女の声", "すみません、一号棟の階段まで来ていただけませんか", {"talk":true,"focus":"wide"});
    s.say("悠介", "どなたか転びました？", {"talk":true,"focus":"lead"});
    s.say("女の声", "主人がもう三十分も踊り場から動かないんです。私が行くと、先に上がってろって", {"talk":true,"focus":"wide"});
    s.say("悠介", "いま何階ですか？", {"talk":true,"focus":"lead"});
    s.say("女の声", "二階に上がる途中です。坂口です。うちの玄関から見えます", {"talk":true,"focus":"wide"});
    s.say("悠介", "すぐ行きます。そこで待っててください", {"talk":true,"focus":"lead"});
    s.choice("１号棟", [["階段へ向かう"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":2,"title":"一号棟の下足番","loc":"14:04　１号棟・踊り場","layout":"5-12","map":"ksLanding","actors":"gran,756,230,97 oldm,511,376,111 H+,414,469,111","stage":"layout.5.2","history":{"removed":[2,7,16],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("坂口", "おい、下足番。わしの下駄を出せ。", {"talk":true,"focus":"wide"});
    s.say("悠介", "坂口さん、僕です。ここの用務員の", {"talk":true,"focus":"lead"});
    s.say("坂口", "ここで脱いだんだ。おまえに預けた", {"talk":true,"focus":"wide"});
    s.say("坂口の妻", "この人、下駄なんて一足も持ってませんよ", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["F",646,314,"F-",106]],"sound":"wood"});
    s.say("香織", "坂口さん。私の声、聞こえます？", {"talk":true,"focus":"partner"});
    s.say("坂口", "おい、下足番。", {"talk":true,"focus":"wide"});
    s.say("香織", "……ちょっと、ご本人に代わってもらいますね。", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"bell","flash":true});
    s.say("坂口", "……あれ。おれ、パンツは？", {"talk":true,"focus":"wide"});
    s.say("坂口の妻", "はいてます。ズボンも。私がはかせました。", {"talk":true,"focus":"wide"});
    s.move(490, {"sound":"bell"});
    s.say("澪・電話", "用務員さん？ 三号棟と五号棟からも、いま、似たような電話があったの。", {"talk":true,"focus":"wide"});
    s.say("悠介", "そちらの二人も、ご家族と管理室に来てもらえますか。僕らもそちらへ。", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":3,"title":"三人とも風呂にいた？","loc":"14:17　管理室・奥の待合","layout":"5-23","map":"ksWaiting","actors":"oldm-,372,243,104 matron,511,243,106 chef,693,243,107 H+,372,385,112 F+,614,384,115","opening":{"decor":""},"stage":"layout.5.3","history":{"removed":[3,6,9,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","decor":""});
    s.say("店の奥さん", "おい、下足番。わしの下駄を出せ。", {"talk":true,"focus":"wide"});
    s.say("五号棟の爺さん", "ここで脱いだんだ。おまえに預けた。", {"talk":true,"focus":"wide"});
    s.say("香織", "声まで坂口さんとおんなじ。……二人とも、聞こえますか。", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"bell","flash":true});
    s.say("悠介", "最後に覚えてること、順番に聞かせてもらえますか。", {"talk":true,"focus":"lead"});
    s.task("witnesses", {"people":[["坂口","風呂がぬるくてな。湯を足そうとしたら、蛇口から男の声がして"],["店の奥さん","店先の水道で染み抜きしてたの。蛇口のところで男の声がしたわ"],["五号棟の爺さん","金魚の水替えだよ。蛇口をひねったら、誰かしゃべっとるんだ"]]});
    s.say("香織", "お風呂に入ってたの、坂口さんだけか", {"talk":true,"focus":"partner"});
    s.say("悠介", "三軒とも蛇口だ。澪さん、断水の放送を。汲んだ水も使わないようにって", {"talk":true,"focus":"lead"});
    s.choice("管理室の電話", [["設備係に聞く"]]);
    s.say("悠介", "今朝、何か変えました？", {"talk":true,"focus":"lead"});
    s.say("係員", "一号井が工事でね。今朝から二号井だよ。いま止める", {"talk":true,"focus":"wide"});
    s.say("悠介", "屋上のタンクも空にしてください。三棟ともあそこを通ってる", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":4,"title":"屋上の女","loc":"14:31　高置水槽","layout":"5-31","map":"ksRoof","actors":"H,182,402,112 F,345,439,106 gh,709,333,124","opening":{"move":[["gh",null]]},"stage":"layout.5.4","history":{"removed":[5,17],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","move":[["gh",null]]});
    s.choice("高置水槽", [["水位計を調べる"]]);
    s.choice("水位　０", [["水槽の右へ回る"]]);
    s.say("女の声", "……誰か。誰か、助けて", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["gh",709,333,"gh",124]]});
    s.say("悠介", "もう大丈夫ですよ。こっちから出られます", {"talk":true,"focus":"lead"});
    s.say("水槽の女", "下から、あの人がついてくる", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["F",470,417]]});
    s.move(740, {"move":[["gh",780,333]]});
    s.choice("屋上の扉", [["通り道を空ける"]]);
    s.say("悠介", "ちょっと、そっちに寄ってもらえます？", {"talk":true,"focus":"lead"});
    s.move(740, {"move":[["F",365,479]]});
    s.move(1450, {"move":[["gh",206,345]]});
    s.say("水槽の女", "もう一人、下にいるの。砂の所に", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["gh",null]]});
    s.say("悠介", "砂？ ……地下のろ過池か", {"talk":true,"focus":"lead"});
    s.say("香織", "その前に、三人がどうしてるか聞いてくれる？", {"talk":true,"focus":"partner"});
    s.choice("携帯電話", [["待合に電話する"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":5,"title":"一度目の再発","loc":"14:35　管理室・奥の待合","layout":"5-37","map":"ksWaiting","actors":"oldm-,372,243,104 matron,511,243,106 chef,693,243,107 w1+,373,371,111","stage":"layout.5.5","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("澪", "三人とも、ちゃんとお話しできてる。今、坂口さんに代わるわね。", {"talk":true,"focus":"wide"});
    s.say("坂口", "さっきは世話になったな、用務員さん。おれ、もう……", {"talk":true,"focus":"wide"});
    s.move(490, {"sound":"wood"});
    s.say("坂口", "おい、下足番。わしの下駄を出せ。", {"talk":true,"focus":"wide"});
    s.say("店の奥さん", "おい、下足番", {"talk":true,"focus":"wide"});
    s.say("澪", "聞こえた？ こっち、誰も水なんか使ってないのよ", {"talk":true,"focus":"wide"});
    s.say("悠介", "三人はそこに。地下のろ過池へ行きます。屋上へ上げる前に、井戸の水をそこで砂に通してるんです", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":6,"title":"砂の上の足音","loc":"14:46　地下・ろ過池","layout":"5-43","map":"ksFilter","actors":"F,85,381,99 H,435,499,108 monk,630,495,115","opening":{"move":[["F",391,462],["H",212,497]]},"stage":"layout.5.6","history":{"removed":[5,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","move":[["F",391,462],["H",212,497]]});
    s.say("砂まみれの男", "その女をこっちへ寄こすな！", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["F",85,381],["H",435,499]],"order":["F","H"]});
    s.say("砂まみれの男", "上に女が一人おらんかったか。わしと一緒に逃げたんだ", {"talk":true,"focus":"wide"});
    s.choice("砂まみれの男", [["悠介で話しかける"]]);
    s.say("悠介", "屋上で会いましたよ。先に逃げました。あなたがここにいるって教えてくれました", {"talk":true,"focus":"lead"});
    s.say("砂まみれの男", "……そうか。あいつ、出られたか", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["monk",903,426]]});
    s.move(740, {"move":[["monk",964,338]]});
    s.move(740, {"move":[["monk",null]]});
    s.say("悠介", "……あの人も、香織さんが近づいた時だけ、下がりましたね", {"talk":true,"focus":"lead"});
    s.say("香織", "私、祓うのが仕事だもの", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":7,"title":"二号井","loc":"14:51　浄水設備・操作室","layout":"5-49","map":"ksControl","actors":"tech-,227,362,108 H-,451,373,112 F-,713,360,109","stage":"layout.5.7","history":{"removed":[5,11,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(490, {"sound":"bell"});
    s.say("澪・電話", "今度もいったん戻ったの。今、電話を三人のそばに置くわよ。", {"talk":true,"focus":"wide"});
    s.say("電話の向こうの三人", "おい、下足番。わしの下駄を出せ。", {"talk":true,"focus":"wide"});
    s.choice("操作室", [["二号井の図面を調べる"]]);
    s.say("悠介", "二号井の図面、見せてもらえますか。底の、この点線は？", {"talk":true,"focus":"lead"});
    s.say("係員", "岩の割れ目。ひなた湯の真下まで続いてるよ", {"talk":true,"focus":"wide"});
    s.say("悠介", "番台の下だ。……澪さん、そこ、何かありました？", {"talk":true,"focus":"lead"});
    s.say("澪・電話", "昔の大湯船。悪霊が人を引きずり込むんで、湧き口ごと塞いだの。", {"talk":true,"focus":"wide"});
    s.say("澪・電話", "山からお湯を引いたのは、そのあとよ。", {"talk":true,"focus":"wide"});
    s.say("香織", "二号井の水に、そこの霊が混じったとしたら？", {"talk":true,"focus":"partner"});
    s.say("悠介", "二号井は止めたままでお願いします。僕、図面を借りていきます。", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":8,"title":"番台の下","loc":"15:00　ひなた湯・番台","layout":"5-57","map":"lobby","actors":"w1-,510,177,102 H,313,340,113 F-,670,342,111","stage":"layout.5.8","history":{"removed":[2,5,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("澪", "こっちが古い館内図。二号井と、この大湯船がつながるのね。", {"talk":true,"focus":"wide"});
    s.say("香織", "下を見せてください。三人に憑いたものを、元から祓います。", {"talk":true,"focus":"partner"});
    s.say("澪", "鍵は開けるわ。でも、湧き口の封印には触らないで。", {"talk":true,"focus":"wide"});
    s.say("悠介", "閉じたときのこと、もう少し分かりませんか。どんな霊だったのかとか。", {"talk":true,"focus":"lead"});
    s.say("澪", "温泉寺で縁起を刷り直してるの。絵の続きを見た人に聞いてみる", {"talk":true,"focus":"wide"});
    s.say("香織", "じゃ、行きましょう。用務員さん", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["F",1010,333]]});
    s.move(740, {"move":[["H",1020,331]]});
    s.move(490, {"sound":"bell"});
    s.say("澪", "安井さん？ 香織さんが今、昔の大湯船に……", {"talk":true,"focus":"wide"});
    s.say("男の声", "下へは？ もう下りたんですか！", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":9,"title":"約束","loc":"15:04　旧大湯船","layout":"5-62","map":"ksSeal","actors":"H,276,339,112 F-,661,313,115","opening":{"move":[["H",374,211]]},"stage":"layout.5.9","history":{"removed":[1,5,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","move":[["H",374,211]]});
    s.say("香織", "用務員さん。そこ、左に立って", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["H",276,339]]});
    s.say("澪の声", "用務員さん！ 香織さんを蓋に近づけないで！", {"talk":true,"focus":"wide"});
    s.say("悠介", "香織さん、待って！", {"talk":true,"focus":"lead"});
    s.choice("旧大湯船", [["奥の通路を回る"]]);
    s.move(740, {"move":[["H",279,220]]});
    s.move(1050, {"move":[["H",680,222]]});
    s.move(680, {"layout":"5-66"});
    s.say("香織", "おい、下足番。", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"metal"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":10,"title":"遅かったか","loc":"直後　旧大湯船","layout":"5-71","map":"ksOpen","actors":"w1,485,170,84 H-,667,278,114 F-,575,306,111","stage":"layout.5.10","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "香織さん！", {"talk":true,"focus":"lead"});
    s.move(430, {"move":[["F",499,316]]});
    s.move(740, {"move":[["F",null]],"sound":"sweep"});
    s.choice("右岸", [["湯の中を調べる"]]);
    s.say("澪", "そっちから潜っちゃだめ！ 昔の湯船の絵、今、持ってきてくれるから", {"talk":true,"focus":"wide"});
    s.move(490, {"sound":"wood"});
    s.cut({"ms":680,"layout":"5-76","cut":true});
    s.say("男", "……遅かったか", {"talk":true,"focus":"wide"});
    s.say("澪", "ご主人の賢二さん。下の絵を見せてあげて", {"talk":true,"focus":"wide"});
    s.say("悠介", "安井さん！ 奥さんが、封印を……", {"talk":true,"focus":"lead"});
    s.say("賢二", "娘たち、隣に預けてきた。下駄つっかけてるときに、やっと話してくれてね。今朝、", {"talk":true,"focus":"wide"});
    s.say("賢二", "風呂の蛇口から男の声がしたって", {"talk":true,"focus":"wide"});
    s.say("賢二", "香織が娘をどけて、代わりにのぞいた。そしたら今度は、香織の口からだ。『おい、下足番。", {"talk":true,"focus":"wide"});
    s.say("賢二", "わしの下駄を出せ』って", {"talk":true,"focus":"wide"});
    s.say("悠介", "……朝から、もう", {"talk":true,"focus":"lead"});
    s.say("賢二", "あの蓋を開けられるのは、代々あれを守ってきた家の者だけだ。この団地じゃ、うちの女房一人だよ", {"talk":true,"focus":"wide"});
    s.say("賢二", "用務員さん。あんた、泳げる？", {"talk":true,"focus":"wide"});
    s.say("悠介", "……あんまり。", {"talk":true,"focus":"lead"});
    s.say("賢二", "俺もだ。先に、行き先だけ見とこう。", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":11,"title":"死人の湯","loc":"旧大湯船　左岸","layout":"5-84","map":"ksOpen","actors":"w1,475,172,89 H,159,340,114 D-,339,337,110","stage":"layout.5.11","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("温泉寺の縁起", [["校正刷りを開く"]]);
    s.say("賢二", "澪さんが言ってた校正、請け負ったのは俺だ。これ、温泉寺の縁起の校正刷り。", {"talk":true,"focus":"wide"});
    s.say("賢二", "八百年前に疫病がはやって、お坊さんが七日七晩、薬師さんに祈った。七日目の朝、湯が湧いた。", {"talk":true,"focus":"wide"});
    s.say("悠介", "ここまで、ひなた湯に飾ってある絵と同じですね。", {"talk":true,"focus":"lead"});
    s.say("賢二", "その下だ。もう一つ、同じ湯船が描いてある。こっちの脱衣場に並んでるの、全部、墓石だよ。", {"talk":true,"focus":"wide"});
    s.say("賢二", "死人の湯。亡くなった人も、ひとっ風呂浴びに来る。湯の向こうは黄泉の国だ。", {"talk":true,"focus":"wide"});
    s.say("賢二", "ある晩から、生きた客を沈めて、その体で帰ろうとする奴が出た。それで封じた。", {"talk":true,"focus":"wide"});
    s.say("賢二", "井戸越しに憑いても、体を借りられるのはほんのしばらくだ。死人の湯に沈められたら、もう戻らない。", {"talk":true,"focus":"wide"});
    s.say("悠介", "あの男、香織さんの体で上がってくるつもりだ。", {"talk":true,"focus":"lead"});
    s.choice("賢二と湧き口へ", [["先に入る","dive"],["帰り道を聞く","way"]]);
    s.label("way");
    s.say("賢二", "湯から出た場所を覚えとけ。間違えて向こうの玄関から出ると、あの世だよ。", {"talk":true,"focus":"wide"});
    s.label("dive");
    s.move(430, {"move":[["H",219,439]],"decor":""});
    s.move(600, {"move":[["H",437,441]]});
    s.move(465, {"move":[["H",432,320]]});
    s.move(740, {"move":[["H",null]],"sound":"sweep"});
    s.move(740, {"move":[["D",435,328]]});
    s.move(740, {"move":[["D",null]],"sound":"sweep"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":12,"title":"三回忌","loc":"黄泉　湯殿","layout":"5-98","map":"ksHall","actors":"oldm?,628,303,118 H,336,352,112 D,462,413,108","stage":"layout.5.12","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("爺さん", "お兄さん、今日、何日だい？", {"talk":true,"focus":"wide"});
    s.say("悠介", "ええと、今日は……。", {"talk":true,"focus":"lead"});
    s.choice("湯殿の客", [["今日の日付を教える"]]);
    s.say("爺さん", "いかん。わし、今日、三回忌だ。", {"talk":true,"focus":"wide"});
    s.say("賢二", "待ってくれ。今、生きた女の人が一人、通らなかったか？", {"talk":true,"focus":"wide"});
    s.say("爺さん", "一番湯だよ。下駄、下駄って、男の声でうるさいのが一緒だ。左の奥。", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["oldm",1030,303]]});
    s.say("賢二", "俺、下駄で来たんだ。", {"talk":true,"focus":"wide"});
    s.say("悠介", "……知ってます。階段、すごい音でした。", {"talk":true,"focus":"lead"});
    s.say("賢二", "あいつ、下駄の音に釣られて出てくるかな。", {"talk":true,"focus":"wide"});
    s.choice("左の廊下", [["一番湯へ"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":13,"title":"音のする方へ","loc":"黄泉　一番湯","layout":"5-109","map":"ksYomi","actors":"D,161,357,113 oni,620,310,126 F-,746,303,114 H,399,430,111","opening":{"move":[["oni",null]]},"stage":"layout.5.13","history":{"removed":[10,50],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","move":[["oni",null]]});
    s.say("香織の声", "おい、下足番。わしの下駄を出せ。", {"talk":true,"focus":"wide"});
    s.say("賢二", "お待ちどう。お履き物はこちらですよ。", {"talk":true,"focus":"wide"});
    s.move(490, {"sound":"wood"});
    s.move(490, {"sound":"wood"});
    s.move(740, {"move":[["oni",620,310,"oni",126]]});
    s.say("一番湯の亡者", "……そこにあったか。", {"talk":true,"focus":"wide"});
    s.say("賢二", "用務員さん。こいつが俺の方へ来たら、家内の前を頼む。", {"talk":true,"focus":"wide"});
    s.choice("賢二が下駄を鳴らした", [["ここで待つ","wait"],["香織を呼ぶ","call"]]);
    s.label("call");
    s.say("悠介", "香織さん！", {"talk":true,"focus":"lead"});
    s.say("一番湯の亡者", "この体はまだ返さんぞ。", {"talk":true,"focus":"wide"});
    s.say("賢二", "そっちを向かせたら駄目だ。俺がもう一度やる。", {"talk":true,"focus":"wide"});
    s.label("wait");
    s.move(490, {"sound":"wood"});
    s.move(680, {"layout":"5-119"});
    s.say("賢二", "……おい。何で、あいつまでついてくるんだ", {"talk":true,"focus":"wide"});
    s.say("一番湯の亡者", "わしだって、あの日、ちゃんと歩いてここへ来たと思うとった。", {"talk":true,"focus":"wide"});
    s.say("一番湯の亡者", "七日目の朝だ。杖を突いた坊主が、まだそこにおった。わしが一番に入った。", {"talk":true,"focus":"wide"});
    s.say("一番湯の亡者", "二番目の婆さんは歩いて帰った。三番目の小僧も、母親に手を引かれて帰った。", {"talk":true,"focus":"wide"});
    s.say("一番湯の亡者", "わしの下駄だけ、どこを捜してもなかった。", {"talk":true,"focus":"wide"});
    s.move(680, {"layout":"5-122"});
    s.say("一番湯の亡者", "裸足で家まで帰ったら、女房がわしの顔に、白い布を掛けておった。", {"talk":true,"focus":"wide"});
    s.say("一番湯の亡者", "……六日目の晩に、死んどったんだと。", {"talk":true,"focus":"wide"});
    s.say("一番湯の亡者", "今度は、この女の足で帰る。", {"talk":true,"focus":"wide"});
    s.choice("一番湯の亡者", [["賢二が引きつける","lure"],["間に飛び込む","early"]]);
    s.label("early");
    s.move(740, {"move":[["H",371,414]]});
    s.say("悠介", "駄目だ、香織さんまでついてくる！", {"talk":true,"focus":"lead"});
    s.move(740, {"move":[["H",356,420]]});
    s.choice("下駄の音", [["賢二が引きつける"]]);
    s.label("lure");
    s.move(490, {"sound":"wood"});
    s.move(740, {"move":[["H",242,372]],"sound":"sweep","music":"battle"});
    s.choice("賢二に湯が押し寄せる", [["かばう"]]);
    s.move(490, {"sound":"heavy","flash":true});
    s.move(740, {"move":[["D",140,367]],"decor":"geta","sound":"wood"});
    s.say("賢二", "へい。お客さん、右からどうぞ", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["oni",294,333],["F",524,329]]});
    s.choice("亡者が右の下駄に足をかけた", [["二人の間に入る"]]);
    s.move(430, {"move":[["H",245,452]]});
    s.move(550, {"move":[["H",422,452]]});
    s.move(410, {"layout":"5-125"});
    s.say("悠介", "香織さん、今です。こっち！", {"talk":true,"focus":"lead"});
    s.move(740, {"move":[["F",599,329]]});
    s.say("亡者", "……もう片っぽは？", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["oni",null]],"sound":"sweep"});
    s.move(740, {"move":[["H",690,435]],"lanes":{"H":84}});
    s.move(680, {"layout":"5-129","music":"quiet"});
    s.say("香織", "……賢二さん。", {"talk":true,"focus":"partner"});
    s.say("賢二", "おう。", {"talk":true,"focus":"wide"});
    s.say("香織", "桃子と梨子は？", {"talk":true,"focus":"partner"});
    s.say("賢二", "隣に頼んだ。晩ご飯までには帰るって言ってきた。", {"talk":true,"focus":"wide"});
    s.say("香織", "……私ね、朝からずっと、それが聞きたかったの。", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":14,"title":"三人で帰る","loc":"帰還　旧大湯船","layout":"5-135","map":"ksOpen","actors":"w1,485,176,94 H,255,348,110 D-,622,408,107 F-,706,275,115","stage":"layout.5.14","history":{"removed":[2,4,6,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("澪", "おかえり。三人とも正気に戻ったわ。坂口さん、今は奥さんと電話の取りっこしてる", {"talk":true,"focus":"wide"});
    s.say("悠介", "水槽の人も、砂まみれの人も……僕らが、あいつを連れてったんだ", {"talk":true,"focus":"lead"});
    s.say("香織", "二人とも、私が近づくと逃げたでしょう", {"talk":true,"focus":"partner"});
    s.say("悠介", "……ここまでの図面を持ってきたの、僕です", {"talk":true,"focus":"lead"});
    s.say("香織", "私を迎えに来てくれたのも、あなたでしょ", {"talk":true,"focus":"partner"});
    s.say("賢二", "待ってくれ。俺、片っぽ、下駄、向こうへ脱いできた。", {"talk":true,"focus":"wide"});
    s.say("香織", "閉じます。", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"metal","flash":true});
    s.cut({"ms":620,"layout":"5-62","move":[["H",255,348],["D",622,408,"D-",107],["F",706,275],["w1",485,176,"w1",94]],"cut":true,"place":"旧大湯船　封印後"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":15,"title":"地下湯の一番客","loc":"17:10　地下２階・岩風呂前","layout":"5-143","map":"ksEntry","actors":"H,309,357,114 oldm,576,355,109 gran,722,352,105","stage":"layout.5.15","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("澪・館内放送", "お待たせしました。井戸の点検と配管の洗浄が済みました。お水、お使いいただけます。", {"talk":true,"focus":"wide"});
    s.say("澪・館内放送", "地下二階の岩風呂も、ただいまからご利用ください。", {"talk":true,"focus":"wide"});
    s.say("坂口", "おい、下足番。", {"talk":true,"focus":"wide"});
    s.say("悠介", "……坂口さん？", {"talk":true,"focus":"lead"});
    s.say("坂口の妻", "よしなさいよ。あの子、本気にするでしょ。", {"talk":true,"focus":"wide"});
    s.say("坂口", "はは。用務員さん。今度こそ、風呂に入りに来たよ。", {"talk":true,"focus":"wide"});
    s.say("悠介", "上がるとき、大丈夫ですか？", {"talk":true,"focus":"lead"});
    s.say("坂口の妻", "出るときは私がいますから。", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["gran",1060,352]]});
    s.move(740, {"move":[["oldm",1000,354]]});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":16,"title":"下駄の行方","loc":"17:15　地下２階・岩風呂前","layout":"5-148","map":"ksEntry","actors":"H,143,371,111 F,289,348,113 K-,461,345,80 K-,568,384,81 D-,750,333,111","route":["地下湯が利用できるようになった。",["岩風呂を見に行く",17,"bath"],["今日は帰る",0,"returnKey"]],"stage":"layout.5.16","history":{"removed":[1,6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("香織", "うちのお風呂、もう使えるってよ。", {"talk":true,"focus":"partner"});
    s.say("桃子", "うん。だから、お母さんのシャンプーも持ってきた。", {"talk":true,"focus":"wide"});
    s.say("梨子", "今日は、こっちでしょ。", {"talk":true,"focus":"wide"});
    s.say("賢二", "用務員さん。あの、忘れ物って、向こうから届いたりします？", {"talk":true,"focus":"wide"});
    s.say("悠介", "安井さんの下駄ですか。", {"talk":true,"focus":"lead"});
    s.say("賢二", "うん。", {"talk":true,"focus":"wide"});
    s.say("悠介", "……僕、下足番じゃありませんからね。", {"talk":true,"focus":"lead"});
    s.choice("地下湯が利用できるようになった。", [["岩風呂を見に行く",17,"bath"],["今日は帰る",0,"returnKey"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":17,"title":"地下湯","loc":"17:50　地下２階・岩風呂","layout":"5-160","map":"ksBath","actors":"H+,443,367,112","opening":{"decor":""},"stage":"layout.5.17","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet","decor":""});
    s.say("悠介", "……あったかい", {"talk":true,"focus":"lead"});
    s.choice("湯の縁に右の下駄がある", [["鼻緒に結んだ札を読む"]]);
    s.move(490, {"sound":"wood","decor":"ticket"});
    s.choice("預かり札", [["下駄を預かる",null,"geta"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":5,"chapter":18,"title":"二人で過ごす","loc":"後日　北西のベンチ","layout":"5-166","map":"ksPark","actors":"F,421,221,107 H-,541,221,106","date":["僕が通るのを待ってる","ご名答。でも、あなたが気づくまでに三冊も読み切っちゃった。","じゃ、お願い。今度は最後のページまで読んでね。"],"stage":"layout.5.18","history":{"removed":[2,9,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("北西のベンチ", [["下駄を返す"]]);
    s.say("香織", "ありがとう。……あ、待って。ここの犯人、誰だと思う？", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"wood"});
    s.choice("翌日", [["ベンチに寄る"]]);
    s.move(490, {"sound":"wood"});
    s.choice("三日目", [["先に座って待つ"]]);
    s.say("香織", "今日は、聞かれる前に当てるつもり？", {"talk":true,"focus":"partner"});
    s.say("悠介", "その本、栞、最後のページですよ。もう読み終わってますよね", {"talk":true,"focus":"lead"});
    s.say("香織", "名探偵。じゃあ、私がどうして毎日ここで本を読んでるのか、当てられる？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["僕が通るのを待ってる","love","love"],["新作の感想を聞きたい","friends","friends"]]);
    s.label("love");
    s.say("香織", "ご名答。でも、あなたが気づくまでに三冊も読み切っちゃった。", {"talk":true,"focus":"partner"});
    s.jump("last");
    s.label("friends");
    s.say("香織", "じゃ、お願い。今度は最後のページまで読んでね。", {"talk":true,"focus":"partner"});
    s.label("last");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  6: {"k":6,"name":"吉乃","full":"森 吉乃","title":"先生、今日も居残りにしてください",shots:[
  Scenario.define({"person":6,"chapter":1,"title":"居残り","loc":"団地の公園","map":"park","actors":"H,210,379 F-,411,332 J,535,421,85","stage":"6.1","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("陸", "先生。俺、今日は何をやったら、居残りにしてくれますか", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["guy",850,341,"guy-",110]]});
    s.say("吉乃", "陸、あんたの鞄は？", {"talk":true,"focus":"partner","direction":{"bubble":["F","question"]}});
    s.move(740, {"move":[["teen",733,302,"teen",104],["bag",767,303]]});
    s.choice("陸の鞄", [["遊具の陰を回り込む"]]);
    s.move(490, {"sound":"metal"});
    s.choice("すべり台の下", [["陸の前に入る"]]);
    s.say("吉乃", "そっち、頼んだよ！", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["F",598,231]],"sound":"sweep"});
    s.move(740, {"move":[["teen",807,354,"teen^",108]],"sound":"heavy"});
    s.move(740, {"move":[["guy",995,364]]});
    s.move(740, {"move":[["teen",1010,374]]});
    s.choice("すべり台の十円玉", [["拾う"]]);
    s.choice("脚の内側に赤丸が六つある", [["番号を見る"]]);
    s.move(740, {"move":[["school",755,373,"school-",108]]});
    s.say("将", "これ付けてりゃ、もう取られない。買えないやつの分は俺が出したよ", {"talk":true,"focus":"wide"});
    s.say("吉乃", "将、そっちのペンキ缶、持ってくれる？", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["school",1030,373]]});
    s.move(740, {"move":[["F",1038,275]]});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":2,"title":"すべり台の脇","loc":"団地の公園　すべり台の脇","map":"park.s","actors":"H,437,430,111 J-,569,421,101","layout":"6-16","stage":"layout.6.2","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("公園の出口", [["角を曲がるまで待つ"]]);
    s.say("悠介", "陸くん。腕章は？", {"talk":true,"focus":"lead"});
    s.say("陸", "俺、買わなかった", {"talk":true,"focus":"wide"});
    s.say("陸", "一万円するんだよ。買わない子は助けるなって、将くんが言ったんだ", {"talk":true,"focus":"wide"});
    s.choice("すべり台の脚", [["陸の番号の横を調べる"]]);
    s.say("陸", "赤い丸、将くんが代わりに払ってくれた印。ほかの子から集めた金でさ", {"talk":true,"focus":"wide"});
    s.say("悠介", "じゃあ、さっきの男は何を取りに来たんだ？", {"talk":true,"focus":"lead"});
    s.say("陸", "同じ一万円。狩野さん、毎日来るんだよ", {"talk":true,"focus":"wide"});
    s.say("悠介", "先生に、このこと話してもいい？", {"talk":true,"focus":"lead"});
    s.say("陸", "そこ、俺から言います", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":3,"title":"購買・携帯の動画","loc":"購買　携帯の動画","map":"m72","actors":"ret,403,191,41 tag,456,96~一時停止 F,292,369 H-,574,384","cue":["止める","バスの窓に映った青い塗料を調べる"],"puzzle":["バスが角を曲がった","窓の反射で止める","車体の正面で止める","正面は街灯で白く飛んでいる。窓に何か映った。"],"stage":"6.3","history":{"removed":[9,15,24],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "携帯に届いた動画を開く。", {"talk":false,"focus":"wide"});
    s.say("", "黄色いスクールバスの前の座席に、美術部で陸の隣に座る久保悠太。", {"talk":false,"focus":"wide"});
    s.say("", "顔の前に赤い腕章が五枚。", {"talk":false,"focus":"wide"});
    s.say("狩野の声", "な、相田。お前も売るの下手だなあ。こいつ、お前を殴るって言っただけで、五枚とも買うってよ", {"talk":true,"focus":"wide"});
    s.say("悠太", "陸、来なくていいぞ。俺、お年玉あるから", {"talk":true,"focus":"wide"});
    s.say("", "悠太は、さっきまで見ていたカメラとは少し違うほうを向いて、「来んなよ、ほんとに」ともう一度言った。", {"talk":false,"focus":"wide"});
    s.say("陸", "朝、いつも一緒に来るんです。でも、俺と歩いてるとあいつまでやられるから、今朝は俺、あいつんち、", {"talk":true,"focus":"wide"});
    s.say("陸", "寄らなかったのに……", {"talk":true,"focus":"wide"});
    s.say("吉乃", "陸。明日も寄っておやり。今日の帰りは、私が行くから", {"talk":true,"focus":"partner"});
    s.say("", "同じ型のバスは市の新しい車庫にも、学園の裏の旧車庫にもある。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が映像を少しずつ戻す。", {"talk":false,"focus":"wide"});
    s.say("", "眼鏡を奪う腕が窓から退き、青い線の続きが見える。", {"talk":false,"focus":"wide"});
    s.say("", "大きな鯨の尻尾だ。", {"talk":false,"focus":"wide"});
    s.label("ask");
    s.choice("バスが角を曲がった", [["窓の反射で止める","yes"],["車体の正面で止める","no"]], {"solution":0});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "正面は街灯で白く飛んでいる。窓に何か映った。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("吉乃", "学園裏の旧車庫だ。私が十七のとき、美術の先生に初めて壁を一枚もらって描いたのよ", {"talk":true,"focus":"partner"});
    s.say("", "新しい車庫の壁は無地だ。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が警察に場所を伝え、吉乃が憲治に陸と赤丸のついた一年生たちを預ける。", {"talk":false,"focus":"wide"});
    s.say("", "将から電話。", {"talk":false,"focus":"wide"});
    s.say("", "俺の連中には全員、手ぇ引けって言った。でも狩野の野郎、まだ中にいる生徒に、金が足りねえ分、", {"talk":false,"focus":"wide"});
    s.say("", "バスの一年を殴れって……お母さん、あいつ、もう俺の言うこと聞かねえんだよ", {"talk":false,"focus":"wide"});
    s.say("吉乃", "聞こえたよ。あんたは今どこだい", {"talk":true,"focus":"partner"});
    s.say("将", "車庫の前。……狩野に締め出された", {"talk":true,"focus":"wide"});
    s.say("吉乃", "よし。そのまま、そこで待ってな", {"talk":true,"focus":"partner"});
    s.say("吉乃", "憲治。倉庫の鍵。それと、あんた、あれまだ取っといてある？", {"talk":true,"focus":"partner"});
    s.say("憲治", "どっちだ。単車か、服か", {"talk":true,"focus":"wide"});
    s.say("吉乃", "両方", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":4,"title":"購買の隣の倉庫","loc":"購買の隣の倉庫","map":"A1","actors":"bike,386,411,132 F-,574,384 H,668,362 teen,198,398,104","stage":"6.4","history":{"removed":[4,11,15,18],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["bike",-122,412],["teen",132,299],["H",737,385]]}});
    s.say("", "購買の隣の倉庫から、椿を描いたえんじ色の単車が出てくる。", {"talk":false,"focus":"wide","direction":{"move":[["bike",392,413]]}});
    s.say("", "白い特攻服に着替えた吉乃を見て、陸を預かりに来た体育の先生が直立する。", {"talk":false,"focus":"wide"});
    s.say("体育の先生", "押忍！ 総長、ご無沙汰してます！", {"talk":true,"focus":"wide"});
    s.say("吉乃", "あんた、さっき職員室で会ったでしょうが。陸のこと頼んだよ。それと、昔の連中に電話回しといて", {"talk":true,"focus":"partner"});
    s.say("体育の先生", "何台集めます？", {"talk":true,"focus":"wide"});
    s.say("吉乃", "徒歩でいい。帰りに頼みたいことがあるから", {"talk":true,"focus":"partner"});
    s.say("", "背中一面に、真っ赤な椿が一輪。", {"talk":false,"focus":"wide"});
    s.say("", "襟の下に金糸で『初代総長", {"talk":false,"focus":"wide"});
    s.say("", "吉乃』。", {"talk":false,"focus":"wide"});
    s.say("悠介", "ひょっとして、あの……峠でたった一人で百台引き返させたっていう、紅椿の？", {"talk":true,"focus":"lead"});
    s.say("", "吉乃が予備のヘルメットを悠介にかぶせる。", {"talk":false,"focus":"wide","direction":{"move":[["F",458,361]]}});
    s.say("", "顎紐を引いて確かめる。", {"talk":false,"focus":"wide","direction":{"move":[["H",356,347]]}});
    s.say("吉乃", "しっかりつかまって。先生、今日はちょっと飛ばすから", {"talk":true,"focus":"partner"});
    s.choice("吉乃がヘルメットの顎紐を確かめた。", [["門を開ける",null,null]]);
    s.move(790, {"focus":"wide","sound":"engine","move":[["bike",688,356],["F",754,304],["H",652,290]],"flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":5,"title":"旧車庫・出席確認","loc":"旧車庫　出席確認","map":"m72","actors":"H,198,398 F,292,369 J,480,354,74 J,574,384,74 kid2,668,362,74 teen,762,397,104 o10,292,254,47","cue":["引き離す","名前を呼ばれた子の後ろへ回る"],"route":["悠太が残されたバス",["前扉を開ける",6],["非常口に回る",7]],"stage":"6.5","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "三人の生徒の背後で男が「殴れ」と命じる。", {"talk":false,"focus":"wide"});
    s.say("", "吉乃が眼鏡を掛け、出席を取る。", {"talk":false,"focus":"wide"});
    s.say("", "呼ばれた子の後ろへ回って「かばう」。", {"talk":false,"focus":"wide"});
    s.say("", "男が悠介の方へ向いた隙に、その子が門を抜ける。", {"talk":false,"focus":"wide"});
    s.choice("名前を呼ばれた子の後ろへ回る", [["引き離す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "返事をした子から門へ移る。", {"talk":false,"focus":"wide"});
    s.say("", "三人いても吉乃は出席簿を閉じない。", {"talk":false,"focus":"wide"});
    s.say("", "悠太がまだ車内にいる。", {"talk":false,"focus":"wide"});
    s.choice("悠太が残されたバス", [["前扉を開ける",6],["非常口に回る",7]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":6,"title":"旧車庫・前扉","loc":"旧車庫　前扉","map":"m72","actors":"H,386,411 F+,480,254 teen,668,362,104 pin,386,154 tag,470,120~前扉　２／３","cue":["守る","吉乃が悠太を連れ出すまで踏ん張る"],"route":8,"game":"bus","stage":"6.6","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "前扉に立ち、吉乃がバスに乗る。", {"talk":false,"focus":"wide"});
    s.task("bus");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "扉を守りきり、吉乃が悠太を連れ出した。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":7,"title":"旧車庫・非常口","loc":"旧車庫　非常口","map":"m72.n","actors":"H?+,574,254 teen,386,411,104 F+,198,254 pin,574,154","cue":null,"stage":"6.7","history":{"removed":[17],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["H",690,248]]}});
    s.jump("brokenYes", "broken");
    s.jump("brokenEnd");
    s.label("brokenYes");
    s.say("", "前扉が割れた！ 吉乃は車内にいる。非常口へ回ろう。", {"talk":false,"focus":"wide"});
    s.label("brokenEnd");
    s.jump("withoutShiroYes", "withoutShiro");
    s.say("", "バスの後ろへ移動し、姿を消す。", {"talk":false,"focus":"wide"});
    s.choice("姿を消して狩野を非常口へ誘う", [["窓をたたく"]]);
    s.say("", "誰も見えない窓に狩野が近づく。", {"talk":false,"focus":"wide"});
    s.say("", "吉乃が悠太を引き離したら姿を戻して開ける。", {"talk":false,"focus":"wide"});
    s.jump("withoutShiroEnd");
    s.label("withoutShiroYes");
    s.say("", "バスの後ろへ回って窓の下にしゃがむ。", {"talk":false,"focus":"wide"});
    s.choice("狩野が座席を離れた。", [["下から窓をたたく"]]);
    s.say("", "外をのぞく狩野の後ろで吉乃が悠太を引き離した。立ち上がり、非常口を開ける。", {"talk":false,"focus":"wide"});
    s.label("withoutShiroEnd");
    s.move(790, {"focus":"wide","sound":"wood","move":[["teen",590,273]],"flash":false});
    s.say("", "門の教員へ悠太を渡す。", {"talk":false,"focus":"wide"});
    s.say("", "悠太の眼鏡は後で教員が座席から回収する。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":8,"title":"旧車庫・車内ミラー","loc":"旧車庫　車内ミラー","map":"m72","actors":"B,104,353,120 P,292,369,120 teen*,668,362,145 teen,762,397,104 tag,500,139~門の外　４人","cue":["!狩野/殴りかかる","狩野"],"stage":"6.8","history":{"removed":[],"dropped":[6,8,9,11,12]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "将が狩野に殴りかかろうとする。", {"talk":false,"focus":"wide"});
    s.say("狩野", "先生、あっちの子もいいんすか", {"talk":true,"focus":"wide"});
    s.say("", "教員の横に四人。", {"talk":false,"focus":"wide"});
    s.say("", "出席簿の四つの名前に全て丸がついている。", {"talk":false,"focus":"wide"});
    s.say("", "車庫に戻る。", {"talk":false,"focus":"wide"});
    s.battle({"id":"6.8","foes":[["teen","狩野",60,7,"殴りかかる"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"teen","music":"quiet","takeDown":true});
    s.say("", "悠介が手下を引き受けると、吉乃は振り向かずに狩野の一撃をかわして反撃する。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":9,"title":"下校の列","loc":"下校の列","map":"m0","actors":"H,104,353 J,198,398,74 F,386,411 kid2,480,354,74 tech-,668,362,104 J,762,397,74 cloth,405,338","stage":"6.9","history":{"removed":[10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "購買で憲治に最初の腕章を渡す。", {"talk":false,"focus":"wide"});
    s.say("", "憲治が巻いたのは吉乃の腕。", {"talk":false,"focus":"wide"});
    s.say("", "将の話を聞いた憲治が、自分も居残りを頼んでいたと打ち明ける。", {"talk":false,"focus":"wide"});
    s.say("将", "……父さんが？", {"talk":true,"focus":"wide"});
    s.say("", "自転車のそばでうずくまる憲治に気づき、吉乃の一台が引き返す。", {"talk":false,"focus":"wide"});
    s.say("", "今度は大人が腕章を巻いて先頭に立つ。", {"talk":false,"focus":"wide"});
    s.say("", "門を出た子の後ろへ大人が一人ずつ付く。", {"talk":false,"focus":"wide"});
    s.move(490, {"sound":"bell","place":"別の日　校門"});
    s.say("陸", "先生がさ、どっちの日がいいって聞いてくれたから。俺と悠太が先に選んだ", {"talk":true,"focus":"wide"});
    s.say("吉乃", "将は明日。今日は父親と、集めた金、返しに行ってる", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":6,"chapter":10,"title":"二人で過ごす","loc":"夕方の公園","map":"park.s","actors":"H,480,354 F-,198,204","date":["両手を広げる","「……もうちょっと、このまま」笑い声が消えても、吉乃の腕はあなたの背中にあった。","卒業生が描き足すたびに二人で絵に保護膜を塗る。"],"stage":"6.10","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("吉乃", "下で受け止めてくれる？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["両手を広げる","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「……もうちょっと、このまま」笑い声が消えても、吉乃の腕はあなたの背中にあった。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "卒業生が描き足すたびに二人で絵に保護膜を塗る。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  7: {"k":7,"name":"夏帆","full":"佐伯 夏帆","title":"十一時一分が来ない",shots:[
  Scenario.define({"person":7,"chapter":1,"title":"地下・見学通路","loc":"地下　見学通路","map":"m19","actors":"tech,757,347,109 H,336,373 F-,517,375 tag,507,186~１１：００","cue":["手を出す","時空警察の手錠を二人で分ける"],"stage":"7.1","history":{"removed":[2,4,6,14,22],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "夏帆に話しかける。", {"talk":false,"focus":"wide"});
    s.say("夏帆", "佐伯恭平を見ませんでしたか", {"talk":true,"focus":"partner"});
    s.say("悠介", "ご主人ですか", {"talk":true,"focus":"lead"});
    s.say("夏帆", "はい。逮捕しに来ました", {"talk":true,"focus":"partner"});
    s.say("", "恭平が子供を肩車している。", {"talk":false,"focus":"wide"});
    s.say("", "余白に「渉とパパ」。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が中継車の行き先を調べようとすると、館内放送が割り込む。", {"talk":false,"focus":"wide"});
    s.say("恭平の声", "十一時一分に、この団地は十一時に戻る。身代金の振込先は前と同じだ", {"talk":true,"focus":"wide"});
    s.say("", "作業員が「またこのマイク、切れてるよ」と言って赤いケーブルを抜く。", {"talk":false,"focus":"wide"});
    s.say("夏帆", "あの人を止めたい。地下の配線を一緒に調べて。これを着ければ、次の一分にも覚えていられるから", {"talk":true,"focus":"partner"});
    s.choice("時空警察の手錠を二人で分ける", [["手を出す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "悠介と夏帆の輪に「記憶を保持」。", {"talk":false,"focus":"wide"});
    s.say("", "時報。", {"talk":false,"focus":"wide"});
    s.say("", "最初と同じ位置の時計と配線盤に戻る。", {"talk":false,"focus":"wide"});
    s.say("", "11:01の末尾の１が０に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "抜けたケーブルが元に戻り、作業員も同じ言葉で同じ線を抜く。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……それ、さっきも", {"talk":true,"focus":"lead"});
    s.say("作業員", "今来たところだけど？", {"talk":true,"focus":"wide","direction":{"bubble":["tech","question"]}});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":7,"chapter":2,"title":"噴水の裏・中継車","loc":"噴水の裏　中継車","map":"plaza","actors":"van,672,340,177 H,213,386 F,365,389 guy,491,377,109","stage":"7.2","history":{"removed":[1,15,19],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["guy",null]]}});
    s.say("夏帆", "輪を掛けたものだけ、さっきの続きから動けます。人は元の場所に戻っても覚えてる。機械は動かしたまま", {"talk":true,"focus":"partner"});
    s.say("", "作業員に中継車の場所を尋ねる。", {"talk":false,"focus":"wide"});
    s.say("作業員", "噴水の裏。今朝は地下から線を引いてったよ", {"talk":true,"focus":"wide"});
    s.say("", "東階段を上がる。", {"talk":false,"focus":"wide"});
    s.say("", "中継車の側扉を開く。", {"talk":false,"focus":"wide"});
    s.say("", "運転席に恭平本人。", {"talk":false,"focus":"wide","direction":{"move":[["guy",703,290,"guy",109]]}});
    s.say("夏帆", "佐伯恭平、時間封鎖の現行犯で逮捕します", {"talk":true,"focus":"partner"});
    s.say("", "夏帆が恭平を車から降ろして後ろ手に縛る。", {"talk":false,"focus":"wide","direction":{"move":[["guy",507,383]]}});
    s.say("恭平", "悪いけど、逮捕はさっきもされたよ。俺の時計、そっちのと同じでね", {"talk":true,"focus":"wide"});
    s.choice("ハンドルの下", [["給電元を確認する",null,null]]);
    s.say("", "地下から給電中。", {"talk":false,"focus":"wide"});
    s.move(680, {"sound":"bell"});
    s.say("", "恭平が運転席に戻った。内側から鍵を落とす音。", {"talk":false,"focus":"wide"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["guy",703,290]],"flash":false});
    s.move(520, {"place":"地下　無線","sound":"snap"});
    s.say("恭平", "三度目は、ドア開けてやらないよ", {"talk":true,"focus":"wide"});
    s.say("夏帆", "もう一時間、あの人を追ってる。車から降ろせたのは、これで二回目", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":7,"chapter":3,"title":"地下・分電盤","loc":"地下　分電盤","map":"m19","actors":"F,268,372 H+,438,376 panel,504,179~放送車　予備電源/次の時報まで","cue":["時報まで見る","放送車の予備電源が減っていく。"],"stage":"7.3","history":{"removed":[10,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "作業員が抜いた赤いマイク線の隣に太い黒の電源線がある。", {"talk":false,"focus":"wide"});
    s.say("", "黒い線をたどると「放送車」の札。", {"talk":false,"focus":"wide"});
    s.say("", "調べると遮断器を切れる。", {"talk":false,"focus":"wide"});
    s.say("恭平", "夏帆、地下からここまで、走って何秒かかる？", {"talk":true,"focus":"wide"});
    s.say("", "予備電源・次の時報まで。時報の直後に本線から再充電。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"panel","zoom":1.36});
    s.choice("放送車の予備電源が減っていく。", [["時報まで見る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "予備が０になり、巻き戻った瞬間に本線が「給電中」、予備が「満充電」に替わる。", {"talk":false,"focus":"wide"});
    s.say("夏帆", "予備が切れるちょうどそのときに、地下のスイッチが入っちゃう", {"talk":true,"focus":"partner"});
    s.say("悠介", "じゃあ、切ったまま次の一分まで待てれば", {"talk":true,"focus":"lead"});
    s.say("", "輪は二つ。", {"talk":false,"focus":"wide"});
    s.say("", "片方を外した人は次の周にこの相談をしたことも忘れる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":7,"chapter":4,"title":"地下・放送車専用の分電盤","loc":"地下　放送車専用の分電盤","map":"m19.d","actors":"H+,371,376 F,194,351","cue":["確認","時報のあとも遮断器が切れている"],"game":"trial","trial":"breaker","stage":"7.4","history":{"removed":[3,8,10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "分電盤へ戻ると、無線から恭平の声。", {"talk":false,"focus":"wide"});
    s.say("", "渉から伝言。十二時に迎えに来るのはどっちだってさ", {"talk":false,"focus":"wide"});
    s.say("夏帆", "わざわざ渉だけ、外に出したね。……最初の町のときも？", {"talk":true,"focus":"partner"});
    s.say("恭平", "最初のときは、お前も渉も温泉にやったよ。二度目の金で、三人で海へ行った。楽しかったろ？", {"talk":true,"focus":"wide"});
    s.say("夏帆", "……あれは、あなたのボーナスで", {"talk":true,"focus":"partner"});
    s.choice("無線機", [["送信を切る",null,null]]);
    s.say("悠介", "僕の輪、外しますか", {"talk":true,"focus":"lead"});
    s.say("夏帆", "私、今、あの人に言い訳してた。……今の話、覚えてて。次の私に、ちゃんと話してくれますか", {"talk":true,"focus":"partner"});
    s.task("trial", {"trial":"breaker","id":"7.4.breaker","battleTrial":false});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "夏帆は階段の下で手帳を開いた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":7,"chapter":5,"title":"中継車・側扉","loc":"中継車　側扉","map":"m37","actors":"P,257,384,127 B,130,342,111 guy,679,376,145 o15*,565,339,83","cue":["!佐伯恭平/八秒戻す","携帯送信機"],"game":"trial","trial":"rewind","stage":"7.5","history":{"removed":[1,10,12,14,21],"dropped":[15]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("夏帆", "佐伯恭平を見ませんでしたか", {"talk":true,"focus":"partner"});
    s.choice("夏帆にどう伝える？", [["噴水の裏にいます",null,"fountain"],["旅行のお金の話からします"]]);
    s.jump("fountainYes", "fountain");
    s.say("", "階段の下で足を止め、夏帆に向き直る。", {"talk":false,"focus":"wide"});
    s.jump("fountainEnd");
    s.label("fountainYes");
    s.say("", "二人で噴水の裏へ走りながら、悠介が話す。", {"talk":false,"focus":"wide"});
    s.label("fountainEnd");
    s.say("悠介", "二度目の身代金で、三人で海に行ったって。ご主人が無線でそう言いました", {"talk":true,"focus":"lead"});
    s.say("夏帆", "私、それを聞いて、どうしたんですか", {"talk":true,"focus":"partner"});
    s.say("悠介", "僕に、もう一度話してくれって", {"talk":true,"focus":"lead"});
    s.choice("中継車の前に着いた。", [["側扉を調べる"]]);
    s.say("", "停電で電気錠が外れている。", {"talk":false,"focus":"wide"});
    s.battle({"id":"7.5.rewind","foes":[["guy","佐伯恭平"]],"objective":"携帯送信機","flags":{"rewinds":1}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("夏帆", "今までにも、私、あなたのこと捕まえた？", {"talk":true,"focus":"partner"});
    s.say("恭平", "二回", {"talk":true,"focus":"wide"});
    s.say("夏帆", "じゃ、三度目ね", {"talk":true,"focus":"partner"});
    s.say("", "夏帆が恭平を拘束して応援を呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が自分の輪を返す。", {"talk":false,"focus":"wide"});
    s.say("", "地下の輪は装置の押収後に夏帆が回収する。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":7,"chapter":6,"title":"噴水広場・１２時６分","loc":"噴水広場　１２時６分","map":"plaza","actors":"F-,586,392 H,402,406 tag,469,160~渉　留守電１件","stage":"7.6","history":{"removed":[11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "階段下に戻って作業員に話す。", {"talk":false,"focus":"wide"});
    s.say("", "「やっと新しいケーブルに替えられたよ。これでしゃべれるな」。", {"talk":false,"focus":"wide"});
    s.choice("噴水広場　11:01", [["夏帆の携帯と並べる",null,null]]);
    s.choice("団地の外　12:06", [["広場の時計を見る",null,null]]);
    s.move(770, {"place":"噴水広場　12:06","sound":"bell"});
    s.choice("留守番電話　12:00", [["ここで聞く",null,null]]);
    s.say("", "携帯に十二時ちょうどの留守電が一件。", {"talk":false,"focus":"wide"});
    s.say("", "洗面器をたたく音。", {"talk":false,"focus":"wide"});
    s.say("", "パパ、ママ、ぼくね、もうじいちゃんちでおひるたべたから。いそがなくてもいいよ", {"talk":false,"focus":"wide"});
    s.choice("渉の声が途切れた。", [["録音を保存する",null,"voiceSaved"]]);
    s.say("夏帆", "……この子の十二時は、一回しかなかったね", {"talk":true,"focus":"partner"});
    s.say("", "祖父宅へ電話を掛け直す。", {"talk":false,"focus":"wide"});
    s.say("夏帆", "今から私が迎えに行く。お父さんのことも、着いたらちゃんと話すね", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":7,"chapter":7,"title":"二人で過ごす","loc":"放送室","map":"t1","actors":"H,310,371 F-,586,386 o6,472,352,75 orb,495,292","date":["今ここで好きって録ろうか","赤い録音ランプが灯る。「先に私が言ってもいい？」","団地の音の地図を親子と作る。あなたのくしゃみは本人の希望で猫の欄へ。"],"stage":"7.7","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("夏帆", "放送用は編集したよ。私のテープには、あなたの声を残しておきたいんだ", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["今ここで好きって録ろうか","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "赤い録音ランプが灯る。「先に私が言ってもいい？」", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "団地の音の地図を親子と作る。あなたのくしゃみは本人の希望で猫の欄へ。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  8: {"k":8,"name":"萩乃","full":"緒方 萩乃","title":"神隠し",shots:[
  Scenario.define({"person":8,"chapter":1,"title":"朝７時・管理室","loc":"朝７時　管理室","map":"desk","actors":"H,292,369 guy,574,384,104","cue":["話す","誠一から千夏の捜索を引き受ける"],"stage":"8.1","history":{"removed":[3,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "朝七時。", {"talk":false,"focus":"wide"});
    s.say("", "誠一が千夏を捜してほしいと管理室へ来る。", {"talk":false,"focus":"wide"});
    s.choice("誠一から千夏の捜索を引き受ける", [["話す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "萩乃と花壇を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "残っている靴は片方だけ。", {"talk":false,"focus":"wide"});
    s.say("萩乃", "美代ちゃんのときも、こうだった", {"talk":true,"focus":"partner"});
    s.say("", "萩乃がそれを持って花壇を出る。", {"talk":false,"focus":"wide"});
    s.say("", "八歳で消えた友達の母、千代はまだ捜している。", {"talk":false,"focus":"wide"});
    s.say("", "二人で杉浦家へ行く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":2,"title":"旧水路","loc":"旧水路","map":"C0","actors":"J?,104,254,74 H,198,398 F,292,369 o23!,480,354,65 p10?,668,362,128","cue":["水面を調べる","靴を写真と同じ向きに置く"],"stage":"8.2","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("千代", "ここから下りられたの。あの子がいなくなった頃はね", {"talk":true,"focus":"school"});
    s.say("", "写真を開き、階段とその手前の靴の向きを見る。", {"talk":false,"focus":"wide"});
    s.say("", "閉じると同じ位置、同じ向きで今の水路が映る。", {"talk":false,"focus":"wide"});
    s.say("", "同じ場所へ行くと壁。", {"talk":false,"focus":"wide"});
    s.say("", "写真と同じ向きに靴を置き、足元の水面を調べる。", {"talk":false,"focus":"wide"});
    s.choice("靴を写真と同じ向きに置く", [["水面を調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "壁は変わらない。", {"talk":false,"focus":"wide"});
    s.say("", "萩乃も一緒に下りる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":3,"title":"水車小屋の前","loc":"水車小屋の前","map":"m22","actors":"B,104,353,120 P,292,369,120 kappa*,668,362,143 kappa,762,397,103","cue":["!水車小屋の見張り/水しぶき","見張り"],"stage":"8.3","history":{"removed":[12],"dropped":[5,7,8,10,11]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "水車小屋の見張りを退ける。", {"talk":false,"focus":"wide"});
    s.say("", "蓮の葉の切れ目に黄色い星が見え隠れしている。", {"talk":false,"focus":"wide"});
    s.say("", "舟で追うと、御殿の庭に左の靴だけを履いた千夏がいる。", {"talk":false,"focus":"wide"});
    s.say("", "萩乃が花壇で拾った右の靴を差し出すと、自分で履いて、萩乃の手を取り舟に乗る。", {"talk":false,"focus":"wide"});
    s.battle({"id":"8.3","foes":[["kappa","水車小屋の見張りＡ",36,7,"水しぶき"],["kappa","水車小屋の見張りＢ",36,7,"水しぶき"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"kappa","music":"town","takeDown":true});
    s.say("悠介", "お父さんに連絡して、迎えに来てもらおうか", {"talk":true,"focus":"lead"});
    s.say("", "千夏が舟から降りる。", {"talk":false,"focus":"wide"});
    s.say("", "お父さん、いる？", {"talk":false,"focus":"wide"});
    s.say("悠介", "まだだよ。どうしたの", {"talk":true,"focus":"lead"});
    s.say("千夏", "お父さんのとこには、帰りたくない", {"talk":true,"focus":"K"});
    s.say("", "その子、連れて帰っちゃうの？", {"talk":false,"focus":"wide"});
    s.say("", "千夏と舟の間に女の子が入る。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が捜索ビラを開く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":4,"title":"河童の御殿","loc":"河童の御殿","map":"m21","actors":"H,198,398 F,386,411 lil,574,384,74 K-,668,362,74","stage":"8.4","history":{"removed":[1,3,5,7,9,20,22,24,26,28],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("萩乃", "……美代ちゃん？", {"talk":true,"focus":"partner","direction":{"bubble":["F","surprise"]}});
    s.say("美代", "どうして私の名前、知ってるの？", {"talk":true,"focus":"lil"});
    s.say("萩乃", "学校の朝顔、二人で枯らしちゃってさ。夏休みの最後の日に、うちの鉢、学校へ持ってったでしょ", {"talk":true,"focus":"partner"});
    s.say("美代", "はぎちゃんが、名札だけ替えたんだよ", {"talk":true,"focus":"lil"});
    s.say("萩乃", "うん。先生にばれた", {"talk":true,"focus":"partner"});
    s.say("", "美代が萩乃を見上げる。", {"talk":false,"focus":"wide"});
    s.say("", "……はぎちゃん？ はぎちゃん、そんなに大きくなっちゃったの？", {"talk":false,"focus":"wide"});
    s.say("", "美代は、母に殴られて家を飛び出した晩のことを話す。", {"talk":false,"focus":"wide"});
    s.say("", "用水路で泣いていた自分を河童が拾った。", {"talk":false,"focus":"wide"});
    s.say("", "ここにはご飯も寝る場所もある。", {"talk":false,"focus":"wide"});
    s.say("", "誰も殴らない。", {"talk":false,"focus":"wide"});
    s.say("", "三十四年経った今も、美代は八歳の姿をしている。", {"talk":false,"focus":"wide"});
    s.say("", "萩乃がビラを広げる。", {"talk":false,"focus":"wide"});
    s.say("", "美代は最後の二行を指でなぞる。", {"talk":false,"focus":"wide"});
    s.say("萩乃", "お母さん、今も毎年これを刷ってるよ。会うかどうかは、上に出てから美代ちゃんが決めていいんだよ", {"talk":true,"focus":"partner"});
    s.say("美代", "お母さん、もうおばあちゃん？", {"talk":true,"focus":"lil"});
    s.say("萩乃", "うん", {"talk":true,"focus":"partner"});
    s.say("美代", "私が走ったら、もう追いつけない？", {"talk":true,"focus":"lil"});
    s.say("萩乃", "うん。もう追いつけないよ", {"talk":true,"focus":"partner"});
    s.say("", "美代が萩乃の手を握る。", {"talk":false,"focus":"wide"});
    s.say("", "「じゃあ、はぎちゃんと帰る」。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は舟の上で待つ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":5,"title":"舟着き場","loc":"舟着き場","map":"m22","actors":"kappa,198,398,125 K,386,411,74 lil,480,354,74 F-,574,384 H-,668,362","route":["一人分しかない舟",["千夏を乗せる",6],["美代を乗せる",11]],"stage":"8.5","history":{"removed":[4,8,16],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "帰りの舟を出そうとした渡し守が、笠を脱ぐ。", {"talk":false,"focus":"wide"});
    s.say("", "水車小屋の見張りたちが一斉に頭を下げた。", {"talk":false,"focus":"wide","direction":{"pose":{"kappa":"bow"}}});
    s.say("", "舟を漕いできた男が、この国の河童の長だった。", {"talk":false,"focus":"wide"});
    s.say("長", "お前たちの頼みで、迎えに来た親に子供を渡したことがある。次にその子が来たときは、歩けもしなかったぞ", {"talk":true,"focus":"kappa"});
    s.say("", "美代が千夏の袖をまくる。", {"talk":false,"focus":"wide"});
    s.say("", "千夏が美代から離れ、御殿の奥の河童の方を向く。", {"talk":false,"focus":"wide"});
    s.say("美代", "この子も、昔の私とおんなじなの。帰したら、またやられるよ", {"talk":true,"focus":"lil"});
    s.say("", "千夏は黙っている。", {"talk":false,"focus":"wide"});
    s.say("", "長が悠介を乗せた舟を岸から離す。", {"talk":false,"focus":"wide"});
    s.say("", "水の中から伸びた腕が、桟橋に残る二人の足首をつかむ。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が武器に手を掛けると、二人の体が一緒に水へ引かれる。", {"talk":false,"focus":"wide"});
    s.say("", "桟橋から萩乃が「待って！」と叫ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "武器から手を離すと二人の顔が水面に戻る。", {"talk":false,"focus":"wide"});
    s.say("長", "一人は返そう。娘か、その女の昔の友達か。どちらか一人は置いていけ", {"talk":true,"focus":"kappa"});
    s.say("", "二人の話を聞き直せる。", {"talk":false,"focus":"wide"});
    s.say("", "舟が水車を過ぎた。来た水路に格子が下りる。", {"talk":false,"focus":"wide"});
    s.choice("一人分しかない舟", [["千夏を乗せる",6],["美代を乗せる",11]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":6,"title":"ひなた湯・待合","loc":"管理室　待合","map":"desk","actors":"guy-,198,398,104 H-,386,411 F-,480,354 K-,574,384,74","route":["管理室の扉を開ける前に",["奥で話す",8],["誠一を廊下に呼ぶ",8,"hall"],["お父さんに引き渡す",7]],"stage":"8.6","history":{"removed":[2,4,7,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["H",293,406],["guy",132,393],["K",638,380]]}});
    s.say("", "廊下で誠一が替えの靴を抱えて座っている。", {"talk":false,"focus":"wide"});
    s.say("千夏", "お父さん、ずっといたの？", {"talk":true,"focus":"K"});
    s.say("誠一", "千夏か？", {"talk":true,"focus":"guy"});
    s.say("", "千夏は萩乃の袖をつかんで、扉の前で足を止めた。", {"talk":false,"focus":"wide","direction":{"move":[["K",550,321]]}});
    s.say("萩乃", "奥の部屋、使えますか", {"talk":true,"focus":"partner"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["F",424,390],["K",525,352]],"flash":false});
    s.choice("管理室の扉を開ける前に", [["奥で話す",8],["誠一を廊下に呼ぶ",8,"hall"],["お父さんに引き渡す",7]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":7,"title":"数日後・管理室","loc":"数日後　管理室","map":"desk","actors":"H,292,369 guy,574,384,104","route":-1,"stage":"8.7","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "誠一が泣いて礼を言う。", {"talk":false,"focus":"wide"});
    s.say("", "千夏を連れて帰る。", {"talk":false,"focus":"wide"});
    s.say("", "数日後、また誠一が来る。", {"talk":false,"focus":"wide"});
    s.say("", "娘が、また……", {"talk":false,"focus":"wide"});
    s.say("", "同じ向きに靴を置いても水面には壁しかない。", {"talk":false,"focus":"wide"});
    s.say("", "千夏は戻らない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":8,"title":"待合の外","loc":"ひなた湯　待合と奥の部屋","map":"m38","actors":"guy-,198,398,104 H-,386,411 F,574,384 K-,668,362,74","cue":null,"stage":"8.8","history":{"removed":[1,6,12,14,19],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["guy",165,294],["H",292,329]],"flash":false});
    s.jump("hallYes", "hall");
    s.say("", "萩乃が廊下で誠一を止めた。千夏と奥の部屋に入り、扉を閉める。", {"talk":false,"focus":"wide"});
    s.choice("千夏が袖を握っている。", [["隣に座る"]]);
    s.say("千夏", "お父さんにたたかれた", {"talk":true,"focus":"K"});
    s.jump("hallEnd");
    s.label("hallYes");
    s.say("", "誠一が追ってくる。萩乃が千夏と奥の部屋に入った。", {"talk":false,"focus":"wide"});
    s.choice("誠一が扉に手を掛けた。", [["廊下で引き止める"]]);
    s.say("悠介", "あのあざ、どうしたんですか。どうしてあんなに、あなたを怖がってるんですか", {"talk":true,"focus":"lead"});
    s.say("萩乃", "千夏ちゃんに聞いたわ。「お父さんにたたかれた」って", {"talk":true,"focus":"partner"});
    s.label("hallEnd");
    s.say("", "警察と児童相談所が来る。", {"talk":false,"focus":"wide"});
    s.say("", "廊下で誠一の声が遠ざかる。", {"talk":false,"focus":"wide"});
    s.say("千夏", "美代ちゃん、夜になると、すごく泣くの", {"talk":true,"focus":"K"});
    s.say("", "千夏に夜の話を聞く。", {"talk":false,"focus":"wide"});
    s.say("", "毎晩、一族が美代の命を吸っている。", {"talk":false,"focus":"wide"});
    s.say("", "蓮池の地図を開くと、水車の裏口に印がつく。", {"talk":false,"focus":"wide"});
    s.say("千夏", "私、ここに隠れてたの", {"talk":true,"focus":"K"});
    s.say("", "まだ日が高い。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":9,"title":"日暮れ前・水車小屋","loc":"日暮れ前　水車小屋","map":"m22.s","actors":"F,292,369 H+,386,411 pin,198,154","cue":["裏へ回る","千夏に教わった裏口から入る"],"stage":"8.9","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "水車の裏へ回る。", {"talk":false,"focus":"wide"});
    s.say("", "正面の舟には乗らない。", {"talk":false,"focus":"wide"});
    s.choice("千夏に教わった裏口から入る", [["裏へ回る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":10,"title":"河童の長","loc":"河童の御殿","map":"m21.red","actors":"P,292,369,120 kappa*,668,362,186 kappa,762,397,104","cue":["!河童の長/水の腕","河童の長"],"route":14,"stage":"8.10","history":{"removed":[11],"dropped":[2,4,5,7,8]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "千夏に教わった裏口から萩乃と美代が抜け出す。", {"talk":false,"focus":"wide"});
    s.battle({"id":"8.10","foes":[["kappa","河童の長",60,7,"水の腕"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"kappa","music":"town","takeDown":true});
    s.say("", "二人の姿が水車の向こうに消えた。悠介が御殿に火を放つ。", {"talk":false,"focus":"wide"});
    s.say("美代", "どうしてここが？", {"talk":true,"focus":"lil"});
    s.say("萩乃", "千夏ちゃんが教えてくれたの。", {"talk":true,"focus":"partner"});
    s.say("美代", "……私、千夏ちゃんに会ってもいい？", {"talk":true,"focus":"lil"});
    s.say("萩乃", "聞いてくるね", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":11,"title":"杉浦家・玄関","loc":"杉浦家　玄関","map":"f2","actors":"H,104,353 F,198,398 lil-,386,411,74 gran,574,384,104","stage":"8.11","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "誠一には千夏を見つけられなかったと伝える。", {"talk":false,"focus":"wide"});
    s.say("", "杉浦家の戸の前で美代を待つ。", {"talk":false,"focus":"wide"});
    s.say("", "美代が自分で戸を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "「ただいま」千代は娘の前で泣き崩れ、何度も謝る。", {"talk":false,"focus":"wide"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["lil",496,398]],"flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":12,"title":"数日後・管理室・美代","loc":"数日後　管理室","map":"desk","actors":"H,292,369 lil,574,384,74","stage":"8.12","history":{"removed":[1,6,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("美代", "今日も、あそこの格子、上げに行ってたの？", {"talk":true,"focus":"lil"});
    s.choice("水路　曲がったバールが二本", [["美代のあとを追う",null,null]]);
    s.say("美代", "朝、ごみを出す時、ここから出るの", {"talk":true,"focus":"lil"});
    s.choice("水車の裏", [["石を一つ外す",null,null]]);
    s.say("萩乃", "美代ちゃん、あの日もここ、開いたの？", {"talk":true,"focus":"partner"});
    s.say("美代", "私が行く。こっち、足がつくから", {"talk":true,"focus":"lil"});
    s.say("", "御殿は空。", {"talk":false,"focus":"wide"});
    s.say("", "河童を追ってゴミ捨て場に下りる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":13,"title":"御殿・ゴミ捨て場","loc":"御殿　ゴミ捨て場","map":"m31.d","actors":"H,292,369 K^,480,354,74 kappa,668,362,133","cue":["近づく","捨てられた千夏を見つけた"],"route":-1,"stage":"8.13","history":{"removed":[2,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "捨てられた荷物の間に、小さな靴が片方だけ見えている。", {"talk":false,"focus":"wide"});
    s.choice("捨てられた千夏を見つけた", [["近づく"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("悠介", "千夏ちゃん！", {"talk":true,"focus":"lead"});
    s.say("", "悠介の背後から、水をかく音がした。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が立ち上がった。御殿も、追ってきた河童たちも、炎にのまれる。", {"talk":false,"focus":"wide"});
    s.move(640, {"focus":"kappa","attack":true,"foe":"kappa","ranged":true,"sound":"fire","flash":true});
    s.move(940, {"focus":"wide","takeDown":true,"foe":"kappa"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":8,"chapter":14,"title":"二人で過ごす","loc":"朝　向かいの窓","map":"m38","actors":"H,292,369 F-,574,384","date":["明日の朝は手を振ります","「私も。水やりの時間、合わせましょうね」","水当番を曜日で分け、二人の窓に同じ色の札を下げる。"],"stage":"8.14","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("萩乃", "夫には言えませんね。毎朝、向かいの窓が開くのを待っているなんて", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["明日の朝は手を振ります","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「私も。水やりの時間、合わせましょうね」", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "水当番を曜日で分け、二人の窓に同じ色の札を下げる。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  9: {"k":9,"name":"里奈","full":"伊東 里奈","title":"三時のおやつ防衛軍",shots:[
  Scenario.define({"person":9,"chapter":1,"title":"１４時半・園門","loc":"１４時半　園門","map":"m23","actors":"D,198,398 H,480,354 rabbit,653,228 path,492,316,671,297","cue":["次の便に乗る","アイスを載せた貨車で給食室へ"],"puzzle":["アイスを積んだ貨車が曲がる","ウサギの玄関","カメの玄関","悟「……おかえりなさい。まだここにいますよ」"],"stage":"9.1","history":{"removed":[6,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悟", "里奈がこっちに来たはずなんです。何回かけても出なくて", {"talk":true,"focus":"wide"});
    s.move(460, {"sound":"wood"});
    s.choice("園門", [["カメの玄関をくぐる",null,null]]);
    s.say("悟", "あれ？ もう戻ってきたんですか？", {"talk":true,"focus":"wide","direction":{"bubble":["D","question"]}});
    s.say("郵便受けの紙", "ままは、ここでくらします", {"talk":true,"focus":"wide"});
    s.say("悠介", "そうですか。じゃ、このアイス、持って帰りますね", {"talk":true,"focus":"lead"});
    s.choice("小豆アイスの保冷箱", [["持ち上げる",null,null]]);
    s.move(430, {"sound":"metal"});
    s.say("郵便受けの声", "あいすは、うらからです", {"talk":true,"focus":"wide"});
    s.choice("裏手の貨車", [["ウサギの口まで線路をたどる",null,null]]);
    s.label("ask");
    s.choice("アイスを積んだ貨車が曲がる", [["カメの玄関","no"],["ウサギの玄関","yes"]], {"solution":1});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "悟「……おかえりなさい。まだここにいますよ」", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "次の便に乗り、給食室でアイスを降ろす。", {"talk":false,"focus":"wide"});
    s.say("", "廊下に「先月の運動会」の写真。", {"talk":false,"focus":"wide"});
    s.say("", "ゴールした杏の後ろで里奈が両手を上げている。", {"talk":false,"focus":"wide"});
    s.say("", "悟は門の外に残る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":2,"title":"遊戯室","loc":"遊戯室","map":"m24","actors":"P,198,398,120 teddy*,574,384,152 lil,668,362,74 kid2,762,397,74 J,480,354,74 K-,292,369,74 J-,386,411,74","cue":["!おやつ防衛軍/巨大化","杏の号令"],"route":["留守電を確かめる",["里奈の携帯",3],["杏のクマ",4]],"stage":"9.2","history":{"removed":[15],"dropped":[7,9,10,12,13]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "ホールで積み木が飛んでくる。", {"talk":false,"focus":"wide"});
    s.say("", "お昼寝室ではサルの人形が青いクマの左手を握るたび、録音された命令で兵隊が動く。", {"talk":false,"focus":"wide"});
    s.choice("サルがクマの左手を握るたびに、兵隊が動く。", [["サルの手を離す",null,null]]);
    s.say("", "号令が止まり、遊戯室への道が開いた。", {"talk":false,"focus":"wide"});
    s.say("", "遊戯室の五人は無言。", {"talk":false,"focus":"wide"});
    s.task("army");
    s.battle({"id":"9.2","foes":[["teddy","おやつ防衛軍",60,7,"巨大化"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"teddy","music":"town","takeDown":true});
    s.say("", "五人とも座り込むと準備室の扉が戻る。", {"talk":false,"focus":"wide"});
    s.say("里奈", "きゃあ、何やってるの！", {"talk":true,"focus":"partner"});
    s.say("", "奥から飛び出し、五人の前に立つ。", {"talk":false,"focus":"wide","direction":{"move":[["teddy",null],["F",579,432,"F"]]}});
    s.say("", "門の悟に電話をつなぐ。", {"talk":false,"focus":"wide"});
    s.say("悟", "三時の車、間に合うのか？", {"talk":true,"focus":"wide"});
    s.say("里奈", "小野さんの代わりに行くはずだったけど、課長から留守電が。予定どおり休んでいいって", {"talk":true,"focus":"partner"});
    s.choice("留守電を確かめる", [["里奈の携帯",3],["杏のクマ",4]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":3,"title":"遊戯室・里奈の携帯","loc":"遊戯室　里奈の携帯","map":"m24","actors":"F,292,369 H-,574,384 K,668,362,74 panel,480,154~本日の伝言/休暇の連絡はありません","cue":["確認","着信と留守電の日付を確かめる"],"route":5,"stage":"9.3","history":{"removed":[5,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "里奈の携帯を借りる。", {"talk":false,"focus":"wide"});
    s.say("", "今日の日付から着信と留守電を開く。", {"talk":false,"focus":"wide"});
    s.say("", "会社から休んでいいという伝言がない。", {"talk":false,"focus":"wide"});
    s.say("", "何で聞きました？", {"talk":false,"focus":"wide"});
    s.choice("着信と留守電の日付を確かめる", [["確認"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("里奈", "両手にクリームがついてて、杏が聞かせてくれたの", {"talk":true,"focus":"partner"});
    s.say("", "杏がクマの左手を背中に隠す。", {"talk":false,"focus":"wide"});
    s.say("里奈", "その子、ちょっと貸して", {"talk":true,"focus":"partner"});
    s.choice("杏がクマの左手を差し出した。", [["クマの手をにぎる",null,null]]);
    s.say("課長", "伊東さん、さっきの件……予定どおりお休みください。折り返しは結構です", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":4,"title":"遊戯室・クマ","loc":"遊戯室　クマ","map":"m24","actors":"H,292,369 K,386,411,74 teddy*!,574,384,115 F-,762,397","cue":["クマの手をにぎる","左手に録音された伝言の続きを聞く。"],"stage":"9.4","history":{"removed":[6,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先にクマを調べる。", {"talk":false,"focus":"wide"});
    s.say("", "お昼寝室と同じ型だ。", {"talk":false,"focus":"wide"});
    s.say("", "杏が左手を握る。", {"talk":false,"focus":"wide"});
    s.say("男の声", "伊東さん、さっきの件……", {"talk":true,"focus":"wide"});
    s.say("", "杏が手を離すと声が止まる。", {"talk":false,"focus":"wide"});
    s.say("里奈", "今の、うちの課長よ。……杏、続きも聞いていい？", {"talk":true,"focus":"partner"});
    s.say("", "杏が母の手にクマを載せる。", {"talk":false,"focus":"wide"});
    s.choice("左手に録音された伝言の続きを聞く。", [["クマの手をにぎる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("課長", "予定どおりお休みください。折り返しは結構です", {"talk":true,"focus":"wide"});
    s.say("", "握ったまま続きを聞く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":5,"title":"園庭への通路","loc":"園庭への通路","map":"m25","actors":"H,198,398 F,480,354 K,574,384,74","stage":"9.5","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "食器の触れ合う音。", {"talk":false,"focus":"wide"});
    s.say("", "遠くから里奈の声。", {"talk":false,"focus":"wide"});
    s.say("", "杏ーっ！ ママ、運動会、行けるよーっ！", {"talk":false,"focus":"wide"});
    s.say("", "杏の歓声に重ねて、給食室の前で見たゴールの写真が一度だけ戻る。", {"talk":false,"focus":"wide"});
    s.say("里奈", "……これ、先月だ", {"talk":true,"focus":"partner"});
    s.say("", "里奈が会社にかけ直す。", {"talk":false,"focus":"wide"});
    s.say("", "先方は出張の車を待たせている。", {"talk":false,"focus":"wide"});
    s.say("", "里奈が自分で「行けません」と答える。", {"talk":false,"focus":"wide"});
    s.say("", "杏が通路を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "今度はカメの玄関から母と娘が一緒に園庭へ出る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":6,"title":"園庭・迎えの車","loc":"園庭　迎えの車","map":"m25","actors":"van,668,362,157 F,292,369 H,386,411 nurse,574,384,104 panel,386,154~宿泊予約　９時/出張の呼出し　正午","cue":["照合する","園児五人分の七泊が先に予約されている"],"stage":"9.6","history":{"removed":[3,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "迎えの車に倒れたはずの小野がいる。", {"talk":false,"focus":"wide"});
    s.say("", "互いに相手の代わりだと聞いている。", {"talk":false,"focus":"wide"});
    s.choice("園児五人分の七泊が先に予約されている", [["照合する"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("運転手", "杏ちゃん、源くん、花ちゃん、律くん、陸くん！", {"talk":true,"focus":"wide"});
    s.choice("本日九時受付　園児五名・七泊", [["着信履歴「課長　正午」と並べる",null,null]]);
    s.say("里奈", "私が頼まれたときには、もう五人とも泊まることになってたの？", {"talk":true,"focus":"partner"});
    s.say("", "里奈が乗車を止める。", {"talk":false,"focus":"wide"});
    s.say("", "今度の依頼者は里奈。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":7,"title":"万々歳製薬・受付","loc":"万々歳製薬　受付","map":"m27","actors":"P,292,369,120 F,198,398 teddy-!,480,354,120 robot,668,362,162 lil,104,353,74 J,386,411,74","cue":["投げる","杏、陸、源の順に行動欄が光った。"],"stage":"9.7","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["robot",1080,362],["K",-70,309,"K",74],["kid2",-70,403,"kid2",74],["J_2",-70,350,"J",74],["lil",-70,420],["J",-70,266],["P",350,382],["F",254,379]]}});
    s.choice("万々歳製薬・受付", [["予約票を出す",null,null]]);
    s.say("", "玄関が閉まり、警備ロボが現れた。", {"talk":false,"focus":"wide","direction":{"move":[["robot",740,362]]}});
    s.say("", "背後から五人が駆け込む。", {"talk":false,"focus":"wide","direction":{"move":[["J",362,247],["K",258,252],["J_2",166,303],["kid2",166,418],["lil",80,378]]}});
    s.choice("味方欄に五人の名前が並んだ。", [["おやつ防衛軍",null,null]]);
    s.say("杏", "せーの！", {"talk":true,"focus":"K"});
    s.choice("杏、陸、源の順に行動欄が光った。", [["投げる"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["teddy",609,351],["robot",1080,362]],"flash":false});
    s.say("", "巨大な玩具が警備ロボを押しのけた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":8,"title":"夜間託児室","loc":"夜間託児室","map":"m26","actors":"H,292,369 F,386,411 K!,574,384,74 kid2,668,362,74","cue":["ついていく","子供たちが知る当直室への道"],"stage":"9.8","history":{"removed":[2,4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "「全研究室、記録を処分してください」", {"talk":false,"focus":"wide"});
    s.say("杏", "こっち！ お泊まりのとき、夜はここ通るんだよ。", {"talk":true,"focus":"K"});
    s.choice("子供たちが知る当直室への道", [["ついていく"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "当直室に明かりがついている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":9,"title":"観察室","loc":"観察室","map":"m28","actors":"H,292,369 F-,668,362 o21,480,354,83 panel,480,154~スーパー園児計画/発現五名　大黒万作","cue":["重ねる","人員表と研究予定の日付を合わせる"],"stage":"9.9","history":{"removed":[11,20],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "当直室の人員表を観察室の研究予定に重ねる。", {"talk":false,"focus":"wide"});
    s.say("", "杏が初めて託児室に泊まった日、里奈が残業を命じられたのは夕方。", {"talk":false,"focus":"wide"});
    s.say("", "杏の夕食はその朝に発注されていた。", {"talk":false,"focus":"wide"});
    s.say("", "花の母が勤める配送会社にまで臨時の仕事が入っている。", {"talk":false,"focus":"wide"});
    s.say("", "五人を泊めたい日に限って、まだ預ける予定のない親が呼び出されていた。", {"talk":false,"focus":"wide"});
    s.say("", "報告書の表紙は『スーパー園児計画", {"talk":false,"focus":"wide"});
    s.say("", "発現五名』。", {"talk":false,"focus":"wide"});
    s.say("", "五人の写真と社長の署名がある。", {"talk":false,"focus":"wide"});
    s.say("", "今週の当番表には大黒の赤字で「催事担当を小野から変更」。", {"talk":false,"focus":"wide"});
    s.say("", "変更先は休暇を取っていた里奈だ。", {"talk":false,"focus":"wide"});
    s.choice("人員表と研究予定の日付を合わせる", [["重ねる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "今夜から七晩、装置を着るのは大黒万作。", {"talk":false,"focus":"wide"});
    s.say("", "五人の力を一人で使い、子供たち本人を相手に性能を試す。", {"talk":false,"focus":"wide"});
    s.say("", "花の引っ越しは一週間後。", {"talk":false,"focus":"wide"});
    s.say("", "里奈の出張まで作って今週に五人をそろえた理由が分かる。", {"talk":false,"focus":"wide"});
    s.say("", "花が試験室の前で大きなカメの絵を剝がす。", {"talk":false,"focus":"wide"});
    s.say("", "「これで、杏ちゃんのパパのところに帰れるよ」。", {"talk":false,"focus":"wide"});
    s.say("里奈", "悟、そっちに何か届いたら言って", {"talk":true,"focus":"partner"});
    s.choice("当直室の記録", [["写しを封筒に入れる",null,null]]);
    s.say("", "里奈が記録の写しを封筒に入れ、床に敷いたカメに通す。", {"talk":false,"focus":"wide"});
    s.say("", "悟の「届いた！」と同時に大黒が印を天井へ引く。", {"talk":false,"focus":"wide"});
    s.say("", "子供を先に帰せなくなる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":10,"title":"試験室・第一段階","loc":"試験室　第一段階","map":"m28","actors":"B,104,353,120 P,292,369,120 doc,480,354,104 tech,574,384,104 gov,762,397,144","cue":["!大黒万作/社員を操る/かばう","社員"],"game":"trial","trial":"employees","stage":"9.10","history":{"removed":[10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "課長と当直社員が試験室の機械を止めようとする。", {"talk":false,"focus":"wide"});
    s.say("", "課長が叫ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "「子供がいるんだぞ！」大黒は念動で二人を引き離す。", {"talk":false,"focus":"wide"});
    s.say("", "二人の足元にも動物の印がある。", {"talk":false,"focus":"wide"});
    s.say("", "大黒の背広の下で、五人の靴箱と同じ印が一斉に点灯する。", {"talk":false,"focus":"wide"});
    s.say("大黒", "一人で五人分働ける。君なら、これがいくらで売れるか分かるだろう、伊東君", {"talk":true,"focus":"wide"});
    s.say("", "里奈は課長のほうを向く。", {"talk":false,"focus":"wide"});
    s.say("", "課長。あの日、運動会の日。私の代わりに出てくれたの、誰だったんですか", {"talk":false,"focus":"wide"});
    s.say("課長", "……僕だよ", {"talk":true,"focus":"wide"});
    s.say("里奈", "じゃ、今日は私が残ります。二人とも、もう上がってください", {"talk":true,"focus":"partner"});
    s.say("", "杏の号令と同じ合図で社員二人が同時に動く。", {"talk":false,"focus":"wide"});
    s.say("", "攻撃が届く寸前、花の転送で一人が大黒の前へ飛ばされる。", {"talk":false,"focus":"wide"});
    s.say("", "社員が受けた一撃は、律の力で三秒巻き戻される。", {"talk":false,"focus":"wide"});
    s.say("", "社員の体力は元通り、大黒の体力も減っていない。", {"talk":false,"focus":"wide"});
    s.say("里奈", "うちの子たち、仲間を飛ばすのも、時間を戻すのも、自分にはできなかったよね", {"talk":true,"focus":"partner"});
    s.task("trial", {"trial":"employees","id":"9.10.employees","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "二人が消えた瞬間、大黒は出口を巨大な金庫で塞ぐ。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が見上げると、五つの印のうち三つが消える。", {"talk":false,"focus":"wide"});
    s.say("", "杏が号令をかける仲間も、花が動かせる仲間も、律が三秒を戻してやれる仲間も、もういない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":11,"title":"試験室・第二段階","loc":"試験室　第二段階","map":"m28.red","actors":"B,104,353,120 P,292,369,120 kid2,386,411,74 gov*,668,362,187 circle,411,367,116","cue":["!大黒万作/巨大な胸像/かばう","源"],"game":"trial","trial":"bust","stage":"9.11","history":{"removed":[],"dropped":[4]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "残る二つは巨大化と念動。", {"talk":false,"focus":"wide"});
    s.say("", "大黒が自分の胸像を巨大化し、投げ返す力を持つ源を真っ先に潰しにかかる。", {"talk":false,"focus":"wide"});
    s.battle({"id":"9.11.bust","foes":[["gov","大黒万作"]],"flags":{"bust":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(560, {"move":[["statue",null],["gov",682,398,"gov^"]],"focus":"wide","sound":"wood"});
    s.say("", "大黒が倒れて試作機が止まる。", {"talk":false,"focus":"wide"});
    s.say("", "源が金庫を持ち上げ、里奈と悠介は五人と一緒にカメを通って園庭へ戻る。", {"talk":false,"focus":"wide"});
    s.say("", "悟たちが五人を一人ずつ抱き留める。", {"talk":false,"focus":"wide"});
    s.say("", "当直社員が五人分の宿泊を取り消し、保護者に控えを渡す。", {"talk":false,"focus":"wide"});
    s.say("", "五人を集めた理由を伝え、全員を家族のもとへ帰して里奈の依頼達成。", {"talk":false,"focus":"wide"});
    s.say("", "過去の勤怠と研究の責任は、社員と保護者がそれぞれ持ち帰った記録をもとに追及する。", {"talk":false,"focus":"wide"});
    s.say("", "課長は、急病をでっち上げたのは自分だと小野と里奈に認める。", {"talk":false,"focus":"wide"});
    s.say("", "小野が手配し直した便で出発し、同僚たちが交代で売り場に立つ。", {"talk":false,"focus":"wide"});
    s.say("", "夜、里奈の携帯に本物の留守電が一件入る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":12,"title":"伊東家・台所","loc":"伊東家　台所","map":"u1","actors":"F,386,411 K-,574,384,74 H,762,397","stage":"9.12","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("課長", "伊東さん、さっきの件、代わりが見つかりましたので。予定どおりお休みください。折り返しは結構です", {"talk":true,"focus":"wide"});
    s.say("", "杏は、クマの録音を聞いていたときのように携帯に耳をつけたまま、続きを待っている。", {"talk":false,"focus":"wide"});
    s.say("", "台所から声がする。", {"talk":false,"focus":"wide"});
    s.say("", "杏ーっ！ ママ、あしたから一週間、おやすみだよーっ！", {"talk":false,"focus":"wide"});
    s.say("", "玄関に広げたままの出張鞄をまたいで、杏が台所へ走っていく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":9,"chapter":13,"title":"二人で過ごす","loc":"休みの日　台所","map":"u1","actors":"H,292,369 F-,574,384 o13,480,354,86","date":["一本でじゅうぶんだよ","「気づいてて言うの、ずるい」里奈は溶けかけたアイスをあなたの口元へ運んだ。","管理室が五人の交換日記の受取所になる。"],"stage":"9.13","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("里奈", "あれ、スプーンが一本しかないや", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["一本でじゅうぶんだよ","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「気づいてて言うの、ずるい」里奈は溶けかけたアイスをあなたの口元へ運んだ。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "管理室が五人の交換日記の受取所になる。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  10: {"k":10,"name":"笑美","full":"平松 笑美","title":"不死身の老人ホーム",shots:[
  Scenario.define({"person":10,"chapter":1,"title":"お菓子工房・前日","loc":"お菓子工房　前日","map":"m41","actors":"F,292,369 school,574,384,104 o9,480,354,84 tag,480,154~卵焼きの端　二切れ","cue":["端を詰める","おばあちゃんの小箱"],"stage":"10.1","history":{"removed":[2,4,6,12,14,16,23],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","eggs":7});
    s.say("", "店先で笑美が卵焼きを切っている。", {"talk":false,"focus":"wide"});
    s.say("笑美", "それ、こっち", {"talk":true,"focus":"partner"});
    s.say("娘", "両方？", {"talk":true,"focus":"school","direction":{"bubble":["school","question"]}});
    s.say("笑美", "こないだ一つしか入れなかったら、おばあちゃん、わざわざ電話してきたよ。『そっちの卵焼き、", {"talk":true,"focus":"partner"});
    s.say("笑美", "端っこ一つしかないのかい』って", {"talk":true,"focus":"partner"});
    s.say("", "端の二切れだけ焼き目が濃い。", {"talk":false,"focus":"wide"});
    s.say("", "娘が焼き目の濃い端を二切れ、小箱に詰める。", {"talk":false,"focus":"wide"});
    s.say("", "笑美は真ん中を一切れつまんで食べる。", {"talk":false,"focus":"wide"});
    s.say("娘", "おばあちゃんとお母さん、好きなとこが違ってよかったね", {"talk":true,"focus":"school"});
    s.say("笑美", "ね。あんたとは、いっつも取り合い", {"talk":true,"focus":"partner"});
    s.choice("おばあちゃんの小箱", [["端を詰める"]]);
    s.move(620, {"focus":"wide","eggs":6,"sound":"wood"});
    s.move(670, {"focus":"wide","eggs":2,"sound":"wood"});
    s.say("", "娘が真ん中のもう一切れを先に取る。", {"talk":false,"focus":"wide"});
    s.say("笑美", "じゃ、お米だけといどいて。夕方には帰るから", {"talk":true,"focus":"partner"});
    s.say("", "小箱を自転車の籠に収め、常世荘へ出かける。", {"talk":false,"focus":"wide"});
    s.say("娘", "お米、昨日といだままなんです", {"talk":true,"focus":"school"});
    s.say("", "母に電話する。", {"talk":false,"focus":"wide"});
    s.say("", "夜勤のお父さんが聞いても、もう帰ったって。用務員さん、一緒に捜してくれませんか", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":2,"title":"常世荘・正門","loc":"常世荘　正門","map":"m30","actors":"H,292,369 swat,480,354,112 p14!,668,362,107 rope,622,328,659,331","route":["常世荘に入る",["正門から入る",3],["求人に応募する",4]],"stage":"10.2","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("娘", "自転車、かごのとこ、赤い紐で直してあるの", {"talk":true,"focus":"school"});
    s.say("", "常世荘の門で、警備員が面会簿から昨日の退館時刻を読み上げる。", {"talk":false,"focus":"wide"});
    s.say("", "門の向こうの駐輪場を調べると、籠の割れ目を赤い紐で縫った自転車がある。", {"talk":false,"focus":"wide"});
    s.say("悠介", "じゃあ、あれを置いて、どうやって帰ったんですか", {"talk":true,"focus":"lead"});
    s.say("警備員", "こちらで確認します。門から離れてください", {"talk":true,"focus":"wide"});
    s.say("", "集合場所で求人票を読むと「本人のみ乗車」。", {"talk":false,"focus":"wide"});
    s.choice("常世荘に入る", [["正門から入る",3],["求人に応募する",4]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":3,"title":"居住棟・廊下","loc":"居住棟　廊下","map":"m31","actors":"H,104,353 guy-,292,369,104 swat-,386,411,119 gran,668,362,104 tag,668,204~……","cue":["止まる","警備員が今度は青年をかばった"],"route":5,"stage":"10.3","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["swat",496,386],["guy",1030,416],["gran",1040,353],["tag",1040,204]]}});
    s.battle({"id":"10.3.guardhouse","foes":[["swat","警備員"]]});
    s.say("", "警備員を退けて居住棟に入った。", {"talk":false,"focus":"wide"});
    s.say("", "追いついた警備員の前に青年が逃げてくる。", {"talk":false,"focus":"wide","direction":{"move":[["guy",258,417]]}});
    s.say("", "追手だった警備員が青年を背にかばう。", {"talk":false,"focus":"wide","direction":{"move":[["swat",421,386]]}});
    s.say("", "次に現れるのは小柄な老婆一人。", {"talk":false,"focus":"wide","direction":{"move":[["gran",698,353],["tag",698,204]]}});
    s.choice("警備員が今度は青年をかばった", [["止まる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "二人とも倒れる。", {"talk":false,"focus":"wide","direction":{"move":[["swat",447,401,"swat^"],["guy",258,417,"guy^"]]}});
    s.say("", "警備員さえ中のことを知らない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":4,"title":"保管室","loc":"保管室","map":"A1","actors":"H+,386,411 p2!,574,204,95 o21,574,384,70 panel,292,154~装備　なし/荷物仕分け表","cue":["照合する","応募者の荷物から装備を取り戻す"],"stage":"10.4","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "日給十万円の送迎バス。", {"talk":false,"focus":"wide"});
    s.say("", "座席番号を見たところで暗転。", {"talk":false,"focus":"wide"});
    s.say("", "入居者が応募者を襲う。", {"talk":false,"focus":"wide"});
    s.choice("応募者の荷物から装備を取り戻す", [["照合する"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":5,"title":"地下搬送機","loc":"地下搬送機","map":"m31.n","actors":"H,386,411 o9!,574,384,72 pin,198,154","cue":["拾う","蓋の隅に残った卵焼き"],"game":"search","stage":"10.5","history":{"removed":[13,15],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("館内放送", "次の方、地下へどうぞ", {"talk":true,"focus":"wide"});
    s.move(490, {"sound":"metal"});
    s.say("", "搬送機の階数灯が一つ消えた。", {"talk":false,"focus":"wide"});
    s.task("search");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.jump("lateYes", "late");
    s.jump("lateEnd");
    s.label("lateYes");
    s.move(540, {"sound":"metal"});
    s.say("", "最後の灯が消え、地下で扉が閉まった。", {"talk":false,"focus":"wide"});
    s.label("lateEnd");
    s.say("", "搬送用エレベーターの脇に笑美が座り込んでいる。", {"talk":false,"focus":"wide"});
    s.say("悠介", "笑美さん！", {"talk":true,"focus":"lead"});
    s.say("笑美", "……一緒に帰ってくれる？", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":6,"title":"地下車庫","loc":"地下車庫","map":"B1","actors":"F+,198,204 H-,480,354 gran-,762,397,104 ret,175,227,49","cue":["引き止める","笑美がかんぬきを外すまで追手を止める"],"route":{"late":7,"default":8},"stage":"10.6","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "車庫で悠介が追手を止め、笑美がかんぬきを外す。", {"talk":false,"focus":"wide"});
    s.choice("笑美がかんぬきを外すまで追手を止める", [["引き止める"]]);
    s.move(790, {"focus":"wide","sound":"snap","move":[["H",516,355],["gran",631,357],["F",145,158]],"flash":false});
    s.say("", "二人で脱出。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":7,"title":"翌朝・工房","loc":"翌朝　工房","map":"m41","actors":"F,386,411 school,668,362,104 o9,574,384,69","cue":["包丁の音を聞く","まな板の上"],"route":-1,"stage":"10.7","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","eggs":7});
    s.say("", "翌朝。工房の前で笑美が鍵を一つずつ試している。", {"talk":false,"focus":"wide"});
    s.say("", "まな板の上には昨日と同じ卵焼き。", {"talk":false,"focus":"wide"});
    s.choice("まな板の上", [["包丁の音を聞く"]]);
    s.move(620, {"focus":"wide","eggs":6,"sound":"wood"});
    s.say("", "焼き目の濃い端を一つ食べる。", {"talk":false,"focus":"wide"});
    s.move(670, {"focus":"wide","eggs":2,"sound":"wood"});
    s.say("", "もう片方も口に放り込む。", {"talk":false,"focus":"wide"});
    s.say("", "娘が奥から弁当箱を持ってくる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":8,"title":"昼休み・工房","loc":"昼休み　工房","map":"m41","actors":"H,198,398 F,386,411 school,668,362,104 o9,480,354,79","route":["昼ご飯のあと",["店に戻る",0,"home"],["笑美と常世荘へ行く",9]],"cue":["蓋を差し出す","卵焼きが三切れ残っている"],"stage":"10.8","history":{"removed":[3,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","eggs":7});
    s.say("", "工房で弁当を配り終えた笑美の前に、箸だけが一膳残る。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が自分の弁当の蓋を裏返し、半分取り分けて差し出す。", {"talk":false,"focus":"wide"});
    s.choice("卵焼きが三切れ残っている", [["蓋を差し出す"]]);
    s.move(660, {"focus":"wide","eggs":5,"sound":"wood"});
    s.say("", "真ん中の一切れに、ほんの少し遅れて娘の箸が伸びる。", {"talk":false,"focus":"wide"});
    s.say("笑美", "今日は私が先。", {"talk":true,"focus":"partner"});
    s.choice("昼ご飯のあと", [["店に戻る",0,"home"],["笑美と常世荘へ行く",9]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":9,"title":"常世荘・地下最深部","loc":"常世荘　地下最深部","map":"m31.v","actors":"H,198,398 F,386,411 gran-,668,362 tag,668,154~祖母","stage":"10.9","history":{"removed":[4,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "笑美と二人、常世荘の地下へ。搬送機を最下層で降りる。", {"talk":false,"focus":"wide"});
    s.say("", "部屋の隅に祖母がうずくまっている。笑美がその口もとに腕を差し出す。", {"talk":false,"focus":"wide"});
    s.choice("小箱", [["卵焼きの焦げた端を差し出す",null,null]]);
    s.say("笑美", "もうちょっと、ちっちゃくしようね", {"talk":true,"focus":"partner"});
    s.say("", "包み紙で切れた指に祖母がすがりつく。笑美が息をのむと、すぐに離した。", {"talk":false,"focus":"wide"});
    s.say("笑美", "……まだ、私のこと、わかる？", {"talk":true,"focus":"partner"});
    s.say("祖母", "笑美。早く、そこからおどき", {"talk":true,"focus":"gran"});
    s.say("", "笑美は卵焼きを箱に戻し、袖をまくった。", {"talk":false,"focus":"wide"});
    s.say("", "ひと口で、祖母の顔が笑美と同じになった。", {"talk":false,"focus":"wide"});
    s.move(800, {"focus":"wide","flash":true,"move":[["gran",668,362,"F-",99]],"sound":"sweep"});
    s.say("祖母", "もっと食わせろ！", {"talk":true,"focus":"gran"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":10,"title":"千代","loc":"常世荘　地下最深部","map":"m31.d","actors":"B,104,353,120 P,292,369,120 B-*,668,362,141","cue":["!千代/噛みつき/かばう","笑美"],"stage":"10.10","history":{"removed":[],"dropped":[1,3,4,6,7]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.battle({"id":"10.10","foes":[["w10","千代",60,7,"噛みつき"]],"excluded":[9]});
    s.move(590, {"focus":"wide","foe":"B_2","music":"quiet","takeDown":true});
    s.choice("千代", [["拘束具を受け取る",null,null]]);
    s.say("千代", "次も止められるんだろうねえ", {"talk":true,"focus":"school"});
    s.say("館内放送", "次の方、地下へどうぞ", {"talk":true,"focus":"wide"});
    s.say("千代", "先に、大広間だ", {"talk":true,"focus":"school"});
    s.choice("大広間", [["千代が開けた引き戸から応募者を逃がす",null,null]]);
    s.say("千代", "あんた、気に入ったよ。私も連れておいき！", {"talk":true,"focus":"school"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":10,"chapter":11,"title":"二人で過ごす","loc":"お菓子工房","map":"m40","actors":"H,292,369 F-,574,384 o9,480,354,84","date":["僕だけの味、うれしいよ","「じゃあ明日は、形も特別にするね」翌朝、蓋を開けると卵焼きがハートを描いていた。","店の賄いで甘い卵焼きと塩味を半分ずつ交換する。"],"stage":"10.11","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("笑美", "お弁当の卵焼き、あなたのだけ甘くしてる。家で、うっかり取り違えないようにしなきゃ", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["僕だけの味、うれしいよ","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「じゃあ明日は、形も特別にするね」翌朝、蓋を開けると卵焼きがハートを描いていた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "店の賄いで甘い卵焼きと塩味を半分ずつ交換する。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  11: {"k":11,"name":"環","full":"浅田 環","title":"十円の神様",shots:[
  Scenario.define({"person":11,"chapter":1,"title":"管理室・光の地図","loc":"管理室　光の地図","map":"desk","actors":"H,292,369 school,668,362,104 p9,480,354,149 orb,452,307 orb,478,329 orb,515,296 orb,535,365 orb,442,371","cue":["日付を追う","地図の赤い丸を順にたどる"],"stage":"11.1","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "光が管理室で地図を広げる。", {"talk":false,"focus":"wide"});
    s.say("", "お財布落としたとか、買ったばかりのラジオが壊れたとか、昔からそういうのはしょっちゅうでした。", {"talk":false,"focus":"wide"});
    s.say("", "でも、これ、全部このひと月なんです", {"talk":false,"focus":"wide"});
    s.say("", "横断歩道では車にはねられ、工事現場では鉄骨の下敷きになりかけ、道の真ん中でマンホールに落ちた。", {"talk":false,"focus":"wide"});
    s.say("", "四つ目は自宅。", {"talk":false,"focus":"wide"});
    s.say("", "台所のガス爆発で入院し、昨日ようやく退院した。", {"talk":false,"focus":"wide"});
    s.say("", "五つ目は今朝。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"orb","zoom":1.36});
    s.choice("地図の赤い丸を順にたどる", [["日付を追う"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "病室で環に話す。", {"talk":false,"focus":"wide"});
    s.say("", "「今度は窓際！ ほら、あの川の曲がってるとこ。あのおじさん、もう七匹よ」。", {"talk":false,"focus":"wide"});
    s.say("", "退院日に赤い丸をつけた手帳を見せてくれる。", {"talk":false,"focus":"wide"});
    s.say("", "スーパーの卵の特売日だ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":2,"title":"窓際のベッド","loc":"窓際のベッド","map":"m5","actors":"F,480,354 H,292,369 path,532,326,708,333","cue":["移す","カーテンの金具が外れる前に環を移す"],"stage":"11.2","history":{"removed":[6,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "帰り際、カーテンを引くと、頭上で金具の外れる音がする。", {"talk":false,"focus":"wide"});
    s.say("", "ベッド脇の空いた場所へ環を移す。", {"talk":false,"focus":"wide"});
    s.say("", "枕の真ん中にレールが落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "悠介がナースコールを押す横で、環は窓の外を指さす。", {"talk":false,"focus":"wide"});
    s.say("", "八匹目。今の、見た？", {"talk":false,"focus":"wide"});
    s.choice("カーテンの金具が外れる前に環を移す", [["移す"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["F",385,354]],"flash":false});
    s.say("", "廊下で光が地図を畳む。", {"talk":false,"focus":"wide"});
    s.say("", "「病院から家まで、歩いて十分なんです。その十分が怖いんです」。", {"talk":false,"focus":"wide"});
    s.say("", "次の退院日に環を迎えに行くと約束する。", {"talk":false,"focus":"wide"});
    s.say("悠介", "お父さんには？", {"talk":true,"focus":"lead"});
    s.say("光", "事故のたびにかけてます。今朝も秘書の人が、先生にはお伝えしますって", {"talk":true,"focus":"wide"});
    s.say("", "鞄から『明朝の輪", {"talk":false,"focus":"wide"});
    s.say("", "教祖の名は浅田均。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":3,"title":"病院の廊下","loc":"病院の廊下","map":"m29","actors":"H,292,369 school,574,384,104 panel,480,154~大福殿　予行の日/四つ目の丸　台所の爆発","cue":["見比べる","撮影日と光の地図を照合する"],"route":["退院した環を迎えにいく",["スーパーへ向かう",4],["裏路地を通る",5,"alley"]],"stage":"11.3","history":{"removed":[18,21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "病室の戸が閉まる。", {"talk":false,"focus":"wide"});
    s.say("光", "お母さんの前でこれを流すと、すぐお父さんに電話しちゃうから。私、受付を手伝ってるんです。これ、", {"talk":true,"focus":"wide"});
    s.say("光", "予行のときに地下で撮りました", {"talk":true,"focus":"wide"});
    s.say("", "携帯に「祈祷祭・予行」の録画。", {"talk":false,"focus":"wide"});
    s.say("", "大福殿の祭壇が映る。", {"talk":false,"focus":"wide"});
    s.say("", "十円玉が一枚落ちるたびに、願い主の名札へ金色の粒が流れ込む。", {"talk":false,"focus":"wide"});
    s.say("", "映像を巻き戻し、粒が出てくる槽から太い管をたどる。", {"talk":false,"focus":"wide"});
    s.say("", "『浅田環』の札の横で針が赤い目盛りに入っている。", {"talk":false,"focus":"wide"});
    s.say("光", "お母さんのところ、赤い針が出てるよ", {"talk":true,"focus":"wide"});
    s.say("均", "そりゃ、お母さんについてる福の神がくれる分を、もう使い切ったから", {"talk":true,"focus":"wide"});
    s.say("光", "じゃあ今、何が流れてるの", {"talk":true,"focus":"wide","direction":{"bubble":["school","confusion"]}});
    s.say("均", "お母さんの分だよ", {"talk":true,"focus":"wide"});
    s.say("光", "父は人から取った福を、別の人に渡せるんです。前は母が人より余計にもらう分だけだったんですって。", {"talk":true,"focus":"wide"});
    s.say("光", "信者が増えたから、先月から取る量を増やしたって、父が", {"talk":true,"focus":"wide"});
    s.say("", "撮影日と地図を見比べる。", {"talk":false,"focus":"wide"});
    s.say("", "予行の日は四つ目の丸、台所が吹き飛んだ日だ。", {"talk":false,"focus":"wide"});
    s.say("", "それまで寸前でかわせたはずの災難が、今は環にまともに降りかかる。", {"talk":false,"focus":"wide"});
    s.choice("撮影日と光の地図を照合する", [["見比べる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("悠介", "ここで止めたら、またつながれる？", {"talk":true,"focus":"lead"});
    s.say("光", "最初に二人でつないだんです。切ったら、お母さんがもう一度いいって言うまでは、父にもつなげません", {"talk":true,"focus":"wide"});
    s.say("", "光が祭りの進行表を開く。", {"talk":false,"focus":"wide"});
    s.say("", "退院日の夕方六時、鐘と同時に一万人の札を開く。", {"talk":false,"focus":"wide"});
    s.say("光", "予行は百人でした。……一万人もやったら、お母さん、死んじゃうよ", {"talk":true,"focus":"wide"});
    s.say("", "光は当日、受付から地下に入って父に中止を求める。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は退院まで光と交代で付き添い、当日は環を家まで送る。", {"talk":false,"focus":"wide"});
    s.say("", "病室の環は、今も夫が人助けをしていると思っている。", {"talk":false,"focus":"wide"});
    s.choice("退院した環を迎えにいく", [["スーパーへ向かう",4],["裏路地を通る",5,"alley"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":4,"title":"退院日・１６時","loc":"退院日　１６時","map":"m0","actors":"F,386,411 H,292,369 chef,668,362,104 path,519,366,724,314","cue":["店員を呼ぶ","正面を避けて搬入口に回る"],"route":6,"stage":"11.4","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "午後四時。", {"talk":false,"focus":"wide"});
    s.say("", "環「六個入り、まだあるかしら」ひさしから金具の音。", {"talk":false,"focus":"wide"});
    s.say("", "店員を呼ぶ。", {"talk":false,"focus":"wide"});
    s.choice("正面を避けて搬入口に回る", [["店員を呼ぶ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "看板が落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "裏から卵を買えた環はもうプリンの話をしている。", {"talk":false,"focus":"wide"});
    s.say("", "卵を持って帰る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":5,"title":"裏路地","loc":"裏路地","map":"m1","actors":"van,762,397,166 F,386,411 H,292,369 pin,198,154","cue":["避ける","塀のくぼみで軽トラをやり過ごす"],"stage":"11.5","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["van",1110,304]]}});
    s.say("", "路地で環が迷い猫を見つける。", {"talk":false,"focus":"wide"});
    s.say("", "軽トラの音が近づく。", {"talk":false,"focus":"wide","direction":{"move":[["van",822,304]]}});
    s.say("", "猫を追わず車椅子ごと塀のくぼみへ入る。", {"talk":false,"focus":"wide","direction":{"move":[["F",395,444],["H",284,438]]}});
    s.say("", "軽トラが通り過ぎるまで、ここで待つ。", {"talk":false,"focus":"wide"});
    s.choice("塀のくぼみで軽トラをやり過ごす", [["避ける"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["van",-179,310]],"flash":false});
    s.say("", "環「この子、誰か捜してるかも」写真を一枚撮る。", {"talk":false,"focus":"wide","direction":{"move":[["F",438,368],["H",313,375]]}});
    s.say("", "こちらの手元に卵はない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":6,"title":"１７時・団地の門","loc":"１７時　団地の門","map":"gate","actors":"F,480,354 H,292,369 glow,524,381,24 pin,480,354 tag,574,154~十円","cue":["拾う","環が足元で十円を見つけた"],"stage":"11.6","history":{"removed":[3,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["F",468,408,"F"],["H",292,415],["glow",509,409],["pin",509,409]]}});
    s.say("", "門で環が十円を拾おうと身をかがめる。", {"talk":false,"focus":"wide","direction":{"gesture":["F","inspectGround"]}});
    s.say("", "直前までいた場所に室外機が落ちる。", {"talk":false,"focus":"wide"});
    s.choice("環が足元で十円を見つけた", [["拾う"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "部屋に入り、夫の電話をスピーカーで聞く。", {"talk":false,"focus":"wide"});
    s.say("", "「家から出すな」。", {"talk":false,"focus":"wide"});
    s.say("", "環が玄関の鍵を掛けかけて止まる。", {"talk":false,"focus":"wide"});
    s.say("環", "昔は、いつも外から掛かってたのよ", {"talk":true,"focus":"partner"});
    s.say("", "廊下に均が来て、外から鍵を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "猫が塀を越した方で鈴が鳴る。", {"talk":false,"focus":"wide"});
    s.say("", "二人の抜けた表門は静かだ。", {"talk":false,"focus":"wide"});
    s.say("", "玄関へ戻ると、環が自分で鍵を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "あの人に会って、私が聞くわ", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":7,"title":"大福殿・点検窓","loc":"大福殿　点検窓","map":"m33","actors":"H,292,369 F-,574,384 door,483,325 ret,488,277,35","cue":["十円を入れる","格子の投入口に拾った硬貨を入れる"],"puzzle":["格子の細い投入口","拾った十円を入れる","鍵を差し込む","鍵穴の奥は空洞だ。丸い硬貨が一枚だけ、横に引っかかっている。"],"stage":"11.7","history":{"removed":[9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "回収係の落とした十円を招き猫の前脚が追い、壁にめり込んだ。", {"talk":false,"focus":"wide"});
    s.choice("格子戸の前", [["環が十円を転がす",null,null]]);
    s.move(630, {"sound":"heavy"});
    s.choice("釣銭口", [["十円を拾い直す",null,null]]);
    s.say("光", "お母さん、ここにも十円の投入口がある", {"talk":true,"focus":"wide"});
    s.choice("点検窓", [["拾い直した十円を入れる",null,null]]);
    s.say("", "小さな神が一粒ずつ丸める福を管がさらう。", {"talk":false,"focus":"wide"});
    s.say("", "姿が見えるのは悠介だけ。", {"talk":false,"focus":"wide"});
    s.label("ask");
    s.choice("格子の細い投入口", [["鍵を差し込む","no"],["拾った十円を入れる","yes"]], {"solution":1});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "鍵穴の奥は空洞だ。丸い硬貨が一枚だけ、横に引っかかっている。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(790, {"focus":"wide","sound":"metal","move":[["door",510,196]],"flash":false});
    s.say("", "今日、環に届いたのはあの十円。", {"talk":false,"focus":"wide"});
    s.say("", "光が流れを戻せるレバーを探し当てる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":8,"title":"大福殿・１７時５５分","loc":"大福殿　１７時５５分","map":"m33","actors":"F,386,411 H,198,398 god,668,362,159 rope,439,119,420,300 o14,386,104,69","stage":"11.8","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "五時五十五分。", {"talk":false,"focus":"wide"});
    s.say("均", "光。お母さんを部屋へ連れていけ。鍵は俺が持っとく", {"talk":true,"focus":"wide"});
    s.say("環", "昔はね、あんた、私の部屋の鍵、開ける方だったのよ", {"talk":true,"focus":"partner"});
    s.choice("光", [["車椅子を父へ向ける",null,null]]);
    s.choice("取っ手", [["両手を放す",null,null]]);
    s.say("", "環が均と光の間に入った。巨大な撞木が揺れ始める。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":9,"title":"大福殿・祭壇","loc":"大福殿　祭壇","map":"m33.v","actors":"B,104,353,120 P,292,369,120 god,762,397,141 p6*,574,384,112 school,386,411,104","cue":["!浅田均/小槌","貯蔵槽"],"route":{"alley":11,"default":10},"game":"trial","trial":"fortune","stage":"11.9","history":{"removed":[10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "均が集めた福を自分に注ぎ込んでいる。鐘が鳴れば一万人が一斉に祈り始める。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"fortune","id":"11.9.fortune","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "環の手首から最後の管が抜け落ちた。", {"talk":false,"focus":"wide"});
    s.move(560, {"move":[["p6",null],["god",721,388,"god^"]],"focus":"wide","sound":"wood"});
    s.say("", "貯蔵槽の福が一斉に環に戻った。均が小槌を拾おうとして袖を踏む。", {"talk":false,"focus":"wide"});
    s.say("", "環が車輪に引っかかった裾を右足で払った。飛んだ靴が均の額に命中。天井から金ぴかの「開運」", {"talk":false,"focus":"wide"});
    s.say("", "の額が落ちてきた。", {"talk":false,"focus":"wide"});
    s.say("", "環が口を押さえた。肩が震えている。", {"talk":false,"focus":"wide"});
    s.say("環", "……やだ。あの晩もね、こんなふうに笑っちゃったのよ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":10,"title":"翌朝・台所","loc":"翌朝　台所","map":"u1","actors":"H,292,369 F-,574,384 pin,198,154","cue":["冷蔵庫を開く","昨日買った卵で作ったプリン"],"route":12,"stage":"11.10","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "包帯も財布の中身も昨日のまま。", {"talk":false,"focus":"wide"});
    s.choice("昨日買った卵で作ったプリン", [["冷蔵庫を開く"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "昨日の卵で作ったプリンが、ひとつも欠けずに型から抜けた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":11,"title":"翌朝・裏路地","loc":"翌朝　裏路地","map":"m1","actors":"F,198,398 H,386,411 W-,668,362 camera,492,329 tag,480,154~飼い主からの連絡","cue":["読む","迷い猫の写真に返事が届いた"],"stage":"11.11","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "環が自分で車輪を回す。廊下の角で、かたん。光だけが振り返る。環はもう角を曲がっている。", {"talk":false,"focus":"wide"});
    s.say("", "翌朝。環の携帯が鳴った。", {"talk":false,"focus":"wide"});
    s.choice("迷い猫の写真に返事が届いた", [["読む"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "迷い猫の写真に返事が来た。角を曲がると、猫が飼い主と一緒に帰っていく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":11,"chapter":12,"title":"二人で過ごす","loc":"集会室","map":"hall","actors":"H,386,411 F-,480,354 o10,574,384,68","date":["二人だけの秘密にしよう","「忘れちゃ嫌よ」手帳の今日の日付に、小さな赤い丸がついた。","次は光も誘って三人で釣ろうと話す。環は手帳の余白に、「三人分」と書いて、その下に釣り針の絵を三つ並べる。"],"stage":"11.12","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("環", "私たちのことは議事録には残せないわね", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["二人だけの秘密にしよう","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「忘れちゃ嫌よ」手帳の今日の日付に、小さな赤い丸がついた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "次は光も誘って三人で釣ろうと話す。環は手帳の余白に、「三人分」と書いて、", {"talk":false,"focus":"wide"});
    s.say("", "その下に釣り針の絵を三つ並べる。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  12: {"k":12,"name":"紅子","full":"真壁 紅子","title":"うちの母を演じている方へ",shots:[
  Scenario.define({"person":12,"chapter":1,"title":"ひなた湯・待合","loc":"ひなた湯　待合","map":"lobby","actors":"F+,480,354 H,292,369 school,668,362,104 p1!,386,411,100 cloth,380,343","cue":["衣装箱を見る","蓋から紅子と同じ柄の袖がのぞいている"],"stage":"12.1","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "待合の長椅子に千代、暖簾の前に紅子。", {"talk":false,"focus":"wide"});
    s.say("千代・手話", "お母さんの役、いつまでですか", {"talk":true,"focus":"wide"});
    s.say("紅子", "この子、私に……", {"talk":true,"focus":"partner"});
    s.say("", "通訳が途切れる。", {"talk":false,"focus":"wide"});
    s.say("", "千代が紙に「お母さんはまだ中にいる」と書く。", {"talk":false,"focus":"wide"});
    s.say("", "紅子は暖簾の前にいるのに、同じ柄の袖が蓋の隙間から出ている。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が手を振ると、箱の腕も振り返す。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"cloth","zoom":1.36});
    s.choice("蓋から紅子と同じ柄の袖がのぞいている", [["衣装箱を見る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "紅子が蓋を押さえに来る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":2,"title":"待合・小窓","loc":"待合　小窓","map":"lobby","actors":"H,386,411 F-,574,384 D,198,398 school,762,397,104 o21,480,354,66","route":["衣装箱が集荷を待っている",["小窓に戻る",4],["送り状を渡す",3]],"stage":"12.2","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("純", "代役に着せるんです。一度やった芝居なら、そっくりやりますよ", {"talk":true,"focus":"D"});
    s.say("", "枠内に「再演」の札。", {"talk":false,"focus":"wide"});
    s.say("", "幼い千代と母が礼をし、母だけが右の袖に引っ込む。", {"talk":false,"focus":"wide"});
    s.say("", "今、私の名前、出た", {"talk":false,"focus":"wide"});
    s.choice("衣装箱が集荷を待っている", [["小窓に戻る",4],["送り状を渡す",3]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":3,"title":"管理室・次の帰省","loc":"管理室　次の帰省","map":"desk","actors":"H+,480,354 card,480,154,338~今度はパパのいない日に帰ります","cue":["葉書を読む","次の帰省日に衣装箱が戻る"],"stage":"12.3","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "巡業へ送ると窓も空になる。", {"talk":false,"focus":"wide"});
    s.say("", "千代は布を外し、鞄に入れて帰る。", {"talk":false,"focus":"wide"});
    s.say("", "管理室で葉書を読む。", {"talk":false,"focus":"wide"});
    s.say("", "「今度はパパのいない日に帰ります」。", {"talk":false,"focus":"wide"});
    s.say("", "次の帰省日に、返送された箱の横で千代に声を掛ける。", {"talk":false,"focus":"wide"});
    s.choice("次の帰省日に衣装箱が戻る", [["葉書を読む"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "千代が布を掛け直し、今度は自分で小窓を開ける。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":4,"title":"楽屋・再演","loc":"楽屋　再演","map":"m47.past","actors":"W,668,362 lil,574,384,74 pic,599,264,156","route":["純の椅子は紅子を向いている",["父の椅子を千代の方に向ける",6],["紅子の訳を聞く",5]],"stage":"12.4","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "舞台中央にはもう人がいない。", {"talk":false,"focus":"wide"});
    s.say("", "窓の右端だけに袖が見えている。", {"talk":false,"focus":"wide"});
    s.choice("舞台袖が隠れている。", [["窓を右へずらす",null,null]]);
    s.move(560, {"move":[["pic",666,264],["W_2",771,355,"W-",100]],"focus":"wide","sound":"wood"});
    s.choice("母と通訳の二人が枠に入った。", [["ここで止める",null,null]]);
    s.say("亡母・手話", "毎晩、楽屋で泣いてるの。千代を降ろして", {"talk":true,"focus":"wide"});
    s.choice("千代がうなずいた。", [["窓を閉じる",null,null]], {"direction":{"pose":{"W_2":"nod"}}});
    s.move(560, {"move":[["pic",null],["W_2",null]],"focus":"wide","sound":"wood"});
    s.say("純", "本人が辞めたいと言うまでは、って。あの時、紅子がそう訳してくれたんだ", {"talk":true,"focus":"D"});
    s.choice("純の椅子は紅子を向いている", [["父の椅子を千代の方に向ける",6],["紅子の訳を聞く",5]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":5,"title":"待合・小窓・紅子","loc":"ひなた湯　待合","map":"new7","actors":"H,141,422,109 F-,815,426,110 D,302,415,108 W-,618,411,107","route":-1,"layout":"12-38","opening":{"decor":""},"stage":"layout.12.5","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","decor":""});
    s.say("紅子", "……娘をよろしく、と", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["W",992,415]],"lanes":{"W":-124},"order":["W"]});
    s.choice("小窓", [["布をめくる"]]);
    s.say("", "縫い目があって開かない。", {"talk":false,"focus":"wide"});
    s.say("", "翌週、純が手話教室に持っていく絵には、あの時の母の手が描かれている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":6,"title":"待合・机","loc":"ひなた湯　待合","map":"new7","actors":"H,141,422,109 F-,815,426,110 D,302,415,108 W-,618,411,107","layout":"12-38","stage":"layout.12.6","history":{"removed":[6,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("鉛筆の音", [["千代が書き終えるまで待つ"]]);
    s.move(490, {"sound":"wood"});
    s.choice("紙が一度裏返った", [["待つ"]]);
    s.move(640, {"layout":"12-39","cut":false});
    s.choice("千代の筆談", [["純が読み終わるまで待つ"]]);
    s.say("純", "紅子、どうして", {"talk":true,"focus":"D"});
    s.say("紅子", "千代ちゃんが舞台を降りたら、私も契約が終わるはずだったの。次の公演だけ、って。次の公演も、その次も", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"wood","decor":""});
    s.say("千代・手話", "お母さんの役、いつまでですか", {"talk":true,"focus":"wide"});
    s.say("千代", "仕事がなくなっても、ここに来た？", {"talk":true,"focus":"school"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":7,"title":"待合・出口","loc":"ひなた湯　待合","map":"new7","actors":"H,141,422,109 F-,815,426,110 D,311,415,108 W-,618,411,107","layout":"12-39","opening":{"decor":""},"stage":"layout.12.7","history":{"removed":[2,6,10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet","decor":""});
    s.choice("再演", [["小窓を舞台袖まで戻す"]]);
    s.say("紅子", "そこ。そこで一度、止めて", {"talk":true,"focus":"partner"});
    s.say("紅子", "『もうこの子を舞台に出さないで。楽屋で毎晩泣いてるの』。……ここまで。あの人が言ったのは、", {"talk":true,"focus":"partner"});
    s.say("紅子", "ここまでよ", {"talk":true,"focus":"partner"});
    s.say("純", "僕、次の公演の申し込み、あの晩に出したよ", {"talk":true,"focus":"D"});
    s.choice("最初の休演の日付の封筒", [["開けずに置く"]]);
    s.say("千代・手話", "お母さん", {"talk":true,"focus":"wide"});
    s.say("紅子", "今、この子が……", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["W",540,401]]});
    s.say("千代", "今のは、お母さんに言ったの", {"talk":true,"focus":"school"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":12,"chapter":8,"title":"二人で過ごす","loc":"袖口のほつれ","map":"t0","actors":"H,386,411 F-,480,354 o11,574,384,71","date":["次は口実なしで会いたい","「そう言ってくれるのを待ってた」紅子は針箱を閉じた。","悠介用の腕章を縫い、裏に二人しか知らない小窓を一つ付ける。"],"stage":"12.8","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("紅子", "これで帰せるんだけど……もう一か所くらい、ない？", {"talk":true,"focus":"partner","direction":{"bubble":["F","blush"]}});
    s.choice("どう答える？", [["次は口実なしで会いたい","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「そう言ってくれるのを待ってた」紅子は針箱を閉じた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "悠介用の腕章を縫い、裏に二人しか知らない小窓を一つ付ける。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  13: {"k":13,"name":"藍","full":"片桐 藍","title":"私の死後に発売してください",shots:[
  Scenario.define({"person":13,"chapter":1,"title":"音楽室・壁の前","loc":"音楽室　壁の前","map":"m42","actors":"H,198,398 F+,386,411 J,574,384,74 w14-,762,397 o6!,480,354,68","cue":["録音する","まだ誰も壁に話しかけていない"],"stage":"13.1","history":{"removed":[3,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "音楽室で藍が演奏を止める。", {"talk":false,"focus":"wide"});
    s.say("", "壁の向こうの声だけが続きを歌う。", {"talk":false,"focus":"wide"});
    s.say("藍", "まだ誰にも聴かせてないんですけど", {"talk":true,"focus":"partner"});
    s.say("", "廊下に出て隣の戸を叩く。", {"talk":false,"focus":"wide"});
    s.say("", "桃に頼んで連れ戻し、二人で壁を調べる。", {"talk":false,"focus":"wide"});
    s.say("桃", "どなた？", {"talk":true,"focus":"wide"});
    s.say("壁の声", "そちらこそ、どなた？", {"talk":true,"focus":"wide","direction":{"bubble":["H","confusion"]}});
    s.say("", "悠介が録音を始める。", {"talk":false,"focus":"wide"});
    s.say("", "まだ誰も話していない間に、絃が近くで鼻歌を歌う。", {"talk":false,"focus":"wide"});
    s.choice("まだ誰も壁に話しかけていない", [["録音する"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":2,"title":"音楽室・翌年の夏","loc":"音楽室　翌年の夏","map":"m42.v","actors":"H,292,369 F-,574,384 w14,104,353 panel,480,154~壁の向こう　来年の夏/追悼放送","stage":"13.2","history":{"removed":[8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "壁の前で今日の日付を伝える。", {"talk":false,"focus":"wide"});
    s.say("", "「音楽室の桃」と「壁の声」の名札で交互に話す。", {"talk":false,"focus":"wide"});
    s.say("", "相手が答えた日付は一年先の夏。", {"talk":false,"focus":"wide"});
    s.say("", "桃に声を確かめてもらう。", {"talk":false,"focus":"wide"});
    s.say("翌年の桃", "去年の日曜に、お店の地下で火事があってね", {"talk":true,"focus":"wide"});
    s.say("", "ラジオを壁に寄せてもらうと「故・片桐藍さんの遺作です」", {"talk":false,"focus":"wide"});
    s.say("", "前奏で大歓声。", {"talk":false,"focus":"wide"});
    s.say("藍", "ここから先、まだ書いてない", {"talk":true,"focus":"partner"});
    s.say("", "放送は本人の歌声で最後まで続く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":3,"title":"楽器店・入口","loc":"楽器店　入口","map":"m0","actors":"H+,386,411 guy,668,362,104 spark,520,193,49 ret,524,194,62","cue":["取り外す","絃の日記に描かれた看板から火花が出ている"],"stage":"13.3","history":{"removed":[4,14,24],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "柊が予約を取り消したら、予約票に「取消」の印がつく。", {"talk":false,"focus":"wide"});
    s.say("", "音楽室へ戻って壁の桃に火事のことを聞く。", {"talk":false,"focus":"wide"});
    s.say("翌年の桃", "予約？ いつの話？ 藍さんなら、さっきうちにお菓子を買いに来たよ", {"talk":true,"focus":"wide"});
    s.say("藍", "じゃあ、私……生きてる", {"talk":true,"focus":"partner"});
    s.say("", "桃はさっきの追悼放送を覚えていない。", {"talk":false,"focus":"wide"});
    s.say("", "悠介の携帯には、拍手に続いて藍がまだ作っていない曲を歌うところまで残っている。", {"talk":false,"focus":"wide"});
    s.say("", "音楽室の絃が絵日記を広げている。", {"talk":false,"focus":"wide"});
    s.say("", "「じゃあ、日曜日、地下、空いてる？」。", {"talk":false,"focus":"wide"});
    s.say("", "日付は今度の日曜日。", {"talk":false,"focus":"wide"});
    s.choice("桃が日記に描いた場所を確かめよう。", [["楽器店の裏へ",null,null]]);
    s.say("", "楽器店の裏口から合鍵で入り、父に弟子入りする自分をもう描いてある。", {"talk":false,"focus":"wide"});
    s.say("", "絵の看板の端に、赤い線が三本。", {"talk":false,"focus":"wide"});
    s.say("悠介", "これ、電気がついたところ？", {"talk":true,"focus":"lead"});
    s.say("絃", "ぱちぱちって火が出たとこ。そのとき地下の重いドア、勝手に閉まっちゃったんだよ", {"talk":true,"focus":"wide"});
    s.say("", "柊と店に戻り、火花の出る看板を外す。", {"talk":false,"focus":"wide"});
    s.say("", "合鍵を隠した場所は絃も知っていた。", {"talk":false,"focus":"wide"});
    s.say("", "絃から鍵を預かり、日曜は店を休む。", {"talk":false,"focus":"wide"});
    s.say("", "店の予定表に「日曜 休業」。", {"talk":false,"focus":"wide"});
    s.say("翌年の桃", "お店？ 今日もやってるよ。藍さん？ いつもの伴奏の仕事", {"talk":true,"focus":"wide"});
    s.say("", "夫婦が笑い合う。", {"talk":false,"focus":"wide"});
    s.say("", "予約金の一部が戻る。", {"talk":false,"focus":"wide"});
    s.choice("絃の日記に描かれた看板から火花が出ている", [["取り外す"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["spark",null]],"flash":false});
    s.say("", "その夜、藍が管理室に録音の立ち会いを頼みに来る。", {"talk":false,"focus":"wide"});
    s.say("", "謝礼は戻った予約金と同額。", {"talk":false,"focus":"wide"});
    s.say("", "録音室の窓の外にも防音板を立ててほしいという。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":4,"title":"管理室・録音","loc":"夜　管理室","map":"desk.n","actors":"H,349,344,114 F-,565,337,114","route":["携帯に残った録音",["録音の最初から",6],["放送から",5]],"layout":"13-29","stage":"layout.13.4","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("二通の封筒", [["旧姓で応募したデモを聴く"]]);
    s.move(490, {"sound":"snap"});
    s.choice("同じ前奏", [["遺品として送ったデモを聴く"]]);
    s.move(640, {"layout":"13-60","cut":false});
    s.say("藍", "壁の向こうじゃ、前奏が始まっただけで、お客さん、わっと言ったの。私が三十年、", {"talk":true,"focus":"partner"});
    s.say("藍", "ほかの人のために弾いてきたとこでさ", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"bell"});
    s.choice("着信", [["スピーカーに切り替える"]]);
    s.say("担当", "遺品の整理で見つけた曲とお聞きしました。作った方には、もう……", {"talk":true,"focus":"wide"});
    s.say("藍", "はい。もう、亡くなってます", {"talk":true,"focus":"partner"});
    s.say("担当", "来週、うちの試聴会で追悼の一曲として紹介しませんか。反応がよければ、盤にする話もできますよ。", {"talk":true,"focus":"wide"});
    s.say("担当", "最後まで入った音源、ありますか", {"talk":true,"focus":"wide"});
    s.say("藍", "……あります", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"snap"});
    s.say("藍", "……聴かせて。あの続き", {"talk":true,"focus":"partner"});
    s.choice("携帯に残った録音", [["録音の最初から",6],["放送から",5]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":5,"title":"追悼試聴会","loc":"翌週　レコード会社・試聴室","map":"new5","actors":"J,252,389,89 F,375,398,115 D-,569,384,117","route":-1,"layout":"13-37","opening":{"decor":""},"stage":"layout.13.5","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","decor":""});
    s.choice("追悼試聴会", [["絃の歌を最後まで聴く"]]);
    s.say("司会", "それでは、ご遺族を代表して", {"talk":true,"focus":"wide"});
    s.say("絃", "お母さん、僕の名前、どこ？", {"talk":true,"focus":"wide"});
    s.choice("プログラム", [["黙禱"]]);
    s.move(490, {"sound":"wood","decor":"contract"});
    s.say("担当", "では、まず、ここにお名前を", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":6,"title":"音楽室・録音","loc":"音楽室　録音","map":"m42","actors":"H,292,369 F,480,354 J-,574,384,74 o6!,386,411,71 tag,386,154~録音の冒頭","stage":"13.6","history":{"removed":[3,6,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("携帯の録音", [["再生位置を左端に戻す"]]);
    s.say("絃の声", "ふん、ふふん……", {"talk":true,"focus":"wide"});
    s.say("藍", "もう一回、そこ", {"talk":true,"focus":"partner"});
    s.choice("父の留守番電話", [["録音日を確認する"]]);
    s.say("悠介", "これ、壁の声を録った日より前ですよ", {"talk":true,"focus":"lead"});
    s.say("藍", "絃。お母さん、最初から弾くよ。続き、やってくれる？", {"talk":true,"focus":"partner"});
    s.say("絃", "うん。もうちょっとゆっくりね", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":7,"title":"二人の名前","loc":"音楽室","map":"m42","actors":"F,258,407,126 J-,404,406,90 H-,713,412,109","layout":"13-45","stage":"layout.13.7","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("レコード会社", [["担当に電話をかける"]]);
    s.say("藍", "さっきの話、嘘です。私、生きてます。……あと、作ったの、もう一人います", {"talk":true,"focus":"partner"});
    s.say("藍", "だから、追悼の話はお断りします", {"talk":true,"focus":"partner"});
    s.say("絃", "お母さん、椅子が一つ足りないよ", {"talk":true,"focus":"wide"});
    s.say("藍", "桃ちゃんも呼んできてくれる？", {"talk":true,"focus":"partner"});
    s.move(740, {"move":[["J",947,435]],"lanes":{"J":-118},"order":["J"],"decor":""});
    s.choice("藍と絃", [["二人の名前を並べて演奏する"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":13,"chapter":8,"title":"二人で過ごす","loc":"録音のあと","map":"m42.n","actors":"H,292,369 F-,574,384 o12,480,354,95","date":["僕だけに聴かせて","「じゃあ耳、貸して」藍の声が、すぐそばで震えた。","藍はあなたに、歌い終わったら客席の照明を点ける役を頼む。"],"stage":"13.8","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("藍", "今度の新曲、夫の前じゃ歌えないんだ。あなたの名前が入ってるから", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["僕だけに聴かせて","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「じゃあ耳、貸して」藍の声が、すぐそばで震えた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "藍はあなたに、歌い終わったら客席の照明を点ける役を頼む。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  14: {"k":14,"name":"桃","full":"笠原 桃","title":"うちの姉を一箱ください",shots:[
  Scenario.define({"person":14,"chapter":1,"title":"菓子市","loc":"菓子市","map":"A0","actors":"H,292,369 F-,668,362 W,480,354,45 W,574,384,40 W,386,411,44 pin,480,204","cue":["拾う","財布を引きずる人形菓子を追う"],"stage":"14.1","history":{"removed":[6,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "菓子市の台から財布がずり落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "人形菓子が何体もかかって引きずり、予約客の後を追う。", {"talk":false,"focus":"wide"});
    s.choice("財布を引きずる人形菓子", [["一体拾う",null,null]]);
    s.say("姉の声", "桃をおぶって帰った日ね", {"talk":true,"focus":"wide"});
    s.say("", "姉の店まで追う。", {"talk":false,"focus":"wide"});
    s.say("桃", "お姉ちゃん！", {"talk":true,"focus":"partner"});
    s.say("姉", "どちらさま？", {"talk":true,"focus":"wide","direction":{"bubble":["F","surprise"]}});
    s.choice("財布を引きずる人形菓子を追う", [["拾う"]]);
    s.move(790, {"focus":"wide","sound":"bell","move":[["W",748,254],["W_2",590,331]],"flash":false});
    s.say("姉", "妹の顔なら、今売ったところ", {"talk":true,"focus":"wide"});
    s.say("", "工房の型を裏返すと、祖母の字で「抜いたら周りもすぐ焼くこと」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":2,"title":"工房・受取台","loc":"工房　受取台","map":"m41","actors":"H,292,369 F-,668,362 W,480,354,56 o13,386,411,75","cue":["食べる","人形と切れ端の片方だけを試す"],"puzzle":["型の内と外で何が違う？","切れ端を試す","人形をもう一つ食べる","その人形からも姉の声がした。まだ型の周りが残っている。"],"stage":"14.2","history":{"removed":[5,9,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "受取台を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "桃が今朝の味見の記憶を抜く。", {"talk":false,"focus":"wide"});
    s.say("", "人形と、そこだけが同じ形に抜けた切れ端。", {"talk":false,"focus":"wide"});
    s.say("", "人形だけを悠介が食べる。", {"talk":false,"focus":"wide"});
    s.say("悠介", "桃さんの指についた砂糖、僕がなめた覚えがある", {"talk":true,"focus":"lead"});
    s.say("", "今度は桃がもう一組抜く。", {"talk":false,"focus":"wide"});
    s.say("", "周りも焼き、人形を穴に戻して一緒に食べる。", {"talk":false,"focus":"wide"});
    s.say("桃", "うん、こっちは私が覚えてる", {"talk":true,"focus":"partner"});
    s.label("ask");
    s.choice("型の内と外で何が違う？", [["人形をもう一つ食べる","no"],["切れ端を試す","yes"]], {"solution":1});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "その人形からも姉の声がした。まだ型の周りが残っている。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "控えの「仕込み」「祖母の見舞い」は売却済み。", {"talk":false,"focus":"wide"});
    s.say("", "最後の一箱の番号を控えと合わせ、受取人の行へ送る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":3,"title":"店頭・控え","loc":"店頭　控え","map":"m40","actors":"H,292,369 F-,668,362 o21!,480,354,92 panel,480,154~受取人　笠原桃/後払い　七年分","cue":["確認","最後の一箱と控えの番号を照合する"],"stage":"14.3","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "控えと箱の番号が揃うと、受取人「桃」、代金「後払い 七年分」が並ぶ。", {"talk":false,"focus":"wide"});
    s.choice("受取人「桃」　代金「後払い　七年分」", [["預かる",null,"box"]]);
    s.say("", "持ち物に「最後の一箱」が入ると、中から若い桃の声。", {"talk":false,"focus":"wide"});
    s.say("", "ばあちゃん、今日だけ。明日から私がやるから", {"talk":false,"focus":"wide"});
    s.choice("最後の一箱と控えの番号を照合する", [["確認"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "店先では雑誌の記者が取材の支度をしている。", {"talk":false,"focus":"wide"});
    s.say("", "見出しは『祖母の最期を看取った孫娘が味を継ぐ』。", {"talk":false,"focus":"wide"});
    s.say("記者", "おばあ様を最期まで看取ったお孫さんですね", {"talk":true,"focus":"wide"});
    s.say("", "桃は答えず、悠介を店の奥へ連れていく。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が持ち物から箱を見せると、また「明日から私がやるから」と声がする。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":4,"title":"店の奥","loc":"店の奥","map":"m40","actors":"H,292,369 F,480,354 ins,668,362,104 camera,726,334 o9,386,411,59","route":["最後の一箱",["箱を持って姉の工房へ",6],["桃に渡して取材席へ",5]],"stage":"14.4","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("桃", "姉ちゃんが店やって、私がばあちゃん看るって言ったの。……七年、よそで修業してた", {"talk":true,"focus":"partner"});
    s.say("桃", "姉ちゃんが売るって言ったんだよ。あの日のこと。私だって、ばあちゃんに会いたかったよ", {"talk":true,"focus":"partner"});
    s.say("", "姉の店の予約表には、桃が取材を受けるたびに払う額まで書き込んである。", {"talk":false,"focus":"wide"});
    s.say("", "表から記者の声。", {"talk":false,"focus":"wide"});
    s.say("", "「最後の一箱 受取人・桃／いま持っている人・悠介」。", {"talk":false,"focus":"wide"});
    s.say("", "桃はまだ箱を受け取っていない。", {"talk":false,"focus":"wide"});
    s.choice("最後の一箱", [["箱を持って姉の工房へ",6],["桃に渡して取材席へ",5]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":5,"title":"翌朝・妹の店","loc":"翌朝　妹の店","map":"m0","actors":"F,198,398 H,292,369 W-,574,384 guy,668,362,104 gran,762,397,104 o21!,480,354,61","cue":["話す","整理券を取った姉が列に並んでいる"],"route":-1,"stage":"14.5","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "悠介の持ち物から箱が消える。", {"talk":false,"focus":"wide"});
    s.say("", "桃が人形を食べる。", {"talk":false,"focus":"wide"});
    s.say("", "取材席に移ると、桃は祖母の手を握った感触まで語れる。", {"talk":false,"focus":"wide"});
    s.say("", "翌朝、妹の店にできた列をたどる。", {"talk":false,"focus":"wide"});
    s.say("", "整理券を取った姉が「おばあちゃんが最後に何て言ったか、聞きたくて」と話す。", {"talk":false,"focus":"wide"});
    s.choice("整理券を取った姉が列に並んでいる", [["話す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "桃が店の戸を開け、姉の横を通り過ぎる。", {"talk":false,"focus":"wide"});
    s.say("", "翌日も列の中に姉がいる。", {"talk":false,"focus":"wide"});
    s.say("", "声を掛けても妹の顔は分からない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":6,"title":"姉の厨房","loc":"姉の厨房","map":"m41","actors":"H,198,398 F,386,411 chef,668,362,104 W-,574,384 o13,480,354,65","game":"orders","stage":"14.6","history":{"removed":[11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "最後の一箱を持ったまま工房へ戻る途中、人形菓子たちが財布から金を出し、予約客に渡しては、", {"talk":false,"focus":"wide"});
    s.say("", "まだ食べていない菓子を受け取っている。", {"talk":false,"focus":"wide"});
    s.say("", "姉に箱を差し出すと「いらない」。", {"talk":false,"focus":"wide"});
    s.say("", "桃も「私の箱、返して」。", {"talk":false,"focus":"wide"});
    s.say("", "無理に切れ端に合わせようとすると二人に手を押さえられる。", {"talk":false,"focus":"wide"});
    s.say("人形", "あたしたち、明日も店を開けたいの。あの人、明日の仕込みのしかたまで売ったから", {"talk":true,"focus":"wide"});
    s.say("", "財布を引きずっていたのは、買い戻すためだった。", {"talk":false,"focus":"wide"});
    s.say("", "取り戻せたのは妹の顔と祖母の最期。", {"talk":false,"focus":"wide"});
    s.say("", "仕込みを買った菓子職人はもう食べていた。", {"talk":false,"focus":"wide"});
    s.choice("妹の顔と祖母の最期", [["二皿を姉の前に置く",null,null]]);
    s.say("桃", "食べた人、今日だけ、うちの店に立ってくれませんか", {"talk":true,"focus":"partner"});
    s.say("", "老人は飴の前、斉は包装台へ。菓子職人が仕込みに入った。", {"talk":false,"focus":"wide"});
    s.task("orders");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "姉が厨房を離れられるようになる。", {"talk":false,"focus":"wide"});
    s.choice("店の入口", [["記者を通す",null,null]]);
    s.say("桃", "祖母のところに七年通ったのは、姉です。私は、よそのお店にいました", {"talk":true,"focus":"partner"});
    s.say("姉", "……今しゃべってるの、誰？", {"talk":true,"focus":"wide"});
    s.choice("一皿目", [["妹の顔を返す",null,null]]);
    s.say("姉", "……あんた、よく来れたね", {"talk":true,"focus":"wide"});
    s.say("桃", "七年分、私の店の売り上げから払う", {"talk":true,"focus":"partner"});
    s.say("姉", "こっちは、私が決めていいんだね", {"talk":true,"focus":"wide"});
    s.choice("二皿目", [["手を引く",null,null]]);
    s.say("", "姉が最後の一個を切れ端と合わせて食べた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":7,"title":"姉の厨房・姉","loc":"姉の厨房","map":"m41","actors":"F,386,411 W-,480,354 H,668,362","stage":"14.7","history":{"removed":[1,4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("桃", "ばあちゃん、最後、なんて言った？", {"talk":true,"focus":"partner"});
    s.say("姉", "桃は、もう店、持てたかって", {"talk":true,"focus":"wide"});
    s.say("桃", "……最悪", {"talk":true,"focus":"partner"});
    s.say("姉", "ね。だから売りたかったの", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":14,"chapter":8,"title":"二人で過ごす","loc":"閉店後","map":"m40","actors":"H,292,369 F-,574,384 o13,480,354,67","date":["一番きれいな一枚を半分に割る","「ああ、そういうところに弱いのに」桃は頬を染めて、半分を大事に包んだ。","半分ずつ試すための、小さい試食箱を二人で考える。"],"stage":"14.8","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("桃", "割れたやつは私の。きれいなのはあなたに", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["一番きれいな一枚を半分に割る","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「ああ、そういうところに弱いのに」桃は頬を染めて、半分を大事に包んだ。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "半分ずつ試すための、小さい試食箱を二人で考える。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  15: {"k":15,"name":"蘭","full":"藤森 蘭","title":"本日限りの現役復帰",shots:[
  Scenario.define({"person":15,"chapter":1,"title":"合同ビル・１２階","loc":"合同ビル　１２階","map":"m27","actors":"F,198,398 H,386,411 nurse,574,384,104 o21,480,354,73 panel,480,154~出展者　２名/入場受付","cue":["受け取る","展示用の車いすを実演台へ運ぶ"],"stage":"15.1","history":{"removed":[9,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "澪から預かった出展票を旧水路の係員に見せて隣のビルへ通る。", {"talk":false,"focus":"wide"});
    s.say("", "蘭が展示用の車いすを押し、悠介はひなた湯が出す入浴用の椅子を台車で運ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "合同展示の札は「ひなた湯・藤森輪業」。", {"talk":false,"focus":"wide"});
    s.say("", "搬入用エレベーターで十二階へ。受付が出展者二人の札を渡す。", {"talk":false,"focus":"wide"});
    s.choice("受付の表示に人数が出ている。", [["入場者数を確認",null,null]]);
    s.say("", "来場者・出展者・係員 43名", {"talk":false,"focus":"wide"});
    s.say("", "隣の展示台に古い人型の機械。", {"talk":false,"focus":"wide"});
    s.say("", "「災害救助用 動作展示あり」。", {"talk":false,"focus":"wide"});
    s.say("蘭", "まだ使ってたんだ、これ", {"talk":true,"focus":"partner"});
    s.say("", "隣には「２号機」の札。", {"talk":false,"focus":"wide"});
    s.say("", "台座は空だ。", {"talk":false,"focus":"wide"});
    s.choice("展示用の車いすを実演台へ運ぶ", [["受け取る"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "実演台に椅子を置く。", {"talk":false,"focus":"wide"});
    s.say("", "蘭と二人で空の台車を返しに裏へ回る。", {"talk":false,"focus":"wide"});
    s.say("", "大臣のあいさつが始まったところで館内放送。", {"talk":false,"focus":"wide"});
    s.say("", "「このビルは我々が占拠した」。", {"talk":false,"focus":"wide"});
    s.say("", "武装した男が大臣を連れ去る。", {"talk":false,"focus":"wide"});
    s.say("", "残る人は中央の会場に集められる。", {"talk":false,"focus":"wide"});
    s.say("", "搬入口が閉まり、蘭と悠介は裏に取り残される。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":2,"title":"搬入口の裏","loc":"搬入口の裏","map":"m1","actors":"F-,386,411 H,198,398 robot,668,362,154","stage":"15.2","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "仕事用携帯が震える。", {"talk":false,"focus":"wide"});
    s.say("蘭", "お電話ありがとうございます。藤森輪業です", {"talk":true,"focus":"partner"});
    s.say("電話の声", "……蘭。すまん、一日だけ戻ってくれ", {"talk":true,"focus":"wide"});
    s.say("蘭", "何人？", {"talk":true,"focus":"partner"});
    s.say("電話の声", "今、数えた。君を入れて四十三人、人質になってる", {"talk":true,"focus":"wide"});
    s.say("蘭", "榊さん、大臣は？", {"talk":true,"focus":"partner"});
    s.say("榊", "大臣を最上階に連れてった。入口は押さえられた。そっちにある君の機体、動かせるか", {"talk":true,"focus":"wide"});
    s.say("", "蘭「展示用に中身、抜いてないでしょうね」「午後二時から実演の予定だった。", {"talk":false,"focus":"wide"});
    s.say("", "もう一台は犯人に持っていかれた」。", {"talk":false,"focus":"wide"});
    s.say("", "引き受けた蘭が通話を切る。", {"talk":false,"focus":"wide"});
    s.say("蘭", "私、結婚する前は政府の仕事で、あれ着てたんです。隣の控室に隠れてて。助けが来たら一緒に出て", {"talk":true,"focus":"partner"});
    s.say("", "悠介が控室の扉を開けると、見張りが一人、こちらへ来る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":3,"title":"展示場・実演台","loc":"展示場　実演台","map":"m54","actors":"H?,480,354 F,198,398 swat,574,384,111 robot,762,397,157 pin,668,204","cue":["透明化","見張りの後ろを抜けて蘭を通す"],"stage":"15.3","history":{"removed":[3,6,10,23,25],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "見張りが控室をのぞいて「誰もいない」と通り過ぎる。", {"talk":false,"focus":"wide","direction":{"move":[["swat",1040,402]]}});
    s.say("", "展示台の仕切りを開け、裏で待つ蘭に声を掛ける。", {"talk":false,"focus":"wide"});
    s.choice("見張りの後ろを抜けて蘭を通す", [["透明化"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",647,293,"H?"],["F",520,341]],"flash":false});
    s.say("蘭", "用務員さん、どこ？", {"talk":true,"focus":"partner","direction":{"bubble":["F","sweat"]}});
    s.say("", "実演台の裏で透明化を解く。", {"talk":false,"focus":"wide"});
    s.say("蘭", "……あんたも、どっかの所属？", {"talk":true,"focus":"partner"});
    s.say("悠介", "ひなた湯です", {"talk":true,"focus":"lead"});
    s.say("", "蘭が機体に乗り込む。", {"talk":false,"focus":"wide"});
    s.say("", "展示台の機体が消え、蘭が装甲姿に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "電池は展示用の短時間分。", {"talk":false,"focus":"wide"});
    s.say("", "機体の背中に赤い予備電源が一つ。", {"talk":false,"focus":"wide"});
    s.choice("蘭が控室のモニターを指した。", [["監視卓を調べる",null,null]]);
    s.say("", "「十二階 人質四十人」。", {"talk":false,"focus":"wide"});
    s.say("", "最上階の映像には別に大臣一人。", {"talk":false,"focus":"wide"});
    s.choice("控室のモニター", [["十二階の会場に切り替える",null,null]]);
    s.move(420, {"sound":"snap"});
    s.say("見張りの無線", "放送中は監視卓の画面も中継に切り替わる。会場の監視はお前たちに任せる", {"talk":true,"focus":"wide"});
    s.say("犯人", "一人でも会場を出したら、この男を撃つ", {"talk":true,"focus":"wide"});
    s.say("蘭", "こっちを助けた瞬間に、上で一人死ぬね", {"talk":true,"focus":"partner"});
    s.say("悠介", "姿だけなら、大臣の代わりができます。僕が行ってみます", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":4,"title":"最上階の控室","loc":"最上階の控室","map":"m47","actors":"H,292,369 gov,668,362,114 mirror,476,338 gov,480,354,105","cue":["変装する","大臣の代わりに放送室へ入る"],"stage":"15.4","history":{"removed":[12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "蘭は十二階で待機。", {"talk":false,"focus":"wide"});
    s.say("", "踊り場で「透明化」。", {"talk":false,"focus":"wide"});
    s.say("", "見張りの背後から放送の控室へ入る。", {"talk":false,"focus":"wide"});
    s.say("犯人", "原稿を読んでおけ。三分で呼びに来る", {"talk":true,"focus":"wide"});
    s.say("", "部屋に大臣と声明文の封筒を残し、廊下へ出る。", {"talk":false,"focus":"wide"});
    s.say("", "中で姿を戻す。", {"talk":false,"focus":"wide"});
    s.say("", "「驚かせてすみません。僕が代わりに出ます」。", {"talk":false,"focus":"wide"});
    s.say("", "驚く大臣の目の前で「変装」を使う。", {"talk":false,"focus":"wide"});
    s.say("", "同じ姿が二人並ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "声まで同じなのを大臣が確かめる。", {"talk":false,"focus":"wide"});
    s.say("", "大臣「君、私が何を言うか分かるのかね」「いいえ。原稿、ありますか」。", {"talk":false,"focus":"wide"});
    s.choice("大臣の代わりに放送室へ入る", [["変装する"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",555,371,"gov",112]],"flash":false});
    s.say("", "大臣を控室の奥にあるメイク室へ移す。", {"talk":false,"focus":"wide"});
    s.say("", "扉を調べて内側から鍵を掛けてもらう。", {"talk":false,"focus":"wide"});
    s.say("", "悠介から蘭に連絡。", {"talk":false,"focus":"wide"});
    s.say("", "「大臣はメイク室。今から映るほうは、僕です」。", {"talk":false,"focus":"wide"});
    s.say("", "原稿を持って出て、犯人に放送室へ連れられる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":5,"title":"放送室・声明","loc":"放送室　声明","map":"m55","actors":"gov,386,411,111 swat,668,362 o21,480,354,74","cue":["読み直す","同じ行をもう一度読み、蘭の時間を稼ぐ"],"game":"broadcast","stage":"15.5","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "中継開始。", {"talk":false,"focus":"wide"});
    s.say("", "悠介の手元には「声明」「服役中の首領の釈放要求」「回答期限」の三枚。", {"talk":false,"focus":"wide"});
    s.say("", "モニターの中で蘭が合図した。", {"talk":false,"focus":"wide"});
    s.task("broadcast");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("無線", "階段下で保護、四十", {"talk":true,"focus":"wide"});
    s.choice("三枚目の原稿", [["顔の高さまで上げる",null,null]]);
    s.say("", "中継が切れ、モニターに無人の会場が戻った。", {"talk":false,"focus":"wide"});
    s.say("隊長", "下が空だ。約束どおり、こいつを撃て", {"talk":true,"focus":"wide"});
    s.choice("紙の陰で変装を解いた", [["原稿を下ろす",null,null]]);
    s.say("隊長", "待て！ 大臣はどこだ！", {"talk":true,"focus":"wide"});
    s.say("", "部下が悠介の両手を縛った。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":6,"title":"救護員の前","loc":"救護員の前","map":"m27","actors":"F,218,396 gov,1050,391,106 nurse,849,398,101","cue":["放送室へ戻る","保護 41 / 43　非常用電源は、あと一回。"],"stage":"15.6","history":{"removed":[3,20],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["nurse",1040,405]]}});
    s.say("", "犯人が本物の大臣を捜しに散る。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"minister","music":"battle","id":"15.6.minister","battleTrial":true});
    s.say("蘭", "ひなた湯の用務員さんから頼まれました", {"talk":true,"focus":"partner"});
    s.say("", "大臣が鍵を開ける。", {"talk":false,"focus":"wide","direction":{"move":[["guard",null],["gov",609,361]]}});
    s.say("大臣", "ひなた湯の、あの若い彼は？", {"talk":true,"focus":"wide"});
    s.say("蘭", "迎えに行くところです", {"talk":true,"focus":"partner"});
    s.choice("メイク室の扉が開いた。", [["大臣を階段へ送る"]], {"direction":{"move":[["nurse",860,405]]}});
    s.move(560, {"move":[["gov",722,390]],"focus":"wide","sound":"wood"});
    s.record("ministerSafe");
    s.say("", "救護員から「保護四十一名」。", {"talk":false,"focus":"wide"});
    s.say("榊", "大臣を確保した。君も降りろ。残りはうちの突入班が引き継ぐ", {"talk":true,"focus":"wide"});
    s.say("", "大臣を送り出したところで通常電源が切れる。", {"talk":false,"focus":"wide","direction":{"move":[["nurse",1030,398],["gov",1040,384]]}});
    s.say("", "非常用電源・残り一回", {"talk":false,"focus":"wide"});
    s.say("", "踊り場の受付表示 保護 41 / 43", {"talk":false,"focus":"wide"});
    s.say("蘭", "榊さん、最初に数えた四十三人、私を入れてだよね", {"talk":true,"focus":"partner"});
    s.say("榊", "そうだ", {"talk":true,"focus":"wide"});
    s.say("蘭", "私が今そっち行ったら、ひとり上に残るよ", {"talk":true,"focus":"partner"});
    s.choice("蘭　非常階段の扉", [["放送室へ戻る",null,null]]);
    s.choice("保護 41 / 43　非常用電源は、あと一回。", [["放送室へ戻る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "補助モーターが止まり、歩行速度が下がる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":7,"title":"中継スタジオ","loc":"中継スタジオ","map":"m55","actors":"F,161,354 H-,770,396 robot,1060,384,155 tv,-160,374,90,59","cue":["予備電源を外す","透明化して隊長の機体の背面へ回る"],"game":"trial","trial":"studio","stage":"15.7","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "放送室の扉越しに隊長の声。", {"talk":false,"focus":"wide"});
    s.say("", "こいつを連れて出る。機体を回せ", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"studio","id":"15.7.studio","battleTrial":false});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":8,"title":"放送室・再起動","loc":"放送室　再起動","map":"m55.red","actors":"P,292,369,120 robot-,104,353,138 swat*,668,362,143","cue":["!占拠犯の隊長/盾で突進","隊長"],"game":"trial","trial":"captain","stage":"15.8","history":{"removed":[],"dropped":[2]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.task("trial", {"trial":"captain","id":"15.8.captain","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "蘭と悠介が非常階段を下りる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":9,"title":"３号棟・修理工房","loc":"３号棟　修理工房","map":"t2","actors":"H,198,398 F,386,411 guy,574,384,104 o14,668,362,53","stage":"15.9","history":{"removed":[5,8,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "悠介が受付前を通ると救護員「四十二！」。", {"talk":false,"focus":"wide"});
    s.say("", "スーツを榊に返した蘭が続く。", {"talk":false,"focus":"wide"});
    s.say("", "「四十三、全員確認」。", {"talk":false,"focus":"wide"});
    s.say("榊", "明日からも……", {"talk":true,"focus":"wide"});
    s.say("蘭", "明日は店、うちの人が休みなんです。私が開けないと", {"talk":true,"focus":"partner"});
    s.say("", "「テレビで見たよ。あのえらい人、緊張してたねえ。原稿、同じところ二回読んでた」。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……そうでしたか", {"talk":true,"focus":"lead"});
    s.say("篤", "あのロボットみたいな人に、お礼は言えたのかい？", {"talk":true,"focus":"wide"});
    s.say("蘭", "これから。ちょっとお茶のおかわり、お願い", {"talk":true,"focus":"partner"});
    s.say("", "篤が台所に消える。", {"talk":false,"focus":"wide"});
    s.say("蘭", "あそこにいたのが私一人なら、大臣を取るか、四十人を取るか、どっちかだった。……", {"talk":true,"focus":"partner"});
    s.say("蘭", "ありがとうございました、用務員さん", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":15,"chapter":10,"title":"二人で過ごす","loc":"仕事帰り","map":"t2","actors":"H,386,411 F-,480,354 o14,574,384,49","date":["三回鳴らす","「私も同じ気持ち」澄んだ音が、もう三度響いた。","ベルを二度鳴らし、明日の伴走を約束する。"],"stage":"15.10","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("蘭", "一回鳴らしたら、こんにちは。二回で、また明日。三回はね……", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["三回鳴らす","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「私も同じ気持ち」澄んだ音が、もう三度響いた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "ベルを二度鳴らし、明日の伴走を約束する。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  16: {"k":16,"name":"静香","full":"桐島 静香","title":"真っ暗な部屋の扇風機",shots:[
  Scenario.define({"person":16,"chapter":1,"title":"一軒だけ返事がない","loc":"出発前　静香の家","map":"flat","actors":"H,180,387 F,389,352 J,623,363","route":4,"stage":"16.1","history":{"removed":[1,9,15],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("静香", "こないだ噴水のそばで拾ったの。どこのエアコンのかしらね", {"talk":true,"focus":"partner"});
    s.choice("６畳用のリモコン", [["朔に渡す"]]);
    s.say("静香", "出てる間に電池、替えといて", {"talk":true,"focus":"partner"});
    s.say("朔", "晩飯は？", {"talk":true,"focus":"wide"});
    s.say("静香", "帰ってからでいいよ", {"talk":true,"focus":"partner"});
    s.cut({"ms":640,"layout":"16-17","cut":true,"decor":""});
    s.choice("巡回表　三号棟全戸停電", [["見学盤と照合する"]]);
    s.say("悠介", "赤いの、共用倉庫だけですね", {"talk":true,"focus":"lead"});
    s.choice("回っている扇風機", [["止めて裏を見る"]]);
    s.say("悠介", "これ、乾電池だ", {"talk":true,"focus":"lead"});
    s.choice("巡回表", [["全戸の印を倉庫一つに直す"]]);
    s.say("良太", "じゃ、全戸異常なしで", {"talk":true,"focus":"wide"});
    s.say("静香", "倉庫はね。あと一軒、返事がない", {"talk":true,"focus":"partner"});
    s.move(490, {"sound":"bell","decor":"missed"});
    s.choice("朔　不在", [["もう一度かける"]]);
    s.move(490, {"sound":"bell"});
    s.choice("応答なし", [["２０２号室へ"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":2,"title":"３号棟・窓口","loc":"別の日　３号棟・窓口","map":"desk","actors":"H,327,365,115 tech,597,358,118","route":0,"layout":"16-22","opening":{"decor":""},"errand":true,"stage":"layout.16.2","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","decor":""});
    s.choice("郁の依頼　連絡札十枚、希望十二戸", [["窓口に残る"]]);
    s.say("住人", "うちは？", {"talk":true,"focus":"wide"});
    s.say("悠介", "停電は共用倉庫だけです。部屋の明かり、確かめてもらえますか", {"talk":true,"focus":"lead"});
    s.move(490, {"sound":"bell","decor":"list"});
    s.choice("十二戸　点灯確認", [["良太に巡回表を渡す"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":3,"title":"３号棟・残り二戸","loc":"別の日　３号棟・二軒目","map":"new3","actors":"H+,585,369,113 W,322,394,109","layout":"16-26","route":0,"errand":true,"stage":"layout.16.3","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("郁の依頼　連絡札十枚、希望十二戸", [["札を十戸に渡す"]]);
    s.task("visits");
    s.say("郁", "二軒とも明かり、ついたね。これ、返却の当番表", {"talk":true,"focus":"wide"});
    s.choice("貸出記録", [["良太に預ける"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":4,"title":"２０時過ぎ・２０２号室","loc":"20時過ぎ　２０２号室","map":"new2","actors":"F+,486,326,117 H,329,429,109","layout":"16-30","stage":"layout.16.4","history":{"removed":[3,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(490, {"sound":"bell"});
    s.say("朔", "お母さん、迎えに来て", {"talk":true,"focus":"wide"});
    s.say("静香", "どこ？", {"talk":true,"focus":"partner"});
    s.say("朔", "俺の部屋", {"talk":true,"focus":"wide"});
    s.say("静香", "用務員さんに手、借りていい？", {"talk":true,"focus":"partner"});
    s.say("朔", "……いいよ。お父さんには、今は言わないで", {"talk":true,"focus":"wide"});
    s.choice("襖", [["開ける"]]);
    s.move(490, {"sound":"snap","flash":true});
    s.cut({"ms":640,"layout":"16-33","cut":true,"decor":""});
    s.choice("入口", [["赤い作業灯を置く"]]);
    s.say("悠介", "朔くん、机のところで懐中電灯、二度ずつ点けてくれる？", {"talk":true,"focus":"lead"});
    s.move(490, {"sound":"snap","decor":"flash"});
    s.choice("座布団の丘", [["二度ずつ光る方へ","desk"],["点きっぱなしの方へ","charge"]]);
    s.label("charge");
    s.choice("充電器", [["回復して分かれ道へ戻る"]]);
    s.move(490, {"sound":"snap"});
    s.label("desk");
    s.choice("白い光が二度", [["机へ向かう"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":5,"title":"漫画の山","loc":"漫画の山","map":"m61.n","actors":"B,104,353,120 P,292,369,120 q9*,668,362,175 o4,480,354,113","cue":["!綿ぼこりの大蛇/息を吸う","大蛇"],"stage":"16.5","history":{"removed":[],"dropped":[2,4,5,7,8]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "漫画の山の向こうで、綿ぼこりが一斉に逆立った。", {"talk":false,"focus":"wide"});
    s.battle({"id":"16.5","foes":[["q9","綿ぼこりの大蛇",60,7,"息を吸う"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"q9","music":"town","takeDown":true});
    s.say("", "机の下。皿を抱えた朔が懐中電灯を二度振った。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":6,"title":"机の下","loc":"机の下","map":"m61.n","actors":"H,198,398 F,386,411 guy,668,362,104 o15,480,354,68 panel,480,154~６畳用/室内に人がいる間は縮小できません","cue":["調べる","リモコンの裏側を読む"],"stage":"16.6","history":{"removed":[6,8,13,15,18],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("朔", "電池替えて、ここ押したら、机がずうっと向こうに行っちゃって。追っかけたら、今度は襖が見えないんだ", {"talk":true,"focus":"wide"});
    s.say("", "朔がリモコンを渡す。", {"talk":false,"focus":"wide"});
    s.choice("リモコンの「６畳用」の下に小さなボタンがある。", [["？を拡大して押す",null,null]]);
    s.say("", "船室拡張中。表示が「室内３名」に替わった。", {"talk":false,"focus":"wide"});
    s.say("", "外側の輪郭は動かず、中の寝台と寝台の間だけがぐんぐん開く。", {"talk":false,"focus":"wide"});
    s.say("悠介", "噴水の東から飛んでいったの、こんな形でした", {"talk":true,"focus":"lead"});
    s.say("静香", "あそこに落ちてたのよ、これ。……エアコンにしちゃ温度のボタンがないと思った", {"talk":true,"focus":"partner"});
    s.say("朔", "裏、読んでみてよ", {"talk":true,"focus":"wide"});
    s.say("静香", "『室内に人がいる間は縮小できません』。……それで迎えに来てって", {"talk":true,"focus":"partner"});
    s.say("朔", "うん。そっち、出口に何か置いてきた？", {"talk":true,"focus":"wide"});
    s.say("悠介", "赤い灯りを。三人で戻れます", {"talk":true,"focus":"lead"});
    s.choice("リモコンの裏側を読む", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("静香", "なんでお皿まで持って歩いたのよ", {"talk":true,"focus":"partner","direction":{"bubble":["F","exasperation"]}});
    s.say("朔", "晩飯、食べてないだろ。今日、停電で呼ばれてたから", {"talk":true,"focus":"wide"});
    s.say("", "ふきんの下には、だし巻き卵が一本。", {"talk":false,"focus":"wide"});
    s.say("", "静香は一口食べ、朔の隣に座る。", {"talk":false,"focus":"wide"});
    s.say("", "懐中電灯と廊下の赤い灯の間に、皿を置いたまま二人で話す。", {"talk":false,"focus":"wide"});
    s.say("", "仕事を辞めたとき、私、叔母ちゃんに電話したでしょ。", {"talk":false,"focus":"wide"});
    s.say("", "まさかその晩のうちに四人も来るなんて思わなくて……", {"talk":false,"focus":"wide"});
    s.say("朔", "一人なら、よかったと思う？", {"talk":true,"focus":"wide"});
    s.say("", "静香は膝の上でふきんを畳む。", {"talk":false,"focus":"wide"});
    s.say("", "ううん。一人にだって、勝手にしゃべってごめんね", {"talk":false,"focus":"wide"});
    s.say("朔", "……今日、俺が迎えに来てって言ったこと、明日みんなに話す？", {"talk":true,"focus":"wide"});
    s.say("静香", "話さない。あんたが卵を焼いたことも？", {"talk":true,"focus":"partner"});
    s.say("朔", "卵はいいよ", {"talk":true,"focus":"wide"});
    s.say("", "朔が懐中電灯を消す。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":7,"title":"帰り道・畳の縁","loc":"帰り道　畳の縁","map":"m61.d","actors":"guy-,104,353,72 F,292,369,68 H,386,411,72 orb,764,218 pin,762,154","cue":["→　赤い光へ","朔が離れたら立ち止まって待つ"],"stage":"16.7","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "帰りは白い光が動かない。", {"talk":false,"focus":"wide"});
    s.say("", "襖の向こうで赤い作業灯が点き続けている。", {"talk":false,"focus":"wide"});
    s.say("", "赤い方へ歩く。", {"talk":false,"focus":"wide"});
    s.say("", "朔と距離が開いたら止まって待つ。", {"talk":false,"focus":"wide"});
    s.choice("朔が離れたら立ち止まって待つ", [["赤い光へ"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",626,357],["F",539,345],["guy",453,365]],"flash":false});
    s.task("trial", {"trial":"escort","id":"16.7.escort","battleTrial":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":8,"title":"２０２号室の外","loc":"２０２号室の外","map":"m38.n","actors":"guy,292,369,104 H,480,354 F-,668,362 o15,574,384,68","cue":["押す","三人そろって廊下に出た"],"stage":"16.8","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "廊下で三人の足音がそろう。", {"talk":false,"focus":"wide"});
    s.choice("三人そろって廊下に出た", [["押す"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "襖の向こうは六畳。さっきまで山の向こうにあった机が、すぐそこにある。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":9,"title":"翌日・２０２号室","loc":"翌日　２０２号室","map":"f4","actors":"F,386,411 W-,574,384 H,198,398","game":"invitation","stage":"16.9","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "翌日、２０２号室の前で住人が静香を呼び止める。", {"talk":false,"focus":"wide"});
    s.say("", "朔君、最近どう？", {"talk":false,"focus":"wide"});
    s.say("静香", "だし巻き焼くの、上手なのよ", {"talk":true,"focus":"partner"});
    s.say("", "住人が帰ったら、玄関の奥から朔「用務員さんも食べてく？ 卵ならまだあるよ」", {"talk":false,"focus":"wide"});
    s.task("invitation");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.jump("dinnerYes", "dinner");
    s.say("", "玄関で朔と別れた。", {"talk":false,"focus":"wide"});
    s.jump("dinnerEnd");
    s.label("dinnerYes");
    s.say("", "皿の両側にいつもの箸が二膳。", {"talk":false,"focus":"wide"});
    s.say("", "朔がもう一膳持ってくる。", {"talk":false,"focus":"wide"});
    s.label("dinnerEnd");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":16,"chapter":10,"title":"二人で過ごす","loc":"停電の夜","map":"m38.n","actors":"H,292,369 F-,574,384","date":["今度は僕から会いに行く","「明るいうちに、ね」静香はそっとあなたの指に触れた。","二人で昼間の見回りを始める。扇風機は窓口に寄付する。"],"stage":"16.10","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("静香", "停電した夜、いちばん先に、あなたの部屋の灯りを探したの", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["今度は僕から会いに行く","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「明るいうちに、ね」静香はそっとあなたの指に触れた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "二人で昼間の見回りを始める。扇風機は窓口に寄付する。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  17: {"k":17,"name":"千景","full":"神谷 千景","title":"今夜九時、妻を頂戴する",shots:[
  Scenario.define({"person":17,"chapter":1,"title":"市民会館・稽古場","loc":"市民会館　稽古場","map":"m46","actors":"chest,480,154 F,292,369 H-,668,362 gem,574,384,43","cue":["受け取る","青い箱の裏で千景の替え玉になる"],"stage":"17.1","history":{"removed":[3,11,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "町内会の福引に使う道具を返しに来た。", {"talk":false,"focus":"wide"});
    s.say("", "舞台に赤と青の二つの箱。", {"talk":false,"focus":"wide"});
    s.say("千景", "舞台に上がるお客さんの役、ちょっとお願いできます？", {"talk":true,"focus":"partner"});
    s.say("", "赤い箱に入った千景を追って、悠介が裏へ回る。", {"talk":false,"focus":"wide"});
    s.say("", "二つの箱の背中が衝立の陰でつながっている。", {"talk":false,"focus":"wide"});
    s.say("", "青い箱の裏で、千景が差し出す白い手袋を受け取る。", {"talk":false,"focus":"wide"});
    s.say("", "持ち物欄で青いガラスの飾りを表裏一枚ずつ見る。", {"talk":false,"focus":"wide"});
    s.say("", "裏に「神谷一座」の刻印。", {"talk":false,"focus":"wide"});
    s.say("", "千景の手がまだ赤にあるように見えたところで、本人が客席側の青い箱から出てくる。", {"talk":false,"focus":"wide"});
    s.choice("青い箱の裏で千景の替え玉になる", [["受け取る"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("千景", "はい、おしまい。これ、預かってて", {"talk":true,"focus":"partner"});
    s.choice("赤い箱の合図が来た。", [["手袋を出す",null,null]]);
    s.say("", "白い手袋を持ち物に加える。", {"talk":false,"focus":"wide"});
    s.say("千景", "うちの一座は、どんな手品でお借りしても、お客様には必ず同じものをお返しするの。今日は私が貸すほうね", {"talk":true,"focus":"partner"});
    s.say("", "楽屋口が開き、牛込警部が封筒を掲げて走り込む。", {"talk":false,"focus":"wide","direction":{"move":[["ins",830,383,"ins",108]]}});
    s.say("", "奥さん！ 今夜こそ、あんたの亭主を頂くぞ！", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":2,"title":"稽古場・客席","loc":"稽古場　客席","map":"stage","actors":"H,292,369 F-,668,362 o21!,480,354,85 panel,480,154~黒金伯爵殿/今夜九時、私の妻を頂戴する","cue":["招待状を見る","去年の公演で消えた小糸を捜しに行く"],"stage":"17.2","history":{"removed":[4,6,9,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "封筒を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "「黒金伯爵殿。今夜九時、あなたの城から、私の妻を頂戴する。怪盗シルク」。", {"talk":false,"focus":"wide"});
    s.say("牛込", "さて奥さん。あんたがここにいれば、奴は何も盗めん", {"talk":true,"focus":"wide"});
    s.say("千景", "私、今夜そこのお城で営業なんですけど", {"talk":true,"focus":"partner"});
    s.choice("去年の公演で消えた小糸を捜しに行く", [["招待状を見る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("悠介", "ご主人、あの怪盗なんですか", {"talk":true,"focus":"lead","direction":{"bubble":["H","surprise"]}});
    s.say("千景", "ええ。結婚してから知ったんです。披露宴でこの人が令状を読んだもんだから", {"talk":true,"focus":"partner"});
    s.say("牛込", "乾杯までは待ったぞ", {"talk":true,"focus":"wide"});
    s.say("", "警部が自分の車で城まで送ると言い、玄関へ出る。", {"talk":false,"focus":"wide"});
    s.say("", "去年同じ城に呼ばれた一番弟子の小糸は公演を最後に失踪。", {"talk":false,"focus":"wide"});
    s.say("", "私が近づいたら、この子はきっと合図を返す。手伝ってくれます？", {"talk":false,"focus":"wide"});
    s.say("", "『助手を引き受ける』で出発。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":3,"title":"黒金城・車寄せ","loc":"黒金城　車寄せ","map":"m45.s","actors":"F-,762,397 H,198,398 thief-,386,411 ins,574,384,104 chain,417,307,543,307","stage":"17.3","history":{"removed":[11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "警部の車で跳ね橋を渡る。", {"talk":false,"focus":"wide"});
    s.say("", "湖の船着き場に赤い救命艇を積んだ競売船が見える。", {"talk":false,"focus":"wide"});
    s.say("", "正面には今夜の出し物「神谷千景の大脱出」と、九時の余興「黄金劇場の新作発表」。", {"talk":false,"focus":"wide"});
    s.say("", "名札に「神谷一座」とある荷物を、城の老使用人が下ろしに来る。", {"talk":false,"focus":"wide"});
    s.say("", "千景、青い箱、また建てつけが悪いぞ", {"talk":false,"focus":"wide"});
    s.say("牛込", "おい健。お前、今まで女房を迎えに来て、名前呼ばずに済んだためしがないな", {"talk":true,"focus":"wide"});
    s.say("", "老人が箱に手を掛けた時、手錠の音。", {"talk":false,"focus":"wide"});
    s.say("", "老人の歩行絵が白い礼服の男に替わる。", {"talk":false,"focus":"wide"});
    s.say("健", "久しぶりだね、警部", {"talk":true,"focus":"wide"});
    s.say("", "片方の手錠は健、もう片方は牛込自身の腕。", {"talk":false,"focus":"wide"});
    s.say("千景", "早かったわねえ", {"talk":true,"focus":"partner"});
    s.say("健", "まあね", {"talk":true,"focus":"wide"});
    s.say("牛込", "署に帰るぞ", {"talk":true,"focus":"wide"});
    s.say("", "使用人が駆けつける。", {"talk":false,"focus":"wide"});
    s.say("", "「伯爵が跳ね橋を上げました。今夜のお披露目が終わるまで、船でしか出られません」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":4,"title":"大広間・展示台","loc":"大広間　展示台","map":"m45","actors":"F,198,398 H,386,411 ministage,607,305 star,607,279,41 gem,668,362,49","cue":["拍手する","三度目。金の舞台を見よう。"],"stage":"17.4","history":{"removed":[8,13,21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "二人で赤と青の箱を舞台に運ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "客席の正面に、両手で抱えられるほどの金の劇場。", {"talk":false,"focus":"wide"});
    s.say("", "台座の前には鉄の番犬が二頭。", {"talk":false,"focus":"wide"});
    s.say("", "伯爵が親指ほどの踊り子に「もう一度」と命じる。", {"talk":false,"focus":"wide"});
    s.say("", "何回でも同じ踊りをする。", {"talk":false,"focus":"wide"});
    s.say("伯爵", "この城で私が気に入った芸は、飽きるまで何度でも楽しめるのです", {"talk":true,"focus":"wide"});
    s.say("", "執事に呼ばれて去る。", {"talk":false,"focus":"wide"});
    s.say("千景", "うちの一座は、客席から三度たたいたら『芝居をやめて出ておいで』なの。危ないときに使うのよ", {"talk":true,"focus":"partner"});
    s.say("", "調べると「拍手する」。", {"talk":false,"focus":"wide"});
    s.choice("一度目。小糸が踊り続けている。", [["拍手する",null,null]]);
    s.choice("二度目。まだ同じ踊りだ。", [["拍手する",null,null]]);
    s.choice("三度目。金の舞台を見よう。", [["拍手する"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "先生！ 下にまだ六人いる！", {"talk":false,"focus":"wide"});
    s.say("", "模型の幕が下りる。", {"talk":false,"focus":"wide"});
    s.say("", "展示台の手前、大広間の床に黒金家の紋。", {"talk":false,"focus":"wide"});
    s.say("", "台座を調べると、拡大窓に青い宝石と「開演」「終演」の二つの位置。", {"talk":false,"focus":"wide"});
    s.say("", "宝石は「開演」にはまっている。", {"talk":false,"focus":"wide"});
    s.say("千景", "あの子、ひとりじゃなかったのね。どうにかして全員連れ出さなきゃ", {"talk":true,"focus":"partner"});
    s.say("", "警備室の健と牛込に知らせに行く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":5,"title":"警備室・舞台袖","loc":"警備室　舞台袖","map":"m55","actors":"F,104,353 H,292,369 ins,762,397,104 thief-,574,384 o4,386,411,72","route":["千景に合図を送った。",["正面の大階段",6],["二階の貴賓席",7,"balcony"]],"stage":"17.5","history":{"removed":[6,16],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("牛込", "わしを城に入れるために、あんな予告を出したな？", {"talk":true,"focus":"wide"});
    s.say("健", "招待状じゃ来てくれないだろ", {"talk":true,"focus":"wide"});
    s.say("", "健が警部の手帳に台座を描く。", {"talk":false,"focus":"wide"});
    s.say("", "牛込の手錠の鍵が腰で鳴る。", {"talk":false,"focus":"wide"});
    s.say("健", "この青い石、時価三百億。俺がここ三か月、寝ても覚めても考えてた女だ", {"talk":true,"focus":"wide"});
    s.say("千景", "おととい私の誕生日に、誰かが同じこと言ってたわね", {"talk":true,"focus":"partner"});
    s.say("健", "……警部、次のページ貸して", {"talk":true,"focus":"wide"});
    s.say("", "千景が七人の話をする。", {"talk":false,"focus":"wide"});
    s.say("", "「開演。紋の上の人を縮めて劇場へ。終演。金の舞台に立つ者を元の大きさで劇場の前に返す」。", {"talk":false,"focus":"wide"});
    s.say("", "舞台下の六人には届かない。", {"talk":false,"focus":"wide"});
    s.say("牛込", "ならばわしが踏み込む", {"talk":true,"focus":"wide"});
    s.say("千景", "今踏み込んだら伯爵は石を持って逃げる。次の演目は私よ。私も中に入れる", {"talk":true,"focus":"partner"});
    s.say("千景", "私が中で七人を舞台に上げる。外に向かって三回たたくから、健さんはそしたら石を動かして", {"talk":true,"focus":"partner"});
    s.say("健", "困ったな。俺がもう一人いりゃ、番犬を二頭とも引きつけといてもらうんだが", {"talk":true,"focus":"wide"});
    s.say("悠介", "……姿だけなら", {"talk":true,"focus":"lead"});
    s.choice("健と同じ姿になる。", [["変装"]]);
    s.move(560, {"move":[["H",308,385,"thief-"]],"focus":"wide","sound":"wood"});
    s.say("", "健がもう一人。", {"talk":false,"focus":"wide"});
    s.say("", "牛込が空いた手で腰の手錠を探す。", {"talk":false,"focus":"wide"});
    s.say("", "牛込が悠介に予告状を渡した。", {"talk":false,"focus":"wide"});
    s.say("牛込", "これを見せろ。連中、飛びついてくるぞ。……わしなら飛びつく", {"talk":true,"focus":"wide"});
    s.choice("千景に合図を送った。", [["正面の大階段",6],["二階の貴賓席",7,"balcony"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":6,"title":"大階段・正面","loc":"大階段　正面","map":"m45","actors":"thief-,292,369 o21,292,369,58 dog,668,362,115 dog,762,304,105 path,594,337,374,339","cue":["予告状を掲げる","番犬を二頭とも正面へ引きつける"],"game":"trial","trial":"dogs","route":8,"stage":"17.6","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "二頭の鉄の番犬が展示台を守っている。", {"talk":false,"focus":"wide"});
    s.choice("客席が階段を見上げている。", [["予告状を掲げる"]]);
    s.say("", "客席から「怪盗シルクだ！」と声が上がる。", {"talk":false,"focus":"wide"});
    s.say("伯爵", "犬を放せ！", {"talk":true,"focus":"wide"});
    s.battle({"id":"17.6.dogs","foes":[["dog","鉄の番犬Ａ"],["dog","鉄の番犬Ｂ"]],"objective":null,"flags":{"hounds":0}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.choice("番犬が二頭とも倒れた。", [["透明化"]], {"direction":{"pose":{"dog":"fall","dog_2":"fall"}}});
    s.move(560, {"move":[["thief",522,340,"H?"]],"focus":"wide","sound":"wood"});
    s.say("伯爵", "宝石を狙って来たか。なら先に、奥方を頂こう", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":7,"title":"二階・貴賓席","loc":"二階　貴賓席","map":"m45.n","actors":"thief,292,369 dog,574,384,116 door,718,293,105","cue":["透明化","階段の扉が閉じたら舞台袖へ戻る"],"game":"trial","trial":"corridor","stage":"17.7","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("二階から階段が見える。", [["白い手袋を小窓から出す"]]);
    s.say("", "廊下に一頭だけ飛び込んだ。階段の扉が閉まった。", {"talk":false,"focus":"wide","direction":{"move":[["dog",440,407]]}});
    s.battle({"id":"17.7.corridor","foes":[["dog","鉄の番犬"]],"flags":{"hounds":1}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.choice("展示台にはあと一頭。健に任せて戻ろう。", [["透明化"]]);
    s.move(560, {"move":[["thief",605,328,"H?"]],"focus":"wide","sound":"wood"});
    s.say("伯爵", "宝石を狙って来たか。なら先に、奥方を頂こう", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":8,"title":"特設舞台・開演","loc":"特設舞台　開演","map":"m46","actors":"chest,480,154 H-,762,397 gov,198,398,104 pin,574,204 panel,480,104~青い箱の中は空だ","cue":["確かめる","千景の姿がどちらの箱にもない"],"stage":"17.8","history":{"removed":[2,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "舞台袖に着くと開演。", {"talk":false,"focus":"wide"});
    s.say("千景", "これより、こちらの赤い箱から、あちらの青い箱へ移ってご覧に入れます", {"talk":true,"focus":"partner"});
    s.say("", "伯爵が赤い箱を指さす。", {"talk":false,"focus":"wide"});
    s.say("", "せっかくだ。もう少し前へ。そう、紋の上に", {"talk":false,"focus":"wide"});
    s.say("", "稽古で使った赤い箱を押し、床の紋に重ねる。", {"talk":false,"focus":"wide"});
    s.say("客席", "まだ赤だぞ！", {"talk":true,"focus":"wide"});
    s.say("", "衝立の裏で悠介が動ける。", {"talk":false,"focus":"wide"});
    s.choice("衝立の裏で合図を待つ。", [["手袋を出す",null,null]]);
    s.say("", "誰もいない。", {"talk":false,"focus":"wide"});
    s.say("伯爵", "さて皆さん。次はこちらの小さな舞台をご覧ください", {"talk":true,"focus":"wide"});
    s.say("", "金の舞台の上に千景が立っている。", {"talk":false,"focus":"wide"});
    s.say("", "外には手袋をしまった悠介と二つの空箱が残る。", {"talk":false,"focus":"wide"});
    s.choice("千景の姿がどちらの箱にもない", [["確かめる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":9,"title":"黄金劇場・奈落","loc":"黄金劇場　奈落","map":"m64","actors":"F,198,398 star-,386,411,104 robot,668,362,153 chain,411,305,615,304","cue":["縄抜け","ぜんまい看守の拘束を外す"],"stage":"17.9","history":{"removed":[4,9,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "千景の隣に小糸。", {"talk":false,"focus":"wide"});
    s.say("", "壁際には二人の背丈ほどある硬貨。", {"talk":false,"focus":"wide"});
    s.say("小糸", "先生、来てくれたんですか！", {"talk":true,"focus":"wide"});
    s.say("千景", "小糸、そこの鎖、外せる？", {"talk":true,"focus":"partner"});
    s.say("小糸", "私のは。あの人たちのは鍵がないと", {"talk":true,"focus":"wide"});
    s.say("", "鉄の檻に三人ずつ。", {"talk":false,"focus":"wide"});
    s.say("", "小糸が「縄抜け」で拘束を解き、千景が看守の注意を引き受ける。", {"talk":false,"focus":"wide"});
    s.choice("ぜんまい看守の拘束を外す", [["縄抜け"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("千景", "みんな、舞台の上にいれば元に戻れるから！", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":10,"title":"黄金劇場・楽屋","loc":"黄金劇場　楽屋","map":"m46","actors":"F,292,369 star-,386,411,104 guy,480,304,104 school,574,304,104 acto,668,304,104 W,480,354 suit,574,384,104 gran,668,362,104","cue":["三度たたく","外の助手に知らせる"],"game":"stage","stage":"17.10","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["guy",433,243],["school",547,243],["acto",661,243],["F",174,390],["star",292,400],["W",409,391],["suit",525,390],["gran",654,395]]}});
    s.choice("奈落　階段の下", [["左右の牢を調べる",null,null]]);
    s.task("stage");
    s.move(340, {"focus":"wide","sound":"wood","caption":"拍手　1"});
    s.move(340, {"focus":"wide","sound":"wood","caption":"拍手　2"});
    s.move(340, {"focus":"wide","sound":"wood","caption":"拍手　3"});
    s.say("", "箱の外から、三つの拍手が返ってきた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":11,"title":"展示台・２０時５８分","loc":"展示台　２０時５８分","map":"m45","actors":"H,104,353 thief-,386,411 ins,668,362,104 chain,418,320,650,320 ministage,539,361,132","cue":["劇場を運ぶ","手錠をかけたまま展示台から運び出す"],"stage":"17.11","history":{"removed":[21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "三度の拍手を聞いた悠介が、警備室の二人に「全員、上がりました」。", {"talk":false,"focus":"wide"});
    s.say("牛込", "念を押すぞ。動かすだけだ。石を盗んだら現行犯だぞ", {"talk":true,"focus":"wide"});
    s.say("健", "警部、足、合わせて。右、左、右、左", {"talk":true,"focus":"wide"});
    s.jump("balconyYes", "balcony");
    s.jump("balconyEnd");
    s.label("balconyYes");
    s.choice("鉄の番犬が一頭、展示台の前に残っている。", [["健がおとりになる"]]);
    s.move(560, {"move":[["dog",445,348,"dog-",111]],"focus":"wide","sound":"wood"});
    s.choice("健の手袋に飛びついた！", [["牛込が取り押さえる"]]);
    s.move(560, {"move":[["dog",530,401,"dog^"]],"focus":"wide","sound":"wood"});
    s.record("lastDog");
    s.label("balconyEnd");
    s.say("", "九時の鐘が鳴る。", {"talk":false,"focus":"wide"});
    s.say("", "伯爵が青い石を引き抜き、胸にしまう。", {"talk":false,"focus":"wide"});
    s.say("", "これで出してやれるのは私だけだ！", {"talk":false,"focus":"wide"});
    s.say("健", "困ったね。約束の時間だ。では予告どおり、うちの家内を頂戴します", {"talk":true,"focus":"wide"});
    s.choice("対象　宝石 → 黄金劇場", [["劇場を持ち上げる",null,null]]);
    s.say("健", "警部、そっち持って", {"talk":true,"focus":"wide"});
    s.say("牛込", "押収だ！", {"talk":true,"focus":"wide"});
    s.say("", "伯爵は競売船へ走る。", {"talk":false,"focus":"wide"});
    s.choice("手錠をかけたまま展示台から運び出す", [["劇場を運ぶ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":12,"title":"競売船・展示甲板","loc":"競売船　展示甲板","map":"m48.n","actors":"H,198,398 shade,-220,381 gov,386,411,104 gov,574,384,104 gov,762,397,104","cue":["見破る","照明をつけて本物の伯爵を選ぶ"],"game":"trial","trial":"count","stage":"17.12","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "大広間の出口から船着き場へ走る。", {"talk":false,"focus":"wide"});
    s.say("", "出航の汽笛。", {"talk":false,"focus":"wide"});
    s.say("", "甲板には同じ顔の伯爵が三人。", {"talk":false,"focus":"wide"});
    s.say("", "どの男の胸元にも、取り出した青い石が光る。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"count","id":"17.12.count","battleTrial":false});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "伯爵が後ずさる。護衛の鉄獅子が飛び出した。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":13,"title":"競売船・鉄獅子","loc":"競売船　鉄獅子","map":"m48","actors":"B,104,353,120 thief-,292,369 ins,386,411,104 chain,329,336,360,336 wolf,668,362,176 gem,641,251,40","cue":["!鉄獅子/口をかばう/鉄球を転がす","左前脚"],"game":"trial","trial":"lion","stage":"17.13","history":{"removed":[],"dropped":[3]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "伯爵が鉄獅子に青い石をくわえさせた。獅子は前脚で口をかばっている。", {"talk":false,"focus":"wide"});
    s.battle({"id":"17.13.lion","foes":[["wolf","鉄獅子"]],"objective":"鉄球","flags":{"stone":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "健が青い石を握り締める。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":14,"title":"競売船・終演","loc":"競売船　終演","map":"m48","actors":"thief-,292,369 H,574,384 ministage,485,346,147 gem,539,327,52","cue":["終演にはめ込む","青い石を取り戻した。舞台から三度の拍手が聞こえる。"],"stage":"17.14","history":{"removed":[10,15],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "「外してくれ、早く！」。", {"talk":false,"focus":"wide"});
    s.say("健", "いいのかい、警部", {"talk":true,"focus":"wide"});
    s.say("牛込", "そっちの八人と、こっちの一人。同時にやるには、手が二本ずつ要るんだよ！", {"talk":true,"focus":"wide"});
    s.say("", "悠介が鍵を受け取る。", {"talk":false,"focus":"wide"});
    s.choice("牛込と健の手錠に鍵を差し込んだ。", [["二人を離す"]]);
    s.say("", "牛込が手錠を持って伯爵を追う。健が劇場を支えた。", {"talk":false,"focus":"wide"});
    s.say("健", "なあ助手さん。この石、終演に入れたあと、もう一回抜けると思う？", {"talk":true,"focus":"wide"});
    s.say("", "中から三度、せっかちな拍手が返る。", {"talk":false,"focus":"wide"});
    s.say("", "「はいはい、ただいま」。", {"talk":false,"focus":"wide"});
    s.choice("青い石を取り戻した。舞台から三度の拍手が聞こえる。", [["終演にはめ込む"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["gem",469,286]],"flash":false});
    s.say("", "甲板の椅子に六人、小糸、最後に千景が戻る。", {"talk":false,"focus":"wide"});
    s.say("小糸", "……先生。明日の稽古、休んでいいですか", {"talk":true,"focus":"wide"});
    s.say("千景", "明日だけ？", {"talk":true,"focus":"partner"});
    s.say("小糸", "一年分！", {"talk":true,"focus":"wide"});
    s.say("", "船尾では伯爵の両手にさっきの手錠が掛かっている。", {"talk":false,"focus":"wide"});
    s.say("", "警察艇が追いつく。", {"talk":false,"focus":"wide"});
    s.say("", "健が劇場の台座に手を置く。", {"talk":false,"focus":"wide"});
    s.say("", "「名助手さん、お疲れさま」。", {"talk":false,"focus":"wide"});
    s.choice("助手の白い手袋をはめた。", [["握手する"]]);
    s.move(560, {"move":[["H",378,365]],"focus":"wide","sound":"wood"});
    s.say("健", "待った。ここの飾り、取れかけてる", {"talk":true,"focus":"wide"});
    s.say("", "短い留め金の音。", {"talk":false,"focus":"wide"});
    s.say("健", "よし、これでいい", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":15,"title":"競売船・左舷","loc":"競売船　左舷","map":"m48.n","actors":"H,392,398 cop,480,354,104 ins,668,362,104 thief,856,366 path,426,304,265,316","cue":["白い手袋を振る","左舷の救命艇から警官の目を引こう。"],"stage":"17.15","history":{"removed":[5,16],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "牛込が応援の警官に伯爵を預け、健の襟をつかむ。", {"talk":false,"focus":"wide"});
    s.say("", "「さあ、今度こそ署までご同行願おう」。", {"talk":false,"focus":"wide"});
    s.say("健", "千景。差し入れはカツ丼がいいなあ", {"talk":true,"focus":"wide"});
    s.say("小糸", "先生、今日の分、これでおしまい？", {"talk":true,"focus":"wide"});
    s.say("千景", "まさか。最後にもう一つ、あるわよ", {"talk":true,"focus":"partner"});
    s.say("", "右舷に青い警察艇。", {"talk":false,"focus":"wide"});
    s.say("", "左舷に赤い救命艇。", {"talk":false,"focus":"wide"});
    s.say("千景", "稽古、覚えてます？ 赤いほう、お願いします", {"talk":true,"focus":"partner"});
    s.say("", "千景が右舷に移動する。", {"talk":false,"focus":"wide"});
    s.say("", "牛込が健を右舷の警察艇へ乗せ、甲板から部下を呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "操縦してきた警官が伯爵の護送を手伝いに上がる。", {"talk":false,"focus":"wide"});
    s.say("", "牛込は中央の甲板から右を向いている。", {"talk":false,"focus":"wide"});
    s.choice("右舷の警察艇には健。左舷の赤い救命艇は空だ。", [["シルクに変装"]]);
    s.move(560, {"move":[["H",198,398,"thief-"]],"focus":"wide","sound":"wood"});
    s.choice("左舷の救命艇から警官の目を引こう。", [["白い手袋を振る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(560, {"move":[["cop",313,357]],"focus":"wide","sound":"wood"});
    s.say("", "警部！ シルクが左舷から逃げます！", {"talk":false,"focus":"wide"});
    s.say("牛込", "そいつは替え玉だ！ わしが本物を乗せたんだぞ！", {"talk":true,"focus":"wide"});
    s.move(560, {"move":[["H",198,398,"H"],["thief",1030,361]],"focus":"wide","sound":"wood"});
    s.choice("七人の拍手", [["変装を解く",null,null]]);
    s.say("", "牛込が胸を張って一礼する。その背後で青い警察艇が離れた。", {"talk":false,"focus":"wide"});
    s.say("牛込", "……おい。誰が出せって言った？", {"talk":true,"focus":"wide"});
    s.say("", "操縦席に千景。", {"talk":false,"focus":"wide"});
    s.say("健", "悪いな警部、今度は俺が盗まれちまった！", {"talk":true,"focus":"wide"});
    s.say("牛込", "わしの船ごと持ってく奴があるかあああ！", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":16,"title":"３号棟・和室","loc":"３号棟　和室","map":"m3","actors":"H,292,369 F-,668,362 gem,480,354,67 o21,386,411,81","cue":["調べる","手袋の飾りの裏に刻印がない"],"stage":"17.16","history":{"removed":[3,11,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "ひなた湯前で牛込が待っている。", {"talk":false,"focus":"wide"});
    s.say("", "船は夜明けに返してあった。燃料も満タンでな。ところであの三百億の石、裏に何て彫ってあったと思う？", {"talk":false,"focus":"wide"});
    s.say("悠介", "……神谷一座？", {"talk":true,"focus":"lead"});
    s.say("牛込", "なんで知っとる！", {"talk":true,"focus":"wide"});
    s.say("", "そこへ番台から「さっきの浴衣の人、裏から出たよ！」。", {"talk":false,"focus":"wide"});
    s.say("", "持ち物の「白い手袋」を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "青い飾りの裏に刻印がない。", {"talk":false,"focus":"wide"});
    s.say("", "３号棟で千景に返すと、千景「だめよ、ちゃんとお貸ししたものを返してくれなきゃ」。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……ご主人が取り替えたんですよね？", {"talk":true,"focus":"lead"});
    s.say("千景", "ええ。よくあんな大勢の前でやるわよねえ", {"talk":true,"focus":"partner"});
    s.say("", "顔絵は笑っている。", {"talk":false,"focus":"wide"});
    s.choice("手袋の飾りの裏に刻印がない", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "千景が青い石を外す。", {"talk":false,"focus":"wide"});
    s.say("", "「これ、主人から」。", {"talk":false,"focus":"wide"});
    s.say("", "封筒には次の予告状。", {"talk":false,"focus":"wide"});
    s.say("", "「来週の土曜日、午後七時から二時間、あなたを頂戴する」。", {"talk":false,"focus":"wide"});
    s.say("", "裏は千景の字。", {"talk":false,"focus":"wide"});
    s.say("", "うちですき焼き。お箸、三人分でいい？", {"talk":false,"focus":"wide"});
    s.say("", "「三人分」なら夫婦と助手で乾杯。", {"talk":false,"focus":"wide"});
    s.say("", "「四人分」なら鍋の向こうで健と牛込が並んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "二人の手首はまた手錠でつながっている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":17,"chapter":17,"title":"二人で過ごす","loc":"稽古のあと","map":"m46","actors":"H,386,411 F-,480,354 ring,574,384,51","date":["指輪はそのままで。……千景さんが好きです","「手品師より私を驚かせてどうするの」千景はあなたの手の中に小さな薔薇を出した。","悠介が客役になり、千景の新しい芸で毎回同じところに驚く。"],"stage":"17.17","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("千景", "指輪を消す手品、見る？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["指輪はそのままで。……千景さんが好きです","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「手品師より私を驚かせてどうするの」千景はあなたの手の中に小さな薔薇を出した。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "悠介が客役になり、千景の新しい芸で毎回同じところに驚く。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  18: {"k":18,"name":"泉","full":"波多野 泉","title":"お母さんを一本ください",shots:[
  Scenario.define({"person":18,"chapter":1,"title":"浄水設備・外庭","loc":"浄水設備　外庭","map":"m80","actors":"H,198,398 F,292,369 F?,668,362 sign,522,349,80 panel,480,154~学校休んでもまだ/怒ってなかった頃のお母さん","cue":["めくる","屋台の注文票の筆跡を調べる"],"stage":"18.1","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("泉", "校門で、航平がこの人に抱きついてて", {"talk":true,"focus":"partner"});
    s.say("", "携帯の写真に、いま外庭を横切った女。", {"talk":false,"focus":"wide"});
    s.say("泉", "あれ、私です。去年の春までの", {"talk":true,"focus":"partner"});
    s.say("", "足跡の先の屋台で注文票をめくる。", {"talk":false,"focus":"wide"});
    s.say("", "「学校休んでもまだ怒ってなかった頃のお母さん」。", {"talk":false,"focus":"wide"});
    s.say("泉", "航平の字だ", {"talk":true,"focus":"partner"});
    s.say("", "足元の土が動く。", {"talk":false,"focus":"wide"});
    s.choice("屋台の注文票の筆跡を調べる", [["めくる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "今の泉に根が巻きつき、足元の土に沈み始める。", {"talk":false,"focus":"wide"});
    s.say("", "隣の客が「なんで二匹いるんだ！」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":2,"title":"屋台の足元","loc":"屋台の足元","map":"A0","actors":"H,292,369 guy,762,397,104 dog?,574,384,85 ring,668,362,47 sign!,412,376,70","cue":["札を抜く","犬の絵の札と地面の首輪を見比べる"],"stage":"18.2","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "客の前には昔飼っていた犬。", {"talk":false,"focus":"wide"});
    s.say("", "すぐ脇の地面から、今の犬の首輪がのぞく。", {"talk":false,"focus":"wide"});
    s.say("", "犬の絵の木札を抜く。", {"talk":false,"focus":"wide"});
    s.say("", "目の前の犬が花びらにほどけ、首輪ごと今の犬が土の上へ戻る。", {"talk":false,"focus":"wide"});
    s.choice("犬の絵の札と地面の首輪を見比べる", [["札を抜く"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "悠介が泉に絡んだ根をつかむ。", {"talk":false,"focus":"wide"});
    s.say("", "根の先をたどると、花壇で二枚の札が重なっている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":3,"title":"花壇・根元","loc":"花壇　根元","map":"m80","actors":"H,198,398 F,292,369 sign,520,377,78 sign,549,357,79","cue":["抜く","重なった木札を一枚だけ抜く"],"route":["花壇の鍵を預かった",["今の航平を迎えに行く",6],["花壇を閉める",4]],"puzzle":["根元で二枚の札が重なっている","去年の母を抜く","五歳の航平を抜く","泉「そっちは抜かないで！」"],"stage":"18.3","history":{"removed":[3,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "上の札は「去年の母」。", {"talk":false,"focus":"wide"});
    s.say("", "下を調べると「五歳の航平 一晩」。", {"talk":false,"focus":"wide"});
    s.say("泉", "そっちは抜かないで！", {"talk":true,"focus":"partner","direction":{"bubble":["F","sweat"]}});
    s.label("ask");
    s.choice("根元で二枚の札が重なっている", [["去年の母を抜く","yes"],["五歳の航平を抜く","no"]], {"solution":0});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "泉「そっちは抜かないで！」", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(790, {"focus":"wide","sound":"wood","move":[["sign",null]],"flash":false});
    s.choice("上の札「去年の母」", [["上だけ抜いて泉を引き上げる",null,null]]);
    s.choice("古い木札　航平　五歳", [["写真を洋に送る",null,null]]);
    s.say("洋", "これ、あいつの五歳の誕生日に作ったやつだ。まだ持ってたのか", {"talk":true,"focus":"wide"});
    s.choice("根の先の木札", [["根を切らずに裏返す",null,null]]);
    s.say("", "「一晩」の下に最近の水曜日の日付が何重にも彫り直してある。泉の字だ。", {"talk":false,"focus":"wide"});
    s.choice("花壇の鍵を預かった", [["今の航平を迎えに行く",6],["花壇を閉める",4]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":4,"title":"校門・放課後","loc":"校門　放課後","map":"m75","actors":"kid2-,386,411,74 F?,668,362 flower,574,384,52 flower,668,304,42","cue":["見送る","花壇を閉めると去年の母が消える"],"stage":"18.4","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "花壇を閉めて鍵を預かる。", {"talk":false,"focus":"wide"});
    s.say("", "校門へ切り替わり、迎えに来ていた去年の母が花びらになる。", {"talk":false,"focus":"wide"});
    s.say("", "航平は一人で帰る。", {"talk":false,"focus":"wide"});
    s.choice("花壇を閉めると去年の母が消える", [["見送る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":5,"title":"翌朝・花壇","loc":"翌朝　花壇","map":"m80","actors":"H,292,369 F-,574,384 o25!,480,354,51","route":["小さな長靴の跡",["鍵を使う",6],["今は離れる",0,"park"]],"stage":"18.5","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "翌朝、花壇に小さな長靴の跡。", {"talk":false,"focus":"wide"});
    s.say("", "鍵で花壇を開ければ次の水曜の便へ進める。", {"talk":false,"focus":"wide"});
    s.choice("小さな長靴の跡", [["鍵を使う",6],["今は離れる",0,"park"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":6,"title":"昇降口","loc":"昇降口","map":"m75","actors":"H,198,398 F,386,411 kid2,574,384,74","cue":["声をかける","今の航平と泉を連れて花壇へ戻る"],"stage":"18.6","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["kid2",682,374]]}});
    s.say("", "泉と校門へ向かう。", {"talk":false,"focus":"wide"});
    s.say("", "昇降口では今の航平が立ち止まり、迎えに来た母の顔を見ている。", {"talk":false,"focus":"wide"});
    s.say("", "航平に声を掛け、二人を連れて花壇へ戻る。", {"talk":false,"focus":"wide"});
    s.choice("二人と花壇に戻った。", [["水曜の午前２時まで待つ",null,null]]);
    s.say("", "札を残した根の下に階段が開く。", {"talk":false,"focus":"wide"});
    s.choice("今の航平と泉を連れて花壇へ戻る", [["声をかける"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",561,383]],"flash":false});
    s.say("", "母子がそろっているのを見せてから地下へ降りる。", {"talk":false,"focus":"wide"});
    s.say("", "遠足の点呼が聞こえてくる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":7,"title":"地中の遠足・午前２時","loc":"地中の遠足　午前２時","map":"m59","actors":"kid2-,104,353,74 H,198,398 F,386,411 J,480,354,74 lil,574,304,74 chef,762,397,104 panel,480,154~帰着予定　＋１時間","stage":"18.7","history":{"removed":[12,16],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "地中の階段を下りると、夜中の二時なのに遠足の列が続いている。", {"talk":false,"focus":"wide"});
    s.say("", "虫を見つけるたびに、五歳の航平が「お母さん」と泉を呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "泉はそのたび、しゃがんで一緒に草をのぞく。", {"talk":false,"focus":"wide","direction":{"gesture":["F","crouch"]}});
    s.say("引率係", "波多野泉さん", {"talk":true,"focus":"wide"});
    s.say("五歳の航平", "はーい！", {"talk":true,"focus":"wide"});
    s.say("", "泉より先に子供が答える。", {"talk":false,"focus":"wide"});
    s.say("", "その下に乗車券の裏面が開く。", {"talk":false,"focus":"wide"});
    s.say("", "お子様のお返事で延長。お申込者ご本人のお返事でお帰り", {"talk":false,"focus":"wide"});
    s.say("", "列の後ろにいる十二歳の航平に話す。", {"talk":false,"focus":"wide"});
    s.say("", "水曜日、お母さんの後、ついて来たんだ。……僕が呼んでも聞こえないくせに、あいつが呼ぶと、", {"talk":false,"focus":"wide"});
    s.say("", "虫だって、何回でも見に行くんだよ", {"talk":false,"focus":"wide"});
    s.say("泉", "五歳のあんたと、一晩だけのつもりだった", {"talk":true,"focus":"partner"});
    s.say("", "注文票をめくる。", {"talk":false,"focus":"wide"});
    s.say("", "迎えの時刻が毎週一時間ずつ早まり、最後の一枚は下校前。", {"talk":false,"focus":"wide"});
    s.say("航平", "玄関でいくら呼んでも、もう聞こえないんだ", {"talk":true,"focus":"kid2"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":8,"title":"申込口","loc":"申込口","map":"m59","actors":"H,198,398 F,292,369 kid2,386,411,74 chef,668,362,104 o21,480,354,74 o21,574,384,74","cue":["話す","母子それぞれの注文票を読む"],"stage":"18.8","history":{"removed":[1,3,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("泉", "それで、去年のお母さんを頼んだの？", {"talk":true,"focus":"partner"});
    s.say("航平", "あの人、五歳の僕のとこに行ったら、もう帰ってこないかもしれないから", {"talk":true,"focus":"kid2"});
    s.say("", "店主が二枚の注文票を並べる。", {"talk":false,"focus":"wide"});
    s.say("", "地上の家に帰るのは洋一人になる。", {"talk":false,"focus":"wide"});
    s.say("", "バスまで行くと空席は一つ。", {"talk":false,"focus":"wide"});
    s.say("", "引率の列には戻れる。", {"talk":false,"focus":"wide"});
    s.choice("母子それぞれの注文票を読む", [["話す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":9,"title":"バス乗り場","loc":"バス乗り場","map":"m32.v","actors":"F,198,398 H,386,411 kid2,480,354,74 o15,292,369,64","route":["空いている席は一つ",["書かずに点呼の列へ戻る",12],["洋の名前で申し込む",10,"father"]],"stage":"18.9","history":{"removed":[3,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "バスの前で洋に電話し、母子それぞれの注文と、帰りの席が足りないことを話す。", {"talk":false,"focus":"wide"});
    s.say("洋", "俺の名前で一本、注文入れてくれないか", {"talk":true,"focus":"wide"});
    s.say("泉", "私がいない水曜、何してたの？", {"talk":true,"focus":"partner"});
    s.say("洋", "お前の分まで弁当こしらえてたよ。あいつ、次は三人で行けるって", {"talk":true,"focus":"wide"});
    s.choice("泉", [["受話器を返してもらう",null,null]]);
    s.say("悠介", "肩代わりの場合、申込者は最後の乗客が降りるまで運転席を離れられません", {"talk":true,"focus":"lead"});
    s.say("洋", "……水曜の弁当、冷蔵庫の下の段だ", {"talk":true,"focus":"wide"});
    s.move(410, {"sound":"snap"});
    s.choice("空いている席は一つ", [["書かずに点呼の列へ戻る",12],["洋の名前で申し込む",10,"father"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":10,"title":"自宅・水曜日","loc":"自宅　水曜日","map":"A3","actors":"F,198,398 kid2,668,362,74 o9,386,411,64 o9,480,354,64 o9,574,384,64","cue":["調べる","弁当は三つ。洋だけが帰ってこない"],"stage":"18.10","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "父の注文を通す。", {"talk":false,"focus":"wide"});
    s.say("", "母子が帰るとちゃぶ台に三人分の弁当が並ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "次の水曜日、洋が帰って来ない。", {"talk":false,"focus":"wide"});
    s.choice("弁当は三つ。洋だけが帰ってこない", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":11,"title":"次の便・運転席","loc":"次の便　運転席","map":"m73.v","actors":"H,198,398 F,292,369 kid2,386,411,74 guy!,574,254,104","cue":["話す","最後の客を降ろして洋を連れ帰る"],"stage":"18.11","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "花壇に落ちた車の鍵を拾い、母子と同じ階段を降りる。", {"talk":false,"focus":"wide"});
    s.say("", "停車中のバスの前へ回ると、運転席に洋がいる。", {"talk":false,"focus":"wide"});
    s.choice("最後の客を降ろして洋を連れ帰る", [["話す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "客が残る間は席を離れられない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":12,"title":"引率の列","loc":"引率の列","map":"m59","actors":"H,292,369 F-,480,354 J,574,384,74 W,668,362 kid2,762,397,74 sign,391,377,77","stage":"18.12","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "引率の列へ戻り、洋が彫った名札を裏返す。", {"talk":false,"focus":"wide"});
    s.say("", "乗車券にあった「お申込者ご本人」を、日付の古い順に呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "泉の名を呼ぶと、また五歳の子が先に「はーい」。", {"talk":false,"focus":"wide"});
    s.say("", "時計の針が動き、席は空かない。", {"talk":false,"focus":"wide"});
    s.say("", "今度は泉のそばへ行く。", {"talk":false,"focus":"wide"});
    s.say("悠介", "波多野泉さん", {"talk":true,"focus":"lead"});
    s.say("", "泉が小さな手を握ったまま「はい」と答える。", {"talk":false,"focus":"wide"});
    s.say("", "つないでいた手がほどけ、バスの座席に一つ、空席の灯りがつく。", {"talk":false,"focus":"wide"});
    s.say("", "ほかの親が道を塞ぐ。", {"talk":false,"focus":"wide"});
    s.say("", "「せめて、うちだけは運動会まで待ってくれ」。", {"talk":false,"focus":"wide"});
    s.say("", "泉は列へ戻り、一人ずつ尋ねる。", {"talk":false,"focus":"wide"});
    s.say("", "今日は何時に、誰が帰ってきますか", {"talk":false,"focus":"wide"});
    s.say("", "今日の夕飯の話をした親が、次に自分の名を呼ばれたとき、自分で返事をする。", {"talk":false,"focus":"wide"});
    s.say("", "そのたびに空席が増える。", {"talk":false,"focus":"wide"});
    s.say("", "最後の札は『去年の母』。", {"talk":false,"focus":"wide"});
    s.say("", "申し込んだのは母親の方ではない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":13,"title":"最後の点呼","loc":"最後の点呼","map":"m32.v","actors":"H,292,369 F-,668,362 kid2,480,354,74 J?,762,397,74 sign,384,387,75","cue":["名前を呼ぶ","十二歳の航平の返事を待つ"],"stage":"18.13","history":{"removed":[1,4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("十二歳の航平の返事を待つ", [["名前を呼ぶ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("悠介", "波多野航平さん", {"talk":true,"focus":"lead"});
    s.say("十二歳の航平", "……はい", {"talk":true,"focus":"wide"});
    s.say("", "泉が二枚の札を折る。", {"talk":false,"focus":"wide"});
    s.jump("fatherYes", "father");
    s.say("", "最後の席が空いた。泉と航平が階段を上がる。地上で洋が二人を待っていた。", {"talk":false,"focus":"wide"});
    s.jump("fatherEnd");
    s.label("fatherYes");
    s.say("", "運転席だけに明かりが残った。", {"talk":false,"focus":"wide"});
    s.choice("最後の一人。", [["運転席の洋を呼ぶ"]]);
    s.say("悠介", "波多野洋さん", {"talk":true,"focus":"lead"});
    s.say("", "返事をした洋が運転席を立つ。今度は三人で階段を上がる。", {"talk":false,"focus":"wide"});
    s.label("fatherEnd");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":14,"title":"翌水曜・玄関","loc":"翌水曜　玄関","map":"m38","actors":"F,386,411 kid2,574,384,74 sign,223,356,76","stage":"18.14","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("航平", "今日、学校行けたよ", {"talk":true,"focus":"kid2"});
    s.say("", "泉がぱっと喜ぶ。", {"talk":false,"focus":"wide"});
    s.say("航平", "うそ。ほらね", {"talk":true,"focus":"kid2"});
    s.say("", "次の水曜日、玄関の台にお試しの札。", {"talk":false,"focus":"wide"});
    s.say("", "泉はその前から動かない。", {"talk":false,"focus":"wide"});
    s.say("", "呼び鈴が鳴り、外から今の航平の声がする。", {"talk":false,"focus":"wide"});
    s.say("", "泉が札を置いたまま玄関まで歩き、自分で戸を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "「おかえり」。", {"talk":false,"focus":"wide"});
    s.say("", "敷居の外に今の航平がいる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":18,"chapter":15,"title":"二人で過ごす","loc":"花壇の帰り道","map":"m80","actors":"H,386,411 F-,480,354","date":["泉、また二人で会おう","「うん」返事の後で、泉はあなたの名前をゆっくり呼び返した。","花名札の横へ虫の絵を掛ける係を二人で引き受ける。"],"stage":"18.15","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("泉", "私、結婚してからずっと名字か奥さんでね。たまには、下の名前で呼んでほしいな", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["泉、また二人で会おう","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「うん」返事の後で、泉はあなたの名前をゆっくり呼び返した。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "花名札の横へ虫の絵を掛ける係を二人で引き受ける。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  19: {"k":19,"name":"律子","full":"大庭 律子","title":"終演後は、家まで送って",shots:[
  Scenario.define({"person":19,"chapter":1,"title":"砂場・宣材写真","loc":"砂場　宣材写真","map":"park","actors":"H,198,398 camera,327,335 star,480,254,104 pic,480,252,154","cue":["撮る","栞の宣材写真"],"stage":"19.1","history":{"removed":[24],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "カメラと三脚の前に栞がいる。", {"talk":false,"focus":"wide"});
    s.say("栞", "すみません。そこ、押してくれません？ 走ってくと絶対、顔がおかしくなる", {"talk":true,"focus":"wide"});
    s.choice("栞の立ち位置を決める", [["掲示板","poster"],["ベンチ","bench"],["すべり台","slide"]]);
    s.label("poster");
    s.move(680, {"focus":"wide","move":[["star",683,326],["pic",683,293]]});
    s.choice("栞がこちらを向いた。", [["撮る"]]);
    s.move(340, {"focus":"wide","flash":true,"sound":"snap"});
    s.say("栞", "あ、私のライブのビラ、一緒に入ってる。", {"talk":true,"focus":"wide"});
    s.jump("print");
    s.label("bench");
    s.move(680, {"focus":"wide","move":[["star",395,326],["pic",395,293]]});
    s.choice("栞がこちらを向いた。", [["撮る"]]);
    s.move(340, {"focus":"wide","flash":true,"sound":"snap"});
    s.say("栞", "写真にこれ、添えてくれる？ 私のライブのビラ。", {"talk":true,"focus":"wide"});
    s.jump("print");
    s.label("slide");
    s.move(680, {"focus":"wide","move":[["star",251,326],["pic",251,293]]});
    s.choice("栞がこちらを向いた。", [["撮る"]]);
    s.move(340, {"focus":"wide","flash":true,"sound":"snap"});
    s.say("栞", "写真にこれ、添えてくれる？ 私のライブのビラ。", {"talk":true,"focus":"wide"});
    s.jump("print");
    s.label("print");
    s.say("", "お礼に一人ご招待。最前列でもいいよ。全員、最前列だから", {"talk":false,"focus":"wide"});
    s.say("悠介", "じゃあ、行ってみます", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":2,"title":"地下ライブハウス","loc":"地下ライブハウス","map":"m49","actors":"B,104,353,120 idol-,292,369,124 guy,480,354,104 W,574,384 demon,762,397,179","cue":["!大口の悪魔/のみこむ/椅子を引く","客の椅子"],"stage":"19.2","history":{"removed":[],"dropped":[12,14,15,17,18]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["demon",762,-60],["B",null],["P",-86,405,"P",111]]}});
    s.say("", "物販机に朝の写真を使った手刷りのビラ。", {"talk":false,"focus":"wide"});
    s.say("", "客席に二人。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が空いた最前列に入ると三人になる。", {"talk":false,"focus":"wide","direction":{"move":[["P",123,400]]}});
    s.say("栞", "ほんとに来た！", {"talk":true,"focus":"wide"});
    s.say("", "短い歌唱のあと、客席中央に黒い穴が開く。", {"talk":false,"focus":"wide"});
    s.say("", "天井から大口の悪魔が降り、人ごと椅子を飲み込もうとする。", {"talk":false,"focus":"wide","direction":{"move":[["demon",762,397]]}});
    s.say("栞", "ごめん、今日来てくれた人、ちょっと後ろに下がって！", {"talk":true,"focus":"wide"});
    s.say("", "マイクを掲げる。", {"talk":false,"focus":"wide"});
    s.say("", "栞が悪魔の前で踏みとどまる。", {"talk":false,"focus":"wide"});
    s.task("seatsLive");
    s.say("", "二人が出口へ走った。", {"talk":false,"focus":"wide","direction":{"move":[["W",587,659],["guy",474,659]]}});
    s.battle({"id":"19.2","foes":[["demon","大口の悪魔",60,7,"のみこむ"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"demon","music":"town","takeDown":true});
    s.say("", "栞が膝をつき、変身が解ける。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":3,"title":"商店街・帰り道","loc":"商店街　帰り道","map":"m0.n","actors":"H,480,354 panel,480,154~同行　栞を背負っている path,546,394,774,332","cue":["→　団地へ","４号棟１０１号室まで歩いて帰る"],"stage":"19.3","history":{"removed":[4,12,15,27,30],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("栞", "駅まで……じゃない。ごめん。きょう、階段も無理だ", {"talk":true,"focus":"wide"});
    s.say("", "家を聞く。", {"talk":false,"focus":"wide"});
    s.say("", "「ひなた団地、４号棟の一階」。", {"talk":false,"focus":"wide"});
    s.say("悠介", "僕、団地の悠介です。よかったら、背中に", {"talk":true,"focus":"lead"});
    s.choice("栞がベンチから立ち上がれない。", [["おぶって帰る",null,null]]);
    s.move(560, {"move":[["idol",null]],"focus":"wide","sound":"wood"});
    s.move(490, {"place":"商店街　栞を背負っている","move":[["J",null]]});
    s.say("", "商店街から団地へ歩く。", {"talk":false,"focus":"wide"});
    s.say("栞", "魔法を使うと、こうなるの。いつも朝になれば歩けるんだけど", {"talk":true,"focus":"wide"});
    s.say("", "玄関の呼び鈴を押す。", {"talk":false,"focus":"wide"});
    s.choice("４号棟１０１号室まで歩いて帰る", [["団地へ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("律子", "栞！", {"talk":true,"focus":"partner"});
    s.say("", "娘を室内へ移す。", {"talk":false,"focus":"wide"});
    s.say("栞", "お母さん、この人、今日のお客さん", {"talk":true,"focus":"wide"});
    s.jump("knownYes", "known");
    s.say("律子", "母の大庭律子です", {"talk":true,"focus":"partner"});
    s.jump("knownEnd");
    s.label("knownYes");
    s.say("律子", "うちの娘、お世話になっちゃって", {"talk":true,"focus":"partner"});
    s.label("knownEnd");
    s.say("律子", "……この子、ひとりで帰ろうとしてました？", {"talk":true,"focus":"partner"});
    s.record("metRitsuko");
    s.say("悠介", "いつもは楽屋で朝まで待つって", {"talk":true,"focus":"lead"});
    s.say("", "律子が娘を見る。", {"talk":false,"focus":"wide"});
    s.say("律子", "いつも？", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":4,"title":"４号棟１０１号室","loc":"４号棟１０１号室","map":"m38.n","actors":"H,292,369 star,480,354,104 F-,668,362","stage":"19.4","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("律子", "栞！", {"talk":true,"focus":"partner","direction":{"bubble":["F","surprise"]}});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":5,"title":"新聞販売店の前","loc":"新聞販売店の前","map":"bld","actors":"H,198,398 star,386,411,104 mic,482,352 F-,668,362 panel,480,154~行き先　商店街/証明写真機","cue":["のぞく","マイクの柄の小窓を調べる"],"stage":"19.5","history":{"removed":[3,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "起きてきた栞は歩ける。", {"talk":false,"focus":"wide"});
    s.say("栞", "昨日、ライブに悪魔が出た。私がやっつけた", {"talk":true,"focus":"wide"});
    s.say("律子", "それで立てなくなったのね", {"talk":true,"focus":"partner"});
    s.say("栞", "……信じるの、早くない？", {"talk":true,"focus":"wide"});
    s.say("", "新しい穴が開くと行き先が一つ出て、現場の音が届く。", {"talk":false,"focus":"wide"});
    s.say("", "今は「商店街・写真機」。", {"talk":false,"focus":"wide"});
    s.say("栞", "放っておいたら、昨日のお客さんみたいな人が出る。私、行くよ", {"talk":true,"focus":"wide"});
    s.move(510, {"focus":"mic","zoom":1.36});
    s.choice("マイクの柄の小窓を調べる", [["のぞく"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("律子", "毎回その体で帰ってくるつもり？", {"talk":true,"focus":"partner"});
    s.say("栞", "だから、お願いしようと思って", {"talk":true,"focus":"wide"});
    s.say("", "栞が悠介に向き直る。", {"talk":false,"focus":"wide"});
    s.say("", "「次も一緒に来てくれませんか。帰りまで」。", {"talk":false,"focus":"wide"});
    s.say("律子", "私が車で迎えに行く。それと、探しておきたいものがあるから、先に行ってて", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":6,"title":"商店街・証明写真機","loc":"商店街　証明写真機","map":"m14","actors":"H,104,353 idol-,198,398,114 gh,574,304,92 gh,762,304,92 gh,574,404,92 gh,762,404,92","cue":["ねらう","四枚組の黒い一枠と同じ位置を選ぶ"],"game":"trial","trial":"photo","stage":"19.6","history":{"removed":[11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "カーテンを開けても中は空。", {"talk":false,"focus":"wide"});
    s.say("", "取り出し口から同じ男の写真が出続ける。", {"talk":false,"focus":"wide"});
    s.say("写真の男", "まだ中にいるよ！", {"talk":true,"focus":"wide"});
    s.say("栞", "それ、捨てないでください！", {"talk":true,"focus":"wide"});
    s.say("", "四枠のうち背景の黒い一枠と同じ位置にいる敵が本物。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"photo","id":"19.6.photo","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "栞が座り込むと律子の車が着く。", {"talk":false,"focus":"wide"});
    s.move(550, {"sound":"engine"});
    s.choice("律子の車", [["栞に水を渡す",null,null]]);
    s.say("律子", "はい。ひと息で飲むと、のど痛いよ", {"talk":true,"focus":"partner"});
    s.say("栞", "……なんで私、終わったあと喉が渇くの知ってるの？", {"talk":true,"focus":"wide"});
    s.say("律子", "歌ったら渇くでしょう", {"talk":true,"focus":"partner"});
    s.say("", "今日はまだ歌っていない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":7,"title":"回送バス","loc":"回送バス","map":"m73.s","actors":"H,292,369 idol-,480,354,108 guy,668,362,104 orb,403,285,27 pin,386,204","cue":["ボタンを押す","最後の客が外へ出るまで封印を待つ"],"game":"trial","trial":"conductor","stage":"19.7","history":{"removed":[12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "扉が開いたのに誰も外に出てこない。", {"talk":false,"focus":"wide"});
    s.say("", "乗り込むと、客が一人降りるたびに反対のドアから元の席へ戻ってくる。", {"talk":false,"focus":"wide"});
    s.say("車掌姿の悪魔", "お降りの方はお知らせください", {"talk":true,"focus":"wide"});
    s.task("trial", {"trial":"conductor","id":"19.7.conductor","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "穴を閉じた途端、マイクに「地下ライブハウス」と表示された。", {"talk":false,"focus":"wide"});
    s.choice("栞は座席から立てない。", [["悠介が通知を見る"]]);
    s.say("", "マイクから店長の声。", {"talk":false,"focus":"wide"});
    s.say("", "栞ちゃん、まだお客さんが中にいる！", {"talk":false,"focus":"wide"});
    s.say("栞", "一晩待ってたら間に合わない。ごめん、また背中、借りていい？", {"talk":true,"focus":"wide"});
    s.say("", "悠介が律子に電話。", {"talk":false,"focus":"wide"});
    s.say("律子", "今、車で向かってる。私が着くまで、二人とも入口で待ってて", {"talk":true,"focus":"partner"});
    s.say("", "バス停の向かいがライブハウス。", {"talk":false,"focus":"wide"});
    s.say("", "栞を背負って入口へ渡る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":8,"title":"声真似の悪魔","loc":"地下ライブハウス","map":"m49.d","actors":"B,104,353,120 idol-,292,369,118 speaker*,574,384,130 demon,762,397,157","cue":["!声真似の悪魔/店長の声/たたかう","スピーカー"],"game":"trial","trial":"soundcheck","stage":"19.8","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "入口で本物の店長が掃除をしている。", {"talk":false,"focus":"wide"});
    s.say("", "「今日は休みだよ」。", {"talk":false,"focus":"wide"});
    s.say("", "それでも舞台の奥から同じ声。", {"talk":false,"focus":"wide"});
    s.say("", "栞ちゃん、まだお客さんが中にいる！", {"talk":false,"focus":"wide"});
    s.say("", "黒い穴が広がり、店長と二人を入口ごと客席へ吸い込む。", {"talk":false,"focus":"wide"});
    s.say("", "栞を椅子に下ろし、店長を非常口から逃がす。", {"talk":false,"focus":"wide"});
    s.say("", "幕の奥に悪魔が立つ。", {"talk":false,"focus":"wide"});
    s.say("", "栞が最後の力で変身。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"soundcheck","id":"19.8.soundcheck","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "栞がマイクを構えた瞬間に変身が解ける。", {"talk":false,"focus":"wide"});
    s.say("悪魔", "次の朝まで待つわけないだろう？", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":9,"title":"舞台の裏","loc":"舞台の裏","map":"m49.d","actors":"H,292,369 hole,646,287,137 mic!,482,363,67","cue":["拾う","栞のマイクで行き先を確かめる"],"stage":"19.9","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "栞が黒い穴に引き込まれた。床にマイクが一本残っている。", {"talk":false,"focus":"wide"});
    s.choice("栞のマイクで行き先を確かめる", [["拾う"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "行き先 舞台の裏", {"talk":false,"focus":"wide"});
    s.say("", "幕をめくっても、そこには壁しかない。階段を駆け下りる足音がした。", {"talk":false,"focus":"wide"});
    s.say("", "楽屋の扉が頭上を通った。", {"talk":false,"focus":"wide"});
    s.choice("裏返った客席", [["壁の時計を確かめる",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":10,"title":"舞台袖","loc":"舞台袖","map":"m46","actors":"H,292,369 F-,668,362 mic,607,327 glow,574,254,83","stage":"19.10","history":{"removed":[1,7,12,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "栞さんが、そこの穴に……", {"talk":true,"focus":"lead"});
    s.say("", "拾ったマイクを渡す。", {"talk":false,"focus":"wide"});
    s.say("", "栞の話を聞いてから、ずっと探してた。今朝ようやく出てきたの", {"talk":false,"focus":"wide"});
    s.say("", "栞と同じ白い光。", {"talk":false,"focus":"wide"});
    s.say("道具", "おかえり、リッちゃん！", {"talk":true,"focus":"wide"});
    s.say("律子", "……ただいま。娘を迎えに行くよ", {"talk":true,"focus":"partner"});
    s.say("律子", "若い頃、私もこれで悪魔を追い回してた", {"talk":true,"focus":"partner"});
    s.say("", "母が幕に穴を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "「私も、使い切ったら歩けなくなる。帰り、二人よ」。", {"talk":false,"focus":"wide"});
    s.say("悠介", "一人ずつでも、連れて帰ります", {"talk":true,"focus":"lead"});
    s.say("律子", "先に栞をお願いね", {"talk":true,"focus":"partner"});
    s.say("", "二人で穴へ入る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":11,"title":"異空間・客席","loc":"異空間　客席","map":"m49.v","actors":"F,104,353 H,292,369 speaker,386,254,87 speaker!,480,254,87 speaker,574,254,87","cue":["答える","初めて来た日の客は何人だった？"],"game":"trial","trial":"ticket","stage":"19.11","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "客席が舞台を取り囲んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "三つのスピーカーが全部、栞の声で「こっち！」。", {"talk":false,"focus":"wide"});
    s.say("", "残る一台を調べると栞「……お客さん、あなたが初めて来た日、お客さん何人いた？」", {"talk":false,"focus":"wide"});
    s.choice("栞「最初の日、何人いた？」", [["三人","right"],["最前列を思い出す","row"]]);
    s.label("row");
    s.choice("半券　初日の最前列", [["三席を数える",null,null]]);
    s.choice("栞に答える", [["三人",null,null]]);
    s.label("right");
    s.task("trial", {"trial":"ticket","id":"19.11.ticket","battleTrial":false});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("栞", "よかった、本物だ。", {"talk":true,"focus":"wide"});
    s.choice("半券と同じ写真を貼った席へ。", [["背もたれを倒す",null,null]]);
    s.say("", "背もたれを倒すと階段が開いた。", {"talk":false,"focus":"wide"});
    s.choice("階段の下に栞がいる。", [["檻の錠を壊す",null,null]]);
    s.choice("階段の下", [["檻の錠を壊して栞を出す",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":12,"title":"奈落・出口","loc":"奈落　出口","map":"m49.red","actors":"B,104,353,120 P,292,369,120 speaker,480,354,83 speaker,762,397,83 demon*,668,362,181","cue":["!幕の悪魔/出口を塞ぐ/封印","幕の悪魔"],"game":"trial","trial":"curtain","stage":"19.12","history":{"removed":[],"dropped":[3]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "スピーカーが二台、栞の声で助けを呼んでいる。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"curtain","id":"19.12.curtain","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "二台の声が途切れた。律子が幕を封じ、三人は元の舞台へ転がり出た。", {"talk":false,"focus":"wide"});
    s.say("", "律子はその場に膝をついた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":13,"title":"楽屋口・午前５時","loc":"楽屋口　午前５時","map":"m47","actors":"H,198,398 star-,386,411,104 F-,574,384","cue":["おぶう","今度は栞が母を背負って帰る"],"stage":"19.13","history":{"removed":[6,10,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "舞台袖で二人に話す。", {"talk":false,"focus":"wide"});
    s.say("", "壁の時計は午前五時。", {"talk":false,"focus":"wide"});
    s.say("", "異空間で一晩が過ぎている。", {"talk":false,"focus":"wide"});
    s.say("", "先に魔力が戻った栞が立ち上がる。", {"talk":false,"focus":"wide"});
    s.say("栞", "私が歩けなかったら、二人もどうやって連れて帰るつもりだったの？", {"talk":true,"focus":"wide"});
    s.say("悠介", "一人ずつって言ったら、お母さんが、先に栞をって", {"talk":true,"focus":"lead"});
    s.say("栞", "じゃあ、二人目は私が", {"talk":true,"focus":"wide"});
    s.say("", "三人で朝の団地を歩く。", {"talk":false,"focus":"wide"});
    s.choice("今度は栞が母を背負って帰る", [["おぶう"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "同行 栞が律子を背負っている", {"talk":false,"focus":"wide"});
    s.say("律子", "昔はね、朝までひとりで待ってた。私も", {"talk":true,"focus":"partner"});
    s.say("栞", "……じゃあ、お母さんも、こうやって帰るの初めてなんだ", {"talk":true,"focus":"wide"});
    s.say("", "客が一人増えている。", {"talk":false,"focus":"wide"});
    s.say("", "律子が最前列で、ちゃんとチケットを買って待っている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":19,"chapter":14,"title":"二人で過ごす","loc":"取材のあと","map":"m42","actors":"H,292,369 F-,574,384 o15,480,354,68","date":["明日も一緒にいたい人です","「それ、私もよ」今度は肩を並べて、明日の取材先を決めた。","栞に掲載料を払った分だけ写真を選び、三人で小さな写真展を開く。"],"stage":"19.14","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("律子", "記者として最後の質問。私のこと、どう思ってる？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["明日も一緒にいたい人です","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「それ、私もよ」今度は肩を並べて、明日の取材先を決めた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "栞に掲載料を払った分だけ写真を選び、三人で小さな写真展を開く。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  20: {"k":20,"name":"紬","full":"西尾 紬","title":"今夜、妻の体をお借りします",shots:[
  Scenario.define({"person":20,"chapter":1,"title":"七番待避所・実演台","loc":"七番待避所　実演台","map":"m54","actors":"H,292,369 F-,668,362 ring,532,348,56 robot,480,354,94","stage":"20.1","history":{"removed":[7,12,21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["F",1030,362]]}});
    s.say("", "係員に案内されて着くと、赤い毛糸が通路を横切っている。", {"talk":false,"focus":"wide"});
    s.say("", "糸の先にいる創に話す。", {"talk":false,"focus":"wide"});
    s.say("創", "三回引いたら、こっちに来てってこと。暗くて何にも見えなくても分かるよ", {"talk":true,"focus":"wide"});
    s.choice("仕切り越しに、創へ合図を送る。", [["三回引く"]]);
    s.say("", "短い音に合わせ、手元の輪が一回ずつ計三回光る。", {"talk":false,"focus":"wide"});
    s.say("", "仕切りの向こうから紬が歩いてくる。", {"talk":false,"focus":"wide","direction":{"move":[["F",671,363]]}});
    s.say("紬", "本当だ。これなら声もいらないね", {"talk":true,"focus":"partner"});
    s.say("紬", "今夜の実演、仕切りの向こうから人を助け出す役は、この子がやります", {"talk":true,"focus":"partner"});
    s.say("", "隣の救助人形に機械の手の印がある。", {"talk":false,"focus":"wide"});
    s.say("", "用務員さんは助けられるほう、お願いできます？", {"talk":false,"focus":"wide"});
    s.say("悠介", "はい。僕でよければ", {"talk":true,"focus":"lead"});
    s.say("", "机に機械の手とオルゴール。", {"talk":false,"focus":"wide"});
    s.say("", "紬が左手で曲をかける。", {"talk":false,"focus":"wide"});
    s.say("", "右手が創の毛糸の結び目をなぞる。", {"talk":false,"focus":"wide"});
    s.say("", "卓上のスピーカーから男の声。", {"talk":false,"focus":"wide"});
    s.say("", "丸、丸、長い輪。……あいつ、こんなの結べるようになったんだ", {"talk":false,"focus":"wide"});
    s.say("", "右に紬の手、左に機械の手。", {"talk":false,"focus":"wide"});
    s.say("", "指輪の絵が右から中央へ出る。", {"talk":false,"focus":"wide"});
    s.say("紬", "取らないで。私、渡すつもりないから", {"talk":true,"focus":"partner"});
    s.say("男", "もうちょっとだけ", {"talk":true,"focus":"wide"});
    s.say("紬", "一曲って約束でしょ", {"talk":true,"focus":"partner"});
    s.task("ring");
    s.say("紬", "落としたのが主人。拾ったのは私です", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":2,"title":"卓上図","loc":"卓上図","map":"m54","actors":"H,198,398 F-,762,397 panel,480,204~章吾　→　紬の右腕/紬　→　機械の手","cue":["確認","右手が動いていた間の接続先を読む"],"stage":"20.2","history":{"removed":[8,11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("指輪を渡す前の記録を再生する。", [["卓上図を調べる",null,null]]);
    s.say("", "章吾 → 紬の右腕 ／ 紬 → 機械の手", {"talk":false,"focus":"wide"});
    s.choice("オルゴールが止まった。", [["接続を戻す",null,null]]);
    s.say("", "紬 → 自分の右腕 ／ 章吾 → 機械の手", {"talk":false,"focus":"wide"});
    s.say("", "機械の手が空になっている。", {"talk":false,"focus":"wide"});
    s.say("", "紬に頼まれ、机の赤いプラグを抜く。", {"talk":false,"focus":"wide"});
    s.say("", "紬に指輪を渡すと右手にはめ直す。", {"talk":false,"focus":"wide"});
    s.say("紬", "あの人ね、この手を貸してる間だけ、触った感じが分かるんです", {"talk":true,"focus":"partner"});
    s.say("", "準備室の扉で「開場まで進める」。", {"talk":false,"focus":"wide"});
    s.choice("右手が動いていた間の接続先を読む", [["確認"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":3,"title":"西の非常口","loc":"西の非常口","map":"m54.s","actors":"H,198,398 J,104,353,74 F,574,384 robot-,480,354,131 robot,668,362,135 robot,574,304,124 path,267,352,70,331","cue":["開ける","客と創を先に逃がす"],"game":"trial","trial":"carry","stage":"20.3","history":{"removed":[7],"dropped":[13]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["robot_2",1060,383],["robot_3",1060,231],["F",399,389],["robot",535,390]]}});
    s.say("", "救助役の人形一体と、赤い糸の張られた仕切りがある。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が仕切りの奥へ入ると、東の搬入口から運搬機が次々に現れる。", {"talk":false,"focus":"wide","direction":{"move":[["robot_2",817,388],["robot_3",684,238]]}});
    s.say("係員", "西尾先生、動かすのはあの一体だけですよね？", {"talk":true,"focus":"wide"});
    s.say("", "先頭の機体から朝の声。", {"talk":false,"focus":"wide"});
    s.say("先頭の運搬機", "紬を迎えに来た。ほかの人は、どいてくれるかな", {"talk":true,"focus":"wide"});
    s.choice("東から運搬機が迫る。客と創を逃がそう。", [["西の非常口を開ける"]]);
    s.say("紬", "創、係の人と先に出て！", {"talk":true,"focus":"partner","direction":{"bubble":["F","sweat"]}});
    s.move(560, {"move":[["J",null],["robot_3",null]],"focus":"wide","sound":"wood"});
    s.say("スピーカーの男", "構うな！", {"talk":true,"focus":"wide"});
    s.say("", "振り上げた腕が、紬を乗せた荷台の手前で止まる。", {"talk":false,"focus":"wide"});
    s.choice("運搬機　解放レバー", [["レバーを引く",null,null]]);
    s.battle({"id":"20.3.carry","foes":[["robot","運搬機Ａ"],["robot","運搬機Ｂ"]],"objective":null,"flags":{}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "係員が避難側から防火扉を閉めた。", {"talk":false,"focus":"wide"});
    s.say("", "無線で「全員、外です。創君はおばあちゃんに引き渡します」", {"talk":false,"focus":"wide"});
    s.choice("防火扉の向こうに創の声がした。", [["回収票を拾う",null,null]]);
    s.say("", "回収対象 西尾紬。損傷許容 ０。搬送先 地下二階・全身接続台。", {"talk":false,"focus":"wide"});
    s.say("紬", "……あの台、捨ててって言ったのに", {"talk":true,"focus":"partner"});
    s.say("", "実演場の救助人形を載せた床が下がる。", {"talk":false,"focus":"wide"});
    s.say("", "操作盤「接続後、自動で実演場へ戻ります」", {"talk":false,"focus":"wide"});
    s.say("紬", "下の研究室に主人がいます。あの人に止めさせます", {"talk":true,"focus":"partner"});
    s.say("", "悠介と北の職員階段を下りる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":4,"title":"西尾研究室・観察窓","loc":"西尾研究室　観察窓","map":"m28","actors":"H,198,398 F,292,369 panel,574,204~全身接続の予約/章吾　→　紬の全身/紬　→　救助人形","cue":["予約を開く","今度は返す時刻が書かれていない"],"stage":"20.4","history":{"removed":[7,21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "窓を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "ガラスの向こうに、脳の浮いた水槽がある。", {"talk":false,"focus":"wide"});
    s.say("", "「生命維持」と「機体送信」のランプが別々に点灯。", {"talk":false,"focus":"wide"});
    s.say("", "「機体送信」のランプが声に合わせて明滅する。", {"talk":false,"focus":"wide"});
    s.say("", "水槽から朝の声。", {"talk":false,"focus":"wide"});
    s.say("", "「紬、来てくれたんだ」。", {"talk":false,"focus":"wide"});
    s.say("紬", "主人です。三年前の事故で、私が助けられたのは、これだけでした", {"talk":true,"focus":"partner"});
    s.say("章吾", "今朝、創の毛糸、触らせてくれたろ。最後の輪っかだけ、ずいぶん大きかったな", {"talk":true,"focus":"wide"});
    s.say("紬", "あそこに、助けてもらう人が指を掛けるの", {"talk":true,"focus":"partner"});
    s.say("章吾", "先週、借りた手であいつの頭を撫でたんだ。そうしたらね、オルゴールが鳴りやんだ。あいつ、", {"talk":true,"focus":"wide"});
    s.say("章吾", "まだこっちに頭くっつけてたのに", {"talk":true,"focus":"wide"});
    s.say("紬", "……今度から一曲で切るの、やめようか", {"talk":true,"focus":"partner"});
    s.say("章吾", "返す時が来るのが、もう嫌なんだ", {"talk":true,"focus":"wide"});
    s.say("", "窓の脇で「全身接続の予約」を開く。", {"talk":false,"focus":"wide"});
    s.say("", "章吾 → 紬の全身 ／ 紬 → 救助人形", {"talk":false,"focus":"wide"});
    s.say("", "終了時刻は空欄。", {"talk":false,"focus":"wide"});
    s.say("", "登録された被験者は開発者の紬一人。", {"talk":false,"focus":"wide"});
    s.say("紬", "私のほう、何に触っても分からなくなるよ", {"talk":true,"focus":"partner"});
    s.say("章吾", "知ってる。三年、僕がそうだったから", {"talk":true,"focus":"wide"});
    s.choice("今度は返す時刻が書かれていない", [["予約を開く"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":5,"title":"組立ライン","loc":"組立ライン","map":"m54.d","actors":"H,198,398 F,292,369 robot!,480,354,145 robot,668,362,138 robot,856,366,130 path,502,294,640,292","cue":["返送","検品台の一台で後続を塞ぐ"],"game":"trial","trial":"assembly","stage":"20.5","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "章吾が窓のシャッターを下ろす。", {"talk":false,"focus":"wide"});
    s.say("紬", "朝のプラグは右腕だけ。送信室の赤いのを抜けば、ここの機械が全部止まります", {"talk":true,"focus":"partner"});
    s.say("", "壁の案内図に送信室が点灯。", {"talk":false,"focus":"wide"});
    s.say("", "東の組立室へ入ると、奥の扉の前を機械兵が横切り続けている。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"assembly","id":"20.5.assembly","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "北の赤いプラグを調べる。", {"talk":false,"focus":"wide"});
    s.say("", "鉄蓋が下り、脇の端子に機械の手の印が点く。", {"talk":false,"focus":"wide"});
    s.say("紬", "整備用の手で押さえてる間しか開かないんです。朝の救助人形にも同じ手が……", {"talk":true,"focus":"partner"});
    s.say("", "西の昇降台に朝の救助人形と全身接続台。", {"talk":false,"focus":"wide"});
    s.say("", "紬が人形に近づくと、背後の運搬機が起動。", {"talk":false,"focus":"wide"});
    s.say("", "回収対象、到着", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":6,"title":"昇降台・柵の前","loc":"昇降台　柵の前","map":"m54.v","actors":"H,198,398 F-,762,397 robot,480,354,103 cord,264,323,449,323 o19,386,411,65","cue":["三回引き返す","手元の輪が三回光った。朝、創が教えてくれた合図だ。"],"stage":"20.6","history":{"removed":[14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "運搬機が紬を接続台に載せ、台の柵が悠介の前で閉じる。", {"talk":false,"focus":"wide"});
    s.say("", "スピーカーが切れる。", {"talk":false,"focus":"wide"});
    s.say("", "全身接続中", {"talk":false,"focus":"wide"});
    s.say("", "紬の顔と名前で「……足が、冷たい」。", {"talk":false,"focus":"wide"});
    s.say("", "朝と同じ小窓。", {"talk":false,"focus":"wide"});
    s.say("", "右の手から指輪が落ち、左の人形の手に移る。", {"talk":false,"focus":"wide"});
    s.say("", "小窓を閉じても名前はまだ「紬」。", {"talk":false,"focus":"wide"});
    s.say("", "運搬機ごと昇降台が実演場へ上がり、職員階段に通じる道が空く。", {"talk":false,"focus":"wide"});
    s.say("", "階段を上がった悠介に、台の上から紬の声。", {"talk":false,"focus":"wide"});
    s.say("", "「用務員さん！ そいつに体を取られる！ 早く人形を壊して！」。", {"talk":false,"focus":"wide"});
    s.say("", "仕切りの向こうにいる人形の足元から、悠介のそばまで赤い糸が延びている。", {"talk":false,"focus":"wide"});
    s.say("", "キュッ、キュッ、キュッ。", {"talk":false,"focus":"wide"});
    s.say("", "音に合わせて手元の輪が三度光る。", {"talk":false,"focus":"wide"});
    s.choice("手元の輪が三回光った。朝、創が教えてくれた合図だ。", [["三回引き返す"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["robot",280,365]],"flash":false});
    s.say("", "人形が仕切りを回って悠介の前に来た。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":7,"title":"実演台","loc":"実演台","map":"m54.v","actors":"H,292,369 robot,480,354,104 ring,423,347,43 F-,762,397","cue":["指輪を受け取る","朝と同じ動きで指輪を差し出す人形"],"stage":"20.7","history":{"removed":[4,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "人形が差し出す指輪に「指輪を受け取る」。", {"talk":false,"focus":"wide"});
    s.say("", "左側に朝と同じ機械の手と指輪。", {"talk":false,"focus":"wide"});
    s.say("", "受け取ったところで悠介が人形の方へ向き直る。", {"talk":false,"focus":"wide"});
    s.say("悠介", "……紬さん。今度は、どこにお返しすればいいですか", {"talk":true,"focus":"lead"});
    s.say("", "人形が下降ボタンの前へ歩く。", {"talk":false,"focus":"wide"});
    s.choice("朝と同じ動きで指輪を差し出す人形", [["指輪を受け取る"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "名前の表示が替わる。紬・救助人形 ／ 章吾・紬の体", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":8,"title":"実演場・中央","loc":"実演場　中央","map":"m54.red","actors":"robot,198,398,97 F-,480,354 q20,762,397,120 H,292,369 cord,256,313,696,313","cue":["運搬機を動かす","接続台を砲台と人形の間へ入れる"],"game":"trial","trial":"target","stage":"20.8","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("章吾", "全機、その人形を壊せ！", {"talk":true,"focus":"wide"});
    s.say("", "昇降台の正面に砲台、脇に接続台を積んだ運搬機、東に修理機。", {"talk":false,"focus":"wide"});
    s.say("", "下降ボタンを装甲車が塞ぐ。", {"talk":false,"focus":"wide"});
    s.say("", "砲台は人形を狙う。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"target","id":"20.8.target","battleTrial":false});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("砲台", "回収対象を検知。射撃を中止します", {"talk":true,"focus":"wide"});
    s.say("章吾", "いいから撃て！", {"talk":true,"focus":"wide"});
    s.say("砲台", "先に西尾紬を降ろしてください", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":9,"title":"実演場・修理機","loc":"実演場　修理機","map":"m54","actors":"robot,198,398,93 q19-,386,411,132 q20,668,362,109","cue":["決定","機械の手の端子に接続した"],"game":"trial","trial":"armor","stage":"20.9","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.task("trial", {"trial":"armor","id":"20.9.armor","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":10,"title":"送信室","loc":"送信室","map":"m71","actors":"H,386,411 robot,668,362,98 cord,490,302,685,348 cord,492,305,344,192 orb!,490,306,35","cue":["赤いプラグを抜く","鉄蓋が開いた。操作が悠介に戻る。"],"stage":"20.10","history":{"removed":[8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "接続台を載せた運搬機がレールで昇降台へ戻る。", {"talk":false,"focus":"wide"});
    s.choice("昇降台に運搬機が戻った。", [["悠介を乗せる"]]);
    s.move(560, {"move":[["H",638,274]],"focus":"wide","sound":"wood"});
    s.choice("人形を操作して昇降台を下ろそう。", [["下降ボタンを押す"]]);
    s.move(560, {"move":[["robot",543,350],["H",518,258]],"focus":"wide","sound":"wood"});
    s.choice("鉄蓋はロックされている。", [["機械の手の印を押さえる"]]);
    s.move(560, {"move":[["orb",488,303,"orb!"]],"focus":"wide","sound":"wood"});
    s.choice("鉄蓋が開いた。操作が悠介に戻る。", [["赤いプラグを抜く"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(560, {"move":[["cord",null],["cord_2",null],["orb",null]],"focus":"wide","sound":"wood"});
    s.say("", "赤いプラグを抜くと二本の線が消え、軍団が止まる。", {"talk":false,"focus":"wide"});
    s.say("", "紬が自分の足で接続台を降りる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":11,"title":"水槽の前","loc":"水槽の前","map":"m28","actors":"H,292,369 F-,668,362 ring,480,354,58 panel,480,154~生命維持　作動中/送信　停止","cue":["離れる","緑のランプが点いたままなのを確かめる"],"stage":"20.11","history":{"removed":[2,16],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "紬に話して、指輪を返す。", {"talk":false,"focus":"wide"});
    s.say("紬", "ありがとうございます。これね、借り物なんです", {"talk":true,"focus":"partner"});
    s.say("", "朝と同じ窓で、紬が指輪を裏返す。", {"talk":false,"focus":"wide"});
    s.say("", "「章吾へ 紬」。", {"talk":false,"focus":"wide"});
    s.say("", "朝から右手にはめていたのは夫の結婚指輪だった。", {"talk":false,"focus":"wide"});
    s.say("紬", "私の手じゃ、指の太さまで違うでしょ。せめて指輪の感触ぐらい、自分の手と同じにしてあげたくて", {"talk":true,"focus":"partner"});
    s.say("", "送信が切れて開いた連絡扉から水槽の前へ出る。", {"talk":false,"focus":"wide"});
    s.say("", "紬が水槽の前の受け皿に指輪を置く。", {"talk":false,"focus":"wide"});
    s.say("", "所持品から指輪が消える。", {"talk":false,"focus":"wide"});
    s.say("章吾", "紬。もう一度だけ、手、貸してくれないか", {"talk":true,"focus":"wide"});
    s.say("紬", "いやです", {"talk":true,"focus":"partner"});
    s.say("", "紬が通話を切る。", {"talk":false,"focus":"wide"});
    s.say("", "水槽の生命維持灯は緑のままだ。", {"talk":false,"focus":"wide"});
    s.move(650, {"music":"quiet"});
    s.choice("緑のランプが点いたままなのを確かめる", [["離れる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":12,"title":"４号棟１０２号室","loc":"４号棟１０２号室","map":"flat","actors":"H,198,398 F,386,411 J,574,384,74 o19,480,354,74","cue":["話す","創が抱えていた毛糸の輪を調べる"],"stage":"20.12","history":{"removed":[5,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "手芸室に入ると、創が輪にした毛糸を抱えている。", {"talk":false,"focus":"wide"});
    s.say("創", "お母さん、ちょっと手ぇ貸して", {"talk":true,"focus":"wide"});
    s.say("", "紬の返事がない。", {"talk":false,"focus":"wide"});
    s.say("創", "……自分でやる", {"talk":true,"focus":"wide"});
    s.say("紬", "待って。今、両方あいてる", {"talk":true,"focus":"partner"});
    s.say("", "悠介が椅子を引く。", {"talk":false,"focus":"wide"});
    s.say("", "創が母の両手に毛糸の輪を掛け、端から巻き取っていく。", {"talk":false,"focus":"wide"});
    s.choice("創が抱えていた毛糸の輪を調べる", [["話す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":20,"chapter":13,"title":"二人で過ごす","loc":"手芸室","map":"flat","actors":"H,292,369 F-,574,384 cord,318,326,552,325 o19,480,354,58","date":["もう少し巻いておこう","「じゃあ、もう一玉」紬が鞄から赤い毛糸を取り出した。","創と三人で誰でも触れる案内板を編む。"],"stage":"20.13","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("紬", "ねえ。このまま帰れなくなったら、困る？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["もう少し巻いておこう","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「じゃあ、もう一玉」紬が鞄から赤い毛糸を取り出した。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "創と三人で誰でも触れる案内板を編む。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  21: {"k":21,"name":"渚","full":"深沢 渚","title":"夜明けまでに、あなたを狩る",shots:[
  Scenario.define({"person":21,"chapter":1,"title":"観察窓・整備槽","loc":"観察窓　整備槽","map":"m51","actors":"B,104,353,120 P,292,369,120 mer,668,362,172 ret,503,286,45","cue":["!海伯爵/水で全快/排水弁を開く","排水弁"],"game":"trial","trial":"sea","stage":"21.1","history":{"removed":[5],"dropped":[11]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["mer",1080,304]]}});
    s.say("", "渚の娘の自由研究用に、浄水設備で飼っている魚を撮りに来た。", {"talk":false,"focus":"wide"});
    s.say("", "二人で観察窓を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "深海魚の顔をした燕尾服の男が水の中で一礼する。", {"talk":false,"focus":"wide","direction":{"move":[["mer",819,304]]}});
    s.say("男", "お嬢様のお誕生会に遅れてしまう。ここを開けてくれたまえ", {"talk":true,"focus":"wide"});
    s.say("渚", "開けてあげて。私が仕留めるから", {"talk":true,"focus":"partner"});
    s.say("", "係員を見学通路から出し、隣の整備槽に通じる水門を開く。", {"talk":false,"focus":"wide"});
    s.say("", "魚男が飛び出して追ってくる。", {"talk":false,"focus":"wide","direction":{"move":[["mer",645,393]]}});
    s.say("", "渚が日傘を閉じる。", {"talk":false,"focus":"wide"});
    s.say("", "装備 銀の仕込み槍", {"talk":false,"focus":"wide"});
    s.battle({"id":"21.1.sea","foes":[["mer","海伯爵"]],"objective":"排水弁","flags":{"pearl":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "床に真珠の小箱が残った。", {"talk":false,"focus":"wide"});
    s.say("", "拾うと蓋の裏に蝙蝠の紋。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":2,"title":"ひなた湯前・１３時４２分","loc":"ひなた湯前　１３時４２分","map":"spa.n","actors":"H,329,422 F-,554,409 bat,654,196,106","cue":["電話する","昼なのに夜になった。凪の無事を確かめる"],"route":["先に向かうのは？",["商店街",3],["４号棟の屋上",4]],"stage":"21.2","history":{"removed":[3,11,15],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "時計は13:42。", {"talk":false,"focus":"wide"});
    s.say("", "空は夜で、団地の真上に逆さの城が浮かぶ。", {"talk":false,"focus":"wide"});
    s.say("渚", "……あの城、どうしてこっちへ", {"talk":true,"focus":"partner"});
    s.choice("４号棟２０１号室", [["扉越しに凪の声を確かめる",null,null]]);
    s.say("凪", "ちゃんと鍵、掛けたよ。お父さん、ケーキ取ってくるって", {"talk":true,"focus":"wide"});
    s.say("渚", "まだ。お母さんが戻るまで開けちゃだめよ", {"talk":true,"focus":"partner"});
    s.say("階上の声", "屋上だ、誰か来てくれ！", {"talk":true,"focus":"wide"});
    s.move(490, {"sound":"bell"});
    s.say("商店街の声", "精肉店の前で狼男が暴れてる！", {"talk":true,"focus":"wide"});
    s.choice("昼なのに夜になった。凪の無事を確かめる", [["電話する"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "地図に商店街と４号棟屋上。", {"talk":false,"focus":"wide"});
    s.say("渚", "この箱、あの城の紋が入ってる。まさか、凪に……", {"talk":true,"focus":"partner","direction":{"bubble":["F","fear"]}});
    s.choice("先に向かうのは？", [["商店街",3],["４号棟の屋上",4]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":3,"title":"商店街・精肉店前","loc":"商店街　精肉店前","map":"m0.n","actors":"B,104,353,120 P,292,369,120 wolf,668,362,185 wolf,856,366,78 o14*,480,354,72","cue":["!狼の拳闘王/追加の一撃/ゴングを外す","ゴング"],"route":{"score":5,"default":4},"stage":"21.3","history":{"removed":[],"dropped":[6,8,9,11,12]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "金のベルトを巻いた狼男が、シャッターを殴り続ける。", {"talk":false,"focus":"wide"});
    s.say("", "生肉十キロ、極上のを頼む！ 育ち盛りの娘さんへの土産だ！", {"talk":false,"focus":"wide"});
    s.say("店主", "うちはもう閉めたって！", {"talk":true,"focus":"wide"});
    s.say("", "狼男が路面に四本の杭を打ち、商店街をリングに変える。", {"talk":false,"focus":"wide"});
    s.say("", "攻撃を受けるたびセコンドの小狼がゴングを鳴らし、追加の一撃が来る。", {"talk":false,"focus":"wide"});
    s.battle({"id":"21.3","foes":[["wolf","狼の拳闘王",36,7,"追加の一撃"],["wolf","小狼",36,7,"追加の一撃"]],"excluded":[],"objective":"ゴング"});
    s.move(590, {"focus":"wide","foe":"wolf","music":"town","takeDown":true,"move":[["o14",null]]});
    s.say("", "「肉が駄目ならこいつを」。", {"talk":false,"focus":"wide"});
    s.say("", "店主がシャッターを開ける。", {"talk":false,"focus":"wide"});
    s.record("belt");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":4,"title":"４号棟・物干し場","loc":"４号棟　物干し場","map":"m66.n","actors":"B,104,353,120 P,292,369,120 skel,668,362,159 orb*,552,333,50 o12,762,397,81","cue":["!骸骨楽団/繰り返し演奏/たたかう","心臓"],"game":"trial","trial":"orchestra","route":{"belt":5,"default":3},"stage":"21.4","history":{"removed":[],"dropped":[7]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "空の楽団服が三着、金管楽器を吹いている。", {"talk":false,"focus":"wide"});
    s.say("", "足元の骨が寄り集まるたび骸骨の指揮者が復活する。", {"talk":false,"focus":"wide"});
    s.say("", "階下へ下りる扉には骨のかんぬき。", {"talk":false,"focus":"wide"});
    s.say("", "逃げ遅れた住人が給水塔の陰にいる。", {"talk":false,"focus":"wide"});
    s.say("指揮者", "お嬢様に一曲！ 朝まで何度でも！", {"talk":true,"focus":"wide"});
    s.battle({"id":"21.4.orchestra","foes":[["skel","骸骨楽団"]],"flags":{"score":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "かんぬきが落ち、住人が階段から帰る。", {"talk":false,"focus":"wide"});
    s.say("", "楽譜の包みを調べる。", {"talk":false,"focus":"wide"});
    s.say("", "封蝋の横に真珠の小箱を並べる。", {"talk":false,"focus":"wide"});
    s.record("score");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":5,"title":"２０１号室・寝室の外","loc":"２０１号室　寝室の外","map":"m38.n","actors":"H,292,369 F-,668,362 o25,480,354,66","stage":"21.5","history":{"removed":[14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("凪の電話", "お母さん、はやく。……おなか、すいた", {"talk":true,"focus":"wide"});
    s.choice("銀の結界　傷なし", [["合鍵を使う",null,null]]);
    s.say("", "渚が合鍵を使って玄関を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "父の靴がある。", {"talk":false,"focus":"wide"});
    s.say("", "卓上に真珠の箱と同じ紋の招待状。", {"talk":false,"focus":"wide"});
    s.say("", "「今宵、我が娘、凪の最初の晩餐を祝う」。", {"talk":false,"focus":"wide"});
    s.say("", "皿の上に、手をつけていないケーキ。", {"talk":false,"focus":"wide"});
    s.say("", "居間で凪に話す。", {"talk":false,"focus":"wide"});
    s.say("", "顔絵に牙。", {"talk":false,"focus":"wide"});
    s.say("凪", "お母さん、さっきから、首のところ、すごくいいにおいする", {"talk":true,"focus":"wide"});
    s.say("", "渚が一歩近づくと凪が寝室へ飛び込み、母と悠介を居間に残して自分で寝室の扉を閉める。", {"talk":false,"focus":"wide"});
    s.say("凪", "鍵、そっちからも掛けて。私、さっき自分で開けちゃった", {"talk":true,"focus":"wide"});
    s.say("", "施錠すると食卓の下にたまった黒い霧が集まり、浩が食卓の脇に現れる。", {"talk":false,"focus":"wide"});
    s.say("渚", "……あなた、あの子に何を飲ませたの", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":6,"title":"居間・ケーキの前","loc":"居間　ケーキの前","map":"A3.n","actors":"H,198,398 F,292,369 guy,668,362,104 camera,628,346","stage":"21.6","history":{"removed":[8,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("浩", "去年の冬、お前が着替えを取りに帰った、あの十分だよ", {"talk":true,"focus":"vamp"});
    s.say("", "去年の冬 病室", {"talk":false,"focus":"wide"});
    s.say("", "渚が退室し、戸が閉まる。", {"talk":false,"focus":"wide"});
    s.say("医師の声", "朝までもつかどうか……", {"talk":true,"focus":"wide"});
    s.say("", "浩が凪のベッドの横に座る。", {"talk":false,"focus":"wide"});
    s.say("浩", "僕の血を飲ませた", {"talk":true,"focus":"vamp"});
    s.say("", "今の食卓に戻る。", {"talk":false,"focus":"wide"});
    s.say("渚", "人間のまま育てるって、約束したよね", {"talk":true,"focus":"partner"});
    s.say("浩", "守ってたら、今日のケーキ、誰が食べるんだ", {"talk":true,"focus":"vamp"});
    s.say("浩", "去年の冬、朝までもたないって言われた晩だ", {"talk":true,"focus":"vamp"});
    s.say("浩", "夜明けには僕と同じになる。もう二度と、あの病室には戻らなくていい", {"talk":true,"focus":"vamp"});
    s.say("渚", "夜明けか、最初の一口。どっちかが来る前に血を分けた親を討つ。それだけが、あんたの血を抜く方法だよ", {"talk":true,"focus":"partner"});
    s.say("凪", "お父さん、どうやって我慢したの？", {"talk":true,"focus":"wide"});
    s.say("浩", "僕がやめられたのは、大人になってからだ", {"talk":true,"focus":"vamp"});
    s.say("凪", "最初は？", {"talk":true,"focus":"wide"});
    s.move(1010, {"music":"quiet"});
    s.say("", "蝙蝠になり、窓から城へ戻る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":7,"title":"ドラキュラ城・大広間","loc":"ドラキュラ城　大広間","map":"m50","actors":"F,198,398 H,386,411 o4,480,354,79 panel,574,154~夜明けまで　鐘三つ","cue":["調べる","受付簿と招待客の贈り物を照合する"],"puzzle":["受付簿を開いた","招待客の名前と重ねる","部屋番号だけを見る","部屋番号は毎晩変わっている。客の名前はどうだろう。"],"stage":"21.7","history":{"removed":[3,15],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "渚が寝室の外に銀の結界を張る。", {"talk":false,"focus":"wide"});
    s.say("", "招待状を取り、手をつけていないケーキを冷蔵庫にしまう。", {"talk":false,"focus":"wide"});
    s.say("渚", "お母さんが帰るまで、ここで待ってて", {"talk":true,"focus":"partner"});
    s.say("", "屋上で凪から着信。", {"talk":false,"focus":"wide"});
    s.say("凪", "つないだままにしてて", {"talk":true,"focus":"wide"});
    s.say("門番", "招待状を", {"talk":true,"focus":"wide"});
    s.choice("逆さの城", [["食卓から持ち出した招待状を見せる",null,null]]);
    s.say("", "受付簿に三人の名。", {"talk":false,"focus":"wide"});
    s.say("", "「贈り物の届かぬ者は、城主の呼び出しに応じること」。", {"talk":false,"focus":"wide"});
    s.say("", "祝宴の席を三つ調べる。", {"talk":false,"focus":"wide"});
    s.say("", "魚の皿に真珠、拳の紋にベルト、譜面台に楽譜。", {"talk":false,"focus":"wide"});
    s.say("", "土産を置いた席の主は城主戦に現れない。", {"talk":false,"focus":"wide"});
    s.say("", "全部置かずに先へ進んでもよい。", {"talk":false,"focus":"wide"});
    s.label("ask");
    s.choice("受付簿を開いた", [["部屋番号だけを見る","no"],["招待客の名前と重ねる","yes"]], {"solution":1});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "部屋番号は毎晩変わっている。客の名前はどうだろう。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "城の時計に「夜明けまで、鐘三つ」。", {"talk":false,"focus":"wide"});
    s.say("", "歩数やメニューでは進まない。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"banquet","id":"21.7.banquet","battleTrial":false});
    s.battle({"id":"21.7.tower","foes":[["knight","時計塔の番人"]],"flags":{"chimes":1}});
    s.say("", "一つ目の鐘が鳴った。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":8,"title":"時計塔","loc":"時計塔","map":"m50.v","actors":"H,198,398 F,292,369 vbox,480,354 vbox,668,362 vbox,856,366 pin,668,204","cue":["開ける","棺から城主の霧を追い出す"],"game":"trial","trial":"crypt","stage":"21.8","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "螺旋階段の途中に棺が三つ。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"crypt","id":"21.8.crypt","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("渚", "凪、危ないからちょっとこっちの音を切るよ", {"talk":true,"focus":"partner"});
    s.say("", "凪の声だけは届くまま、悠介に携帯を渡す。", {"talk":false,"focus":"wide"});
    s.say("浩", "渚。あの晩、お前が病室に残ってたら、どうした？", {"talk":true,"focus":"vamp"});
    s.say("渚", "……同じこと、したと思うよ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":9,"title":"玉座の間","loc":"玉座の間","map":"m50.red","actors":"B,104,353,120 P,292,369,120 chain,479,160,559,355 ret,520,268,48 vamp,668,362,187","cue":["!城主・浩/最後の鐘/たたかう","玉座の鎖"],"game":"trial","trial":"mist","stage":"21.9","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "浩が玉座の横の鎖に手を伸ばす。", {"talk":false,"focus":"wide"});
    s.battle({"id":"21.9.mist","foes":[["vamp","城主・浩"]],"objective":"玉座の鎖","flags":{"chainCut":true,"chimes":2}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "鎖が落ち、最後の鐘が止まる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":10,"title":"電話がつながったまま、渚の番が","loc":"玉座の間","map":"m50","actors":"F,386,411 vamp,668,362,170 H,198,398","cue":["浩を討つ","つながったままの電話。渚が一歩前へ出た。"],"stage":"21.10","history":{"removed":[1,4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("つながったままの電話。渚が一歩前へ出た。", [["浩を討つ"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",558,379]],"flash":false});
    s.say("浩", "凪が歩けるようになったら、三人で海に行くんだったな。", {"talk":true,"focus":"vamp"});
    s.say("", "玉座に灰とカメラのケースが残った。", {"talk":false,"focus":"wide"});
    s.say("", "悠介がマイクを戻して、渚に電話を返す。", {"talk":false,"focus":"wide"});
    s.say("凪", "お母さん。もう、いいにおい、しないよ。", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":11,"title":"後日・海辺","loc":"後日　海辺","map":"m74","actors":"H,104,353 K,292,369,74 camera,349,321 F-,574,304 pic,574,256,167","cue":["撮る","父のカメラで、今度は母を撮る"],"stage":"21.11","history":{"removed":[5,18],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "玉座の奥に朝日が差し、城の階段が４号棟の屋上につながる。", {"talk":false,"focus":"wide"});
    s.say("", "階段を下りると空から城が消える。", {"talk":false,"focus":"wide"});
    s.say("", "201号室に戻り、結界を外して寝室を解錠。", {"talk":false,"focus":"wide"});
    s.say("凪", "お父さん、帰ってこないの？", {"talk":true,"focus":"wide"});
    s.say("渚", "うん。私が殺した", {"talk":true,"focus":"partner"});
    s.say("", "凪は包丁を置く。", {"talk":false,"focus":"wide"});
    s.say("", "皿は三枚のまま。", {"talk":false,"focus":"wide"});
    s.say("", "後日。", {"talk":false,"focus":"wide"});
    s.say("", "診察を続け、短い外出ができるようになった凪を海へ連れていく。", {"talk":false,"focus":"wide"});
    s.choice("凪にカメラを渡す。最後の一枚は誰が撮った？", [["再生",null,null]]);
    s.say("", "最後の一枚は、誕生日の朝に写った父の顔。", {"talk":false,"focus":"wide"});
    s.say("", "防水ケースを試すため、台所の流しにカメラを沈めて上からのぞいている。", {"talk":false,"focus":"wide"});
    s.say("凪", "お母さん、ここ座って", {"talk":true,"focus":"wide"});
    s.say("", "渚を撮る。", {"talk":false,"focus":"wide"});
    s.say("", "再生すると、左へ送れば父、右へ送れば母。", {"talk":false,"focus":"wide"});
    s.say("", "凪は二枚の間を行ったり来たりする。", {"talk":false,"focus":"wide"});
    s.choice("父のカメラで、今度は母を撮る", [["撮る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":true});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":21,"chapter":12,"title":"二人で過ごす","loc":"海の帰り道","map":"m74.s","actors":"H,386,411 F-,480,354","date":["飲みかけでもよければ交換しよう","「いいの？ 私、本気にするよ」渚は瓶をそっと持ち替えた。","渚と凪の自由研究に使う貝殻を並べ、三人で写真を撮る。"],"stage":"21.12","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("渚", "おんなじ味なのに、あなたのほうがおいしそう", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["飲みかけでもよければ交換しよう","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「いいの？ 私、本気にするよ」渚は瓶をそっと持ち替えた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "渚と凪の自由研究に使う貝殻を並べ、三人で写真を撮る。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  22: {"k":22,"name":"ふみ","full":"根岸 ふみ","title":"貸出期間、懲役十二年",shots:[
  Scenario.define({"person":22,"chapter":1,"title":"図書室・返却台","loc":"図書室　返却台","map":"m43","actors":"H,198,398 F-,668,362 W,762,397 o4,386,411,93 o18,480,354,87","cue":["見比べる","詩集に挟んだ記事の余白に二人の筆跡"],"stage":"22.1","history":{"removed":[9,11,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "図書室で出所した志津が詩集を返す。", {"talk":false,"focus":"wide"});
    s.say("", "「今夜七時、いつもの自販機で、しのに会いたい」。", {"talk":false,"focus":"wide"});
    s.say("", "ふみが宿の鍵を渡し「娘の返事は私が電話します」。", {"talk":false,"focus":"wide"});
    s.say("", "返却台で詩集を開く。", {"talk":false,"focus":"wide"});
    s.say("", "記事には階段から転落した男と、逮捕された志津の名。", {"talk":false,"focus":"wide"});
    s.choice("転落事故の記事が貼ってある。", [["余白を拡大する",null,null]]);
    s.say("", "「私が押した」", {"talk":false,"focus":"wide"});
    s.say("", "次の行は別の筆跡で「分かってる。あの子には言わない」。", {"talk":false,"focus":"wide"});
    s.say("悠介", "上の行、誰が？", {"talk":true,"focus":"lead"});
    s.say("ふみ", "私です。あの人を階段から突き落としたのは、私です", {"talk":true,"focus":"partner"});
    s.choice("詩集に挟んだ記事の余白に二人の筆跡", [["見比べる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "男は娘のしのにつきまとっていた。", {"talk":false,"focus":"wide"});
    s.say("", "志津がなぜ十二年も罪をかぶったのか、本人の所へ戻る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":2,"title":"図書室・窓際","loc":"図書室　窓際","map":"m43.s","actors":"H,198,398 W,480,354 F-,668,362 o21,386,411,92 panel,480,154~来年、七時にいつもの自販機で","cue":["開いてもらう","志津に届いた最後の手紙を読む"],"stage":"22.2","history":{"removed":[2,8,16,19],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["F",1030,362],["panel",480,-140]]}});
    s.say("志津", "私がしのをあいつから引っぺがして、そのあと押したのはふみ。私、見てたもの", {"talk":true,"focus":"wide"});
    s.say("悠介", "それで、どうして自分がやったって……", {"talk":true,"focus":"lead"});
    s.say("志津", "お母さんまでいなくなったら、あの子一人になるでしょ", {"talk":true,"focus":"wide"});
    s.say("悠介", "じゃあ、ふみさんは一度も……", {"talk":true,"focus":"lead","direction":{"bubble":["H","sadness"]}});
    s.say("志津", "一度だけ", {"talk":true,"focus":"wide"});
    s.say("", "面会室のガラス越しに「十二年前 最初の面会」。", {"talk":false,"focus":"wide","direction":{"move":[["F",674,362]]}});
    s.say("ふみ", "私が言う", {"talk":true,"focus":"partner"});
    s.say("志津", "だめ。代わりにお願い。あの日、あの子の誕生日だったでしょう。毎年、手紙ちょうだい。あの子から", {"talk":true,"focus":"wide"});
    s.say("志津", "それで、これ", {"talk":true,"focus":"wide"});
    s.say("", "今の図書室で手紙の束を机に載せる。", {"talk":false,"focus":"wide","direction":{"move":[["F",1040,362]]}});
    s.say("", "志津に封筒を開いてもらう。", {"talk":false,"focus":"wide"});
    s.say("", "受験、初恋、最後は「来年、七時にいつもの自販機ね」。", {"talk":false,"focus":"wide","direction":{"move":[["panel",480,166]]}});
    s.say("", "そこへふみが来る。", {"talk":false,"focus":"wide","direction":{"move":[["F",674,362]]}});
    s.choice("志津に届いた最後の手紙を読む", [["開いてもらう"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("ふみ", "七時になる前に出頭しちゃいたいんです。ついてきて", {"talk":true,"focus":"partner"});
    s.say("", "返事を決める前にしのの机へ行ける。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":3,"title":"しのの机","loc":"しのの机","map":"r0","actors":"H,198,398 school,480,354,104 guy,668,362,104 o4,386,411,82 o21,574,384,81","cue":["開封する","娘が書いた詩と届いた手紙を同じ年で比べる"],"game":"letters","stage":"22.3","history":{"removed":[8,23],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "しのの机には薄い詩集が十二冊。", {"talk":false,"focus":"wide"});
    s.say("", "どの表紙にも日付と「志津ちゃんへ」。", {"talk":false,"focus":"wide"});
    s.say("しの", "毎年、二冊ずつ作ったの。こっちは私の。もう一冊は、お母さんが届けてくれて……", {"talk":true,"focus":"wide"});
    s.choice("一冊目", [["見返しを開く",null,null]]);
    s.say("", "とどいたって。お花のところがすきだって。", {"talk":false,"focus":"wide"});
    s.say("しの", "お母さんが感想を聞いて帰ってくると、ここに書いてたの", {"talk":true,"focus":"wide"});
    s.choice("同じ年の詩", [["花の出てくるページを探す",null,null]]);
    s.say("悠介", "花なんて、どのページにも……", {"talk":true,"focus":"lead"});
    s.say("", "兼人が納戸から未開封の十二通を持ってくる。", {"talk":false,"focus":"wide"});
    s.say("", "しのに封筒を返す。", {"talk":false,"focus":"wide"});
    s.say("", "机の左に詩集の控え、中央に未開封の封筒、右に志津が受け取った手紙。", {"talk":false,"focus":"wide"});
    s.say("", "照合中は時計が進まない。", {"talk":false,"focus":"wide"});
    s.task("letters");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "志津が笑って読み上げた誕生日の献立と同じ年に、しのが書いた一篇を開く。", {"talk":false,"focus":"wide"});
    s.say("", "階段を降りたら お母さんが両手を おなかの前でかくしてた", {"talk":false,"focus":"wide"});
    s.say("悠介", "しのさん、あのとき、そこにいたの？", {"talk":true,"focus":"lead"});
    s.say("しの", "全部見てたよ。最初の誕生日、お母さんの前で読んだの。志津ちゃんが帰ってこないのは私のせいです、", {"talk":true,"focus":"wide"});
    s.say("しの", "ごめんねって。それから毎年、二冊ずつ", {"talk":true,"focus":"wide"});
    s.say("悠介", "封を切らなくても、何が書いてあるか知ってたんですね", {"talk":true,"focus":"lead"});
    s.say("", "未開封の一通と、同じ年の明るい便りをふみの前に並べる。", {"talk":false,"focus":"wide"});
    s.say("ふみ", "私が書きました。しのの字、よく似てたでしょ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":4,"title":"手紙の前","loc":"手紙の前","map":"flat.s","actors":"H,292,369 F-,574,384 o21,480,354,83","stage":"22.4","history":{"removed":[1,3,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("ふみ", "しのが十二年も自分のせいだと思ってるって知ったら、あの人、話しちゃうでしょう", {"talk":true,"focus":"partner"});
    s.say("悠介", "最初に、自分が言うって申し出たんですよね", {"talk":true,"focus":"lead"});
    s.say("ふみ", "……だって、あの人なら絶対止めてくれるじゃないですか", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":5,"title":"図書室・七時前","loc":"図書室　七時前","map":"m43.s","actors":"H,198,398 F,386,411 school,574,384,104","route":["七時まであと五分",["返却印を押す",8],["出頭に付き添う",6]],"stage":"22.5","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("志津", "私がいるって聞いて、無理して来るようなら、呼ばないでね", {"talk":true,"focus":"wide"});
    s.choice("しの", [["七時の待ち合わせを本人に伝える",null,null]]);
    s.choice("七時まであと五分", [["返却印を押す",8],["出頭に付き添う",6]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":6,"title":"自販機・１９時","loc":"自販機　１９時","map":"shop.n","actors":"H,292,369 school,574,384,104 o4,480,354,78","cue":["待つ","しのが詩集を持って来た。志津がいない"],"stage":"22.6","history":{"removed":[8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "同行すると、ふみが宿の連絡先を確かめるために電話すると言う。", {"talk":false,"focus":"wide"});
    s.move(450, {"place":"電話の向こう・志津","focus":"o4","zoom":1.7,"sound":"bell"});
    s.say("ふみの声", "しのは会いたくないそうです", {"place":"電話の向こう・志津"});
    s.move(420, {"focus":"wide"});
    s.say("", "志津が携帯の電源を切る。自販機の下に宿の鍵を置いて角を曲がった。", {"talk":false,"focus":"wide"});
    s.choice("七時　自販機の下の鍵", [["防犯映像で志津の行き先を調べる",null,null]]);
    s.say("", "七時前。志津が角を曲がったところで映像が途切れている。", {"talk":false,"focus":"wide"});
    s.choice("しのが詩集を持って来た。志津がいない", [["待つ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":7,"title":"防犯映像・巻き戻し","loc":"防犯映像　巻き戻し","map":"m55.n","actors":"H,292,369 panel,574,154~１８時台　志津は立ち去った/１９時　しのが到着","cue":["再生","志津が帰るまでの映像を確かめる"],"route":-1,"stage":"22.7","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "後で防犯映像を見ても志津が七時前に立ち去る姿しか映っていない。", {"talk":false,"focus":"wide"});
    s.say("", "次の詩集に宛先はない。", {"talk":false,"focus":"wide"});
    s.choice("志津が帰るまでの映像を確かめる", [["再生"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":8,"title":"返却台・１８時５５分","loc":"返却台　１８時５５分","map":"m43.s","actors":"H,292,369 W,574,384 o4!,480,354,99","cue":["手渡す","返却印を押した本の貸出欄を志津に見せる"],"stage":"22.8","history":{"removed":[3,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "悠介が返却印を押した詩集を志津の手に戻し、貸出欄の最後の一行を指す。", {"talk":false,"focus":"wide"});
    s.say("", "十二年前の「志津」。", {"talk":false,"focus":"wide"});
    s.say("ふみ", "それ、もう返ってきたでしょう", {"talk":true,"focus":"partner"});
    s.choice("返却印を押した本の貸出欄を志津に見せる", [["手渡す"]]);
    s.move(790, {"focus":"wide","sound":"bell","move":[["H",460,397]],"flash":false});
    s.say("", "十八時五十五分、自販機の陰から志津が図書室の窓の中にいるしのに呼びかける。", {"talk":false,"focus":"wide"});
    s.say("", "私が貸したほうの、十二年。あの子が何してたか、聞かせて", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":9,"title":"図書室前・１９時","loc":"図書室前　１９時","map":"shop.n","actors":"H,198,398 W-,386,411 school,574,384,104 o4,480,354,86","cue":["見届ける","しのが自分の手で十二冊を渡す"],"stage":"22.9","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "七時。", {"talk":false,"focus":"wide"});
    s.say("", "しのが十二冊を抱えて出てくる。", {"talk":false,"focus":"wide"});
    s.say("", "今度は自分の手で渡す。", {"talk":false,"focus":"wide"});
    s.say("", "二人で最初の頁を読む。", {"talk":false,"focus":"wide"});
    s.say("", "志津は手紙の束をふみに投げ返す。", {"talk":false,"focus":"wide"});
    s.say("", "ふみが一通目を拾いかけると、やっぱり全部取り上げる。", {"talk":false,"focus":"wide"});
    s.choice("しのが自分の手で十二冊を渡す", [["見届ける"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("志津", "十二回も、代わってよかったって思えたんだよ", {"talk":true,"focus":"wide"});
    s.say("", "ふみは一人で出頭する。", {"talk":false,"focus":"wide"});
    s.say("", "後日、しのと志津で手紙を読み直す。", {"talk":false,"focus":"wide"});
    s.say("", "初恋の所でしのが止める。", {"talk":false,"focus":"wide"});
    s.say("", "それは、ほんと", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":22,"chapter":10,"title":"二人で過ごす","loc":"ふたりの朗読","map":"m43","actors":"H,386,411 F-,480,354 o4,574,384,72","date":["目を見てその一節を読む","「いけないわ。詩人の名前より、あなたの声を覚えてしまう」","二人で図書室に白紙のノートを置き、最初のページには日付だけを書く。"],"stage":"22.10","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("ふみ", "好きな詩を一行ずつ読んでみない？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["目を見てその一節を読む","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「いけないわ。詩人の名前より、あなたの声を覚えてしまう」", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "二人で図書室に白紙のノートを置き、最初のページには日付だけを書く。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  23: {"k":23,"name":"美弥","full":"小暮 美弥","title":"死んだお客様から先にどうぞ",shots:[
  Scenario.define({"person":23,"chapter":1,"title":"旧館・百番の棚","loc":"旧館　百番の棚","map":"m57.n","actors":"H,292,369 F-,668,362 o23!,480,354,87 panel,480,154~右靴　９９個/左靴　　１個","cue":["裏返す","一つだけ残った左靴の名前を読む"],"stage":"23.1","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "閉場後の棚で百番を引く。", {"talk":false,"focus":"wide"});
    s.say("", "右靴が九十九個、左靴は一つ。", {"talk":false,"focus":"wide"});
    s.say("美弥", "これ、私が縫ったとこ。うちの人のだ", {"talk":true,"focus":"partner"});
    s.move(510, {"focus":"o23","zoom":1.36});
    s.choice("一つだけ残った左靴の名前を読む", [["裏返す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "美弥が自宅に電話する。", {"talk":false,"focus":"wide"});
    s.say("実", "右足だけ、やけに冷たくてね", {"talk":true,"focus":"wide"});
    s.say("", "旧館で悠介が左靴を引くと、実「その階段、気をつけて！」", {"talk":false,"focus":"wide"});
    s.say("", "実には見えないはずの旧館の階段が目の前に続く。", {"talk":false,"focus":"wide"});
    s.say("", "靴を棚に戻し、映写室へ上がる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":2,"title":"映写室","loc":"映写室　開業記念映画","map":"m57","actors":"oldm-,347,355,113 D-,549,395,121","layout":"23-17","stage":"layout.23.2","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("開業記念映画", [["客の木札を追う"]]);
    s.choice("一番から九十九番", [["映写機の脇の新聞を読む"]]);
    s.say("", "空襲の晩、裏口が崩落。死者九十九人。生存者は下足番一人。", {"talk":false,"focus":"wide"});
    s.choice("翌朝の写真", [["風呂敷を拡大する"]]);
    s.say("", "身元を確かめるため、左を一つずつ町内へ。右は遺族の引き取りまで当館で預かります。", {"talk":false,"focus":"wide"});
    s.say("美弥", "……それで、右ばっかり", {"talk":true,"focus":"partner"});
    s.choice("映画の百番の棚", [["一コマ送る"]]);
    s.cut({"ms":640,"layout":"23-20","cut":true});
    s.choice("百番の仕事用の草履", [["番台の貼り紙を読む"]]);
    s.say("", "最後のお客様がお帰りになるまで、下足番は持ち場を離れないこと。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":3,"title":"玄関・百番の棚","loc":"旧館・玄関　百番の棚","map":"m57.n","actors":"H,625,390,112 F,489,399,117 oldm,810,363,115","route":["実の左靴",["映写室に戻って二枚の札を調べる",5],["左靴を実に届ける",4,"exchange"]],"layout":"23-29","stage":"layout.23.3","history":{"removed":[4,12,17],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("老人が履いている右靴", [["棚の左靴と見比べる"]]);
    s.choice("同じ型の靴", [["自宅に電話する"]]);
    s.cut({"ms":640,"layout":"23-23","cut":true});
    s.say("美弥", "きのう、避難案内を届けたとき、誰かに会った？", {"talk":true,"focus":"partner"});
    s.say("実", "下足のおじいさん。ちょいと代わってくれませんかって", {"talk":true,"focus":"wide"});
    s.cut({"ms":640,"layout":"23-20","cut":true,"place":"昨晩　旧館","decor":""});
    s.move(740, {"move":[["D",421,324,"D",107]]});
    s.say("実", "百番の草履を履いて、俺が帳場に入ってさ", {"talk":true,"focus":"wide"});
    s.cut({"ms":640,"layout":"23-23","cut":true});
    s.say("実", "ちゃんと家に帰ったのになあ。目ぇ閉じると、まだ靴出してるんだよ", {"talk":true,"focus":"wide"});
    s.say("老人", "奥さん、左のほうを。ご主人、片方じゃお困りでしょう", {"talk":true,"focus":"oldm"});
    s.choice("百番", [["左靴を引く"]]);
    s.say("実", "あれ？ 美弥？", {"talk":true,"focus":"wide"});
    s.choice("百番", [["棚に戻す"]]);
    s.say("美弥", "そっちも返してください。右のほう", {"talk":true,"focus":"partner"});
    s.cut({"ms":640,"layout":"23-29","cut":true});
    s.say("実の声", "美弥、そっちで風鈴、鳴らしてくれないか。さっきもあれで目ぇ覚めたんだ", {"talk":true,"focus":"wide"});
    s.choice("実の左靴", [["映写室に戻って二枚の札を調べる",5],["左靴を実に届ける",4,"exchange"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":4,"title":"翌晩・２０時３０分","loc":"初夜　自宅の玄関","map":"m57.v","actors":"F,315,377 H,183,400","stage":"23.4","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("自宅　玄関", [["風鈴を鳴らす"]]);
    s.move(490, {"sound":"bell"});
    s.say("実", "あ、やっと終わった", {"talk":true,"focus":"wide"});
    s.choice("玄関", [["左靴を置く"]]);
    s.move(490, {"sound":"wood","place":"翌晩　20:30　旧館","move":[["D",525,307,"D?",110]]});
    s.say("美弥", "今、うちで寝たとこなのに", {"talk":true,"focus":"partner"});
    s.choice("自宅に電話する", [["呼び出し音を聞く"]]);
    s.move(490, {"sound":"bell"});
    s.say("美弥", "左靴がない。……濡れた足跡、外へ続いてる", {"talk":true,"focus":"partner"});
    s.choice("旧館", [["映写室へ戻る"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":5,"title":"開業記念映画の続き","loc":"映写室　開業記念映画","map":"new6","actors":"oldm-,397,308,119 D-,542,430,121","route":{"exchange":6,"default":7},"layout":"23-38","stage":"layout.23.5","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("列の最後の男", [["二枚目の札で止める"]]);
    s.say("映画の字幕", "また来月、幅を直しましょう", {"talk":true,"focus":"wide"});
    s.choice("修繕台の引き出し", [["新聞の写真と修繕票を並べる"]]);
    s.cut({"ms":640,"layout":"23-40","cut":true});
    s.say("美弥", "左だけ幅が広い。ここの白い継ぎも……", {"talk":true,"focus":"partner"});
    s.say("美弥", "あの人、あの日、よそのお母さんの靴を履いて、客を置いて逃げたんだ", {"talk":true,"focus":"partner"});
    s.choice("返却簿", [["受取の印がない最後の一行を見る"]]);
    s.say("美弥", "うちの人、あの一足がないから、いつまでも仕事が終わらないんだ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":6,"title":"旧宅・濡れた靴跡","loc":"旧宅　濡れた靴跡","map":"m3.n","actors":"H,170,399 F,368,377 oldm,612,346 o23,703,348,77","route":8,"stage":"23.6","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("濡れた足跡の終点", [["戸を開ける"]]);
    s.say("美弥", "実の靴、両方履いてる。磨いてるのは……あの人のお母さんの靴", {"talk":true,"focus":"partner"});
    s.choice("美弥", [["風鈴を鳴らす"]]);
    s.move(490, {"sound":"bell"});
    s.choice("母の靴", [["老人に付き添って旧館へ戻る"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":7,"title":"旧宅・初夜","loc":"旧宅　初夜","map":"m3","actors":"H,198,398 F,292,369 o23,480,354,86 o18,574,384,78","stage":"23.7","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("新聞の住所", [["旧宅へ向かう"]]);
    s.choice("左右の幅の違う一足", [["修繕票と合わせる"]]);
    s.choice("母の靴", [["旧館の老人に預ける"]]);
    s.say("老人", "あの人たちの後ろに並ぶと、足が動かなくなるんだ", {"talk":true,"focus":"oldm"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":8,"title":"旧館の階段","loc":"旧館の階段","map":"m36.n","actors":"F,212,386 oldm,401,358 guest,656,356","stage":"23.8","history":{"removed":[2,4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.jump("line", "!exchange");
    s.say("老人", "毎晩、ここまでは来られるんです", {"talk":true,"focus":"oldm"});
    s.say("美弥", "じゃ、こっちへ取りに来てもらいましょ", {"talk":true,"focus":"partner"});
    s.label("line");
    s.say("客", "お先にどうぞ", {"talk":true,"focus":"wide"});
    s.choice("美弥", [["風鈴を鳴らす"]]);
    s.move(490, {"sound":"bell"});
    s.jump("awake", "exchange");
    s.say("実の声", "はいよ", {"talk":true,"focus":"wide"});
    s.label("awake");
    s.cut({"ms":640,"layout":"23-57","cut":true});
    s.choice("実", [["一人目の札を受け取る"]]);
    s.choice("下足棚", [["同じ番号の右靴を出す"]]);
    s.choice("左靴と右靴", [["爪先を外にそろえる"]]);
    s.move(490, {"sound":"wood"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":9,"title":"旧館・最後の客","loc":"旧館　下足棚","map":"m57.n","actors":"D,213,354,119 guest,465,386,118 F-,739,404,106","layout":"23-57","route":10,"stage":"layout.23.9","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("実", [["最後の右靴を渡す"]]);
    s.say("客", "母の分も、いいですか", {"talk":true,"focus":"wide"});
    s.move(740, {"move":[["oldm",345,356,"oldm",113]]});
    s.choice("下足番", [["客の後ろへ回る","serve"],["出口へ歩く","door"]]);
    s.label("door");
    s.say("老人", "……まだ、一人、残ってる", {"talk":true,"focus":"oldm"});
    s.choice("出口", [["客の後ろへ戻る"]]);
    s.label("serve");
    s.say("老人", "いつも最後に並んでくださるんです。二足出すのは手間だろうって", {"talk":true,"focus":"oldm"});
    s.choice("開いた鞄", [["修繕靴を渡す"]]);
    s.say("老人", "……お待たせしました", {"talk":true,"focus":"oldm"});
    s.move(740, {"move":[["guest",1011,391]]});
    s.jump("both", "exchange");
    s.choice("百番の棚に左の靴が残っている。", [["実が左靴を取る"]]);
    s.choice("下足番", [["右靴を実に返す"]]);
    s.jump("close");
    s.label("both");
    s.choice("両方の靴", [["脱いで実に返す"]]);
    s.label("close");
    s.move(740, {"move":[["F",1084,427]]});
    s.move(360, {"move":[["D",204,458]]});
    s.move(1190, {"move":[["D",1024,460]]});
    s.choice("下足番", [["空になった棚を閉める"]]);
    s.move(1410, {"move":[["oldm",1024,324]]});
    s.move(920, {"move":[["oldm",null],["F",null],["D",null],["guest",null]],"decor":""});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":10,"title":"翌朝・玄関","loc":"翌朝　玄関","map":"flat","actors":"F,312,355 D,551,351","stage":"23.10","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("翌朝　玄関", [["実の右足、左足を確かめる"]]);
    s.say("実", "……今日は、早く帰るから", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":23,"chapter":11,"title":"二人で過ごす","loc":"風鈴の下","map":"lobby","actors":"H,292,369 F-,574,384 o22,480,154,87","date":["僕は……美弥さんを思い出します","「困った。お互い、夏じゅう忘れられないね」","二人で音の出ないガラス飾りを作り、夫に枕元へ掛けてもらう。"],"stage":"23.11","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("美弥", "あの音がしたら、今度は誰を思い出すと思う？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["僕は……美弥さんを思い出します","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「困った。お互い、夏じゅう忘れられないね」", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "二人で音の出ないガラス飾りを作り、夫に枕元へ掛けてもらう。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  24: {"k":24,"name":"玲子","full":"奥村 玲子","title":"勇者様、お迎えに上がりました",shots:[
  Scenario.define({"person":24,"chapter":1,"title":"４号棟・ダンスサークル","loc":"４号棟　ダンスサークル","map":"hall","actors":"H,292,369 F-,668,362 p5,480,354,117 path,472,342,460,217","cue":["押す","長椅子を壁際に寄せて出口を空ける"],"stage":"24.1","history":{"removed":[2,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "入口で玲子に話す。", {"talk":false,"focus":"wide"});
    s.say("玲子", "用務員さん、そっちの長椅子、端に寄せるの手伝ってもらえる？", {"talk":true,"focus":"partner"});
    s.say("", "富子がレコードを止める。", {"talk":false,"focus":"wide"});
    s.say("玲子", "玲子さん、来週の発表会、また家の用事でお休み？", {"talk":true,"focus":"partner"});
    s.say("", "長椅子を壁際へ押し、出口を空ける。", {"talk":false,"focus":"wide"});
    s.say("玲子", "今度は出られるよ。娘が家の仕事、継いでくれたから", {"talk":true,"focus":"partner"});
    s.say("富子", "じゃ、ずっと練習相手だった私と一曲。約束ね", {"talk":true,"focus":"wide"});
    s.choice("長椅子を壁際に寄せて出口を空ける", [["押す"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "廊下で何か倒れる音。", {"talk":false,"focus":"wide"});
    s.say("", "出口の先に鎧を着てマントを引きずった男がいる。", {"talk":false,"focus":"wide"});
    s.say("", "ふらつきながら階段へ向かう。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":2,"title":"レコード台の前","loc":"レコード台の前","map":"hall","actors":"H,292,369 F-,668,362 knight,198,398,122 o20,480,354,78","cue":["見せる","使者の持ってきた勇者の肖像を玲子に渡す"],"stage":"24.2","history":{"removed":[7,11,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["knight",172,404,"knight",85]]}});
    s.say("", "男の前に回って話す。", {"talk":false,"focus":"wide"});
    s.say("", "「すまない。水を……」。", {"talk":false,"focus":"wide"});
    s.say("", "集会室脇の給水機で水をくみ、男をさっきの長椅子に座らせる。", {"talk":false,"focus":"wide"});
    s.say("", "男が古い肖像を広げる。", {"talk":false,"focus":"wide"});
    s.say("", "剣を持った若い女。", {"talk":false,"focus":"wide"});
    s.say("", "このお方を捜しています。今は、もう少しお年を……", {"talk":false,"focus":"wide"});
    s.say("玲子", "少しって、あんた。これ三十年も前よ", {"talk":true,"focus":"partner"});
    s.say("", "使者が立ち上がる。", {"talk":false,"focus":"wide","direction":{"move":[["knight",173,379,"knight",122]]}});
    s.say("", "勇者レイコ様！ 魔王軍がまた国境を越えました。すでに三つの町が落ちています", {"talk":false,"focus":"wide"});
    s.choice("使者の持ってきた勇者の肖像を玲子に渡す", [["見せる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("玲子", "……王様には、私はもう剣を置いたって伝えて", {"talk":true,"focus":"partner"});
    s.say("", "使者が膝をつく。", {"talk":false,"focus":"wide","direction":{"move":[["knight",173,403,"knight",87]]}});
    s.say("", "富子が毛布を取りに行く。", {"talk":false,"focus":"wide"});
    s.say("", "玲子は一人で鞄から貝殻を二枚取り出して耳に当てる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":3,"title":"中庭・噴水脇","loc":"中庭　噴水脇","map":"m80","actors":"H,292,369 F-,668,362 p10!,480,354,138","cue":["階段を下りる","花壇の下から声が聞こえる"],"stage":"24.3","history":{"removed":[2,4,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "貝殻から「先方が応答しません」。", {"talk":false,"focus":"wide"});
    s.say("玲子", "私が王様に呼ばれて、剣を持ってお城へ行くとね。それだけで、向こうじゃ戦争を始める合図になっちゃうの", {"talk":true,"focus":"partner"});
    s.say("悠介", "あの人、どうやってここまで来たんでしょう", {"talk":true,"focus":"lead"});
    s.say("", "使者に入口を聞くと「そこの噴水の脇です。私が通り抜けたあとも、穴が広がっていました」。", {"talk":false,"focus":"wide"});
    s.say("", "富子に使者を任せ、二人で噴水へ歩く。", {"talk":false,"focus":"wide"});
    s.say("", "花壇の真ん中に下り階段。", {"talk":false,"focus":"wide"});
    s.say("", "普段は何もなかった所に石の廊下が続き、買い物袋と片方の靴が落ちている。", {"talk":false,"focus":"wide"});
    s.say("", "靴と袋を拾うと奥から「助けて！」。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が入ると玲子が続く。", {"talk":false,"focus":"wide"});
    s.choice("花壇の下から声が聞こえる", [["階段を下りる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":4,"title":"異界の洞窟・荷揚げ場","loc":"異界の洞窟　荷揚げ場","map":"m18","actors":"H,198,398 F,292,369 o16,386,411,77 wolf,668,362,132 wolf,762,304,119 path,601,311,429,371","cue":["空箱を落とす","滑車の前から一頭だけ引き離す"],"stage":"24.4","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "跳ね橋が上がったまま。", {"talk":false,"focus":"wide"});
    s.say("", "向こう岸で住人が木箱に隠れ、こちらの岸では魔犬二頭が滑車の前に陣取っている。", {"talk":false,"focus":"wide"});
    s.say("", "手前の荷車を調べて空箱を落とすと、音に釣られて一頭が手前へ走る。", {"talk":false,"focus":"wide"});
    s.choice("滑車の前から一頭だけ引き離す", [["空箱を落とす"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":5,"title":"異界の洞窟・対岸","loc":"異界の洞窟　対岸","map":"m18","actors":"H,292,369 F,386,411 W,668,362 gran,762,397,104 pin,574,204","cue":["滑車を回す","跳ね橋を下ろして住人を帰す"],"stage":"24.5","history":{"removed":[3,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "袋のそばで拾った靴を住人に返し、来た道から地上へ逃がす。", {"talk":false,"focus":"wide"});
    s.say("住人", "こっちへ来たのは私だけ。でも、あっちの穴からもっと大きいのが出てったよ", {"talk":true,"focus":"wide"});
    s.choice("跳ね橋を下ろして住人を帰す", [["滑車を回す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "岩壁の向こうに、見覚えのある長椅子とレコード台が見える。", {"talk":false,"focus":"wide"});
    s.say("玲子", "集会室だ！", {"talk":true,"focus":"partner","direction":{"bubble":["F","idea"]}});
    s.say("", "二つ目の穴が、今度はサークルの真ん中に開いている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":6,"title":"４号棟・集会室","loc":"４号棟　集会室","map":"hall","actors":"H,292,369 blade,397,351 F,480,354 knight*,762,397,145 gran,198,398,90","cue":null,"stage":"24.6","history":{"removed":[7,13],"dropped":[12]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "使者を庇って富子が倒れる。", {"talk":false,"focus":"wide","direction":{"pose":{"gran":"fall"}}});
    s.say("", "レコード台が壊れ、床に富子のダンスシューズが一足落ちている。", {"talk":false,"focus":"wide"});
    s.say("", "一撃を受けても、魔物の甲冑には傷ひとつ付かない。", {"talk":false,"focus":"wide"});
    s.say("使者", "勇者様、剣を！", {"talk":true,"focus":"wide"});
    s.choice("長椅子の下", [["使者の包みを開ける",null,null]]);
    s.say("", "肖像と同じ剣だ。", {"talk":false,"focus":"wide"});
    s.say("玲子", "三十年前に王様に返したのに、持ってきちゃったの？", {"talk":true,"focus":"partner"});
    s.choice("勇者の剣", [["玲子に渡す",null,null]]);
    s.move(620, {"flash":true,"sound":"metal"});
    s.battle({"id":"24.6","foes":[["knight","甲冑の魔物"]]});
    s.say("魔物", "リサ陛下、万歳！", {"talk":true,"focus":"wide"});
    s.move(460, {"focus":"wide","music":"town"});
    s.say("富子", "ごめん、足、ひねったみたい。今度は私がお休みだ", {"talk":true,"focus":"wide"});
    s.say("玲子", "……来週じゃなきゃ駄目ってわけでもないでしょ。待つよ", {"talk":true,"focus":"partner"});
    s.say("", "救護を頼み、使者に向き直る。", {"talk":false,"focus":"wide"});
    s.say("", "行くわ。王様には、私を見つけられなかったって伝えて", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":7,"title":"国境・移動呪文","loc":"国境　移動呪文","map":"m77","actors":"F,198,398 H,386,411 p9,480,354,84","cue":["移動する","先に会っておきたい人がいる"],"game":"homeSpell","stage":"24.7","history":{"removed":[1,3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "ほかにもこっちに通じる穴があるかもしれません。団地のどこに通じてるか、確かめに行かせてください", {"talk":true,"focus":"lead"});
    s.say("玲子", "分かった。こっちへ出る穴を閉じに行こう", {"talk":true,"focus":"partner"});
    s.say("", "使者と三人で洞窟の奥の裂け目を抜ける。", {"talk":false,"focus":"wide"});
    s.say("", "国境の道標に「王都」「魔王城」。", {"talk":false,"focus":"wide"});
    s.say("玲子", "あなたは先にお帰り。私、寄るとこがあるの", {"talk":true,"focus":"partner"});
    s.say("", "移動呪文「ルーラ」の行き先に「王都」「魔王城」「うち」。", {"talk":false,"focus":"wide"});
    s.task("homeSpell");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "ふもとに小さな家が一軒。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":8,"title":"山の家","loc":"山の家","map":"m77.s","actors":"H,292,369 F,574,384 pin,668,204 path,600,312,717,234","cue":["一歩退く","玲子の通り道を空ける"],"stage":"24.8","history":{"removed":[3,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("薪割り台の横", [["戸を調べる",null,null]]);
    s.choice("鍵が掛かっている", [["玲子に話す",null,null]]);
    s.say("玲子", "下がって", {"talk":true,"focus":"partner"});
    s.choice("戸の前", [["一歩退く",null,null]]);
    s.move(550, {"sound":"heavy","flash":true});
    s.move(690, {"sound":"metal"});
    s.say("", "ひげのおっさんが鍋でうどんをゆでている。", {"talk":false,"focus":"wide"});
    s.choice("玲子の通り道を空ける", [["一歩退く"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",123,428]],"flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":9,"title":"山の家・台所","loc":"山の家　台所","map":"m41","actors":"H,198,398 F,292,369 plate,480,354 guy,668,362,104 o21,386,411,72 o21,574,384,71","cue":["読む","娘が送り返した父からの手紙を開く"],"stage":"24.9","history":{"removed":[1,17],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("玲子", "あなた、どういうつもり！？", {"talk":true,"focus":"partner"});
    s.say("男", "……三人前でいいか？", {"talk":true,"focus":"wide"});
    s.say("玲子", "火、止めて！", {"talk":true,"focus":"partner"});
    s.say("", "鍋から湯気が消える。", {"talk":false,"focus":"wide"});
    s.say("", "玲子が悠介に向き直る。", {"talk":false,"focus":"wide"});
    s.say("玲子", "うちの主人。元です", {"talk":true,"focus":"partner"});
    s.say("元", "どうも。元魔王です", {"talk":true,"focus":"wide"});
    s.say("玲子", "改心したって言うから結婚したのよ。あんたならって、あの子も預けて。", {"talk":true,"focus":"partner"});
    s.say("玲子", "なんでうちの娘が人間の国に攻め込んでんのよ！", {"talk":true,"focus":"partner"});
    s.say("元", "継がせたときはちゃんとやっとったんだ。最近じゃ俺が門まで行っても、中に入れてもらえん", {"talk":true,"focus":"wide"});
    s.say("", "食卓の上に城から返ってきた父の手紙が山積み。", {"talk":false,"focus":"wide"});
    s.say("", "封を切って返された、いちばん上の一通を読む。", {"talk":false,"focus":"wide"});
    s.say("", "「お母さんには言わないでおくから、帰ってこい」。", {"talk":false,"focus":"wide"});
    s.say("", "紙を裏返すと、娘の返事が一行。", {"talk":false,"focus":"wide"});
    s.say("", "じゃあ帰らない", {"talk":false,"focus":"wide"});
    s.choice("娘が送り返した父からの手紙を開く", [["読む"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":10,"title":"魔王城への旧道","loc":"魔王城への旧道","map":"m77.n","actors":"H,198,398 F,292,369 knight,574,384,142","stage":"24.10","history":{"removed":[1,4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("悠介", "一緒には、暮らせなかったんですか", {"talk":true,"focus":"lead"});
    s.say("元", "魔王がおらんと魔物どもが暴れる。リサに代わるまで、俺はこっちを離れられんかった", {"talk":true,"focus":"wide"});
    s.say("玲子", "人間のほうも、勇者が魔王と夫婦だって知ったら、", {"talk":true,"focus":"partner"});
    s.say("玲子", "王様は戦争を終わらせた英雄を敵に売ったって言われる。王様を倒せって人と、私を処刑しろって人で、", {"talk":true,"focus":"partner"});
    s.say("玲子", "国が真っ二つよ", {"talk":true,"focus":"partner"});
    s.say("玲子", "だからって、なんで私に言わなかったの", {"talk":true,"focus":"partner"});
    s.say("元", "リサの誕生日も発表会の稽古だって言うから、今年は来んでいいって断って……。あの日から、", {"talk":true,"focus":"wide"});
    s.say("元", "口もきいてくれん", {"talk":true,"focus":"wide"});
    s.say("玲子", "うちの娘が戦争始めてんのに、私が踊ってどうすんの！", {"talk":true,"focus":"partner"});
    s.say("", "元が裏口の魔王の鎧を装備する。", {"talk":false,"focus":"wide"});
    s.say("", "悠介・玲子・元の三人になる。", {"talk":false,"focus":"wide"});
    s.say("元", "玉座は俺が引き取る。あの子を頼めるか", {"talk":true,"focus":"wide"});
    s.say("玲子", "そのつもりよ。まず、あんたも一緒に叱りに行くの", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":11,"title":"魔王城・地下牢","loc":"魔王城　地下牢","map":"m64","actors":"H,292,369 o25,386,411,60 door,482,357 chef,574,384,104 chef,668,362,104 chef,762,397,104","cue":["牢を開ける","三つの町の菓子職人を旧道へ逃がす"],"stage":"24.11","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "旧道を抜けると、地下牢に王国の菓子職人がずらり。", {"talk":false,"focus":"wide"});
    s.say("菓子職人", "姫様のお誕生会の続きを、毎晩やらされてるんです", {"talk":true,"focus":"wide"});
    s.choice("牢番の鍵", [["牢を開ける",null,null]]);
    s.choice("階段の陰", [["職人が全員通り過ぎるまで待つ",null,null]]);
    s.choice("三つの町の菓子職人を旧道へ逃がす", [["牢を開ける"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":12,"title":"魔王城・大食堂","loc":"魔王城　大食堂","map":"m45","actors":"H,292,369 F,104,353 knight,386,411,112 oni,762,397,180 pic,577,156,113 school,574,204,68 pin,574,204","cue":["肖像を外す","肖像を外して元にもう一度命じてもらう"],"stage":"24.12","history":{"removed":[6,12],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "大食堂では料理を運ぶ巨人が階段を塞ぐ。", {"talk":false,"focus":"wide"});
    s.choice("元　階段の巨人", [["下がれ",null,null]]);
    s.say("肖像の声", "パパの言うこと聞いちゃ駄目！", {"talk":true,"focus":"wide"});
    s.choice("悠介", [["壁の肖像を外す",null,null]]);
    s.choice("元", [["もう一度「下がれ」",null,null]]);
    s.choice("肖像を外して元にもう一度命じてもらう", [["肖像を外す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "玉座の間の扉を開く。", {"talk":false,"focus":"wide"});
    s.say("", "娘が二つの世界の地図に旗を立てている。", {"talk":false,"focus":"wide"});
    s.say("リサ", "次、海のある国がいい。あ、それと、この団地ってとこ、まだ取れないの？", {"talk":true,"focus":"wide"});
    s.say("玲子", "取って、どうするつもりだったの", {"talk":true,"focus":"partner"});
    s.say("", "リサが振り向く。", {"talk":false,"focus":"wide"});
    s.say("リサ", "……ママ？", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":13,"title":"魔王城・玉座の間","loc":"魔王城　玉座の間","map":"m53","actors":"B,104,353,120 P,292,369,120 knight-,386,411,133 chain,504,110,526,345 school*,668,362,137 knight,762,397,116","cue":["!魔王リサ/兵がかばう/鎖を下ろす","最後の門"],"stage":"24.13","history":{"removed":[],"dropped":[7,9,10,12,13]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("リサ", "パパ、ママには言わないって言ったじゃん！", {"talk":true,"focus":"wide"});
    s.say("元", "言ってないわい。お前が自分でうちまで攻め込んだんだろうが！", {"talk":true,"focus":"wide"});
    s.say("", "リサは兵がいる間、兵に攻撃を肩代わりさせる。", {"talk":false,"focus":"wide"});
    s.task("gates");
    s.say("元", "退け！", {"talk":true,"focus":"wide"});
    s.say("", "最後の兵がリサの前を離れた。", {"talk":false,"focus":"wide"});
    s.battle({"id":"24.13","foes":[["school","魔王リサ",60,7,"兵がかばう"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"school","music":"town","takeDown":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":14,"title":"魔王城・玉座前","loc":"魔王城　玉座前","map":"m53","actors":"H,198,398 knight-,292,369,132 F,480,354 school,668,362,137 blade,539,355,89","cue":["みね打ち","兵が消えた。玲子の手番"],"stage":"24.14","history":{"removed":[1,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("兵が消えた。玲子の手番", [["みね打ち"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("リサ", "私がちゃんとやればやるほど、ママ、来なくなったじゃん。……ママに叱ってほしかったの", {"talk":true,"focus":"wide"});
    s.say("玲子", "じゃあ、叱るよ。あんた、うちの富子さんの足、どうしてくれんの。三つの町で、", {"talk":true,"focus":"partner"});
    s.say("玲子", "あんたが知らない人にも、あれやったんだよ", {"talk":true,"focus":"partner"});
    s.say("", "団地で富子が倒れたときと同じ、床に落ちたダンスシューズの絵が一度だけ入る。", {"talk":false,"focus":"wide"});
    s.say("", "玉座に戻る。", {"talk":false,"focus":"wide"});
    s.say("", "「……兵隊、まだ向こうにいる」。", {"talk":false,"focus":"wide"});
    s.say("", "リサが玉座から転げ落ちた。冠が床を転がっていく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":15,"title":"振替日・集会室","loc":"振替日　集会室","map":"hall","actors":"H,104,353 F,386,411 gran,574,384,104 school,762,397,104 o15,668,362,62","stage":"24.15","history":{"removed":[8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "リサがもう一度冠をかぶる。", {"talk":false,"focus":"wide"});
    s.say("", "「全軍、帰ってきなさい。連れてきた人は、先に家へ送りなさい」。", {"talk":false,"focus":"wide"});
    s.say("", "三つの町の旗が消え、最後の兵が戻ってから玉座の地図に二つの穴の向こうが映る。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が噴水と集会室を順に選び、リサが両方閉じる。", {"talk":false,"focus":"wide"});
    s.say("", "リサが元に冠をかぶせる。", {"talk":false,"focus":"wide"});
    s.say("元", "わしらが壊したもんは、わしらで直すぞ", {"talk":true,"focus":"wide"});
    s.say("リサ", "私、どこ行けばいいの", {"talk":true,"focus":"wide"});
    s.say("玲子", "うち。部屋は狭いよ", {"talk":true,"focus":"partner"});
    s.say("元", "戸のほうは？", {"talk":true,"focus":"wide"});
    s.say("玲子", "直しといて", {"talk":true,"focus":"partner"});
    s.choice("玲子　ルーラ", [["４号棟前へ戻る",null,null]]);
    s.move(710, {"sound":"bell","flash":true,"place":"４号棟前"});
    s.say("", "後日。", {"talk":false,"focus":"wide"});
    s.say("", "リサが集会室で富子に魔物を送ったのは自分だと話して謝る。", {"talk":false,"focus":"wide"});
    s.say("富子", "じゃあ、そこ座って。私が踊れるようになるまで、あんたがレコード係", {"talk":true,"focus":"wide"});
    s.say("", "発表会の振替日。", {"talk":false,"focus":"wide"});
    s.say("", "母は約束どおり富子と踊る。", {"talk":false,"focus":"wide"});
    s.say("リサ", "ママ、次、私ね", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":24,"chapter":16,"title":"二人で過ごす","loc":"集会室　練習のあと","map":"hall","actors":"H,386,411 F-,480,354","date":["手を取り、ゆっくり踊る","「もう一曲、お願い」音楽が終わったあとも、二人の靴音が続いた。","富子、玲子、リサと初心者教室の長椅子を片づける。帰る前にもう一曲だけ踊る。"],"stage":"24.16","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("玲子", "昔は夫とよく踊ったの。足、踏んじゃうかもしれないわよ", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["手を取り、ゆっくり踊る","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「もう一曲、お願い」音楽が終わったあとも、二人の靴音が続いた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "富子、玲子、リサと初心者教室の長椅子を片づける。帰る前にもう一曲だけ踊る。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  25: {"k":25,"name":"ひかり","full":"南野 ひかり","title":"今夜、用務員が私を振る",shots:[
  Scenario.define({"person":25,"chapter":1,"title":"地下共聴卓・１８時前","loc":"地下共聴卓　１８時前","map":"m55","actors":"H,198,398 F,386,411 w26-,668,362 o25,574,384,57 panel,480,154~巻き戻し　１／３/鍵を拾ったのは雪","cue":["一つ前のカットへ","手と電球の映像も少し前に戻す"],"route":{"loveBefore":2,"friendBefore":3,"default":4},"stage":"25.1","history":{"removed":[11],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.jump("skip", "played");
    s.choice("総集編で再生する、ひかりとの記憶", [["まだ二人で会っていない"],["友人","skip","friendBefore"],["好意を伝えた","skip","loveBefore"]]);
    s.label("skip");
    s.say("", "地下の共聴卓に「今夜の予告」。", {"talk":false,"focus":"wide"});
    s.say("", "鍵を拾う手、ひかりに見える女性の手、顔を上げる悠介。", {"talk":false,"focus":"wide"});
    s.say("", "三つが続くと、ひかりと悠介が向き合っているように見える。", {"talk":false,"focus":"wide"});
    s.say("", "鍵の前に雪の顔。", {"talk":false,"focus":"wide"});
    s.say("", "差し出した手の先に女優の顔。", {"talk":false,"focus":"wide"});
    s.say("", "悠介の視線の先には切れた電球。", {"talk":false,"focus":"wide"});
    s.say("", "三つ目を確かめると帰宅バスの俊から電話。", {"talk":false,"focus":"wide"});
    s.choice("手と電球の映像も少し前に戻す", [["一つ前のカットへ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("俊", "今映ってるところだけでいい。嘘だって言ってくれ", {"talk":true,"focus":"guy"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":2,"title":"総集編・台所","loc":"総集編　台所","map":"u1.past","actors":"H,292,369 F-,668,362","route":5,"stage":"25.2","history":{"removed":[3,6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "好意を伝え合っている時。", {"talk":false,"focus":"wide"});
    s.say("", "二人で過ごした台所が映る。", {"talk":false,"focus":"wide"});
    s.say("ひかり", "好きだよ", {"talk":true,"focus":"partner","direction":{"bubble":["F","heart"]}});
    s.say("俊", "そこの台本、送ってくれないか", {"talk":true,"focus":"guy"});
    s.say("ひかり", "あの日、あなたが帰ってこなかった、うちの台所だよ", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":3,"title":"総集編・廊下","loc":"総集編　友人","map":"new4","actors":"H,306,386,115 F-,665,355,113","route":5,"layout":"25-22","stage":"layout.25.3","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("総集編　友人", [["録画棚を組む二人を見る"]]);
    s.choice("俊が金具を買いに出た時間", [["廊下まで再生する"]]);
    s.cut({"ms":640,"layout":"25-24","cut":true});
    s.move(490, {"sound":"snap"});
    s.say("ひかり", "いつからそこにいたの？", {"talk":true,"focus":"partner"});
    s.say("俊", "……十七分", {"talk":true,"focus":"guy"});
    s.say("ひかり", "時間、聞いてないよ", {"talk":true,"focus":"partner"});
    s.say("俊", "うん。十七分、そこにいた", {"talk":true,"focus":"guy"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":4,"title":"総集編・廊下の角","loc":"総集編　廊下の角","map":"m38.past","actors":"F-,292,369 guy,574,384,104 camera,735,320","stage":"25.4","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "二人で過ごしていない時。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が迷子の件を報告し、角を曲がって帰る。", {"talk":false,"focus":"wide"});
    s.say("", "ひかりは角を見ている。", {"talk":false,"focus":"wide"});
    s.say("", "帰宅した俊が撮影隊に頭を下げる。", {"talk":false,"focus":"wide","direction":{"pose":{"guy":"bow"}}});
    s.say("", "この先は、切ってください", {"talk":false,"focus":"wide"});
    s.say("", "悠介がいなくなった後も撮影が続いていた事実だけを残す。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":5,"title":"帰宅バス","loc":"帰宅バス","map":"m73","actors":"guy,480,354,104 L,292,369,102 L,668,362,99 L,762,304,86 o15,386,411,56","cue":["電話を続ける","俊はバスから降りられない"],"stage":"25.5","history":{"removed":[7,10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "共聴卓で直が映像を止める。", {"talk":false,"focus":"wide"});
    s.say("", "「パパ、ここ、時計がうしろにいく」。", {"talk":false,"focus":"wide"});
    s.say("", "直が「総集編」から「今夜の予告」に戻す。", {"talk":false,"focus":"wide"});
    s.say("", "電話の向こうの俊は、宇宙人に囲まれて動けない帰宅バスの中にいる。", {"talk":false,"focus":"wide"});
    s.say("", "「一日だけ、うちを撮らせたんだ」。", {"talk":false,"focus":"wide"});
    s.say("", "契約書の写真と最初の振込票を送ってくる。", {"talk":false,"focus":"wide"});
    s.choice("俊はバスから降りられない", [["電話を続ける"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("俊", "三人分で、東京に出てきたときの借金も、直の保育料の滞納も、全部払えた", {"talk":true,"focus":"guy"});
    s.say("", "二話目を断ると、放送では切ってもらえたはずの映像が来週の予告に流れた。", {"talk":false,"focus":"wide"});
    s.say("", "次を撮らせると消えた。", {"talk":false,"focus":"wide"});
    s.say("", "三話目も同じだった。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":6,"title":"共聴卓・出演契約","loc":"共聴卓　出演契約","map":"m55","actors":"H,198,398 F,292,369 J,574,384,74 o21,480,354,79 panel,480,154~初めて画面に顔が出た者/一人につき家賃一年分","cue":["次の行を読む","生中継中の客席も出演者に含まれる"],"route":["生中継が始まった",["カメラを外へ向ける",9],["二人で毛糸をほどく",7]],"stage":"25.6","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "契約書の出演料の欄を開く。", {"talk":false,"focus":"wide"});
    s.say("", "初めて画面に顔が出た者、一人につき家賃一年分。生中継中の客席も含む", {"talk":false,"focus":"wide"});
    s.choice("生中継中の客席も出演者に含まれる", [["次の行を読む"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "予告の端で隣家の人が振り向いている。", {"talk":false,"focus":"wide"});
    s.say("", "振込票の出演人数は三人。", {"talk":false,"focus":"wide"});
    s.say("", "俊「振り込みは、最初のそれ一回きりだよ」隣人には一銭も渡っていない。", {"talk":false,"focus":"wide"});
    s.say("直", "お客さんって、あそこにいるのも？", {"talk":true,"focus":"wide"});
    s.say("", "窓の外に、団地を取り囲む何列もの円盤。", {"talk":false,"focus":"wide"});
    s.say("", "監督から着信。", {"talk":false,"focus":"wide"});
    s.say("", "「本物の場面、来週まで預かりましょうか？」。", {"talk":false,"focus":"wide"});
    s.say("", "秒針が逆戻りすれば編集済み。", {"talk":false,"focus":"wide"});
    s.choice("生中継が始まった", [["カメラを外へ向ける",9],["二人で毛糸をほどく",7]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":7,"title":"中継カメラの前","loc":"中継カメラの前","map":"m62","actors":"H,292,369 F-,574,384 clock,441,179 cord,323,323,554,332 o19,480,354,56 camera,759,341","cue":["ほどく","時計の秒針と手首の毛糸を見比べる"],"stage":"25.7","history":{"removed":[4,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "時計の前で二人の手首をつないだ毛糸をほどく。", {"talk":false,"focus":"wide"});
    s.say("", "中継の隅に、拡大した時計と結び目を並べる。", {"talk":false,"focus":"wide"});
    s.say("", "秒針が逆に跳ぶたび、ほどけた毛糸がまた結ばれている。", {"talk":false,"focus":"wide"});
    s.choice("時計の秒針と手首の毛糸を見比べる", [["ほどく"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "観客がやじを飛ばし、秒針と糸が戻らなくなる。", {"talk":false,"focus":"wide"});
    s.say("悠介", "この続き、みんなに見せたい？", {"talk":true,"focus":"lead"});
    s.say("", "二人がカメラに背を向ける。", {"talk":false,"focus":"wide"});
    s.record("privacy");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":8,"title":"翌晩・予告枠","loc":"翌晩　予告枠","map":"m55","actors":"H,198,398 F,292,369 tv,543,188,287,145 guy,574,254,104 W,668,254 panel,480,204~次回予告　隣家の第一話","cue":["確かめる","中継を打ち切った翌日の予告を見る"],"route":14,"stage":"25.8","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "視聴率が下がり撮影隊が去る。", {"talk":false,"focus":"wide"});
    s.say("", "翌晩の予告枠には端に映っていた別の家族の第一話。", {"talk":false,"focus":"wide"});
    s.choice("中継を打ち切った翌日の予告を見る", [["確かめる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":9,"title":"団地前・生中継","loc":"団地前　生中継","map":"m32.n","actors":"H,198,398 F,292,369 camera,399,333 U,646,233,163 L,574,384,83 L,762,397,95","cue":["カメラを向ける","円盤の観客を放送に映す"],"game":"camera","stage":"25.9","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "秒針が進み続けるのを確かめて、中継カメラの向きを上空の円盤へ動かす。", {"talk":false,"focus":"wide"});
    s.task("camera");
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":10,"title":"帰宅バス・乗降口","loc":"帰宅バス　乗降口","map":"m32.n","actors":"H,292,369 F,198,398 L,480,354,105 L,574,384,94 L,668,254,97 L,480,304,87","route":["帰宅バスと監督の車",["乗降口へ戻る",12],["駅へ走る",11]],"stage":"25.10","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "監督が原版の缶を抱えて駅へ走る。", {"talk":false,"focus":"wide"});
    s.say("", "すぐ後ろは俊たちの帰宅バスだ。", {"talk":false,"focus":"wide"});
    s.say("", "扉が開いても住人が一人も降りられない。", {"talk":false,"focus":"wide"});
    s.say("", "駅への道を進めば、まだ監督に追いつける。", {"talk":false,"focus":"wide"});
    s.say("", "乗降口へ引き返せば、住人の通る道を空けられる。", {"talk":false,"focus":"wide"});
    s.choice("帰宅バスと監督の車", [["乗降口へ戻る",12],["駅へ走る",11]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":11,"title":"駅・改札の前","loc":"駅　改札の前","map":"m34.n","actors":"H,292,369 F,198,398 L,668,362,121 can,480,354 panel,480,154~原版　南野家/ほかの缶はない","cue":["受け取る","監督が抱えていた一本のラベルを読む"],"route":14,"stage":"25.11","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "駅まで追う。", {"talk":false,"focus":"wide"});
    s.say("", "改札前の監督に追いついたら、抱えた缶のラベルを確かめる。", {"talk":false,"focus":"wide"});
    s.say("", "ひかり、俊、直の家の分を返してもらう。", {"talk":false,"focus":"wide"});
    s.say("", "ほかの缶がないことを確かめて団地へ引き返す。", {"talk":false,"focus":"wide"});
    s.choice("監督が抱えていた一本のラベルを読む", [["受け取る"]]);
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "この家の原版だけが手元に残る。", {"talk":false,"focus":"wide"});
    s.say("", "撮影所の裏口は教わっていない。", {"talk":false,"focus":"wide"});
    s.say("", "夫婦の玄関へ戻る。", {"talk":false,"focus":"wide"});
    s.record("oneReel");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":12,"title":"乗降口・広場側","loc":"乗降口　広場側","map":"m32.n","actors":"H,292,369 camera,392,328 L,574,384,96 L,762,397,87 guy,198,398,104 path,517,307,713,271","cue":["カメラを振る","観客を広場に誘導して俊を降ろす"],"stage":"25.12","history":{"removed":[3,6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "乗降口へ引き返し、中継カメラをバスから離れた広場へ向ける。", {"talk":false,"focus":"wide"});
    s.say("", "観客がレンズを追って移動する。", {"talk":false,"focus":"wide"});
    s.choice("観客を広場に誘導して俊を降ろす", [["カメラを振る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":true});
    s.say("俊", "あの団地のセット、作ったの、俺だよ", {"talk":true,"focus":"guy"});
    s.say("", "バスの路線図で「撮影所前」を指す。", {"talk":false,"focus":"wide"});
    s.say("", "こっちから見ると、うちの玄関とそっくりだろ。そこ、撮影所の裏口なんだ", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":13,"title":"撮影所・原版棚","loc":"撮影所　原版棚","map":"m37","actors":"H,198,398 F,292,369 guy,668,362,104 gran,762,397,104 can,386,411 can,480,354 can,574,384","cue":["運ぶ","部屋番号を照合し全戸分をバスへ運ぶ"],"stage":"25.13","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "運転手に頼み、撮影された住人たちとバスに乗る。", {"talk":false,"focus":"wide"});
    s.say("", "「撮影所前」で降り、団地そっくりの玄関を逆から開ける。", {"talk":false,"focus":"wide"});
    s.say("", "奥に棟番号と部屋番号を書いた棚が並んでいる。", {"talk":false,"focus":"wide"});
    s.say("", "最初の三人に数えられなかった隣家の缶もある。", {"talk":false,"focus":"wide"});
    s.say("", "住人と分担して全戸分の原版をバスへ運び込む。", {"talk":false,"focus":"wide"});
    s.choice("部屋番号を照合し全戸分をバスへ運ぶ", [["運ぶ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "翌晩、この棟の同じ時間には天気予報が流れる。", {"talk":false,"focus":"wide"});
    s.record("allReels");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":14,"title":"南野家・廊下","loc":"南野家　廊下","map":"m38.n","actors":"H+,386,411","cue":["待つ","扉が開くまで廊下で待つ"],"route":{"loveBefore":15,"friendBefore":16,"default":17},"stage":"25.14","history":{"removed":[2,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "俊がドアノブに手を置いている。", {"talk":false,"focus":"wide"});
    s.say("ひかり", "用務員さん、ちょっと外で待っててくれる？", {"talk":true,"focus":"partner"});
    s.say("", "廊下へ一歩下がる。", {"talk":false,"focus":"wide"});
    s.say("", "夫婦だけが入り、扉が閉まる。", {"talk":false,"focus":"wide"});
    s.say("", "扉を調べても声は聞こえない。", {"talk":false,"focus":"wide"});
    s.choice("扉が開くまで廊下で待つ", [["待つ"]]);
    s.move(460, {"focus":"wide","sound":"metal","flash":false});
    s.say("", "内側から戸が開いた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":15,"title":"玄関・台所を見た場合","loc":"玄関　台所を見た場合","map":"m38.n","actors":"H,292,369 F-,668,362","route":18,"stage":"25.15","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "ひかりが廊下に出てきた。", {"talk":false,"focus":"wide"});
    s.say("ひかり", "私から好きだって言ったこと、俊に話したよ。", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":16,"title":"玄関・録画棚を見た場合","loc":"玄関　録画棚を見た場合","map":"flat","actors":"H,198,398 F,386,411 guy,668,362,104 seat,461,404 seat,587,405 seat!,294,401 pin,292,254","cue":["座る","俊が運んできた三脚目の椅子を調べる"],"route":18,"stage":"25.16","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "ひかりが扉を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "部屋に椅子が二脚見える。", {"talk":false,"focus":"wide"});
    s.say("", "敷居で待つと今度は俊が自分から奥へ引き返す。", {"talk":false,"focus":"wide"});
    s.say("", "椅子をもう一脚持って来て、悠介の前に置く。", {"talk":false,"focus":"wide"});
    s.choice("俊が運んできた三脚目の椅子を調べる", [["座る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":17,"title":"玄関・角を見た場合","loc":"玄関　角を見た場合","map":"m38.n","actors":"H,292,369 F-,668,362 path,346,367,152,373","cue":["←　廊下の角へ","同じ場所まで歩いて帰る"],"stage":"25.17","history":{"removed":[3,5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "ひかりが扉を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "廊下の先に、あの時悠介が曲がった角が見える。", {"talk":false,"focus":"wide"});
    s.say("ひかり", "待っててくれて、ありがとう", {"talk":true,"focus":"partner"});
    s.choice("同じ場所まで歩いて帰る", [["廊下の角へ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":25,"chapter":18,"title":"二人で過ごす","loc":"テレビを消して","map":"flat.n","actors":"H,292,369 F-,574,384 tv,436,175,179,107","date":["今すぐ気持ちを伝えたい","「じゃあ私から。好きだよ」画面には、寄り添う二人が映っていた。","三人で貸出用の録画棚を作る。俊が一段だけ背板を貼り、そこに家族のアルバムをしまう。"],"stage":"25.18","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("ひかり", "私なら最終回まで待てないな。ね、あなたは？", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["今すぐ気持ちを伝えたい","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「じゃあ私から。好きだよ」画面には、寄り添う二人が映っていた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "三人で貸出用の録画棚を作る。俊が一段だけ背板を貼り、そこに家族のアルバムをしまう。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  26: {"k":26,"name":"雪","full":"荒井 雪","title":"抜け忍、娘の店へ行く",shots:[
  Scenario.define({"person":26,"chapter":1,"title":"結の店・防犯映像","loc":"結の店　防犯映像","map":"m55.past","actors":"ninja,292,369,109 red,480,354,118 ninja,668,362,111 gor,856,366,151 o6,104,353,72","cue":["コマ送り","雪に四人の忍びを見分けてもらう"],"stage":"26.1","history":{"removed":[4,12,14,16,21],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["ninja",-75,369],["red",478,-44],["ninja_2",1050,366],["gor",1080,368]]}});
    s.say("", "ゴミ捨て場の保留棚に、鈴のついた開業祝いの包み。", {"talk":false,"focus":"wide"});
    s.say("", "「未開封につき本人確認」の紙が貼ってある。", {"talk":false,"focus":"wide"});
    s.say("", "宛名の「結 錠前店」に線が引かれ、「受取辞退」とある。", {"talk":false,"focus":"wide"});
    s.say("雪", "私が今朝、ここに捨てたの。……まだ持っていかれてなくて、よかった", {"talk":true,"focus":"partner"});
    s.say("", "渡すと雪の電話が鳴る。", {"talk":false,"focus":"wide"});
    s.say("結", "雪さん？ 今、店に……", {"talk":true,"focus":"wide"});
    s.say("", "戸の割れる音で切れる。", {"talk":false,"focus":"wide"});
    s.say("雪", "ここの角です。来てもらえますか", {"talk":true,"focus":"partner"});
    s.say("", "黒装束の三人が結を囲む。", {"talk":false,"focus":"wide","direction":{"move":[["ninja",292,369],["red",480,354],["ninja_2",668,362]]}});
    s.say("", "裏口の戸が枠ごと引き抜かれ、鉢巻きをしたゴリラが結を抱えて出ていく。", {"talk":false,"focus":"wide","direction":{"move":[["gor",856,366]]}});
    s.say("悠介", "……三人と、ゴリラですか", {"talk":true,"focus":"lead"});
    s.say("雪", "四人。あの子、私と同じ師匠に習ったの。いちばん強いよ", {"talk":true,"focus":"partner"});
    s.choice("雪に四人の忍びを見分けてもらう", [["コマ送り"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "残された巻物を開く。", {"talk":false,"focus":"wide"});
    s.say("", "「抜け忍、雪を誅す。日没、山砦にて娘を魔界転生の贄とする」。", {"talk":false,"focus":"wide"});
    s.say("雪", "私を始末するのに、二十年も待ったんだ", {"talk":true,"focus":"partner"});
    s.say("", "悠介が誘拐を通報する。", {"talk":false,"focus":"wide"});
    s.say("", "剛への電話は留守番電話になる。", {"talk":false,"focus":"wide"});
    s.say("", "雪が巻物を閉じる。", {"talk":false,"focus":"wide"});
    s.say("", "「砦へ入る道、一つだけ残ってる」。", {"talk":false,"focus":"wide"});
    s.say("雪", "ここ、両手を使わないと開かないの", {"talk":true,"focus":"partner"});
    s.say("", "古い取っ手を二つ調べる。", {"talk":false,"focus":"wide"});
    s.say("雪", "前に開けたときは、向こうで結が泣いててさ", {"talk":true,"focus":"partner"});
    s.say("", "「二十年前 山砦」。", {"talk":false,"focus":"wide"});
    s.say("", "赤ん坊を抱いた剛が戸の前で立ち止まる。", {"talk":false,"focus":"wide"});
    s.say("", "「雪、開けてくれ。両手がふさがってる」。", {"talk":false,"focus":"wide"});
    s.say("", "現在の岩壁で同じ戸が開く。", {"talk":false,"focus":"wide"});
    s.say("雪", "結が生まれた晩、里があの子を次の忍びにするって迎えに来てね。三人で、ここから逃げたの", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":2,"title":"山砦・北の格子","loc":"山砦　北の格子","map":"m64","actors":"H,198,398 F,292,369 school,574,254,104 door,569,336,140 panel,480,154~外錠　４つ/内錠　結が担当","cue":["調べる","格子の内と外から別々の錠を外す"],"stage":"26.2","history":{"removed":[4,13],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "北の格子を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "奥に結が立つ。", {"talk":false,"focus":"wide"});
    s.say("結", "外に鍵穴いくつあります？", {"talk":true,"focus":"wide"});
    s.say("雪", "四つ", {"talk":true,"focus":"partner"});
    s.say("結", "内側にも一つ。そっちは頼みます", {"talk":true,"focus":"wide"});
    s.say("", "門番の夜叉丸が現れ、外錠の一つを指す。", {"talk":false,"focus":"wide"});
    s.say("夜叉丸", "俺を斬れば一つ開く。残りも同じよ。お前と娘、どっちが先に死ぬかな", {"talk":true,"focus":"wide"});
    s.say("", "雪が錠を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "金具の代わりに夜叉丸の名が彫られている。", {"talk":false,"focus":"wide"});
    s.say("雪", "……命を錠前にしたの。そこまでして私を殺したい？", {"talk":true,"focus":"partner"});
    s.say("", "東の影絵座へ夜叉丸が入る。", {"talk":false,"focus":"wide"});
    s.choice("格子の内と外から別々の錠を外す", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":3,"title":"東・影絵座","loc":"東　影絵座","map":"m65.d","actors":"shade,296,361 B,104,353,120 P,292,369,120 lamp,480,354 ret,480,321,42 red,668,362,152","cue":["!夜叉丸/影縛り/たたかう","行灯"],"game":"trial","trial":"lantern","stage":"26.3","history":{"removed":[2],"dropped":[4]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "障子に黒い人影。", {"talk":false,"focus":"wide"});
    s.say("雪", "影縫いだ。私、あんたを斬っちまう。灯りを消して！", {"talk":true,"focus":"partner"});
    s.battle({"id":"26.3.lantern","foes":[["red","夜叉丸"]],"objective":"行灯","flags":{"locks":1}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "中庭に戻ると一つ目の外錠が落ちている。", {"talk":false,"focus":"wide"});
    s.say("", "東の皿だけに火が入り、夜叉丸の影の印が浮かぶ。", {"talk":false,"focus":"wide"});
    s.say("結", "そっち、何したんですか。奥、火がついた", {"talk":true,"focus":"wide"});
    s.say("", "西の間から同じ顔の男が二人出てくる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":4,"title":"西・合わせ鏡の間","loc":"西　合わせ鏡の間","map":"m65","actors":"B,104,353,120 P,292,369,120 mirror,710,335 ninja-,574,384,139 ninja,762,397,139 lasso,664,374,177,44","cue":["!右近/分裂/仕切りを上げる","仕切り"],"game":"trial","trial":"mirrors","stage":"26.4","history":{"removed":[3],"dropped":[6]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "右の男「お前を斬るのは俺だ」", {"talk":false,"focus":"wide"});
    s.say("", "左の男「どっちの俺だ？」", {"talk":false,"focus":"wide"});
    s.say("雪", "一人だよ。片方さえ生きてりゃ、また二人になる", {"talk":true,"focus":"partner"});
    s.say("", "右近が左右に分かれ、二人で道を塞ぐ。", {"talk":false,"focus":"wide"});
    s.battle({"id":"26.4.mirrors","foes":[["ninja","右近Ａ"],["ninja","右近Ｂ"]],"objective":"仕切り","flags":{"locks":2,"innerOpen":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "二体が一つの亡骸に戻る。", {"talk":false,"focus":"wide"});
    s.say("", "外錠は一つだけ落ち、二つ目が灯る。", {"talk":false,"focus":"wide"});
    s.say("", "結が「こっちは開いた」と内錠を外す。", {"talk":false,"focus":"wide"});
    s.say("", "格子の下を槍の穂が横切り、南の廊下へ引っ込む。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":5,"title":"南・長廊下","loc":"南　長廊下","map":"m3","actors":"H,198,398 F,292,369 hole,707,373,97 path,720,349,257,357 ret,487,351,43","cue":["落とし戸を下ろす","床下の槍が敷居を通る時を狙う"],"game":"trial","trial":"trap","stage":"26.5","history":{"removed":[2],"dropped":[5]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "槍蔵が畳を一枚起こして潜る。", {"talk":false,"focus":"wide"});
    s.say("雪", "この廊下、端と端をつないでる。いくら追っても後ろだよ", {"talk":true,"focus":"partner"});
    s.say("", "両端の床に同じ紋。", {"talk":false,"focus":"wide"});
    s.battle({"id":"26.5.trap","foes":[["ninja","槍蔵"]],"objective":"落とし戸","flags":{"locks":3}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "四つの皿に影、鏡、槍の順で三つの火。", {"talk":false,"focus":"wide"});
    s.say("", "北の皿だけが暗い。", {"talk":false,"focus":"wide"});
    s.say("", "中庭の北門が枠ごと消え、背後に落ちる。", {"talk":false,"focus":"wide"});
    s.say("雪", "大膳。昔は犬小屋がやっとだったのに", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":6,"title":"北・中庭","loc":"北　中庭","map":"m63","actors":"H,198,398 F,292,369 drum,386,411 gor,574,384,179","cue":["太鼓を鳴らす","投げるものを切り替える"],"game":"trial","trial":"drum","stage":"26.6","history":{"removed":[4],"dropped":[7]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "鉢巻きのゴリラが門の上にいる。", {"talk":false,"focus":"wide"});
    s.say("", "「忍法・城投げ 猿飛大膳」。", {"talk":false,"focus":"wide"});
    s.say("", "大膳が太鼓を一つ鳴らす。", {"talk":false,"focus":"wide"});
    s.say("雪", "次は牢を投げる気だ。あいつの太鼓、こっちで鳴らして！", {"talk":true,"focus":"partner","direction":{"bubble":["F","idea"]}});
    s.say("", "悠介は太鼓の隣にいる。", {"talk":false,"focus":"wide"});
    s.battle({"id":"26.6.drum","foes":[["gor","猿飛大膳"]],"objective":"太鼓","flags":{"locks":4}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "大膳が倒れ、最後の外錠が落ちる。", {"talk":false,"focus":"wide","direction":{"pose":{"gor":"fall"}}});
    s.say("", "四つの火が揃う。", {"talk":false,"focus":"wide"});
    s.say("結", "そいつだよ！ 私をあそこへ入れたの", {"talk":true,"focus":"wide"});
    s.say("", "帰り道を塞いでいるのは、夫の剛だ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":7,"title":"牢の前","loc":"牢の前","map":"m63.s","actors":"H,198,398 school,292,369,104 F,480,354 ninja,668,362,144","stage":"26.7","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("結", "これ、格子の内側に貼ってありました", {"talk":true,"focus":"wide"});
    s.say("", "術封じの札を受け取る。", {"talk":false,"focus":"wide"});
    s.say("剛", "御苦労。抜け忍の始末は、頭の俺がつける", {"talk":true,"focus":"guy"});
    s.say("雪", "いつから？", {"talk":true,"focus":"partner"});
    s.say("剛", "先代が死んだ年だ。お前が店を借りてきた年だよ", {"talk":true,"focus":"guy"});
    s.say("雪", "……一緒に、逃げたんだよ。私たち", {"talk":true,"focus":"partner"});
    s.say("剛", "お前の兄貴のうちに結を預けた晩、俺は一人でここへ戻った。結を放っといてくれって、先代に頭を下げに", {"talk":true,"focus":"guy"});
    s.say("雪", "……それで、あんた、夜になると出てったの", {"talk":true,"focus":"partner"});
    s.say("剛", "一仕事するたびに一年、待ってもらえた。先代が死んで俺が頭になった日、真っ先にやったのが、", {"talk":true,"focus":"guy"});
    s.say("剛", "結の名を帳面から消すことだ", {"talk":true,"focus":"guy"});
    s.say("雪", "じゃ、どうして迎えに来なかったの", {"talk":true,"focus":"partner"});
    s.say("剛", "一人足りません、代わりはどこの子にしますかって聞かれてな。俺が一軒指さしたら、", {"talk":true,"focus":"guy"});
    s.say("剛", "その晩のうちに連れてきたよ。……あんなに苦労して逃げたのに、座るとこを一つ替えりゃ、", {"talk":true,"focus":"guy"});
    s.say("剛", "こんなに簡単なんだ", {"talk":true,"focus":"guy"});
    s.say("結", "その子は？", {"talk":true,"focus":"wide"});
    s.say("", "剛は結に答えず、帰り道から一歩も動かない。", {"talk":false,"focus":"wide"});
    s.say("剛", "山ひとつで終わるのが、惜しくなった", {"talk":true,"focus":"guy"});
    s.say("雪", "この子が帰りたいって言っても、あんたが駄目って言ったら、帰れないわけだ", {"talk":true,"focus":"partner"});
    s.say("剛", "そうだ", {"talk":true,"focus":"guy"});
    s.say("雪", "結。帰ろう", {"talk":true,"focus":"partner"});
    s.say("結", "……そこ、通してくれませんよ", {"talk":true,"focus":"wide"});
    s.say("雪", "うん。あんたを抱いて逃げたときも、ここを開けるのは私の役だったんだ", {"talk":true,"focus":"partner"});
    s.say("", "どきな、剛", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":8,"title":"牢前・剛の術","loc":"牢前　剛の術","map":"m64","actors":"F,198,398 door,198,382 school,386,411,104 H,480,354 ninja,762,397,136 o21,574,384,68","cue":["札を貼る","取っ手を引いて雪を戻し、術を封じる"],"game":"trial","trial":"chief","stage":"26.8","history":{"removed":[6],"dropped":[2]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.battle({"id":"26.8.chief","foes":[["ninja","荒井剛"]],"flags":{"chief":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "結が雪の隣に移る。", {"talk":false,"focus":"wide"});
    s.say("剛", "フハハハハ、いけにえはそろった", {"talk":true,"focus":"guy"});
    s.say("雪", "結はここだよ", {"talk":true,"focus":"partner"});
    s.say("剛", "お前、今日、何人斬った？", {"talk":true,"focus":"guy"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":9,"title":"山砦・祭壇","loc":"山砦　祭壇","map":"m63.n","actors":"lamp,235,386 lamp,418,386 lamp,617,386 lamp,799,386 sam,198,304,133 ninja,386,304,126 monk,574,304,128 king,762,304,147","cue":["見届ける","倒した順に火が消え、四人の武人が立つ"],"stage":"26.9","history":{"removed":[4,18],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "火が一つずつ消え、夜叉丸から柳生十兵衛、右近から宮本武蔵、槍蔵から宝蔵院胤舜（ほうぞういん ", {"talk":false,"focus":"wide"});
    s.say("", "いんしゅん）、大膳から織田信長へ、倒れた駒が立ち姿に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "一体替わるたび、その場所だけ名前を出してから次の火を消す。", {"talk":false,"focus":"wide"});
    s.choice("倒した順に火が消え、四人の武人が立つ", [["見届ける"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("剛", "同門に奥義を破られて死んだ忍びが四人。これで魔界転生は成った。さあ、俺のために天下を取れ！", {"talk":true,"focus":"guy"});
    s.say("信長", "猿の体を寄越して、わしに何をしろと？", {"talk":true,"focus":"wide"});
    s.say("", "太鼓が一つ鳴る。", {"talk":false,"focus":"wide"});
    s.say("", "空の牢が剛の上に落ちる。", {"talk":false,"focus":"wide"});
    s.say("", "二打目で剛は牢ごと裏庭へ飛ぶ。", {"talk":false,"focus":"wide"});
    s.choice("番所の地図", [["東　影御殿",null,null]]);
    s.choice("番所の地図", [["西　二天島",null,null]]);
    s.choice("番所の地図", [["南　十文字槍堂",null,null]]);
    s.choice("番所の地図", [["北　安土城",null,null]]);
    s.say("", "裏庭に歩くと、落ちた牢の中で剛がうめいている。", {"talk":false,"focus":"wide"});
    s.say("", "結が腰袋に入っていた南京錠を掛け、鍵を持つ。", {"talk":false,"focus":"wide"});
    s.say("雪", "里で四人全員の術を破れたのは私だけだ。だから結を……", {"talk":true,"focus":"partner"});
    s.say("剛", "お前に四人を討てと頼んだって、引き受けちゃくれんだろう。結を入れときゃ、お前は一つ残らず開ける。", {"talk":true,"focus":"guy"});
    s.say("剛", "昔っからそうだ", {"talk":true,"focus":"guy"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":10,"title":"格子の外","loc":"格子の外","map":"m64","actors":"school-,386,411,104 ninja,668,362,112 door,668,369 o25,480,354,48","stage":"26.10","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "結が牢の前へ戻る。", {"talk":false,"focus":"wide"});
    s.say("剛", "おい、開けてくれ。お父さんだぞ", {"talk":true,"focus":"guy"});
    s.say("結", "うちの店ね。鍵を開けてくれって言われたら、まず、本当にそこに住んでる人かどうか確かめるんです", {"talk":true,"focus":"wide"});
    s.say("剛", "……", {"talk":true,"focus":"guy"});
    s.say("結", "私んち、何番地か言えます？", {"talk":true,"focus":"wide"});
    s.say("", "剛は答えない。結は帳面を閉じ、自分の腰袋にしまった。", {"talk":false,"focus":"wide"});
    s.say("", "山道へ足軽が走っていく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":11,"title":"中庭・番所","loc":"中庭　番所","map":"m63","actors":"H,198,398 F,292,369 school,574,384,104 p9,480,354,117","cue":["地図を開く","柵を下ろしたら四つの入口を確かめる"],"game":"forts","stage":"26.11","history":{"removed":[10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.jump("pathsYes", "paths");
    s.say("", "山道に向かう足軽二人。", {"talk":false,"focus":"wide"});
    s.say("", "結が門を閉じた。", {"talk":false,"focus":"wide"});
    s.battle({"id":"26.11.sentries","foes":[["ninja","足軽Ａ"],["ninja","足軽Ｂ"]],"objective":null,"flags":{}});
    s.say("", "奥から次の部隊が出てくる。", {"talk":false,"focus":"wide"});
    s.choice("番所の当番表", [["帳面で結の次の名前を探す",null,null]]);
    s.say("結", "最後の持ち場は東の文庫番……", {"talk":true,"focus":"wide"});
    s.choice("番所の電話", [["警察に隠し戸の場所を伝える",null,null]]);
    s.say("結", "こっちは持ちます。四か所から次々出てくる。元を止められますか", {"talk":true,"focus":"wide"});
    s.say("雪", "行ってくる。……帰ってくるからね", {"talk":true,"focus":"partner"});
    s.choice("後続が山道へ向かっている。", [["番所の柵を下ろす"]]);
    s.say("", "結が番所の電話で警察に隠し戸の場所を伝える。", {"talk":false,"focus":"wide"});
    s.jump("pathsEnd");
    s.label("pathsYes");
    s.say("", "開けた近道を使い、番所へ戻った。", {"talk":false,"focus":"wide"});
    s.label("pathsEnd");
    s.task("forts");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":12,"title":"東・影御殿","loc":"東　影御殿","map":"m65.d","actors":"shade,292,357 B,104,353,120 P,292,369,120 blade,391,389 lamp,480,354 sam,668,362,148 ret,479,327,43","cue":["!柳生十兵衛/影を刺す/行灯を消す","行灯"],"game":"trial","trial":"shadow","stage":"26.12","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.task("fortEntry");
    s.say("", "影廊下の先に二つの黒い鍵穴がある。", {"talk":false,"focus":"wide"});
    s.say("雪", "今度は要るのか、明かりが", {"talk":true,"focus":"partner"});
    s.task("trial", {"trial":"shadow","id":"26.12.shadow","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "東の足軽が消えた。", {"talk":false,"focus":"wide"});
    s.record("fort");
    s.move(550, {"sound":"bell"});
    s.say("結・電話", "もう里を出てます。返した鍵、一つ足りない。……実家のだ", {"talk":true,"focus":"wide"});
    s.task("forts");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":13,"title":"西・二天島","loc":"西　二天島","map":"m67","actors":"B,104,353,120 P,292,369,120 sam-,574,384,142 sam,762,397,142","cue":["!宮本武蔵/分裂/巻き上げる","巻上機"],"game":"trial","trial":"island","stage":"26.13","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.task("fortEntry");
    s.say("", "舟から降りると、岸が割れ、右岸に大刀の武蔵、左岸に小刀の武蔵が立つ。", {"talk":false,"focus":"wide"});
    s.say("", "おぬし、先にどっちとやる？", {"talk":false,"focus":"wide"});
    s.say("", "船着き場から両岸に渡れる。", {"talk":false,"focus":"wide"});
    s.battle({"id":"26.13.island","foes":[["sam","宮本武蔵Ａ"],["sam","宮本武蔵Ｂ"]],"objective":null,"flags":{"island":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "西の敵が消える。", {"talk":false,"focus":"wide"});
    s.record("fort");
    s.move(550, {"sound":"bell"});
    s.say("結・電話", "西の門、閉めました", {"talk":true,"focus":"wide"});
    s.task("forts");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":14,"title":"南・十文字槍堂","loc":"南　十文字槍堂","map":"m65","actors":"B,104,353,120 P,292,369,120 hole,451,279,87 hole,802,260,78 monk,668,362,151 path,799,269,690,283","cue":["!宝蔵院胤舜/穴へ槍を突く/回転壁を回す","回転壁"],"game":"trial","trial":"spear","stage":"26.14","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.task("fortEntry");
    s.say("", "入口の稽古僧が壁の穴を突く。", {"talk":false,"focus":"wide"});
    s.say("", "反対の壁から穂先が現れ、鐘が鳴ると扉が開く。", {"talk":false,"focus":"wide"});
    s.say("", "稽古僧は奥へ走る。", {"talk":false,"focus":"wide"});
    s.say("", "次の部屋には鐘が二つ、穴が四つ。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"spear","id":"26.14.spear","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "槍が床に落ちた。南の足軽が消える。", {"talk":false,"focus":"wide"});
    s.record("fort");
    s.move(550, {"sound":"bell"});
    s.say("結・電話", "そっち、もう追ってきません", {"talk":true,"focus":"wide"});
    s.task("forts");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":15,"title":"北・空飛ぶ安土城","loc":"北　空飛ぶ安土城","map":"m63.red","actors":"H,292,369 F,198,398 king,574,384,174 drum,386,411","cue":["落とし先を替える","無人の本丸に天守を戻す"],"game":"trial","trial":"castle","stage":"26.15","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.task("fortEntry");
    s.say("", "空に浮いた天守まで階段が届かない。", {"talk":false,"focus":"wide"});
    s.say("", "太鼓に「櫓」「堀」「空き地」。", {"talk":false,"focus":"wide"});
    s.task("trial", {"trial":"castle","id":"26.15.castle","battleTrial":true});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.record("fort");
    s.move(550, {"sound":"bell"});
    s.say("結・電話", "今の、こっちまで揺れましたよ", {"talk":true,"focus":"wide"});
    s.task("forts");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":16,"title":"結の店・裏口","loc":"結の店　裏口","map":"m0","actors":"F,292,369 school,574,384,104 H-,668,362 o15,386,411,63","stage":"26.16","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "四方の兵が消える。", {"talk":false,"focus":"wide"});
    s.choice("四方の兵が消えた。", [["番所で結に話す",null,null]]);
    s.say("", "結の通報で山門に来ていた警官が裏庭の鍵を受け取る。", {"talk":false,"focus":"wide"});
    s.say("", "夫の身柄を引き渡したあと、三人で山を下りる。", {"talk":false,"focus":"wide"});
    s.move(810, {"place":"数日後　結の店の裏口"});
    s.choice("結の店に着いた。", [["壊れた裏口を調べる",null,null]]);
    s.say("雪", "直してから帰るよ。お金はいいから", {"talk":true,"focus":"partner"});
    s.say("結", "それ、困ります。うちも鍵屋なんで", {"talk":true,"focus":"wide"});
    s.say("", "結が店に入る。", {"talk":false,"focus":"wide"});
    s.say("", "雪は戸口で待つ。", {"talk":false,"focus":"wide"});
    s.say("", "雪が帰ろうとすると携帯が鳴る。", {"talk":false,"focus":"wide"});
    s.say("", "店の中にいる結からだ。", {"talk":false,"focus":"wide"});
    s.say("結", "荒井さんですか。裏口の修理、一人じゃ戸が持てないので、応援一人お願いできます？", {"talk":true,"focus":"wide"});
    s.say("雪", "はい。何時に伺いましょう", {"talk":true,"focus":"partner"});
    s.say("結", "今。……あした、別の現場にも来られます？", {"talk":true,"focus":"wide"});
    s.say("", "雪が店に入る。", {"talk":false,"focus":"wide"});
    s.say("", "翌朝、店には「二名とも出張中」の札。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":26,"chapter":17,"title":"二人で過ごす","loc":"鈴の鳴る道","map":"m77","actors":"H,292,369 F-,574,384 o14,480,354,54","date":["僕を待っててくれたんだね","「うん。ずっと前からね」小さな鈴が一度だけ鳴った。","雪が最後に引き継いだ当番表の一番上へ、悠介が名前を書く。"],"stage":"26.17","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("雪", "私が歩くと鈴でわかるって？あなたの足音なら鈴がなくてもわかるよ", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["僕を待っててくれたんだね","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「うん。ずっと前からね」小さな鈴が一度だけ鳴った。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "雪が最後に引き継いだ当番表の一番上へ、悠介が名前を書く。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  27: {"k":27,"name":"梢","full":"今村 梢","title":"百人目はうちの女房",shots:[
  Scenario.define({"person":27,"chapter":1,"title":"高台広場・ベンチ","loc":"高台広場　ベンチ","map":"plaza.s","actors":"H,292,369 F-,668,362 tv,461,210,300,162 wres,434,265,108 teen,535,274,92","cue":["挑戦する","中継画面から地下興行の場所を探す"],"stage":"27.1","history":{"removed":[14,24],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "梢に話しかけると元セコンドから着信。", {"talk":false,"focus":"wide"});
    s.say("", "「奥さん、今すぐ中継見てくれ。俺が止めに入ったら、控室を追い出された」。", {"talk":false,"focus":"wide"});
    s.say("", "隣のベンチで中継を開く。", {"talk":false,"focus":"wide"});
    s.say("", "「中継 八十七人目」。", {"talk":false,"focus":"wide"});
    s.say("", "先に耕が倒れる。", {"talk":false,"focus":"wide","direction":{"pose":{"teen":"fall"}}});
    s.say("", "立ち上がった耕が相手を倒す。", {"talk":false,"focus":"wide","direction":{"pose":{"teen":"rise","wres":"fall"}}});
    s.say("", "床をたたく音が二度。", {"talk":false,"focus":"wide"});
    s.say("相手", "参った", {"talk":true,"focus":"wide"});
    s.move(580, {"caption":"試合終了","sound":"bell"});
    s.say("", "ゴングと同時に表示が「試合終了」に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "一拍おき、その文字の下でもう一度だけ耕が踏み込み、打撃音とともに相手が倒れ直す。", {"talk":false,"focus":"wide"});
    s.say("", "梢が夫の携帯に掛ける。", {"talk":false,"focus":"wide"});
    s.say("耕", "もうちょいで百だ。帰ったら話す", {"talk":true,"focus":"wide"});
    s.say("梢", "今の子、とっくに参ったって言ってたよ", {"talk":true,"focus":"partner"});
    s.say("耕", "……聞こえなかった", {"talk":true,"focus":"wide"});
    s.say("", "背後から次のゴング。", {"talk":false,"focus":"wide"});
    s.say("", "通話が切れる。", {"talk":false,"focus":"wide"});
    s.choice("耕の携帯", [["元セコンドにかけ直す",null,null]]);
    s.say("梢", "どこ。今から行く", {"talk":true,"focus":"partner"});
    s.say("元セコンド", "終バスの車庫の下だ。俺も入口にいる。今は登録した組しか入れない", {"talk":true,"focus":"wide"});
    s.say("", "地下会場の住所は非公開。", {"talk":false,"focus":"wide"});
    s.say("", "百人目を決める街頭予選の受付は目の前の広場。", {"talk":false,"focus":"wide"});
    s.choice("中継画面から地下興行の場所を探す", [["挑戦する"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":2,"title":"受付テント","loc":"受付テント","map":"A0","actors":"F,198,398 H,292,369 suit,574,384,104 p9,480,354,82 panel,480,154~選手　今村梢/セコンド　用務員","cue":["登録","百人目の出場枠を懸けて予選へ"],"stage":"27.2","history":{"removed":[2,9,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("スタッフ", "九十九人目までは決まってる。最後の一人は予選で決める。あんた、所属は？", {"talk":true,"focus":"wide"});
    s.say("梢", "今はフリー。今村梢", {"talk":true,"focus":"partner"});
    s.say("", "係が立つ。", {"talk":false,"focus":"wide"});
    s.say("梢", "……チャンピオン、失礼しました", {"talk":true,"focus":"partner"});
    s.say("", "運営から地図に最初のピンが届く。", {"talk":false,"focus":"wide"});
    s.say("", "本戦は選手同士の一対一。", {"talk":false,"focus":"wide"});
    s.say("", "選手・今村梢 ／ セコンド・用務員", {"talk":false,"focus":"wide"});
    s.choice("百人目の出場枠を懸けて予選へ", [["登録"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "母の電話に灯から着信。", {"talk":false,"focus":"wide"});
    s.say("", "お母さん、街頭予選の出場者に名前出てるけど、お父さんの試合、どこまで行ったら止めとく？", {"talk":false,"focus":"wide"});
    s.say("梢", "今日は最後まで録っといて", {"talk":true,"focus":"partner"});
    s.say("", "灯は家のテレビで中継を録画する。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":3,"title":"予選１・駐輪場","loc":"予選１　駐輪場","map":"shop.s","actors":"B,104,353,120 P,292,369,120 wres,668,362,156 teen,856,366,104 bike,480,354,86","cue":["!自転車使い/全体攻撃/荷台を閉じる","自転車の荷台"],"game":"trial","trial":"bikes","stage":"27.3","history":{"removed":[11],"dropped":[6]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "赤いテープの中に、廃車を山積みにした男。", {"talk":false,"focus":"wide"});
    s.say("", "相手のセコンドが次々と荷台から自転車を降ろす。", {"talk":false,"focus":"wide"});
    s.say("大男", "好きなの持ってけ。どっちみち俺が投げるけどな", {"talk":true,"focus":"wide"});
    s.choice("予選第１試合", [["赤旗を調べる",null,null]]);
    s.battle({"id":"27.3.bikes","foes":[["wres","自転車使い"]],"flags":{"wins":1},"solo":26});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "勝利 １勝", {"talk":false,"focus":"wide"});
    s.say("", "次の地図はコインランドリー裏。", {"talk":false,"focus":"wide"});
    s.say("", "握手に来た相手が脇を押さえている。", {"talk":false,"focus":"wide","direction":{"move":[["P",128,216],["wres",246,396,"wres",129]]}});
    s.say("梢", "脇、痛めた？ ごめんね", {"talk":true,"focus":"partner"});
    s.choice("灯からの動画", [["九十一人目の試合を見る",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":4,"title":"予選２・搬入口","loc":"予選２　搬入口","map":"m1","actors":"H,198,398 F,386,411 teen,574,384,104 suit,762,397,104 path,440,255,655,322","cue":["台車を動かす","回復役を離し、投げで構えを崩す"],"game":"trial","trial":"counterkick","stage":"27.4","history":{"removed":[3,5,13],"dropped":[6]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "赤旗を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "蹴りの名手が壁を背にして立つ。", {"talk":false,"focus":"wide"});
    s.say("梢", "受けるの、うまいねえ", {"talk":true,"focus":"partner"});
    s.say("悠介", "……楽しそうですね", {"talk":true,"focus":"lead"});
    s.battle({"id":"27.4.counterkick","foes":[["teen","蹴り技の選手"]],"flags":{"wins":2},"solo":26});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.say("", "勝利 ２勝", {"talk":false,"focus":"wide"});
    s.choice("九十六人目", [["床をたたいたところで止める",null,null]]);
    s.say("灯", "今のもだよ", {"talk":true,"focus":"wide"});
    s.say("梢", "八十七人目の、耕が先に倒されたところ、消さないでね", {"talk":true,"focus":"partner"});
    s.say("灯", "うん。……お母さん、笑ってるよ", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":5,"title":"予選３・整備場","loc":"予選３　整備場","map":"m8.n","actors":"H,198,398 suit,292,369,104 F^,480,354,92 wres,574,384,136 guy,668,362,104 panel,480,154~ワン　　ツー","cue":["肩を上げる","三つ数えられる前に起き上がる"],"game":"trial","trial":"qualifier","stage":"27.5","history":{"removed":[],"dropped":[6]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "赤旗の前に、耕のセコンドだった男がいる。", {"talk":false,"focus":"wide"});
    s.say("", "「あの電話のあと、昔の相棒が間に合ったんでね。俺たちも出たよ。勝ったほうがあいつを止めよう」。", {"talk":false,"focus":"wide"});
    s.say("", "試合の相手は元タッグ王者の二人。", {"talk":false,"focus":"wide"});
    s.say("", "元セコンドが選手、相棒がセコンド。", {"talk":false,"focus":"wide"});
    s.battle({"id":"27.5.qualifier","foes":[["wres","元セコンド"]],"flags":{"wins":3,"qualifier":"HP"},"solo":26});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":6,"title":"車庫・整備用リフト","loc":"車庫　整備用リフト","map":"m8.n","actors":"H,292,369 F-,668,362 pin,480,204 panel,480,154~街頭予選　３勝/次の挑戦者　今村梢","cue":["地下へ","リフトの下に開いた選手入場口へ"],"stage":"27.6","history":{"removed":[5,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "「３勝」。", {"talk":false,"focus":"wide"});
    s.say("", "車庫の整備用リフトが下り、地下の入場口が開く。", {"talk":false,"focus":"wide"});
    s.say("", "中継は九十九人目の敗退。", {"talk":false,"focus":"wide"});
    s.say("元セコンド", "頼む。あいつを下ろしてくれ", {"talk":true,"focus":"wide"});
    s.say("梢", "ついでにベルト、もらってくるよ", {"talk":true,"focus":"partner"});
    s.choice("リフトの下に開いた選手入場口へ", [["地下へ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":7,"title":"赤コーナー・百人目","loc":"赤コーナー　百人目","map":"m68","actors":"H,292,369 F,104,353 wres,668,362,150","cue":["水を渡す","初めて休憩を求めた耕の話を聞く"],"stage":"27.7","history":{"removed":[8,10,14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "リングに耕。", {"talk":false,"focus":"wide"});
    s.say("審判", "最後の挑戦者、今村梢！", {"talk":true,"focus":"wide"});
    s.say("", "耕がすぐコーナーへ戻る。", {"talk":false,"focus":"wide"});
    s.say("審判", "五分くれ", {"talk":true,"focus":"wide"});
    s.say("", "客席「今まで一度も休ませろなんて言わなかったぞ」「逃げるのかよ！」", {"talk":false,"focus":"wide"});
    s.say("", "悠介が水を持って耕のいる赤コーナーに行く。", {"talk":false,"focus":"wide"});
    s.say("耕", "ひどいよな。こいつとだけは、元気なときにやりたかった", {"talk":true,"focus":"wide"});
    s.say("梢", "私なんか五年も試合してないよ。おあいこにしといて", {"talk":true,"focus":"partner"});
    s.choice("初めて休憩を求めた耕の話を聞く", [["水を渡す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "水を渡した悠介が自分のコーナーへ戻る。", {"talk":false,"focus":"wide"});
    s.say("梢", "だからって、さっきの追い打ちは許してないよ。終わったら一緒に病院行くからね", {"talk":true,"focus":"partner"});
    s.choice("用務員が青コーナーに戻った。梢だけで挑む。", [["ゴング",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":8,"title":"地下リング・夫婦戦","loc":"地下リング　夫婦戦","map":"m68","actors":"F,292,369 wres,574,384,158 H,104,353","cue":["決定","打撃を返す構えを崩す"],"game":"ringMatch","stage":"27.8","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "梢と耕がリングの中央で向き合う。", {"talk":false,"focus":"wide"});
    s.say("", "耕が打撃を返す構えを取る。", {"talk":false,"focus":"wide"});
    s.battle({"id":"27.8","foes":[["wres","耕"]],"solo":26,"flags":{"pin":true}});
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":9,"title":"地下リング・最後のカウント","loc":"地下リング　最後のカウント","map":"m68","actors":"F,386,411 wres^,574,384,111 H,104,353 panel,480,154~ワン　　ツー","stage":"27.9","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.move(490, {"caption":"ワン","sound":"wood"});
    s.move(500, {"caption":"ツー","sound":"wood"});
    s.say("", "三つ目が出る前に床をたたく音が二度。", {"talk":false,"focus":"wide"});
    s.say("耕", "……参った", {"talk":true,"focus":"wide"});
    s.say("", "その瞬間に梢が一マス離れ、カウントが消える。", {"talk":false,"focus":"wide"});
    s.move(560, {"move":[["F",366,365,"F"],["suit",485,379,"suit",110]],"focus":"wide","sound":"wood"});
    s.move(600, {"caption":"ゴング","sound":"bell"});
    s.say("", "ギブアップ！ 勝者、今村梢！", {"talk":false,"focus":"wide"});
    s.say("", "百人抜き阻止・降参勝ち", {"talk":false,"focus":"wide"});
    s.move(680, {"caption":"百人抜き阻止・降参勝ち"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":10,"title":"八十七人目の病室","loc":"八十七人目の病室","map":"m5","actors":"H,104,353 F,292,369 wres-,386,411,121 teen,668,362,104","stage":"27.10","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.move(510, {"place":"翌日　八十七人目の病室"});
    s.choice("診察を終えた耕と梢", [["病室の戸を開ける",null,null]]);
    s.say("耕", "聞こえなかったって言ったけど、嘘です。あんたに一回倒されたのが、悔しくて。すみませんでした", {"talk":true,"focus":"wide"});
    s.say("", "相手はベッドから「俺のときも、聞こえてたのか」とだけ返す。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":11,"title":"温室・試合の録画","loc":"温室　試合の録画","map":"m58","actors":"H,198,398 F,386,411 school,668,362,104 o6,480,354,72","stage":"27.11","history":{"removed":[5,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "帰宅後、温室で灯が録画を開く。", {"talk":false,"focus":"wide"});
    s.say("", "「百人目 今村梢」。", {"talk":false,"focus":"wide"});
    s.say("", "耕が自分のコーナーへ戻り「五分くれ」。", {"talk":false,"focus":"wide"});
    s.say("灯", "お母さん、ここで止めていい？", {"talk":true,"focus":"wide"});
    s.say("梢", "うん", {"talk":true,"focus":"partner"});
    s.say("灯", "勝ったとこじゃなくて？", {"talk":true,"focus":"wide","direction":{"bubble":["school","question"]}});
    s.say("梢", "こいつがねえ、試合の前に休ませてくれって言ったの、初めてなんだよ", {"talk":true,"focus":"partner"});
    s.say("", "ポスターの下に、灯が書き足した一行。", {"talk":false,"focus":"wide"});
    s.say("梢", "お父さん、お母さん、二人とも一試合目", {"talk":true,"focus":"partner"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":27,"chapter":12,"title":"二人で過ごす","loc":"温室の帰り道","map":"m58.s","actors":"H,386,411 F-,480,354","date":["僕も二人きりがいい","「よかった」梢は二人の影が重なるところまで近づいた。","親子と一緒に四つ葉のハンカチを畳み、運転手たちの休憩所へ届ける。"],"stage":"27.12","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("梢", "欲張りかな。あなたと過ごす時間だけは、誰にも分けたくない", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["僕も二人きりがいい","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「よかった」梢は二人の影が重なるところまで近づいた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "親子と一緒に四つ葉のハンカチを畳み、運転手たちの休憩所へ届ける。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  28: {"k":28,"name":"澄子","full":"八木 澄子","title":"母ちゃん、あと一勝",shots:[
  Scenario.define({"person":28,"chapter":1,"title":"運搬台の控室・９時","loc":"運搬台の控室　９時","map":"m3","actors":"H,104,353 wres,292,369,128 wres,480,354,128 wres,668,362,128 o17,292,369,67 o21,480,354,66 o23,668,362,67","cue":["襖を開け放つ","三人の顔と手元の品を見比べる"],"stage":"28.1","history":{"removed":[14],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "午前九時。", {"talk":false,"focus":"wide"});
    s.say("", "地下ポンプ室の隣に、土俵を載せた旧運搬台がある。", {"talk":false,"focus":"wide"});
    s.say("", "筋肉自治会の役員が二列に並び、悠介を迎える。", {"talk":false,"focus":"wide"});
    s.say("", "明日引退する澄子が、最後に一度だけ素人と取るという。", {"talk":false,"focus":"wide"});
    s.say("", "星取表の勝ち星は九百九十九。", {"talk":false,"focus":"wide"});
    s.say("", "控室の襖を開けると、大男に花束の注文票を見せられる。", {"talk":false,"focus":"wide"});
    s.say("", "「祝・母ちゃん通算千勝」。", {"talk":false,"focus":"wide"});
    s.say("男", "あと一つなんですよ。……母に負けてやってください", {"talk":true,"focus":"wide"});
    s.say("", "隣の部屋へ回る。", {"talk":false,"focus":"wide"});
    s.say("", "さっきと同じ顔の男が「母ちゃんを本気で倒してください」。", {"talk":false,"focus":"wide"});
    s.say("", "さらに隣で、また同じ顔が「もう上げたくないんです、母を土俵に」。", {"talk":false,"focus":"wide"});
    s.say("", "廊下へ戻り、襖を開け放つ。", {"talk":false,"focus":"wide"});
    s.say("", "同じ顔の三人がそれぞれ花束の注文票、消防団の半纏、バレエシューズの横に立っている。", {"talk":false,"focus":"wide"});
    s.choice("三人の顔と手元の品を見比べる", [["襖を開け放つ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("消防団員", "俺たちだって、子供のとき三人で一回勝ってるんです。勝てますよ", {"talk":true,"focus":"wide"});
    s.say("花屋", "あれは母ちゃんが負けてくれたんだよ", {"talk":true,"focus":"wide"});
    s.say("バレエ教師", "二人とも、母さんがどこ見てたか知ってる？ あの人、よそ見しながら後ろに倒れるんだよ。今、", {"talk":true,"focus":"wide"});
    s.say("バレエ教師", "あんな落ち方したら……。用務員さん、昔のあれ、見てください", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":2,"title":"旧運搬台・９時","loc":"旧運搬台　９時","map":"m76","actors":"parade,480,354 F,480,254 H+,480,404 path,478,340,479,276","cue":["↑　前へ","役員二十人が開けた通路を進む"],"stage":"28.2","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "二十人の背中で通路がふさがっている。", {"talk":false,"focus":"wide"});
    s.say("", "澄子が右手を上げると、二列の役員が一歩ずつ左右へ下がる。", {"talk":false,"focus":"wide"});
    s.say("", "空いた真ん中を抜け、三つ子と稽古場の録画を見に行く。", {"talk":false,"focus":"wide"});
    s.choice("役員二十人が開けた通路を進む", [["前へ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":3,"title":"稽古場の映像・９時２分","loc":"稽古場の映像　９時２分","map":"m69.past","actors":"J,292,304,74 J,386,304,74 J,480,304,74 F-,574,304","cue":["少し戻す","俵の外に出た足と乳母車の車輪を見る"],"stage":"28.3","history":{"removed":[10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "九時二分。", {"talk":false,"focus":"wide"});
    s.say("", "映像は幼い三人が母を俵の外へ押し出したところで止まっている。", {"talk":false,"focus":"wide"});
    s.say("花屋", "引退式の余興にこれ流してさ、『三人の子供にも勝てなかったお母さん』で笑いを取ろうって言うんですよ", {"talk":true,"focus":"wide"});
    s.say("消防団員", "だったら母ちゃんが何回勝ったかも言ってみろって。……俺らも知らなかったんですけど", {"talk":true,"focus":"wide"});
    s.say("", "先週、父の重吉から昔の星取表を出してもらった。", {"talk":false,"focus":"wide"});
    s.say("", "三人で手分けし、一晩かけて四十年分の取組を一つの表に写した。", {"talk":false,"focus":"wide"});
    s.say("", "数えてみると九百九十九勝。", {"talk":false,"focus":"wide"});
    s.say("", "花屋が先に千勝祝いの花束を注文してしまった。", {"talk":false,"focus":"wide"});
    s.say("バレエ教師", "ここ、足が出るちょっと前まで戻してください", {"talk":true,"focus":"wide"});
    s.choice("俵の外に出た足と乳母車の車輪を見る", [["少し戻す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.choice("澄子が振り返った。今は俵までしか映っていない。", [["画面を引く"]]);
    s.move(560, {"move":[["stroller",736,343],["ret",null]],"focus":"wide","sound":"wood"});
    s.choice("俵の外の畳まで映った。", [["再生する"]]);
    s.move(560, {"move":[["stroller",644,342],["F",601,329,"F-"]],"focus":"wide","sound":"wood"});
    s.say("", "畳の継ぎ目を乳母車が横切る。", {"talk":false,"focus":"wide"});
    s.choice("澄子が一歩、俵を出た。", [["ここで止める"]]);
    s.move(590, {"focus":"stroller","zoom":1.7,"move":[["ret",624,330,"ret",42]]});
    s.say("", "拡大した一枚の静止画に、車輪と、その前に差し出した足。", {"talk":false,"focus":"wide"});
    s.say("", "三つ子の歓声だけが続く。", {"talk":false,"focus":"wide"});
    s.say("消防団員", "……俺、あの日のこと、母ちゃんに何べんも自慢したわ", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":4,"title":"稽古場・星取表","loc":"稽古場　星取表","map":"m69","actors":"H,292,369 F-,668,362 o21,480,354,85 panel,480,154~９時５分　八木澄子　○/相手　　　　　未記入","cue":["調べる","まだ始まっていない一番に白星がついている"],"stage":"28.4","history":{"removed":[9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "三人の作った星取表を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "最後に一行、今朝九時五分の勝ち星がもう書いてある。", {"talk":false,"focus":"wide"});
    s.say("", "相手の名がない。", {"talk":false,"focus":"wide"});
    s.say("花屋", "俺たちが書いたの、上の行までですよ", {"talk":true,"focus":"wide"});
    s.say("", "時計を見る。", {"talk":false,"focus":"wide"});
    s.say("", "九時二分。", {"talk":false,"focus":"wide"});
    s.say("", "あと三分ある。", {"talk":false,"focus":"wide"});
    s.say("", "外から運搬台の車輪の音がする。", {"talk":false,"focus":"wide"});
    s.choice("まだ始まっていない一番に白星がついている", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":5,"title":"坂道・定刻前","loc":"坂道　定刻前","map":"m76","actors":"parade,480,354 F,480,204 H+,480,454 path,478,410,481,274","cue":["飛び乗る","車輪が溝にはまった今、中央を走り抜ける"],"game":"slope","stage":"28.5","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "立会人の重吉が会則を開く。", {"talk":false,"focus":"wide"});
    s.say("", "「定刻に片方しか土俵にいなければ、その者の勝ち」。", {"talk":false,"focus":"wide"});
    s.say("澄子", "そんな決まり書いたの、あんた？", {"talk":true,"focus":"partner"});
    s.say("重吉", "去年のあんたが、何時間も相手を待たされてる子を見て書いたんだよ", {"talk":true,"focus":"oldm"});
    s.say("", "澄子が一人で土俵に上がると、役員が土俵の四辺につく。", {"talk":false,"focus":"wide"});
    s.say("澄子", "下ろしな！", {"talk":true,"focus":"partner","direction":{"bubble":["F","anger"]}});
    s.say("", "三つ子「下ろせ！」", {"talk":false,"focus":"wide"});
    s.say("", "役員たちが一斉に一歩離れ、車輪が地面に着く音。", {"talk":false,"focus":"wide"});
    s.say("", "片方の車輪が溝にはまり、反対側が浮いた。澄子が浮いた側へ寄ると台が止まり、足を引くとまた動く。", {"talk":false,"focus":"wide"});
    s.say("", "坂の下に買い物帰りの二人。", {"talk":false,"focus":"wide"});
    s.say("澄子", "先に下、空けな！", {"talk":true,"focus":"partner"});
    s.say("", "右手が上がる。朝と同じ二列が左右に開いた。", {"talk":false,"focus":"wide"});
    s.task("slope");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":6,"title":"自宅・９時５分","loc":"自宅　９時５分","map":"flat","actors":"H,292,369 F-,668,362 o21,480,354,84","route":12,"stage":"28.6","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "９時５分。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が台の外にいるまま軍配が上がる。", {"talk":false,"focus":"wide"});
    s.say("", "澄子は軍配ごと家へ帰ってしまう。", {"talk":false,"focus":"wide"});
    s.say("", "行司に頼まれて自宅へ取りに行く。", {"talk":false,"focus":"wide"});
    s.choice("澄子の家　軍配の脇", [["星取表の最終行を見る",null,null]]);
    s.say("澄子", "誰に勝ったんだい、あたしは", {"talk":true,"focus":"partner"});
    s.choice("重吉の定規", [["線を一本引く",null,null]]);
    s.choice("定規が少しずれた", [["もう一本引く",null,null]]);
    s.say("", "九百九十九勝に戻る。", {"talk":false,"focus":"wide"});
    s.say("", "息子たちが待っている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":7,"title":"坂の途中","loc":"坂の途中","map":"m76","actors":"H,292,369 F-,668,362 oldm,480,354,104 wres,198,398,112 wres,762,397,113","route":12,"stage":"28.7","history":{"removed":[4,6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "坂の途中で役員に台を止めてもらう。", {"talk":false,"focus":"wide"});
    s.say("", "急に止まり、澄子が一歩、俵の外へ出る。", {"talk":false,"focus":"wide"});
    s.say("", "行司の重吉は軍配を下ろしたまま。", {"talk":false,"focus":"wide"});
    s.say("重吉", "台が動いた分は勝ち星に数えん", {"talk":true,"focus":"oldm"});
    s.say("澄子", "じゃ、私ごと担いで逃げた分は？", {"talk":true,"focus":"partner"});
    s.choice("重吉の手元", [["会則をめくる",null,null]]);
    s.say("", "悠介にも星はつかない。", {"talk":false,"focus":"wide"});
    s.say("", "役員を下がらせて台を固定する。", {"talk":false,"focus":"wide"});
    s.say("", "澄子は九百九十九勝。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":8,"title":"平地","loc":"平地","map":"m76","actors":"F,480,204 H,292,354 wres,104,354,120 wres,668,304,120 wres,762,304,120 path,499,329,676,387","cue":["向きを変える","三つ子が空けた道の車止めに当てる"],"stage":"28.8","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先に三つ子を呼ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "進路が空き、台は平地まで転がる。", {"talk":false,"focus":"wide"});
    s.say("", "向きを変えて車止めに当てると、土俵が止まる。", {"talk":false,"focus":"wide"});
    s.choice("三つ子が空けた道の車止めに当てる", [["向きを変える"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":9,"title":"平地・仕切り線","loc":"平地　仕切り線","map":"m76","actors":"H,386,204 F-,574,204 oldm,480,154,104","route":["立ち合い",["一手待つ",10],["すぐ押す",11,"star"]],"stage":"28.9","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["oldm",674,195,"oldm",81]]}});
    s.say("", "重吉が中央へ戻る。二人が仕切り線を挟んで腰を落とした。", {"talk":false,"focus":"wide"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["F",522,210]],"flash":false});
    s.choice("立ち合い", [["一手待つ",10],["すぐ押す",11,"star"]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":10,"title":"平地・待った場合","loc":"平地　待った場合","map":"m76","actors":"H,441,219 F-,522,215 oldm,480,146,81","cue":["脇を差す","澄子が一歩出た。今なら投げられる"],"route":12,"stage":"28.10","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["oldm",674,195,"oldm",81]]}});
    s.say("", "押さずに待つ。", {"talk":false,"focus":"wide"});
    s.choice("澄子が一歩出た。今なら投げられる", [["脇を差す"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["F",262,267],["H",400,228]],"flash":false});
    s.say("", "二人の位置が入れ替わり、俵の外へ出た澄子を見て重吉が悠介に軍配を上げる。", {"talk":false,"focus":"wide"});
    s.say("", "澄子は九百九十九勝。", {"talk":false,"focus":"wide"});
    s.say("", "三人が稽古場に並ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "「今の、俺たちにもやってよ」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":11,"title":"平地・先に押した場合","loc":"平地　先に押した場合","map":"m76","actors":"H,699,281 F-,551,233 oldm,480,144,77 panel,480,104~八木澄子　千勝目","cue":["記入する","星取表に用務員の名を入れる"],"stage":"28.11","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先に押す。", {"talk":false,"focus":"wide"});
    s.say("", "澄子が一歩引き、空いた側へ踏み込んだ悠介が俵を割る。", {"talk":false,"focus":"wide"});
    s.choice("星取表に用務員の名を入れる", [["記入する"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",713,291]],"flash":false});
    s.say("", "重吉が澄子に軍配を上げる。", {"talk":false,"focus":"wide"});
    s.say("", "花屋、消防団員、バレエ教師が客席から声を掛ける。", {"talk":false,"focus":"wide"});
    s.say("", "三人ともいるのを確かめ、澄子が万歳する。", {"talk":false,"focus":"wide"});
    s.say("", "星取表に悠介の名と千勝目を記入。", {"talk":false,"focus":"wide"});
    s.say("", "これで引退。", {"talk":false,"focus":"wide"});
    s.say("", "続く親子相撲は稽古として行い、星は足さない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":12,"title":"稽古場・親子戦","loc":"稽古場　親子戦","map":"m69","actors":"H,762,397 wres-,292,304,106 wres-,386,354,113 wres-,480,404,119 F-,574,384 pin,668,254","cue":["移動する","俵の外から見守るか、誰かに声を掛ける"],"game":"sumo","stage":"28.12","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "継ぎ目から「澄子に声を掛ける」ことができる。", {"talk":false,"focus":"wide"});
    s.say("", "稽古場。", {"talk":false,"focus":"wide"});
    s.say("", "昔の録画を引いたときと同じ位置に俵と畳の継ぎ目。", {"talk":false,"focus":"wide"});
    s.say("", "三人の並びも同じ。", {"talk":false,"focus":"wide"});
    s.say("", "重吉が軍配を返す。", {"talk":false,"focus":"wide"});
    s.say("", "押し込まれた澄子が、また後ろを向く。", {"talk":false,"focus":"wide"});
    s.say("", "継ぎ目の先は今は空いている。", {"talk":false,"focus":"wide"});
    s.task("sumo");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":13,"title":"畳・見守った場合","loc":"畳　見守った場合","map":"m69","actors":"H,104,353 wres-,292,369,119 wres-,386,411,119 wres-,480,354,119 oldm,574,254,104 F-,762,397","cue":["見届ける","俵を割った母のところへ三人が駆け寄る"],"route":15,"stage":"28.13","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["oldm",421,210]]}});
    s.say("", "声を掛けずに見届ける。", {"talk":false,"focus":"wide"});
    s.say("", "澄子が振り返っている間に三人がそろって前へ出る。", {"talk":false,"focus":"wide"});
    s.say("", "重吉が息子側に軍配を上げてから、三人が母の所へ駆け寄る。", {"talk":false,"focus":"wide","direction":{"move":[["wres_3",858,360],["wres_2",649,397],["wres",752,259]]}});
    s.choice("俵を割った母のところへ三人が駆け寄る", [["見届ける"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "三つ子が大声で喜ぶ。", {"talk":false,"focus":"wide"});
    s.say("", "畳の上で澄子も声を上げて笑う。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":14,"title":"俵の外・車輪のあった場所","loc":"俵の外　車輪のあった場所","map":"m69","actors":"wres-,292,369,116 wres-,386,411,116 wres-,480,354,116 F-,574,384 H-,762,397","stage":"28.14","history":{"removed":[1,3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("悠介", "澄子さん。後ろ、僕が見てます", {"talk":true,"focus":"lead"});
    s.move(790, {"focus":"wide","sound":"wood","move":[["H",575,300]],"flash":false});
    s.say("", "澄子が正面を向く。", {"talk":false,"focus":"wide"});
    s.say("", "三人が踏み込む。", {"talk":false,"focus":"wide"});
    s.say("", "息子たちが一人、二人、三人と俵の外へ転がった。重吉が軍配を上げる。", {"talk":false,"focus":"wide"});
    s.say("", "三人合わせて一勝！", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":15,"title":"翌朝・自治会","loc":"翌朝　自治会","map":"hall","actors":"parade,480,354 H+,480,354 seat,475,436","stage":"28.15","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "自治会の部屋で三人が看板を直している。", {"talk":false,"focus":"wide"});
    s.say("", "役員が後任を頼むと、三人とも悠介の方を向く。", {"talk":false,"focus":"wide"});
    s.say("", "三人に話を聞く。", {"talk":false,"focus":"wide"});
    s.say("", "望んだ勝敗は違ったが、全員の話を聞いて最後の親子相撲まで付き合ったのは悠介だった。", {"talk":false,"focus":"wide"});
    s.say("", "中央の空いた椅子を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が座ったところで役員二列が一斉に頭を下げる。", {"talk":false,"focus":"wide","direction":{"pose":{"parade":"bow"}}});
    s.say("", "満場一致で、筋肉自治会の新会長に決まりました", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":28,"chapter":16,"title":"二人で過ごす","loc":"仕切り直し","map":"m69","actors":"H,386,411 F-,480,354","date":["好きな人には勝てません","「あら、私の負けよ」澄子は耳まで真っ赤だった。","二人が行司と呼び出しに分かれて翌朝の子供大会を仕切る。"],"stage":"28.16","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("澄子", "私も勝負しようか。先に照れたほうが負け", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["好きな人には勝てません","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「あら、私の負けよ」澄子は耳まで真っ赤だった。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "二人が行司と呼び出しに分かれて翌朝の子供大会を仕切る。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  29: {"k":29,"name":"翠","full":"岸本 翠","title":"写真の中で引っ越しが終わらない",shots:[
  Scenario.define({"person":29,"chapter":1,"title":"展示台・全景写真","loc":"展示台　全景写真","map":"m44.d","actors":"reel,480,281,1,1 ret,376,234,25","cue":["袖口を拡大","階段で箪笥を運ぶ男の緑のボタンを見る"],"stage":"29.1","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "展示台の全景写真から額を外す。", {"talk":false,"focus":"wide"});
    s.say("", "裏に三十枚。", {"talk":false,"focus":"wide"});
    s.say("", "撮影位置を合わせて古い順に重ねると、もうない六号棟の階段がつながる。", {"talk":false,"focus":"wide"});
    s.say("", "撮影年を一つずつ送る。", {"talk":false,"focus":"wide"});
    s.say("", "階段とベンチは動かず、箪笥だけが少しずつ下りる。", {"talk":false,"focus":"wide"});
    s.say("翠", "この人、去年はまだ二階にいた", {"talk":true,"focus":"partner"});
    s.say("", "顔は箪笥の陰。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"ret","zoom":1.36});
    s.choice("階段で箪笥を運ぶ男の緑のボタンを見る", [["袖口を拡大"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "「この緑のボタン、お父さんとおそろいだった」。", {"talk":false,"focus":"wide"});
    s.say("", "三十年前の引っ越しの日を母に電話で聞く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":2,"title":"展示台・搬出日誌","loc":"展示台　搬出日誌","map":"m44","actors":"H,292,369 F-,668,362 o21,386,411,80 o15,480,354,56 panel,480,154~引っ越しの日/父の事故は半年後","cue":["日付を比べる","母への電話と搬出日誌を照合する"],"stage":"29.2","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "搬出日誌と母の話を合わせる。", {"talk":false,"focus":"wide"});
    s.say("", "フィルムが覚えているのは撮影直後の一分間。", {"talk":false,"focus":"wide"});
    s.say("", "一年に一枚焼き、一枚につき一秒進んだ。", {"talk":false,"focus":"wide"});
    s.say("", "日誌の引っ越し日と父の事故の日を比べる。", {"talk":false,"focus":"wide"});
    s.say("", "事故は半年後。", {"talk":false,"focus":"wide"});
    s.say("母", "焼き終わったら、初めて見るあの人、もういなくなるでしょう", {"talk":true,"focus":"W"});
    s.choice("母への電話と搬出日誌を照合する", [["日付を比べる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "残り三十秒。", {"talk":false,"focus":"wide"});
    s.say("潤", "いつも撮る方のおじいちゃんが写ってる", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":3,"title":"暗室・印画紙の箱","loc":"暗室　印画紙の箱","map":"m11","actors":"H,198,398 F-,480,354 gran,668,362,104 o21,386,411,78","stage":"29.3","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "三十年ぶりに、母が誕生日以外の日に箱を開ける。", {"talk":false,"focus":"wide"});
    s.say("", "翠が印画紙を取り出し、床に落とす。", {"talk":false,"focus":"wide","direction":{"gesture":["F","takeOut"]}});
    s.say("", "もう一枚取る。", {"talk":false,"focus":"wide"});
    s.say("", "また落とす。", {"talk":false,"focus":"wide"});
    s.say("翠", "私が一枚焼いたら、お母さんの来年の分、なくなっちゃうんでしょう", {"talk":true,"focus":"partner"});
    s.say("", "母が落ちた紙を拾う。", {"talk":false,"focus":"wide"});
    s.say("", "「まだ焼いてないから。ほら」。", {"talk":false,"focus":"wide"});
    s.say("", "明かり台の「残り三十秒」は動いていない。", {"talk":false,"focus":"wide"});
    s.say("", "しばらく待っても、翠は三枚目を取らない。", {"talk":false,"focus":"wide"});
    s.say("翠", "用務員さん、お願いしていいですか。……お父さんが階段を下りてくる速さ、私、決められない", {"talk":true,"focus":"partner"});
    s.say("", "母娘は廊下で待つ。", {"talk":false,"focus":"wide"});
    s.say("", "受け渡し口は写真が一枚ずつ通る幅しかない。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が中から戸を閉める。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":4,"title":"明かり台・位置合わせ","loc":"明かり台　位置合わせ","map":"m11.d","actors":"H,198,398 o20,386,411,97 o21,480,354,83 panel,480,154~古い写真　３０枚/残り　３０秒","cue":["額を裏返す","額の裏に鉛筆の跡がある。"],"puzzle":["古い三十枚を重ね直す","ベンチの傷で合わせる","六号棟で合わせる","箪笥は動くが、手前の景色がずれる。"],"stage":"29.4","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("明かり台に古い三十枚を重ねた。", [["六号棟をそろえる",null,null]]);
    s.say("", "六号棟をそろえると、箪笥を運ぶ父が動く。", {"talk":false,"focus":"wide"});
    s.choice("左端のガラスを見比べる。", [["ベンチの傷に合わせ直す",null,null]]);
    s.say("", "ベンチの傷に合わせ直すと、左端のガラスに子供の靴先が一度だけ跳ねる。", {"talk":false,"focus":"wide"});
    s.choice("搬出日誌がある。", [["日誌を開く",null,null]]);
    s.say("", "搬出日誌には「下で娘さんが待っているので、箪笥を先に」。", {"talk":false,"focus":"wide"});
    s.label("ask");
    s.choice("古い三十枚を重ね直す", [["ベンチの傷で合わせる","yes"],["六号棟で合わせる","no"]], {"solution":0});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "箪笥は動くが、手前の景色がずれる。", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "額の裏には「左右、各二寸落とす」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":5,"title":"焼き枠・試し焼き","loc":"焼き枠　試し焼き","map":"m11","actors":"H,292,369 o21,480,354,92 panel,480,154~未使用の印画紙　３０枚/残り　３０秒","route":6,"cue":["母に確かめる","30秒 → 29秒　試し焼きでも一秒進みます。"],"stage":"29.5","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "未使用の印画紙を一枚、焼き枠に入れた。", {"talk":false,"focus":"wide"});
    s.say("", "写っている時間 残り30秒", {"talk":false,"focus":"wide"});
    s.choice("覆いを動かしても秒数は減らない。", [["焼くに合わせる",null,null]]);
    s.choice("30秒 → 29秒　試し焼きでも一秒進みます。", [["母に確かめる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("母", "ええ。お願いします。", {"talk":true,"focus":"W"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":6,"title":"焼き枠・一枚ずつ","loc":"暗室　焼き枠","map":"m11.d","actors":"reel,480,272,1,1","cue":["乾かす","初めて父の顔が見えた。受け渡し口へ"],"game":"prints","stage":"29.6","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("母", "もう、お父さんの顔、見えた？", {"talk":true,"focus":"W"});
    s.task("prints");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":7,"title":"自宅・残りを母に預ける","loc":"自宅　残りを母に預ける","map":"flat","actors":"H,198,398 F,292,369 gran,668,362,104 o20,386,411,85 o21,480,354,69","cue":["渡す","次の誕生日から一年ずつ日付を入れる"],"route":0,"stage":"29.7","history":{"removed":[2,7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "残りの印画紙を母に渡す。", {"talk":false,"focus":"wide"});
    s.choice("次の誕生日から一年ずつ日付を入れる", [["渡す"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "母は手帳の誕生日に次の一秒を予約した。最初の欄だけ空けて、翠に鉛筆を渡す。", {"talk":false,"focus":"wide"});
    s.say("母", "来年、あんたの字で書いといて", {"talk":true,"focus":"W"});
    s.say("翠", "じゃ、お母さんも来てね", {"talk":true,"focus":"partner"});
    s.choice("母が押さえる手帳", [["最初の欄に翠の名前を書く",null,null]]);
    s.jump("photo", "fifty");
    s.say("母", "来年は顔、見えるかしら。", {"talk":true,"focus":"W"});
    s.jump("finish");
    s.label("photo");
    s.say("", "母は父の顔が見えた一枚を居間に掛けた。", {"talk":false,"focus":"wide"});
    s.label("finish");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":8,"title":"五十一枚目から・狭い枠","loc":"五十一秒目　残り９秒","map":"m11.d","actors":"reel,480,272,3,1","cue":["手渡す","箪笥を下ろした父が左へ走り出した"],"game":"prints","stage":"29.8","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.record("narrow51");
    s.task("prints");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":9,"title":"六十枚目・狭い枠","loc":"六十枚目　狭い枠","map":"m11.d","actors":"reel,480,272,4,1 note,481,480~残り　０秒","cue":["確認する","写真には誰もいない階段だけが残った"],"stage":"29.9","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "決定すると六十枚目は無人の階段。", {"talk":false,"focus":"wide"});
    s.say("", "後から覆いを外して見られるのは最初のネガまで。", {"talk":false,"focus":"wide"});
    s.choice("写真には誰もいない階段だけが残った", [["確認する"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "展示台に戻る。", {"talk":false,"focus":"wide"});
    s.say("潤", "これ、上に載せていい？", {"talk":true,"focus":"wide"});
    s.choice("誰もいない階段", [["潤が続きを描いた透明板を重ねる",null,null]]);
    s.choice("展示台", [["板を持ち上げて六十枚目を見る",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":10,"title":"展示台・透明板","loc":"展示台　透明板","map":"m44","actors":"H,198,398 F,292,369 kid2,574,384,74 o20,480,354,79","cue":["重ねる","潤が透明板の左端に描き足した二人を見る"],"route":0,"stage":"29.10","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "展示台の写真には階段しか写っていない。潤が透明な板を載せた。", {"talk":false,"focus":"wide"});
    s.choice("潤が透明板の左端に描き足した二人を見る", [["重ねる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "枠の外、左の縁に、小さな女の子と祖父が描き足されている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":11,"title":"最初のネガ・左右の覆いを外す","loc":"最初のネガ　左右の覆いを外す","map":"m11.d","actors":"reel,480,272,1,0 ret,234,255,48","cue":["紐をたどる","ガラス戸に映った三脚と踏み台を拡大する"],"stage":"29.11","history":{"removed":[8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.record("uncover");
    s.say("", "最後を焼く前に左右の覆いを外す。", {"talk":false,"focus":"wide"});
    s.say("", "最初のネガの左端、ガラス戸に三脚と踏み台が映る。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"ret","zoom":1.36});
    s.choice("ガラス戸に映った三脚と踏み台を拡大する", [["紐をたどる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "端を握っているのは、踏み台に乗った小さな翠だ。", {"talk":false,"focus":"wide"});
    s.say("悠介", "翠さん。撮った人、分かりましたよ", {"talk":true,"focus":"lead"});
    s.say("", "母娘を明かり台の前へ招く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":12,"title":"暗室・仕事着の袖口","loc":"暗室　仕事着の袖口","map":"m11","actors":"H,198,398 F,386,411 gran,668,362,104 o20,480,354,76","cue":["焼き枠を広げる","左右に二寸ずつ。"],"stage":"29.12","history":{"removed":[1,8],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("翠", "お母さん、これ、私が撮ったの？", {"talk":true,"focus":"partner","direction":{"bubble":["F","confusion"]}});
    s.say("母", "ちょっと、待ってて", {"talk":true,"focus":"W"});
    s.say("", "虫眼鏡を持ったまま廊下へ出る。", {"talk":false,"focus":"wide"});
    s.say("", "足音が遠ざかり、戻ってくる。", {"talk":false,"focus":"wide"});
    s.choice("ガラスに映る袖と、母が持ってきた仕事着の袖を並べた。", [["袖口を拡大する",null,null]]);
    s.say("", "同じ緑のボタン。", {"talk":false,"focus":"wide"});
    s.choice("左右に二寸ずつ。", [["焼き枠を広げる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "焼き枠を左右に広げる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":13,"title":"暗室・広い枠","loc":"暗室　広い枠","map":"m11","actors":"reel,480,272,1,0","cue":["一枚渡す","最後の露光は母の手で"],"game":"wide","stage":"29.13","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.task("wide");
    s.move(460, {"focus":"wide","sound":"bell","flash":false});
    s.jump("laterYes", "later");
    s.say("母", "最後の一枚だけ、私にやらせて。", {"talk":true,"focus":"W"});
    s.say("", "残り一秒。母が両手で印画紙を受け取った。", {"talk":false,"focus":"wide"});
    s.jump("laterEnd");
    s.label("laterYes");
    s.label("laterEnd");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":14,"title":"六十枚目・広い枠","loc":"六十枚目　広い枠","map":"m11.d","actors":"reel,480,272,4,0","cue":["左端を見る","六十枚目。階段の左にも続きがある。"],"stage":"29.14","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","shutter":true});
    s.say("", "中央には誰もいない階段。", {"talk":false,"focus":"wide"});
    s.choice("六十枚目。階段の左にも続きがある。", [["左端を見る"]]);
    s.move(1240, {"focus":"wide","shutter":false,"sound":"snap"});
    s.record("lastPrint");
    s.say("", "ガラス戸に、踏み台から落ちかけた幼い翠と、後ろから抱き上げる父が映っていた。", {"talk":false,"focus":"wide"});
    s.say("", "二人の袖に、緑のボタンが一つずつ並んでいる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":15,"title":"暗室・赤い灯り","loc":"暗室　赤い灯り","map":"m11","actors":"H,198,398 F,386,411 gran,574,384,104 o20,480,354,84","stage":"29.15","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("母", "そうだ、これ、あんたが撮ってくれたんだった", {"talk":true,"focus":"W"});
    s.say("", "母はその写真を両手で持ったまま、翠、悠介と一緒に暗室を出る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":16,"title":"展示会・潤の一枚","loc":"展示会　潤の一枚","map":"m10","actors":"kid2-,198,398,74 camera,274,323 F,480,354 gran,574,384,104 H-,668,362 pic,574,313,75 o20,574,384,48","cue":["拡大する","母の両手の間からのぞく写真の端を見る"],"stage":"29.16","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet","direction":{"move":[["kid2",-76,398],["camera",-12,323],["pic",574,-160]]}});
    s.say("", "展示会で全景写真の下を調べる。", {"talk":false,"focus":"wide"});
    s.say("", "撮影者の名札は子供の頃の翠。", {"talk":false,"focus":"wide"});
    s.say("", "六十枚目を飾るはずだった場所に、別の写真がある。", {"talk":false,"focus":"wide"});
    s.say("", "廊下で待っていた潤が、暗室から出る母と翠と悠介を撮っていた。", {"talk":false,"focus":"wide","direction":{"move":[["kid2",198,398],["camera",274,323]]}});
    s.choice("母の両手の間からのぞく写真の端を見る", [["拡大する"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "六十枚目の端がほんの少し見える。", {"talk":false,"focus":"wide","direction":{"move":[["pic",574,313]]}});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":29,"chapter":17,"title":"二人で過ごす","loc":"全景写真を撮った場所","map":"bld.s","actors":"H,386,411 F-,480,354 camera,328,339","date":["肩を寄せて一緒に写る","「この一枚は私だけの宝物ね」翠は写真を定期入れにしまった。","二人で同じ画角の無人の写真を撮り、昔と今を重ねる透明板を作る。"],"stage":"29.17","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("翠", "今の私の隣には、あなたにいてほしい", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["肩を寄せて一緒に写る","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「この一枚は私だけの宝物ね」翠は写真を定期入れにしまった。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "二人で同じ画角の無人の写真を撮り、昔と今を重ねる透明板を作る。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]},
  30: {"k":30,"name":"円","full":"黒田 円","title":"あの子、いつから黒かった？",shots:[
  Scenario.define({"person":30,"chapter":1,"title":"５号棟・土曜","loc":"５号棟　土曜","map":"m38","actors":"H,292,369 F-,668,362 mirror,500,356 o21,386,411,66","cue":["当番表を見る","稽古は八時まで。片付けが終わるのを待つ"],"stage":"30.1","history":{"removed":[6,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "土曜の５号棟。", {"talk":false,"focus":"wide"});
    s.say("", "玄関で円が姿見を直す。", {"talk":false,"focus":"wide"});
    s.say("", "「また壁の方、向いてる」。", {"talk":false,"focus":"wide"});
    s.say("", "稽古当番表の終了は二十時。", {"talk":false,"focus":"wide"});
    s.say("", "辻斬りのあった晩の話を聞くと、円は洗面台へ移る。", {"talk":false,"focus":"wide"});
    s.choice("稽古は八時まで。片付けが終わるのを待つ", [["当番表を見る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("円", "鼻血かって、私が先に言っちゃったの。そしたら、うんって", {"talk":true,"focus":"partner"});
    s.say("", "集会所へ行き、片付けの後、長い袋を持って出たヨシオについていく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":2,"title":"自販機の手前","loc":"自販機の手前","map":"shop.n","actors":"H,198,398 suit-,480,354,104 q23,762,397,120","cue":["→　近づく","二人の声が聞こえるところまで歩く"],"stage":"30.2","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "自販機で止まった夫の先にもう一人。", {"talk":false,"focus":"wide"});
    s.say("", "何を洗ったのかは分からないまま、会話の聞こえる所まで歩く。", {"talk":false,"focus":"wide"});
    s.choice("二人の声が聞こえるところまで歩く", [["近づく"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":3,"title":"ヨシオの視点・自販機前","loc":"ヨシオの視点　自販機前","map":"shop.n","actors":"suit-,315,399,155 sleeve,346,358 q23,621,399,158 ink,608,278,21","cue":["確かめる","袋に手を入れたあと、鳴海の顔に墨がにじむ"],"stage":"30.3","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","hideInk":true,"direction":{"move":[["sleeve",292,407]]}});
    s.say("", "鳴海がヨシオを笑う。", {"talk":false,"focus":"wide"});
    s.say("", "短くヨシオの視点に替わる。", {"talk":false,"focus":"wide"});
    s.say("", "手が袋へ入る。", {"talk":false,"focus":"wide","direction":{"move":[["sleeve",346,358]]}});
    s.say("", "鳴海の顔はまだ普通だ。", {"talk":false,"focus":"wide"});
    s.say("", "一拍おいて墨がにじむ。", {"talk":false,"focus":"wide","direction":{"effectMs":790,"hideInk":false}});
    s.choice("袋に手を入れたあと、鳴海の顔に墨がにじむ", [["確かめる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "悠介に戻すと顔は普通で、木刀が向いている。", {"talk":false,"focus":"wide","direction":{"hideInk":true}});
    s.say("", "間に入り一手防ぐ。", {"talk":false,"focus":"wide"});
    s.say("", "稽古帰りの子が駆け戻る。", {"talk":false,"focus":"wide"});
    s.say("", "先生、礼するの忘れました！", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":4,"title":"自販機前・用務員の視点","loc":"自販機前　用務員の視点","map":"shop.n","actors":"sword-,292,369 H-,480,354 q23,668,362,118 J,198,398,74","cue":["防御","木刀の前に入って一手しのぐ"],"stage":"30.4","history":{"removed":[1,6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.battle({"id":"30.4","foes":[["sword","ヨシオ"]]});
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "ヨシオが木刀を下ろし、礼を返す。", {"talk":false,"focus":"wide"});
    s.say("", "鳴海がその間に去る。", {"talk":false,"focus":"wide"});
    s.say("悠介", "木刀でした。ご主人が、鳴海さんに向けて抜きました", {"talk":true,"focus":"lead"});
    s.choice("円", [["鳴海に電話する",null,null]]);
    s.choice("鳴海と合流した", [["二人で交番へ行く",null,null]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":5,"title":"ひなた湯前・日曜","loc":"ひなた湯前　日曜","map":"spa","actors":"F,206,414 teen-,307,418,114 H,488,411 sword-,585,389,131 q4,806,402,154","cue":["避難させる","少年に円を店まで連れていってもらう"],"stage":"30.5","history":{"removed":[6,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "日曜、ひなた湯の前。", {"talk":false,"focus":"wide"});
    s.say("", "猪が突っ込み、惣菜屋の少年が円をかばう。", {"talk":false,"focus":"wide"});
    s.say("", "昨日と同じヨシオの視点。", {"talk":false,"focus":"wide"});
    s.say("", "上に少年の顔、下に袋から離れた両手。", {"talk":false,"focus":"wide"});
    s.say("", "一拍たっても顔は変わらない。", {"talk":false,"focus":"wide"});
    s.choice("少年に円を店まで連れていってもらう", [["避難させる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("ヨシオ", "家内を店へ", {"talk":true,"focus":"sword"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":6,"title":"ひなた湯前・共闘","loc":"ひなた湯前　共闘","map":"spa","actors":"q4,97,382,119 P,292,369,120 sword-,386,411,130 q4*,668,362,160","cue":["!大イノシシ/突進/たたかう","大イノシシ"],"stage":"30.6","history":{"removed":[2],"dropped":[3,5,6,8,9]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "猪が背後へ回り込んだ。", {"talk":false,"focus":"wide"});
    s.say("ヨシオ", "伏せて！", {"talk":true,"focus":"sword"});
    s.battle({"id":"30.6","foes":[["q4","大イノシシ",60,7,"突進"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"q4_2","music":"town","takeDown":true});
    s.say("", "背後の一頭が吹き飛んだ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":7,"title":"惣菜屋・店先","loc":"惣菜屋　店先","map":"m78","actors":"H,198,398 suit,480,354,104 teen,668,362,104 bag,618,354","stage":"30.7","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "店先の少年に話す。", {"talk":false,"focus":"wide"});
    s.say("", "「宮下鉄平です」。", {"talk":false,"focus":"wide"});
    s.say("", "ヨシオは娘の分のコロッケを一つ包んでもらう。", {"talk":false,"focus":"wide"});
    s.say("悠介", "初めて会ったんですよね。どうして、あの人に奥さんを？", {"talk":true,"focus":"lead","direction":{"bubble":["H","question"]}});
    s.say("ヨシオ", "悪い人間の顔には墨が出るんです。あの子はきれいでした", {"talk":true,"focus":"sword"});
    s.say("", "「昨日の鳴海は、真っ黒だった」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":8,"title":"回想・面接室","loc":"回想　面接室","map":"m27.past","actors":"suit-,317,393,146 o21,347,357,78 guy,626,398,155 ink,612,281,22","cue":["見る","両手はまだ履歴書の上にある"],"stage":"30.8","history":{"removed":[9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "初めて見えたのは？", {"talk":false,"focus":"wide"});
    s.say("ヨシオ", "うちの会社の面接でね", {"talk":true,"focus":"sword"});
    s.say("回想", "数年前 採用面接", {"talk":true,"focus":"wide"});
    s.say("", "扉が開く。", {"talk":false,"focus":"wide"});
    s.say("", "男の顔が上に入った瞬間、墨が広がる。", {"talk":false,"focus":"wide"});
    s.say("", "下の両手は履歴書を持ったまま。", {"talk":false,"focus":"wide"});
    s.say("ヨシオ", "何もしていない人を警戒しろとは、相原に言えなかった", {"talk":true,"focus":"sword"});
    s.say("", "窓の外で、道を聞かれた相原が男を駅へ案内している。", {"talk":false,"focus":"wide"});
    s.choice("両手はまだ履歴書の上にある", [["見る"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "半年後、友人の相原はその男に殺された。", {"talk":false,"focus":"wide"});
    s.say("", "次の帰り道に悠介はいない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":9,"title":"回想・帰り道","loc":"回想　帰り道","map":"m1.past","actors":"suit-,198,398,104 guy,663,394,145 ink,650,286,20 teen-,480,354,104","cue":["見送る","傘を差しかけた青年の顔を見る"],"stage":"30.9","history":{"removed":[6],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "「相原の葬儀のあと 三晩目の帰り道」。", {"talk":false,"focus":"wide"});
    s.say("", "青年が、顔の黒く見える男に傘を差しかける。", {"talk":false,"focus":"wide"});
    s.say("", "ヨシオが立ち止まる。", {"talk":false,"focus":"wide"});
    s.say("", "傘の下の二人が、面接の男と相原が並んで駅へ向かった後ろ姿に一瞬重なる。", {"talk":false,"focus":"wide"});
    s.say("", "店先の語りはもう聞こえない。", {"talk":false,"focus":"wide"});
    s.choice("傘を差しかけた青年の顔を見る", [["見送る"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "同じ道、四晩目。", {"talk":false,"focus":"wide"});
    s.say("", "斬撃音の後、自宅の洗面台でヨシオが吐く。", {"talk":false,"focus":"wide"});
    s.say("", "翌晩、道に青年が現れると泣く。", {"talk":false,"focus":"wide"});
    s.say("", "数年後、同じ洗面台で鼻歌を歌って袖を洗う。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":10,"title":"回想・翌晩","loc":"回想　翌晩","map":"m1.n","actors":"suit-,292,369,104 teen,668,362,104","cue":["立ち止まる","昨日と同じ道に青年が現れた"],"stage":"30.10","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.choice("昨日と同じ道に青年が現れた", [["立ち止まる"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "青年が無事だったことは分かる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":11,"title":"日曜の夜・黒田家","loc":"日曜の夜　黒田家","map":"A3","actors":"F,198,398 school,480,354,104 suit,668,362,104 bag,393,329 o15,574,384,57","stage":"30.11","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "惣菜屋に戻る。", {"talk":false,"focus":"wide"});
    s.say("", "円が夫の胸の油染みをハンカチで押さえる。", {"talk":false,"focus":"wide"});
    s.say("円", "ほら。ポケットに入れるから", {"talk":true,"focus":"partner"});
    s.say("ヨシオ", "片手、空けときたかったんだよ", {"talk":true,"focus":"sword"});
    s.choice("円が手を出した", [["紙包みを渡す",null,null]]);
    s.say("円", "そっちじゃないでしょ", {"talk":true,"focus":"partner"});
    s.say("", "円は包みを返して、空いた方の手をつないだ。", {"talk":false,"focus":"wide"});
    s.say("", "夜、悠介のいない食卓。", {"talk":false,"focus":"wide"});
    s.say("", "コロッケを受け取った凛が、惣菜屋の男の子はどうだったかと聞く。", {"talk":false,"focus":"wide"});
    s.say("父", "うちの会社に欲しいくらいだ", {"talk":true,"focus":"D"});
    s.say("", "凛が鉄平に電話する。", {"talk":false,"focus":"wide"});
    s.say("", "「金曜日、お父さんにちゃんと紹介するね」。", {"talk":false,"focus":"wide"});
    s.say("", "悠介にはこの電話の内容を知らせない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":12,"title":"金曜・１７時・集会所","loc":"金曜　１７時　集会所","map":"hall","actors":"suit-,294,402,149 school-,545,403,123 teen,616,403,147 bag,679,398","cue":["見届ける","凛が鉄平の手を握る"],"stage":"30.12","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["school",506,399],["teen",1040,399],["bag",1103,394]]}});
    s.say("", "五日後の金曜１７時。", {"talk":false,"focus":"wide"});
    s.say("", "集会所へ鉄平が揚げたてのコロッケを持ってくる。", {"talk":false,"focus":"wide","direction":{"move":[["teen",633,403],["bag",696,398]]}});
    s.say("", "凛が手を握る。", {"talk":false,"focus":"wide","direction":{"move":[["school",523,403]]}});
    s.say("", "私たち、付き合ってるの", {"talk":false,"focus":"wide"});
    s.choice("凛が鉄平の手を握る", [["見届ける"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":13,"title":"集会所・父の手","loc":"集会所　父の手","map":"hall","actors":"suit-,294,402,149 sleeve,329,365 school-,545,403,123 teen,616,403,147 bag,679,398","cue":["父の手を見る","鉄平と凛の手が重なった。"],"stage":"30.13","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["school",523,403]]}});
    s.say("", "ヨシオが刀の袋をつかんだ。鉄平の顔は、まだ普通だ。", {"talk":false,"focus":"wide"});
    s.move(510, {"focus":"sleeve","zoom":1.36});
    s.choice("鉄平と凛の手が重なった。", [["父の手を見る"]]);
    s.move(790, {"focus":"wide","sound":"snap","move":[["sleeve",344,350]],"flash":false});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":14,"title":"集会所・ヨシオの視点","loc":"集会所　ヨシオの視点","map":"hall","actors":"suit-,294,402,149 sleeve,329,365 school-,545,403,123 teen,616,403,147 bag,679,398 ink,589,298,23","cue":["鉄平を見る","刀の袋をつかんだまま、一拍。"],"stage":"30.14","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","hideInk":true,"direction":{"move":[["school",523,403]]}});
    s.choice("鉄平が紙袋を差し出した", [["凛が手を握ったところで止める",null,null]]);
    s.say("", "ヨシオの右手が稽古用の竹刀をよけ、真剣の袋をつかんだ。", {"talk":false,"focus":"wide"});
    s.choice("刀の袋をつかんだまま、一拍。", [["鉄平を見る"]]);
    s.move(600, {"focus":"teen","zoom":1.56});
    s.move(890, {"focus":"teen","zoom":1.56,"hideInk":false,"sound":"sweep"});
    s.move(310, {"flash":true,"sound":"slash","caption":"　"});
    s.say("", "鉄平の顔に墨。紙袋の位置は変わっていない。", {"talk":false,"focus":"wide"});
    s.move(550, {"sound":"slash"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":15,"title":"集会所・用務員の視点","loc":"集会所　用務員の視点","map":"hall","actors":"H,292,369 school,386,411,104 teen^,574,384,101 sword,762,397,114","cue":["電話する","救急と警察を呼ぶ"],"stage":"30.15","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "廊下に刃の音が響いた。", {"talk":false,"focus":"wide"});
    s.say("", "悠介が扉を開ける。鉄平が倒れている。", {"talk":false,"focus":"wide"});
    s.choice("救急と警察を呼ぶ", [["電話する"]]);
    s.move(790, {"focus":"wide","sound":"wood","move":[["teen",631,398,"teen^"]],"flash":false});
    s.say("", "救急と警察に連絡した。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":16,"title":"病院・待合室","loc":"病院　待合室","map":"m29","actors":"H,198,398 F,292,369 school,574,384,104 cup,503,343 cup,548,343","route":["凛と一緒に聞きに行く",["惣菜屋から",17],["自販機から",18]],"stage":"30.16","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "待合室の凛が二つのコップを持っている。", {"talk":false,"focus":"wide"});
    s.say("", "一つに砂糖を三つ。", {"talk":false,"focus":"wide"});
    s.say("", "やだ。お父さんのまで買ってる", {"talk":false,"focus":"wide"});
    s.say("凛", "航、来週の金曜、残りの二万な。これで最後だぞって", {"talk":true,"focus":"school"});
    s.say("", "鉄平が手を上げた時、中学生の航が頭をかばったことも話す。", {"talk":false,"focus":"wide"});
    s.say("", "悠介は日曜に父が鉄平を信用したことを伝える。", {"talk":false,"focus":"wide"});
    s.say("", "二万が何の金か確かめるため、惣菜屋と自販機の両方へ行ける。", {"talk":false,"focus":"wide"});
    s.choice("凛と一緒に聞きに行く", [["惣菜屋から",17],["自販機から",18]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":17,"title":"聞き込み・惣菜屋","loc":"聞き込み　惣菜屋","map":"m78.s","actors":"H,292,369 chef,574,384,104 bag,481,361 panel,480,154~今朝の週払い　二万円/早退　六時に航と会う","cue":["自販機へ","誰が誰に渡す金なのかを確かめる"],"route":20,"stage":"30.17","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先に惣菜屋で今朝の週払いは二万円、六時に航に会うため早退したと聞く。", {"talk":false,"focus":"wide"});
    s.say("", "まだ誰が誰に渡す金かは決めない。", {"talk":false,"focus":"wide"});
    s.choice("誰が誰に渡す金なのかを確かめる", [["自販機へ"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "自販機の鳴海に昨冬の恐喝を聞く。", {"talk":false,"focus":"wide"});
    s.say("", "待ち合わせの向かいはガターズの拠点、旧ボウリング場。", {"talk":false,"focus":"wide"});
    s.say("", "未訪問の聞き込み先に戻るために約束の時刻を過ぎることはない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":18,"title":"聞き込み・自販機前","loc":"聞き込み　自販機前","map":"shop.s","actors":"H,292,369 q23,574,384,120","stage":"30.18","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先に自販機前の鳴海に聞く。", {"talk":false,"focus":"wide"});
    s.say("", "「あいつにやられたんだ」。", {"talk":false,"focus":"wide"});
    s.say("", "惣菜屋に行き、今日の給料二万円と六時の待ち合わせを聞く。", {"talk":false,"focus":"wide"});
    s.say("", "鳴海が話した旧ボウリング場の位置と重ねると、ガターズの拠点前だ。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":19,"title":"二件目・惣菜屋","loc":"二件目　惣菜屋","map":"m78.s","actors":"H,292,369 chef,574,384,104 p9,480,354,84","cue":["警察に連絡","旧ボウリング場の位置と待ち合わせを伝える"],"stage":"30.19","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.choice("旧ボウリング場の位置と待ち合わせを伝える", [["警察に連絡"]]);
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "鉄平が以前に脅した事実と、今日も金を取るつもりだったかを分けておく。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":20,"title":"１８時過ぎ・バス停","loc":"１８時過ぎ　バス停","map":"m32.s","actors":"H,292,369 bag,491,366 pin,480,254","cue":["調べる","通学鞄のそばで建物の中から声がする"],"stage":"30.20","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "１８時過ぎ。", {"talk":false,"focus":"wide"});
    s.say("", "バス停の通学鞄を調べると建物の中から声。", {"talk":false,"focus":"wide"});
    s.say("", "旧ボウリング場の貸靴カウンターで航が囲まれている。", {"talk":false,"focus":"wide"});
    s.choice("通学鞄のそばで建物の中から声がする", [["調べる"]]);
    s.move(460, {"focus":"wide","sound":"snap","flash":false});
    s.say("", "残った久我に聞く。", {"talk":false,"focus":"wide"});
    s.say("", "抜けるなら代わりを連れてこいと言われ、鉄平は先週、本当に航を連れてきた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":21,"title":"貸靴カウンター","loc":"貸靴カウンター","map":"m35.d","actors":"P,198,398,120 kid2,480,354,74 q23-,386,411,121 yaku*,668,362,133 yaku,762,397,132","cue":["!出口を塞ぐ二人/足止め/たたかう","出口の男"],"stage":"30.21","history":{"removed":[],"dropped":[1,3,4,6,7]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.battle({"id":"30.21","foes":[["yaku","出口を塞ぐ二人Ａ",36,7,"足止め"],["yaku","出口を塞ぐ二人Ｂ",36,7,"足止め"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"yaku","music":"town","takeDown":true});
    s.say("久我", "俺らの顔、一人ずつ覚えさせてよ。駅で会ったら絶対逃げろって", {"talk":true,"focus":"wide"});
    s.say("", "外へ出て、航本人の話を聞きに行く。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":22,"title":"バス停・給料袋","loc":"バス停　給料袋","map":"m32.n","actors":"H,198,398 kid2,762,397,74 o21,386,411,79 o21,480,354,79 o21,574,384,79 plates,480,204","cue":["裏返す","三枚の袋を金曜日の日付順に並べる"],"puzzle":["三枚の封筒を金曜日の順に並べる","残り六万・四万・二万","残り二万・四万・六万","凛「日付が新しいほど残りが少なくなってる」"],"stage":"30.22","history":{"removed":[4],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "バス停で航の隣に立つ。", {"talk":false,"focus":"wide"});
    s.say("", "出てきたのは惣菜屋の油が染みた給料袋が三枚。", {"talk":false,"focus":"wide"});
    s.choice("油の染みた袋が三枚ある。", [["古い順に裏返す",null,null]]);
    s.label("ask");
    s.choice("三枚の封筒を金曜日の順に並べる", [["残り二万・四万・六万","no"],["残り六万・四万・二万","yes"]], {"solution":1});
    s.label("no");
    s.move(400, {"focus":"wide","sound":"wood"});
    s.say("", "凛「日付が新しいほど残りが少なくなってる」", {"talk":false,"focus":"wide"});
    s.jump("ask");
    s.label("yes");
    s.move(460, {"focus":"wide","sound":"wood","flash":false});
    s.say("", "残り六万、残り四万、残り二万。", {"talk":false,"focus":"wide"});
    s.say("", "取られた八万のうち六万は鉄平が返した。", {"talk":false,"focus":"wide"});
    s.say("", "今日は航が受け取る番だった。", {"talk":false,"focus":"wide"});
    s.say("", "毎週バスが来るまで一緒に待った鉄平が今日は来なかった。", {"talk":false,"focus":"wide"});
    s.say("航", "許したことにはしないでよ", {"talk":true,"focus":"wide"});
    s.say("", "八万、六万、残る二万を凛に伝える。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":23,"title":"バス停・航の話","loc":"バス停　航の話","map":"m32.n","actors":"H,292,369 kid2,574,384,74","stage":"30.23","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("航", "許したことにはしないでよ", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":24,"title":"病院・娘からの電話","loc":"病院　娘からの電話","map":"m29.n","actors":"F,292,369 school,480,354,104 o15,386,411,54","stage":"30.24","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "円は娘を病院に残し警察へ部屋番号を伝える。", {"talk":false,"focus":"wide"});
    s.say("凛", "いつから鉄平の顔が黒かったか、聞いて", {"talk":true,"focus":"school"});
    s.say("", "５号棟で刀を持つヨシオを見つける。", {"talk":false,"focus":"wide"});
    s.say("", "警察に現在地を伝え、階段の子供を逃がす。", {"talk":false,"focus":"wide"});
    s.say("", "後退した父の背後、玄関の姿見は壁を向いている。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":25,"title":"５号棟・玄関","loc":"５号棟　玄関","map":"m38.n","actors":"H,198,398 F,292,369 sword,574,384,137 mirror,744,322","route":["ヨシオが玄関に立った",["いつから黒かったか聞く",27,"asked"],["航にしたことを話す",26]],"stage":"30.25","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("凛", "いつから黒かったのか、お父さんに聞いてきて。", {"talk":true,"focus":"school"});
    s.say("", "５号棟。玄関でヨシオがこちらを見ている。", {"talk":false,"focus":"wide"});
    s.choice("ヨシオが玄関に立った", [["いつから黒かったか聞く",27,"asked"],["航にしたことを話す",26]]);
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":26,"title":"玄関・恐喝の話を先にした","loc":"玄関　恐喝の話を先にした","map":"m38.n","actors":"H,292,369 sword,668,362,139 F,198,398","route":28,"stage":"30.26","history":{"removed":[3],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "航を脅して金を取ったことを先に話す。", {"talk":false,"focus":"wide"});
    s.say("父", "よかった", {"talk":true,"focus":"D"});
    s.say("悠介", "六万円、返していました", {"talk":true,"focus":"lead"});
    s.say("", "それから凛の質問をする。", {"talk":false,"focus":"wide"});
    s.say("父", "日曜から、黒かったですよ", {"talk":true,"focus":"D"});
    s.say("悠介", "日曜、あの人に奥さんを任せましたよね", {"talk":true,"focus":"lead"});
    s.say("", "日曜の店先で本人から聞いた言葉を返す。", {"talk":false,"focus":"wide"});
    s.say("", "父が嘘を認めて撤回する。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":27,"title":"玄関・時期を先に聞いた","loc":"玄関　時期を先に聞いた","map":"m38.n","actors":"H,292,369 sword,668,362,139 F,198,398","stage":"30.27","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "先に凛の言葉どおりに聞く。", {"talk":false,"focus":"wide"});
    s.say("父", "凛が、あの子の手を握った時です", {"talk":true,"focus":"D"});
    s.say("", "それまでは家で揚げ物を食べさせたいと思っていたと話す。", {"talk":false,"focus":"wide"});
    s.say("父", "よかった", {"talk":true,"focus":"D"});
    s.say("", "六万円返していたと続けると、父は悪いことをした方をもう一度聞きたがる。", {"talk":false,"focus":"wide"});
    s.say("", "「日曜から」とは一度も言っていない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":28,"title":"玄関・ヨシオの視点","loc":"玄関　ヨシオの視点","map":"m38.n","actors":"H,316,406,156 ink,324,297,22 sword,645,401,150 mirror,795,363","cue":["視線を移す","刀を振り上げたあと、用務員の顔に墨が出る"],"stage":"30.28","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","hideInk":true});
    s.say("悠介", "『よかった』って言ったことも、凛さんに伝えますか", {"talk":true,"focus":"lead"});
    s.choice("刀を振り上げたあと、用務員の顔に墨が出る", [["視線を移す"]]);
    s.move(600, {"focus":"H","zoom":1.56});
    s.move(890, {"focus":"H","zoom":1.56,"hideInk":false,"sound":"sweep"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":29,"title":"玄関・姿見","loc":"玄関　姿見","map":"m38.n","actors":"mirror,488,379 sword,488,373,145 ink,466,265,22 sword,684,399,151 H,198,398","stage":"30.29","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","hideInk":true});
    s.choice("姿見　鳴海の顔", [["袋へ入った右手を見る",null,null]]);
    s.choice("紙袋を持つ鉄平", [["真剣の袋をつかむ手を見る",null,null]]);
    s.choice("面接室　履歴書を持つ両手", [["戸口の黒い顔を見る",null,null]]);
    s.move(600, {"focus":"sword","zoom":1.56});
    s.move(890, {"focus":"sword","zoom":1.56,"hideInk":false,"sound":"sweep"});
    s.say("", "鏡の中で刀を上げている男の顔が、真っ黒だ。", {"talk":false,"focus":"wide"});
    s.say("ヨシオ", "凛と手をつないだとき、思いましたよ。黒くなれ。黒くなれって。", {"talk":true,"focus":"sword"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":30,"title":"玄関・最初の一撃","loc":"玄関　最初の一撃","map":"m38.n","actors":"P,292,369,120 sword*,668,362,173","cue":["!ヨシオ/大振り/たたかう","ヨシオ"],"stage":"30.30","history":{"removed":[1],"dropped":[2,4,5,7]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("ヨシオ", "伏せて！", {"talk":true,"focus":"sword"});
    s.battle({"id":"30.30","foes":[["sword","ヨシオ",50,7,"大振り"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"sword","music":"town","takeDown":false});
    s.say("", "背後の扉に刀傷が走る。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":31,"title":"玄関・次の一撃","loc":"玄関　次の一撃","map":"m38.n","actors":"P,292,369,120 sword*,668,362,173","cue":["!ヨシオ/大振り/たたかう","ヨシオ"],"stage":"30.31","history":{"removed":[],"dropped":[2,4,5,7,8]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "ヨシオが再び大きく振りかぶる。今度は声がない。", {"talk":false,"focus":"wide"});
    s.battle({"id":"30.31","foes":[["sword","ヨシオ",50,7,"大振り"]],"excluded":[]});
    s.move(590, {"focus":"wide","foe":"sword","music":"town","takeDown":false});
    s.say("", "玄関のたたきに刀が落ちた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":32,"title":"玄関・刀が落ちた","loc":"玄関　刀が落ちた","map":"m38.n","actors":"H,386,411 suit,480,354,104 cop,668,362,104 blade,622,389 F,198,398","cue":["取り押さえる","駆けつけた警官に引き渡す"],"route":{"asked":34,"default":33},"stage":"30.32","history":{"removed":[2],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town","direction":{"move":[["cop",1040,365],["blade",686,352]]}});
    s.say("", "刀が足元まで滑ってきた。", {"talk":false,"focus":"wide","direction":{"move":[["blade",320,419]]}});
    s.choice("駆けつけた警官に引き渡す", [["取り押さえる"]], {"direction":{"move":[["cop",608,377]]}});
    s.move(460, {"focus":"wide","sound":"snap","move":[],"flash":false});
    s.say("", "駆けつけた警官がヨシオの両手に手錠を掛けた。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":33,"title":"病院・過去から話した場合","loc":"病院　過去から話した場合","map":"m29","actors":"H,292,369 school,574,384,104 F,198,398","route":35,"stage":"30.33","history":{"removed":[7],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "恐喝を先に話した時。", {"talk":false,"focus":"wide"});
    s.say("", "連行される父が立ち止まる。", {"talk":false,"focus":"wide"});
    s.say("", "「私が、伏せてって言ったんですか」。", {"talk":false,"focus":"wide"});
    s.say("", "悠介がうなずく。", {"talk":false,"focus":"wide","direction":{"pose":{"H":"nod"}}});
    s.say("", "鉄平の命は助かった。", {"talk":false,"focus":"wide"});
    s.say("", "凛が答えを待っている。", {"talk":false,"focus":"wide"});
    s.say("悠介", "初めは、日曜からだとおっしゃいました", {"talk":true,"focus":"lead"});
    s.say("", "「奥さんを任せましたよねって聞いたら、嘘だったって」。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":34,"title":"病院・時期から聞いた場合","loc":"病院　時期から聞いた場合","map":"m29","actors":"H,292,369 school,574,384,104 F,198,398","stage":"30.34","history":{"removed":[5],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"town"});
    s.say("", "時期を先に聞いた時。", {"talk":false,"focus":"wide"});
    s.say("", "連行される父が「私が、伏せてって言ったんですか」。", {"talk":false,"focus":"wide"});
    s.say("", "その場で聞いた悠介がうなずく。", {"talk":false,"focus":"wide","direction":{"pose":{"H":"nod"}}});
    s.say("", "病院に戻って鉄平が助かったと聞く。", {"talk":false,"focus":"wide"});
    s.say("悠介", "凛さんが手を握ったときだそうです。それまでは、家で揚げ物を食べさせたいって", {"talk":true,"focus":"lead"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":35,"title":"待合室・母と娘","loc":"待合室　母と娘","map":"m29","actors":"H,198,398 F,480,354 school,574,384,104 cup,677,346 cup,718,346","stage":"30.35","history":{"removed":[1,3,5,7,10],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("悠介", "鉄平君が航君から金を取っていたと話したら、お父さん、『よかった』って。……喜んだんです", {"talk":true,"focus":"lead"});
    s.say("凛", "ほかには？", {"talk":true,"focus":"school"});
    s.say("悠介", "二人が手をつないだ時、黒くなれ、黒くなれって思ったと", {"talk":true,"focus":"lead"});
    s.say("凛", "私、手、離してたら……", {"talk":true,"focus":"school"});
    s.say("", "円が娘の隣に座り、凛の手を取った。", {"talk":false,"focus":"wide"});
    s.say("円", "お父さんは、刀のほうを離せたのよ", {"talk":true,"focus":"partner"});
    s.say("", "凛が母の手を握り返す。", {"talk":false,"focus":"wide"});
    s.say("", "砂糖を三つ入れた父の分と自分の分、二つのコップを重ねて捨てる。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":36,"title":"後日・取調室","loc":"後日　取調室","map":"m9","actors":"cop-,292,369,104 suit,574,384,104 o21,480,354,71","stage":"30.36","history":{"removed":[],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("", "後日、取調室。", {"talk":false,"focus":"wide"});
    s.say("取調官", "それで、高梨さん。あなたは今まで何人助けたんですか", {"talk":true,"focus":"wide"});
    s.say("", "ヨシオが挙げられるのは、自分が斬った人の名前だけ。", {"talk":false,"focus":"wide"});
    s.say("", "円は帰宅時刻と袖口のことを証言する。", {"talk":false,"focus":"wide"});
    s.say("", "病室へ戻る。", {"talk":false,"focus":"wide"});
    s.say("凛", "八万、どうやって取ったの", {"talk":true,"focus":"school"});
    s.say("鉄平", "ちょっと、ベッド起こしてくれる？", {"talk":true,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":37,"title":"病室・目を覚ました鉄平","loc":"病室　目を覚ました鉄平","map":"m5","actors":"school-,386,411,104 teen,574,384,104","stage":"30.37","history":{"removed":[1],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("凛", "あの子から、八万円、どうやって取ったの？", {"talk":true,"focus":"school"});
    s.say("", "航に最後の二万円は届いていない。", {"talk":false,"focus":"wide"});
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  }),

  Scenario.define({"person":30,"chapter":38,"title":"二人で過ごす","loc":"夜回りのあと","map":"bld.n","actors":"H,386,411 F-,480,354 o29,574,384,54","date":["その手を握って歩く","「もう一周、回ろうか」今度は足音だけが、静かな団地に響いた。","拍子木を班の新人に渡す。円と悠介は二歩後ろから同じ歩幅でついていく。"],"stage":"30.38","history":{"removed":[1,9],"dropped":[]}}, s=>{
    s.cut({"cut":true,"ms":710,"music":"quiet"});
    s.say("円", "夜回りが終わったら、手が空くね", {"talk":true,"focus":"partner"});
    s.choice("どう答える？", [["その手を握って歩く","love","love"],["友人として過ごす","friends","friends"]]);
    s.label("love");
    s.move(660, {"focus":"wide","sound":"bell"});
    s.say("", "「もう一周、回ろうか」今度は足音だけが、静かな団地に響いた。", {"talk":false,"focus":"wide"});
    s.jump("end");
    s.label("friends");
    s.say("", "拍子木を班の新人に渡す。円と悠介は二歩後ろから同じ歩幅でついていく。", {"talk":false,"focus":"wide"});
    s.label("end");
    s.move(540, {"focus":"wide","out":true,"caption":"　"});
  })
  ]}
};

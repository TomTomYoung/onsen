'use strict';
// Stable production IDs. Actor numbers use the gallery (00 Yusuke, 01 Mio, 31 giant).
// A trial item is never a shop entry or a valid saved purchase.
const WeaponCatalog=(()=>{
  const rows=[
    ["M01","overhead","両手振り下ろし",0,["sword","stick","shinai","katana"],"両手を寄せて頭上に構え、前足を着いてから振り下ろす。","先端寄りで捉え、低く振り抜く。抜刀と突きは含めない。"],
    ["M02","level","両手横振り",1,["bat","pipe","nailBat","echoBat"],"両手を肩の後ろへ引き、踏み込んで腰を回す。","腰の高さを横切る瞬間に当てる。時間差の二撃目は残像だけで見せる。"],
    ["M03","heavy","工具の叩きつけ",0,["wrench","hammer","giantWrench","gravityHammer"],"重い先端を両手で担ぎ、重心を前に落として叩き込む。","工具の頭で当て、膝を沈めて止める。握りの間隔は固定し、吸引は打点から起こす。"],
    ["M04","sweep","長柄の払い",1,["broom","paddle","pole"],"両手を離して持ち、足を開いて低い位置を一方向に払う。","柄の先が正面を通るときに当てる。巨人の電柱は画角を広げて先端を収める。"],
    ["M05","cut","片手斬り",1,["knife","dos","caneBlade"],"短い刃を片手で引き、半歩踏み込んで斜めに切り下ろす。","刃が触れてから手首を返す。仕込み傘は構える前に短い仕込み刃を抜く。"],
    ["M06","shot","引き撃ち",0,["sling"],"前の手で枠を固定し、後ろの手でゴムを頬まで引く。","指を開いて石を放つ。枠を構えたままゴムが戻り、石が届いたときに命中。"],
    ["M07","throw","片手投げ",0,["fire"],"片手で肩の後ろへ振りかぶり、反対の足を踏み出して上から投げる。","顔の前で手を離し、腕を振り切る。瓶が割れた地点で着火。"],
    ["M08","thrust","両手突き",0,["brush","rod","telescope"],"前の手を案内に、後ろの手で押す。後ろ足で地面を蹴り、先端を直進させる。","前足の着地で両手が止まる。伸縮式だけ竿先がさらに伸び、届いた順に当たる。"],
    ["M09","jet","腰だめの噴射",1,["washer","springJet"],"後ろ足を引き、両手で銃身と握りを支え、腰を落とす。","噴射開始で肩が引け、後ろ足で反動を受ける。水と温泉は噴流を替える。"],
    ["M10","spinThrow","回転投げ",1,["basin","bucket","voidBasin"],"片手で縁をつかみ、脇へ引く。腰を水平に回し、前足で止める。","手首を返して横回転をかけて放つ。跳ね返りと吸引は離手後に描く。"],
    ["M11","slap","往復ビンタ",1,["slipper","warpSlipper"],"片手で大きく振りかぶり、踏み込んだ足を残して往復する。","往きと戻りで一発ずつ当てる。瞬間移動は振りかぶる前に終え、背後から向き直る。"],
    ["M12","oneHandStrike","片手打ち",4,["baton","cane"],"片手で肩へ引き、踏み込んで肘を伸ばし、斜めに打ち下ろす。","棒の先を当てて肘を曲げて戻す。握りから打点までの距離をそろえる。"],
    ["M13","punch","正拳突き",2,["gauntlet","rocket","antiGlove"],"片拳を腰に引いて後ろ足を蹴り、腰を回して肩ごと突き出す。","腕が伸びたところで打つ。射出式は外装だけが飛び、裸の拳を残す。吹き飛ばしは標的側に付ける。"],
    ["M14","sidearm","片手射撃",4,["pistol","rayGun"],"足を前後に開き、片腕を目の高さまで上げて狙いを止める。","一発撃って手首が跳ね、照準の高さに戻る。光線銃も単発とする。"],
    ["M15","heave","抱え投げ",31,["crate","vending","truck"],"両脇に手を掛け、膝を伸ばして胸まで抱え上げ、両腕で前へ放る。","両手を同時に離し、上体が前に出る。巨人の二品は持つ位置を巨人の両手幅に合わせる。"],
    ["M16","slam","頭上からの叩きつけ",0,["stool","chair"],"左右に開いた両手で持ち、膝を使って頭上に上げ、上体ごと倒し込む。","下の縁を当て、両腕を低く残す。パイプ椅子は畳んだ状態から始める。"],
    ["M17","whip","しなり打ち",1,["hose","towel"],"片手で根元を握り、踏み込んで腰、肩、手首の順に回し、手を止める。","遅れて走る先端が触れたときに当たる。ホースの巻き付きとタオルのしなりは別に描く。"],
    ["M18","flick","指先投げ",17,["card","splitBlade"],"薄い物を指で挟み、肘を体に寄せて半身になり、手首だけを鋭く返す。","指先を開いて放つ。刃は離手後に分裂させ、各片が標的に届く順に見せる。"],
    ["M19","drill","回転工具の押し込み",0,["drill","powerTool"],"片手で握り、もう一方で前を支える。両肘を締めて前傾し、足で押し込む。","接触中は姿勢を保ち、回転と連続打点を工具側で描く。電動工具は両手持ちの回転式に固定。"],
    ["M20","tripleTap","三連打",1,["beater"],"片手で持ち、足を止めて左右に打ち分け、三打目だけ肩を入れる。","表、裏、表の順で三度当てる。二打目の後は構えに戻らない。"],
    ["M21","palmStrike","長柄の平手打ち",6,["palmPole"],"前後に離した両手で柄を支え、体を横に開いてから踏み込む。","先端の平たい面を頬の高さで一度だけ横から当て、両腕で止める。"],
    ["M22","uppercut","かち上げ",0,["crowbar"],"腰を沈め、両手で曲がった先を膝の脇に引きつける。","踏み込みながら肘を上げ、近い間合いで下から打ち上げる。"],
    ["M23","scoop","すくい上げ",0,["shovel"],"柄の端と中ほどを握る。前膝を深く曲げ、地面すれすれに刃を差し込む。","膝を伸ばしながら前の手で持ち上げる。先端が離れる瞬間に敵が浮く。"],
    ["M24","pick","大上段の振り下ろし",0,["pickaxe"],"両手を離して柄を長く取り、背中を反らして先端を頭の後ろへ回す。","弧の頂点から前の手を引き寄せ、低い位置に突き立てる。引き抜くまで腰を戻さない。"],
    ["M25","orbit","頭上回しからの横薙ぎ",0,["chain"],"片手で頭上に一周させ、軸足を回して肩の高さまで下ろす。","鎖が伸び切ったところから横に薙ぐ。回転を落として手元へ戻す。"],
    ["M26","mow","低い往復払い",0,["mower"],"両手で左右のハンドルを持ち、足を広げ、腰を落としたまま体重を移す。","低い位置で往きと戻りの両方に打点を置く。刃の回転は止めない。"],
    ["M27","fan","大あおぎ",1,["fan"],"両手で柄を握り、体の前を扇面で隠すほど高く引いて、肩から振り下ろす。","扇面が正面を向くときに風を出す。扇面を横に返し、顔を見せて構え直す。"],
    ["M28","plunge","吸着と引き抜き",1,["plunger"],"両手で押しつけ、吸着して一度静止。両足を突っ張り、腰を落としてもう一度引く。","二度目の引きで敵を寄せる。外れた反動で尻もちをつき、立ち直る。"],
    ["M29","pin","押さえ込み",4,["fork"],"両手を広く取り、前足を深く踏み込んで二股の部分を押し当てる。","前膝に体重を残して相手を止める。相手から先端を離してから退く。"],
    ["M30","openThrust","片手突きからの開傘",1,["umbrella"],"閉じた傘を片手で胸元からまっすぐ突き出し、前足を着く。","先が触れた瞬間に開く。肩で反動を受け、傘を閉じてから腕を戻す。"],
    ["M31","cart","押し走り",0,["cart"],"両手でハンドルを握り、前傾のまま小走りから加速する。","衝突で車輪が止まり、次に上体だけが前に出る。片足を前へ出して踏みとどまる。"],
    ["M32","smash","トスとスマッシュ",1,["racket"],"空いた手で球を上げ、落ちてくる間に肩を引き、ラケットを持つ手と反対の足で踏み込む。","ラケットが球を打つ瞬間と、球が標的に当たる瞬間を分ける。"],
    ["M33","extinguish","抜栓とホース噴射",0,["extinguisher"],"片手で容器を支え、逆の手で栓を抜いてホースを取る。腰を落とし、足を開く。","容器側の手でレバーを握り、ホースの先を扇状に振る。噴射を止めてから下ろす。"],
    ["M34","bow","弓射",5,["arrow"],"横向きに足を開き、矢をつがえる。弓を押す腕と弦を引く肘を左右に開く。","弦を放して引き手を後ろに残す。矢の到達まで弓を支え、残心を取る。"],
    ["M35","cuff","手首の拘束",4,["cuffs"],"一歩詰め、片手で相手の手首を取り、逆の手で輪を掛ける。","輪が閉じたら相手が止まる。手首のない敵にはこの動作を割り当てない。"],
    ["M36","canopy","開傘して受ける",1,["portal"],"後ろ足を引き、両手で傘を先に開く。傘の内側を飛来する攻撃へ向ける。","縁を傾けて攻撃を受け、吸い込みが終わってから傘を閉じる。"],
    ["M37","jack","設置と持ち上げ",0,["jack"],"片膝をつき、標的の接地面の手前側に受け皿を差し入れ、片手で台座を支える。","逆の手でレバーを押し下げ、標的の片側を浮かせる。下ろして回収してから立つ。"],
    ["M38","belt","腰での装着と起動",2,["belt"],"腰の前で左右の留め具を合わせ、足を開いて敵の方へ向き直る。","片手でバックルを押し、反対の腕を振り開いて変身姿勢で止める。"],
    ["M39","purify","左右の祓い",5,["gohei"],"胸の前で柄を支え、小さく踏み出して紙垂を左、右、左へ振る。","最後の振りで祓いを発動。紙垂が落ち着いてから胸元へ戻す。"],
    ["M40","pray","合掌して数珠を繰る",5,["beads"],"足をそろえて輪を両手に掛け、胸元で合掌しながら指で珠を繰る。","指を止めて発動。一拍置いて手を下げる。"],
    ["M41","hat","帽子からの取り出し",17,["hat"],"片手で帽子の縁を持ち、反対の手を深く差し込んで中をのぞく。","手を抜きながら口を相手へ向け、縁を越えたところで中身を見せる。"],
    ["M42","gravity","装置の照準と起動",17,["graviton"],"片腕で装置を胸の前に支え、体ごと向きを決め、逆の手をスイッチに置く。","押した指が止まった後に標的側で重力場を出す。装置を支えたまま解除する。"],
    ["M43","direct","指差し指令",17,["robot"],"ロボットに視線を送り、次に標的へ顔を向け、一歩踏み出して片腕を伸ばす。","指先が止まってからロボットが動く。使用者は腕を伸ばしたまま静止し、視線をロボットへ誘導する。"]
  ];
  const trials=[
    ["echoBat","時間差バット","blunt"],
    ["giantWrench","巨大モンキーレンチ","blunt"],
    ["gravityHammer","重力ハンマー","blunt"],
    ["pole","電柱","blunt"],
    ["dos","ドス","slash"],
    ["caneBlade","仕込み傘","slash"],
    ["brush","デッキブラシ","blunt"],
    ["rod","物干し竿","puncture"],
    ["telescope","伸縮自在の物干し竿","puncture"],
    ["washer","高圧洗浄機","neutral"],
    ["springJet","温泉噴射銃","neutral"],
    ["basin","洗面器","blunt"],
    ["bucket","湯桶","blunt"],
    ["voidBasin","ブラックホール洗面器","neutral"],
    ["slipper","スリッパ","blunt"],
    ["warpSlipper","瞬間移動スリッパ","blunt"],
    ["baton","警棒","blunt"],
    ["cane","ステッキ","blunt"],
    ["gauntlet","強化手甲","blunt"],
    ["rocket","ロケットパンチ","blunt"],
    ["antiGlove","反重力グローブ","blunt"],
    ["pistol","拳銃","shot"],
    ["rayGun","光線銃","shot"],
    ["crate","牛乳瓶ケース","blunt"],
    ["vending","自動販売機","blunt"],
    ["truck","軽トラック","blunt"],
    ["stool","風呂椅子","blunt"],
    ["chair","パイプ椅子","blunt"],
    ["hose","ゴムホース","blunt"],
    ["towel","濡れタオル","blunt"],
    ["card","トランプ","slash"],
    ["splitBlade","分裂カッター","slash"],
    ["drill","電動ドリル","puncture"],
    ["powerTool","電動工具","neutral"],
    ["beater","布団叩き","blunt"],
    ["palmPole","改造五寸釘平手棒","puncture"],
    ["crowbar","バール","blunt"],
    ["shovel","雪かきスコップ","blunt"],
    ["pickaxe","ツルハシ","puncture"],
    ["chain","チェーン","blunt"],
    ["mower","草刈り機","slash"],
    ["fan","サウナ用大団扇","neutral"],
    ["plunger","ラバーカップ","neutral"],
    ["fork","さすまた","neutral"],
    ["umbrella","折り畳み傘","puncture"],
    ["cart","台車","blunt"],
    ["racket","卓球ラケット","shot"],
    ["extinguisher","消火器","neutral"],
    ["arrow","破魔矢","shot"],
    ["cuffs","手錠","neutral"],
    ["portal","次元傘","neutral"],
    ["jack","油圧ジャッキ","neutral"],
    ["belt","変身ベルト","neutral"],
    ["gohei","御幣","neutral"],
    ["beads","数珠","neutral"],
    ["hat","シルクハット","neutral"],
    ["graviton","重力発生装置","neutral"],
    ["robot","実験用ロボット","neutral"]
  ].map(([id,name,attribute])=>({id,name,attribute}));
  const families=rows.map(([code,id,name,actor,members,stance,cue])=>
    ({code,id,name,actor,members,stance,cue,base:members[0]}));
  const trialIds=new Set(trials.map(w=>w.id));
  const actorId=n=>n===31?-2:n-1;
  // Test-battle parameters. Unknown attributes are neutral. These numbers are not shop balance.
  const projectiles={
    washer:220,springJet:220,basin:360,bucket:360,voidBasin:360,pistol:150,rayGun:150,
    crate:380,vending:380,truck:380,card:260,splitBlade:260,fan:250,racket:230,extinguisher:200,
    arrow:270,gohei:240,hat:310,graviton:260,robot:460
  };
  const areas={gravityHammer:115,voidBasin:125,basin:105,pole:125,splitBlade:135,crate:105,vending:105,
    truck:105,chain:126,mower:118,fan:130,extinguisher:112,graviton:130,chair:76,stool:76};
  const assists={portal:'次の被害を半減',beads:'気合＋2',belt:'次の通常攻撃を強化'};
  const support=new Set(Object.keys(assists));
  function profile(id) {
    const flight=projectiles[id]||0,radius=areas[id]||0;
    const range=flight?410:id==='telescope'?680:
      ['pole','brush','rod','cart','hose','towel','fork','chain','mower'].includes(id)?315:245;
    const atk=radius?5:flight?4:6;
    return {flight,radius,splash:radius ? .5 : 0,range,atk};
  }
  function request(){
    if(typeof location==='undefined')return null;
    const query=new URLSearchParams(location.search),weapon=query.get('rehearse');
    if(!weapon)return null;
    const family=families.find(f=>f.members.includes(weapon));
    if(!family)return null;
    let actor=family.actor;
    if(family.code==='M01'&&query.get('performer')==='01')actor=1;
    return {actor,weapon,id:actorId(actor)};
  }
  return {families,trials,actorId,profile,support,assists,request,trial:id=>trialIds.has(id)};
})();
if(typeof module!=='undefined')module.exports=WeaponCatalog;

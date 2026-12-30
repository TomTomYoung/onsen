# シナリオスクリプトと想定図

茜編の序１と序２は [akane-prologue.js](../js/akane-prologue.js) に書く。ゲームは同じ章を [AkaneStory](../js/akane-story.js) の冒頭に取り込み、[想定図](../scenario.html) はその章の指定された瞬間を描く。台詞、話者、立ち位置、カメラ、小物はここで一度だけ指定する。

ゲームの「イベント確認 → 野中 茜 → 想定図」から開く。左右キーでコマを送り、「全場面」でコマの間の動作や発話も確認できる。スライダーは動作の途中を表示する。「指定の瞬間へ」で原稿の指定に戻る。説明は見出しに表示し、無言のコマでは会話欄を空ける。戦闘には開始時のHPと操作欄が出る。

## ゲーム内で命令を試す

「イベント確認 → シナリオAPI」から開く。茜編の序１・序２の再生中は画面上の「API · s.move」などを押すか、I キーで現在の命令を開く。確認中は元の再生が止まる。戻るボタンか Esc で元の場面を続けられる。想定図の「API 確認」からもそのコマに対応する命令を開ける。

左の選択欄では命令の種類を絞り込み、隣の選択欄では実行箇所を選ぶ。矢印で前後に送り、「台本順に戻す」で絞り込みを解除する。コード欄には実際の引数を表示する。たとえば変数で渡したカメラの設定は数値の配列に展開される。実行前と実行後を比較し、時間のある動作は再生、停止、スライダーで途中の位置を確認する。

序１と序２の210命令と24か所の `shot` を台本の順に収録。単独の `pose` と `pause` は練習用の場面に分けている。`battle` は標準の操作例で各手の直前を確認できる。`visit` ではフィールドの移動を省略し、「到着先」で次の場面を表示する。

例として `offer` の「offerBag」を選んで台本順に戻し、`receiveBag`、`gone`、`openBag` まで進める。集金袋を差し出してから手渡すまでの所有者と、開封時に三通の封筒が悠介の手元に移る様子を確認できる。

## 一場面を書く

```js
const square = Scenario.define({
  stage:'example.square',title:'遊び場',
  actors:{hero:'悠介',mugi:'女の子',akane:'女の人'}
},s=>{
  s.cut('start','play','遊び場',{hero:[258,370,-152,'look'],mugi:[115,366,109,'child']});
  s.voice('call','akane','麦！',{as:'女の声',reveal:{mugi:'麦'}});
  s.shot('母親の声');
  s.enter('entrance','akane',[1070,351,161,'momRun'],210);
  s.move('arrival','akane',[589,348,161],510);
  s.say('answer','mugi','お母さん！');
  s.move('stepAside','hero',[274,309,145],350);
  s.move('reunion','mugi',[466,378,108],710,{lanes:{mugi:22}});
  s.shot('麦が駆け寄る',0.65);
});
```

章内の各命令の先頭は固有の合図名。原稿を直しても同じ出来事には同じ名前を使う。命令を並べた順に進み、発話は決定入力、戦闘は決着、移動は動作終了で次へ進む。通常は一人ずつ動かす。音、操作、待機を台詞として書かない。

## 命令

座標は横960、縦536の舞台上の足元。表示範囲は960×456。位置は `[x,y,高さ,絵のID,回転角]`。負の高さは左右反転。高さ以降を省略すると直前の値を引き継ぐ。カメラは `[中心x,中心y,倍率]`。時間の単位はミリ秒で、移動距離とカメラ移動に必要な時間を再生側が確保する。

| 命令（先頭の合図名を省略） | 用途 |
| --- | --- |
| `cut(map,place,poses,cam,group)` | 場所と配置を切り替える。配置は人物IDや小物IDから位置への対応表。 |
| `enter(id,pos,ms,opts)` / `move(id,pos,ms,opts)` | 登録と移動。歩いて登場する人物は画面外に登録し、次に画面内へ移動させる。 |
| `face(id,'left' または 'right',ms)` / `pose(id,sprite,ms,opts)` | 向きや絵を足元の位置を変えずに更新する。 |
| `exit(id,ms)` | 退場を確定する。歩いて去る場合は直前に画面外へ動かす。 |
| `stage(ms,poses,opts)` | 変身、二人一組の絵、配置の一括変更。抱擁なら `remove:['mugi'],group:{mugi:'akane'}` で麦も話せる。 |
| `camera(cam,ms)` / `pause(ms)` | 注目点を移す、または無言で待つ。 |
| `say(id,body,opts)` / `voice(id,body,opts)` | 画面内の台詞と、画面外の声や電話。声は `as:''` で名前を伏せられる。`reveal` で台詞中に出た名前を次の発話から使う。 |
| `offer(item,from,to,ms,poses,opts)` / `receive(...)` | 差し出しても所有者は変わらない。指定した相手が受け取った時点で移る。 |
| `give(item,from,to,ms,poses,opts)` / `put(item,owner,ms,poses,opts)` | 一動作の手渡しと設置。 |
| `open(item,owner,ms,poses,{afterExit})` | 容器を開ける。中身の所有者を確定する。指定した人物の退場前ならエラー。 |
| `choice(body,label,flag)` | 確認操作一つを待ち、必要ならフラグを立てる。 |
| `visit(destination)` | 本編で操作をフィールドに戻す。目的地に着くと次の命令から再開する。 |
| `battle(config)` | 既存の対戦処理を呼ぶ。相手は `foe`、二人目は任意の `partner`。茜編では防御、反撃、敗北、再戦をゲーム側が処理する。 |
| `shot(title,progress=1)` | 合図名の不要な注記。直前の命令の0〜1の時点を想定図にする。ゲームの命令数は変わらない。 |

`opts` には `cam`、`lanes`（横切る際の縦方向の迂回量）、`order`、`sound`、`music`、`fx`、`remove`、`group` を指定できる。絵のIDと背景は既存の [AkaneArt](../js/akane-art.js) を使う。小物の描画用IDは `props`、所有者を追う物は `items` に宣言する。絵に描き込まれている小物を単独で動かすときは、持ち手を空手の絵に差し替える。

## 実行と検査

[Scenario.define](../js/scenario.js) が宣言をプレーンデータに変換し、重複した合図、画面外の通常発話、未登場の相手、受け渡しの矛盾などを章名と合図名付きで報告する。演出の意味や絵同士の重なりは想定図と実機で確認する。

[ScenarioPlayer](../js/scenario-player.js) の `prepare` は現在のコマと移動計画を作る。`draw` と `dialogue` を両画面で共用する。`advance` に入力を渡すと戦闘や確認操作が進む。想定図は `rehearse` が独立した状態で同じ処理を実行し、戦闘では標準の操作例で決着させる。移動先までのフィールド操作と反撃中の入力演出は本編で確認する。

セーブには章と合図名を記録する。再開時はその直前までの配置だけを組み直し、所持金、報酬や操作を再実行しない。旧版の数値位置にも対応。保存した合図を削除した場合は章の先頭から再開する。序３以降や別人物の分岐は既存の実行経路を維持している。

```sh
node tools/revision.cjs
node tests/scenario.cjs
node tests/episode-stage.cjs
node tests/story-script.cjs
node tests/scenario-board.cjs
node tests/scenario-inspector.cjs
node tests/akane-prologue.cjs
node tests/akane.cjs
node tests/proof-project.cjs
node tools/revision.cjs --check
```

ブラウザ試験には Playwright と Chromium を使用する。実行ファイルは環境変数 `CHROME` で指定できる。`node tools/scenario-portable.cjs 出力先.html` でその時点のスクリプトと素材を単体HTMLにまとめられる。出力先には新しいファイル名を指定する。単体版とHTTPで開いた想定図はPNG保存に対応。通常版をファイルから直接開いたときは印刷とPDF保存を使える。

命令の確認画面から始める単体版は `node tools/scenario-portable.cjs Onsen-API.html --api` で作成できる。

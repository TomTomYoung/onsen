# 通常攻撃の属性とモーション系統

**属性**で敵との相性を判定し、**モーション系統**で人物の動作を選ぶ。武器 ID でそれぞれを引く。木刀は打撃、日本刀は斬撃だが両方とも両手振り下ろし。カッターと日本刀は斬撃だが、手の数と軌道が違う。

## 戦闘判定

| 属性 | 装備 |
| --- | --- |
| 打撃 | 木の棒・木刀・竹刀・鉄パイプ・金属バット・ハンマー・大レンチ・竹ぼうき・湯かき棒 |
| 斬撃 | カッター・日本刀 |
| 刺突 | 釘バット |
| 射撃 | パチンコ |
| 火炎 | 火炎瓶 |
| 無属性 | 装備なし。人物ごとの固有攻撃 |

通常攻撃の属性、気合増加量、装甲無視、飛翔時間、巻き込み半径と倍率を `js/weapon-rules.js` に登録する。刺突の釘バットにも装甲による軽減が適用される。大レンチの装甲無視は武器固有の効果。速攻・貫き打ちは装備の外見を使い、ダメージは技の規則に従う。

敵の `affinity` は属性別の百分率。例えば `{slash:150, blunt:50}` で斬撃は1.5倍、打撃は0.5倍。未設定と無属性は等倍。本編の既存の敵はすべて未設定。周囲への攻撃では、各対象の威力を決めてからその敵の倍率を一度掛け、小数点以下を切り上げる。甲羅・装甲などの軽減はその後。

[図鑑で澪の日本刀と木刀を比較](https://tomtomyoung.github.io/onsen/motion.html#01/act/katana/compare?weak=slash)。「標的の相性」を斬撃弱点から斬撃耐性に変えると、日本刀は29から10に変わり、木刀は14のまま。比較の数値は主対象の減少HP。相性設定は図鑑内の試し打ちだけに適用する。

## モーション系統

図鑑の「全身動作」で番号を選ぶと、その動作を描いた人物に切り替わる。「原画」で25枚を確認し、「並べて比較」で同じ人物の武器だけを替えられる。「模擬戦で試す」から本編と同じ戦闘画面を開き、Aで実演、Rで図鑑へ戻る。

通常装備14種のうち、その武器を使う全身原画がある組み合わせは悠介8通り・澪10通り。他の430通りは元の持ち物を外した簡易表示。試作58件は表の実演者が模擬戦で扱う。通常の購入、装備、セーブには加えない。試作の数値は動作確認用で、企画にある確率効果・特殊効果の一部は未実装。属性未定のものは等倍で計算する。

| 番号 | 動作 | 実演者 | 通常装備 | 試作 |
| --- | --- | --- | --- | --- |
| M01 | 両手振り下ろし | 悠介・[三浦 澪](https://tomtomyoung.github.io/onsen/motion.html#01/act/sword/compare) | [木刀](https://tomtomyoung.github.io/onsen/motion.html#00/act/sword)・[木の棒](https://tomtomyoung.github.io/onsen/motion.html#00/act/stick)・[竹刀](https://tomtomyoung.github.io/onsen/motion.html#00/act/shinai)・[日本刀](https://tomtomyoung.github.io/onsen/motion.html#00/act/katana) | — |
| M02 | 両手横振り | 三浦 澪 | [金属バット](https://tomtomyoung.github.io/onsen/motion.html#01/act/bat)・[鉄パイプ](https://tomtomyoung.github.io/onsen/motion.html#01/act/pipe)・[釘バット](https://tomtomyoung.github.io/onsen/motion.html#01/act/nailBat) | [時間差バット](https://tomtomyoung.github.io/onsen/motion.html#01/act/echoBat) |
| M03 | 工具の叩きつけ | 悠介 | [大レンチ](https://tomtomyoung.github.io/onsen/motion.html#00/act/wrench)・[ハンマー](https://tomtomyoung.github.io/onsen/motion.html#00/act/hammer) | [巨大モンキーレンチ](https://tomtomyoung.github.io/onsen/motion.html#00/act/giantWrench)・[重力ハンマー](https://tomtomyoung.github.io/onsen/motion.html#00/act/gravityHammer) |
| M04 | 長柄の払い | 三浦 澪 | [竹ぼうき](https://tomtomyoung.github.io/onsen/motion.html#01/act/broom)・[湯かき棒](https://tomtomyoung.github.io/onsen/motion.html#01/act/paddle) | [電柱](https://tomtomyoung.github.io/onsen/motion.html#01/act/pole) |
| M05 | 片手斬り | 三浦 澪 | [カッター](https://tomtomyoung.github.io/onsen/motion.html#01/act/knife) | [ドス](https://tomtomyoung.github.io/onsen/motion.html#01/act/dos)・[仕込み傘](https://tomtomyoung.github.io/onsen/motion.html#01/act/caneBlade) |
| M06 | 引き撃ち | 悠介 | [パチンコ](https://tomtomyoung.github.io/onsen/motion.html#00/act/sling) | — |
| M07 | 片手投げ | 悠介 | [火炎瓶](https://tomtomyoung.github.io/onsen/motion.html#00/act/fire) | — |
| M08 | 両手突き | 悠介 | — | [デッキブラシ](https://tomtomyoung.github.io/onsen/motion.html#00/act/brush)・[物干し竿](https://tomtomyoung.github.io/onsen/motion.html#00/act/rod)・[伸縮自在の物干し竿](https://tomtomyoung.github.io/onsen/motion.html#00/act/telescope) |
| M09 | 腰だめの噴射 | 三浦 澪 | — | [高圧洗浄機](https://tomtomyoung.github.io/onsen/motion.html#01/act/washer)・[温泉噴射銃](https://tomtomyoung.github.io/onsen/motion.html#01/act/springJet) |
| M10 | 回転投げ | 三浦 澪 | — | [洗面器](https://tomtomyoung.github.io/onsen/motion.html#01/act/basin)・[湯桶](https://tomtomyoung.github.io/onsen/motion.html#01/act/bucket)・[ブラックホール洗面器](https://tomtomyoung.github.io/onsen/motion.html#01/act/voidBasin) |
| M11 | 往復ビンタ | 三浦 澪 | — | [スリッパ](https://tomtomyoung.github.io/onsen/motion.html#01/act/slipper)・[瞬間移動スリッパ](https://tomtomyoung.github.io/onsen/motion.html#01/act/warpSlipper) |
| M12 | 片手打ち | 久野 紫乃 | — | [警棒](https://tomtomyoung.github.io/onsen/motion.html#04/act/baton)・[ステッキ](https://tomtomyoung.github.io/onsen/motion.html#04/act/cane) |
| M13 | 正拳突き | 野中 茜 | — | [強化手甲](https://tomtomyoung.github.io/onsen/motion.html#02/act/gauntlet)・[ロケットパンチ](https://tomtomyoung.github.io/onsen/motion.html#02/act/rocket)・[反重力グローブ](https://tomtomyoung.github.io/onsen/motion.html#02/act/antiGlove) |
| M14 | 片手射撃 | 久野 紫乃 | — | [拳銃](https://tomtomyoung.github.io/onsen/motion.html#04/act/pistol)・[光線銃](https://tomtomyoung.github.io/onsen/motion.html#04/act/rayGun) |
| M15 | 抱え投げ | 巨人 | — | [牛乳瓶ケース](https://tomtomyoung.github.io/onsen/motion.html#31/act/crate)・[自動販売機](https://tomtomyoung.github.io/onsen/motion.html#31/act/vending)・[軽トラック](https://tomtomyoung.github.io/onsen/motion.html#31/act/truck) |
| M16 | 頭上からの叩きつけ | 悠介 | — | [風呂椅子](https://tomtomyoung.github.io/onsen/motion.html#00/act/stool)・[パイプ椅子](https://tomtomyoung.github.io/onsen/motion.html#00/act/chair) |
| M17 | しなり打ち | 三浦 澪 | — | [ゴムホース](https://tomtomyoung.github.io/onsen/motion.html#01/act/hose)・[濡れタオル](https://tomtomyoung.github.io/onsen/motion.html#01/act/towel) |
| M18 | 指先投げ | 神谷 千景 | — | [トランプ](https://tomtomyoung.github.io/onsen/motion.html#17/act/card)・[分裂カッター](https://tomtomyoung.github.io/onsen/motion.html#17/act/splitBlade) |
| M19 | 回転工具の押し込み | 悠介 | — | [電動ドリル](https://tomtomyoung.github.io/onsen/motion.html#00/act/drill)・[電動工具](https://tomtomyoung.github.io/onsen/motion.html#00/act/powerTool) |
| M20 | 三連打 | 三浦 澪 | — | [布団叩き](https://tomtomyoung.github.io/onsen/motion.html#01/act/beater) |
| M21 | 長柄の平手打ち | 森 吉乃 | — | [改造五寸釘平手棒](https://tomtomyoung.github.io/onsen/motion.html#06/act/palmPole) |
| M22 | かち上げ | 悠介 | — | [バール](https://tomtomyoung.github.io/onsen/motion.html#00/act/crowbar) |
| M23 | すくい上げ | 悠介 | — | [雪かきスコップ](https://tomtomyoung.github.io/onsen/motion.html#00/act/shovel) |
| M24 | 大上段の振り下ろし | 悠介 | — | [ツルハシ](https://tomtomyoung.github.io/onsen/motion.html#00/act/pickaxe) |
| M25 | 頭上回しからの横薙ぎ | 悠介 | — | [チェーン](https://tomtomyoung.github.io/onsen/motion.html#00/act/chain) |
| M26 | 低い往復払い | 悠介 | — | [草刈り機](https://tomtomyoung.github.io/onsen/motion.html#00/act/mower) |
| M27 | 大あおぎ | 三浦 澪 | — | [サウナ用大団扇](https://tomtomyoung.github.io/onsen/motion.html#01/act/fan) |
| M28 | 吸着と引き抜き | 三浦 澪 | — | [ラバーカップ](https://tomtomyoung.github.io/onsen/motion.html#01/act/plunger) |
| M29 | 押さえ込み | 久野 紫乃 | — | [さすまた](https://tomtomyoung.github.io/onsen/motion.html#04/act/fork) |
| M30 | 片手突きからの開傘 | 三浦 澪 | — | [折り畳み傘](https://tomtomyoung.github.io/onsen/motion.html#01/act/umbrella) |
| M31 | 押し走り | 悠介 | — | [台車](https://tomtomyoung.github.io/onsen/motion.html#00/act/cart) |
| M32 | トスとスマッシュ | 三浦 澪 | — | [卓球ラケット](https://tomtomyoung.github.io/onsen/motion.html#01/act/racket) |
| M33 | 抜栓とホース噴射 | 悠介 | — | [消火器](https://tomtomyoung.github.io/onsen/motion.html#00/act/extinguisher) |
| M34 | 弓射 | 安井 香織 | — | [破魔矢](https://tomtomyoung.github.io/onsen/motion.html#05/act/arrow) |
| M35 | 手首の拘束 | 久野 紫乃 | — | [手錠](https://tomtomyoung.github.io/onsen/motion.html#04/act/cuffs) |
| M36 | 開傘して受ける | 三浦 澪 | — | [次元傘](https://tomtomyoung.github.io/onsen/motion.html#01/act/portal) |
| M37 | 設置と持ち上げ | 悠介 | — | [油圧ジャッキ](https://tomtomyoung.github.io/onsen/motion.html#00/act/jack) |
| M38 | 腰での装着と起動 | 野中 茜 | — | [変身ベルト](https://tomtomyoung.github.io/onsen/motion.html#02/act/belt) |
| M39 | 左右の祓い | 安井 香織 | — | [御幣](https://tomtomyoung.github.io/onsen/motion.html#05/act/gohei) |
| M40 | 合掌して数珠を繰る | 安井 香織 | — | [数珠](https://tomtomyoung.github.io/onsen/motion.html#05/act/beads) |
| M41 | 帽子からの取り出し | 神谷 千景 | — | [シルクハット](https://tomtomyoung.github.io/onsen/motion.html#17/act/hat) |
| M42 | 装置の照準と起動 | 神谷 千景 | — | [重力発生装置](https://tomtomyoung.github.io/onsen/motion.html#17/act/graviton) |
| M43 | 指差し指令 | 神谷 千景 | — | [実験用ロボット](https://tomtomyoung.github.io/onsen/motion.html#17/act/robot) |

### 時間と判定

シートの絵は1動作25枚。M01は2人分あり、武器を使う全身動作が44本、武器を外した固有攻撃が32本。既存の37本は動作番号を維持し、新しい39本を後ろに追加した。既存セーブ内の動作番号を変えないよう、どちらの配列も並べ替えない。

- `js/weapon-catalog.js` の行で番号・代表者・武器を対応させる。人物番号は図鑑の00〜31。戦闘では悠介が−1、巨人が−2、住人が0〜29。
- `js/motion-clips.js` のコマ番号は0始まり。原画を何秒見せるかは開始時刻の配列で制御する。飛び道具は離手と着弾を別に、連撃は各打点を別に登録する。効果は `js/battle.js` で一度ずつ処理し、描画中にダメージを加えない。
- M28は10枚目で吸着し、15枚目で引き寄せる。M36・38・40は自分に発動する補助動作で、次の被害を半減、力ため、気合を2回復。攻撃対象のHPは変化しない。
- `assets/acts/` に、個別のシートと共用する人物・武器の透過シートを格納した。武器を持たないコマでは武器層を透明にする。旧来の軸指定方式はM01・02・03・05に残す。

## 全身原画を共用できる条件

前後の手の間隔、当てる方向と高さ、踏み込む足、振り抜きと反動が合うこと。両手を開いて押し込む竿と、両手を寄せて振り下ろす木刀には別の全身画が要る。吸いついたカップを引きはがす、傘が開いた反動でよろけるといった姿勢の変化も独立した動作にする。

### 既存のモーション系統に武器を足す

1. `js/progression.js` に装備のID・名称・価格・攻撃力・射程・行動間隔・説明を登録し、`js/weapon-rules.js` に属性と武器固有の効果を登録する。`js/weapon-catalog.js` の該当行の武器配列の末尾にIDを加える。先頭は原画に描かれた基準武器なので維持する。
2. `js/weapon-art.js` にアイコンと打点を入れる。簡易表示では掌の位置で握らせ、基準武器の打点に先端が届くよう長さと軸を合わせる。手ぬぐいや本がある絵には持たせない。
3. M01・02・03・05なら `js/weapon-rig.js` の `skins` に武器の画素を定義する。引数は握りからの距離、先端からの距離、軸から横への距離。透明部分は値を返さない。木の棒の定義一つを、悠介と澪で共用している。既存の手の軌道はそのまま使い、別の動作番号も原画25枚の複製も作らない。
4. 命中音は `js/battle-sound.js` に装備IDで登録する。新しい種類の効果を足すときは `js/battle.js` で戦闘データを読む。モーション名から属性や効果を判定しない。
5. 図鑑の「並べて比較」で、握り、顔や足と重なる区間、頭上、命中、振り抜き、復帰を順に見る。左右キーで原画を送り、Hで打点を確認する。新しい組み合わせに合わせてテストの想定数も更新する。

### 人物に新しい系統の全身画を足す

- 元のキャラクターに合わせて全身を一枚ずつ描く。1コマ128×112、足元は (60,104)。左上から横5列、縦5行。既定の2秒間に対して `starts`、`contact`、`weight`、`offset` を60分の1秒単位で決める。打点は足元から右へ `reach`、上へ `height`。
- 新しいクリップは `js/motion-clips.js` の末尾に追加する。既存の `js/weapon-attacks.js` は登録順を固定する。既存の番号はセーブに残る。最初の34動作のうち悠介の2本は `js/attack-art.js` で登録している。
- M01・02・03・05で持ち替えに対応する原画には `js/weapon-rig.js` の `axes` と `overlaps` をクリップID別に用意する。各コマについて、拳から露出する柄の根元と先端をシート上の絶対座標で記録する。完全に体に隠れるときは `null`。髪・指・足と重なる区間を保護し、基準武器の輪郭を消してから新しい武器を描く。最初の描画で合成したシートを再利用する。基準武器は元の絵をそのまま使う。
- 新しい基準武器の形に合わせて消去範囲と柄の幅を実測する。曲がる物、伸縮する物、手から離れる物には、専用の軌跡や解放の指定を用意する。一本の直線のまま流用しない。

### 新しいシートの取り込み

白背景の5×5の元絵を作業フォルダに m28.png などの名前で置く。共用武器は緑色で塗り分け、指と衣装は通常の色で描く。次の例は M28 だけを取り込む。変換には sharp が必要。元絵は作業用で、ゲームは変換済みの WebP を読む。

```sh
node tools/import-motion-cells.cjs /path/to/originals 28
node tools/build-motion-layers.cjs /path/to/originals/cells 28
```

## 検証

`node tests/motion-catalog.cjs` で43系統の選択、72件の25コマ、22件の飛翔・発射、補助の対象、追撃、模擬戦からの復帰、セーブの分離を検査する。引数に単体版HTMLを渡すと、図鑑部分だけを検証する。

`node tools/revision.cjs` で本編と図鑑の参照を更新する。Playwright と Chromium を用意し、`node tests/weapon-rules.cjs` で属性倍率と原画の独立性、`node tests/weapon-motion.cjs` で分類の重複・漏れ、左右の接近、同時刻の動作、武器の打点、気合、持ち替え中の一時停止を確認する。`node tests/motion.cjs` は全組み合わせの描画、`node tests/party-attacks.cjs` は本編の命中と復帰を検証する。

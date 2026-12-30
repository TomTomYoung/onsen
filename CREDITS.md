# 湯けむり団地

このプロジェクトでは次のライブラリとフォントを同梱しています。

* [Phaser 3.90.0](https://github.com/phaserjs/phaser/tree/v3.90.0) — [MIT](vendor/Phaser-LICENSE.md)
* [DotGothic16](https://github.com/fontworks-fonts/DotGothic16) — [SIL Open Font License 1.1](vendor/DotGothic16-LICENSE.txt) ／ @fontsource/dotgothic16 5.3.2

背景、人物の顔、戦闘用の人物と敵、巨人の別案は本作用に画像生成で制作しました。戦闘とイベント用に透過シートにまとめ、腕、桶、光線、着弾、回復はゲーム内で動かしています。標準の歩行絵は本作の戦闘絵を参照して画像生成で制作し、４方向のアニメーション用に組みました。旧版ではDotEditorで作成した歩行絵と、ゲーム内でドット単位に描画する初期の歩行絵を選べます。

茜編とシナリオAPIの歩行原画（storyWalk.webp）は本作の人物画をもとに全身の連続ポーズを画像生成し、接地位置をそろえて収録しました。

基本動作と待機の原画（storyPoses.webp）は本作の悠介・茜・麦の立ち絵を参照して、各人物28枚ずつ画像生成しました。

シナリオ用に本作の人物・衣装を参照して生成した連続原画を、背景の透過、足位置の調整、コマの選定を経て収録しました。住民29人の基本動作（storyLead0〜5.webp）、脇役・敵・変身姿72種類の移動と待機（storyCast0〜2.webp）、横向きと手前への走り（storyRun.webp）、母娘の再会・お辞儀・悠介の驚き（storyMeet.webp）が対象です。

発表会の舞台と廊下、裏山の渓流と露天風呂、発表会の登場人物、団地の遊具や設備、30人の仕事道具も本作用に画像生成で制作しました。

裏山３エリアの地面、樹木、岩、駅と橋、滝裏と旅館、隠し場所12室、新しい敵24体、建物や設備、戦闘中の仕掛けも本作用に画像生成で制作しました。キャラクターとオブジェクトは透過シートにまとめています。

団地（town.mp3）、戦闘（battle.mp3）、勝利（victory.mp3）の３曲は本作用に生成し、ゲーム内の再生に合わせて長さと音量を調整しました。

戦闘の掛け声は本作用に Sound で合成した男女の声から、通常攻撃と強打用に各３種類を切り出し、音量を調整しました。武器の振り音や命中音は Web Audio API で合成します。

## フィールドの録音素材

[TomTomYoung/AIMusic](https://github.com/TomTomYoung/AIMusic/tree/89ecd07680553c9b22cfd98939edd882df1bec33/assets) の録音素材41点を使用しました。元データ上の表示はCC0が38点、米国国立公園局のパブリックドメインが3点です。[録音者・公開元・ライセンス表示・変換前のWAVのハッシュ](audio/field/sources.json) と [編集原稿](audio/field/scenes.json) を同梱しています。音の使い方と変換条件は [フィールド音響](docs/field-sound.md) に記載しています。

# 言葉の魔法使いフィン　人物画研究室 Phase 2.6

**気になるしぐさから再生できます。** 下のリンクは絵が変化する時点で停止して開きます。時間を左端に戻してスペースを押すと、予備動作から見られます。接触は¼倍速、しぐさの意味や会話の間は1倍速がおすすめです。

[前髪をかき上げる](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-001)　・　[一口かじる](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-002)　・　[瓶の水を読む](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-003)　・　[ミレアの顔](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-004)　・　[糸をつまむ](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-005)　・　[六人の余韻](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-007)　・　[決闘の最後](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-008)

[今回の修正記録](PHASE_2_6_CHANGELOG.md)　・　[同じ時刻の比較画像と動画](VISUAL_COMPARISON.md)　・　[動作と性能の再検証](VERIFICATION.md)

表情「通常」で固有動作を選ぶと、その人の演技に合わせて表情も変化します。別の表情を選べばその指定を優先します。ミレアの造形は一種類です。今回の変更対象外の教室9人配置では、人物が黒板を一部覆います。

[比較デモを開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/)　・　[画像から見る](VISUAL_COMPARISON.md)　・　[人物手帳](CHARACTER_DESIGN.md)

![学院と町の九人](docs/phase26/lineup.jpg)

**個人ごとの原画を用意せず、同じ学校と町に暮らしているように描けるか。** [Phase 2](../character-art-phase2/README.md) のフィン、ロッタ、ニルスに、同級生二人、教師二人、町の商人、老魔法使いを加えた。人物はすべてコード描画。三人と同じ制服のまま、前髪の癖、手が先に動く瞬間、目を伏せる速さまで比べられる。

本編 v0.1.0 から独立した展示。新しい人物と会話・短い実演は検討用の案。本編の物語、セーブや設定、戦闘、進行にはつながらない。

## 開き方

上の公開ページか、このリポジトリ内の [index.html](index.html) を新しい Edge / Chrome などで開く。インストール、ビルド、通信サービスは不要。手元では本編と過去の研究室を含む `beyond9` の相対配置を保つ。大きい画面では人物と操作盤が左右に、狭い画面では上下に並ぶ。小画面での会話は横向き推奨。

## 見どころと操作

| 画面 | 比べ方 |
| --- | --- |
| 集合 | 「生徒」「大人」などを選ぶ。人物名を押すと一人ずつ出し入れできる。「一般生徒」は前回の試験用。「身長統一」を切ると足元を揃えて背の差が見える。 |
| 個人 | 絵を押して開く。全身・上半身・顔の切替、表情、動作、向き、反転、装備、背景を選べる。固有動作は人物ごとに選択肢の名前が変わる。 |
| 顔比べ | まず名前と装備を消して白黒に。次に同じ表情でカラー、影絵を試す。眼帯は人物の特徴として残る。 |
| 表情 | 一人につき基本10種と固有1種を静止表示。顔を押すとその表情を拡大。 |
| 会話 | 7組の掛け合い。絵を押すか Enter で進む。「前へ」で聞き手の反応も見直せる。 |
| 探索 | 5か所で3・6・9人と倍率100〜120%を比較。人物をドラッグすると足の位置で前後が変わる。間隔変更で手動配置を解除。物も選べる。下の詠唱盤は占有範囲の見本。 |
| 実演 | 授業、木剣での実技、二人の決闘、花の舞う教室。時間を戻して先生の手元や同級生の反応を見る。 |
| 計測 | 人数、描画品質、解像度、背景、複製や再利用の有無を選び、タブを前面にして計測。舞台は配役固定。結果をコピーできる。 |

スペースで再生・停止。時間つまみで任意の瞬間へ。個人と表情では左右キーで人物を移る。ドラッグで画面移動、ホイールまたは＋／−で拡大縮小、倍率表示か 0 で元の構図に戻す。H または右上の枠で操作欄を隠し、同じ位置のボタンか Esc で戻す。PNG は絵の部分を保存する。切り抜き用には個人で背景「透過」を選ぶ。計測時は倍率固定。

## 記録

[技術設計](TECHNICAL_DESIGN.md)　・　[作画ガイド](CHARACTER_ART_GUIDE.md)　・　[性能測定](PERFORMANCE.md)　・　[動作検証と再試験](VERIFICATION.md)　・　[制作側の評価](EVALUATION.md)

ONE PROMPT WORLDS Beyond9　原作・ゲームデザイン・物語　Claude Opus 5.6 ／ Beyond版・人物画研究室　GPT-6.3 Astra

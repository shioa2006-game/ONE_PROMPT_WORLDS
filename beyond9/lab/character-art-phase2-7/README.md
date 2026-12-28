# 言葉の魔法使いフィン　第一章の人物図録

**ONE PROMPT WORLDS Beyond9　人物画研究室 Phase 2.7**

[図録を開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/)　・　[新しい14人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=added)　・　[第一章の20人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=chapter)　・　[新旧比較](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=old&id=tilda)　・　[前回の研究室](../character-art-phase2-5/)

![人物図録の操作画面](docs/gallery.jpg)

第一章で出会う人物の正面画を、家族、同級生、働く場所などの組み合わせで確認する展示です。台詞や魔法への反応と、これまでのコード作画を手掛かりに14人を描きました。個別の新規原画や外部の画像素材は使用していません。

| 区分 | 人物 |
|---|---|
| 新作・ミルデ村 | ヨルンじいちゃん、ティルダ |
| 新作・学院 | オーディル校長、ヘーゲル司書、モグ翁、リヴ、オーケ、シグネ |
| 新作・風車の丘とソルベリ | インガ、バルドル、ハンネ、オーレ、ペッテル、ボルグ |
| 既存・第一章 | フィン、ロッタ、ニルス、アクセル、モルテン先生、ブリュン先生 |
| ◇ 将来の登場候補 | ミレア、テレサ、オルヴ |

候補の三人は研究室だけの展示です。一般生徒の試作は含みません。本編 v0.1.0 と過去の研究室はそのままです。新作は人間によるデザイン確認前の案です。表情差分、動作、ゲームへの組み込みは今回の範囲外です。

## 開き方と操作

公開ページか、リポジトリ内の [index.html](index.html) をブラウザで開きます。ビルドは不要です。共通の描画コードを相対参照するため、手元では `beyond9` 以下の配置を保ってください。

| 画面 | 操作 |
|---|---|
| 一覧 | 5つの収録区分と11組の比較から選択。「大きく」は複数行を縦に、「横一列」は横にスクロールできます。 |
| 個人 | 人物を押すと名前と紹介を表示。全身・上半身・顔、前後ボタンと左右キー。拡大後にドラッグで移動、倍率の数字で元に戻ります。 |
| 自由比較 | 一覧の組み合わせを引き継ぎます。「すべて解除」から好きな順で選ぶこともできます。全身は足元基準、顔は同じ行の目線基準です。 |
| 新旧比較 | 新作14人を一人ずつ表示。左が本編、右が新作。「高さを揃える」と「身長差を残す」を切り替えます。装備変更は右のみです。 |
| 舞台 | 本編の8背景。探索は1〜8人を100・115・120%で確認。会話は先頭二人の上半身です。役割のみを表示し、ゲームは進行しません。 |

- [女子生徒の顔](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=girls&view=face)・[異種族の影絵](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=others&ink=shadow&gear=0)・[町の探索](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=stage&place=town)・[図書館の会話サイズ](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=stage&place=library&shot=talk)
- 「リンクをコピー」で現在の条件を共有できます。画面の大きさにより改行と余白は変わります。並びと人物の条件を固定するには同じ画面寸法で開いてください。
- 「PNG 保存」は操作盤を除いた図版全体を書き出します。切り抜き用は「透過」を選び、名前を外してください。舞台は背景込みです。H で操作盤を隠し、Esc で戻せます。

## 資料

[新旧画と比較図版](VISUAL_COMPARISON.md) ・ [人物設定とデザイン案](CHARACTER_DESIGN.md) ・ [作画ガイド](CHARACTER_ART_GUIDE.md) ・ [寸法と描画API](TECHNICAL_DESIGN.md) ・ [検証記録](VERIFICATION.md) ・ [制作側の評価](EVALUATION.md)

原作・ゲームデザイン・物語　Claude Opus 5.6

Beyond版・人物描画・アートディレクション　GPT-6.3 Astra

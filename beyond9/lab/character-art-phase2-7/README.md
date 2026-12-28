# 言葉の魔法使いフィン　第一章の人物図録

**ONE PROMPT WORLDS Beyond9　人物画研究室 Phase 2.7.2**

[図録を開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/)　・　[新しい14人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=added)　・　[第一章の20人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=chapter)　・　[新旧比較](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=old&id=tilda)　・　[前回の研究室](../character-art-phase2-5/)

## Phase 2.7.2　手の甲から道具へ

[道具を持つ5人を比較](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?group=tools) ・ [修正報告](PHASE_2_7_2_REFINEMENT.md) ・ [修正前後の画像](VISUAL_COMPARISON.md#phase-272) ・ [検証と描画時間](VERIFICATION.md#phase-272)

![フィン、ロッタと町の職人3人。身長差を残した全身画](docs/grip272/lineup.png)

「一覧」の「道具を持つ手」で、杖・槌・金槌・麺棒・点灯竿を持つ5人を並べられます。まず肩から道具までの輪郭を見て、装備を外した手と比べてください。個人表示で拡大し、手元までドラッグできます。図録の「新旧比較」は本編と研究室の比較です。2.7.1との比較は上の図版をご覧ください。

## Phase 2.7.1　道具を持つ手と会話の向き

以下は前回の記録です。図録のリンク先は最新版です。

[修正報告](PHASE_2_7_1_REFINEMENT.md) ・ [同じ条件での比較図版](VISUAL_COMPARISON.md#phase-271) ・ [検証と描画時間](VERIFICATION.md#phase-271)

- [バルドルの握りを400%で確認](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?id=uncle&bg=white&zoom=400&x=0.54&y=-0.07)。2.7.1 当時の親指と人差し指の重なりは下の画像の右側です。
- [ボルグと町の職人たち](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=pick&ids=lotta,inga,uncle,borg&line=strip&bg=white)。白黒に切り替えると、肘と前掛けの裾の影を比べられます。
- [ニルスの本を200%で確認](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?id=nils&bg=white&zoom=200&x=0.12&y=-0.03)。装備を外すと右手を下ろします。
- [図書館の会話](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=stage&place=library&shot=talk)では司書を右に置いています。[左に置いた例](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-7/?mode=stage&place=town&shot=talk&party=hegel,mogo)から「司書を右に配置」を押すと、二人の立ち位置だけを交換できます。

![バルドルの右手。左は2.7、右は2.7.1](docs/refinement/grip4.png)

## Phase 2.7 からの収録内容

![公開当初の人物図録](docs/gallery.jpg)

第一章で出会う人物の正面画を、家族、同級生、働く場所などの組み合わせで確認する展示です。台詞や魔法への反応と、これまでのコード作画を手掛かりに14人を描きました。個別の新規原画や外部の画像素材は使用していません。

| 区分 | 人物 |
|---|---|
| 新作・ミルデ村 | ヨルンじいちゃん、ティルダ |
| 新作・学院 | オーディル校長、ヘーゲル司書、モグ翁、リヴ、オーケ、シグネ |
| 新作・風車の丘とソルベリ | インガ、バルドル、ハンネ、オーレ、ペッテル、ボルグ |
| 既存・第一章 | フィン、ロッタ、ニルス、アクセル、モルテン先生、ブリュン先生 |
| ◇ 将来の登場候補 | ミレア、テレサ、オルヴ |

候補の三人は研究室だけの展示です。一般生徒の試作は含みません。本編 v0.1.0 と過去の研究室はそのままです。Phase 2.7 公開後の人間の感想と Dots の観察に基づいて静止画を調整しました。2.7.1 の全身画を見た人間の指摘を受けて、2.7.2 では職人3人の手の向きを調整しました。表情差分、動作、ゲームへの組み込みは今回の範囲外です。

## 開き方と操作

公開ページか、リポジトリ内の [index.html](index.html) をブラウザで開きます。ビルドは不要です。共通の描画コードを相対参照するため、手元では `beyond9` 以下の配置を保ってください。

| 画面 | 操作 |
|---|---|
| 一覧 | 5つの収録区分と12組の比較から選択。「大きく」は複数行を縦に、「横一列」は横にスクロールできます。 |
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

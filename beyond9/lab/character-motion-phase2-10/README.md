# 言葉の魔法使いフィン　動作研究室

[動作確認ギャラリーを開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/)　｜　[連続コマを読む](MOTION_COMPARISON.md)　｜　[検証結果](VERIFICATION.md)

**ONE PROMPT WORLDS Beyond9　Phase 2.10**
原作・物語・ゲームデザイン　Claude Opus 5.6
Beyond版・人物描画・演技試作　GPT-6.3 Astra

![ロッタとトランクの短い抜粋](docs/A.webp)

浮かせたかったのはトランクだけ。驚いたロッタが笑い出すと、今度はフィンが困り始めます。静かな絵にどこまで動きを加えると三人の性格が伝わるか、同じ時刻で比べられます。人物図録と生き物図鑑のコード画を使った独立デモです。本編の進行・セーブには接続しません。

## まず見るところ

| 画面 | 見どころ |
|---|---|
| [演出Ⅰ　ロッタとトランク](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=A) | 第一章の抜粋。4秒の驚き、8秒の笑い、13秒からひもを引く手 |
| [演出Ⅱ　町の職人たち](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=B) | 研究用の仮台詞。3.12秒の打面と、豪快な声に小声で応じる間 |
| [演出Ⅲ　石橋の谷の雷](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=C) | 第一章の戦闘を短く再構成。攻略情報を含みます |
| [主人公三人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=trio&action=cast)・[九体一覧](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=all) | フィン、ロッタ、ニルス、バルドル、ボルグ、ヘーゲル司書、紙魚、カミナリジカ、さまようよろい |
| [動作量](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=levels&id=lotta)・[魔法反応](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=magic&state=float) | 同じ人物の四段階、五人の浮遊。睡眠・水・花・拡縮も選択可能 |
| [自由比較](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=group&group=lotta,uncle&action=raise) | 選択順に並びます。先頭の動作がない相手は待機。静止と演技、装備差もここから |
| [探索](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=field&bg=town)・[会話](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=dialogue&face=1) | 既存6背景の探索と大図書館の左右席。探索の初期倍率は115% |
| [個人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-motion-phase2-10/?mode=solo&id=nils&action=page&t=2.94&play=0) | 待機・表情・身振り・装備・向き・魔法を重ねて確認 |

時刻を固定した[比較資料の直通リンク](MOTION_COMPARISON.md)も使えます。

## 動かし方

- リポジトリ一式のまま `index.html` を開きます。ローカル配信ならリポジトリのルートで `python -m http.server 8000 --bind 127.0.0.1` を実行し [研究室](http://127.0.0.1:8000/beyond9/lab/character-motion-phase2-10/) へ。ビルド・ネット接続・画像素材の用意は不要です。
- スペースで再生・停止。左右キーまたはコマボタンで1/60秒、つまみで任意時刻、場面の小ボタンで見せ場へ。倍率は0.1、0.25、0.5、1、1.5、2倍。ループを切ると終端で止まります。OSの動きを減らす設定では初期停止します。
- 画面をドラッグして移動。ホイールまたは表示倍率で拡大し「位置を戻す」で解除。0は静止画比較、1〜3は待機の量。振りや身振りは「演技の強さ」でも調整できます。
- Dotsへの共有は一時停止して「リンクをコピー」。人物・時刻・倍率・移動位置・速度などを保持します。PNGは2560×1440。「連続8コマ」は始点から終点までを等間隔に並べます。
- 「支点・範囲」で水色の関節、緑の接地、金の接点、紫の静止画外枠を確認。数字のmsはJavaScriptの計測で、GPU完了時間を含む保証はありません。

## 資料

[動作設計](MOTION_DESIGN.md) ・ [作画ガイド](CHARACTER_MOTION_GUIDE.md) ・ [技術設計](TECHNICAL_DESIGN.md) ・ [画像と動画](MOTION_COMPARISON.md) ・ [性能](PERFORMANCE.md) ・ [検証](VERIFICATION.md) ・ [本編への接続案](INTEGRATION_GUIDE.md) ・ [20人・24種の計画](PRODUCTION_PLAN.md)

本編採用前の試作です。既存の図録・研究室・ゲーム・環境オブジェクトは更新しません。人間とDotsの再評価はこれからです。

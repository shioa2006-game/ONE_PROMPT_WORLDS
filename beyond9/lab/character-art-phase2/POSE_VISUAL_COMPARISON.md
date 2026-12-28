# Phase 2.1　ポーズの修正前後

[比較デモ](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/) ・ [原因と変更箇所](POSE_FIX_REPORT.md) ・ [再検証](VERIFICATION.md)

二段の連続画像は**上が修正前、下が修正後**。同じ列は同じ時刻、画角、倍率。右へ時間が進む。装備と反転を比べる三段・四段の画像だけは全段が修正後。

[修正前](https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/tree/7f235157391d00c39d6b02ca31c44f8958f9e044/beyond9/lab/character-art-phase2)と現在のページを Edge で開き、単独表示をそれぞれ撮影した。連続画像は[撮影スクリプト](tools/pose_frames.py)で比較表示と同じ二つの描画関数を使って撮影した。画像をクリックすると原寸を確認できる。

## Dots と同じ条件で見る

1363×936、D、High、通常、標準装備、生成り、正面、反転なし、100%。「同期比較」は再生できる。動作を切り替えるときは同じ番号のリンクから入り直すと、時刻と倍率が戻る。

| 指摘 | 動作 | 秒 | 修正前 | 修正後 | 同期比較 |
|---|---|---:|---|---|---|
| 001 | 11 腰に手 | 2.00 | [旧画面](docs/pose21/original-1.jpg) | [新画面](docs/pose21/current-1.jpg) | [再生](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/?pose=001)・[比較画面](docs/pose21/ui-001.jpg) |
| 002 | 12 読む | 1.40 | [旧画面](docs/pose21/original-2.jpg) | [新画面](docs/pose21/current-2.jpg) | [再生](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/?pose=002)・[比較画面](docs/pose21/ui-002.jpg) |
| 003 | 13 担ぐ | 2.00 | [旧画面](docs/pose21/original-3.jpg) | [新画面](docs/pose21/current-3.jpg) | [再生](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/?pose=003)・[比較画面](docs/pose21/ui-003.jpg) |
| 004 | 09 歩く | 0.25 | [旧画面](docs/pose21/original-4.jpg) | [新画面](docs/pose21/current-4.jpg) | [再生](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/?pose=004)・[比較画面](docs/pose21/ui-004.jpg) |
| 005 | 07 うつむく | 3.50 | [旧画面](docs/pose21/original-5.jpg) | [新画面](docs/pose21/current-5.jpg) | [再生](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/?pose=005)・[比較画面](docs/pose21/ui-005.jpg) |
| 005 | 07 うつむく | 3.60 | [旧画面](docs/pose21/original-6.jpg) | [新画面](docs/pose21/current-6.jpg) | [再生後に時刻指定](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2/?pose=005)・[比較画面](docs/pose21/ui-005.jpg) |

## 回帰確認　三人の15動作

追加の目視用に、Edge で同じ `Uniform.actor` を使い、各動作の代表点を1枚にまとめた。修正後の D、High、正面、標準装備。左上から番号順に 1.20、1.40、1.04、1.50、0.90、1.30、1.37、1.60、0.35、1.00、2.00、1.25、1.10、2.20、1.43 秒。握った手だけでなく、手を振るときや打撃時の指の開き方も見比べられる。

![15動作と三人](docs/pose21/matrix.jpg)

## POSE-001　ロッタが腰に手を添える

画面右、袖とベルトの間に注目。肘が先に開き、四指が腰の側面に沿う。戻るときは指が下を向いてから腕が降りる。

![ロッタの腰に手　画面右、袖とベルトの間に注目](docs/pose21/wrist.jpg)

左の肘を張っても肩が持ち上がりすぎず、反対の手は金槌を下げた姿勢を保つ。

![ロッタの腰に手　左の肘を張っても肩が持ち上がりすぎず、反対の手は金槌を下げた姿勢を保つ](docs/pose21/wrist-full.jpg)

動作13でも左手は同じ手形を使う。中央のバックルと留め具が見える。

![ロッタの腰に手　動作13でも左手は同じ手形を使う](docs/pose21/hip-ready.jpg)

中庭の動作11。縮小時は指の本数より、肘と腰にできる三角形の余白が手掛かりになる。

![ロッタの腰に手　中庭の動作11](docs/pose21/field-study.jpg)


## POSE-002　ニルスの魔法書

動作12の開き始め。1.10〜1.40秒を0.05秒ずつ進める。星の裏表紙が背を回り込み、両腕も開く。

![ニルスの魔法書　動作12の開き始め](docs/pose21/binding.jpg)

動作12。旧版は袖が紙面を覆う。新版は読者側にページ、観客側に装丁があり、袖の先に指がのる。

![ニルスの魔法書　動作12](docs/pose21/book-watch.jpg)

全身と本の位置。胸の前まで持ち上げ、3.50秒には身体の横に戻り始める。

![ニルスの魔法書　全身と本の位置](docs/pose21/book-full.jpg)

読書中の瞳とページ。2秒のめくりは紙の上端で表現している。

![ニルスの魔法書　読書中の瞳とページ](docs/pose21/book-poses.jpg)

動作13。正面に開いたときの背と左右の表紙の継ぎ目。

![ニルスの魔法書　動作13](docs/pose21/book-ready.jpg)

動作14。詠唱で視線を上げ、発光が本の上に残る。

![ニルスの魔法書　動作14](docs/pose21/book-cast.jpg)

閉じる側を拡大。閉じた後、画面右の手を離して身体の横に下ろす。

![ニルスの魔法書　閉じる側を拡大](docs/pose21/release.jpg)

修正後の動作12。上から「なし」「閉じた状態」「動作に連動」「開いた状態」。開き固定は初めから両手で支える。

![ニルスの魔法書　修正後の動作12](docs/pose21/book-gear.jpg)

修正後・左右反転。上から High、Standard、Light。装丁の線が減っても手と背の位置は変わらない。

![ニルスの魔法書　修正後・左右反転](docs/pose21/mirror-nils.jpg)

中庭の動作12。画面左端のニルスの本と肘に注目。

![ニルスの魔法書　中庭の動作12](docs/pose21/field-watch.jpg)

中庭の動作14。縮小しても開いた本の形と詠唱位置を確認できる。

![ニルスの魔法書　中庭の動作14](docs/pose21/field-cast.jpg)


## POSE-003　ロッタの金槌

髪を後ろへ逃がして、槌頭の下端が肩に掛かるようにした。旧版の髪と重なる位置から、柄を斜めに握る姿勢へ。

![ロッタの金槌　髪を後ろへ逃がして、槌頭の下端が肩に掛かるようにした](docs/pose21/hammer.jpg)

両腕と首を一緒に見る。腰に添えた手と反対側へ上体の重みを受ける。

![ロッタの金槌　両腕と首を一緒に見る](docs/pose21/hammer-full.jpg)

持ち上げる途中の0.58〜0.78秒。柄は一時カフスの手前を通る。握りの縁と柄の連続性を見る。

![ロッタの金槌　持ち上げる途中の0.58〜0.78秒](docs/pose21/grip.jpg)

修正後・左右反転。上から High、Standard、Light。リボンの端と槌頭の間は角度により狭くなる。

![ロッタの金槌　修正後・左右反転](docs/pose21/mirror-lotta.jpg)

中庭の動作13。三人が同時に道具を構える。

![ロッタの金槌　中庭の動作13](docs/pose21/field-ready.jpg)


## POSE-004　三人の歩行

フィン。目盛りを固定し、0.25秒と0.50秒の画面右の靴底を追う。

![三人の歩行　フィン](docs/pose21/feet-fin.jpg)

ロッタ。スカートの裾と靴の間で膝が曲がり、靴の下に接触影が残る。

![三人の歩行　ロッタ](docs/pose21/feet-lotta.jpg)

ニルス。0.75〜1.25秒は支持脚が画面左へ交代する。

![三人の歩行　ニルス](docs/pose21/feet-nils.jpg)

中庭。三人の足元と背景の草花の位置を比較。

![三人の歩行　中庭](docs/pose21/walk-field.jpg)

フィンのループ境界。中央の4.00秒と右隣の0.00秒を見る。

![三人の歩行　フィンのループ境界](docs/pose21/loop-fin.jpg)

ロッタのループ境界。靴底の位置を揃えて踏み替える。

![三人の歩行　ロッタのループ境界](docs/pose21/loop-lotta.jpg)

ニルスのループ境界。足元は時刻から復元できる。

![三人の歩行　ニルスのループ境界](docs/pose21/loop-nils.jpg)


## POSE-005　三人の表情復帰

ロッタ。3.50秒から3.60秒の切り替わりを、口を閉じた表情から口角が上がる過程に変更。

![三人の表情復帰　ロッタ](docs/pose21/down-lotta.jpg)

フィン。まばたきの後、眉の角度が和らいでから微笑みに戻る。

![三人の表情復帰　フィン](docs/pose21/down-fin.jpg)

ニルス。目を開く時刻を少し遅らせ、控えめな笑みへ戻す。

![三人の表情復帰　ニルス](docs/pose21/down-nils.jpg)

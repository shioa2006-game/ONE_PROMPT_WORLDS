# Phase 2.6　指先、目線、しぐさの終わり

修正前は [d777651 の研究室](https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/tree/d77765148b401f024cbdb94f81621d07b6804794/beyond9/lab/character-art-phase2-5)。版名と確認用のリンクを更新し、同じ URL で公開する。本編、過去のデモ、装備の効果や物語、三人の造形は変更していない。

人間からの指摘はミレアの髪の量。Dots の提出資料は髪の量を含む今回の七件と、移植時に扱う配置の課題を含む。以下の原因は実装調査、修正後の見立ては制作側の Edge 目視。[自動試験](VERIFICATION.md)は描画・座標・進行の確認で、しぐさが自然に見えるかは[画像と動画](VISUAL_COMPARISON.md)で別に比較する。

共通の再現条件は正面、反転なし、High、装備あり、通常表情と固有動作。操作盤は1363×936、図版は各組の目線と倍率を揃えた。各項の「開く」は停止状態から再生できる。

## P25-004　ミレアの髪と顔　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-004)

- **以前と原因**　頭頂から眉までの大きな色面に加え、横の房と後髪が頬の外で重なり、目と頬の見える面積が相対的に小さかった。
- **変更と結果**　指定のD案で [pupils.js](pupils.js) の上部の丸み、前髪、落ち影、横の跳ねと三つ編みの付け根を別々に作画。目基準の頭頂を約−170から−140、左右の張りを約±130から±110へ寄せた。目の大きさ、毛先のリズム、水滴飾り、制服の寸法を保ち、ごく小さな表情が目に入りやすくなった。
- **確認と移植**　[顔](docs/phase26/mirea-face.jpg)・[上半身](docs/phase26/mirea-upper.jpg)・[全身](docs/phase26/mirea-full.jpg)・[ロッタとの比較](docs/phase26/pair-color.jpg)・[生徒](docs/phase26/students.jpg)。通常、固有、白黒、影絵、会話、探索を確認。縮小時は飾りの形が読みにくいので、編み髪と輪郭を小さい画質でも残す。新しい髪の量への人間の再評価は未実施。

## P25-001　アクセル　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-001)

指が額に留まり、毛先がほとんど追従せず敬礼に見えた。[pupils.js](pupils.js) で顎を上げながら指を入れ、前髪の根元を留めて一房だけを起こし、遅れて戻る輪郭と影を描いた。手が離れた後の片笑いも独立させた。[連続画](docs/phase26/axel.jpg)の0.80、1.00、1.74、2.00、2.30、2.80、3.00秒と[会話1/5](docs/phase26/talk-0.jpg)で、指と一緒に額が見え、手が離れてから髪が跳ね返る。角度は正面中心の作画。髪型やカメラ角を変える際は指の目標も一緒に直す。

## P25-002　モルテン先生　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-002)

持ち上げたパンが口を覆い続け、食べた後の手掛かりがなかった。[teachers.js](teachers.js) で0.95秒付近に口を開き、一口のあと少し離す。かじり跡が見え、頬と口髭が二度動く。講義の指はそのまま。[0.90〜2.50秒](docs/phase26/morten.jpg)と[会話5/5](docs/phase26/talk-1.jpg)で確認。縁の欠けを奥へ回して一周をつなぐ。食べ進めた量の永続化はしない。実際の台詞には噛む間と読点を合わせたい。

## P25-003　ミレアの観察　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-003)

以前は腕が上がっても相手を見たままだった。[pupils.js](pupils.js) で瓶へ目を移してから首を傾け、目盛りを追って小さな発見を挟み、視線を先に戻す。液面の水平を瓶と独立して描く。手ぶらでは瓶を追わない。[0.80、2.00、3.10秒ほか](docs/phase26/mirea.jpg)と[会話4/5](docs/phase26/talk-3.jpg)、反転、装備両条件、3画質で確認。水の慣性は簡易表現。探索で小さく見せる際にも首の時間差を残す。

## P25-005　テレサ　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-005)

以前は糸の終点と指の重なりが曖昧だった。[town.js](town.js) で手首から見た点 (6, −28) を糸と光と支点で共有。人差し指、糸、手前の親指と爪の順で重ね、以前の張りと緩みを残した。[固有の推移](docs/phase26/tera.jpg)・[構える／反転](docs/phase26/tera-cast.jpg)・[会話3/5](docs/phase26/talk-5.jpg)で確認。探索の倍率では爪まで判別しにくい。手の向きを追加するときは指の前後順も見直す。

## P25-007　六人の表情復帰　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-007)

以前は腕の動きの量が閾値を下回った瞬間、3.30〜3.40秒で顔全体が通常へ切り替わった。[cast.js](cast.js) に人ごとの移行時刻を置き、各人物の表情表から瞼、眉、頬、口元を補間。話者が台本で固有の演技を行う場合は [stage.js](stage.js) から明示する。目を開いたあとにも笑みが少し残る。[モルテン](docs/phase26/return-morten.jpg)・[テレサ](docs/phase26/return-tera.jpg)ほか[全員の記録](VISUAL_COMPARISON.md)で確認。3〜4秒の補間値は0.01秒刻みで検査。手動指定を優先するため、表情を直接選んだ場合はそのまま保つ。途中で別の台詞へ飛ぶときの補間は本編の進行側と設計したい。

## P25-008　決闘の最後　[開く](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond9/lab/character-art-phase2-5/?issue=P25-008)

[stage.js](stage.js) で後半時刻にも4の剰余を使い、8秒の瞬間だけ後半冒頭のフィンの台詞と姿勢に戻っていた。後半の開始時刻を引き、人物にも局所時刻4を渡す。停止時は[7.99秒と8.00秒](docs/phase26/duel.jpg)ともアクセルが湿度のせいにする。0、3.99、4、7.90秒、つまみの往復、再開、1倍と¼倍の周回、他の三実演でも終端を確認。次の周回では意図通り冒頭に戻る。移植時は再生側だけにループの責任を持たせる。

## P25-006　今回の対象外

[教室9人・110%](docs/phase26/class.jpg) で黒板が一部隠れる。配置、操作対象、描画順を維持した。移植時に台詞や黒板を読ませる箇所から、立ち位置やカメラを検討する。

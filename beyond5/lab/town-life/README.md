# 街のくらし検証（Phase 0-C）

『LITTLE LIEVE — リーヴェの街角』の技術デモです。**64×64マスの街で、住民50人と旅人20人が自分の都合で暮らします。** 川辺にベンチを置く、食堂の前にテーブルを並べる、橋を架ける。すると、住民の一日が変わります。ベンチには二人で並んで座れます。

![川辺のベンチで並ぶ二人](screenshots/15-river.webp)

- 公開ページ：https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/
- 結果と見解：[REPORT.md](REPORT.md)　計算の仕組み：[SIMULATION.md](SIMULATION.md)　全体の計画：[PHASE_0C_PLAN.md](../town-view/PHASE_0C_PLAN.md)

本編（`beyond5/`）と、比較の基準である [town-view](../town-view/README.md) には手を加えていません。街・人数・名前は試験用で、本編の内容を決めたものではありません。

## いまの段階

| 段階 | 内容 | 状態 |
|---|---|---|
| 1 計測の土台 | 1コマ全体の計測、試験用の街、［性能を測る］、人の選び方 | できました |
| 2 街の計算 | 住民と旅人の一日、施設の予約、開拓会議、保存と復元 | できました |
| **2.5 交流と一日の区切り** | 二人掛けのベンチ、並んだ二人の会話、完全に止まる領主の時間、集計の修正 | **できました。開発者の試遊を待っています** |
| 3 仕事と建築 | 仕事の割り当て、工期のある建築 | まだ |
| 4 描画の改良 | 連続する昼夜、建築直後の軽量化 | まだ |
| 5 試験と報告 | 負荷試験、2時間の連続動作 | まだ |

内蔵GPUのノートPCでの測定は、まだ行っていません。

## 起動方法

公開ページを開くか、[index.html](index.html) をブラウザで開くだけです。ビルドもサーバーも要りません。Windows の Edge か Chrome で、マウスとキーボードを使ってください。スマホは対象外です。

## 第2.5段階の試遊（約15分）

画面の下の［場面と名所］か、下の表のリンクから場面へ移れます。

1. **並んだ二人を見る（3分）。** [二人が話している](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=talk)を開き、1倍速で眺めます。吹き出しの出方、話し終えたあとの様子、二人が立ち去るところを見てください。次に[並んで座る二人](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=pair)と見比べます。
2. **後ろ姿と向きを見る（2分）。** [ベンチの見本](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=sample)を開き、Q・Eで一周します。これは人を並べた描画確認用の場面です。後ろ向きの列に違和感がないかを見ます。
3. **自分で置いてみる（5分）。** [昼前の見本町](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?day=2&hour=9)で、気に入った場所に［木のベンチ］を置きます。［次へ］で二日ほど進め、ベンチを押して［くわしく］を開くと、使った回数と、並んで過ごした二人が出ます。一人になれる場所を作りたいときは［一人掛けのベンチ］も選べます。
4. **領主の時間を過ごす（4分）。** [開拓会議](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=council)から［会議を終える］を押し、三人が帰る姿を見送ります。そのまま街を眺め、何か建ててから［眠って朝を迎える］を押します。急がなくても、翌日の街は変わりません。
5. **思ったことを残す（1分）。** [REPORT の12章](REPORT.md#12人が見て決めること)に、判断してほしい点が5つあります。

### 場面へ直接移る

どれも、普通に暮らしている街から、その様子になった最初の瞬間をさがして開きます。人を決まった場所へ置くことはしていません。

| 場面 | アドレスの後ろ |
|---|---|
| 一人掛けのベンチで休む | [`?scene=solo`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=solo) |
| 二人掛けを一人で使う | [`?scene=duo`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=duo) |
| 二人が並んで座る | [`?scene=pair`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=pair) |
| 二人が話している | [`?scene=talk`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=talk) |
| 並んだ二人の後ろ姿 | [`?scene=back`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=back) |
| 川辺の休憩場所 | [`?scene=river`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=river) |
| 食堂の屋外席 | [`?scene=terrace`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=terrace) |
| 夕方の街 | [`?scene=dusk`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=dusk) |
| 開拓会議 | [`?scene=council`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=council) |
| 領主の時間 | [`?scene=lord`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=lord) |
| 就寝後の街 | [`?scene=asleep`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=asleep) |
| 描画確認用の見本（**自然な場面ではない**） | [`?scene=sample`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?scene=sample) |

## 街全体の見かた（約15分）

1. **眺める。** [朝の見本町](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?hour=7)を開き、1倍速のまま数分見ます。右上の［次へ］で、昼・夕暮れ・夜へ早送りできます。
2. **一人を追う。** 住民を押して［追いかける］。［くわしく］で、行き先を選んだ理由、お気に入りの場所、このごろの行動が見られます。
3. **川辺にベンチを置く。** [家の裏の川べり](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?day=2&hour=16.6&i=17&j=14&view=2&zoom=3)のような場所を探します。［建築する］→［家具］から［木のベンチ］を選び、川へ向けて置きます。R で向きを変えます。二日ほど進めてからそのベンチを押すと、だれが何回使ったかが分かります。
4. **食堂の前にテーブルを足す。** 食堂を押すと、席が空かず、よそへ行った人の数が出ています。テーブルと椅子を足すと、昼に外で食べる人が増えます。
5. **夜の開拓会議に出る。** 夜になると、シオン・エルナ・バルド・ミルカが集まり、時計が止まります。会議を終えると「領主の時間」です。急がずに街を直し、［眠る］で翌朝になります。
6. **開拓初期と比べる。** 左上の［開拓初期］で、4人だけの村を見ます。会議は焚き火を囲みます。
7. **一日の長さを比べる。** ［設定］で5・8・10・15分を切り替えます。

### 時刻を指定して開く

| 場面 | アドレスの後ろ |
|---|---|
| 朝の街 | [`?hour=7`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?hour=7) |
| 昼どきの市場と食堂 | [`?hour=12.4`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?hour=12.4) |
| 夕暮れの川辺 | [`?day=3&hour=17.4&i=19&j=28`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?day=3&hour=17.4&i=19&j=28) |
| 夜の開拓会議（役場） | [`?hour=20.4`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?hour=20.4) |
| 焚き火の会議（開拓初期） | [`?town=camp&hour=20.4`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?town=camp&hour=20.4) |
| みんなが眠ったあと | [`?hour=23.5&auto=1`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?hour=23.5&auto=1) |
| 9日目のエルナ | [`?day=9&hour=17.3&who=エルナ`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?day=9&hour=17.3&who=%E3%82%A8%E3%83%AB%E3%83%8A) |
| 街のようす（人数の集計） | [`?hour=12.4&open=pulse`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?hour=12.4&open=pulse) |
| 目標の港町（物が約900個） | [`?town=port&hour=12`](https://shioa2006-game.github.io/ONE_PROMPT_WORLDS/beyond5/lab/town-life/?town=port&hour=12) |

## 操作方法

| したいこと | 操作 |
|---|---|
| 地図を動かす | ドラッグ、WASD、矢印キー |
| 拡大・縮小／全体 | ホイール、＋ −／F |
| 視点を回す | Q・E（0で基本の向き） |
| 見たい場面へ移る | 下の［場面と名所］ |
| 時間を止める・動かす | Space（1倍は `,`、2倍は `.`） |
| 次の時間帯まで進める | N |
| 住民の一覧 | L |
| 建築する | B |
| 置く物の向き・配色 | R・C |
| 動かす・撤去・取り消し | 物を押して［移動］［撤去］、Delete、Ctrl+Z |
| 建物の見え方 | 1〜4（通常・自動透過・低層・のぞき窓） |
| 隠れた人を影で見る | X |
| 表示を消して眺める | H |
| 性能の数字 | P |

人が重なっている所では、同じ場所をもう一度押すと次の人へ移ります。

［設定］では、一日の長さ、会議と就寝の自動化、開拓してよい土地、人数を変えられます。［街を控える］は、このブラウザの中だけに1つ残します。本編のセーブデータとは別のものです。

## 試験用の街

| 名前 | `town=` | 住民＋旅人の上限 | 主要な建物 | 物の合計 |
|---|---|---:|---:|---:|
| **見本町** | `life` | 50＋20 | 41 | 446 |
| 開拓初期 | `camp` | 4＋5 | 5 | 234 |
| 村 | `village` | 15＋10 | 15 | 364 |
| 町 | `town` | 30＋15 | 30 | 680 |
| 目標の港町 | `port` | 50＋20 | 45 | 895 |
| 高負荷 | `heavy` | 75＋30 | 60 | 1,382 |
| 限界 | `limit` | 100＋50 | 80 | 1,201 |

見本町は、景色と暮らしを見るために新しく作った街です。住宅街、商店街、市場、工房街、農場と風車、川辺のテラス、公園、庭園、港と倉庫、森、空き地があります。ほかの6つは、第1段階から引き継いだ性能の試験用で、飾りを機械的に散らしています。

### アドレスで条件を指定する

`?town=life&day=6&hour=12.4&len=8&view=1` のように書きます。

- 街：`town` 上の表、`people` 0〜150、`guests` 0〜80、`houses` 主要な建物の数、`deco` 足す飾りの数、`size` 48・56・64、`seed` 乱数の種
- 時間：`day` 1〜20、`hour` 4〜23.9、`len` 5・8・10・15、`speed=2`、`auto=1` 会議と就寝を自動で通る、`pause` 止めて開く
- 見え方：`view` 0〜3、`mode` normal・fade・low・peek、`zoom` 1〜6 または fit、`i`・`j` 中央のマス、`spot` 名所の名前、`ui=0` 表示を隠す
- 場面：`scene` 上の表の名前。`view`・`zoom`・`seed`・`pause` と一緒に使える
- 選んだ状態で開く：`who` 住民の名前、`at=26,24` そのマスの物、`open` people・places・settings・pulse
- 計測用：`bench` 開いたらすぐ測る、`perf`、`cold` 作り置きをしない、`grid`、`shade`

`day` と `hour` を指定すると、1日目の朝からその時刻まで実際に計算してから開きます。

## ノートPCで性能を測る

1. 測りたいPCを電源につなぎ、ほかのアプリを閉じる。
2. 公開ページを開き、ブラウザを最大化する。ネットにつながらないPCでは、このフォルダ（`town-life`）を丸ごとコピーして `index.html` を開く。
3. 右上の**［性能を測る］**を押し、終わるまで約2分（遅いPCでは3分ほど）待つ。途中でほかの画面に切り替えると、測定は止まります。
4. **［結果をコピー］**を押し、PCの型番とCPUの名前を書き足して知らせてください。

結果の「GPU」の行に、`Intel` や `AMD Radeon Graphics` などの名前が出ていれば、内蔵GPUで動いています。結果は外へ送りません。

## フォルダの中身

| 場所 | 役割 |
|---|---|
| `js/sim/` | **街の計算。** 画面なしで動く。本編へ移せるように作った部分 |
| `js/render/` | 描画。計算の結果を読むだけで、書き換えない |
| `js/lab/` | 検証用の画面、試験用の街、性能の計測 |
| `js/stand/towns.js` | 見本の街の配置 |
| `js/stock/` | 本編から写した絵。もとは town-view と同じもの。二人掛けのベンチと、座った人の向きだけを足した |
| `screenshots/` | 代表的な場面の画像 |
| `tools/` | 検査と計測 |

依存は `lab → render → sim` の一方向です。

### 検査と計測

Node.js と Python（Playwright と Edge）が必要です。リポジトリの直下で動かします。

| コマンド | 内容 | 目安 |
|---|---|---|
| `node beyond5/lab/town-life/tools/check_sim.cjs` | 街の計算。30日の連続運転、保存と復元、乱雑な編集、止まる会議、二人掛けなど73件 | 約80秒 |
| `python beyond5/lab/town-life/tools/check.py` | 描画と計算の一致、4方向の前後関係、人の選択、二人掛けの絵など | 約50秒 |
| `python beyond5/lab/town-life/tools/play.py` | 実際のマウスとキーでの操作 | 約40秒 |
| `node beyond5/lab/town-life/tools/study.cjs` | 一日の長さ、街づくり、食事の内訳、二人掛けなどの比較実験（80回分）。`only FG` のように選べる | 約2分 |
| `node beyond5/lab/town-life/tools/cost.cjs` | 計算にかかる時間の内訳 | 約15秒 |
| `python beyond5/lab/town-life/tools/shots.py` | `screenshots/` の撮り直し | 約90秒 |
| `python beyond5/lab/town-life/tools/measure.py` | 描画込みの性能（［性能を測る］を自動で動かす） | 約2分 |

`cost.cjs` と `measure.py` は、ほかの重い処理と同時に動かさないでください。

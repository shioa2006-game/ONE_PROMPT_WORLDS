# Beyond6 開発ガイド

この文書は『一手泥棒 ― 黒猫は夜明けを盗み返す ―』を移植した時点の実装を扱う。遊び方は [README](README.md)、ルールと各階の仕様は [GAME_DESIGN.md](GAME_DESIGN.md)、将来の構想は [ROADMAP.md](ROADMAP.md) にまとめている。

## 起動と各ファイルの役割

[index.html](index.html) を開くと同じフォルダーの CSS と JavaScript を相対パスで読み込む。ビルドは不要。絵は Canvas 2D、ボタンのアイコンはインライン SVG、音は Web Audio API で生成し、文字は端末のフォントを使う。スクリプトは下表の順に読み込む。

| ファイル | 役割 |
| --- | --- |
| [index.html](index.html) | ページ名、背景・表紙・盤面・演出用の Canvas、タイトルと操作パネル、ダイアログの入れ物 |
| [style.css](style.css) | 配色、書体、ボタン、盤面と入力領域の重ね合わせ、画面とダイアログの拡縮 |
| [rules.js](rules.js) | `ClockRules`。初期状態、合法手、予告、行動の解決、勝敗 |
| [levels.js](levels.js) | `Floors`。階の順序、名称、配置、敵の向きと HP、手数制限 |
| [actors.js](actors.js) | `Actors`。タイトルの主役、盤上の駒、技一覧・遊び方の肖像 |
| [scenery.js](scenery.js) | `Scenery`。時計塔、街並み、空、階に応じた背景の変化 |
| [morning.js](morning.js) | `Morning`。結末の専用イラストとその動き |
| [audio.js](audio.js) | `Music`。BGM と効果音の合成、消音、場面の切り替え |
| [art.js](art.js) | `Art`。盤面、射線、移動先、駒の配置、技の効果、時計と紋章 |
| [game.js](game.js) | 起動、入力、画面遷移、手順・記録の保存、ヒント、演出の進行、描画と音の呼び出し |

各スクリプトは即時実行関数に実装を閉じ込め、他のファイルで使う関数・データのみをグローバルに公開する。`game.js` では `R` が `ClockRules`、`L` が `Floors`。`rules.js` と `levels.js` は Node.js でも `require` でき、検証ツールはゲームと同じ計算と配置を使う。`tools/` はページから読み込まれない。

## 一手の処理を追う

1. **選択と予告**　`game.js` の `pick()` が盗む敵の ID を `select` に入れる。`0` なら移動。`hoverOn()` と `view()` が `R.moves()` から狙っている手を拾う。`Art.draw()` は `R.preview()` で怪盗だけが行動した盤面を作り、生き残った敵のうち盗み元を除いて `R.forecast()` で赤い射線を描き直す。
2. **確定**　`clickCell()` またはキー入力から `commit()` が `R.play(state, source, d)` を呼ぶ。`source` は盗み元か移動の指定、`actor` は実際に技を使う駒。盗んだ技の `actor` は常に怪盗の `0`。
3. **順番と勝敗**　`rules.js` の `trace()` が通過マス `cells` と命中情報 `hits` を算出し、`apply()` が位置・HP・隊長への同士討ち回数 `cross` を更新する。怪盗の後は、倒れた敵と盗み元を飛ばし ID 順に解決する。各敵はその時点の位置と `bearing()` の向きで再計算するため、先行する敵が予告後に命中先を変え得る。各行動で隊長撃破 `win`、怪盗の体力切れ `ko` を判定し、決着したら後続を止める。
4. **手の終了**　`play()` は `turn` を増やし `left` を減らし、`stolen` に今回の盗み元（移動なら `-1`）を記録する。未決着で残り 0 手なら `time`。戻り値の `s` が次の状態、`events` が各行動とその直後の `after`。最後の `after` は手数の更新前なので、次の手には `s` を使う。第 4 引数 `false` で演出記録を省ける。
5. **画面と評価**　`commit()` は確定前の状態と直前の記録を `history` に積み、手順を保存してから演出を開始する。終了時に `phase()` が `anim.final` を `state` に採用する。勝利時の `result()` は `turn <= pars[idx]` かつ `cross > 0` で金の印を判定する。`back()` は履歴と手順を 1 手戻す。

### ヒント

`hint()` はまず階別の `notes[idx]` を表示する。「一手だけ見る」では `suggest()` が現在の盤面から残り手数内を幅優先探索し、勝てる手順の初手を返す。金の印を条件にしていない。勝てる手順が見つからなければ手を戻すよう案内する。

同じ深さの探索で生存駒の位置・HP と直前の盗み元が一致した局面をまとめる。技の選択肢も盗み元と命中相手が同じならまとめる。将来、空振りの方向やマスに効果が残る技を導入すると、この省略で別の結果を捨てる可能性がある。`tools/search.js` の探索条件も合わせて確認する。

## 描画・演出・音

- **画面**　`game.js` の `frame()` が `requestAnimationFrame` でループし、一定間隔で `scene()` を呼ぶ。`#sky` は `Scenery.draw()`、`#cover` はタイトル時の `Actors.hero()` または結末の `Morning()` が担当する。`scenery.js` は画面サイズ・描画倍率・階・モードをキーに静止部分を再利用し、鳥や光を重ねる。
- **盤面と入力**　`#board` は 660×660 の論理座標を 2 倍で描く。`art.js` の `xy()` は左上の中心を (86, 86) とし、122 ずつ進める。`#cells` は余白 25 の透明な 5×5 のボタンで、ポインターとキーボードのフォーカスを受ける。`#effects` は四辺へ 45 ずつ張り出す。寸法を触る場合は CSS、Canvas の倍率、ボタンの位置を同時に確認する。
- **駒**　`actors.js` の `p()` はパス文字列を `Path2D` に変換して再利用する。`place()` と `back()` で部品ごとに移動・回転・拡縮する。`Actors.draw()` は 200 単位を基準に `face` で反転、`power` で攻撃姿勢、`hit` で被弾を表現する。時刻 `t` で瞬きや上下動を付け、肖像や移動先の投影では `idle: false` で時刻を固定する。
- **再生**　盗みのときだけ `anim.queue` の先頭に `null` を置く。`phase()` が盗み（360 ms）と各行動の長さを決め、`tick()` が進捗を 0〜1 で渡す。命中に伴うステータス更新と効果音は進捗 0.43 から。`Art.draw()` が駒を補間し、`Art.effects()` が発射・命中などを描く。倍速は通常の手にのみ適用する。`replay()` は直前の盤面と `log` を等速で再生し、`skip()` は残りを飛ばして確定済みの結果に進む。
- **音**　操作を契機に `Music.unlock()` が Web Audio API の `AudioContext` を初期化・再開する。`Music.scene()` で曲と階を設定し、`schedule()` が 50 ms ごとに発音を先読みする。`score()` は `book` と `chords` から音を合成する。勝敗画面ではプレイ中の曲を絞る。`Music.fx()` は技名などに応じて波形とノイズを組み合わせる。消音中とタブ非表示中は出力を絞って無音にする。

## ステージの定義と 12 階への依存

`levels.js` の `levels` の配列順が階順。内部の `idx` とセーブ上の `index` は 0 始まり、画面と音楽に渡す階数は 1 始まり。各マスは左上が 0、右下が 24 で、`行 × 5 + 列`（行・列とも 0 始まり）に対応する。

| フィールド | 意味 |
| --- | --- |
| `name`、`limit` | 階の名前と手数制限。金の印の目標手数は別に `game.js` の `pars` で設定する。 |
| `cat`、`walls` | 主人公の開始位置と、移動・射線を止める歯車の位置の配列。主人公の HP は `rules.js` の `start()` で 2 に設定する。 |
| `enemies` | `[kind, p, pattern, hp]` の配列。`p` は初期位置、並び順が ID 1 からの行動順。敵の HP 省略時は 1。 |
| `kind` | `push`（盾兵）、`gun`（砲兵）、`hook`（鉤兵）、`swap`（鏡兵）、`king`（隊長）。隊長は各階に 1 体。 |
| `pattern` | `"0"` が上、`"1"` が右、`"2"` が下、`"3"` が左。複数桁なら順に繰り返す。隊長は空文字で、`bearing()` が四方を表す `4` を返す。 |

`L.map()` で階選択と進行表示を生成する一方、以下は現行の 12 階を前提にしている。

| 箇所 | 追加・並べ替え時の確認点 |
| --- | --- |
| `game.js` の `pars`、`notes`、`scenes`、`reminder()` | 目標手数・ヒント・突破文が各 12 件。序盤の案内には階の添字と手数の条件がある。 |
| `game.js` の `map()`、`enter()`、`result()`、`command()`、`ending()` | `/ 12`、`cleared(11)`、`idx===11`、`count()===12`、`Music.scene('end',12)`。次階と結末の分岐、結末の再表示、全取得の判定が該当する。`intro()`・`endText()` も十二時間が前提。 |
| `art.js`、`scenery.js`、`audio.js` | `dial()` と `clock()` は 12 時間で一周。`Scenery.draw()` は 1〜12 階に制限。`render()` は 3 階ごとに空の色を変える。`score()` は 5 階、9 階を境に編成を変え、`schedule()` は 4 階ごとにテンポを上げる。 |
| `style.css` とテスト | `.map` は 4 列、`#hours` は横一列。階数を増やすときは表示領域を確認する。`tools/browser.py` は 12 本の既知手順、特定の階・名称・文言、全取得表示を前提にする。 |

## セーブと互換性

`game.js` の `KEY` は `onePromptWorlds.beyond6.v1`。同一オリジンの `localStorage` に次のデータ全体を JSON として保存する。移植元のキーを読み込んだり書き換えたりする処理はない。

| 項目 | 初期値 | 用途 |
| --- | --- | --- |
| `index` | `0` | 現在の階の添字 |
| `path` | `[]` | 現在の階で確定した `[source, d]` の列。移動は `source=0`、技は盗み元の ID。`d` は方向 0〜3 または四方 4。 |
| `record` | `{}` | クリアした階の添字ごとに `steps`（最短手数）と `gold`（獲得済みなら真）を保存。再挑戦後も短い方と取得済みの印を残す。 |
| `started`、`ended` | ともに `false` | 初回の導入・続き・最初からの分岐。`enter()` で開始済みにして `ended` を解除する。最終階の勝利状態から `ending()` に入ると `ended` が立つ。 |
| `sound`、`fast` | `true`、`false` | 音の有効化、通常の手の演出を倍速にする設定 |

- `available()` は第 1 階を常に開放し、以降の階は直前の階のクリア記録で開放する。チュートリアルの個別既読、開放フラグ、盤面、演出途中の進捗は保存していない。「最初から遊ぶ」でも `record` は残る。
- `enter()` は `R.start()` から `path` を再実行して盤面・履歴・直前の記録を復元する。別の階への移動とやり直しは手順を空にする。手の確定・一手戻し・勝利・結末・設定変更でも `save()` を呼ぶ。ストレージの利用に失敗すると `canSave` が偽になり、入場時やメニューで案内する。
- **互換性の注意**　階や敵の並べ替えで同じ番号が別の対象を指す。配置・ルールが変わると以前の手順が別の結果になり、非合法な手があればそこで復元を打ち切り、復元できた分だけを再保存する。変更前に旧版のテスト用データで再開、一手戻し、階の開放、記録の保持を検証する。

## 改修時に開く箇所

以下は現在の実装を探すための一覧。将来の仕様は未確定。

| 変更対象 | 主なファイル・関数・データ |
| --- | --- |
| 1. 主人公の外見 | `actors.js` の `hero()` がタイトル、`cat()` が盤上。共通の `catHead()`、`topHat()`、`watch()` も確認する。`morning.js` は同名の部品を別に持つ。`art.js` の `crest()` と `playerTag()` にも黒猫の意匠と「怪盗」の文字がある。 |
| 2. 敵の外見 | `actors.js` の `metals`、`guard()`、`visor()`、`key()` が配色や共通部品。`plate()`・`spear()`、`cannon()`、`grapnel()`、`mirror()`、`crown()` が兵種の目印。`game.js` の `faces()` で縮小時も確認する。 |
| 3. 背景と盤面 | `scenery.js` の `skies`、`sky()`、`city()`、`clock()`、`travelers()`、`birds()` と `art.js` の `tiles()`、`route()`、`halo()`、`dial()`。タイル画像の再利用判定は壁の並びだけ。 |
| 4. UI デザインと用語 | `index.html` のページ名・盤面の `aria-label`、`style.css`、`game.js` の `resize()`、`title()`、`icons`、`status()`、`queue()`、`refresh()`、`updateUI()`、`help()`、`menu()`、`map()`、`result()`。`rules.js` の `info` と各階の `name` も照合する。 |
| 5. 技を盗む動き | `game.js` の `commit()`・`replay()` が作る先頭の `null`、`phase()` の `steal` と案内、`art.js` の `effects()` の星の軌跡と「拝借！」、`audio.js` の `fx('steal')`。 |
| 6. 攻撃エフェクト | `game.js` の `phase()`・`tick()`、`art.js` の `draw()`・`effects()`、`Actors.draw()` の `power`・`hit`、`audio.js` の技別の音と `hit`・`hurt`・`chain`・`break`。空振り、同士討ち、撃破、方向別の射線も確認する。 |
| 7. 敵や技の追加 | `rules.js` の `info`・`bearing()`・`trace()`・`moves()`・`apply()`、`levels.js` の `enemies`、`game.js` の `help()` の兵種一覧・`queue()` の `simple`・`refresh()`・`phase()`・`suggest()`。上記の駒・演出・音、`tools/` の期待値や探索条件も見直す。 |
| 8. ステージの追加 | `levels.js` の `levels` と前掲の「12 階への依存」を照合する。`available()` の順次開放、保存済み添字、既存手順と金の印の達成可否を確認する。 |
| 9. 会話・ムービー | `game.js` の `intro()`、`scenes`、`endText()`、`ending()` が現行の物語。`show()`・`close()`、`mode`・`modal`、`command()` とキー入力で遷移し、`scene()`、`Morning()` と `Music.scene()` が演出する。専用の会話・動画再生機構はない。 |

### 移植元から引き継いだ制約

- `resize()` は横長の 1100×770 のゲーム画面を一括で拡縮する。縦長の端末では文字やタップ領域も小さくなる。マウスのホバーを前提にした予告はタッチ操作でも確認が必要。
- 数字キーは 1〜5、`.count5` は敵 5 体向け。`bearing()` は任意の周期を読めるが、`queue()` の「次」の矢印は 2 周期を前提に `% 2` を用いる。
- `tick()` は行動開始からの経過時間に現在の倍率を掛け直す。演出の途中で倍速から等速に切り替えると、同じ行動内で表示の進捗が戻り得る。両作品の盗み演出で再現した。判定は `commit()` の時点で済んでいる。

## テストとバージョン更新

リポジトリ直下で実行する。ロジックの検証には `structuredClone` 対応の Node.js、ブラウザの検証には Python と Playwright、対応する Chromium を使う。

```powershell
node beyond6/tools/check.js
node beyond6/tools/search.js
node beyond6/tools/compare.js game46
python -m http.server 8000 --bind 127.0.0.1
```

サーバーを起動したまま、別の端末で以下を実行する。

```powershell
python beyond6/tools/browser.py http://127.0.0.1:8000/beyond6/
python beyond6/tools/port.py http://127.0.0.1:8000/game46/ http://127.0.0.1:8000/beyond6/
```

- [check.js](tools/check.js) は独立局面、初手と探索解の再生、未決着盤面の合法手、複数方針のシミュレーションを扱う。[search.js](tools/search.js) は幅優先で最短解を探索し、引数に階番号を指定するとその階の手順も出力する。
- [compare.js](tools/compare.js) は引数で指定した原型と、全階の定義、探索結果、同じ手順での合法手・各行動・盤面を照合する。原型を使うのは比較用の `compare.js` と `port.py` だけ。
- [browser.py](tools/browser.py) は既知の操作列で各階・勝敗・再開・結末を確認する。URL 省略時はローカルファイル。環境変数 `FAST=1` で演出を送り、`CAPTURE=1` で `beyond6/tools/shots/` に画像を出力する。
- [port.py](tools/port.py) は同一オリジンで配信した移植元と Beyond6 を一時的なブラウザ環境で開き、保存の分離と画面の差を確認する。実行引数・検証範囲・今回の結果は [TEST_REPORT.md](TEST_REPORT.md) を参照。移植以前の資料は [origin_game46/](origin_game46/) に保管している。

表示バージョンの定義は `index.html` の `html` 要素の `data-version` 属性に集約した。更新時は属性値を `0.1.0` のように数字とドットで指定する。`game.js` の `title()` が `v` を付け、`style.css` の `#title .version` が右下に配置する。タイトルで表示を確認し、[README](README.md)、[CHANGELOG.md](CHANGELOG.md)、検証記録を更新する。

**保存キー末尾の `v1` はデータ形式の版**。通常のゲーム更新では維持する。互換性を保てない変更がある場合は、旧形式からの変換と記録の引き継ぎを先に検討する。

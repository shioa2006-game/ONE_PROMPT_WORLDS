# ふみあと崖町（BEYOND 07）開発ノート

> この資料は仕組みと展開に触れています（ネタバレを含みます）。

## 制作条件

| 項目 | 内容 |
| --- | --- |
| 原作 | `game49/`『ふみあと崖町 ― 風の大工と はじめての夜市 ―』（ONE PROMPT WORLDS の WORLD 49） |
| 開発したモデル | Claude Opus 5.5（`claude-opus-5-5`） |
| 開発日 | 2026-12-20 |
| 依頼 | 「Beyond7『ふみあと崖町』開発依頼 ― v0.1.0 原作移植 ＋ v0.2.0 建築体験・住民の願い・UIの改善」 |
| 参照したもの | `game49/` の README・DEVELOPMENT_NOTES・TEST_REPORT・ソースコードと検証道具、リポジトリの CLAUDE.md・AGENTS.md・README.md |
| 参照しなかったもの | `game50/`、ほかの作品、着想集。企画選定時の `game49/CONCEPTS.md`・`DESIGN_NOTES.md`（原作側に保存済みのため、Beyond7 には複製していない） |

## v0.1.0 原作の移植

### ねらい

原作の遊びとバランスを一切変えずに `beyond7/` へ移し、v0.2.0 以降の改修と比較の基準にすることです。

### 移したもの

| 移したもの | 理由 |
| --- | --- |
| `index.html`・`style.css`・`js/` | ゲームの動作に必要 |
| `tools/`（`load.js`・`world_test.js`・`sim_smoke.js`・`save_test.js`・`ai_test.js`・`bot_plan.js`・`bot_strategies.js`・`map_dump.js`・`shot.py`・`playthrough.py`） | 既存の検証をそのまま再実行し、改修の前後を比べるため。どれもフォルダからの相対パスで動くので、変更なしで Beyond7 を検証できる |

移さなかったもの：`screenshots/`（原作の検証記録）、`CONCEPTS.md`・`DESIGN_NOTES.md`（企画選定の資料）、原作の `README.md`・`DEVELOPMENT_NOTES.md`・`TEST_REPORT.md`（Beyond7 用に書き直した）。

### 変えたところ

| 変更 | 内容 |
| --- | --- |
| セーブのキー | `fumiato_gakemachi_save_v1` → `fumiato_gakemachi_beyond7_save_v1` |
| 設定のキー | `fumiato_gakemachi_settings` → `fumiato_gakemachi_beyond7_settings` |
| セーブに版を記録 | セーブの JSON に `ver`（例 `"0.1.0"`）を足した。形式の番号 `v: 1` は変えていない。今後の版で、どの版のセーブかを見分けるため |
| 版の表示 | `js/data.js` に `EDITION: 'BEYOND 07'`・`VERSION: '0.1.0'` を置き、タイトル画面・設定・遊び方に表示する |
| 検証道具 | `tools/check_storage.py`（原作と Beyond7 のセーブ・設定が分かれていることをブラウザで確かめる）、`tools/thumb.py`（ギャラリーのサムネイルを撮る）を足した |

GitHub Pages では、ギャラリーの全作品が同じオリジン（`shioa2006-game.github.io`）の localStorage を共有します。
キーを分けないと、Beyond7 の「つづきから」が原作のセーブを読んだり、「セーブデータを消す」が原作のセーブを消したりします。
今回はキーを完全に分け、原作のセーブを読む・移す処理も入れていません（依頼のとおり、移行機能は不要）。

### ギャラリー

- `assets/js/beyond.js` の末尾に 1 件足した（BEYOND 07、`basedOn: ['game49']`、`status: 'dev'`）。
- サムネイルは、計画どおりに建てながら 4 日目の夕方まで進めた町を、実際のゲーム画面で撮った（`tools/thumb.py`）。岩棚に煙を上げる鍛冶場と火の祭壇、浜から続く階段と吊り橋、行き来する住民が写る。夜市や蜂飼いなど、展開に触れるものは写していない。
- リポジトリ直下の README の BEYOND の表には、beyond5・beyond6 と同じく追加していない（表は beyond4 までで止まっている）。

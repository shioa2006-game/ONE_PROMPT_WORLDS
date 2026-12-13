# LITTLE LIEVE の版管理

リポジトリ直下の [CLAUDE.md](../CLAUDE.md) と [版の更新手順](docs/00_開発方針.md#版の更新手順) を確認する。

- 新版では [CHANGELOG.md](CHANGELOG.md) の先頭に `## YYYY-MM-DD　正式開発版 vX.Y.Z「更新名」` を追加する。公開済みの版番号は再利用しない。
- JS・CSS は [index.html](index.html) の `assets` 内に登録し、`play.js` を最後に保つ。JS・CSS の編集後や版の更新時は、リポジトリ直下で `node beyond5/tools/release.cjs` を実行する。照合値を手で編集しない。
- 完了前とコミット前に `node beyond5/tools/release.cjs --check` と `node beyond5/tests/check.cjs` を実行する。変更した配信ファイル、起動ページ、版情報、ギャラリーの更新を一緒に確認する。
- 新版はキャッシュを残した旧版からの再開とファイル直接起動も確認する。実際のセーブは使わず一時プロファイルで検証する。

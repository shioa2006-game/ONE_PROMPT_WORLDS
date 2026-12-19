# 共通ドキュメント

ONE PROMPT WORLDS で、複数の作品に共通して使うゲーム制作資料を管理するフォルダです。
各作品だけに関わる資料は、ここではなく各作品のフォルダに置きます。

## 共通制作指示書

- [Autonomous_Game_Design_Prompt.md](prompts/Autonomous_Game_Design_Prompt.md)

特定のモデルに依存しない、共通のゲーム制作指示書です。新しく制作するときは、この現行版を使います。
版数と更新日は指示書本体に記載しています。

## ゲームデザインの着想集

既存の作品でプレイヤーの行動が変わった場面を集め、そこからゲームデザインの着想を得て、独自のゲームを企画するための資料です。
どの事例をどう使うかは、個別の制作依頼に従います。

| 着想集 | 作成日 | 収録事例数 | 概要 |
| --- | --- | --- | --- |
| [001](inspiration/Game_Design_Inspiration_001.md) | 2026年12月17日 | 4 | 4つのゲームで、プレイヤーの行動が変わった場面 |
| [002](inspiration/Game_Design_Inspiration_002.md) | 2026年12月18日 | 12 | 遊んでいる途中に何かが目に入ったり予想が外れたりして、次の一手の意味が変わる場面 |
| [003](inspiration/Game_Design_Inspiration_003.md) | 2026年12月20日 | 12 | プレイヤーが自分から、もう一度試したくなる場面 |

## 過去の制作指示書

- [Fable52_Autonomous_Game_Design_Prompt.md](prompts/archive/Fable52_Autonomous_Game_Design_Prompt.md)
- [Opus55_Autonomous_Game_Design_Prompt.md](prompts/archive/Opus55_Autonomous_Game_Design_Prompt.md)

過去の作品を作ったときの制作条件を記録するために保存しています。通常の新規制作では、現行の共通制作指示書を使います。

## 管理ルール

- 共通制作指示書は `prompts/` に置く。
- 使用を終えた旧制作指示書は `prompts/archive/` に移す。
- 着想集は `inspiration/` に置く。
- 着想集の連番は3桁のゼロ埋め（`001`、`002`…）を維持する。
- 新しい着想集を追加したら、このREADMEの一覧も更新する。
- 各ゲーム固有の資料は、各ゲームのフォルダ内で管理する。

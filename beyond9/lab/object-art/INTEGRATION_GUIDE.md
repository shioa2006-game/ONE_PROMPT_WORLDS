# 統合の手引き（Astra 向け）

自然物5点を本編で使うときの呼び出し方です。
**この手順は本編ではまだ試していません。** 研究室の中で同じ関数を同じ順に呼び、動くことを確かめた段階です。組み込みは、人間が試作を評価した後に行ってください。

## 1. 読み込み

`js/core.js` と `js/pen.js` の後、`js/stage.js` の前に、次の順で読み込みます。

```html
<script src="lab/object-art/art/material.js"></script>
<script src="lab/object-art/art/foliage.js"></script>
<script src="lab/object-art/art/tree.js"></script>
<script src="lab/object-art/art/stone.js"></script>
<script src="lab/object-art/art/bush.js"></script>
<script src="lab/object-art/art/log.js"></script>
<script src="lab/object-art/art/compose.js"></script>
```

`HV.pen`（`pen.js`）、`HV.clamp`・`HV.lerp`（`core.js`）が先に必要です。

## 2. 呼び出し

```js
ObjectArt.paint(c, kind, seed, options);
```

原点は足もとの中央、上が負の y。登録名・登録寸法・座標系は本編と同じです。

| 項目 | 値 | 既定 | 意味 |
|---|---|---|---|
| `state` | 下の表 | `normal` | 魔法の状態 |
| `up` | 真偽 | 偽 | 浮いている。足もとの草を消し、石は底の土を見せる |
| `role` | `target`／`scenery` | 木だけ `scenery` | 調べられる物か、背景の飾りか |
| `haze` | 色 | `#7f8d86` | 飾りを寄せる、場面の空気の色 |
| `lod` | 2／1／0 | 2 | High／Standard／Light |
| `mag` | 数 | 1 | 「大きくする」で何倍になっているか。石の線と細部を補正する |
| `grow` | 0〜1 | 1 | 開花の途中。花が1輪ずつ開く |
| `season` | `autumn` | 緑 | 木の紅葉 |
| `far` | 0〜1 | 0 | 木の遠さ。空気の色へ寄せる |
| `shadow`、`grass` | 偽で省く | 描く | 木の足もとの影と草 |
| `cache` | 偽で直接描く | 使う | 画像の保存 |

| 種類 | 登録寸法 | 状態 |
|---|---|---|
| `rock` | 126×84 | `normal` `hurt` `hot` |
| `stone` | 66×46 | `normal` `hurt` `hot` ＋ `up` ＋ `mag` |
| `bush` | 100×64 | `normal` `bloom` `burnt` `stone` |
| `log` | 170×48 | `normal` `fire` `burnt` `bloom` `stone` |
| `tree` | 約270×312（番号で変わる） | `normal` |

## 3. 本編の旗からの変換

```js
const r = ObjectArt.resolve(e.kind, e.s);   // { state, up, rest }
const seed = e.seed || 1 + (e.no || 0) % 6, mag = Math.pow(1.46, e.size - e.size0);
ObjectArt.paint(g, e.kind, seed, { state: r.state, up: r.up, role: 'target', lod, mag });
```

`stage.js` の `drawEnt` では、次の4か所で `e.s` の代わりに **`r.rest`** を見てください。`e.s` のままだと二重に描かれます。

1. `tintOf` の色の重ね塗り（焦げ、石化、熱した岩の橙色）
2. `s.hurt` の折れ線のひび
3. `s.flower` の花
4. `s.fire` の炎（丸太としげみの炎は `rest` に残るので、これまでどおり1回だけ描かれる）

ぬれた・凍った・しびれたなど、今回描いていない状態は `rest` に残ります。これまでの共通演出がそのまま重なります。

地面の影と、炎が床を照らす色は、`shadow()` が `e.s` を見て描く今のままで構いません。

## 4. 接地影

本編の `shadow()` を残してください。素材側が描くのは、地面に触れる所の濃いすき間だけです。木は例外で、足もとの影も自分で描きます。不要なら `shadow: false` を渡します。

## 5. 寸法と範囲

| 範囲 | 取り方 | 用途 |
|---|---|---|
| 登録寸法 | `ObjectArt.size(kind)` | 選択・当たり・名前の位置。今の値のまま |
| 絵の範囲 | `ObjectArt.bounds(kind, seed)` | はみ出しの確認、重なりの計算 |

花の枝や草は登録寸法の外へ少し出ます。**選択の判定には使わないでください。** 絵が変わっても選べる範囲は変えない方針です。

## 6. 番号

本編の物は、絵に `e.seed || e.no`（場面の中での通し番号）を渡しています。同じ場面では毎回同じ番号になりますが、`places.js` で物を足したり並べ替えたりすると番号がずれ、形も変わります。形を固定したい物には `seed` を書いておくことを勧めます。岩・石・しげみ・丸太は1〜6を目で確かめています。ほかの番号は、描画が止まらないことだけを自動検査で確かめています。

木の樹形は番号を6で割った余りで決まります。`form: 'tall'` のように指定もできます（`tall` `broad` `aside` `slim` `lean` `full`）。

## 7. 背景の木

木は1本が重いので、毎フレーム描かず、これまでどおり背景の画像へ焼き込んでください。

```js
// kit.tree(c, x, y, s, cols, seed) と同じ引数で置き換える例
HV.kit.tree = (c, x, y, s, cols, seed) => {
  c.save(); c.translate(x, y); c.scale(s, s);
  ObjectArt.paint(c, 'tree', seed, { cache: false, role: 'scenery', season: autumn ? 'autumn' : undefined, haze: air });
  c.restore();
};
```

本編の呼び出しには番号が付いていますが、別の場面どうしで同じ番号（5 など）が使われています。研究室では、番号に呼び出し順と場面名を混ぜて別の木にしています（`gallery/world.js` の `swapped`）。好きな木が決まったら、場面側に番号を直接書く方が確実です。

## 8. 昼・夕方・夜

素材は昼の色だけを持ち、夕方と夜は本編の光量マップ（`multiply`）に任せます。素材側で色を変えると二重に暗くなります。

前景（`front`）には本編の光量マップがかかりません。前景に岩やしげみを置くと、夜でも昼の明るさで残ります（現行の絵でも同じ）。背景担当での扱いを決めてください。

## 9. 保存した画像

- 場面を移るときに `ObjectArt.bank.clear()` を呼ぶと、前の場面の画像を手放せます
- 上限は `ObjectArt.bank.limit` で変えられます
- 絵が変わる条件を新しく足すときは、`compose.js` の `keyOf` にも必ず足してください。忘れると前の絵が残ります

## 10. 注意点

- 物を拡大・縮小しながら動かすと、0.25刻みで画像を作り直します。長く続く演出では `cache: false` の方が安定することがあります
- `rockfall` は今回の対象外です。本編の登録は残してください
- 巨大な木（`bigtree`）は別の素材です。この木では置き換えないでください

## 11. 構造物の配置倍率（決定）

**構造物は、今の配置倍率の1.34倍にします（2026-12-28、ユーザーの決定）。小物（石・しげみ・岩・丸太）は1.00倍のままです。**
**本編の配置はまだ変えていません。** 変えるのは、組み込みの指示が出てからです。

倍率は `places.js` で物に渡す `k` です。登録寸法（`things.js`）は変えません。

| 物 | 登録名 | 場面 | 今の `k` | 変更後の `k` | フィン（274）に対する高さ |
|---|---|---|---|---|---|
| 街灯 | `pole` | ソルベリの町（6本） | 1.24 | 1.66 | 78％ → 104％ |
| 井戸 | `well` | ソルベリの町 | 指定なし（1.00） | 1.34 | 59％ → 79％ |
| 道しるべ | `signpost` | 風車の丘 | 指定なし（1.00） | 1.34 | 36％ → 48％ |
| 荷車 | `cart` | 村 | 指定なし（1.00） | 1.34 | 26％ → 34％ |

- `k` を上げると、絵と一緒に選択範囲も広がる。町では、街灯・井戸と隣の物の重なり、人物の通り道を確かめる
- 決定の対象は、比べたこの4点。ほかの構造物へ広げるときは、同じ比率を出発点にして、改めて確認する

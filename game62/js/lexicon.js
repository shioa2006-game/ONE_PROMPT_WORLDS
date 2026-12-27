/* ウル語：語彙・文の読み取り・日本語訳（描画に依存しない。node からも読める）
 *
 * ひとつの言葉には ふたつの顔がある。
 *   「どれを」に置くと … その性質を もっているもの（adj / te）
 *   「どうする」に置くと … そうなれ、という命令（doTe / do）
 * ノン は すぐ後ろの一語を 裏がえす。 */
(function (root) {
  'use strict';
  const HV = root.HV = root.HV || {};
  const W = {
    ruf:  { kana: 'ルフ', hue: '#58b7a5', glyph: 'M4 19c5 0 8-3 8-9M6.5 11L12 4.5 17.5 11M16 19.5c3 0 4.5-1.5 4.5-4', notes: [67, 72, 79],
      noun: 'うかぶ', adj: 'ういている', te: 'ういていて', nadj: 'ういていない', nte: 'ういていなくて', doTe: 'うかべて', do: 'うかべる', ndoTe: '重くして', ndo: '重くする',
      as: '浮いてる', cmd: 'うかべ', nas: '浮いてない', ncmd: '重くなれ', gloss: '空気のように軽い。うかんでいるものは、みなこの字をもっている。' },
    ig:   { kana: 'イグ', hue: '#e2603f', glyph: 'M12.5 2c.5 5 6 7 6 12.5a6.5 6.5 0 0 1-13 0c0-3.5 2.5-4.5 3-8 2 1.5 2.800 3 2.700 5.5M12 21v-4.5', notes: [64, 71, 76],
      noun: '火・熱', adj: '燃えている', te: '燃えていて', nadj: '燃えていない', nte: '燃えていなくて', doTe: '燃やして', do: '燃やす', ndoTe: '熱をうばって', ndo: '熱をうばう',
      as: '燃えてる', cmd: '燃えろ', nas: '燃えてない', ncmd: '冷えろ', gloss: '火と熱。燃えているもの、熱いものがもつ字。' },
    ak:   { kana: 'アク', hue: '#4a90d6', glyph: 'M3 9c3-4.5 6-4.5 9 0s6 4.5 9 0M3 16.5c3-4.5 6-4.5 9 0s6 4.5 9 0', notes: [62, 69, 74],
      noun: '水', adj: 'ぬれている', te: 'ぬれていて', nadj: 'かわいている', nte: 'かわいていて', doTe: 'ぬらして', do: 'ぬらす', ndoTe: 'かわかして', ndo: 'かわかす',
      as: 'ぬれてる', cmd: 'ぬれろ', nas: 'かわいてる', ncmd: 'かわけ', gloss: '水と、水をふくんだものがもつ字。' },
    non:  { kana: 'ノン', hue: '#5a5570', glyph: 'M4 20L20 4M5 7.5h6M13 16.5h6', notes: [57, 63], flip: true,
      noun: '〜でない', as: '〜でない', cmd: '逆にする', gloss: 'すぐ後ろの一語を裏がえす。どの言葉の前にも置ける。' },
    gran: { kana: 'グラン', hue: '#a06bc4', glyph: 'M12 2.5L22 20.5H2zM12 11.5l4.300 7h-8.600z', notes: [48, 60, 67],
      noun: '大きい', adj: '大きい', te: '大きくて', nadj: '大きくない', nte: '大きくなくて', doTe: '大きくして', do: '大きくする', ndoTe: '小さくして', ndo: '小さくする',
      as: '大きい', cmd: '大きくなれ', nas: '大きくない', ncmd: '小さくなれ', gloss: '大きいものがもつ字。人よりも、ずっと大きなもの。' },
    som:  { kana: 'ソム', hue: '#5d6fc0', glyph: 'M3 9.5c4 6 14 6 18 0M6 13.800l-2 3.200M12 15v4M18 13.800l2 3.200', notes: [69, 65, 60],
      noun: 'ねむる', adj: '眠っている', te: '眠っていて', nadj: '眠っていない', nte: '眠っていなくて', doTe: '眠らせて', do: '眠らせる', ndoTe: '起こして', ndo: '起こす',
      as: '眠ってる', cmd: '眠れ', nas: '眠ってない', ncmd: '起きろ', gloss: '眠っているものがもつ字。じっとしているだけのものには、ない。' },
    sil:  { kana: 'シル', hue: '#6ba53f', glyph: 'M12 22V7M12 15.5c-5.5 0-7.5-3-7.5-7.5 5.5 0 7.5 3 7.5 7.5M12 10.5c4.5 0 6.5-3 6.5-7-4.5 0-6.5 3-6.5 7', notes: [65, 69, 72],
      noun: '草木', adj: '草木の', te: '草木で、', nadj: '草木でない', nte: '草木でなくて', doTe: '草木をはやして', do: '草木をはやす', ndoTe: '枯らして', ndo: '枯らす',
      as: '草木の', cmd: '草よはえろ', nas: '草木でない', ncmd: '枯れろ', gloss: '草や木、花、きのこ。土から生えたものがもつ字。' },
    tera: { kana: 'テラ', hue: '#96745a', glyph: 'M12 2.200l8.700 5v9.600l-8.700 5-8.700-5V7.200zM3.300 7.200L12 12l8.700-4.800M12 12v9.800', notes: [45, 52, 57],
      noun: '石', adj: '石の', te: '石で、', nadj: '石でない', nte: '石でなくて', doTe: '石にして', do: '石にする', ndoTe: 'やわらかくして', ndo: 'やわらかくする',
      as: '石の', cmd: '石になれ', nas: '石でない', ncmd: 'やわらかく', gloss: '石や岩、かたいものがもつ字。' },
    lumi: { kana: 'ルミ', hue: '#e0a92e', glyph: 'M12 7.5a4.5 4.5 0 1 0 .01 0M12 1.800v2.700M12 19.5v2.700M1.800 12h2.700M19.5 12h2.700M4.800 4.800l1.700 1.700M17.5 17.5l1.700 1.700', notes: [76, 79, 84],
      noun: '光', adj: '光っている', te: '光っていて', nadj: '光っていない', nte: '光っていなくて', doTe: '光らせて', do: '光らせる', ndoTe: '暗くして', ndo: '暗くする',
      as: '光ってる', cmd: '光れ', nas: '光ってない', ncmd: '暗くなれ', gloss: '熱くない光がもつ字。火とは、べつのもの。' },
    sana: { kana: 'サナ', hue: '#ea7f9c', glyph: 'M12 3v18M4.5 9.5c3-4 12-4 15 0M4.5 9.5c0 5 3.5 7 7.5 7s7.5-2 7.5-7', notes: [72, 76, 79],
      noun: 'なおる', adj: '元気な', te: '元気で、', nadj: '傷ついた', nte: '傷ついていて', doTe: 'なおして', do: 'なおす', ndoTe: 'こわして', ndo: 'こわす',
      as: '元気な', cmd: 'なおれ', nas: '傷ついた', ncmd: 'こわれろ', gloss: '傷のないもの、すこやかなものがもつ字。' },
    vel:  { kana: 'ヴェル', hue: '#3aa0a8', glyph: 'M3 5.5c9 0 8 12 16 12M14 12.5l6 5-6 4.5M3 11.5h4.5M3 17.5h7', notes: [60, 67, 74, 79],
      noun: 'うごく', adj: '動いている', te: '動いていて', nadj: '止まっている', nte: '止まっていて', doTe: '飛ばして', do: '飛ばす', ndoTe: '止めて', ndo: '止める',
      as: '動いてる', cmd: '飛んでゆけ', nas: '止まってる', ncmd: '止まれ', gloss: 'まわり、流れ、走りつづけるものがもつ字。「飛んでゆけ」のときは、行き先も指さす。' },
    ami:  { kana: 'アミ', hue: '#e88a3a', glyph: 'M8.5 7a5 5 0 1 0 .01 0M15.5 7a5 5 0 1 0 .01 0', notes: [72, 69, 72, 77],
      noun: 'なかま', adj: 'なかまの', te: 'なかまで、', nadj: 'なかまでない', nte: 'なかまでなくて', doTe: 'なかまにして', do: 'なかまにする', ndoTe: 'なかまから外して', ndo: 'なかまから外す',
      as: 'なかまの', cmd: 'なかまになれ', nas: '仲間でない', ncmd: '仲間でなくなれ', gloss: '心をゆるしあったものどうしに、いつのまにか書かれている字。' },
    tor:  { kana: 'トール', hue: '#d4a017', glyph: 'M14 1.800L4.800 13.5H11l-2 8.700 10.200-12H13z', notes: [81, 74, 57],
      noun: 'かみなり', adj: '雷をおびた', te: '雷をおびていて', nadj: '雷をおびていない', nte: '雷をおびていなくて', doTe: '雷を落として', do: '雷を落とす', ndoTe: '雷をぬいて', ndo: '雷をぬく',
      as: 'しびれてる', cmd: '雷よ落ちろ', nas: 'しびれてない', ncmd: '雷よぬけろ', gloss: '雷をおびたものがもつ字。水が大好きで、石はきらい。' },
    vita: { kana: 'ヴィタ', hue: '#c74f7b', glyph: 'M12 21C4 15.5 2 10 5 6.300c3-3 6-1.300 7 2 1-3.300 4-5 7-2 3 3.700 1 9.200-7 14.700M12 11.5v3.5', notes: [60, 64, 67, 72],
      noun: 'いのち', adj: '生きている', te: '生きていて', nadj: '生きていない', nte: '生きていなくて', doTe: 'いのちを吹きこんで', do: 'いのちを吹きこむ', ndoTe: 'いのちをしずめて', ndo: 'いのちをしずめる',
      as: '生きてる', cmd: '生きろ', nas: '生きてない', ncmd: 'しずまれ', gloss: '息をして、自分で動くものがもつ字。' },
    nil:  { kana: 'ニル', hue: '#7d86a8', glyph: 'M12 3a9 9 0 0 1 7.600 4.200M21 12.5a9 9 0 0 1-5 7.5M11.5 21a9 9 0 0 1-7.300-4.5M3 11.5A9 9 0 0 1 7.5 4.200M12 12h.01', notes: [72, 71, 64],
      noun: 'かくれる', adj: 'かくれている', te: 'かくれていて', nadj: 'かくれていない', nte: 'かくれていなくて', doTe: 'かくして', do: 'かくす', ndoTe: 'あらわして', ndo: 'あらわす',
      as: 'かくれてる', cmd: 'かくれろ', nas: '見えてる', ncmd: 'あらわれろ', gloss: 'わすれられて、だれの目にも見えなくなったものの字。影だけが、のこる。' },
  };
  const ORDER = ['ruf', 'ig', 'ak', 'non', 'gran', 'som', 'sil', 'tera', 'sana', 'vel', 'lumi', 'ami', 'tor', 'vita', 'nil'];
  ORDER.forEach(k => (W[k].id = k));

  // 並んだ言葉 → [{w,neg}]。ノンが宙ぶらりんなら dangling
  function read(tokens) {
    const out = []; let neg = false, pend = false;
    for (const t of tokens || []) {
      if (t === 'non') { neg = !neg; pend = true; continue; }
      if (!W[t]) continue;
      out.push({ w: t, neg }); neg = false; pend = false;
    }
    return { list: out, dangling: pend };
  }
  const kana = tokens => (tokens || []).map(t => W[t].kana).join('・');

  // 条件の並び → 「大きくて、ぬれている 草木」のような名詞句
  function phrase(tokens) {
    const { list, dangling } = read(tokens);
    if (!list.length) return dangling ? '〜でないもの' : 'なにもかも';
    // 名詞になれる言葉（なかま・いきもの・草木・石）は、ひとつだけ 最後に まわす
    const NOUN = { ami: 'なかま', vita: 'いきもの', sil: '草木', tera: '石' };
    let head = null; for (const w of ['ami', 'vita', 'sil', 'tera']) if (!head) head = list.find(c => c.w === w && !c.neg);
    const rest = list.filter(c => c !== head), noun = head ? NOUN[head.w] : 'もの';
    const s = rest.map((c, i) => {
      const L = W[c.w], last = i === rest.length - 1;
      return last ? (c.neg ? L.nadj : L.adj) : (c.neg ? L.nte : L.te) + (/、$/.test(c.neg ? L.nte : L.te) ? '' : '、');
    }).join('');
    return s + noun + 'すべて' + (dangling ? '（〜でない…）' : '');
  }
  // 命令の並び → 「ぬらして、眠らせる」
  function deed(tokens, toName) {
    const { list, dangling } = read(tokens);
    if (!list.length) return dangling ? '〜の逆にする' : '';
    let s = '';
    list.forEach((c, i) => {
      const L = W[c.w], last = i === list.length - 1 && !dangling, prev = list[i - 1];
      const again = prev && prev.w === c.w && prev.neg === c.neg ? 'もっと' : '';
      const t = c.w === 'vel' && !c.neg ? (toName ? toName + 'へ' : 'どこかへ') : '';
      s += again + t + (last ? (c.neg ? L.ndo : L.do) : (c.neg ? L.ndoTe : L.doTe) + '、');
    });
    return s + (dangling ? '…' : '');
  }
  HV.WORDS = W; HV.WORD_ORDER = ORDER;
  HV.lang = { read, kana, phrase, deed };
  if (typeof module !== 'undefined') module.exports = HV;
})(typeof window !== 'undefined' ? window : globalThis);

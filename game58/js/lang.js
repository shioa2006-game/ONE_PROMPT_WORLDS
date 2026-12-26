/* 谷のことば：語彙・文の読み取り（描画や音に依存しない純粋な部分。node からも読める） */
(function (root) {
  'use strict';
  // attr … その語が指す性質。NP（ラの前）では「それを備えたもの」、述部（ラの後）では「そうなれ」。
  // tune … 声の高さ（半音, 長さ）。声の帯の形にもなる。
  const WORDS = {
    bo:  { kana: 'ボー',   attr: 'big',    tune: [[2, 0.4], [-5, 1.0], [-5, 1.0]], vow: ['o', 'o', 'o'] },
    tam: { kana: 'タム',   attr: 'living', tune: [[7, 0.8], [0, 1.1]], vow: ['a', 'u'] },
    gat: { kana: 'ガト',   attr: 'stone',  tune: [[0, 0.5], [9, 0.45], [0, 0.6]], vow: ['a', 'a', 'o'] },
    ra:  { kana: 'ラ',     attr: null,     tune: [[2, 0.5], [9, 0.9]], vow: ['a', 'a'], role: 'ra' },
    tio: { kana: 'ティオ', attr: 'sky',    tune: [[0, 0.6], [7, 0.6], [14, 1.0]], vow: ['i', 'i', 'o'] },
    mur: { kana: 'ムル',   attr: 'fluffy', tune: [[2, 0.6], [7, 0.55], [2, 0.55], [7, 0.7]], vow: ['u', 'u', 'u', 'u'] },
    luk: { kana: 'ルカ',   attr: 'light',  tune: [[14, 0.6], [7, 0.6], [14, 0.9]], vow: ['u', 'u', 'a'] },
    nu:  { kana: 'ヌ',     attr: null,     tune: [[7, 0.5], [-5, 1.0]], vow: ['u', 'u'], role: 'nu' },
    lil: { kana: 'リリ',   attr: 'water',  tune: [[12, 0.36], [9, 0.36], [12, 0.36], [9, 0.36], [12, 0.6]], vow: ['i', 'i', 'i', 'i', 'i'] },
    hol: { kana: 'ホロ',   attr: 'house',  tune: [[4, 0.7], [-5, 0.7], [4, 0.9]], vow: ['o', 'o', 'o'] },
    io:  { kana: 'イオ',   attr: 'mine',   tune: [[7, 0.45], [12, 0.5], [2, 1.0]], vow: ['i', 'i', 'o'] },
    yom: { kana: 'ヨモ',   attr: 'plant',  tune: [[-3, 0.5], [7, 0.6], [7, 0.9]], vow: ['o', 'o', 'o'] },
    pin: { kana: 'ピノ',   attr: 'sound',  tune: [[14, 0.45], [2, 0.45], [9, 0.9]], vow: ['i', 'i', 'o'] },
  };
  Object.keys(WORDS).forEach(k => (WORDS[k].id = k));

  /* 文の読み取り。
     - ラ の前：どれのことか（並べた語をすべて満たすもの全部。順番は問わない。空なら「なにもかも」）
     - ラ の後：どうなってほしいか（並べた順に全部）
     - ヌ：すぐ後ろの一語を裏返す（ヌヌは元に戻る） */
  function parse(tokens) {
    const out = { np: [], pred: [], hasRa: false, err: null };
    let neg = false, part = out.np, pending = false;
    for (const t of tokens) {
      const w = WORDS[t];
      if (!w) continue;
      if (w.role === 'ra') {
        if (pending) { out.err = 'dangling'; return out; }
        if (out.hasRa) { out.err = 'twice'; return out; }
        out.hasRa = true; part = out.pred; continue;
      }
      if (w.role === 'nu') { neg = !neg; pending = true; continue; }
      part.push({ attr: w.attr, neg, w: t });
      neg = false; pending = false;
    }
    if (pending) out.err = 'dangling';
    else if (!tokens.length) out.err = 'empty';
    else if (out.hasRa && !out.pred.length) out.err = out.np.length ? 'noPred' : 'raOnly';
    return out;
  }

  const kana = tokens => tokens.map(t => WORDS[t].kana).join(' ');
  root.Lang = { WORDS, parse, kana };
})(typeof window !== 'undefined' ? window : module.exports);

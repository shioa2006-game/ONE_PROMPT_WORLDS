/* 成長・装備・道具（描画に依存しない。node からも読める） */
(function (root) {
  'use strict';
  const HV = root.HV = root.HV || {};
  const G = HV.gear = {};
  G.NEED = [0, 0, 20, 80, 150, 215, 330, 470, 640, 840, 1080]; // その段になるのに必要な 経験の合計
  G.MAXLV = 10;
  G.lvOf = exp => { let l = 1; while (l < G.MAXLV && exp >= G.NEED[l + 1]) l++; return l; };
  G.base = lv => ({ hp: 26 + 6 * (lv - 1), voice: 10 + 3 * (lv - 1), breath: [3, 4, 5, 5, 6, 7, 7, 8, 8, 9][lv - 1], power: 3 + Math.floor((lv - 1) * .75) });
  G.lotta = lv => ({ hp: 34 + 7 * (lv - 1), atk: 5 + lv }); G.nils = lv => ({ hp: 28 + 6 * (lv - 1), atk: 3 + lv });
  G.EQ = {
    mebae:   { slot: 'staff', name: '見習いの杖', t: 'だれもが はじめに もらう、まっすぐな枝。', look: 'plain' },
    kashi:   { slot: 'staff', name: '樫の杖', power: 1, t: '魔法の力 +1。ずっしりと たのもしい。', look: 'oak', price: 45 },
    hiuchi:  { slot: 'staff', name: '火打ちの杖', power: 1, '+ig': 2, t: '魔法の力 +1。「イグ」は さらに +2。鍛冶場の仕事のあじ。', look: 'fire' },
    kazakiri:{ slot: 'staff', name: '風切りの杖', power: 2, '+vel': 3, t: '魔法の力 +2。「ヴェル」は さらに +3。', look: 'wind' },
    inazuma: { slot: 'staff', name: 'いかずちの枝', power: 3, '+tor': 3, t: '魔法の力 +3。「トール」は さらに +3。カミナリジカの 落とし角。', look: 'bolt' },
    kage:    { slot: 'staff', name: '影ぼうしの杖', power: 4, t: '魔法の力 +4。だれのものだったのか、だれも おぼえていない杖。', look: 'shade' },
    seifuku: { slot: 'robe', name: '制服のケープ', t: 'ハルヴェルン魔法学院の、ぶどう色のケープ。', look: 'cape' },
    tabi:    { slot: 'robe', name: '旅人のマント', hp: 12, t: 'HP +12。雨にも風にも まけない。', look: 'tabi', price: 40 },
    koke:    { slot: 'robe', name: '苔のローブ', hp: 20, t: 'HP +20。トロルの おばあちゃんの 手編み。', look: 'moss', price: 110 },
    seven:   { slot: 'robe', name: '七番目のケープ', hp: 26, voice: 6, t: 'HP +26、声 +6。校章の塔が、なぜか 七本。', look: 'seven' },
    none:    { slot: 'charm', name: '（なし）', t: '' },
    tategami:{ slot: 'charm', name: '獅子の たてがみ', hp: 8, voice: 4, t: 'HP +8、声 +4。にぎると、どうどうと した気分になる。' },
    muffler: { slot: 'charm', name: 'ながい ながい マフラー', breath: 1, t: '息 +1。ひと息で 唱えられる言葉が、ひとつ ふえる。' },
    ame:     { slot: 'charm', name: 'はちみつの こびん', regen: 1, t: '毎回の 声のもどりが +1。', price: 60 },
    ring:    { slot: 'charm', name: 'なかよしの ひも', hp: 6, breath: 1, regen: 1, t: 'HP +6、息 +1、声のもどり +1。三人で おそろい。' },
  };
  G.ITEMS = {
    pan:   { name: '焼きたてパン', t: 'みんなのHPを 18 回復', price: 8 },
    drop:  { name: '声の ドロップ', t: '声を 12 回復', price: 10 },
    kona:  { name: 'めくらまし粉', t: '相手すべての目を くらませる', price: 12 },
  };
  // 実際に戦うときの数字
  G.hero = S => { const lv = G.lvOf(S.exp), b = G.base(lv), g = {}; ['staff', 'robe', 'charm'].forEach(k => { const e = G.EQ[S.eq[k]]; if (!e) return; ['hp', 'voice', 'breath', 'power'].forEach(q => { b[q] += e[q] || 0; }); Object.keys(e).forEach(q => { if (q[0] === '+') g[q] = (g[q] || 0) + e[q]; }); if (e.regen) g.regen = (g.regen || 0) + e.regen; }); return Object.assign({ lv, gear: g }, b); };
  if (typeof module !== 'undefined') module.exports = HV;
})(typeof window !== 'undefined' ? window : globalThis);

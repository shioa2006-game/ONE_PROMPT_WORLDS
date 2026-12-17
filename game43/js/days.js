/* しおまち便 ― 五日間の便（潮・依頼・会話）
 * 時刻は分。h(6) = 360。 */
(function (root) {
  'use strict';
  const SM = root.SM || (root.SM = {});
  const H = (h, m) => h * 60 + (m || 0);

  const DAYS = [];

  // ───────── 一日目 ─────────
  DAYS.push({
    id: 1, title: '一日目', name: 'はじめての便',
    start: H(6), end: H(18), startNode: 'shiomi', par: H(10, 40),
    tide: { P: 480, phi: H(3), S: 1, A: 1 },
    boat: { v0: 240 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan'],
    closedEdges: ['todai-mikan'],
    requests: [
      { id: 'r1', item: 'letter', name: 'じいちゃんの手紙', from: null, to: 'todai', main: true },
      { id: 'r2', item: 'jar', name: '灯台の油つぼ', from: 'todai', to: 'shiomi', main: true },
      { id: 'r3', item: 'yukata', name: 'ナツの浴衣', from: null, to: 'mikan', main: false },
      { id: 'r4', item: 'mikan', name: '夏みかん', from: 'mikan', to: 'shiomi', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } }
    ]
  });

  // ───────── 二日目 ─────────
  DAYS.push({
    id: 2, title: '二日目', name: '潮の分かれ目',
    start: H(6), end: H(18), startNode: 'shiomi', par: H(16),
    tide: { P: 480, phi: H(4), S: 1, A: 1 },
    boat: { v0: 240 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi'],
    requests: [
      { id: 'r1', item: 'sail', name: 'じいちゃんの古い帆', from: null, to: 'funa', main: true },
      { id: 'r2', item: 'oil', name: '灯台の灯油', from: 'todai', to: 'manabi', main: true },
      { id: 'r3', item: 'nails', name: '源さんの船釘', from: 'funa', to: 'shiomi', main: false },
      { id: 'r4', item: 'letter', name: '子どもたちの手紙', from: 'manabi', to: 'mikan', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } }
    ]
  });

  // ───────── 三日目 ─────────
  DAYS.push({
    id: 3, title: '三日目', name: '満ち干の浅瀬',
    start: H(6), end: H(18), startNode: 'shiomi', par: H(15, 50),
    tide: { P: 480, phi: H(5), S: 1, A: 1 },
    boat: { v0: 240 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi', 'shio', 'suzu'],
    requests: [
      { id: 'r1', item: 'salt', name: '清めの塩', from: 'shio', to: 'shiomi', main: true },
      { id: 'r2', item: 'rope', name: '祭りの綱', from: 'todai', to: 'shio', main: true },
      { id: 'r3', item: 'basket', name: '塩焚きの籠', from: 'shio', to: 'manabi', main: false },
      { id: 'r4', item: 'mikan', name: 'お供えの蜜柑', from: 'mikan', to: 'funa', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } },
      { id: 't_sakura', w: 'sakura', node: 'suzu', cond: { hMax: -0.75 } },
      { id: 't_tako', w: 'tako', node: 'shio', cond: { hMax: -0.3 } }
    ]
  });

  // ───────── 四日目 ─────────
  DAYS.push({
    id: 4, title: '四日目', name: '小渦の瀬戸',
    start: H(6), end: H(18), startNode: 'shiomi', par: H(17, 30),
    tide: { P: 480, phi: H(5, 40), S: 1, A: 1 },
    boat: { v0: 280 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi', 'shio', 'suzu', 'kitaura'],
    requests: [
      { id: 'r1', item: 'drum', name: '祭りの大太鼓', from: 'kitaura', to: 'funa', main: true },
      { id: 'r2', item: 'medicine', name: '先生の薬', from: 'shiomi', to: 'kitaura', main: true },
      { id: 'r3', item: 'salt', name: '塩浜の塩', from: 'shio', to: 'kitaura', main: false },
      { id: 'r4', item: 'bamboo', name: '灯籠の竹ひご', from: 'kitaura', to: 'manabi', main: false }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } },
      { id: 't_sakura', w: 'sakura', node: 'suzu', cond: { hMax: -0.75 } },
      { id: 't_tako', w: 'tako', node: 'shio', cond: { hMax: -0.3 } },
      { id: 't_uzu', w: 'uzu', edge: 'funa-kitaura', cond: { slack: 0.1 } }
    ]
  });

  // ───────── 五日目 ─────────
  DAYS.push({
    id: 5, title: '五日目', name: '大潮の灯籠まつり',
    start: H(12), end: H(21), startNode: 'shiomi', par: H(20, 30),
    tide: { P: 480, phi: H(17, 30), S: 1.25, A: 1.2 },
    boat: { v0: 280 },
    nodes: ['shiomi', 'kamome', 'todai', 'mikan', 'funa', 'manabi', 'shio', 'suzu', 'kitaura', 'higashi', 'yashiro'],
    requests: [
      { id: 'l1', item: 'lantern', name: '学び舎の灯籠', from: 'manabi', to: 'yashiro', main: true },
      { id: 'l2', item: 'lantern', name: '灯台の灯籠', from: 'todai', to: 'yashiro', main: false, ready: H(13) },
      { id: 'l3', item: 'lantern', name: '蜜柑島の灯籠', from: 'mikan', to: 'yashiro', main: false, ready: H(14, 30) },
      { id: 'l4', item: 'lantern', name: '塩浜の灯籠', from: 'shio', to: 'yashiro', main: false, ready: H(12, 30) },
      { id: 'l5', item: 'lantern', name: 'じいちゃんの灯籠', from: 'shiomi', to: 'yashiro', main: false, ready: H(16) }
    ],
    treasures: [
      { id: 't_tai', w: 'tai', edge: 'todai-kamome', cond: { flowMin: 0.85 } },
      { id: 't_sakura', w: 'sakura', node: 'suzu', cond: { hMax: -0.75 } },
      { id: 't_tako', w: 'tako', node: 'shio', cond: { hMax: -0.3 } },
      { id: 't_uzu', w: 'uzu', edge: 'funa-kitaura', cond: { slack: 0.1 } },
      { id: 't_torii', w: 'torii', node: 'yashiro', cond: { hMin: 1.1 } },
      { id: 't_yako', w: 'yako', node: 'yashiro', cond: { tMin: 1230 } }
    ]
  });

  SM.DAYS = DAYS;
  SM.H = H;
  if (typeof module !== 'undefined' && module.exports) module.exports = SM;
})(typeof window !== 'undefined' ? window : globalThis);

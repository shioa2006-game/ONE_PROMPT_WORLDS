/* 万国布武 — 1582 —　Phase 0.5 追加設計
 * 元の都市・国力は初期値のまま。画面と資料と点検で同じ所有・航路判定を使う。
 */
(function (root) {
  'use strict';
  const W = root.WORLD_DESIGN;
  const P = W.provinces;
  const cities = new Map(W.cities.map(c => [c.id, c]));
  const nations = new Map(W.nations.map(n => [n.id, n]));
  W.blankTypes = {
    A: { name: '都市省略地域', color: '#dfbb71', travel: '地形に従い通行可' },
    B: { name: '独立小勢力', color: '#ac94c4', travel: '通過可・補給なし' },
    C: { name: '自然地域', color: '#a2bda4', travel: '可通行地のみ・高コスト' },
    D: { name: '対象外', color: '#b5b2aa', travel: '不可' },
  };
  if (W.research) W.blankTypes = {
    C: { name:'地域勢力・共同体',color:'#b3b0d5',travel:'地形に従い通過のみ' },
    D: { name:'自然地域',color:'#bac7a6',travel:'地形に従い高コスト' },
    E: { name:'攻略範囲外',color:'#bdb9ae',travel:'不可' },
  };
  // 各欄の / は規模案で左の都市がない場合の代替。隣接の自動推定ではなく、峠・港を含む地域の要所を指定。
  const omitted = {
    w_ezo: 'odawara kasugayama/azuchi', w_amur: 'hetuala/guihua liaoyang/beijing',
    w_gond: 'agra golconda/bijapur', w_sunda: 'pajang/banten/malacca ternate/brunei/manila',
    w_borneo: 'brunei/manila banten/malacca', w_taiwan: 'fuzhou/guangzhou shuri',
    w_andaman: 'pegu aceh/malacca', w_baluch: 'hormuz ahmedabad',
    w_wildfields: 'kiev/krakow bakhchisaray/moscow', w_caucasus: 'tbilisi/tabriz astrakhan/kazan',
  };
  const small = {
    w_dzungar: 'yarkand karakorum/guihua', w_nogai: 'astrakhan/kazan turkistan/bukhara',
    w_himalaya: 'lhasa/chengdu patna/gaur', w_assam: 'gaur ava/pegu',
    w_champa: 'thanhhoa/thanglong lovek/ayutthaya', w_laos: 'thanglong ayutthaya',
    w_malay: 'ayutthaya malacca', w_sumatra: 'aceh/malacca banten/pegu',
    w_mindanao: 'manila ternate/brunei/malacca', w_sulawesi: 'ternate/brunei/manila banten/malacca',
    w_swiss: 'milan nuremberg/cologne', w_savoy: 'milan lyon/paris',
    w_ireland: 'dublin/london edinburgh/amsterdam',
    // 規模案で都市を省いた独立勢力
    manchuria: 'beijing hanseong', sibir: 'kazan bukhara', kazakh: 'bukhara kazan',
    khwarazm: 'bukhara qazvin', tibet: 'chengdu agra', malabar: 'goa penukonda',
    ceylon: 'calicut/goa penukonda', arakan: 'gaur pegu', cambodia: 'ayutthaya thanglong',
    aceh: 'malacca pegu', java_w: 'malacca manila', java_e: 'banten/malacca brunei/manila',
    brunei: 'malacca manila', maluku: 'manila brunei/malacca', crimea: 'istanbul kazan',
    sweden: 'novgorod krakow', denmark: 'amsterdam krakow', scotland: 'london amsterdam',
    genoa: 'milan florence/venice', papal: 'naples venice', tuscany: 'milan venice',
  };
  const natural = new Set(['w_siberia', 'w_gobi', 'w_karakum', 'w_pamir', 'w_takla',
    'w_qinghai', 'w_papua', 'w_arabia', 'w_lapland']);

  function blank(p, d, i) {
    if (!p.kind && !d.minor[i]) return null;
    if (W.research) {
      if (!p.reason || !W.blankTypes[p.landType]) throw Error('分類なし '+p.id);
      return {...W.blankTypes[p.landType], id:p.id, type:p.landType, initial:p.initial, reason:p.reason, gates:[], joined:null};
    }
    const type = p.kind === 'out' ? 'D' : natural.has(p.id) ? 'C' : omitted[p.id] ? 'A' : 'B';
    const spec = omitted[p.id] || small[p.id];
    const gates = spec ? spec.split(' ').map(x => x.split('/').find(k => d.cityProv.has(k))) : [];
    if ((type === 'A' || type === 'B') && (gates.length !== 2 || !gates.every(Boolean) || gates[0] === gates[1]))
      throw new Error('編入条件が不明 ' + d.v + '/' + p.id);
    const initial = d.minor[i] ? nations.get(p.nation).name : { A: '現地諸集団', B: p.name, C: '国家色なし', D: '対象外' }[type];
    return { ...W.blankTypes[type], id: p.id, type, initial, gates, joined: null };
  }

  // 画面の一手は都市 ID の集合の変更。初期国・首都・集計を破壊しない。
  W.review = function (v, taken = new Set(), annex = false) {
    const d = W.derive(v, taken);
    d.blanks = P.map((p, i) => blank(p, d, i));
    d.owner = d.control.map((c, i) => {
      if (c) return c.nation;
      const b = d.blanks[i];
      const [a, z] = b.gates.map(k => d.byCity.get(k));
      if (annex && a && a.nation === z.nation && (a.initial !== a.nation || z.initial !== z.nation))
        b.joined = a.nation;
      return b.joined;
    });
    d.adjacent = new Map(d.cities.map(c => [c.id, new Set()]));
    W.territory.landNeighbors.forEach((ns, i) => {
      const c = d.control[i];
      if (!c) return;
      for (const j of ns) {
        const other = d.control[j];
        if (other && other !== c) d.adjacent.get(c.id).add(other.id);
      }
    });
    d.japan = d.cities.filter(c => P[d.cityProv.get(c.id)].region === 'jp').map(c => c.id);
    d.united = d.japan.every(id => d.byCity.get(id).nation === 'oda');
    d.routes = W.sealanes.filter(r => (!r.only || r.only === v) &&
      [r.from, r.to].every(id => d.byCity.has(W.landings[id]?.[1] || id)));
    return d;
  };

  W.laneNames = { coast: '通常・沿岸', ocean: '通常・地域横断', deep: '遠洋', off: '遠洋・地図外' };
  W.endpoint = id => W.landings[id]?.[0] || cities.get(id).name;
  W.oceanPowers = ['spain', 'portugal'];
  // 選択国の自国港から一航程。外国港へ到着しても出航権は増やさない。
  W.reach = function (d, id, learned = false) {
    const skill = id === 'oda' && learned;
    const nav = skill ? 4 : nations.get(id).r[6];
    const global = skill || W.oceanPowers.includes(id);
    const ports = new Set(d.cities.filter(c => c.nation === id && c.port).map(c => c.id));
    const routes = d.routes.filter(r => (ports.has(r.from) || ports.has(r.to)) &&
      nav >= r.minNav && (!r.global || global));
    return { nav, global, ports, routes };
  };

  // 左から陸上拡張、海上遠征、港・交易、守備留保、長距離の許容度。1〜3 の相対値。
  W.profiles = {
    '征服者': [3, 2, 1, 1, 2], '帝国': [2, 2, 2, 2, 2], '商人': [1, 2, 3, 2, 2],
    '守勢': [1, 1, 1, 3, 1], '遊牧': [3, 1, 1, 1, 3],
  };
  const preferences = {
    ottoman: W.research ? [[3,2,2,3,2],'南岸各州の留守兵を確保し、シチリア海峡と紅海を比較']
      : [[3, 2, 2, 2, 2], '隣接する城と地中海沿岸'],
    ...(W.research ? {
      gowa:[[1,3,3,2,2],'海峡と香料航路を重視'],
      johor:[[1,3,3,2,1],'海峡の両口と近隣港を優先'],
      swiss:[[1,1,1,3,1],'峠と隣接州を防衛'],
    } : {}),
    spain: [[3, 3, 2, 2, 3], '本国の隣国と海外の前進港を比較'],
    portugal: [[1, 3, 3, 2, 3], '海峡・交易港を海外領から確保'],
    ming: [[2, 1, 2, 3, 1], '広い国境と沿岸の防衛を優先'],
    mughal: [[3, 1, 1, 2, 2], '平原から亜大陸の都市へ'],
    russia: [[3, 1, 1, 2, 3], '街道・河川沿いの陸上拡張'],
    joseon: [[1, 1, 2, 3, 1], '国境と上陸港の防衛'],
  };
  W.strategy = n => preferences[n.id] || [W.profiles[n.persona], {
    '征服者': '手薄な隣国へ', '帝国': '国境の安定と要地の獲得', '商人': '港と交易相手を確保',
    '守勢': '防衛と近隣外交', '遊牧': '騎兵が生きる草原を優先',
  }[n.persona]];
})(globalThis);

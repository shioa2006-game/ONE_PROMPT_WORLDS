/* 天海の旗 Beyond ― 世界設計データ（Phase 0.5）その3：規模案ごとの導出
 *
 * 規模案（S＝簡潔、M＝標準、L＝詳細）ごとに、登場する都市・地方の統合・開始時の持ち主を求める。
 * 地図（viewer.js）と点検・集計の道具（tools/）が同じ規則を使うために、ここにまとめてある。
 */
(function (root) {
  const W = (root.WORLD_DESIGN = root.WORLD_DESIGN || {});
  const ORDER = { S: 0, M: 1, L: 2 };

  // 都を「その国の最初の都市」で決められない国だけ、ここに書く。
  W.capitals = { spain: 'madrid', portugal: 'lisbon' };

  // 無主地が活動範囲に入る段階（書いていないものは 3）。
  W.wildStage = { w_ezo: 1, w_taiwan: 2, w_amur: 2 };

  function derive(v) {
    const P = W.provinces;
    const pIdx = new Map(P.map((p, i) => [p.id, i]));
    const nById = new Map(W.nations.map((n) => [n.id, n]));
    const cities = W.cities.filter((c) => ORDER[c.v] <= ORDER[v]);

    // 地方の統合先（eff）
    const eff = P.map((p, i) => {
      let k = i;
      for (let guard = 0; guard < 4; guard++) {
        const a = P[k].alt && P[k].alt[v];
        if (a && a.p && pIdx.has(a.p)) k = pIdx.get(a.p); else break;
      }
      return k;
    });
    // 開始時の持ち主
    const ownerRaw = P.map((p, i) => {
      if (p.kind) return null;
      const a = p.alt && p.alt[v];
      if (eff[i] !== i) return P[eff[i]].nation;
      return a && a.n ? a.n : p.nation;
    });
    const cityCount = new Map();
    cities.forEach((c) => cityCount.set(c.nation, (cityCount.get(c.nation) || 0) + 1));
    // 都市を持たない国は「小勢力」として描く（攻略の対象となる都市がない土地）
    const minor = P.map((p, i) => ownerRaw[i] !== null && !cityCount.has(ownerRaw[i]));
    const owner = ownerRaw;

    const nations = W.nations.filter((n) => cityCount.has(n.id));
    const capital = new Map();
    nations.forEach((n) => {
      const own = cities.filter((c) => c.nation === n.id);
      const fixed = W.capitals[n.id] && own.find((c) => c.id === W.capitals[n.id]);
      capital.set(n.id, (fixed || own[0]).id);
    });

    // 都市の所属（規模案での地方）
    const cityProv = new Map(cities.map((c) => [c.id, eff[pIdx.get(c.prov)]]));
    const provCities = new Map();
    cities.forEach((c) => {
      const k = cityProv.get(c.id);
      if (!provCities.has(k)) provCities.set(k, []);
      provCities.get(k).push(c);
    });
    // 有効な区画（都市を持つ区画）
    const provinces = [];
    P.forEach((p, i) => { if (!p.kind && eff[i] === i && !minor[i]) provinces.push(i); });

    // 地方（区画をまとめたもの）
    const areaOfProv = P.map(() => -1);
    W.areas.forEach((a, ai) => a.provs.forEach((id) => { if (pIdx.has(id)) areaOfProv[pIdx.get(id)] = ai; }));
    const areaCities = W.areas.map((a, ai) => cities.filter((c) => areaOfProv[pIdx.get(c.prov)] === ai));
    const areaRegion = W.areas.map((a) => P[pIdx.get(a.provs[0])].region);

    const stageOfProv = P.map((p) => {
      if (p.kind === 'out') return 9;
      if (p.kind === 'wild') return W.wildStage[p.id] || 3;
      const r = W.regions.find((x) => x.id === p.region);
      return r ? r.stage : 3;
    });

    // 集計
    const regionOfCity = (c) => P[pIdx.get(c.prov)].region;
    const byRegion = W.regions.map((r) => ({
      id: r.id, name: r.name, stage: r.stage,
      cities: cities.filter((c) => regionOfCity(c) === r.id).length,
      nations: nations.filter((n) => regionOfCity(cities.find((c) => c.id === capital.get(n.id))) === r.id).length,
      units: provinces.filter((i) => P[i].region === r.id).length,
      areas: W.areas.filter((a, ai) => areaRegion[ai] === r.id && areaCities[ai].length).length,
    }));
    const tiers = [0, 0, 0, 0];
    cities.forEach((c) => tiers[c.tier]++);

    return {
      v, cities, nations, capital, eff, owner, minor, cityCount, cityProv, provCities, provinces, stageOfProv,
      areaOfProv, areaCities, areaRegion,
      pIdx, nById,
      stats: {
        cities: cities.length, nations: nations.length, units: provinces.length,
        areas: areaCities.filter((x) => x.length).length,
        ports: cities.filter((c) => c.port).length, tiers, byRegion,
      },
    };
  }

  W.derive = derive;
  W.variantOrder = ORDER;

  if (typeof module !== 'undefined' && module.exports) module.exports = W;
})(typeof globalThis !== 'undefined' ? globalThis : this);

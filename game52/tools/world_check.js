// 地図の点検：層がもれなく仕切られているか、骨と岩盤が重ならないか、数。
const HO = require('./load.js'), W = HO.W;
const t0 = Date.now();
const g = W.build();
console.log('build ms', Date.now() - t0);
let ng = 0;
const bad = (m) => { ng++; console.log('NG', m); };
g.secs.forEach((S) => {
  const c = S.bones.filter((b) => b.counted);
  console.log(S.id, S.name, 'len', S.len | 0, 'gap', S.gap.toFixed(1), 'bones', S.bones.length, 'counted', c.length, 'drop', (c[c.length - 1].y - c[0].y) | 0, 'gate', S.gate.x | 0, S.gate.y | 0);
  for (const b of S.bones) {
    if (Math.abs(b.s - S.gateS) < 130) continue;
    for (const h of [-30, 10, 40]) if (g.sampBed(b.x + b.nx * h, b.y + b.ny * h) > 127) bad(`bone ${S.id}-${b.i} h${h} が岩盤の中 (${b.x | 0},${b.y | 0})`);
  }
});
// 仕切り：関門を全部閉じた状態で、各層の種から岩盤以外を塗り、別の層へもれないか
{
  const { GW, GH, CELL, GY0 } = W;
  const seen = new Int8Array(GW * GH).fill(-1);
  const seeds = g.secs.map((S) => { const b = S.bones[S.head + 2]; return [b.x + b.nx * 20, b.y + b.ny * 20]; }).concat([[800, 3300]]);
  seeds.forEach(([x, y], k) => {
    const id0 = Math.round((y - GY0) / CELL) * GW + Math.round(x / CELL);
    if (seen[id0] >= 0) return bad(`層${k} は層${seen[id0]} とつながっている`);
    const q = [id0]; seen[id0] = k; let n = 0;
    while (q.length) { const i = q.pop(); n++; for (const d of [1, -1, GW, -GW]) { const m = i + d; if (Math.abs(m % GW - i % GW) > 1) continue; if (m >= 0 && m < GW * GH && seen[m] < 0 && g.bed[m] < 128) { seen[m] = k; q.push(m); } } }
    console.log('層', k, '広さ', n);
  });
}
for (const p of g.pals) if (g.sampBed(p.x, p.y) > 60) bad('化石が岩盤に ' + p.id); else console.log('化石', p.id, p.x, p.y | 0, '層', g.layerAt(p.x, p.y), 'soil', g.sampSoil(p.x, p.y) | 0, '背骨から', g.railDist(p.x, p.y) | 0);
for (const p of g.loose) console.log('はずれ骨', p.sec, p.bone, '層', g.layerAt(p.x, p.y), 'bed', g.sampBed(p.x, p.y) | 0, 'soil', g.sampSoil(p.x, p.y) | 0, '背骨から', g.railDist(p.x, p.y) | 0);
for (const r of g.rocks) console.log(r.kind, r.x | 0, r.y | 0, 'bed', g.sampBed(r.x, r.y) | 0, 'rail', g.railDist(r.x, r.y) | 0, 'layer', g.layerAt(r.x, r.y));
console.log('水晶', g.crystals.length, 'はじけ石', g.blasts.length, 'こはく', g.amber.length, '値', g.amber.reduce((a, b) => a + b.v, 0));
console.log(ng ? 'NG ' + ng : 'OK');

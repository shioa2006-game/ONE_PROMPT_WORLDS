// 化石のまわりで、掘れる土がどれだけあるか・まわりが岩盤でないかを数える
const HO = require('./load.js'); const s = new HO.Sim(), g = s.g;
g.pals.forEach((d, i) => { let n = 0, bed = 0, soil = 0; for (let a = -1; a <= 1; a += .1) for (let b = -1; b <= 1; b += .1) { if (a * a + b * b > 1) continue; n++; const x = d.x + a * d.a, y = d.y + b * d.b; if (g.sampBed(x, y) > 110) bed++; if (g.sampSoil(x, y) > 128) soil++; } console.log(i, d.id, 'sec', d.sec, d.x, d.y, '岩盤%', (100 * bed / n).toFixed(0), '土%', (100 * soil / n).toFixed(0), '層', g.layerAt(d.x, d.y)); });

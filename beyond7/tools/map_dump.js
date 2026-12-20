// 地形を文字で書き出す（検証用）  node tools/map_dump.js x0 x1 y0 y1
const { load, CORE } = require('./load');
const FM = load(CORE);
const S = FM.Sim.newGame(20261220);
const w = S.w, D = FM.D, W = D.W;
const [x0, x1, y0, y1] = process.argv.slice(2).map(Number);
const ch = { 0: '.', 1: '#', 2: 'B', 3: 's', 4: '%', 5: '$', 6: 'r', 7: 'v', 8: '~' };
let head = '    '; for (let x = x0; x <= x1; x++) head += x % 10 === 0 ? String((x / 10) % 10) : ' ';
console.log(head);
for (let y = y0; y <= y1; y++) {
  let row = String(y).padStart(3) + ' ';
  for (let x = x0; x <= x1; x++) {
    const i = y * W + x;
    let c = ch[w.ter[i]];
    if (w.ter[i] === 0 && w.bg[i]) c = ':';
    if (w.bOcc[i] >= 0) c = 'H';
    else if (w.F[i] & FM.World.STAIR) c = '/';
    else if (w.F[i] & FM.World.LADDER) c = '|';
    else if (w.F[i] & FM.World.PLAT) c = '=';
    row += c;
  }
  console.log(row);
}

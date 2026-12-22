// 地図を1枚の PNG に書き出す（制作用）。 node tools/map_png.js 出力先.png [scale]
const zlib = require('zlib'), fs = require('fs');
const HO = require('./load.js'), W = HO.W, g = W.build();
const sc = +(process.argv[3] || 0.36), PW = (W.X1 * sc) | 0, PH = ((W.Y1 - W.GY0) * sc) | 0;
const px = new Uint8Array(PW * PH * 3);
const pal = [[122, 84, 58], [168, 84, 58], [86, 100, 126], [66, 122, 132], [160, 156, 124], [98, 54, 52], [120, 90, 40]];
for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
  const x = i / sc, y = j / sc + W.GY0, s = g.sampSoil(x, y), b = g.sampBed(x, y), l = g.layerAt(x, y);
  let c = b > 127 ? [18, 18, 26] : s > 127 ? pal[l] : y < W.surf(x) ? [240, 190, 160] : pal[l].map((v) => v * 0.35);
  px.set(c, (j * PW + i) * 3);
}
const dot = (x, y, r, c) => { const cx = x * sc, cy = (y - W.GY0) * sc; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) { const X = cx + i | 0, Y = cy + j | 0; if (X >= 0 && Y >= 0 && X < PW && Y < PH) px.set(c, (Y * PW + X) * 3); } };
for (const S of g.secs) { for (const p of S.pts) dot(p.x, p.y, p.air ? 0 : 1, p.air ? [120, 220, 255] : [240, 230, 200]); for (const b of S.bones) dot(b.x, b.y, 3, b.missing ? [255, 60, 60] : b.counted ? [255, 255, 255] : [150, 150, 170]); }
for (const p of g.pals) dot(p.x, p.y, 10, [120, 255, 140]);
for (const p of g.loose) dot(p.x, p.y, 7, [255, 60, 60]);
for (const p of g.rocks) dot(p.x, p.y, p.r * sc | 0, p.kind === 'rock' ? [0, 0, 0] : [200, 120, 255]);
for (const p of g.crystals) dot(p.x, p.y, 5, [90, 240, 255]);
for (const p of g.blasts) dot(p.x, p.y, 6, [255, 130, 20]);
for (const p of g.amber) dot(p.x, p.y, p.big ? 4 : 2, [255, 190, 40]);
const raw = Buffer.alloc((PW * 3 + 1) * PH);
for (let j = 0; j < PH; j++) { raw[j * (PW * 3 + 1)] = 0; Buffer.from(px.buffer, j * PW * 3, PW * 3).copy(raw, j * (PW * 3 + 1) + 1); }
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
const hd = Buffer.alloc(13); hd.writeUInt32BE(PW, 0); hd.writeUInt32BE(PH, 4); hd[8] = 8; hd[9] = 2;
fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(PW, PH);

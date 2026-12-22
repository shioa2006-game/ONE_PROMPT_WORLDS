// 規則のテスト。 node tools/rules_test.js
const HO = require('./load.js'); require('./bot.js'); const U = HO.U, W = HO.W;
let ok = 0, ng = 0; const T = (n, c, x) => { if (c) ok++; else { ng++; console.log('NG', n, x === undefined ? '' : x); } };
const setTo = (k) => { const s = new HO.Sim(), g = s.g; s.palSt[0] = 2; s.looseSt.fill(2); s.rockSt = s.rockSt.map((v, i) => g.rocks[i].sec < k ? 0 : v); for (let j = 0; j < k; j++) { g.secs[j].bones.forEach((b) => s.expose(j, b.i)); s.wake(j); } s.ev.length = 0; return s; };
const run = (s, n, f) => { for (let i = 0; i < n; i++) { s.step(f(i)); s.ev.length = 0; } };
const finite = (p) => isFinite(p.x + p.y + p.vx + p.vy);

/* 1. 節の頭へもどる：どの節でも、岩や土にうまらず、骨の上に立てる */
for (let k = 0; k < 6; k++) { const s = setTo(k); s.goHead(k); run(s, 120, () => HO.noInput()); T('頭に立てる ' + k, s.here() === k && s.p.ground && !s.ground(s.p.x, s.p.y - 6, 8), [s.here(), s.p.x | 0, s.p.y | 0]); }

/* 2. R：頭から離れていれば今の節、頭にいれば一つ前の節 */
{ const s = setTo(3); s.goHead(3); run(s, 60, () => HO.noInput()); s.home(); run(s, 60, () => HO.noInput()); T('頭で R なら前の節', s.here() === 2, s.here()); }

/* 3. 一度目で割れない黒岩も、灯った骨に押される二度目には割れる（ゴンなし） */
for (const k of [2, 3, 5]) { const s = setTo(k), g = s.g; g.secs[k].bones.forEach((b) => s.expose(k, b.i)); s.ev.length = 0; let tries = 0; while (!s.awake[k] && tries < 6) { tries++; s.goHead(k); const S = g.secs[k]; if (s.p.ball) { } run(s, 1500, (i) => { const a = HO.noInput(); a.roll = i === 20 && !s.p.ball ? 1 : 0; if (S.dir > 0) a.right = 1; else a.left = 1; return a; }); if (s.p.ball && !s.awake[k]) run(s, 5, (i) => { const a = HO.noInput(); a.roll = i === 0 ? 1 : 0; return a; }); } T('黒岩のある節を転がるだけで通れる ' + k, s.awake[k] && tries <= 5, tries); console.log('   節', k, '転がった回数', tries); }

/* 4. 保存と復帰：各節の途中で保存し、別の Sim に読ませて、状態が一致する */
for (let k = 0; k < 6; k++) { const s = setTo(k); const S = s.g.secs[k]; S.bones.slice(0, 12).forEach((b) => s.expose(k, b.i)); s.amber = 40 + k; s.goHead(k); run(s, 200, (i) => { const a = HO.noInput(); a.dig = 1; a.aimx = s.p.x + 60; a.aimy = s.p.y + 40; return a; }); const d = JSON.parse(JSON.stringify(s.save())); const q = new HO.Sim(); q.load(d); let diff = 0; for (let j = 0; j < 6; j++) s.bst[j].forEach((v, i) => { if (v !== q.bst[j][i]) diff++; }); let sd = 0; for (let i = 0; i < s.g.soil.length; i++) if (Math.abs(s.g.soil[i] - q.g.soil[i]) > 17) sd++; T('保存 ' + k, diff === 0 && sd === 0 && q.amber === s.amber && q.phase === s.phase && [...s.awake].join() === [...q.awake].join(), [diff, sd]); run(q, 240, () => HO.noInput()); T('復帰後に立てる ' + k, finite(q.p) && q.p.ground, [q.p.x | 0, q.p.y | 0]); }

/* 5. でたらめな入力 90 秒：壊れない・世界の外へ出ない・R でかならず節の頭へもどれる */
for (let n = 0; n < 24; n++) { const r = U.rng(100 + n), k = n % 6, s = setTo(k); for (let i = 0; i < 6; i++) if (r() < .5) s.palSt[i] = 2; s.goHead(k); let a = HO.noInput(); run(s, 120 * 90, (i) => { if (i % 24 === 0) { a = HO.noInput(); a.left = r() < .4 ? 1 : 0; a.right = r() < .4 ? 1 : 0; a.jumpHeld = r() < .4 ? 1 : 0; a.down = r() < .1 ? 1 : 0; a.dig = r() < .6 ? 1 : 0; a.roll = r() < .05 ? 1 : 0; a.jump = r() < .3 ? 1 : 0; const t = r() * U.TAU; a.ox = Math.cos(t) * 90; a.oy = Math.sin(t) * 90; } else { a.jump = 0; a.roll = 0; } a.aimx = s.p.x + (a.ox || 0); a.aimy = s.p.y + (a.oy || 0); return a; }); const p = s.p; T('でたらめ ' + n, finite(p) && p.x > 0 && p.x < W.X1 && p.y < W.Y1 && p.y > -900, [p.x | 0, p.y | 0]); const h = Math.min(5, s.here()); s.goHead(h); run(s, 90, () => HO.noInput()); T('でたらめ後にもどれる ' + n, s.here() === h, [h, s.here()]); }

/* 6. 最後の転がり：何も押さない／逆を押す／はねつづける／でたらめ、どれでも結末に着く */
const ride = (name, f, pals) => { const s = setTo(6 - 0 > 5 ? 6 : 6); s.palSt.fill(pals ? 2 : 0); s.palSt[0] = 2; s.p.x = 1120; s.p.y = 3300; run(s, 30, () => HO.noInput()); if (s.phase !== 'head') s.phase = 'head'; s.startRide(); let i = 0, carry = 0; for (; i < 120 * 150 && s.phase === 'ride'; i++) { s.step(f(i, s)); for (const e of s.ev) if (e.t === 'carry') carry++; s.ev.length = 0; } T('最後の転がり ' + name, s.phase === 'end', [s.phase, s.p.x | 0, s.p.y | 0]); console.log('   ', name, (i / 120).toFixed(1) + '秒', '音', s.stat.rideNotes, '光', s.stat.sparks, '風の助け', carry); };
const first = (i, s) => { const a = HO.noInput(); a.roll = i === 10 && !s.p.ball ? 1 : 0; return a; };
ride('何も押さない', first, true); ride('何も押さない・仲間なし', first, false);
ride('逆へ傾けつづける', (i, s) => { const a = first(i, s), d = s.g.secs[Math.min(5, s.here())].dir; if (d > 0) a.left = 1; else a.right = 1; return a; }, true);
ride('はねつづける', (i, s) => { const a = first(i, s); a.jump = i % 30 === 0 ? 1 : 0; a.jumpHeld = 1; return a; }, true);
for (let n = 0; n < 6; n++) { const r = U.rng(900 + n); let q = {}; ride('でたらめ' + n, (i, s) => { const a = first(i, s); if (i % 20 === 0) q = { l: r() < .4, r: r() < .4, j: r() < .3, h: r() < .4, o: r() < .02 }; a.left = q.l ? 1 : 0; a.right = q.r ? 1 : 0; a.jump = i % 20 === 0 && q.j ? 1 : 0; a.jumpHeld = q.h ? 1 : 0; if (i % 20 === 0 && q.o) a.roll = 1; return a; }, n % 2 === 0); }
/* 7. 節の頭から少し歩いてから転がりだしても、頭の骨が灯りのこらない（全部の骨が灯せる） */
for (let k = 0; k < 6; k++) for (const walk of [0, 30, 60]) { const s = setTo(k), S = s.g.secs[k]; S.bones.forEach((b) => s.expose(k, b.i)); s.g.rocks.forEach((r, i) => { if (r.sec === k) s.rockSt[i] = 0; }); s.goHead(k); run(s, 120 * 14, (i) => { const a = HO.noInput(); a.roll = i === walk ? 1 : 0; if (s.awake[k]) return a; if (S.dir > 0) a.right = 1; else a.left = 1; return a; }); T('頭の骨から灯る 節' + (k + 1) + ' 歩き' + walk, s.awake[k] === 1, s.litCount(k) + '/' + S.count); }

/* 8. ゴンが起きていれば、第三節の黒岩は一度目の転がりで全部割れる。起きていなければ、一度目では割れない */
for (const gon of [0, 1]) { const s = setTo(2), S = s.g.secs[2]; if (gon) s.palSt[3] = 2; S.bones.forEach((b) => s.expose(2, b.i)); s.goHead(2); run(s, 120 * 10, (i) => { const a = HO.noInput(); a.roll = i === 10 ? 1 : 0; if (S.dir > 0) a.right = 1; else a.left = 1; return a; }); T('ゴン' + gon, !!s.awake[2] === !!gon, s.litCount(2)); }

/* 9. 灯った骨の上で跳ねて着地すると、踏みきりより遅くならない */
{ const s = setTo(2), S = s.g.secs[1]; s.goHead(1); let v0 = 0, n = 0, bad = 0, jumped = -999; for (let i = 0; i < 120 * 5; i++) { const a = HO.noInput(); a.roll = i === 10 ? 1 : 0; if (S.dir > 0) a.right = 1; else a.left = 1; if (s.p.onRail && s.p.spd > 300 && i - jumped > 110 && s.here() === 1) { a.jump = 1; jumped = i; } s.step(a); for (const e of s.ev) { if (e.t === 'hop') v0 = s.p.hopV; if (e.t === 'accent') { n++; if (e.v < Math.min(v0, 940) * .97) bad++; } } s.ev.length = 0; } T('跳ねて損をしない', n >= 2 && !bad, [n, bad]); }

/* 9b. 傾け：進む向きなら速く、逆ならゆっくり。最後の転がりの時間に差が出る */
{ const go = (l) => { const s = setTo(6); s.palSt.fill(2); s.phase = 'head'; s.startRide(); for (let i = 0; i < 120 * 90 && s.phase === 'ride'; i++) { const a = first(i, s), d = s.g.secs[Math.min(5, s.here())].dir * l; if (d > 0) a.right = 1; else if (d < 0) a.left = 1; s.step(a); s.ev.length = 0; } return s.stat.rideTime; }; const a = go(1), b = go(0), c = go(-1); console.log('    最後の転がり 前へ', a.toFixed(1), '何もしない', b.toFixed(1), '逆へ', c.toFixed(1)); T('傾けで速さが変わる', a < b - 1.5 && b < c - 5, [a, b, c]); }

/* 9c. 上へ掘りのぼる：Space を押したまま真上を掘りつづけると、かたい層でなければ、のぼっていける */
for (const [k, x] of [[0, 2300], [1, 2100], [2, 1900]]) { const s = setTo(k + 1), S = s.g.secs[k]; let q = S.pts[0]; for (const v of S.pts) if (Math.abs(v.x - x) < Math.abs(q.x - x)) q = v; s.p.x = q.x + q.nx * 16; s.p.y = q.y + q.ny * 16; run(s, 60, () => HO.noInput()); const y0 = s.p.y; run(s, 120 * 5, () => { const a = HO.noInput(); a.dig = 1; a.jumpHeld = 1; a.aimx = s.p.x; a.aimy = s.p.y - 200; return a; }); T('掘りのぼり 節' + (k + 1), y0 - s.p.y > 150 || s.p.y < W.surf(s.p.x), y0 - s.p.y); console.log('    5秒でのぼった高さ 節' + (k + 1), (y0 - s.p.y) | 0); }

/* 9d. ルーがいれば、止まっていても傾けた向きの土へもぐって進める */
for (const ruu of [0, 1]) { const s = setTo(3); if (ruu) s.palSt[4] = 2; s.g.brush(1060, 1850, 40); s.p.x = 1060; s.p.y = 1865; s.p.ball = true; run(s, 60, () => HO.noInput()); const x0 = s.p.x; run(s, 240, () => { const a = HO.noInput(); a.right = 1; return a; }); console.log('    2秒で進んだ距離 ルー' + ruu, (s.p.x - x0) | 0); T('ルー' + ruu, ruu ? s.p.x - x0 > 120 : s.p.x - x0 < 80, s.p.x - x0); }

/* 10. 風に舞う骨は、近くへ行けばつかめる */
{ const s = setTo(4); s.looseSt.forEach((v, i) => { if (s.g.loose[i].float) s.looseSt[i] = 0; }); const q = s.g.loose.find((v) => v.float); { const f = s.floatPos(q); s.p.x = f[0] + 40; s.p.y = f[1]; } s.step(HO.noInput()); const c = s.looseSt[q.i]; run(s, 240, () => HO.noInput()); T('風に舞う骨', c === 1 && s.looseSt[q.i] === 2, s.looseSt[q.i]); }

console.log('合格', ok, '不合格', ng); process.exit(ng ? 1 : 0);

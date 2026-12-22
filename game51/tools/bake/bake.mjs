// 使い方: node tools/bake/bake.mjs [luce|galan] [--only=正規表現]
// 部品ごとにワーカーで並列に焼く。--only を付けると該当部品だけ計算し、残りは前回の結果を使う
import fs from 'node:fs'; import path from 'node:path'; import v8 from 'node:v8'; import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const self = fileURLToPath(import.meta.url), root = path.resolve(path.dirname(self), '../..'), defs = {};
const def = async n => defs[n] ??= (async () => { const m = await import(`./${n}.mjs`); return n === 'luce' ? m.buildLuce() : m.buildGalan(); })();
if (!isMainThread) {
  parentPort.on('message', async ({ who, part }) => { try { const B = await def(who); B.C.log = []; const all = B.C.parts; B.C.parts = all.filter(p => p.name === part); const G = B.C.build(); B.C.parts = all; const g = Object.keys(G)[0]; parentPort.postMessage({ who, part, g, A: G[g][0], log: B.C.log[0] }); } catch (e) { parentPort.postMessage({ who, part, err: e.stack }); } });
} else {
  const args = process.argv.slice(2), who = args.filter(a => !a.startsWith('--')), oa = args.find(a => a.startsWith('--only=')), only = oa && new RegExp(oa.slice(7)), t0 = Date.now(), quiet = args.includes('--quiet');
  const cache = `${root}/tools/out/cache`; fs.mkdirSync(cache, { recursive: true }); fs.mkdirSync(`${root}/dist`, { recursive: true });
  const names = who.length ? who : ['luce', 'galan'], jobs = [], res = {};
  for (const n of names) { res[n] = {}; const B = await def(n); for (const p of B.C.parts) { const f = `${cache}/${n}_${p.name}.bin`; if (only && !only.test(p.name) && fs.existsSync(f)) res[n][p.name] = v8.deserialize(fs.readFileSync(f)); else jobs.push({ who: n, part: p.name, cost: p.cost ?? (p.f ? ((p.bb[3] - p.bb[0]) * (p.bb[4] - p.bb[1]) * (p.bb[5] - p.bb[2])) / p.h ** 3 : 0) }); } }
  jobs.sort((a, b) => b.cost - a.cost); const N = Math.min(10, jobs.length); let left = jobs.length;
  if (N) await new Promise(ok => { for (let i = 0; i < N; i++) { const w = new Worker(self, { workerData: 1 }); const next = () => { const j = jobs.shift(); if (j) w.postMessage({ who: j.who, part: j.part }); else w.terminate(); }; w.on('message', m => { if (m.err) { console.error(m.who, m.part, m.err); process.exit(1); } if (!quiet) console.log(m.log); res[m.who][m.part] = { g: m.g, A: m.A }; fs.writeFileSync(`${cache}/${m.who}_${m.part}.bin`, v8.serialize({ g: m.g, A: m.A })); next(); if (--left === 0) ok(); }); w.on('error', e => { console.error(e); process.exit(1); }); next(); } });
  for (const n of names) {
    const B = await def(n), G = {}; for (const p of B.C.parts) { const r = res[n][p.name]; (G[r.g] ??= []).push(r.A); }
    const P = B.C.pack(G, B.extra); fs.writeFileSync(`${root}/dist/model_${n}.js`, `window.__KT_MODELS=window.__KT_MODELS||{};window.__KT_MODELS.${n}={json:${JSON.stringify(P.json)},b64:"${P.b64}"};\n`);
    let v = 0, i = 0; for (const g in P.json.meshes) { v += P.json.meshes[g].n; i += P.json.meshes[g].ni / 3; } console.log(`${n}: ${v} verts ${i} tris, ${(P.size / 1024) | 0}KB deflated`);
  }
  console.log(`${Date.now() - t0}ms`); process.exit(0);
}

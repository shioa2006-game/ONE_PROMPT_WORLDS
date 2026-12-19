// ルールの自動テスト：node tools/rules_test.js
const KJ = require('./load');
const { D, E, U } = KJ;
const M = E.M;
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('  NG:', msg); } }
function section(t) { console.log('# ' + t); }
const idOf = (c, r) => E.idOf(c, r);
function walk(S, c, r) { // 経路を探して歩く
  const ab = E.abilities(S, S.exp.members);
  const path = E.findPath(S, S.exp.pos, idOf(c, r), ab);
  if (!path) return null;
  const evs = [];
  for (const m of path) { const ev = E.doMove(S, m); evs.push(...ev); if (ev.some((e) => e.type === 'nowater' || e.type === 'invalid')) break; }
  return evs;
}

section('新しいゲーム');
{
  const S = E.newGame(42);
  ok(S.roster.length === 4, '最初の子は4人');
  ok(Object.values(S.kids).filter((k) => k.status === 'hill').length === 3, '丘の木は3本');
  ok(S.step === 'party' && S.phase === 'hill', '最初は旅支度');
  ok(S.map.rev[M.home] === 1, '丘は見えている');
  const names = S.roster.map((id) => S.kids[id].name);
  ok(names.join() === 'ツムギ,ナギ,ユズ,コハク', '最初の子の名前 ' + names.join());
}

section('編成と出発・水');
{
  const S = E.newGame(7);
  const [a, b, c] = S.roster; // ツムギ(ひげ+多肉) ナギ(根+ひげ) ユズ(多肉)
  const ev = E.startExpedition(S, [a, b, c]);
  ok(S.phase === 'exp', '旅に出た');
  ok(S.exp.cap === 5 + 3 + 5, '水の容量 13 = ' + S.exp.cap);
  ok(ev[0].type === 'depart', 'depart イベント');
  ok(S.roster.length === 1, '残りは1人');
  // 緑（丘のとなり）は水を使わない
  const w0 = S.exp.water;
  const evs = walk(S, 9, 12);
  ok(S.exp.water === w0, '緑の上は水を使わない');
  walk(S, 10, 11); // 碑1
  ok(S.tablets.indexOf(1) >= 0, '碑を読んだ');
  ok(S.exp.water === w0 - 1, '一歩で水1');
}

section('崖（巻きひげ）といにしえの種');
{
  const S = E.newGame(7);
  const [a, b, c, d] = S.roster;
  E.startExpedition(S, [c, d]); // ユズ(多肉) コハク(根) ＝ 巻きひげなし
  const ab = E.abilities(S, S.exp.members);
  ok(!E.canEnter(S, idOf(13, 12), ab), '巻きひげなしでは崖に入れない');
  ok(E.findPath(S, S.exp.pos, idOf(13, 12), ab) === null, '崖への道はない');
  const S2 = E.newGame(7);
  E.startExpedition(S2, [S2.roster[0], S2.roster[2]]);
  walk(S2, 11, 12);
  const evs = walk(S2, 13, 12);
  ok(evs && evs.some((e) => e.type === 'seed' && e.trait === 'fluff'), '綿毛の種を拾った');
  ok(evs.some((e) => e.type === 'abil' && e.abil === 'climb'), '崖のぼりのイベント');
  ok(S2.exp.carry.seeds[0] === 'fluff', '種を持っている');
  // 帰る
  const rp = E.returnPath(S2);
  for (const m of rp) E.doMove(S2, m);
  ok(S2.phase === 'exp' && S2.exp.pos === M.home, '丘に着いた');
  const end = E.endExpedition(S2, true);
  ok(S2.phase === 'hill' && S2.step === 'plant', '植える段階へ');
  ok(S2.pend.length === 3, '植えるもの＝子2人＋種1つ: ' + S2.pend.length);
  ok(S2.gen === 2, '第2世代へ');
}

section('植える・実る・芽吹く');
{
  const S = E.newGame(11);
  const [a, b, c, d] = S.roster;
  E.startExpedition(S, [a, b, c]);
  walk(S, 8, 11); walk(S, 7, 10);
  const rp = E.returnPath(S); for (const m of rp) E.doMove(S, m);
  E.endExpedition(S, true);
  ok(S.drops >= 2, 'しずくを持ち帰った ' + S.drops);
  ok(S.last.bonus === 1, '三人そろって帰ったのでしずく+1');
  // はじまりの木のとなりに植える
  const origin = S.kids[S.keyId.origin];
  const nb = E.HILL.plots[origin.plot].nb.filter((p) => !S.plots[p]);
  const item = S.pend[0];
  const pre = E.previewPlant(S, item, nb[0]);
  ok(pre && pre.length >= 1, '予告がある');
  const res = E.plant(S, 0, nb[0]);
  ok(res.fruits.length === pre.length, '予告と同じ数の実');
  ok(res.fruits.every((f, i) => f.traits.join() === pre[i].traits.join()), '予告と同じ特徴');
  // 植えなおし
  ok(E.unplant(S, res.kid), '植えなおせる');
  const res2 = E.plant(S, S.pend.length - 1, nb[0]);
  ok(res2.fruits.map((f) => f.traits.join()).join('|') === res.fruits.map((f) => f.traits.join()).join('|'), '植えなおしても実は同じ');
  while (S.pend.length) {
    const free = E.HILL.plots.find((p) => !S.plots[p.i] && p.nb.some((n) => S.plots[n]));
    E.plant(S, 0, free.i);
  }
  E.finishPlanting(S);
  ok(S.step === 'sprout', '芽吹きの段階');
  const n0 = S.roster.length, d0 = S.drops;
  const f = S.fruits[0];
  const r = E.sprout(S, f.id);
  ok(r && S.roster.length === n0 + 1 && S.drops === d0 - 1, '芽吹いた');
  const k = S.kids[r.kid];
  ok(k.traits.join() === f.traits.join(), '実の特徴を受け継いだ');
  ok(k.parents.length === 2 && k.parents.indexOf(f.a) >= 0 && k.parents.indexOf(f.b) >= 0, '親が記録された');
  ok(k.looks.src && Object.keys(k.looks.src).length >= 4, '見た目の由来が記録された');
  E.toParty(S);
  ok(S.step === 'party' && S.fruits.length === 0, '旅支度へ');
  ok(S.roster.length >= 3, '三人以上いる');
}

section('掛け合わせ（いずみ根）');
{
  const S = E.newGame(5);
  const A = { id: 'x1', traits: ['root'] }, B = { id: 'x2', traits: ['succ'] };
  const t = E.crossTraits(S, A, B);
  ok(D.comboOf(t[0], t[1]) === 'spring', '長い根×多肉の葉＝いずみ根');
  const C = { id: 'x3', traits: ['root', 'tendril'] }, Dd = { id: 'x4', traits: ['root'] };
  const t2 = E.crossTraits(S, C, Dd);
  ok(t2.length === 2 && t2.indexOf('root') >= 0 && t2.indexOf('tendril') >= 0, '同じ特徴が重なれば、もう一方をもらう ' + t2);
  const P = { id: 'x5', traits: ['thorn'] }, Q = { id: 'x6', traits: ['thorn'] };
  ok(E.crossTraits(S, P, Q).join() === 'thorn', 'とげ×とげ＝とげだけ');
}

section('根を張る・木陰で休む・形見の実');
{
  const S = E.newGame(3);
  const [a, b, c] = S.roster;
  E.startExpedition(S, [a, b, c]);
  walk(S, 10, 11); walk(S, 10, 10);
  const pos = S.exp.pos, cap0 = S.exp.cap, w0 = S.exp.water;
  const ev = E.rootKid(S, c);
  ok(ev[0].type === 'rooted', '根を張った');
  ok(S.kids[c].status === 'wild' && S.kids[c].hex === pos, '荒野の木になった');
  ok(S.exp.cap === cap0 - E.kidCap(S.kids[c]), '容量が減った');
  ok(S.exp.water === Math.min(S.exp.cap, w0 + 3), '水を託された');
  ok(E.stepCost(S, pos, E.abilities(S, S.exp.members)) === 0, '木のあるマスは水を使わない');
  const rp = E.returnPath(S); for (const m of rp) E.doMove(S, m);
  E.endExpedition(S, true);
  ok(S.last.bonus === 0, '三人そろっていないのでおまけなし');
  while (S.pend.length) { const free = E.HILL.plots.find((p) => !S.plots[p.i] && p.nb.some((n) => S.plots[n])); E.plant(S, 0, free.i); }
  E.finishPlanting(S); E.toParty(S);
  // 次の旅で、その木を訪ねる
  const ids = S.roster.slice(0, 3);
  E.startExpedition(S, ids);
  walk(S, 11, 11); walk(S, 12, 10); // 少し水を使ってから
  const w1 = S.exp.water;
  const evs = walk(S, 10, 10);
  const rest = evs.find((e) => e.type === 'rest' || e.type === 'sip');
  ok(!!rest, '木陰で休めた');
  ok(evs.some((e) => e.type === 'keep'), '形見の実を受け取った');
  ok(S.exp.carry.keeps.indexOf(c) >= 0, '形見の実を持っている');
}

section('全員が根を張る（全滅）と、持ち物の行方');
{
  const S = E.newGame(9);
  const [a, b] = S.roster;
  E.startExpedition(S, [a, b]);
  walk(S, 8, 11); // しずく
  const carried = S.exp.carry.drops;
  const pos = S.exp.pos;
  E.rootKid(S, a);
  const ev = E.rootKid(S, b);
  ok(ev.some((e) => e.type === 'wipe'), '全員が根を張った');
  ok(S.phase === 'hill' && S.step === 'sprout', '丘へ（植える子はいない）');
  ok(S.map.stash[pos] && S.map.stash[pos].drops === carried, 'しずくは木の根元に残る');
  E.toParty(S);
  ok(S.roster.length >= 3, 'はじまりの木が子を補う: ' + S.roster.length);
  // 次の旅で拾いなおせる
  E.startExpedition(S, S.roster.slice(0, 3));
  const evs = walk(S, M.cells[pos].c, M.cells[pos].r);
  ok(evs.some((e) => e.type === 'stash'), '眠っていたしずくを拾った');
}

section('裂け目（綿毛）・縦穴（ひかりづる）・大裂け目（ほたる綿毛）');
{
  const S = E.newGame(1);
  for (const c of M.cells) S.map.rev[c.id] = 1;
  const abF = { fluff: 1 };
  const mv = E.moves(S, idOf(6, 11), abF, true);
  ok(mv.some((m) => m.kind === 'jump' && m.to === idOf(4, 11)), '綿毛で裂け目を飛びこえる');
  ok(!E.moves(S, idOf(6, 11), {}, true).some((m) => m.kind === 'jump'), '綿毛なしでは飛べない');
  ok(!E.moves(S, idOf(5, 2), abF, true).some((m) => m.to === idOf(8, 2)), '綿毛では大裂け目は越えられない');
  ok(E.moves(S, idOf(5, 2), { firefly: 1, fluff: 1 }, true).some((m) => m.kind === 'fly' && m.to === idOf(8, 2)), 'ほたる綿毛で大裂け目をわたる');
  ok(E.moves(S, idOf(9, 6), { vine: 1 }, true).some((m) => m.kind === 'shaft' && m.to === idOf(9, 3)), 'ひかりづるで縦穴をくだる');
  ok(!E.moves(S, idOf(9, 6), { glow: 1, tendril: 1 }, true).some((m) => m.kind === 'shaft'), '別々の子では縦穴は下りられない');
  S.map.vines[0] = 'kx';
  ok(E.moves(S, idOf(9, 6), {}, true).some((m) => m.kind === 'shaft'), '光るつるが残れば、だれでも下りられる');
}

section('帰り道：水場と木陰を行き来しても水はふえない（帰り道は同じ場所を二度通らない）');
{
  const S = E.newGame(1000);
  for (const c of M.cells) S.map.rev[c.id] = 1;
  E.startExpedition(S, S.roster.slice(0, 3));
  // 水場(14,7)のとなり(15,6)に木を二本立てておく
  for (const id of ['k5', 'k6']) { const k = S.kids[id]; }
  const t1 = Object.values(S.kids).find((k) => k.status === 'home');
  t1.status = 'wild'; t1.hex = idOf(15, 6); t1.rootedGen = S.gen - 2;
  S.exp.pos = idOf(15, 6); S.exp.water = S.exp.cap;
  const ab = E.abilities(S, S.exp.members);
  const need = E.needMap(S, ab, S.exp.cap, S.exp.used);
  ok(need[idOf(14, 7)] >= 4, '水場から丘へは水が要る（見かけの0にならない） ' + need[idOf(14, 7)]);
  ok(need[idOf(15, 6)] >= 1, '木陰からも水が要る ' + need[idOf(15, 6)]);
  const path = E.returnPath(S);
  ok(path && path.length < 20, '帰り道は短い ' + (path && path.length));
  const seen = new Set();
  let simple = true;
  for (const m of path) { if (seen.has(m.to)) simple = false; seen.add(m.to); }
  ok(simple, '帰り道は同じ場所を二度通らない');
  for (const m of path) E.doMove(S, m);
  ok(S.exp.pos === M.home, '帰り道を歩くと丘に着く');
  // 帰りに要る水の値で、じっさいに帰れる
  const S2 = E.newGame(1000);
  for (const c of M.cells) S2.map.rev[c.id] = 1;
  E.startExpedition(S2, S2.roster.slice(0, 3));
  walk(S2, 14, 7);
  const n2 = E.returnNeed(S2);
  S2.exp.water = n2;
  const p2 = E.returnPath(S2);
  let okWalk = true;
  for (const m of p2) { const ev = E.doMove(S2, m); if (ev[0].type !== 'move') okWalk = false; }
  ok(okWalk && S2.exp.pos === M.home, '「帰りに要る水」ちょうどで帰れる（要る水 ' + n2 + '）');
}

section('面影の実・古い木が落とす実（救済）');
{
  const S = E.newGame(5);
  E.startExpedition(S, S.roster.slice(0, 3));
  const ab = E.abilities(S, S.exp.members);
  walk(S, 9, 12);
  for (const m of E.returnPath(S)) E.doMove(S, m);
  if (S.exp) E.endExpedition(S, true);
  ok(S.step === 'plant', '帰ると植える場面');
  // となりに木のない区画をさがす
  const lone = E.HILL.plots.find((p) => E.plotOpen(S, p.i) && !S.plots[p.i] && p.nb.every((nb) => !S.plots[nb]));
  ok(!!lone, 'となりに木のない区画がある');
  const kid = S.kids[S.pend[0].id];
  const pv = E.previewPlant(S, S.pend[0], lone.i);
  ok(pv.length === 1 && pv[0].self && pv[0].traits.join() === kid.traits.join(), '予告：面影の実がひとつ（おなじ特徴）');
  const r = E.plant(S, 0, lone.i);
  ok(r.fruits.length === 1 && r.fruits[0].kind === 'self', '植えると面影の実がひとつ');
  E.unplant(S, kid.id);
  ok(!S.fruits.some((f) => f.a === kid.id), '植えなおすと面影の実も消える');
  // 一族から「巻きひげ」が消えたら、ヨモギが実を落とす
  const S2 = E.newGame(9);
  for (const id of S2.roster.slice()) { const k = S2.kids[id]; if (k.traits.indexOf('tendril') >= 0) { k.status = 'hill'; S2.roster.splice(S2.roster.indexOf(id), 1); } }
  S2.phase = 'hill'; S2.step = 'plant'; S2.pend = []; S2.fruits = [];
  E.finishPlanting(S2);
  const el = S2.fruits.find((f) => f.kind === 'elder' && f.traits[0] === 'tendril');
  ok(!!el && S2.kids[el.a].name === 'ヨモギ', '巻きひげが消えかけると、ヨモギが実を落とす');
  ok(!S2.fruits.some((f) => f.kind === 'elder' && f.traits.length === 1 && f.traits[0] === 'root'), '一族にいる力の実は落ちない');
  const sp = S2.fruits.find((f) => f.kind === 'elder' && f.combo === 'spring');
  ok(!!sp && S2.kids[sp.a].origin, 'いずみ根の子がいなければ、はじまりの木がいずみ根の実を落とす');
  S2.drops = 3;
  const res = E.sprout(S2, el.id);
  ok(res && S2.kids[res.kid].traits.join() === 'tendril', '落ちた実から、巻きひげの子が生まれる');
}

section('根を張る前の見通し・最初の子らの親木');
{
  // 丘の近くの崖の上：ナギがぬけると巻きひげ・長い根がなくなるが、崖を下りるだけなら帰れる
  const S = E.newGame(5);
  const [a, b, c] = S.roster; // ツムギ(ひげ+多肉) ナギ(根+ひげ) ユズ(多肉)
  E.startExpedition(S, [b, c]);
  walk(S, 13, 12); // 崖の上
  const rpB = E.rootPreview(S, b);
  ok(rpB && rpB.lost.indexOf('tendril') >= 0 && rpB.lost.indexOf('root') >= 0, 'ナギがぬけると巻きひげ・長い根がなくなる ' + (rpB && rpB.lost.join()));
  ok(rpB && rpB.canReturn, '崖から下りるだけなら、のこる仲間で帰れる');
  // 崖の向こうの高台：巻きひげの子がぬけると、帰り道がなくなる
  const S3 = E.newGame(5);
  const [a3, b3, c3] = S3.roster;
  S3.kids[c3].traits = ['fluff'];
  E.startExpedition(S3, [b3, c3]);
  for (const cell of M.cells) S3.map.rev[cell.id] = 1;
  S3.exp.pos = 3 * D.W + 3; S3.exp.water = S3.exp.cap;
  const rp3 = E.rootPreview(S3, b3);
  ok(rp3 && !rp3.canReturn && rp3.why === 'path', '高台でナギがぬけると、帰り道がなくなると予告する');
  const before = E.needMap(S3, E.abilities(S3, S3.exp.members), S3.exp.cap, S3.exp.used)[S3.exp.pos];
  ok(before !== Infinity, '（ナギがいれば帰り道はある）');
  E.rootKid(S3, b3);
  const nm = E.needMap(S3, E.abilities(S3, S3.exp.members), S3.exp.cap, S3.exp.used);
  ok(nm[S3.exp.pos] === Infinity, '予告どおり、帰り道がない');
  // 最初の子らは「親木から特徴をひとつずつ」に合っている
  const S2 = E.newGame(1);
  let okAll = true;
  for (const id of S2.roster) {
    const k = S2.kids[id];
    const ps = k.parents.map((p) => S2.kids[p]);
    if (ps.length === 1) { okAll = okAll && k.traits.length === 1 && ps[0].traits.indexOf(k.traits[0]) >= 0; continue; }
    okAll = okAll && k.traits.length === 2 && ps[0].traits.indexOf(k.traits[0]) >= 0 && ps[1].traits.indexOf(k.traits[1]) >= 0;
  }
  ok(okAll, '最初の子らの特徴は、親木の特徴から説明できる');
  const pg = E.progress(S2);
  ok(pg.tabletsAll === 9 && pg.seedsAll === 3 && pg.tablets === 0, '碑と種の数');
}

section('保存と復帰');
{
  const S = E.newGame(21);
  E.startExpedition(S, S.roster.slice(0, 3));
  walk(S, 8, 11);
  const txt = E.serialize(S);
  const S2 = E.deserialize(txt);
  ok(JSON.stringify(S2) === txt, '同じ状態に戻る');
  const r1 = U.rnd(S), r2 = U.rnd(S2);
  ok(r1 === r2, '乱数の続きも同じ');
}

console.log(`\n結果: ${pass} 件 OK / ${fail} 件 NG`);
process.exit(fail ? 1 : 0);

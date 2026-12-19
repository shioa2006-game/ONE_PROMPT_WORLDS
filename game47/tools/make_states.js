// 実画面の確認用に、ボットに途中まで遊ばせたセーブデータを作る
// 使い方: node tools/make_states.js <出力フォルダ>
// 作るもの（いずれも E.serialize の文字列。localStorage の kakeiju47_save_v1 にそのまま入れて使う）
//   gen3_plant.json   … 2回目の帰還直後（植える場面）。世代が入れ替わったあと
//   late_party.json   … 源泉へ行ける子がそろった旅支度の場面（終盤）
//   wild_exp.json     … 荒野に仲間の木がある状態での旅の途中
//   low_exp.json      … 水が少なく、帰れるかどうかの瀬戸際の旅の途中
'use strict';
const fs = require('fs');
const path = require('path');
const KJ = require('./load.js');
const SIM = require('./sim.js');
const { E } = KJ;
const M = E.M;
const outDir = process.argv[2] || path.join(__dirname, 'states');
fs.mkdirSync(outDir, { recursive: true });
const save = (name, S) => { fs.writeFileSync(path.join(outDir, name), E.serialize(S)); console.log('wrote', name, 'gen', S.gen, 'phase', S.phase, 'step', S.step); };

// 0) 最初の旅に出たところ（丘の上）
{
  const S = E.newGame(1000);
  E.startExpedition(S, S.roster.slice(0, 3));
  save('start_exp.json', S);
}

// 1) safe 方針で進め、場面ごとに書き出す
{
  const st = SIM.STYLES.safe; const seed = 1000; const r = SIM.rng(seed * 7 + 3);
  const S = E.newGame(seed);
  const log = { roots: 0, emergency: 0, wipes: 0 };
  let wroteLate = false;
  while (!S.ended && S.gen <= 20) {
    if (S.phase === 'hill') {
      if (S.step === 'plant' && S.gen === 3) save('gen3_plant.json', S);
      if (S.step === 'plant') SIM.plantAll(S, st, r);
      if (S.step === 'sprout') SIM.sproutAll(S, st, r);
      if (S.step === 'party') {
        const p = SIM.chooseParty(S, st, r);
        const ab = E.abilities(S, p);
        if (!wroteLate && ab.spring && (ab.vine || ab.firefly)) {
          save('late_party.json', S); wroteLate = true;
          fs.writeFileSync(path.join(outDir, 'late_party_ids.json'), JSON.stringify(p));
          // この子たちで源泉まで行く道すじを、写しの状態でボットに歩かせて記録する
          const C = E.deserialize(E.serialize(S));
          E.startExpedition(C, p);
          const route = [];
          const orig = E.doMove;
          E.doMove = function (SS, mv) { const ev = orig(SS, mv); if (SS === C && SS.exp) route.push(SS.exp.pos); return ev; };
          const r2 = SIM.rng(77);
          const res = SIM.expedition(C, st, r2, { roots: 0, emergency: 0, wipes: 0 });
          E.doMove = orig;
          fs.writeFileSync(path.join(outDir, 'late_route.json'), JSON.stringify({ route, res, ended: !!C.ended }));
          console.log('late route', route.length, 'steps, result', res);
        }
        E.startExpedition(S, p);
      }
    }
    if (S.phase === 'exp') SIM.expedition(S, st, r, log);
  }
  console.log('safe run ended', S.ended, 'gen', S.gen);
}

// 2) sacrifice 方針：荒野に木がある旅の途中
{
  const st = SIM.STYLES.sacrifice; const seed = 1003; const r = SIM.rng(seed * 7 + 3);
  const S = E.newGame(seed);
  const log = { roots: 0, emergency: 0, wipes: 0 };
  let done = false;
  while (!S.ended && S.gen <= 20 && !done) {
    if (S.phase === 'hill') {
      if (S.step === 'plant') SIM.plantAll(S, st, r);
      if (S.step === 'sprout') SIM.sproutAll(S, st, r);
      if (S.step === 'party') {
        if (E.wildTrees(S).length >= 2) {
          const p = SIM.chooseParty(S, st, r);
          E.startExpedition(S, p);
          // 木のあるほうへ数歩
          const t = E.wildTrees(S)[0];
          const ab = E.abilities(S, S.exp.members);
          const pathT = E.findPath(S, S.exp.pos, t.hex, ab);
          if (pathT) for (const m of pathT.slice(0, Math.max(1, pathT.length - 2))) E.doMove(S, m);
          if (S.exp) { save('wild_exp.json', S); done = true; }
          break;
        }
        const p = SIM.chooseParty(S, st, r); E.startExpedition(S, p);
      }
    }
    if (S.phase === 'exp' && !done) SIM.expedition(S, st, r, log);
  }
}

// 3) 水が少ない旅の途中（far 方針で、帰りに要る水ぎりぎりまで歩いたところ）
{
  const S = E.newGame(1001);
  E.startExpedition(S, S.roster.slice(0, 3));
  const ab = E.abilities(S, S.exp.members);
  for (let i = 0; i < 40 && S.exp; i++) {
    const need = E.returnNeed(S);
    if (S.exp.water - need <= 1 && S.exp.pos !== M.home) break;
    // まだ見ていない方へ一歩
    const mv = E.moves(S, S.exp.pos, ab, true).filter((m) => m.to !== M.home && m.cost <= S.exp.water);
    if (!mv.length) break;
    mv.sort((a, b) => E.dist(b.to, M.home) - E.dist(a.to, M.home));
    E.doMove(S, mv[0]);
  }
  if (S.exp) save('low_exp.json', S);
}

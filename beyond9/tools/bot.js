/* 検証用：画面の部品だけを通して遊ぶ手（ページに さしこむ）。呪文は、札や字のボタンを実際に押して組む */
window.BOT = (() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], sl = ms => new Promise(r => setTimeout(r, ms)), B = { log: [], ev: [] }, W = HV.world;
  B.say = (...a) => B.log.push(a.join(' '));
  B.idle = async (ms) => { const t0 = performance.now(); let ok = 0; while (performance.now() - t0 < (ms || 9000)) { if (!HV.busy() || (W.fighting && !HV.busy())) { ok++; if (ok > 2) return 1; } else ok = 0; const x = $('.learn [data-x]'); if (x) x.click(); await sl(8); } throw new Error('とまった：' + HV.S.step + ' lock' + HV.lock + ' talk' + !$('#talk').hidden + ' over' + ($('#over').innerText || '').slice(0, 80)); };
  B.cast = async (who, fx, to) => {
    await B.idle(); HV.ui.closeCard(); const c = $('[data-s=clear]'); while (HV.sp.fx.length || HV.sp.who) { $('[data-s=del]').click(); if (HV.sp.focus === 'who' && HV.sp.who && HV.sp.who.sel && !HV.sp.who.sel.length) { HV.ui.clearSpell(); } }
    if (Array.isArray(who)) { $('[data-sw=sel]').click(); who.forEach(w => $(`.tile[data-w=${w}]`).click()); $('.box.fx').click(); } else { const e = W.get(who); if (!e) throw new Error('いない：' + who); HV.onStage(e); HV.ui.closeCard(); }
    for (const w of fx) { const t = $(`.tile[data-w=${w}]`); if (!t) throw new Error('まだ知らない言葉：' + w); t.click(); if (w === 'vel' && to && !HV.sp.to && HV.ui.needTo()) HV.onStage(W.get(to)); }
    const b = $('.cast'); if (b.disabled || b.dataset.no) { const m = '唱えられない：' + JSON.stringify([who, fx, to]) + ' ' + $('.tr').innerText + ' ' + b.innerText; HV.ui.clearSpell(); B.say(m); return 0; } b.click(); await sl(5); if (!W.fighting) await B.idle(); return 1;
  };
  B.card = async id => { await B.idle(); HV.ui.closeCard(); HV.ui.clearSpell(); const e = W.get(id); if (!e) throw new Error('いない：' + id); const m = e.mark; if (m === '!') e.mark = ''; HV.onStage(e); e.mark = m; await sl(5); };
  B.act = async a => { const b = $(`#card [data-a=${a}]`); if (!b) return 0; b.click(); await sl(10); await B.idle(); return 1; };
  B.read = async (...ids) => { for (const i of ids) await B.card(i); const b = $('#card [data-a=read]'); if (!b) throw new Error('よみとくボタンがない ' + ids + ' ' + $('#card').innerText); b.click(); await sl(30); const o = $('.opts [data-i="0"]'); o.click(); await sl(30); await B.idle(); };
  B.go = async p => { await B.idle(); if (W.place === p) return; $('.tool[data-k=map]').click(); await sl(20); const q = $(`.pin[data-p=${p}]`); if (!q) throw new Error('地図にない：' + p + ' いま ' + W.place + ' step ' + HV.S.step); q.click(); await sl(60); await B.idle(); };
  B.step = s => { if (HV.S.step !== s) throw new Error(`すすんでいない：いま ${HV.S.step} のはず ${s}`); B.say('✓', s, W.place, 'Lv' + HV.gear.lvOf(HV.S.exp), 'exp' + HV.S.exp, '語' + HV.S.words.length); };
  B.enc = async id => { if (W.fighting) return; await B.card(id); await B.act('fight'); };
  // たたかい：方針どおりに 一手ずつ
  B.fight = async (pol, max) => {
    const t0 = performance.now(); while (!W.fighting && performance.now() - t0 < 3000) await sl(10); if (!W.fighting) return 'none'; let n = 0;
    while (W.fighting && n++ < (max || 60)) {
      while (W.fighting && HV.busy()) { if ($('#over [data-r]')) { B.say('  負け', HV.S.step); $('#over [data-r="0"]').click(); B.lost = (B.lost || 0) + 1; } await sl(6); if (performance.now() - t0 > 20000) throw new Error('戦いが 終わらない ' + HV.S.step); } if (!W.fighting) break;
      const b = HV.bt, f = HV.battle.foes(b); if (!f.length) { await sl(10); continue; } const a = pol(b, f); if (!a || a === 'breath' || !(await B.cast(a[0], a[1], a[2]))) { const q = $('[data-s=breath]'); if (q && W.fighting && !HV.busy()) q.click(); await sl(10); }
    }
    B.say('  戦い', n - 1 + '巡'); while (HV.S && W.fighting) await sl(10); await sl(20); await B.idle(); return n;
  };
  B.ig = (b, f) => { const t = f[0], w = t.d.fireBody ? 'ak' : 'ig', z = ['ig', 'ak', 'ruf'].filter(q => !b.eaten[q] && HV.knows(q)); const u = b.eaten[w] ? z[0] : w; return b.voice >= 1 && u ? [t.id, [u]] : 'breath'; };
  // でたらめな魔法：いま知っている言葉から 1〜4語。相手も 条件も でたらめ
  B.fuzz = async (n, seed) => {
    let r = seed * 7919 + 1; const R = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pk = a => a[Math.min(a.length - 1, Math.floor(R() * a.length))]; const st = HV.S.step; let c = 0;
    for (let i = 0; i < n && HV.S.step === st; i++) {
      await B.idle(); const ws = HV.S.words.slice(); if (!ws.length) return 'まだ言葉がない'; if (W.fighting) { await B.fight(B.ig); continue; } const seq = m => { const a = []; const k = 1 + Math.floor(R() * m); for (let j = 0; j < k; j++) { if (HV.knows('non') && R() < .35) a.push('non'); a.push(pk(ws.filter(w => w !== 'non'))); } return a; };
      const E = W.ents.filter(e => !e.gone && !e.ghost && !e.s.hid); if (!E.length) { B.say('（みんな かくれた → もとに もどす ' + W.ents.length + '）'); await B.reset(); continue; } const who = HV.F('selAsk') && R() < .35 && document.querySelector('[data-sw=sel]') ? (R() < .3 ? [] : seq(2)) : pk(E).id; if (await B.cast(who, seq(3), pk(E).id)) c++; if (W.fighting) await B.fight(B.ig);
    } await B.idle(); return c + '回 → ' + HV.S.step;
  };
  B.reset = async () => { await B.idle(); HV.book.resetPlace(); await sl(60); await B.idle(); };
  B.can = (...w) => w.every(q => HV.knows(q)); return B;
})();

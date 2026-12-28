/* 遊びの手ざわり：さわる、しらべる、となえる、字を よみとく */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, G = HV.stage, W = HV.world, L = HV.laws, U = HV.ui, X = HV.fx, WD = HV.WORDS, Y = HV.play = { undo: [] }, Q = HV.sp, se = n => HV.audio.se(n);
  const isFoe = e => !!(e.d.plan && !e.d.person && !e.calmed); Y.isFoe = isFoe;

  // ---- さわる ----
  HV.onStage = e => {
    HV.audio.start(); if (HV.busy()) return; if (!e) { U.closeCard(); if (Q.pop) { Q.pop = null; U.refresh(); } return; }
    if (Q.focus === 'to' || (U.needTo() && !Q.to)) { if (Q.who && Q.who.id === e.id && !W.fighting) { se('ng'); return; } Q.to = e.id; Q.focus = 'fx'; se('tap'); U.refresh(); Y.preview(); return; }
    if (!W.fighting && e.mark === '!' && !e.d.plan && (!Q.who || !Q.fx.length)) { se('tap'); HV.story.talk(e); return; }
    se('tap'); if (HV.S.words.length) { if (Q.who && Q.who.sel) { if (Q.who.sel.length || Q.fx.length) { Y.showCard(e); return; } } Q.who = { id: e.id }; if (Q.focus === 'who') Q.focus = 'fx'; U.refresh(); Y.preview(); } Y.showCard(e);
  };
  let warn = ''; const WARN = { lotta: ['ちょっと！ それ、わたしも 入ってる！', 'ねえねえ、わたしまで まきこまれちゃう！'], nils: ['あの……ぼくも 入ってるよ。たぶん。', '……それ、ぼくにも かかるね。'], brun: ['ほう。わたしに かけるつもりかい。'], morten: ['おや、先生も 当てはまっているね？'], hegel: ['……しーっ。わたくしを ふくめないで いただきたい。'], tilda: ['おにいちゃん、わたしも？'], odile: ['ひとり、ふたり……わたしも 数に入っているのかね？'], mogo: ['わしも 入っとるぞ。'], uncle: ['お、おい、おれも 入ってねえか？'], yorn: ['わしもかい。それは たのしみじゃ。'] };
  const ROUGH = new Set(['ig', 'ak', 'tera', 'tor', 'som', 'vel', 'nil', 'ig-', 'tera-', 'sana-', 'ruf-', 'gran-', 'gran', 'ruf']);
  Y.preview = () => {
    const T = Q.who ? U.targets() : []; Q.marks = T; if (!Q.who || !Q.who.sel || !Q.fx.length || !(HV.lang.read(Q.fx).list.some(k => ROUGH.has(k.w + (k.neg ? '-' : ''))))) return; const p = T.filter(e => e.d.person && e.id !== 'fin' && (!W.fighting || e.side === 'a')); if (!p.length) { warn = ''; return; } const e = p[HV.S.casts % p.length], key = Q.who.sel.join() + e.id; if (warn === key) return; warn = key; const l = WARN[e.id] || ['あ、わたしも 入ってる！']; U.say(e, l[HV.S.casts % l.length], 2600);
  };

  // 味方まで まきこむ 痛い呪文か（ボタンに 出し、戦いでは もう一度たしかめる）
  const HARM = new Set(['ig', 'tor', 'som', 'vel', 'sana-', 'ig-']);
  Y.harm = () => { if (!Q.who || !Q.who.sel || !HV.lang.read(Q.fx).list.some(k => HARM.has(k.w + (k.neg ? '-' : '')))) return []; return U.targets().filter(e => W.fighting ? e.side === 'a' && !e.summoned : e.d.person && e.id !== 'fin'); };

  // ---- しらべる ----
  const GATE = { ruf: () => 1, vita: () => HV.F('vitaOpen'), nil: () => HV.ph('dusk') || HV.F('nil'), ami: () => HV.at('lounge'), vel: () => HV.at('town'), sana: () => 0, tor: () => HV.at('gorge'), non: () => 0 }; Y.readable = w => (GATE[w] ? !!GATE[w]() : HV.at('class1'));
  Y.see = (e, w) => { const s = HV.S.sight[w] || (HV.S.sight[w] = []), k = e.d.person ? e.id : e.kind; if (!s.includes(k)) { s.push(k); return true; } return false; };
  // 去った ネムレズダケも 手がかりに数える。いちども さわらずに 通りすぎると、ルミの字を もつものが 二種類しか のこらず、ずっと 読めなくなるため
  const recall = () => { if (HV.F('g_dake')) Y.see({ d: {}, kind: 'dake' }, 'lumi'); };
  // すがたが 変わったあとの 説明（札の文と 見た目が 食いちがわないように）
  const lit = e => e.s.fire || e.s.light, NOW = {
    flowerbed: [e => !e.s.wet && !e.s.flower && !e.s.burnt, '入学を いわう花……なのだが、水が たりなくて、しおれている。'],
    pole: [lit, '灯の ともった街灯。足もとまで、やわらかく 明るい。'], candle: [lit, '小さな火が、ゆらゆら ゆれている。'], torch: [lit, 'あかあかと 燃える松明。壁の影が おどっている。'], fireplace: [e => !lit(e), '火が 消えている。薪だけが、つんである。'], forge: [e => !lit(e), '火の消えた炉。炭が 黒い。'],
    sheep: [e => !e.s.sleep, 'もこもこ。目を ぱちくりさせている。'], cat: [e => !e.s.sleep, 'のびを して、こちらを 見ている。'], jarfrog: [e => !e.s.sleep, 'びんの中で、けろっと 目をあけている。'], chainbook: [e => !e.s.sleep, 'くさりで しばられた本。もう、寝息は 聞こえない。'], lion: [e => !e.s.sleep, '石の獅子。目をあけて、たてがみを ふるわせている。'], door: [e => !e.s.sleep, '石の扉。寝息が 止まっている。'],
    dough: [e => e.size > e.size0, 'ふっくら！ ふとんみたいに ふくらんだ生地。'], roofkite: [e => e.s.up, '風をうけて、ゆらゆら 上がっている。'], river: [e => !e.s.move, '流れが、ぴたりと 止まっている。'], musicbox: [e => !e.s.move, '踊り子が、つま先立ちのまま 止まっている。'], windmill: [e => !e.s.move, '羽根が 止まっている。粉ひきは お休みだ。'], trunk: [e => e.s.up, 'あの重さが うそみたいに、ふわふわ うかんでいる。'],
  }, nowText = e => { const n = NOW[e.kind]; return n && n[0](e) ? n[1] : ''; };
  Y.info = e => {
    recall();
    const S = HV.S, acts = [], words = []; let text = e.d.t || e.d.desc || '', note = '';
    if (e.s.hid) { const n = Y.see(e, 'nil'); return { text: '地面に、影だけが ある。……影の もちぬしは、どこにも いない。', words: S.words.includes('nil') ? [{ w: 'nil', k: 1 }] : [{ w: 'nil', n: Y.readable('nil') ? S.sight.nil.length + '/3' : 'かすれて 読めない' }], note: '', acts: readAct(['nil']), fresh: n }; }
    if (e.lost.length) { text = `まっしろだ。${e.d.lostText || ''}`; note = '言葉が ひとつ ぬけている。ぬけた言葉を かけ直せば、色が もどるかもしれない。'; }
    else if (e.s.stone && !/tera/.test(e.d.tags || '')) text = 'かちこちの 石になっている。'; else if (e.s.burnt) text = e.s.fire ? 'ぼうぼうと 燃えている。' : 'かさかさに かれて、ちぢれている。……ちょっと かわいそう。'; else if (e.s.ice) text = 'ひんやり 凍っている。'; else if (!e.d.person && text === (HV.things[e.kind] || {}).t) text = nowText(e) || text;
    const un = []; L.wordsOf(e).forEach(w => { if (e.d.nohid && w === 'nil') { } if (S.words.includes(w)) { words.push({ w, k: 1 }); return; } if (w === 'vita' && !HV.F('vitaOpen')) return; if (w === 'ami' && !HV.at('lounge')) return; if (e.d.person && e.id !== 'nils' && !['ami', 'gran', 'vita'].includes(w)) return; if (Y.see(e, w)) un.fresh = 1; un.push(w); words.push({ w, n: Y.readable(w) ? Math.min(3, S.sight[w].length) + '/3' : 'かすれて 読めない' }); });
    if (e.kind === 'nils' && !S.words.includes('nil') && !words.some(q => q.w === 'nil')) { Y.see(e, 'nil'); words.push({ w: 'nil', n: Y.readable('nil') ? Math.min(3, S.sight.nil.length) + '/3' : 'かすれて 読めない' }); un.push('nil'); }
    if (e.kind === 'hooks' && HV.ph('dusk') && !S.words.includes('nil')) { Y.see(e, 'nil'); words.push({ w: 'nil', n: Math.min(3, S.sight.nil.length) + '/3' }); un.push('nil'); }
    if (isFoe(e) || W.fighting && e.side === 'e') { note = (S.beasts[e.kind] ? 'わけ：' + e.d.why + '　' : '') + (e.d.tip || ''); if (!W.fighting) acts.push({ a: 'fight', n: 'たたかう', c: 'red' }); }
    else if (e.calmed) { text = (e.d.desc || '') + ' もう おこっていない。'; }
    if (!W.fighting) { if (e.d.person) { if (e.id !== 'fin') acts.push({ a: 'talk', n: '話す', c: 'gold' }); } HV.sides.acts(e).forEach(a => acts.push(a)); }
    const rd = readAct(un); if (rd.length) { acts.unshift(...rd); } else if (un.length && un.some(w => Y.readable(w)) && !note) note = `おなじ字を もつものを 3つ見つければ、意味が 読めそうだ。`;
    return { text, words, note, acts, fresh: un.fresh };
  };
  const readAct = ws => ws.filter(w => !HV.S.words.includes(w) && Y.readable(w) && (HV.S.sight[w] || []).length >= 3).slice(0, 1).map(w => ({ a: 'read', w, n: 'この字を よみとく', c: 'gold' }));
  Y.showCard = e => { const i = Y.info(e); U.card(e, i); if (i.fresh) se('page'); HV.story.seen && HV.story.seen(e); };
  Y.cardAct = (a, e, w) => { if (a === 'read') { U.closeCard(); Y.read(w); } else if (a === 'talk') { U.closeCard(); se('tap'); HV.story.talk(e); } else if (a === 'fight') { U.closeCard(); HV.hold(() => Y.battle(e.grp)); } else { U.closeCard(); HV.sides.act(a, e); } };

  // ---- 字を よみとく ----
  /* 三つに共通する性質は、かならず 一つだけ。まぎらわしい ほかの三つは「三つのうち 二つ（なければ一つ）に当てはまる」ものから えらぶ。
     数えあげは、ものの字と 見ためから。ちがう札を えらんだら、当てはまらない ものの名を 言う */
  const TR = { ruf: ['うかんでいる', (s, d) => s.up || d.flyer], ig: ['火をもつ', s => s.fire], ak: ['水をもつ', (s, d) => s.wet || d.water], gran: ['大きい', (s, d, e) => e.size >= 2], som: ['眠っている', s => s.sleep], sil: ['草木である', s => s.plant], tera: ['石で できている', s => s.stone], lumi: ['光っている', s => s.light || s.fire], vel: ['動きつづけている', s => s.move], ami: ['なかまである', s => s.pal], tor: ['雷をおびている', s => s.shock], vita: ['生きている', (s, d) => s.life || d.person || s.plant], nil: ['かくれて、わすれられている', s => s.hid], hito: ['ひとである', (s, d) => d.person],
    made: ['人が つくった ものである', (s, d, e, k) => ' kite fountain musicbox windmill chainbook door rlamp oldlamp fireplace forge soup bowl well lion stonecat bridge slab pillar mokujin brooch chair duck easel nameplate gravestone torch pole '.includes(` ${k} `), ' bubble rockfall yoroi hokori flowerbed pot hedge '], food: ['おいしく 食べられる', (s, d, e, k) => ' soup bigkabu pumpkin kabu roast dough '.includes(` ${k} `), ' mushroom mushring cactus sunflower cow fern dake kaeru jarfrog usagi '], fluffy: ['ふわふわ している', (s, d, e, k) => ' fluff sheep cat owl hokori usagi '.includes(` ${k} `), ' birds lamb shimi '] };
  const defOf = k => HV.things[k] || HV.beasts[k], has = (p, k) => { const d = defOf(k), e = L.make(HV.things[k] ? HV.thing(k, k, 0, 0) : d, k); return !!TR[p][1](e.s, e.d, e, k); };
  const used = {}; // さいきん 出した はずれの札（おなじものばかり 出さない）
  const choices = (w, kinds) => { const c = Object.keys(TR).filter(p => p !== w && p !== 'nil' && !(['tor', 'ami'].includes(p) && !HV.S.words.includes(p)) && !(TR[p][2] && kinds.some(k => TR[p][2].includes(` ${k} `))) && w + p !== 'vitavel' && w + p !== 'velvita').map(p => [p, kinds.filter(k => has(p, k)).length]).filter(q => q[1] < 3).sort((a, b) => b[1] - a[1] || (used[a[0]] || 0) - (used[b[0]] || 0) || HV.hash(a[0].length * 11 + a[0].charCodeAt(0) * 3 + w.length) - HV.hash(b[0].length * 11 + b[0].charCodeAt(0) * 3 + w.length)).slice(0, 3).map(q => q[0]); return [w, ...c]; }; Y.choices = choices; Y.TR = TR; Y.has = has;
  Y.read = w => HV.hold(() => new Promise(done => {
    const kinds = HV.S.sight[w].slice(-3), c = choices(w, kinds), ord = c.map((q, i) => i).sort((a, b) => HV.hash(a * 7 + w.length * 3 + HV.S.casts) - HV.hash(b * 7 + w.length * 3 + HV.S.casts)); c.slice(1).forEach(q => { used[q] = (used[q] || 0) + 1; }); let miss = 0;
    const o = U.modal(`<h2>字を よみとく<small>三つに 共通する性質は？</small></h2><div class="learn" style="--h:${WD[w].hue}"><div class="g" style="width:84px;height:84px">${P.svg(w)}</div></div><div class="read3">${kinds.map((k, i) => `<figure><canvas width="296" height="248" data-k="${k}"></canvas>${U.esc((HV.things[k] || HV.beasts[k]).name)}</figure>`).join('')}</div><div class="opts">${ord.map(i => `<button type="button" class="btn" data-i="${i}">${TR[c[i]][0]}</button>`).join('')}</div><p class="hintx" style="text-align:center;min-height:1.6em"></p>`, 'wide', '', () => done(false));
    o.querySelectorAll('canvas').forEach(cv => pic(cv, cv.dataset.k, w)); o.querySelectorAll('[data-i]').forEach(b => { b.onclick = async ev => { ev.stopPropagation(); if (+b.dataset.i === 0) { o.close = null; o.classList.remove('on'); o.hidden = true; o.innerHTML = ''; HV.S.reads = (HV.S.reads || 0) + 1; await Y.learn(w, 1); if (!W.fighting) HV.gain(6); done(true); } else { se('ng'); b.disabled = true; miss++; const x = kinds.filter(k => !has(c[+b.dataset.i], k)); o.querySelector('.hintx').textContent = `……ちがう。「${defOf(x[0]).name}」には 当てはまらない。${miss > 1 ? 'なら、のこりは……。' : ''}`; } }; });
  })).then(async ok => { if (ok) await HV.story.check('read'); });
  // ちいさな絵
  const pic = Y.pic = (cv, kind, w) => { const g = cv.getContext('2d'), d = HV.things[kind] || HV.beasts[kind]; if (!d) return; const def = HV.thing(kind, kind, 0, 0), e = L.make(def, kind); if (w && L.TAG[w]) e.s[L.TAG[w]] = 1; const b = G.dim(e), pr = d.person, hd = HV.chars.HEAD[kind], W1 = cv.width, H1 = cv.height; g.clearRect(0, 0, W1, H1); let k = Math.min((W1 - 30) / b[0], (H1 - 34) / b[1], 2.2); if (kind === 'mushring') k *= .78; g.save(); if (pr) { k = 1.5; g.translate(W1 / 2, H1 * .54 + hd * k); } else g.translate(W1 / 2, H1 - 14); g.scale(k, k); const A = HV.chars[d.art || kind] || HV.beastArt[d.art || kind] || HV.propArt[d.art || kind]; const o = { t: 1.2, s: e.s, d: def, mood: pr ? 'smile' : e.s.sleep ? 'sleep' : 'calm', size: 1, seed: 1 }; try { if (d.art === 'none') throw 0; A(g, o); } catch (x) { g.restore(); g.save(); P.glyph(g, w || 'ruf', W1 / 2, H1 / 2, 90, '#8d86a0', 2.2); if (kind === 'river') { g.fillStyle = '#6ab4e0'; for (let i = 0; i < 4; i++) g.fillRect(30, 40 + i * 40, W1 - 60, 12); } } g.restore(); };
  Y.learn = (w, self) => new Promise(done => {
    const S = HV.S; if (S.words.includes(w)) { done(); return; } S.words.push(w); const o = WD[w]; se('learn'); const m = U.modal(`<div class="learn" style="--h:${o.hue}"><p>${self ? '自分で よみといた！' : 'あたらしい 言葉'}</p><div class="g">${P.svg(w)}</div><h2>${o.kana}</h2><div class="faces">${w === 'non' ? `<div style="grid-column:1/-1"><small>直後の 一語を、裏がえす</small><b>〜で ない</b></div>` : `<div><small>「どれを」に おくと</small><b>${o.adj}もの</b></div><div><small>「どうする」に おくと</small><b>${o.do}</b></div>`}</div><p>${o.gloss}</p><button type="button" class="btn gold" data-x>おぼえた！</button></div>`, '', '', () => { U.refresh(); done(); }); if (HV.auto) setTimeout(() => m.close && m.close(), 0);
  });

  // ---- となえる ----
  const kan = L2 => L2.length > 3 ? L2.slice(0, 2).join('、') + ' ほか' + (L2.length - 2) + 'つ' : L2.join('と ');
  // 言葉の字が、杖のさきから 飛んでいく
  Y.fly = async (w, T, neg) => { const f = W.get('fin'), a = f ? G.body(f) : { cx: 400, cy: 400, h: 200 }, sx = a.cx + 40, sy = a.cy - a.h * .55, col = WD[w].hue, N = Math.min(T.length, 10), n = 11; se('cast'); if (neg) X.add('glyph', sx, sy - 40, { w: 'non', r: 40, col: '#5a5570', life: .6 }); await new Promise(res => { let i = 0; const tick = () => { i++; const k = i / n; for (let j = 0; j < N; j++) { const b = G.body(T[j]), x = HV.lerp(sx, b.cx, k), y = HV.lerp(sy, b.cy, k) - Math.sin(k * Math.PI) * (90 + j * 8); X.add('halo', x, y, { r: 34, col, life: .28 }); if (i % 2) X.add('spark', x, y, { r: 9, col: '#fff', life: .4, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60 }); if (i === n) X.add('glyph', b.cx, b.cy, { w, r: 60, col, life: .5 }); } if (i < n) setTimeout(tick, 26 / HV.speed); else res(); }; tick(); }); };
  // 一語を みんなに。できごとの並びを返す
  Y.applyWord = async (T, tok, to) => {
    const out = [], mv = [], D = to && W.get(to); let i = 0;
    for (const e of T) {
      if (e.gone) continue; const wasLost = e.lost.slice(); let ev, r;
      if (tok.w === 'vel' && !tok.neg && !e.d.wheel && !(wasLost.includes('vel'))) {
        ev = L.apply(e, tok, { dest: to, hit: !!D && D !== e }); r = { e, tok, ev, to: D }; out.push(r);
        if ((ev === 'crash' || ev === 'fly') && D && D !== e) { se('whoosh'); const s = e.x < D.x ? -1 : 1, hit = D.d.fixed || !D.d.person, x = HV.clamp(D.x + s * (G.box(D).w * .4 + G.box(e).w * .4) + (i % 3) * 16, 150, 1450), y = HV.clamp(D.y + 8 + (i % 2) * 14, 446, 630); mv.push(G.move(e, x, y, 460, 130).then(() => { X.ev(hit ? 'crash' : 'land', G.body(e)); G.poke(D, .14, 8); L.touch(e, D).forEach(k => { if (D.gone) return; const ev2 = L.apply(D, k, {}); out.push({ e: D, tok: k, ev: ev2, by: e }); X.ev(ev2, G.body(D)); }); })); } else X.ev(ev, G.body(e)); i++; continue;
      }
      ev = L.apply(e, tok, {}); r = { e, tok: ev === 'regain' && tok.neg ? { w: 'non', neg: false } : tok, ev, lost: wasLost }; out.push(r); const b = G.body(e); X.ev(ev, b, i > 3 && i % 3); G.poke(e, ['grow', 'shrink', 'float', 'land', 'slam', 'wet', 'splash', 'heavy', 'bounce'].includes(ev) ? .2 : .06, L.EV[ev] && L.EV[ev].bad ? 7 : 0); i++;
      if (ev === 'bigzap') W.ents.filter(q => q !== e && !q.gone && !q.s.hid && q.s.wet && !q.s.ice && !T.includes(q)).forEach(q => { q.s.shock = 1; X.ev('zap', G.body(q), 1); out.push({ e: q, tok, ev: 'zap', by: e }); });
    }
    await Promise.all(mv); return out;
  };
  Y.tell = R => { const g = {}; R.forEach(r => { const k = r.ev + (r.ev === 'regain' ? r.e.id : ''); (g[k] = g[k] || []).push(r); }); const l = Object.values(g).map(a => { const n = [...new Set(a.map(r => r.e.name))], e = { name: kan(n) }; return { t: L.text(a[0].ev, e, a[0].tok), bad: (L.EV[a[0].ev] || {}).bad, n: a.length }; }).sort((a, b) => (a.bad || 0) - (b.bad || 0) || b.n - a.n).slice(0, 3); U.log(l.map(q => q.t)); };
  Y.record = R => { const S = HV.S; [...new Set(R.map(r => r.ev))].forEach(ev => { const c = L.REC.find(q => q[0] === ev); if (c && !S.rec[ev]) { S.rec[ev] = 1; const n = Object.keys(S.rec).length; HV.gain(2, 1); setTimeout(() => { se('find'); U.toast(`じっけん記録 ${n}<br><b>「${c[1]}」</b>`); }, 700 / HV.speed); } }); };
  Y.remember = sp => { const S = HV.S, k = JSON.stringify([sp.who.sel || 0, sp.fx]); S.hist = S.hist.filter(h => JSON.stringify([h.sel || 0, h.fx]) !== k); S.hist.unshift({ sel: sp.who.sel || 0, fx: sp.fx }); S.hist.length = Math.min(S.hist.length, 14); };

  Y.cast = async () => {
    if (HV.busy()) return; const sp = U.spell(), T = U.targets(), toks = HV.lang.read(sp.fx).list; if (!sp.who || !toks.length) return; if (!T.length) { U.tip('当てはまるものが、ここには ない。'); return; } if (U.needTo() && !sp.to) return;
    if (W.fighting && !HV.auto) { const h = Y.harm(), key = h.length ? JSON.stringify(sp) : ''; if (key && Q.sure !== key) { Q.sure = key; se('ng'); U.tip(`${kan(h.map(e => e.name))}も 入っている。それでも よければ、もう一度 「となえる」。`); return; } } Q.sure = '';
    U.closeCard(); Y.remember(sp); HV.S.casts++; if (W.fighting) { HV.fight.cast(sp); return; }
    await HV.hold(async () => {
      Y.undo.push(W.snap()); if (Y.undo.length > 20) Y.undo.shift(); const f = W.get('fin'); if (f) { f.cast = 1; f.temp = 'brave'; f.tempT = G.t + 1.2; } if (!HV.F('read1')) U.say('fin', HV.lang.kana(sp.fx) + '！', 1300); const R = []; const hos = [];
      for (const k of toks) { await Y.fly(k.w, T, k.neg); const r = await Y.applyWord(T, k, sp.to); R.push(...r); Y.record(r); if (toks.length > 1 && k !== toks[toks.length - 1]) { Y.tell(r); await HV.wait(430); } else Y.tell(r); }
      if (f) f.cast = 0; await HV.wait(320); const rg = R.filter(r => r.ev === 'regain'); for (const r of rg) await Y.regain(r.e, r.tok.w); R.filter(r => r.lost && r.lost.length && r.ev !== 'regain').slice(0, 1).forEach(r => U.log(`${r.e.name}は 白いままだ。……ぬけているのは、別の言葉らしい。`));
      // 野の魔物：わけが なくなれば しずまる。そうでなければ 向かってくる
      const F = T.filter(e => isFoe(e) && !e.gone); if (F.length || W.ents.some(isFoe)) { const calm = W.ents.filter(e => isFoe(e) && e.d.calm && safeCalm(e)); { const nm = {}; for (const e of calm) (nm[e.kind] = nm[e.kind] || []).push(e); for (const l of Object.values(nm)) for (let i = l.length - 1; i >= 0; i--) await Y.calm(l[i], i ? '' : l.length > 1 ? (l[0].d.name || l[0].name).replace(/（.*/, '') + 'たち' : l[0].name); } if (calm.some(e => e.kind === 'yoroi') && Y.chief()) { U.log('守り手が 休むと、紙魚たちは きょろきょろして、棚のかげへ 帰っていった。'); await HV.wait(700); } for (const gg of new Set(calm.map(e => e.grp))) { const r = W.ents.filter(e => e.grp === gg && isFoe(e) && !F.includes(e)), n = W.ents.filter(e => e.grp === gg && e.calmed).length; if (r.length && r.length < n) { U.log(`それを見て、${kan([...new Set(r.map(e => e.name))])}も 帰っていった。`); r.forEach(e => { e.calmed = 1; }); await HV.wait(500); } } const left = F.filter(e => !e.calmed); const g = left.length && left[0].grp; if (calm.length && g && !W.ents.some(e => e.grp === g && isFoe(e))) { } if (left.length && !HV.S.f['g_' + g]) { const kind = R.filter(r => left.includes(r.e)).every(r => (L.EV[r.ev] || {}).bad); if (!kind) { U.log(`${left[0].name}が、こちらに 気づいた！`); await HV.wait(700); Q.fx = []; Y.tidy(); await Y.battle(g, 1); HV.react.after(R, T, sp); await HV.sides.after(R, sp, T); await HV.story.check('cast', R, sp, T); return; } } for (const gg of [...new Set(calm.map(e => e.grp))]) await Y.settle(gg); }
      HV.react.after(R, T, sp); await HV.sides.after(R, sp, T); await HV.story.check('cast', R, sp, T);
    });
    Q.fx = []; Q.to = null; Q.focus = 'fx'; if (Q.who && Q.who.id && !W.get(Q.who.id)) Q.who = null; Q.marks = Q.who && Q.who.id ? U.targets() : []; if (Q.who && Q.who.sel) { Q.who = null; Q.marks = []; } U.refresh(); HV.save();
  };
  const safeCalm = e => { try { return e.d.calm({ s: e.s, size: e.size, size0: e.size0, m: e.m || {}, hp: 99, max: 99, t: {} }, {}); } catch (x) { return false; } };
  Y.calm = async (e, name) => { e.calmed = 1; e.mood = 'calm'; X.burst('spark', e.x, G.body(e).cy, 14, { col: ['#ffcf8a', '#ff9ab4', '#fff'], v: 180, r: 11 }); se('pal'); if (name) U.log((e.d.calmText || '{n}は おとなしくなった。').replace('{n}', name)); HV.S.calms++; const b = HV.S.beasts[e.kind] || (HV.S.beasts[e.kind] = { w: 0, c: 0 }); b.c++; HV.gain(Math.round(e.d.exp * 1.3), 1); HV.S.coin += e.d.coin || 0; await HV.wait(name ? 900 : 60); };
  // 群れが かたづいたら、旗を立てる
  Y.settle = async g => { if (!g || HV.S.f['g_' + g] || W.ents.some(e => e.grp === g && isFoe(e))) return; HV.setF('g_' + g); await HV.wait(300); W.ents.filter(e => e.grp === g).forEach(e => { if (e.kind !== 'shika' && e.kind !== 'libra') { e.gone = 'calm'; e.fade = 1; } }); await HV.story.check('settle'); };
  // 旗の 立てわすれを なくす：みな おだやかになった群れは、たとえ 同じ呪文から 別の戦いが はじまっても、かたづいたことにする
  Y.chief = () => { const l = W.ents.some(e => e.kind === 'yoroi' && e.calmed) ? W.ents.filter(e => e.grp === 'yoroi' && isFoe(e)) : []; l.forEach(e => { e.calmed = 1; }); return l.length; };
  Y.tidy = () => { if (W.fighting) return; Y.chief(); [...new Set(W.ents.filter(e => e.grp && e.calmed).map(e => e.grp))].forEach(g => { if (HV.S.f['g_' + g] || W.ents.some(e => e.grp === g && isFoe(e))) return; HV.setF('g_' + g); W.ents.filter(e => e.grp === g && e.kind !== 'shika' && e.kind !== 'libra').forEach(e => { e.gone = 'calm'; e.fade = 1; }); }); };
  Y.regain = async (e, w) => { const S = HV.S; S.white[e.id] = w; G.flash = .35; await HV.wait(500); const n = Object.keys(S.white).length; HV.gain(10, 1); U.toast(`<b>${U.esc(e.name)}</b>に「${WD[w].kana}」が もどった<br>もどした言葉 ${n}`, 'gold'); await HV.wait(700); };
  Y.battle = async (grp, first) => { const E = W.ents.filter(e => e.grp === grp && isFoe(e)); if (!E.length) return 'win'; const cfg = Object.assign({ foes: E.map(e => e.kind), carry: E.map(e => ({ s: Object.assign({}, e.s), size: e.size - e.size0, dmg: first && Object.keys(e.s).some(k => ['fire', 'wet', 'hurt', 'ice', 'shock', 'cold'].includes(k) && e.s[k]) ? 4 : 0 })) }, HV.story.fightCfg(grp)); const r = await HV.fight.start(cfg); if (r === 'win') { HV.setF('g_' + grp); W.ents.filter(e => e.grp === grp).forEach(e => { e.gone = 'ko'; }); await HV.story.check('settle'); } return r; };

  // ---- 右の ならび ----
  Y.side = k => {
    if (W.fighting) { HV.fight.side(k); return; }
    if (k === 'undo') { const z = Y.undo.pop(); if (z) { W.back(z); X.clear(); se('del'); U.log('ひとつ前の すがたに もどした。'); Q.marks = Q.who ? U.targets() : []; U.refresh(); HV.save(); } } else if (k === 'hist') Y.hist();
  };
  Y.hist = () => { const S = HV.S, H = S.hist.filter(h => h.fx.concat(h.sel || []).every(w => S.words.includes(w))); const o = U.modal(`<h2>まえの呪文<small>えらぶと、そのまま 使える</small></h2><div class="hist">${H.map((h, i) => `<button type="button" data-h="${i}">${h.sel ? h.sel.length ? h.sel.map(chipS).join('') : 'なにもかも' : '☞'}<span>を</span>${h.fx.map(chipS).join('')}<small style="color:#8a6a6a">${h.sel ? HV.lang.phrase(h.sel) + 'を、' : ''}${HV.lang.deed(h.fx)}</small></button>`).join('') || '<p>まだ なにも 唱えていない。</p>'}</div>`, 'wide'); o.querySelectorAll('[data-h]').forEach(b => { b.onclick = e => { e.stopPropagation(); const h = H[+b.dataset.h]; o.close(); se('ok'); if (h.sel) Q.who = { sel: h.sel.slice() }; else if (Q.who && Q.who.sel) Q.who = null; Q.fx = h.fx.slice(); Q.to = null; Q.focus = U.needTo() ? 'to' : 'fx'; if (!Q.who) U.tip('だれに 唱える？ ものを さわって。'); U.refresh(); Y.preview(); }; }); };
  const chipS = t => `<span class="chip" style="--h:${WD[t].hue}">${P.svg(t)}<b>${WD[t].kana}</b></span>`; Y.chipS = chipS;

  // ---- 経験と段 ----
  HV.gain = (n, quiet) => { const S = HV.S, a = HV.gear.lvOf(S.exp); S.exp += n; const b = HV.gear.lvOf(S.exp); if (!quiet) U.toast(`経験 +${n}`); if (b > a) Y.lvup = (Y.lvup || a); U.refresh(); if (b > a && !W.fighting) setTimeout(() => Y.showLv(), 900 / HV.speed); };
  Y.showLv = () => { if (!Y.lvup) return; const a = Y.lvup, b = HV.gear.lvOf(HV.S.exp); Y.lvup = 0; if (b <= a) return; const p = HV.gear.base(a), q = HV.gear.base(b); se('level'); U.toast(`<b>レベル ${b} に あがった！</b><br>HP ${p.hp}→${q.hp}　声 ${p.voice}→${q.voice}${q.breath > p.breath ? `<br>ひと息で <b>${HV.gear.hero(HV.S).breath}語</b> 唱えられる` : ''}${q.power > p.power ? `　魔法の力 +${q.power - p.power}` : ''}`, 'gold', 4600); };

  // ---- 場所をかえる ----
  Y.enter = async (place, o) => {
    o = o || {}; await HV.hold(async () => { U.closeCard(); if (!o.quick) await U.fade(1, 380); if (W.place && !o.fresh) W.stow(); U.hush(); HV.S.place = place; Y.undo = []; recall(); W.build(place); U.clearSpell(); Q.marks = []; Y.hud(); HV.sides.dress(); HV.story.dress(); Y.hud(); HV.audio.play(o.bgm || HV.story.bgm() || W.scene.bgm); if (!o.dark) await U.fade(0, 420); HV.S.seen = HV.S.seen || {}; if (!HV.S.seen[place]) { HV.S.seen[place] = 1; if (!o.noTitle) U.toast(`<b>${W.scene.name}</b>`); } }); HV.save(); if (!o.noStory) await HV.story.enter(place);
  };
  Y.hud = () => { const w = HV.$('#where'); w.children[0].textContent = W.scene ? W.scene.name : ''; w.children[1].textContent = HV.story.goal(); const lg = HV.story.goal(); if (Y._g !== lg) { Y._g = lg; w.animate && w.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 400); } };
})();

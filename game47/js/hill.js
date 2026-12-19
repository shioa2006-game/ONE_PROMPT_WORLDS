/* 家系樹 ― ふちの丘の場面（植える・芽吹く・旅支度） */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A, W = KJ.W, UI = KJ.UI, AU = KJ.AU;
  const SC = KJ.SC = KJ.SC || {};
  const HS = SC.hill = {};
  const TAU = Math.PI * 2, SQ3 = Math.sqrt(3);
  const FX = W.FX;
  const HG = { cx: 468, cy: 388, R: 46, K: 0.56 };
  const ROW_Y = 650;

  const G = () => KJ.G;
  const S = () => KJ.G.S;

  let panel = null, head = null;
  let sel = 0, hoverPlot = -1, hoverFruit = null, hoverKid = null, hoverTree = null;
  let party = [];
  let growAnim = {}, births = [], fallen = [];
  let birthCard = null, birthTimer = null;
  let ambient = [];
  let kidPos = {};

  HS.plotPos = function (i) {
    const p = E.HILL.plots[i];
    return { x: HG.cx + HG.R * SQ3 * (p.q + p.r / 2), y: HG.cy + HG.R * 1.5 * HG.K * p.r };
  };
  function fruitPos(f) {
    if (f.kind === 'pair') {
      const a = HS.plotPos(f.pa), b = HS.plotPos(f.pb);
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 62 };
    }
    // 面影の実・古い木が落とした実は、その木の上に
    if ((f.kind === 'self' || f.kind === 'elder') && f.pa !== null && f.pa !== undefined) {
      const p = HS.plotPos(f.pa);
      return { x: p.x + (f.kind === 'elder' ? 16 : 0), y: p.y - 92 };
    }
    // 形見の実（とふもとの木の実）は、丘の左のふちに並ぶ
    const side = S().fruits.filter((x) => x.kind === 'keep' || ((x.kind === 'self' || x.kind === 'elder') && (x.pa === null || x.pa === undefined)));
    const i = side.indexOf(f);
    return { x: 92 + (i % 3) * 44, y: 300 + Math.floor(i / 3) * 52 };
  }

  // =========================================================================
  HS.enter = function (arg) {
    const s = S();
    FX.clear(); UI.clearBubbles();
    sel = 0; hoverPlot = -1; hoverFruit = null; hoverKid = null; hoverTree = null;
    party = []; growAnim = {}; births = []; fallen = [];
    ambient = [];
    for (let i = 0; i < 18; i++) ambient.push({ x: Math.random() * 930, y: 120 + Math.random() * 480, ph: Math.random() * TAU, sp: 0.3 + Math.random() * 0.5 });
    AU.setMood('hill');
    build();
    if (s.step === 'party' && arg && arg.autoParty !== false) suggestParty();
    render();
    if (arg && arg.summary) showSummary(arg.summary);
    else stepHints();
  };
  HS.exit = function () { UI.hideTip(); if (birthTimer) clearTimeout(birthTimer); };

  function build() {
    const ui = G().ui;
    ui.innerHTML = '';
    head = UI.el('div', 'hhead');
    ui.appendChild(head);
    panel = UI.el('div', 'hpanel');
    ui.appendChild(panel);
    birthCard = UI.el('div', 'birth');
    ui.appendChild(birthCard);
  }

  function render() {
    renderHead();
    renderPanel();
  }
  function renderHead() {
    const s = S();
    const planted = E.hillCount(s), total = E.hillTotal(s);
    const toGreen = s.map.greenR >= D.NUM.greenMax ? '' : `（つぎまで あと${D.NUM.greenStep - (planted % D.NUM.greenStep)}本）`;
    head.innerHTML = `<div class="hh-gen">第${s.gen}世代<span>ふちの丘</span></div>
      <div class="hh-stat" title="しずく：1つで実から子がひとり生まれる">${UI.icon('drop', 22)}<b>${s.drops}</b></div>
      <div class="hh-stat" title="丘の木 ${total}本（そのうち、一族が植えた木 ${planted}本）。植えた木が${D.NUM.greenStep}本ふえるごとに緑の地がひろがる${toGreen}。${D.NUM.dewStep}本ごとに朝露のしずくもふえる。">${UI.icon('tree', 22)}<b>${total}</b><small>本</small></div>
      <div class="hh-stat" title="旅に出られる子">${UI.icon('home', 22)}<b>${s.roster.length}</b><small>人</small></div>`;
    const tools = UI.el('div', 'hh-tools');
    tools.appendChild(UI.btn(UI.icon('tree', 18) + '家系の書', 'small', () => UI.book(s)));
    tools.appendChild(G().muteButton());
    tools.appendChild(UI.btn('≡', 'small', () => G().menu(), { title: 'メニュー' }));
    head.appendChild(tools);
  }

  function steps() {
    const s = S();
    const st = s.step;
    const idx = st === 'plant' ? 0 : st === 'sprout' ? 1 : 2;
    return `<div class="steps">${['植える', '芽吹き', '旅支度'].map((n, i) => `<span class="${i === idx ? 'on' : i < idx ? 'done' : ''}">${n}</span>`).join('<i>›</i>')}</div>`;
  }

  function renderPanel() {
    const s = S();
    panel.innerHTML = steps();
    if (s.step === 'plant') plantPanel();
    else if (s.step === 'sprout') sproutPanel();
    else partyPanel();
  }

  // ---- 植える ----------------------------------------------------------------
  function plantPanel() {
    const s = S();
    if (sel >= s.pend.length) sel = 0;
    const box = UI.el('div', 'pbody');
    box.innerHTML = `<h2>植える</h2><p class="lead">旅から帰った子は、丘に根を下ろして<b>木</b>になる。となりあう木とは、ひとつずつ<b>実</b>をむすぶ。</p>${UI.wantStrip(s)}`;
    if (s.pend.length) {
      box.appendChild(UI.el('div', 'sec-t', '植えるもの（えらんで、丘の空き地をクリック）'));
      const list = UI.el('div', 'pend-list');
      s.pend.forEach((it, i) => {
        let c;
        if (it.kind === 'kid') {
          const k = s.kids[it.id];
          c = UI.kidCard(s, k, { size: 46, asKid: true, sub: '帰ってきた', onClick: () => { sel = i; renderPanel(); } });
        } else {
          c = UI.el('div', 'kcard click', `<div class="kpic">${UI.icon('seed', 40)}</div><div class="kinfo"><div class="kname">いにしえの種</div><div class="ktraits">${UI.icon(it.trait, 18)}${UI.traitName(it.trait)}</div></div>`);
          c.addEventListener('click', () => { AU.sfx('click'); sel = i; renderPanel(); });
        }
        if (i === sel) c.classList.add('sel');
        list.appendChild(c);
      });
      box.appendChild(list);
      const pv = UI.el('div', 'plant-prev');
      pv.id = 'plant-prev';
      box.appendChild(pv);
      if (E.freePlots(s) === 0) {
        box.appendChild(UI.btn('ふもとに植える（丘に空きがない）', 'small', () => { E.plantFoot(s, sel); AU.sfx('plant'); G().save(); render(); }));
      }
    } else {
      box.appendChild(UI.el('p', 'done-note', 'みんな植えおわった。'));
    }
    if (s.planted.length) {
      box.appendChild(UI.el('div', 'sec-t', 'この世代に植えた木（芽吹かせる前なら植えなおせる）'));
      const pl = UI.el('div', 'planted-list');
      for (const p of s.planted) {
        const k = s.kids[p.id];
        const row = UI.el('div', 'prow', `${UI.icon('tree', 18)}<b>${UI.esc(k.name)}</b><span>実 ${p.fruits.length}つ</span>`);
        row.appendChild(UI.btn('植えなおす', 'tiny', () => { E.unplant(s, p.id); AU.sfx('click'); sel = s.pend.length - 1; G().save(); render(); }));
        pl.appendChild(row);
      }
      box.appendChild(pl);
    }
    panel.appendChild(box);
    const foot = UI.el('div', 'pfoot');
    const n = s.fruits.length;
    foot.appendChild(UI.btn(`実りへ<small>実 ${n}つ</small>`, 'big next' + (s.pend.length ? ' off' : ''), () => {
      E.finishPlanting(s);
      AU.sfx('fruit');
      G().save();
      if (s.last && s.last.dew) UI.toast(`${UI.icon('drop', 18)}丘の木々が朝露を結んだ（しずく+${s.last.dew}）`, { ms: 3600 });
      render();
      stepHints();
    }, { onOff: () => UI.toast('まだ植えていない子がいる。') }));
    panel.appendChild(foot);
    updatePlantPreview();
  }

  function updatePlantPreview() {
    const s = S();
    const el = panel && panel.querySelector('#plant-prev');
    if (!el) return;
    const it = s.pend[sel];
    if (!it) { el.innerHTML = ''; return; }
    if (hoverPlot < 0 || s.plots[hoverPlot] || !E.plotOpen(s, hoverPlot)) {
      el.innerHTML = '<div class="pp-empty">空き地にマウスをのせると、そこでむすぶ実が見える。</div>';
      return;
    }
    const pv = E.previewPlant(s, it, hoverPlot);
    if (!pv || !pv.length) { el.innerHTML = ''; return; }
    const myName = it.kind === 'kid' ? s.kids[it.id].name : D.ANCIENT[it.trait].name;
    const row = (f, withTxt, src) => {
      const res = f.traits.map((t) => UI.icon(t, 18, UI.traitName(t))).join('') + (f.combo ? '<span class="plus">＝</span>' + UI.icon(f.combo, 20) + '<b class="cmb">' + UI.traitName(f.combo) + '</b>' : '<span class="pp-tn">' + f.traits.map(UI.traitName).join('・') + '</span>');
      return `<div class="pp-row"><div class="pp-l1"><span class="pp-with">${withTxt}</span>${res}${UI.fruitWanted(s, f) ? '<em class="wmark" title="いま旅を待つ子にない力">欲しい力</em>' : ''}</div><div class="pp-src">${src}</div></div>`;
    };
    if (pv[0].self) {
      const f = pv[0];
      el.innerHTML = `<div class="pp-t">となりに木がない：<b>面影の実</b>がひとつ</div>${row(f, 'ひとりで', UI.srcText(myName, '', f.traits, 'self'))}`;
      return;
    }
    let h = `<div class="pp-t">ここに植えると、実が<b>${pv.length}</b>つ<span class="pp-rule">（親は特徴をひとつずつわたす。どれをわたすかは木の組み合わせで決まる）</span></div>`;
    for (const f of pv) {
      const T = s.kids[f.with];
      h += row(f, UI.esc(T.name) + 'と', UI.srcText(myName, T.name, f.traits, 'pair'));
    }
    el.innerHTML = h;
  }

  function doPlant(plot) {
    const s = S();
    const it = s.pend[sel];
    if (!it) return;
    const r = E.plant(s, sel, plot);
    if (!r) { AU.sfx('deny'); return; }
    AU.sfx('plant');
    UI.hintDone('plant');
    growAnim[r.kid] = G().t;
    const p = HS.plotPos(plot);
    FX.burst(p.x, p.y - 10, 22, '#bfe58f', { kind: 'leaf', speed: 60, life: 1.1, g: 30 });
    r.fruits.forEach((f, i) => setTimeout(() => { AU.sfx('fruit'); const q = fruitPos(f); FX.burst(q.x, q.y, 10, '#ffe7a0', { kind: 'star', speed: 40, life: 0.7, g: 0 }); }, 500 + i * 160));
    if (r.expanded) setTimeout(() => UI.toast(`${UI.icon('tree', 18)}丘が木でいっぱいになり、ふもとまで<b>植えられる場所がひろがった</b>。`, { ms: 4200 }), 700);
    const k = s.kids[r.kid];
    if (!k.ancient) UI.say({ x: p.x, y: p.y - 60 }, plantLine(k, r.fruits), { key: 'plant', life: 2.6, col: 'rgba(240,255,230,0.97)' });
    sel = 0;
    G().save();
    render();
    if (!s.pend.length) stepHints();
  }
  function plantLine(k, fruits) {
    if (!fruits.length || fruits[0].kind === 'self') return 'ひとりで、ここに根を下ろすね。';
    const s = S();
    const names = fruits.map((f) => s.kids[f.b].name);
    return names.slice(0, 2).join('と') + 'のとなりで、根を下ろすね。';
  }

  // ---- 芽吹き ------------------------------------------------------------------
  function sproutPanel() {
    const s = S();
    const box = UI.el('div', 'pbody');
    box.innerHTML = `<h2>芽吹き</h2><p class="lead"><b>しずく1つ</b>で、実から子がひとり生まれる。子は親木の特徴をひとつずつ受けつぐ。</p>
      <div class="sp-stat"><span>${UI.icon('drop', 22)}しずく <b>${s.drops}</b></span><span>${UI.icon('home', 20)}旅に出られる子 <b>${s.roster.length}</b>/${D.NUM.rosterMax}</span></div>${UI.wantStrip(s)}`;
    const list = UI.el('div', 'fruit-list');
    if (!s.fruits.length) list.innerHTML = '<div class="pp-empty">この世代の実はない。</div>';
    const known = UI.knownCombos(s);
    for (const f of s.fruits) {
      const a = s.kids[f.a], b = f.b ? s.kids[f.b] : null;
      const who = f.kind === 'keep' ? `${UI.esc(a.name)}の形見` : f.kind === 'self' ? `${UI.esc(a.name)}の面影` : f.kind === 'elder' ? `${UI.esc(a.name)}が落とした実` : `${UI.esc(a.name)}と${UI.esc(b.name)}`;
      const isNew = f.combo && s.combosSeen.indexOf(f.combo) < 0;
      const row = UI.el('div', 'frow' + (f.combo ? ' combo' : '') + (f.kind !== 'pair' ? ' ' + f.kind : ''));
      if (f.kind === 'elder') row.title = '一族の子から「' + UI.traitName(f.combo || f.traits[0]) + '」が消えかけたので、古い木が実を落とした。';
      if (f.kind === 'self') row.title = 'となりに木のない場所に根を下ろした木は、自分とおなじ特徴の「面影の実」をむすぶ。';
      row.innerHTML = `<div class="fr-who">${who}${UI.fruitWanted(s, f) ? '<em class="wmark" title="いま旅を待つ子にない力">欲しい力</em>' : ''}</div><div class="fr-src">${UI.fruitSrc(s, f)}</div><div class="fr-t">${f.traits.map((t) => UI.icon(t, 20, UI.traitName(t))).join('')}${f.combo ? '<span class="plus">＝</span>' + UI.icon(f.combo, 22) + '<b class="cmb">' + UI.traitName(f.combo) + (isNew ? '<em>新しい力！</em>' : '') + '</b>' : '<span class="fr-tn">' + f.traits.map(UI.traitName).join('・') + '</span>'}</div>`;
      if (f.combo && !known[f.combo]) row.title = UI.traitVerb(f.combo);
      const can = E.canSprout(s);
      row.appendChild(UI.btn('芽吹かせる', 'tiny' + (can ? '' : ' off'), () => doSprout(f.id), { onOff: () => UI.toast(s.drops <= 0 ? 'しずくが足りない。旅でしずくを集めよう。' : '旅に出られる子は' + D.NUM.rosterMax + '人まで。') }));
      row.addEventListener('mouseenter', () => { hoverFruit = f.id; });
      row.addEventListener('mouseleave', () => { if (hoverFruit === f.id) hoverFruit = null; });
      list.appendChild(row);
    }
    box.appendChild(list);
    if (s.fruits.length) box.appendChild(UI.el('p', 'note', '芽吹かせなかった実は、旅立つときに落ちてしまう（しずくは残る）。'));
    panel.appendChild(box);
    const foot = UI.el('div', 'pfoot');
    foot.appendChild(UI.btn('旅支度へ', 'big next', () => toPartyStep()));
    panel.appendChild(foot);
  }

  function toPartyStep() {
    const s = S();
    if (s.fruits.length && E.canSprout(s) && !s.flags.warnFruit) {
      s.flags.warnFruit = 1;
      UI.toast('まだ芽吹かせられる実がある。もう一度押すと旅支度へ進む。', { cls: 'warn', ms: 3600 });
      return;
    }
    // 落ちる実
    for (const f of s.fruits) fallen.push({ f, p: fruitPos(f), t0: G().t });
    const added = E.toParty(s);
    if (added.length) {
      UI.toast(`一族がとだえないよう、はじまりの木が実を落とした（${added.length}人生まれた）`, { ms: 4200 });
      added.forEach((id) => births.push({ id, t0: G().t, from: HS.plotPos(E.HILL.byAx['0,0']) }));
      AU.sfx('sprout');
    }
    party = [];
    suggestParty();
    if (birthCard) birthCard.classList.remove('in');
    G().save();
    render();
    stepHints();
  }

  function doSprout(fid) {
    const s = S();
    const f = s.fruits.find((x) => x.id === fid);
    if (!f) return;
    const from = fruitPos(f);
    const wantBefore = UI.wanted(s).map((w) => w.b);
    const r = E.sprout(s, fid);
    if (!r) { AU.sfx('deny'); return; }
    // 生まれた子で、越えられるようになった場所
    const wantAfter = UI.wanted(s).map((w) => w.b);
    const solved = wantBefore.filter((b) => wantAfter.indexOf(b) < 0);
    if (solved.length) setTimeout(() => UI.toast(`<b>${UI.esc(s.kids[r.kid].name)}</b>が生まれて、${solved.map((b) => UI.BN[b] + 'を' + UI.BV[b]).join('、')}子がそろった（「欲しい力」の札は消える）`, { ms: 4200 }), 900);
    hoverFruit = null;
    AU.sfx('sprout');
    setTimeout(() => AU.sfx('born'), 380);
    births.push({ id: r.kid, t0: G().t, from });
    FX.burst(from.x, from.y, 20, '#fff2b0', { kind: 'star', speed: 70, life: 1, g: 20 });
    UI.hintDone('sprout');
    const k = s.kids[r.kid];
    setTimeout(() => {
      const p = kidPos[k.id];
      if (p) UI.say(() => ({ x: kidPos[k.id].x, y: kidPos[k.id].y - 46 }), pickLine(D.LINES.born, k), { key: 'born' + k.id });
    }, 900);
    showBirthCard(k, r.newCombo);
    G().save();
    render();
  }
  function pickLine(tbl, k) {
    const arr = tbl[k.pers] || tbl.nonbiri;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function showBirthCard(k, newCombo) {
    const s = S();
    const rows = k.traits.map((t) => {
      const src = E.traitSource(s, k, t).map((p) => s.kids[p].name);
      const from = k.keepOf ? s.kids[k.keepOf].name + 'の面影' : src.length ? src.join('・') + 'ゆずり' : '';
      return `<div class="bc-tr">${UI.icon(t, 18)}<b>${UI.traitName(t)}</b><span>${UI.esc(from)}</span></div>`;
    }).join('');
    const c = E.combo(k);
    const L = k.looks;
    let look = '';
    if (L.src && k.parents.length) {
      const nm = (id) => (s.kids[id] ? s.kids[id].name : '');
      look = `${A.flower(L.flower).name}は${UI.esc(nm(L.src.flower))}ゆずり、${D.LEAF_NAMES[L.leaf]}は${UI.esc(nm(L.src.leaf))}ゆずり`;
    }
    birthCard.innerHTML = `<div class="bc-pic">${UI.portrait(k, 84)}</div><div class="bc-body">
      <div class="bc-name"><b>${UI.esc(k.name)}</b>が生まれた</div>${rows}
      ${c ? `<div class="bc-combo">${UI.icon(c, 22)}<b>${UI.traitName(c)}</b>${newCombo ? '<em>はじめての力！</em>' : ''}<div>${UI.traitVerb(c)}</div></div>` : ''}
      ${look ? '<div class="bc-look">' + look + '</div>' : ''}</div>`;
    birthCard.classList.remove('in'); void birthCard.offsetWidth; birthCard.classList.add('in');
    if (birthTimer) clearTimeout(birthTimer);
    birthTimer = setTimeout(() => birthCard.classList.remove('in'), newCombo ? 7000 : 5200);
  }

  // ---- 旅支度 ------------------------------------------------------------------
  function suggestParty() {
    const s = S();
    party = party.filter((id) => s.roster.indexOf(id) >= 0);
  }
  // おまかせ：見つけた場所を越えられる力と、運べる水の多さで3人を選ぶ（選びなおしは自由）
  function autoParty() {
    const s = S();
    const ids = s.roster.slice();
    const sets = [];
    for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) for (let c = b + 1; c < ids.length; c++) sets.push([ids[a], ids[b], ids[c]]);
    if (ids.length < 3) sets.push(ids.slice());
    let best = null, bv = -Infinity;
    for (const set of sets) {
      const ab = E.abilities(s, set);
      let v = 0;
      for (const b of s.blocks) if (b !== 'spring' && E.canHandle(s, b, ab)) v += 3;
      if (ab.spring) v += 2;
      v += set.reduce((n, id) => n + E.kidCap(s.kids[id]), 0) * 0.3;
      v += Object.keys(ab).filter((k) => ab[k]).length * 0.5;
      if (v > bv) { bv = v; best = set; }
    }
    party = (best || []).slice(0, 3);
  }
  function partyPanel() {
    const s = S();
    const box = UI.el('div', 'pbody');
    box.innerHTML = `<h2>旅支度</h2><p class="lead">荒野へ旅に出る子を<b>3人まで</b>選ぶ。丘の前の子をクリック。</p>`;
    const slots = UI.el('div', 'slots');
    for (let i = 0; i < 3; i++) {
      const id = party[i];
      if (id) {
        const k = s.kids[id];
        slots.appendChild(UI.kidCard(s, k, { size: 46, asKid: true, extra: `<div class="kcap">${UI.icon('water', 14)}×${E.kidCap(k)}</div>`, onClick: () => toggle(id) }));
      } else slots.appendChild(UI.el('div', 'slot-empty', 'あき'));
    }
    box.appendChild(slots);
    // おまかせは2回目の旅から（最初の旅は、子の特徴を見て自分で選んでもらう）
    if (s.roster.length > 3 && s.stats.exps >= 1) {
      const row = UI.el('div', 'auto-row');
      row.appendChild(UI.btn('おまかせで選ぶ', 'tiny', () => { AU.sfx('click'); autoParty(); render(); }));
      if (party.length) row.appendChild(UI.btn('えらびなおす', 'tiny', () => { AU.sfx('click'); party = []; render(); }));
      box.appendChild(row);
    }
    const ab = E.abilities(s, party);
    const cap = party.reduce((n, id) => n + E.kidCap(s.kids[id]), 0);
    let pw = `<div class="sec-t">この仲間で</div><div class="pw-line">${UI.icon('water', 18)}運べる水 <b>${cap}</b></div><div class="pw-icons">`;
    const shown = [];
    for (const t of D.TRAIT_IDS.concat(Object.keys(D.COMBOS))) if (ab[t]) shown.push(`<span class="chip ${D.COMBOS[t] ? 'combo' : ''}" title="${UI.esc(UI.traitVerb(t))}">${UI.icon(t, 16)}<span>${UI.traitName(t)}</span></span>`);
    pw += shown.join('') || '<span class="dim">まだだれも選んでいない</span>';
    pw += '</div>';
    box.insertAdjacentHTML('beforeend', pw);
    // 見つけた場所と、越えられるか
    const BN = { cliff: '崖', thorn: '茨の藪', chasm: '裂け目', dark: '暗い洞', rift: '大裂け目', shaft: '縦穴', dspring: '涸れ泉', spring: '源泉' };
    if (s.blocks.length) {
      let g = '<div class="sec-t">見つけた場所</div><div class="goal-list">';
      const known = UI.knownCombos(s);
      for (const b of s.blocks) {
        const can = b === 'spring' ? !!ab.spring : E.canHandle(s, b, ab);
        const need = E.BLOCK_NEED[b];
        const kn = D.TRAITS[need] || known[need];
        g += `<span class="gb ${can ? 'can' : 'cant'}" title="${UI.esc(kn ? UI.traitName(need) + 'が要る' : 'まだ越えかたを知らない')}">${UI.icon(kn ? need : 'seed', 16)}${BN[b]}${can ? '○' : '×'}</span>`;
      }
      box.insertAdjacentHTML('beforeend', g + '</div>');
    }
    box.insertAdjacentHTML('beforeend', `<p class="note">帰ってきた子は丘で木になる。旅の途中で<b>根を張った</b>子は荒野の木になり、のちの旅の休み場になる。選ばなかった子は丘で次の旅を待つ。</p>`);
    panel.appendChild(box);
    const foot = UI.el('div', 'pfoot');
    foot.appendChild(UI.btn(`旅立つ<small>${party.length}人</small>`, 'big next go' + (party.length ? '' : ' off'), () => depart(), { onOff: () => UI.toast('旅に出る子を選ぼう（丘の前の子をクリック）。') }));
    panel.appendChild(foot);
  }
  function toggle(id) {
    const i = party.indexOf(id);
    if (i >= 0) party.splice(i, 1);
    else if (party.length < 3) { party.push(id); const k = S().kids[id]; UI.say(() => ({ x: kidPos[id].x, y: kidPos[id].y - 48 }), pickLine(D.LINES.depart, k), { key: 'pick' + id, life: 1.8 }); }
    else { AU.sfx('deny'); UI.toast('旅に出られるのは3人まで。'); return; }
    UI.hintDone('party');
    renderPanel();
  }

  function depart() {
    const s = S();
    if (!party.length) return;
    // 前の旅から変わったこと
    const changes = [];
    const newR = E.greenR(s);
    if (newR > s.map.greenR) changes.push('丘の木が' + E.hillCount(s) + '本になり、緑の地がひろがった');
    for (const k of E.wildTrees(s)) {
      const age = E.treeAge(s, k);
      if (age === D.NUM.treeGrowGens) changes.push(k.name + 'の木が育った（休むと水+' + D.NUM.treeRefill[1] + '）');
      if (age === 1 && !k.keepTaken) changes.push(k.name + 'の木に形見の実がなった');
    }
    const ev = E.startExpedition(s, party.slice());
    AU.sfx('depart');
    G().save();
    G().setScene('map', { events: ev, changes });
  }

  // ---- 旅の記録 ------------------------------------------------------------------
  function showSummary(sum) {
    const s = S();
    const box = UI.el('div', 'summary');
    const names = (ids) => ids.map((id) => s.kids[id]);
    const ret = names(sum.returned), rooted = names(sum.rooted);
    let h = `<div class="sm-t">第${sum.gen}世代の旅の記録</div>`;
    if (ret.length) {
      h += `<div class="sm-sec"><div class="sm-h">丘に帰ってきた</div><div class="sm-kids">${ret.map((k) => `<div class="sm-k">${UI.portrait(k, 64)}<span>${UI.esc(k.name)}</span></div>`).join('')}</div><div class="sm-n">帰ってきた子は、丘のどこかに植えて木にする。</div></div>`;
    } else {
      h += `<div class="sm-sec wipe"><div class="sm-h">だれも丘に帰らなかった</div><div class="sm-n">持ち物は、最後に根を張った木の根もとに眠っている。のちの旅で取りに行ける。</div></div>`;
    }
    if (rooted.length) {
      h += `<div class="sm-sec"><div class="sm-h">荒野に根を張った</div><div class="sm-kids">${rooted.map((k) => `<div class="sm-k">${UI.treePic(s, k, 64)}<span>${UI.esc(k.name)}</span><q>${UI.esc(k.words || '')}</q></div>`).join('')}</div><div class="sm-n">荒野の木は、のちの旅で休み場になる。次の世代には形見の実がなる。</div></div>`;
    }
    const got = [];
    if (ret.length) got.push(`${UI.icon('drop', 20)}しずく <b>${sum.drops}</b>${sum.bonus ? `<span class="bonus">＋${sum.bonus} 三人そろって帰った</span>` : ''}`);
    else if (sum.lostDrops) got.push(`${UI.icon('drop', 20)}しずく ${sum.lostDrops}（荒野に眠る）`);
    for (const t of sum.seeds) got.push(`${UI.icon('seed', 20)}いにしえの「${UI.traitName(t)}」の種`);
    for (const t of sum.keeps) got.push(`${UI.icon('keep', 20)}${UI.esc(s.kids[t].name)}の形見の実`);
    for (const t of sum.tablets) got.push(`${UI.icon('tablet', 20)}${D.TABLETS[t].title}`);
    if (sum.springs.length) got.push(`${UI.icon('spring', 20)}涸れ泉をひらいた`);
    if (sum.vines.length) got.push(`${UI.icon('vine', 20)}縦穴に光るつるを残した`);
    got.push(`${UI.icon('home', 20)}新しく見えた土地 ${sum.newHexes}マス・${sum.steps}歩`);
    h += `<div class="sm-sec"><div class="sm-h">旅で得たもの</div><div class="sm-got">${got.map((x) => '<div>' + x + '</div>').join('')}</div></div>`;
    box.innerHTML = h;
    const m = UI.modal(box, { cls: 'sum-modal', closable: false, onClose: () => stepHints() });
    box.appendChild(UI.btn('丘へ', 'big', () => m.close()));
  }

  function stepHints() {
    const s = S();
    if (UI.anyModal()) return;
    if (s.step === 'party' && s.journeyNo === 0) {
      UI.hint('party', '<b>旅支度</b><br>丘の前にいる子をクリックして、旅に出る仲間を選ぼう（3人まで）。<br>子の特徴（巻きひげ・長い根…）が、荒野で使える力になる。', { x: 470, y: 128, w: 360 });
    } else if (s.step === 'plant' && s.journeyNo === 1) {
      UI.hint('plant', '<b>植える</b><br>帰ってきた子は丘で木になる。<br>空き地にマウスをのせると、<b>となりの木とむすぶ実</b>が見える。実から生まれる子は、ふたつの木の特徴を受けつぐ。', { x: 470, y: 128, w: 380 });
    } else if (s.step === 'sprout' && !s.flags.hint_sprout && s.fruits.length) {
      UI.hint('sprout', '<b>芽吹き</b><br>実をクリック（または右の「芽吹かせる」）で、しずくを使って子が生まれる。<br>どの特徴の子をふやすかで、次に行ける場所が変わる。', { x: 470, y: 128, w: 380 });
    }
  }

  // =========================================================================
  //  入力
  // =========================================================================
  HS.mousemove = function (x, y) {
    const s = S();
    if (UI.anyModal()) { UI.hideTip(); return; }
    hoverPlot = -1; hoverFruit = hoverFruit && panelHover() ? hoverFruit : null; hoverKid = null; hoverTree = null;
    // 子
    for (const id in kidPos) {
      const p = kidPos[id];
      if (Math.abs(x - p.x) < 20 && y > p.y - 50 && y < p.y + 6) { hoverKid = id; break; }
    }
    // 実
    if (!hoverKid && s.step === 'sprout') {
      for (const f of s.fruits) { const p = fruitPos(f); if ((x - p.x) ** 2 + (y - p.y) ** 2 < 18 * 18) { hoverFruit = f.id; break; } }
    }
    // 区画
    if (!hoverKid && !hoverFruit) {
      let best = -1, bd = HG.R * HG.R * 0.8;
      for (const p of E.HILL.plots) {
        if (!E.plotOpen(s, p.i)) continue;
        const q = HS.plotPos(p.i);
        const d = (x - q.x) ** 2 + ((y - q.y) / HG.K) ** 2;
        if (d < bd) { bd = d; best = p.i; }
      }
      hoverPlot = best;
      // 木のこずえ（区画の少し上）も木として拾う
      if (best < 0) {
        for (const p of E.HILL.plots) {
          if (!s.plots[p.i]) continue;
          const q = HS.plotPos(p.i);
          if (Math.abs(x - q.x) < 24 && y < q.y && y > q.y - 90) { best = p.i; }
        }
        if (best >= 0) hoverTree = s.plots[best];
      } else if (s.plots[best]) hoverTree = s.plots[best];
    }
    if (s.step === 'plant') updatePlantPreview();
    tip(x, y);
  };
  function panelHover() { return false; }
  function tip(x, y) {
    const s = S();
    if (hoverKid) {
      const k = s.kids[hoverKid];
      const act = s.step === 'party' ? (party.indexOf(k.id) >= 0 ? 'クリックで仲間からはずす' : party.length >= 3 ? '仲間は3人まで（だれかをはずすと選べる）' : 'クリックで旅の仲間に') : 'クリックでくわしく';
      UI.tip(x, y, `<b>${UI.esc(k.name)}</b> <span class="dim">第${k.gen}世代・${D.PERS[k.pers].name}・運べる水${E.kidCap(k)}</span>${UI.abilityLines(k)}<span class="dim">${act}</span>`);
      return;
    }
    if (hoverFruit) {
      const f = s.fruits.find((q) => q.id === hoverFruit);
      if (f) {
        const a = s.kids[f.a], b = f.b ? s.kids[f.b] : null;
        const nm = f.kind === 'pair' ? UI.esc(a.name) + 'と' + UI.esc(b.name) + 'の実' : f.kind === 'keep' ? UI.esc(a.name) + 'の形見の実' : f.kind === 'self' ? UI.esc(a.name) + 'の面影の実' : UI.esc(a.name) + 'が落とした実';
        UI.tip(x, y, `<b>${nm}</b><br>${f.traits.map((t) => UI.chip(t, { size: 14 })).join('')}${f.combo ? UI.chip(f.combo, { size: 14 }) : ''}<div class="dim">${UI.fruitSrc(s, f)}</div><span class="dim">クリックで芽吹かせる（しずく1）</span>`);
        return;
      }
    }
    if (hoverTree) {
      const k = s.kids[hoverTree];
      const ps = k.parents.map((p) => s.kids[p] && s.kids[p].name).filter(Boolean);
      UI.tip(x, y, `<b>${UI.esc(UI.treeName(k))}</b> <span class="dim">${k.gen ? '第' + k.gen + '世代' : 'いにしえ'}</span><br>${UI.kidChips(k, { size: 14 })}${ps.length ? '<br><span class="dim">親木：' + ps.map(UI.esc).join('と') + '</span>' : ''}<br><span class="dim">クリックでくわしく</span>`);
      return;
    }
    if (hoverPlot >= 0 && s.step === 'plant' && !s.plots[hoverPlot] && s.pend[sel]) {
      UI.tip(x, y, 'クリックでここに植える', { above: true });
      return;
    }
    UI.hideTip();
  }
  HS.mouseleave = function () { hoverPlot = -1; hoverKid = null; hoverTree = null; UI.hideTip(); };

  HS.click = function (x, y) {
    clickAt(x, y);
    // クリックで変わった状態に合わせて、説明を出しなおす
    if (!UI.anyModal()) HS.mousemove(x, y);
  };
  function clickAt(x, y) {
    const s = S();
    if (UI.anyModal()) return;
    HS.mousemove(x, y);
    if (hoverKid) {
      if (s.step === 'party' && s.roster.indexOf(hoverKid) >= 0) { AU.sfx('click'); toggle(hoverKid); }
      else UI.showKid(s, s.kids[hoverKid]);
      return;
    }
    if (hoverFruit && s.step === 'sprout') {
      if (!E.canSprout(s)) { AU.sfx('deny'); UI.toast(s.drops <= 0 ? 'しずくが足りない。' : '旅に出られる子は' + D.NUM.rosterMax + '人まで。'); return; }
      doSprout(hoverFruit);
      return;
    }
    if (hoverPlot >= 0) {
      if (s.step === 'plant' && !s.plots[hoverPlot] && s.pend[sel]) { doPlant(hoverPlot); return; }
      if (s.plots[hoverPlot]) {
        const k = s.kids[s.plots[hoverPlot]];
        const pl = s.planted.find((p) => p.id === k.id);
        if (s.step === 'plant' && pl) { E.unplant(s, k.id); AU.sfx('click'); sel = s.pend.length - 1; G().save(); render(); return; }
        AU.sfx('click');
        UI.showKid(s, k);
        return;
      }
    }
    if (hoverTree) { AU.sfx('click'); UI.showKid(s, s.kids[hoverTree]); }
  };
  HS.key = function (e) {
    if (e.key === 'b' || e.key === 'B') UI.book(S());
    if (e.key === 'Escape' && UI.anyModal()) UI.topModal().close();
  };

  // =========================================================================
  //  描画
  // =========================================================================
  HS.update = function (dt) { FX.update(dt); };

  HS.draw = function (ctx) {
    const s = S();
    const t = G().t;
    drawBackdrop(ctx, s, t);
    drawMound(ctx, s, t);
    // 区画
    for (const p of E.HILL.plots) {
      if (!E.plotOpen(s, p.i)) continue;
      drawPlot(ctx, s, p.i, t);
    }
    // 木と子（奥から）
    const spr = [];
    const occ = s.step === 'plant' && s.pend[sel] && hoverPlot >= 0 && !s.plots[hoverPlot] ? HS.plotPos(hoverPlot) : null;
    for (let i = 0; i < s.plots.length; i++) {
      const id = s.plots[i];
      if (!id) continue;
      const k = s.kids[id];
      const p = HS.plotPos(i);
      const fade = occ && Math.abs(occ.x - p.x) < 46 && occ.y < p.y && occ.y > p.y - 120;
      spr.push({ y: p.y, f: () => drawHillTree(ctx, s, k, p, t, fade ? 0.28 : 1) });
    }
    // ふもとの木
    (s.foot || []).forEach((id, i) => {
      const k = s.kids[id];
      const x = 40 + (i % 8) * 26, y = 560 + Math.floor(i / 8) * 18;
      spr.push({ y, f: () => A.tree(ctx, k, x, y, 0.26, { growth: 0.8, t }) });
    });
    spr.sort((a, b) => a.y - b.y);
    for (const sp of spr) sp.f();
    // 植える前の予告（木の上に重ねて見せる）
    if (s.step === 'plant' && hoverPlot >= 0 && !s.plots[hoverPlot] && s.pend[sel]) drawPlantPreview(ctx, s, t);
    // 実
    if (s.step === 'sprout') for (const f of s.fruits) drawFruit(ctx, s, f, fruitPos(f), t, hoverFruit === f.id);
    if (s.step === 'plant') for (const f of s.fruits) drawFruit(ctx, s, f, fruitPos(f), t, false, 0.85);
    drawFallen(ctx, s, t);
    drawKids(ctx, s, t);
    drawAmbient(ctx, t);
    FX.draw(ctx);
    UI.drawBubbles(ctx, G().dt);
  };

  function drawBackdrop(ctx, s, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, '#a9cfe0'); sky.addColorStop(0.55, '#e9e2c6'); sky.addColorStop(1, '#f5d9a8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    // 雲
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 260 + t * 6) % 1400) - 120, y = 40 + (i % 3) * 34;
      ctx.beginPath(); ctx.ellipse(x, y, 70, 14, 0, 0, TAU); ctx.ellipse(x + 40, y - 8, 40, 12, 0, 0, TAU); ctx.fill();
    }
    // 遠くの荒野と山並み
    ctx.fillStyle = '#c99c7c';
    ctx.beginPath(); ctx.moveTo(0, 214);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 196 - Math.abs(Math.sin(x * 0.011) * 34) - Math.abs(Math.sin(x * 0.031 + 1) * 14));
    ctx.lineTo(1280, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();
    const land = ctx.createLinearGradient(0, 205, 0, 320);
    land.addColorStop(0, '#dfc092'); land.addColorStop(1, '#d1ad7b');
    ctx.fillStyle = land; ctx.fillRect(0, 214, 1280, 506);
    // 緑のひろがり（丘のまわり）
    const gr = s.map.greenR;
    const gw = 260 + gr * 110;
    const gg = ctx.createRadialGradient(HG.cx, 400, 40, HG.cx, 400, gw);
    gg.addColorStop(0, 'rgba(140,185,90,0.75)'); gg.addColorStop(0.7, 'rgba(150,190,95,0.35)'); gg.addColorStop(1, 'rgba(150,190,95,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(HG.cx, 330, gw, 70 + gr * 14, 0, 0, TAU); ctx.fill();
    // 荒野の木々（遠景の点）
    const wild = E.wildTrees(s);
    wild.forEach((k, i) => {
      const r = U.hrand('far', k.id);
      const x = 40 + r() * 1200, y = 222 + r() * 30;
      ctx.fillStyle = A.body(k.looks.hue, -10);
      ctx.beginPath(); ctx.arc(x, y - 6, 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 3); ctx.stroke();
    });
  }

  function drawMound(ctx, s, t) {
    const R = HG.R;
    const rx = R * SQ3 * (s.hillR + 1.15), ry = R * 1.5 * HG.K * (s.hillR + 1.2);
    // 丘の側面
    ctx.fillStyle = '#5f8d40';
    ctx.beginPath(); ctx.ellipse(HG.cx, HG.cy + 34, rx + 10, ry + 26, 0, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(HG.cx - 60, HG.cy - 60, 40, HG.cx, HG.cy, rx);
    g.addColorStop(0, '#b6d987'); g.addColorStop(0.7, '#93c066'); g.addColorStop(1, '#79a851');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(HG.cx, HG.cy + 6, rx, ry, 0, 0, TAU); ctx.fill();
    // 草の筋
    const rr = U.hrand('mound', s.hillR);
    ctx.strokeStyle = 'rgba(70,120,40,0.35)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) {
      const a = rr() * TAU, d = Math.sqrt(rr());
      const x = HG.cx + Math.cos(a) * rx * d * 0.96, y = HG.cy + 6 + Math.sin(a) * ry * d * 0.96;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1.5, y - 5); ctx.stroke();
    }
    const fl = ['#fff6e6', '#ffd85a', '#f4a3bd', '#c9b5ff'];
    for (let i = 0; i < 40; i++) {
      const a = rr() * TAU, d = Math.sqrt(rr());
      ctx.fillStyle = fl[i % 4];
      ctx.beginPath(); ctx.arc(HG.cx + Math.cos(a) * rx * d * 0.95, HG.cy + 6 + Math.sin(a) * ry * d * 0.95, 1.8, 0, TAU); ctx.fill();
    }
    // 旅立ちの広場（手前）
    ctx.fillStyle = 'rgba(214,196,140,0.55)';
    ctx.beginPath(); ctx.ellipse(HG.cx, ROW_Y + 4, 400, 34, 0, 0, TAU); ctx.fill();
  }

  function drawPlot(ctx, s, i, t) {
    const p = HS.plotPos(i);
    const occupied = !!s.plots[i];
    const canPlant = s.step === 'plant' && !occupied && s.pend[sel];
    W.hexPath(ctx, p.x, p.y, HG.R * 0.9, HG.K);
    if (occupied) {
      ctx.fillStyle = 'rgba(110,80,45,0.18)'; ctx.fill();
    } else {
      ctx.fillStyle = canPlant ? 'rgba(255,250,215,' + (0.22 + Math.sin(t * 2.4 + i) * 0.06) + ')' : 'rgba(255,255,230,0.12)';
      ctx.fill();
      ctx.strokeStyle = canPlant ? 'rgba(255,250,220,0.75)' : 'rgba(255,255,240,0.28)';
      ctx.lineWidth = canPlant ? 1.6 : 1;
      ctx.setLineDash(canPlant ? [] : [3, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    if (hoverPlot === i) {
      W.hexPath(ctx, p.x, p.y, HG.R * 0.9, HG.K);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }

  function drawHillTree(ctx, s, k, p, t, alpha) {
    let g = A.treeGrowth(s.gen - (k.plantedGen || 0), false);
    if (k.origin) g = 1.25;
    else if (k.elder) g = 1.12;
    const ga = growAnim[k.id];
    let scale = 1;
    if (ga !== undefined) {
      const q = (G().t - ga) / 0.9;
      if (q < 1) scale = Math.max(0.05, U.easeOutBack(q)); else delete growAnim[k.id];
    }
    const sc = (k.origin ? 0.74 : 0.6) * scale;
    // 実のもとになる木は光る
    const hl = (hoverFruit && (() => { const f = s.fruits.find((x) => x.id === hoverFruit); return f && (f.a === k.id || f.b === k.id); })()) || hoverTree === k.id;
    if (hl) {
      ctx.save();
      const gl = ctx.createRadialGradient(p.x, p.y - 40, 4, p.x, p.y - 40, 60);
      gl.addColorStop(0, 'rgba(255,250,200,0.55)'); gl.addColorStop(1, 'rgba(255,250,200,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y - 40, 60, 0, TAU); ctx.fill();
      ctx.restore();
    }
    A.tree(ctx, k, p.x, p.y + 4, sc, { growth: g, t, alpha: alpha === undefined ? 1 : alpha });
    if (hl || (s.step === 'plant' && s.planted.some((x) => x.id === k.id))) {
      ctx.save();
      ctx.font = 'bold 12px "BIZ UDPGothic","Yu Gothic UI",sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,245,0.9)'; ctx.strokeText(k.name, p.x, p.y + 20);
      ctx.fillStyle = '#3f2f1f'; ctx.fillText(k.name, p.x, p.y + 20);
      ctx.restore();
    }
  }

  function fruitColors(f) {
    const c1 = D.TRAITS[f.traits[0]] ? D.TRAITS[f.traits[0]].col : '#ddd';
    const c2 = f.traits[1] && D.TRAITS[f.traits[1]] ? D.TRAITS[f.traits[1]].col : c1;
    return [c1, c2];
  }
  function drawFruit(ctx, s, f, p, t, hl, alpha) {
    const bob = Math.sin(t * 2 + p.x * 0.05) * 2;
    const r = hl ? 14 : 11;
    const [c1, c2] = fruitColors(f);
    ctx.save();
    if (alpha) ctx.globalAlpha = alpha;
    // 枝からぶらさがる
    ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 22 + bob); ctx.lineTo(p.x, p.y - r + bob); ctx.stroke();
    if (f.combo) {
      const gl = ctx.createRadialGradient(p.x, p.y + bob, 2, p.x, p.y + bob, r * 2.6);
      gl.addColorStop(0, 'rgba(255,250,190,0.8)'); gl.addColorStop(1, 'rgba(255,250,190,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y + bob, r * 2.6, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, r, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, r, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.strokeStyle = f.combo ? '#f1c540' : 'rgba(80,60,40,0.55)'; ctx.lineWidth = f.combo ? 2.2 : 1.2;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, r, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(p.x - r * 0.35, p.y + bob - r * 0.35, r * 0.25, r * 0.4, -0.5, 0, TAU); ctx.fill();
    // 特徴のしるし
    const icons = f.combo ? [f.combo] : f.traits;
    icons.forEach((ic, i) => A.drawIcon(ctx, ic, p.x + (icons.length === 1 ? 0 : (i ? 9 : -9)), p.y + bob - r - 13, hl ? 18 : 15));
    if (f.kind === 'keep' || ((f.kind === 'self' || f.kind === 'elder') && (f.pa === null || f.pa === undefined))) {
      ctx.font = '11px "BIZ UDPGothic","Yu Gothic UI",sans-serif'; ctx.textAlign = 'center';
      const ak = s.kids[f.a];
      if (ak) { ctx.fillStyle = '#5a3a28'; ctx.fillText(ak.name, p.x, p.y + bob + r + 13); }
    }
    ctx.restore();
  }

  function drawPlantPreview(ctx, s, t) {
    const it = s.pend[sel];
    const pv = E.previewPlant(s, it, hoverPlot);
    const p = HS.plotPos(hoverPlot);
    // 植える子の影
    const probe = it.kind === 'kid' ? s.kids[it.id] : { id: 'anc_' + it.trait, traits: [it.trait], looks: D.ANCIENT[it.trait].looks, ancient: true, name: '' };
    A.tree(ctx, probe, p.x, p.y + 4, 0.6, { growth: 0.55, t, alpha: 0.55 });
    if (!pv) return;
    if (pv.length && pv[0].self) {
      drawFruit(ctx, s, { traits: pv[0].traits, combo: pv[0].combo, kind: 'self', pa: hoverPlot }, { x: p.x, y: p.y - 92 }, t, true, 0.95);
      return;
    }
    for (const f of pv) {
      const q = HS.plotPos(f.plot);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,240,170,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -t * 10;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 30); ctx.lineTo(q.x, q.y - 30); ctx.stroke();
      ctx.restore();
      drawFruit(ctx, s, { traits: f.traits, combo: f.combo, kind: 'pair' }, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 62 }, t, true, 0.95);
    }
  }

  function drawFallen(ctx, s, t) {
    fallen = fallen.filter((x) => t - x.t0 < 1.2);
    for (const x of fallen) {
      const q = (t - x.t0) / 1.2;
      drawFruit(ctx, s, x.f, { x: x.p.x, y: x.p.y + q * q * 160 }, t, false, 1 - q);
    }
  }

  function drawKids(ctx, s, t) {
    kidPos = {};
    const ids = s.roster.slice();
    // 帰ってきて、まだ植えていない子
    const pend = s.pend.filter((p) => p.kind === 'kid').map((p) => p.id);
    const all = ids.concat(pend);
    const n = all.length;
    const gap = Math.min(92, 720 / Math.max(1, n));
    const x0 = HG.cx - gap * (n - 1) / 2;
    all.forEach((id, i) => {
      const k = s.kids[id];
      let x = x0 + i * gap, y = ROW_Y;
      const picked = party.indexOf(id) >= 0;
      const isPend = pend.indexOf(id) >= 0;
      if (picked) y -= 10;
      // 生まれたばかり
      const b = births.find((q) => q.id === id);
      let sc = 0.8, alpha = 1, hop = 0;
      if (b) {
        const q = (t - b.t0) / 0.9;
        if (q < 1) {
          const e = U.ease(q);
          x = U.lerp(b.from.x, x, e); y = U.lerp(b.from.y, y, e) - Math.sin(q * Math.PI) * 60;
          sc = 0.8 * Math.max(0.2, q); hop = 0.5;
        } else births.splice(births.indexOf(b), 1);
      }
      kidPos[id] = { x, y };
      if (picked) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,245,200,0.6)';
        ctx.beginPath(); ctx.ellipse(x, y + 2, 24, 8, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(240,190,80,0.95)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y + 2, 24, 8, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      if (isPend) alpha = 0.92;
      A.kid(ctx, k, x, y, sc, { t, phase: i * 1.3, hop, alpha, face: x < HG.cx ? 1 : -1 });
      const showName = true;
      if (showName) {
        ctx.save();
        ctx.font = (picked ? 'bold ' : '') + '12px "BIZ UDPGothic","Yu Gothic UI",sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,253,240,0.92)';
        ctx.strokeText(k.name, x, y + 18); ctx.fillStyle = picked ? '#7a4a10' : '#3f2f1f'; ctx.fillText(k.name, x, y + 18);
        // 特徴のしるし
        const ic = k.traits.slice(); const c = E.combo(k); if (c) ic.push(c);
        ic.forEach((tr, j) => A.drawIcon(ctx, tr, x + (j - (ic.length - 1) / 2) * 15, y + 32, 13));
        ctx.restore();
      }
    });
  }

  function drawAmbient(ctx, t) {
    for (const a of ambient) {
      const x = a.x + Math.sin(t * a.sp + a.ph) * 30, y = a.y + Math.cos(t * a.sp * 0.7 + a.ph) * 14;
      ctx.fillStyle = 'rgba(255,250,215,' + (0.35 + Math.sin(t * 2 + a.ph) * 0.25) + ')';
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill();
    }
  }

  // テスト用
  HS.debug = function () {
    return { sel, hoverPlot, hoverFruit, hoverKid, party: party.slice(), kidPos: JSON.parse(JSON.stringify(kidPos)) };
  };
  HS.fruitPos = fruitPos;
  HS.setParty = function (ids) { party = ids.slice(0, 3); renderPanel(); };
})(typeof window !== 'undefined' ? window : globalThis);

// ふみあと崖町 ― 出来事・想像（目線モード）・発見・夜市の灯（DOMに依存しない）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World;
  const { idx } = Wd;
  const W = D.W, N = D.W * D.H;
  const CN = (c) => D.COMS[c].name;
  const xy = (i) => [i % W, (i / W) | 0];
  const SIM = () => FM.Sim;

  // ---------------- 出来事（思い出帳・知らせ） ----------------
  let evId = 1;
  function event(S, text, kind, cell, o) {
    o = o || {};
    const e = { id: S.book.length + 1, day: SIM().dayOf(S), hour: SIM().hourOf(S), text, kind, cell: cell === undefined ? -1 : cell, big: !!o.big, who: o.who, title: o.title || '', thumb: null };
    if (!o.noBook) S.book.push(e);
    S.feed.push({ id: evId++, text, kind, cell: e.cell, big: !!o.big, title: o.title || '', who: o.who, t: 0, gain: o.gain || 0 });
    if (S.feed.length > 40) S.feed.splice(0, S.feed.length - 40);
    return e;
  }
  function note(S, text, kind, cell, o) { return event(S, text, kind || 'note', cell, Object.assign({ noBook: true }, o || {})); }

  // ---------------- 発見（施設の相互作用） ----------------
  const DISC = {
    warmrack: { name: '温風の干し場', text: '火の煙と熱が干し場に届いた。刈った蔦がふっくら早く乾く！（干し場の仕事が2倍）' },
    grill: { name: '炭火焼き', text: '魚市場のとなりで火がおきている。炭火焼きの匂いに、夕方みんなが集まってくる！' },
    cozyhouse: { name: 'ぽかぽかの家', text: '煙の通り道にある家。火使いにとっては、これ以上ないほどあたたかいらしい。' },
    smokyhouse: { name: 'けむい家', text: '煙の真上の家で、住人がけほけほ咳をしている……。火使いなら平気なのに。' },
    calmbee: { name: 'おとなしい蜂', text: '煙を浴びた巣箱の蜂がおとなしくなった。蜜がたくさん採れる！' },
    flour: { name: '粉ひきとパン', text: '風車の粉が、すぐ近くのパン窯へ。焼きたての匂いが崖をのぼっていく。' },
    honeyflower: { name: '花と蜜', text: '花壇のそばの工房。蜂たちが花をめぐり、蜜が増えた。' },
    viewbench: { name: '眺めのベンチ', text: '海の見える縁のベンチ。お年寄りが腰をおろして、いつまでも水平線を眺めている。' },
    hammerkids: { name: '槌音の見物', text: 'カン、カン。槌の音に誘われて、子どもたちが見物に来た。' },
    lampway: { name: '灯りの夜道', text: '街灯に照らされた道を、夜でも人が歩いていく。' },
    flags: { name: '色とりどりの旗', text: '機織り小屋と染め場がそろって、町に色とりどりの旗が渡された！' },
    tavernsong: { name: '酒場の歌', text: '三つの一族が酒場にそろった。だれかが歌い出し、みんなが踊り出す。' },
  };
  function discover(S, key, cell, a) {
    if (S.discover[key]) return false;
    S.discover[key] = { day: SIM().dayOf(S), by: a ? a.id : null };
    const d = DISC[key];
    event(S, d.text, 'disc', cell, { big: true, title: '発見：' + d.name, who: a ? a.id : undefined, gain: 5 });
    SIM().gain(S, 5, cell, 'disc', '発見：' + d.name);
    return true;
  }
  function checkTavern(S, b) {
    const coms = new Set();
    for (const a of S.agents) if (a.act && a.act.bld === b.id && a.act.phase === 'do') coms.add(a.com);
    if (coms.size >= 3) discover(S, 'tavernsong', SIM().bSpot(b));
  }

  // ---------------- 出会い ----------------
  const UNLOCK_BY_PAIR = { fire_fish: 'fish_fire', fire_vine: 'fire_vine', fish_vine: 'fish_vine' };
  function unlock(S, uid) {
    if (S.unlockDone[uid]) return;
    S.unlockDone[uid] = SIM().dayOf(S);
    const u = D.UNLOCKS[uid];
    const names = [];
    for (const it of u.items) {
      if (it === 'longbridge') { S.w.longBridge = true; names.push('長い吊り橋'); continue; }
      S.unlocked[it] = true;
      names.push((D.B[it] || D.R[it]).name);
    }
    event(S, u.text, 'unlock', -1, { big: true, title: '新しい建て方：' + names.join('・') });
  }
  function onMeet(S, a, b) {
    const key = a.com < b.com ? a.com + '_' + b.com : b.com + '_' + a.com;
    if (!S.met[key]) {
      S.met[key] = { day: SIM().dayOf(S), a: a.id, b: b.id };
      event(S, a.name + '（' + CN(a.com) + '）と' + b.name + '（' + CN(b.com) + '）が、はじめて言葉をかわした。', 'firstmeet', a.cell, { big: true, title: 'はじめての出会い：' + CN(a.com) + ' × ' + CN(b.com), who: a.id, gain: 6 });
      SIM().gain(S, 6, a.cell, 'meet', CN(a.com) + 'と' + CN(b.com) + 'の出会い');
      if (a.com === 'fire' || b.com === 'fire') unlock(S, 'dig');
      if (UNLOCK_BY_PAIR[key]) unlock(S, UNLOCK_BY_PAIR[key]);
      if (a.com === 'bee' || b.com === 'bee') { S.beeKnown = true; unlock(S, 'bee'); }
      let pairs = 0;
      for (const k of ['fire_fish', 'fire_vine', 'fish_vine']) if (S.met[k]) pairs++;
      if (pairs >= 2) unlock(S, 'tavern');
      S.lanternDirty = true;
      if (!S.flags.hintLantern) { S.flags.hintLantern = 1; setHint(S, 'lantern'); }
    } else {
      if ((a.acq[b.id] || 0) === 1) note(S, a.name + 'と' + b.name + 'が出会った。', 'meet', a.cell, { who: a.id });
      if ((a.acq[b.id] || 0) === 3) event(S, a.name + 'と' + b.name + 'は、すっかり仲よしになった。', 'friend', a.cell, { who: a.id });
    }
  }

  function onNewZone(S, a, z) {
    const key = 'zone_' + a.com + '_' + z;
    if (S.flags[key]) return;
    S.flags[key] = 1;
    const own = { fish: '浜辺', fire: '坑道', vine: '蔦編みの森', bee: '裂け谷' };
    if (z === '風見の広場' && a.com !== 'vine') event(S, a.name + 'が、' + CN(a.com) + 'としてはじめて崖の上の広場に立った。', 'zone', a.cell, { who: a.id, big: true, title: '崖の上へ' });
    else if (Object.values(own).includes(z) && own[a.com] !== z) event(S, a.name + 'が、はじめて' + z + 'へやってきた。', 'zone', a.cell, { who: a.id });
  }
  function onVisit(S, a, com) { a.visited = a.visited || {}; a.visited[com] = 1; }

  function onTrade(S, a, g, b, hub) {
    const key = 'trade_' + g + '_' + a.com;
    if (S.flags[key]) return;
    S.flags[key] = 1;
    const place = b ? D.B[b.type].name : (hub ? (S.w.spots.find(s => s.id === hub) || {}).label : '');
    event(S, a.name + 'が' + place + 'で' + D.GOODS[g].name + 'を手に入れた。' + CN(a.com) + 'と' + CN(D.GOODS[g].needCom || a.com) + 'の、はじめての商い。', 'trade', a.cell, { who: a.id });
  }

  function onArrive(S, a, act) {
    if (act.type === 'play' && act.label === '谷の向こうをのぞく' && !S.beeSeen && a.com === 'vine' && S.time >= 30) {
      S.beeSeen = true;
      event(S, a.name + 'が裂け谷のふちから向こう岸をのぞいている。谷の向こうの岩壁に、だれかが暮らしているらしい……。', 'zone', a.cell, { big: true, title: '谷の向こう', who: a.id });
    }
  }

  function firstCraft(S, b, a) {
    const t = { forge: 'カン、カン――鍛冶場に火が入った。' + a.name + 'が槌をふるっている。', kiln: 'ガラス窯に火が入った。' + a.name + 'が赤いガラスを吹いている。', market: '魚市場が開いた。' + a.name + 'が今朝の魚を並べている。', smoke: '燻製小屋から、いい匂いの煙が昇りはじめた。', loom: '機織り小屋で、' + a.name + 'が最初の布を織りあげた。', dye: '染め場の布が、海風に色をなびかせている。', wax: '蜜蝋工房に甘い匂いがただよう。', mill: '風車の羽根が、ゆっくり回りはじめた。', bakery: 'パン窯から焼きたての匂い！', rack: '干し場に、刈ったばかりの蔦がずらりと並んだ。', tavern: '酒場に灯りがともった。' };
    if (t[b.type]) event(S, t[b.type], 'craft', SIM().bSpot(b), { who: a.id, big: !!D.B[b.type].special, title: D.B[b.type].special ? CN(D.B[b.type].special) + 'の自慢の店' : '' });
    if (b.type === 'mill') unlock(S, 'mill');
    S.lanternDirty = true;
  }
  function onJob(S, a, s, from) {
    note(S, a.name + 'が' + (from ? D.B[from.type].name + 'から' + D.B[s.type].name + 'へ移って、' : D.B[s.type].name + 'で') + '働きはじめた。', 'job', SIM().bSpot(s), { who: a.id });
  }
  function onJobless(S, s) {
    note(S, D.B[s.type].name + 'は、つぎの働き手が見つかるまでお休み。', 'job', SIM().bSpot(s));
  }

  function onBuild(S, s, moved) {
    if (moved) return;
    if (!S.flags.built) {
      S.flags.built = 1;
      event(S, '風の大工が、崖町ではじめての' + structName(s) + 'を建てた。', 'build', structCell(s), { title: 'はじめての建設' });
    }
    if (s.kind !== 'building' && s.kind !== 'dig' && S.hint && S.hint.id === 'build') setHint(S, 'watch');
    if (s.kind === 'building' && s.type === 'house' && !s.com) note(S, 'この家には、まだどの一族も通ってこられないようです。', 'warn', structCell(s));
  }
  function structName(s) {
    if (s.kind === 'building') return D.B[s.type].name;
    if (s.kind === 'dig') return 'トンネル';
    if (s.kind === 'plat') return s.span === 'bridge' ? '橋' : 'テラス';
    return D.R[s.kind].name;
  }
  function structCell(s) {
    if (s.kind === 'building') return idx(s.x + (s.w >> 1), s.y + s.h - 1);
    const c = s.cells[Math.floor(s.cells.length / 2)];
    return idx(c[0], c[1]);
  }
  function onWorldChange(S) { S.lanternDirty = true; S.dreamCheckAll = true; }

  // ---------------- 夜市の灯 ----------------
  function specialOf(c) { return Object.keys(D.B).filter(k => D.B[k].special === c); }
  function updateLanterns(S) {
    const w = S.w;
    const plaza = idx(D.PLAZA[0], D.PLAZA[1]);
    for (const c of SIM().COM_KEYS) {
      const L = S.lantern[c];
      if (c === 'bee' && !S.beeKnown) continue;
      const r = Wd.search(w, SIM().comHub(c), Wd.PROF.elder, { goal: plaza, noPath: true });
      L.road = !!r;
      L.roadCost = r ? r.cost : null;
      const others = (c === 'bee') ? ['fish', 'fire', 'vine'] : D.MAIN_COMS.filter(o => o !== c);
      const metN = others.filter(o => SIM().metComs(S, c, o)).length;
      L.metN = metN;
      // 縁：ほかの一族それぞれに「仲よし」（3回以上会った相手）がいる
      const fr = {};
      for (const a of S.agents) {
        if (a.com !== c) continue;
        for (const id in a.acq) { if (a.acq[id] < 3) continue; const b = SIM().agentById(S, id); if (b && b.com !== c) fr[b.com] = 1; }
      }
      L.friends = others.filter(o => fr[o]);
      L.bond = c === 'bee' ? L.friends.length >= 1 : L.friends.length >= others.length;
      // 品：自慢の工房の品が、ほかの一族に売れた
      const sp = SIM().buildings(S, s => D.B[s.type].special === c);
      L.hasShop = sp.length > 0;
      L.sales = sp.reduce((n, s) => n + (s.sales || 0), 0);
      L.goods = sp.some(s => s.cycles > 0) && L.sales >= 2;
      const lit = L.road && L.bond && L.goods;
      if (lit && !L.lit) {
        L.lit = true;
        if (!L.paid) {
          L.paid = 1;
          event(S, CN(c) + 'の灯がともった。' + { fish: '漁師たちも、お年寄りまで崖の上へのぼって来られる。', fire: '火使いたちが、空の下の広場へ歩いて来られる。', vine: '蔦編みたちの自慢の品が、夜市を待っている。', bee: '蜂飼いたちも、夜市に蜜を持ってこられる。' }[c], 'lantern', idx(D.PLAZA[0], D.PLAZA[1]), { big: true, title: '夜市の灯：' + CN(c), gain: 12 });
          SIM().gain(S, 12, idx(D.PLAZA[0], 24), 'lantern', CN(c) + 'の灯');
        } else note(S, CN(c) + 'の灯が、ふたたびともった。', 'lantern', idx(D.PLAZA[0], D.PLAZA[1]));
        unlock(S, 'stall');
      } else if (!lit && L.lit && S.market.state === 'none') {
        L.lit = false;
        note(S, CN(c) + 'の灯が消えてしまった。' + (!L.road ? '広場への道が途切れたようだ。' : ''), 'warn', -1);
      }
    }
    const allLit = D.MAIN_COMS.every(c => S.lantern[c].lit);
    if (allLit && S.market.state === 'none') {
      const h = SIM().hourOf(S), d = SIM().dayOf(S);
      S.market = { state: 'prep', day: h < 15 ? d : d + 1, bees: !!S.lantern.bee.lit };
      event(S, '三つの一族の灯がそろった！ ' + (S.market.day === d ? '今日' : 'あした') + 'の夕方、崖の上の風見の広場で、はじめての夜市がひらかれる。', 'market', idx(D.PLAZA[0], D.PLAZA[1]), { big: true, title: '夜市の準備がととのった' });
    }
  }

  function marketTick(S) {
    const mk = S.market;
    const h = SIM().hourOf(S), d = SIM().dayOf(S);
    if (mk.state === 'prep' && d >= mk.day && h >= 18 && h < 23) {
      mk.state = 'on'; mk.start = S.time; mk.count = (mk.count || 0) + 1;
      mk.bees = !!S.lantern.bee.lit;
      for (const a of S.agents) { if (a.act && a.act.type !== 'market') { a.act = null; a.path = null; a.hidden = false; a.carry = null; } }
      event(S, mk.count === 1 ? '崖の上に灯りがともる。はじめての夜市のはじまり！' : '今夜も夜市がひらかれた。', 'market', idx(D.PLAZA[0], D.PLAZA[1]), { big: true, title: mk.count === 1 ? 'はじめての夜市' : '夜市' });
    }
    if (mk.state === 'on' && (h >= 23.4 || h < 6)) {
      mk.state = 'done';
      mk.next = d + 3;
      if (mk.count === 1) S.flags.ending = 1;
      for (const a of S.agents) { if (a.act && a.act.type === 'market') { a.act = null; a.path = null; } }
    }
    if (mk.state === 'done' && d >= mk.next && h < 15) {
      mk.state = 'prep'; mk.day = d;
      note(S, '今日の夕方も、崖の上で夜市がひらかれる。', 'market', idx(D.PLAZA[0], D.PLAZA[1]));
    }
  }

  // ---------------- ふみあとの札 ----------------
  function dawnMarkers(S) {
    const tr = S.tr, w = S.w;
    const seen = new Uint8Array(N);
    const found = [];
    for (let i = 0; i < N; i++) {
      if (seen[i] || tr.day[i] < 2) continue;
      // 塊を集める
      const q = [i]; seen[i] = 1;
      const cells = [];
      let sum = 0;
      while (q.length) {
        const c = q.pop();
        cells.push(c); sum += tr.day[c];
        const x = c % W, y = (c / W) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= D.H) continue;
          const n = idx(nx, ny);
          if (!seen[n] && tr.day[n] >= 2) { seen[n] = 1; q.push(n); }
        }
      }
      if (cells.length >= 5 && sum >= 14) found.push({ cells, sum });
    }
    found.sort((a, b) => b.sum - a.sum);
    // 既存の札の更新・解消
    for (const m of S.markers) {
      if (m.done) continue;
      let avg = 0;
      for (const c of m.cells) avg += tr.climb[c];
      avg /= m.cells.length;
      let today = 0;
      for (const c of m.cells) today += tr.day[c];
      m.today = today;
      if (SIM().dayOf(S) - m.day >= 1 && today < 2) {
        m.done = SIM().dayOf(S);
        event(S, 'あの崖を、きのうはだれもよじ登らなかった。ふみあとが少しずつ消えていく。' + (m.byText ? '（' + m.byText + '）' : ''), 'trailgone', m.cell, { title: 'ふみあとが消えていく' });
      }
    }
    S.markers = S.markers.filter(m => !m.done || SIM().dayOf(S) - m.done < 2);
    let made = 0;
    for (const f of found) {
      if (made >= 3) break;
      const overlap = S.markers.find(m => !m.done && m.cells.some(c => f.cells.includes(c)));
      // 目的の集計
      const pc = {};
      for (const c of f.cells) {
        const o = S.purpose.get(c);
        if (!o) continue;
        for (const k in o) pc[k] = (pc[k] || 0) + o[k];
      }
      const keys = Object.keys(pc).sort((a, b) => pc[b] - pc[a]);
      const coms = {};
      for (const k of keys) { const [c] = k.split('|'); coms[c] = (coms[c] || 0) + pc[k]; }
      const comTop = Object.keys(coms).sort((a, b) => coms[b] - coms[a]);
      const purposes = keys.slice(0, 3).map(k => ({ com: k.split('|')[0], p: k.split('|')[1], n: pc[k] }));
      let top = f.cells[0];
      for (const c of f.cells) if (((c / W) | 0) < ((top / W) | 0)) top = c;
      const cnt = Math.round(f.sum / Math.max(4, f.cells.length * 0.6));
      if (overlap) { overlap.purposes = purposes; overlap.count = cnt; overlap.day2 = SIM().dayOf(S); continue; }
      const m = { id: 'm' + (S.markerId = (S.markerId || 0) + 1), cell: top, cells: f.cells, day: SIM().dayOf(S), purposes, coms: comTop, count: cnt, byText: comTop.map(CN).join('と') + 'の人たち' };
      S.markers.push(m);
      made++;
      const p0 = purposes[0];
      event(S, '新しいふみあと：' + (p0 ? CN(p0.com) + 'の人たちが「' + p0.p + '」と、' : '') + 'きのう何度もここをよじ登っていった。', 'trail', top, { big: !S.flags.firstTrail, title: '新しいふみあと' });
      if (!S.flags.firstTrail) { S.flags.firstTrail = 1; setHint(S, 'trail', top); }
    }
  }

  // ---------------- 新しい住民 ----------------
  // 一族ごとの、町への入り口（はじめの地形で、地面の上のマス）
  const ENTRY = { fish: [5, 98], fire: [130, 83], vine: [110, 25], bee: [198, 25] };
  // 引っ越してきた人が最初に立つマス。入り口が建物や掘った跡でふさがっていれば、近くの足場。
  // そこから家まで歩いて行けない人（はしごを使えないお年寄りなど）は、家の前から暮らしはじめる
  function entryCell(S, a) {
    const e = ENTRY[a.com], home = SIM().homeCell(S, a);
    const c = Wd.passAt(S.w, e[0], e[1]) && (S.w.F[idx(e[0], e[1])] & Wd.STAND) ? idx(e[0], e[1]) : Wd.snapNode(S.w, e[0], e[1], a.prof);
    return c >= 0 && Wd.findPath(S.w, c, home, a.prof) ? c : home;
  }
  function dawnNewcomers(S) {
    if (SIM().dayOf(S) < 2) return;
    if (S.agents.length >= 44) return;
    const order = U.shuffle(S.rng, ['fish', 'fire', 'vine', 'bee']);
    let made = 0;
    for (const c of order) {
      if (c === 'bee' && !S.beeKnown) continue;
      if (made >= 2) break;
      const hs = SIM().buildings(S, s => s.type === 'house' && s.com === c && !s.nature && s.residents.length < D.B.house.cap);
      if (!hs.length) continue;
      const mates = S.agents.filter(a => a.com === c);
      const mood = mates.reduce((s, a) => s + a.mood, 0) / Math.max(1, mates.length);
      if (mood < 48) continue;
      const h = hs[0];
      const r = S.rng();
      const kids = h.residents.map(id => SIM().agentById(S, id)).filter(Boolean);
      const age = r < 0.62 ? 'adult' : r < 0.88 ? 'child' : 'elder';
      const sex = S.rng() < 0.5 ? 'm' : 'f';
      const pool = D.NAMES[c][sex].filter(n => !S.agents.some(a => a.name === n));
      if (!pool.length) continue;
      const name = U.pick(S.rng, pool);
      const a = SIM().spawnAgent(S, { name, com: c, age, sex, traits: [U.pick(S.rng, D.TRAITS)], courage: age === 'child' ? 12 + Math.floor(S.rng() * 6) : undefined, look: { skin: Math.floor(S.rng() * 4), hair: Math.floor(S.rng() * 7), beard: sex === 'm' && age !== 'child' && S.rng() < 0.4 ? 1 : 0, hat: S.rng() < 0.5 ? 1 : 0 }, newcomer: true }, h.id);
      h.residents.push(a.id);
      const at = entryCell(S, a);
      SIM().setCell(S, a, at);
      a.bubble = { icon: 'star', t: 0, dur: 3 };
      const how = { fish: '舟に乗って', fire: '坑道の奥の村から', vine: '風に乗って', bee: '東の野をこえて' }[c];
      event(S, how + '、' + CN(c) + 'の' + name + 'が引っ越してきた。新しい家に住むらしい。', 'arrive', at, { who: a.id, title: '新しい住民' });
      S.stats.arrivals++;
      SIM().gain(S, 4, at, 'arrive', name + 'の引っ越し');
      made++;
    }
  }

  function dawn(S) {
    const d = SIM().dayOf(S);
    note(S, d + '日目の朝。', 'day', -1);
    dawnMarkers(S);
    for (const s of SIM().buildings(S, s => s.type === 'house' && !s.nature && !s.residents.length)) SIM().assignHouse(S, s);
    dawnNewcomers(S);
    for (const a of S.agents) { if (!a.dream || a.dream.done) a.dream = null; }
    S.wantSave = true;
  }

  // ---------------- 想像（目線モード） ----------------
  // sketch: 描く絵の部品。test: 叶ったかどうかの判定
  // 道の絵は、いまの地形でそのとおりに架けられる形だけを描く（road の候補を、本物の建設の判定で確かめる）。
  // 長い道のりは、作り方を描かずに、行ってみたい先への矢印にする
  const P = (x, y) => idx(x, y);
  const ROAD = { stairs: 1, ladder: 1, lift: 1, bridge: 1, dig: 1 };
  const stair = (x0, y0, x1, y1) => ({ t: 'stairs', from: [x0, y0], to: [x1, y1] });
  const arrow = (from, to) => ({ t: 'path', from, to });
  function road(S, cands, from, to) {
    for (const c of cands) if (Wd.planSketch(S.w, c).ok) return c;
    return [arrow(from, to)];
  }
  const VALLEY = [{ t: 'bridge', x0: 158, x1: 165, y: 25 }];
  const SCRIPT = {
    piko: [
      (S, a) => ({ key: 'piko_up', kind: 'connect', text: 'あの上で、ちらちら光ってるのはなんだろう。だれかのおうちかな。のぼってみたいなあ……でも、ここから上はこわくて登れないや。', sketch: road(S, [[stair(55, 86, 49, 80), stair(49, 79, 57, 71)]], [56, 86], [58, 70]).concat([{ t: 'glow', at: [63, 69] }, { t: 'people', at: [61, 70], com: 'fire', n: 1 }]), focus: [56, 78], test: { t: 'reach', from: P(56, 86), to: P(59, 70) } }),
      (S, a) => SIM().metComs(S, 'fish', 'fire') ? ({ key: 'piko_top', kind: 'connect', text: '崖のてっぺんからは、どこまで海が見えるんだろう！ いつか、いちばん上までのぼってみたい。', sketch: [arrow([60, 70], [82, 25]), { t: 'people', at: [83, 25], com: 'fish', n: 1 }, { t: 'star', at: [80, 21] }], focus: [70, 50], test: { t: 'reach', from: P(30, 98), to: P(86, 25) } }) : null,
    ],
    ru: [
      (S, a) => ({ key: 'ru_altar', kind: 'build', text: '空の見えるこの岩棚で、炉の火をおまつりしたいな。火の祭壇があったら、みんなでここに来られるのに。', sketch: [{ t: 'bld', b: 'altar', site: siteNear(S, 'altar', 64, 56, 4) }], focus: [64, 54], test: { t: 'bld', types: ['altar'] } }),
      (S, a) => hasB(S, 'altar') ? ({ key: 'ru_forge', kind: 'build', text: 'あの上の岩棚に、煙突のある鍛冶場があったら……。槌の音が海までとどいて、夜は火の粉が崖を照らすんだ。', sketch: [{ t: 'bld', b: 'forge', site: siteNear(S, 'forge', 71, 46, 4) }, { t: 'sparks', at: [73, 42] }], focus: [70, 48], test: { t: 'bld', types: ['forge', 'kiln'] } }) : null,
      (S, a) => SIM().metComs(S, 'fish', 'fire') ? ({ key: 'ru_beach', kind: 'meet', text: '浜の子が言ってた「貝のアーチ」、見てみたいなあ。浜までおりる道があったらいいのに。', sketch: [{ t: 'path', from: [59, 70], to: [48, 98] }, { t: 'shell', at: [48, 96] }], focus: [52, 86], test: { t: 'reach', from: P(79, 70), to: P(48, 98) } }) : null,
    ],
    gram: [
      (S, a) => ({ key: 'gram_forge', kind: 'build', text: '炉の火は、ただ燃やしておくだけじゃもったいない。ここに鍛冶場があれば、道具も釣り針も打てるんだがな。', sketch: [{ t: 'bld', b: 'forge', site: siteNear(S, 'forge', 79, 70, 10) }], focus: [79, 66], test: { t: 'bld', types: ['forge', 'kiln'] } }),
    ],
    ilsa: [
      (S, a) => S.unlocked.dig ? ({ key: 'ilsa_tunnel', kind: 'connect', text: 'この崩れた古い坑道、掘りなおせば崖の上まで抜けられるはず。縦穴に滑車をつければ、オーベンじいさんだって空の下に出られる。', sketch: road(S, [[{ t: 'dig', x0: 85, y0: 32, x1: 86, y1: 61 }, { t: 'dig', x0: 85, y0: 26, x1: 85, y1: 31 }, stair(76, 70, 84, 62), { t: 'lift', x: 85, y0: 25, y1: 60 }]], [79, 70], [86, 25]).concat([{ t: 'star', at: [85, 21] }]), focus: [85, 45], test: { t: 'reach', from: P(79, 70), to: P(86, 25) } }) : null,
    ],
    thomas: [
      (S, a) => ({ key: 'thomas_market', kind: 'build', text: '浜で獲れた魚を、もっといろんな人に食べてもらいたい。魚市場があれば、遠くからでも買いに来てくれるだろう。', sketch: [{ t: 'bld', b: 'market', site: siteNear(S, 'market', 43, 98, 8) }], focus: [43, 95], test: { t: 'bld', types: ['market', 'smoke'] } }),
      (S, a) => {
        const f = SIM().buildings(S, s => s.type === 'forge')[0];
        if (!f || !SIM().metComs(S, 'fish', 'fire')) return null;
        return { key: 'thomas_hooks', kind: 'connect', text: '釣り針を買いに行くたびに、この崖をよじ登るのはこたえるな……。' + (S.unlocked.lift ? '滑車でもあればなあ。' : '楽にのぼれる道があればなあ。'), sketch: hookRoad(S, a, f).concat([{ t: 'hook', at: [f.x + 1, f.y] }]), focus: [55, 80], test: { t: 'reach', from: P(30, 98), to: SIM().bSpot(f), maxClimb: 2 } };
      },
    ],
    nelly: [
      (S, a) => S.unlocked.tavern ? ({ key: 'nelly_tavern', kind: 'build', text: '夕方、一族なんて関係なく、みんなで歌える場所があったらいいのに。', sketch: [{ t: 'bld', b: 'tavern', site: siteNear(S, 'tavern', 40, 98, 14) }, { t: 'note', at: [40, 93] }], focus: [40, 95], test: { t: 'bld', types: ['tavern'] } })
        : ({ key: 'nelly_lamp', kind: 'place', text: '浜の夜はまっ暗。子どもたちが帰ってくる道に、灯りがひとつあったら安心なんだけど。', sketch: [{ t: 'bld', b: 'lamp', site: siteNear(S, 'lamp', 50, 98, 6) }], focus: [50, 95], test: { t: 'near', types: ['lamp'], at: P(50, 98), r: 14 } }),
    ],
    bobbin: [
      (S, a) => ({ key: 'bobbin_top', kind: 'connect', text: 'わしももう足が弱って、岩はのぼれん。じゃが死ぬまでに一度、崖のてっぺんから海を見てみたいもんじゃ。', sketch: [arrow([40, 98], [82, 25]), { t: 'people', at: [83, 25], com: 'fish', n: 1 }, { t: 'star', at: [80, 21] }], focus: [62, 62], test: { t: 'reach', from: P(30, 98), to: P(86, 25), elder: 1 } }),
    ],
    oben: [
      (S, a) => ({ key: 'oben_sky', kind: 'connect', text: 'もう一度、空の下で火を囲みたいのう。はしごも岩のぼりも、もうこの足では無理じゃがな。', sketch: road(S, [[stair(61, 70, 55, 64), stair(55, 63, 61, 57)]], [62, 70], [64, 56]).concat([{ t: 'flame', at: [65, 55] }, { t: 'star', at: [66, 51] }]), focus: [61, 62], test: { t: 'reach', from: P(79, 70), to: P(64, 56), elder: 1 } }),
      (S, a) => ({ key: 'oben_plaza', kind: 'connect', text: '崖の上の広場で夜市をやるんじゃと？ わしも歩いて行けたらのう。', sketch: [arrow([62, 70], [79, 25]), { t: 'stalls', x0: 80, x1: 92, y: 25 }], focus: [72, 40], test: { t: 'reach', from: P(79, 70), to: P(86, 25), elder: 1 } }),
    ],
    silva: [
      (S, a) => ({ key: 'silva_market', kind: 'market', text: 'この広場で、いつか夜市を開けたら……。浜の人も、地の底の人も、みんなが歩いて来られる道さえあれば。', sketch: [{ t: 'stalls', x0: 79, x1: 93, y: 25 }], focus: [86, 22], test: { t: 'market' } }),
    ],
    jorun: [
      (S, a) => hasWarmTop(S) ? ({ key: 'jorun_warm', kind: 'synergy', text: '下から昇ってくるこの温かい煙……ここに干し場を置いたら、蔦があっという間に乾きそうだ。', sketch: [{ t: 'bld', b: 'rack', site: warmSite(S) }, { t: 'steam', at: warmSiteXY(S) }], focus: warmSiteXY(S), test: { t: 'disc', key: 'warmrack' } }) :
        ({ key: 'jorun_rack', kind: 'build', text: '崖で刈った蔦を、すぐ干せる場所がほしいな。海風のよく通るところがいい。', sketch: [{ t: 'bld', b: 'rack', site: siteNear(S, 'rack', 79, 25, 6) }], focus: [79, 23], test: { t: 'bld', types: ['rack'] } }),
      (S, a) => hasWarmTop(S) && !S.discover.warmrack ? ({ key: 'jorun_warm2', kind: 'synergy', text: '下から昇ってくるこの温かい煙……干し場を煙の通り道に置いたら、蔦があっという間に乾きそうだ。', sketch: [{ t: 'bld', b: 'rack', site: warmSite(S) }, { t: 'steam', at: warmSiteXY(S) }], focus: warmSiteXY(S), test: { t: 'disc', key: 'warmrack' } }) : null,
    ],
    elda: [
      (S, a) => ({ key: 'elda_bench', kind: 'place', text: '広場の縁にベンチがあれば、日がな一日、海を眺めていられるのにねえ。', sketch: [{ t: 'bld', b: 'bench', site: siteNear(S, 'bench', 77, 25, 3) }], focus: [77, 23], test: { t: 'disc', key: 'viewbench' } }),
    ],
    finn: [
      (S, a) => ({ key: 'finn_bees', kind: 'connect', text: '谷の向こうで、ぶんぶん飛んでるのは何だろう？ 橋があったら、ひとっ跳びなのに！', sketch: road(S, [VALLEY], [156, 25], [169, 40]).concat([{ t: 'bee', at: [170, 36] }]), focus: [162, 28], test: { t: 'reach', from: P(150, 25), to: P(170, 40) } }),
    ],
    hanika: [
      (S, a) => ({ key: 'hanika_flowers', kind: 'place', text: '巣箱のまわりに、もっと花があったらいいのに。蜂たちがきっと喜ぶわ。', sketch: [{ t: 'bld', b: 'flower', site: siteNear(S, 'flower', 184, 25, 6) }], focus: [184, 23], test: { t: 'near', types: ['flower'], at: P(184, 25), r: 10 } }),
      (S, a) => S.unlocked.mill ? ({ key: 'hanika_mill', kind: 'build', text: 'あの古い風車がまた回ったら……。粉をひいて、蜂蜜のパンが焼けるのに。', sketch: [{ t: 'bld', b: 'mill', site: siteNear(S, 'mill', 186, 25, 6) }], focus: [186, 22], test: { t: 'bld', types: ['mill'] } }) : null,
    ],
    bald: [
      (S, a) => ({ key: 'bald_up', kind: 'connect', text: 'わしも、もう一度野原の花を見たい……。じゃが、このはしごはもう無理じゃ。', sketch: road(S, [[stair(165, 52, 159, 46), stair(159, 45, 165, 39), stair(165, 38, 159, 32), stair(159, 31, 165, 25)]], [167, 52], [178, 25]).concat([{ t: 'flower', at: [180, 24] }]), focus: [164, 40], test: { t: 'reach', from: P(170, 52), to: P(180, 25), elder: 1 } }),
    ],
    pom: [
      (S, a) => ({ key: 'pom_bridge', kind: 'connect', text: '谷の向こうの森に、同じくらいの子がいるの！ いっしょに遊びたいなあ。', sketch: road(S, [VALLEY], [169, 40], [152, 25]).concat([{ t: 'people', at: [150, 25], com: 'vine', n: 1 }]), focus: [160, 26], test: { t: 'reach', from: P(170, 40), to: P(140, 25) } }),
    ],
  };

  // トマス：浜から鍛冶場まで。浜から坑道までの道がまだなければその絵、坑道から先がまだなら矢印
  function hookRoad(S, a, f) {
    const spot = SIM().bSpot(f), ok = (from, to) => testDream(S, a, { test: { t: 'reach', from, to, maxClimb: 2 } });
    let out = [];
    if (!ok(P(30, 98), P(59, 70))) {
      const stairs = [stair(30, 98, 57, 71)], lifts = [{ t: 'lift', x: 54, y0: 86, y1: 98 }, { t: 'lift', x: 57, y0: 70, y1: 85 }];
      out = road(S, S.unlocked.lift ? [lifts, stairs] : [stairs], [44, 98], [58, 70]);
    }
    if (!ok(P(59, 70), spot)) out = out.concat([arrow([60, 70], xy(spot))]);
    return out;
  }
  // よじ登っている岩場のそばに、上下がちゃんととどくはしごを描く。架けられる所がなければ矢印
  function climbRoad(S, a, test) {
    const [bx, by] = xy(test.from), [tx, ty] = xy(test.to), seen = {};
    const ya = Math.min(ty, by), yb = Math.max(ty, by);
    for (const x of [tx, bx, tx - 1, tx + 1, bx - 1, bx + 1, tx - 2, tx + 2]) {
      if (seen[x]) continue;
      seen[x] = 1;
      for (const [u, v] of [[ya, yb], [ya + 1, yb], [ya, yb - 1], [ya + 1, yb - 1]]) {
        const L = v > u && Wd.fitLadder(S.w, x, u, v);
        if (!L) continue;
        const sk = [{ t: 'ladder', x: L.x, y0: L.y0, y1: L.y1 }], w = Wd.worldWith(S.w, sk);
        if (w && testDream({ w }, a, { test })) return sk;
      }
    }
    return [arrow([bx, by], [tx, ty])];
  }
  // 目線をのぞくとき：町が変わって（または古い版のセーブで）道の絵が架けられない形になっていたら、いまの町に合わせて描き直す
  function freshRoad(S, a, d) {
    if (!d || d.done || d.muse || !(d.sketch || []).some(p => ROAD[p.t]) || Wd.planSketch(S.w, d.sketch).ok) return d;
    let n = null;
    if (d.key.indexOf('pain_') === 0) n = { sketch: climbRoad(S, a, d.test) };
    else for (const f of SCRIPT[a.id] || []) { const e = f(S, a); if (e && e.key === d.key) { n = e; break; } }
    if (n) { d.sketch = n.sketch; if (n.focus) d.focus = n.focus; }
    else d.sketch = [arrow(xy(d.test.from), xy(d.test.to))].concat(d.sketch.filter(p => !ROAD[p.t]));
    return d;
  }

  function siteNear(S, type, cx, cy, rad) {
    const s = Wd.findSite(S.w, type, cx, cy, rad);
    if (s) return { x: s.x, y: s.y };
    const def = D.B[type];
    return { x: cx - (def.w >> 1), y: cy - def.h + 1, guess: 1 };
  }
  function hasB(S, t) { return SIM().buildings(S, s => s.type === t).length > 0; }
  function hasWarmTop(S) {
    for (const p of S.w.plumes) if (p.src !== 'vent' && p.cells.length > 6) return true;
    return false;
  }
  function warmSiteXY(S) {
    for (const p of S.w.plumes) {
      if (p.src === 'vent') continue;
      // 煙の通り道のうち、建てられる場所
      for (const [x, y] of p.cells) {
        const s = Wd.findSite(S.w, 'rack', x, y, 2);
        if (s) return [s.x + 1, s.y + 1];
      }
      const last = p.cells[p.cells.length - 1];
      if (last) return last;
    }
    return [80, 24];
  }
  function warmSite(S) { const [x, y] = warmSiteXY(S); return { x: x - 1, y: y - 1 }; }

  // 誰にでも起きる想像
  function genericDream(S, a) {
    // 1. 毎日のよじ登り
    const recent = a.pain.filter(p => S.time - p.t < 48 && p.cells && p.cells.length >= 6);
    if (recent.length >= 2) {
      const p = recent[recent.length - 1];
      let top = p.cells[0], bot = p.cells[0];
      for (const c of p.cells) { if (((c / W) | 0) < ((top / W) | 0)) top = c; if (((c / W) | 0) > ((bot / W) | 0)) bot = c; }
      const [tx, ty] = xy(top), [bx, by] = xy(bot);
      if (!painDoneNear(a, tx, ty)) return painDream(S, a, p, top, bot, tx, ty, bx, by);
    }
    return genericDream2(S, a);
  }
  function painDoneNear(a, tx, ty) {
    for (const k of a.dreamsDone) {
      if (k.indexOf('pain_') !== 0) continue;
      const [px, py] = xy(+k.slice(5));
      if (Math.abs(px - tx) <= 4 && Math.abs(py - ty) <= 4) return true;
    }
    return false;
  }
  function painDream(S, a, p, top, bot, tx, ty, bx, by) {
    {
      const purpose = p.purpose || 'ここを通る';
      const texts = [
        '「' + purpose + '」行くたびに、ここをよじ登るのはひと苦労だ。階段か何か、あればなあ。',
        'この岩、もう何度のぼったかな。手がすべりそうで、ちょっとこわい。',
        '毎日この崖をのぼり下り……。荷物を持ったままだと、なおさらだよ。',
      ];
      return { key: 'pain_' + top, kind: 'connect', text: U.pick(S.rng, texts), sketch: climbRoad(S, a, { t: 'reach', from: bot, to: top, maxClimb: 2 }), focus: [(tx + bx) >> 1, (ty + by) >> 1], test: { t: 'reach', from: bot, to: top, maxClimb: 2 } };
    }
  }
  function genericDream2(S, a) {
    // 2. 行きたいのに行けない
    if (a.longing && S.time - a.longing.t < 48) {
      const L = a.longing;
      const [x, y] = xy(L.cell);
      const hc = SIM().homeCell(S, a);
      const [hx, hy] = xy(hc);
      return { key: 'long_' + L.g, kind: 'connect', text: L.label + 'がほしいけれど、売っている所までは遠すぎるか、道がない……。', sketch: [{ t: 'path', from: [hx, hy], to: [x, y] }, { t: 'good', g: L.g, at: [x, y - 2] }], focus: [(hx + x) >> 1, (hy + y) >> 1], test: { t: 'reach', from: hc, to: L.cell, maxCost: a.age === 'elder' ? 55 : 80, good: L.g } };
    }
    // 3. 一族の自慢の工房
    const spec = { fish: 'market', fire: 'forge', vine: 'loom', bee: 'wax' }[a.com];
    if (spec && S.unlocked[spec] && !SIM().buildings(S, s => D.B[s.type].special === a.com).length && a.age === 'adult') {
      const hub = D.COMS[a.com].hub;
      return { key: 'spec_' + a.com, kind: 'build', text: { fish: '魚市場があれば、獲った魚をほかの一族にも届けられるのに。', fire: '鍛冶場があれば、炉の火で道具を打てるのに。', vine: '機織り小屋があれば、縄も布も、もっとたくさん織れるのに。', bee: '蜜蝋工房があれば、蜂蜜も蝋燭もみんなに分けてあげられるのに。' }[a.com], sketch: [{ t: 'bld', b: spec, site: siteNear(S, spec, hub[0] + 6, hub[1], 10) }], focus: hub, test: { t: 'bld', types: specialOf(a.com) } };
    }
    // 4. 居心地
    const hc = SIM().homeCell(S, a);
    const [hx, hy] = xy(hc);
    if (a.age === 'child' && !SIM().buildings(S, s => s.type === 'swing').some(s => Math.abs(s.x - hx) < 20 && Math.abs(s.y - hy) < 8)) {
      return { key: 'swing_' + a.id, kind: 'place', text: 'このへんにブランコがあったら、毎日乗るのになあ！', sketch: [{ t: 'bld', b: 'swing', site: siteNear(S, 'swing', hx + 4, hy, 8) }], focus: [hx + 4, hy - 1], test: { t: 'near', types: ['swing'], at: hc, r: 20 } };
    }
    if (a.age === 'elder' && !S.discover.viewbench) {
      return { key: 'bench_' + a.id, kind: 'place', text: '海の見える所に腰かけて、のんびりしたいねえ。', sketch: [{ t: 'bld', b: 'bench', site: siteNear(S, 'bench', hx - 3, hy, 8) }], focus: [hx - 3, hy - 1], test: { t: 'near', types: ['bench'], at: hc, r: 16 } };
    }
    // 5. 友だちに会いに
    for (const id in a.acq) {
      const b = SIM().agentById(S, id);
      if (!b || b.com === a.com || a.acq[id] < 2) continue;
      if (a.visited && a.visited[b.com]) continue;
      const bh = SIM().homeCell(S, b);
      const [bx, by] = xy(bh);
      return { key: 'visit_' + b.com, kind: 'meet', text: b.name + 'の暮らしている所を、一度たずねてみたいな。', sketch: [{ t: 'path', from: [hx, hy], to: [bx, by] }, { t: 'people', at: [bx, by], com: b.com, n: 1 }], focus: [(hx + bx) >> 1, (hy + by) >> 1], test: { t: 'visit', com: b.com } };
    }
    return null;
  }

  // 何も望みがない時の、ちょっとした空想（依頼ではない）
  function musing(S, a) {
    const m = {
      fish: ['今夜は大きな魚が獲れる気がする。', '沖の向こうには、どんな島があるんだろう。'],
      fire: ['炉の火が、今日はとくにきれいだ。', '岩の奥で、何か光るものを見た気がする。'],
      vine: ['風の匂いが変わった。あしたは晴れるかな。', 'この蔦で、何を編もうかな。'],
      bee: ['蜂たちの羽音を聞いていると落ち着くわ。', '花の匂いがする。'],
    };
    const kid = ['雲の形がくじらみたい！', 'だれか遊ぼうよー。'];
    const arr = a.age === 'child' ? kid : m[a.com];
    const art = a.age === 'child' ? 'cloud' : { fish: 'fish', fire: 'flame', vine: 'leaf', bee: 'bee' }[a.com];
    const [x, y] = xy(a.cell >= 0 ? a.cell : SIM().homeCell(S, a));
    return { key: 'muse', kind: 'muse', text: U.pick(S.rng, arr), sketch: [{ t: art, at: [x + 3 * a.facing, y - 3] }], focus: [x, y - 1], test: null, muse: 1 };
  }

  function genDream(S, a) {
    const list = SCRIPT[a.id] || [];
    for (const f of list) {
      const d = f(S, a);
      if (!d) continue;
      if (a.dreamsDone.includes(d.key)) continue;
      if (testDream(S, a, d)) { a.dreamsDone.push(d.key); continue; }
      return d;
    }
    const g = genericDream(S, a);
    if (g && !a.dreamsDone.includes(g.key) && !testDream(S, a, g)) return g;
    return null;
  }

  function dreamFor(S, a) {
    if (a.dream && !a.dream.done) return freshRoad(S, a, a.dream);
    const d = genDream(S, a);
    if (d) { d.created = S.time; d.who = a.id; a.dream = d; return d; }
    if (!a.muse || S.time - a.muse.created > 6) { a.muse = musing(S, a); a.muse.created = S.time; }
    return a.muse;
  }

  function testDream(S, a, d) {
    const t = d.test;
    if (!t) return false;
    const w = S.w;
    const good = t.good || (t.t === 'reach' && d.key && d.key.indexOf('long_') === 0 ? d.key.slice(5) : null);
    if (good) return !!goodShopNear(S, a, t, good);
    if (t.t === 'reach') {
      const prof = t.elder ? Wd.PROF.elder : a.prof;
      const r = Wd.findPath(w, t.from, t.to, prof);
      if (!r) return false;
      if (t.maxCost && r.cost > t.maxCost) return false;
      if (t.maxClimb !== undefined) {
        let n = 0;
        for (const m of r.moves) if (Wd.CLIMBISH[m]) n++;
        if (n > t.maxClimb) return false;
      }
      return true;
    }
    if (t.t === 'bld') return SIM().buildings(S, s => t.types.includes(s.type)).length > 0;
    if (t.t === 'near') {
      const [x, y] = xy(t.at);
      return SIM().buildings(S, s => t.types.includes(s.type) && Math.abs(s.x - x) <= t.r && Math.abs(s.y - y) <= 6).length > 0;
    }
    if (t.t === 'disc') return !!S.discover[t.key];
    if (t.t === 'market') return S.market.state === 'on' || (S.market.count || 0) > 0;
    if (t.t === 'visit') return !!(a.visited && a.visited[t.com]);
    if (t.t === 'met') return SIM().metComs(S, a.com, t.com);
    return false;
  }

  // 品を売っている店（工房・一族の置き場）のうち、家から近い道で行けるもの
  function goodShopNear(S, a, t, g) {
    let best = null;
    for (const sh of SIM().shopsFor(S, g)) {
      const r = Wd.findPath(S.w, t.from, sh.cell, a.prof);
      if (r && r.cost <= (t.maxCost || 80) && (!best || r.cost < best.cost)) best = Object.assign({ cost: r.cost }, sh);
    }
    return best;
  }

  // 願いが叶ったときのひとこと
  const REACT = {
    piko: 'わあ、これでどこまでも行ける！', ru: 'ほんとうにできた……！ みんなに見せなきゃ。', gram: 'ふん、悪くない。いい仕事だ。',
    ilsa: 'これでみんなを空の下へ連れていける。', thomas: 'ありがたい。これで浜も、もっとにぎやかになる。', nelly: 'ふふ、今夜は歌いたい気分！',
    bobbin: '長生きはするもんじゃのう。', oben: 'ありがたいのう……この足でも行けるとは。', silva: 'ああ、よかった……本当によかった。',
    jorun: 'いい風だ。思ったとおりだ。', elda: 'まあまあ、うれしいこと。', finn: 'へへっ、いちばん乗りはおれだ！',
    hanika: 'あら、すてき。蜂たちも喜ぶわ。', bald: 'おお……また野原の花が見られるとは。', pom: 'わーい！ 早く遊びに行こう！',
  };
  function reactOf(a) { return REACT[a.id] || { child: 'やったあ！', adult: 'ありがとう！ 助かるよ。', elder: 'ありがたいことじゃ。' }[a.age] || 'ありがとう！'; }

  // 場所の呼び名（願いの文・知らせに使う。座標は出さない）
  const SPOT_NAME = {
    pier: '桟橋', pier2: '桟橋', boat: '舟着き場', nets: '網の干し場', fishhub: '浜の魚かご', campfire: '浜のたき火', lookout: '浜の上の岩棚',
    shore: '貝のアーチ', hearth: '坑道の炉', hearthS: '炉ばた', ore1: '鉱石の掘り場', ore2: '鉱石の掘り場', ore3: '下の坑道', ore4: '下の坑道',
    porch: '坑道の入口', sky: '空の見える岩棚', frame1: '蔦編みの森', frame2: '蔦編みの森', vinehub: '蔦編みの縄かけ', vines: '崖の蔦の茂み', vines2: '崖の蔦の茂み',
    treeS: '大樹の下', rim: '谷のふち', plazaStone: '風見の広場', hive1: '谷の巣箱', hive2: '野原の巣箱', hive3: '野原の巣箱', beehub: '蜂蜜の棚',
    beeS: '岩窟の居間', meadow: '東の野原',
  };
  const COM_HOME = { fish: '浜辺', fire: '坑道', vine: '蔦編みの森', bee: '裂け谷' };
  const COM_SOCIAL = { fish: '浜のたき火', fire: '炉ばた', vine: '大樹の下', bee: '岩窟の居間' };
  function placeName(S, cell) {
    const [x, y] = xy(cell);
    let best = null, bd = 4;
    for (const sp of S.w.spots) { const dd = Math.abs(sp.x - x) + Math.abs(sp.y - y); if (dd < bd) { bd = dd; best = sp; } }
    if (best) return SPOT_NAME[best.id] || best.label;
    for (const s of SIM().buildings(S, () => true)) if (x >= s.x - 1 && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.nature && s.type === 'house' ? '昔からの家' : D.B[s.type].name;
    return Wd.zoneAt(x, y) || '崖';
  }

  // 願いの中身（【願い】の短い条件と【お礼】）。表示のたびに作るので、古いセーブの願いにも出る
  const ELDER_NOTE = 'お年寄りは、はしごや岩のぼりを使えません。';
  const FREE = '（場所はどこでもかまいません）';
  const NOCLIMB = '（はしご・階段・橋・滑車は、よじ登りに入りません）';
  const GOALS = {
    piko_up: (a) => ['浜の上の岩棚から、坑道の入口まで、' + a.name + 'がのぼって行けるようにする', a.name + 'は、高い岩をよじ登るのがこわいようです。'],
    piko_top: (a) => ['浜から、崖のてっぺんの風見の広場まで、' + a.name + 'がのぼって行けるようにする'],
    ru_altar: () => ['火の祭壇を建てる' + FREE],
    ru_forge: () => ['鍛冶場かガラス窯を建てる' + FREE],
    ru_beach: (a) => ['坑道の炉から、浜の貝のアーチまで、' + a.name + 'が行けるようにする'],
    gram_forge: () => ['鍛冶場かガラス窯を建てる' + FREE],
    ilsa_tunnel: (a) => ['坑道の炉から、崖の上の風見の広場まで、' + a.name + 'が行けるようにする'],
    thomas_market: () => ['魚市場か燻製小屋を建てる' + FREE],
    thomas_hooks: () => ['浜から鍛冶場まで、岩をよじ登らずに行けるようにする' + NOCLIMB],
    nelly_tavern: () => ['酒場を建てる' + FREE],
    nelly_lamp: () => ['浜の東のほう（貝のアーチのあたり）に、街灯を置く'],
    bobbin_top: (a) => ['浜から、崖のてっぺんの風見の広場まで、' + a.name + 'が歩いて行けるようにする', ELDER_NOTE],
    oben_sky: (a) => ['坑道の炉から、空の見える岩棚まで、' + a.name + 'が歩いて行けるようにする', ELDER_NOTE],
    oben_plaza: (a) => ['坑道の炉から、崖の上の風見の広場まで、' + a.name + 'が歩いて行けるようにする', ELDER_NOTE],
    silva_market: () => ['崖の上の風見の広場で、夜市がひらかれる', '右上の〈夜市の灯〉が三つそろうと、夜市がひらかれます。'],
    jorun_warm: () => ['干し場を、下から昇ってくる温かい煙の通り道に置き、蔦を干してもらう', '煙の通り道は、火を使う建物の真上です（建物を選ぶとオレンジの点線で見えます）。'],
    jorun_warm2: () => ['干し場を、下から昇ってくる温かい煙の通り道に置き、蔦を干してもらう', '煙の通り道は、火を使う建物の真上です（建物を選ぶとオレンジの点線で見えます）。'],
    jorun_rack: () => ['干し場を建てる' + FREE],
    elda_bench: () => ['海側がひらけた高い所にベンチを置き、お年寄りに座りに来てもらう', 'ベンチを置くとき、眺めのよい場所なら案内に出ます。'],
    finn_bees: (a) => ['谷のふち（蔦編みの森の東）から、谷の向こうの岩窟の居間まで、' + a.name + 'が行けるようにする'],
    hanika_flowers: () => ['東の野原の巣箱のまわりに、花壇を置く'],
    hanika_mill: () => ['風車を建てる（風の強い高い場所に）'],
    bald_up: (a) => ['裂け谷の住まいから、上の東の野原まで、' + a.name + 'が歩いて行けるようにする', ELDER_NOTE],
    pom_bridge: (a) => ['谷の岩窟の居間から、谷の向こうの蔦編みの森（大樹の下）まで、' + a.name + 'が行けるようにする'],
  };
  function dreamGoal(S, a, d) {
    if (!d || d.muse || !d.test) return null;
    let g = null;
    const key = d.key || '';
    if (GOALS[key]) g = GOALS[key](a, d);
    else if (key.indexOf('pain_') === 0) g = [placeName(S, d.test.to) + 'のあたりで、' + a.name + 'がいつもよじ登っている岩場を、よじ登らずに上り下りできるようにする' + NOCLIMB];
    else if (key.indexOf('long_') === 0) { const gd = D.GOODS[key.slice(5)]; g = [(gd ? gd.name : '品') + 'を売っている所へ、' + a.name + 'が家から遠回りせずに行けるようにする（道をつなぐ・近くに店を建てる、どちらでもよい）']; }
    else if (key.indexOf('spec_') === 0) { const c = key.slice(5); g = [CN(c) + 'の自慢の工房（' + specialOf(c).map(k => D.B[k].name).join('か') + '）を、どこかに建てる']; }
    else if (key.indexOf('swing_') === 0) g = [a.name + 'の家の近くに、ブランコを置く'];
    else if (key.indexOf('bench_') === 0) g = [a.name + 'の家の近くに、ベンチを置く'];
    else if (key.indexOf('visit_') === 0) { const c = key.slice(6); g = [a.name + 'が、' + CN(c) + 'の集まり場所（' + COM_SOCIAL[c] + '）を、じっさいにたずねる', '歩いて行ける近い道があれば、夕方の集まりの時間に出かけます。']; }
    else {
      const t = d.test;
      if (t.t === 'bld') g = [t.types.map(k => D.B[k].name).join('か') + 'を建てる' + FREE];
      else if (t.t === 'near') g = [placeName(S, t.at) + 'の近くに、' + t.types.map(k => D.B[k].name).join('か') + 'を置く'];
      else if (t.t === 'reach') g = [placeName(S, t.from) + 'から' + placeName(S, t.to) + 'まで、' + (t.elder ? 'お年寄りも歩いて' : a.name + 'が') + '行けるようにする'];
      else if (t.t === 'market') g = ['夜市がひらかれる'];
      else if (t.t === 'visit') g = [a.name + 'が、' + CN(t.com) + 'の暮らす所を、じっさいにたずねる'];
      else if (t.t === 'met') g = [CN(t.com) + 'の人と出会う'];
      else g = ['（願いの中身を読みとれません）'];
    }
    const exactable = (d.sketch || []).some(p => p.t === 'bld' && p.site);
    const reward = '資材 +' + D.ECON.dream + (exactable ? '（チョークの絵の場所の近くなら +' + D.ECON.dreamExact + '）' : '');
    return { goal: g[0], note: g[1] || '', reward, kind: d.kind };
  }

  // 叶った願いのもとへ出かける予定（新しい道を通る・できた建物を使う）
  function wishTripFor(S, a, d) {
    const t = d.test;
    if (!t) return null;
    const until = S.time + 16;
    const good = t.good || (t.t === 'reach' && d.key && d.key.indexOf('long_') === 0 ? d.key.slice(5) : null);
    if (good) {
      const sh = goodShopNear(S, a, t, good);
      if (!sh) return null;
      const gn = D.GOODS[good].name;
      return { type: 'buy', good, bld: sh.bld === undefined ? null : sh.bld, hub: sh.hub, cell: sh.cell, until, anim: 'trade', label: gn + 'を買いに' + sh.label + 'へ', arrive: a.name + 'が、近くなった道で' + gn + 'を買いに来た。' };
    }
    if (t.t === 'reach') {
      const pl = placeName(S, t.to);
      return { cell: t.to, until, anim: 'look', label: '新しい道で' + pl + 'へ', arrive: a.name + 'が、新しい道を通って' + pl + 'までやって来た。' };
    }
    if (t.t === 'bld' || t.t === 'near') {
      let list = SIM().buildings(S, s => t.types.includes(s.type));
      if (t.t === 'near') { const [x, y] = xy(t.at); list = list.filter(s => Math.abs(s.x - x) <= t.r && Math.abs(s.y - y) <= 6); }
      let best = null;
      for (const s of list) {
        const r = Wd.findPath(S.w, a.cell, SIM().bFloorCell(s, 0), a.prof);
        if (r && (!best || r.cost < best.cost)) best = { s, cost: r.cost };
      }
      if (!best) return null;
      const s = best.s, nm = D.B[s.type].name;
      const o = { cell: SIM().bFloorCell(s, 0), bld: s.id, until, anim: 'look', label: 'できたばかりの' + nm + 'へ', arrive: a.name + 'が、できたばかりの' + nm + 'にやって来た。' };
      if (s.type === 'bench') Object.assign(o, { sit: true, anim: 'sit', label: '新しいベンチでひと休み' });
      else if (s.type === 'swing') Object.assign(o, { anim: 'swing', label: '新しいブランコで遊ぶ' });
      else if (s.type === 'altar' && a.com === 'fire') Object.assign(o, { anim: 'pray', label: '火の祭壇で祈る' });
      return o;
    }
    return null;
  }

  function fulfill(S, a, d) {
    d.done = S.time;
    a.dreamsDone.push(d.key);
    a.mood = Math.min(100, a.mood + 22);
    a.bubble = { icon: 'heart', t: 0, dur: 3 };
    S.stats.dreams++;
    // 想像どおりの場所か
    let exact = false;
    const bs = (d.sketch || []).find(p => p.t === 'bld' && p.site);
    if (bs) {
      for (const s of SIM().buildings(S, s => s.type === bs.b || (d.test && d.test.types && d.test.types.includes(s.type)))) {
        if (Math.abs(s.x - bs.site.x) <= 3 && Math.abs(s.y - bs.site.y) <= 2) exact = true;
      }
    }
    const what = { connect: '思い描いていた道', build: '思い描いていた建物', place: '思い描いていた居場所', meet: '会いたかった気持ち', synergy: '思いつき', market: '夢' }[d.kind] || '想像';
    const tail = d.kind === 'build' || d.kind === 'place' ? (exact ? '思い描いたとおりの場所に！' : '思っていた場所とはちがうけれど、これもいい。') : '';
    const n = exact ? D.ECON.dreamExact : D.ECON.dream;
    event(S, a.name + 'の' + what + 'が、かたちになった。' + tail + '「' + reactOf(a) + '」', 'dream', a.cell, { who: a.id, big: true, title: a.name + 'の願いが叶った', gain: n });
    SIM().gain(S, n, a.cell, 'dream', a.name + 'の願い');
    a.wishTrip = wishTripFor(S, a, d);
    a.dream = null;
  }

  function checkDreams(S) {
    const list = S.agents;
    if (!list.length) return;
    const n = S.dreamCheckAll ? list.length : 3;
    S.dreamCheckAll = false;
    for (let k = 0; k < n; k++) {
      S.dreamIdx = ((S.dreamIdx || 0) + 1) % list.length;
      const a = list[S.dreamIdx];
      if (a.dream && !a.dream.done && testDream(S, a, a.dream)) fulfill(S, a, a.dream);
    }
  }

  // ---------------- ヒント ----------------
  const HINTS = {
    start: { text: '海に面した大きな崖。浜には漁師、坑道には火使い、崖の上には蔦編みの一族が、それぞれ暮らしています。\nドラッグで見渡し、ホイールで拡大・縮小できます。' },
    piko: { text: '浜の子ピコが、毎日岩をよじ登っています。岩肌の白いすじが〈ふみあと〉。\n頭の上のチョークの吹き出しは、ピコの願いです。金色に光っているピコか、その吹き出しをクリックして、目線をのぞいてみましょう。', agent: 'piko' },
    build: { text: '画面下の〈道〉から階段かはしごを選び、ドラッグで架けてみましょう。\n住民の思い描いたとおりでも、自分で考えた場所でもかまいません。' },
    watch: { text: '建てたものを住民が使うか、見守ってみましょう。\n左上の速度ボタン（または数字キー）で時間を早められます。' },
    lantern: { text: 'はじめての出会い！ 出会いから新しい建て方が生まれます。\n右上の〈夜市の灯〉に、夜市までの道のりが表示されます。' },
    trail: { text: '朝になると、きのう何度もよじ登られた場所に〈ふみあとの札〉が立ちます。\nだれが何のために登ったのか、札をクリックして見てみましょう。' },
  };
  function setHint(S, id, cell) {
    if (S.flags['hint_' + id]) return;
    S.flags['hint_' + id] = 1;
    S.hint = Object.assign({ id, cell, t: 0 }, HINTS[id]);
  }

  // ---------------- 定期処理 ----------------
  function periodic(S) {
    if (S.lanternDirty || (S.lanternT = (S.lanternT || 0) + 1) > 6) { S.lanternDirty = false; S.lanternT = 0; updateLanterns(S); }
    marketTick(S);
    checkDreams(S);
    // 煙の家
    for (const [bid, info] of S.w.warm) {
      const b = S.w.structs.get(bid);
      if (!b || b.kind !== 'building') continue;
      if (b.type === 'house' && b.residents.length) {
        const fire = b.residents.some(id => { const a = SIM().agentById(S, id); return a && a.com === 'fire'; });
        const other = b.residents.some(id => { const a = SIM().agentById(S, id); return a && a.com !== 'fire'; });
        if (fire) discover(S, 'cozyhouse', SIM().bSpot(b));
        if (other) {
          discover(S, 'smokyhouse', SIM().bSpot(b));
          for (const id of b.residents) { const a = SIM().agentById(S, id); if (a && a.com !== 'fire') { a.mood = Math.max(20, a.mood - 0.08); if (!a.hidden && S.rng() < 0.01) a.bubble = { icon: 'cough', t: 0, dur: 1.5 }; } }
        }
      }
      if (b.type === 'wax') { /* 仕事の時に判定 */ }
    }
    const bs = SIM().buildings(S, s => !s.nature);
    const loom = bs.filter(s => s.type === 'loom'), dye = bs.filter(s => s.type === 'dye');
    if (loom.some(l => dye.some(d => Math.abs(l.x - d.x) < 10 && Math.abs(l.y - d.y) < 5))) discover(S, 'flags', SIM().bSpot(dye[0]));
    const mill = bs.filter(s => s.type === 'mill'), bak = bs.filter(s => s.type === 'bakery');
    if (mill.some(m => bak.some(b => Math.abs(m.x - b.x) < 12 && Math.abs(m.y - b.y) < 6)) && bak.some(b => b.cycles > 0)) discover(S, 'flour', SIM().bSpot(bak[0]));
    if (SIM().isNight(S) && !S.discover.lampway) {
      const lamps = bs.filter(s => s.type === 'lamp');
      if (lamps.length) {
        for (const a of S.agents) {
          if (a.hidden || !a.path || !a.act || a.act.phase !== 'go') continue;
          const [x, y] = xy(a.cell);
          if (lamps.some(l => Math.abs(l.x - x) <= 3 && Math.abs(l.y + 1 - y) <= 2)) { discover(S, 'lampway', a.cell, a); break; }
        }
      }
    }
    // 想像がない人に（目線モード以外でも頭の上に出すため）
    S.dreamGenIdx = ((S.dreamGenIdx || 0) + 1) % Math.max(1, S.agents.length);
    const a = S.agents[S.dreamGenIdx];
    if (a && !a.dream && (!a.nextDreamT || S.time > a.nextDreamT)) {
      const d = genDream(S, a);
      if (d) { d.created = S.time; d.who = a.id; a.dream = d; }
      else a.nextDreamT = S.time + 3;
    }
    // ヒントの進行
    if (S.hint) S.hint.t += 1;
    if (S.hint && S.hint.id === 'watch' && (S.flags.firstUse || S.hint.t > 45)) S.hint = null;
  }

  FM.Story = {
    event, note, discover, checkTavern, onMeet, onNewZone, onVisit, onTrade, onArrive, firstCraft, onJob, onJobless, onBuild,
    onWorldChange, periodic, dawn, dreamFor, testDream, setHint, unlock, updateLanterns, structName, structCell, DISC, HINTS,
    dreamGoal, placeName, reactOf, painDoneNear,
    // 検証用（tools/dream_audit.js）
    _SCRIPT: SCRIPT, _genericDream: genericDream, _genDream: genDream, _checkDreams: checkDreams, _climbRoad: climbRoad,
  };
})(typeof window !== 'undefined' ? window : globalThis);

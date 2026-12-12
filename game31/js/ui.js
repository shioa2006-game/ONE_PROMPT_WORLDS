// まちかけら：DOM の UI（市・目標・街のようす・情報・お知らせ・モーダル）
(function (root) {
  'use strict';
  const D = root.MKDATA, SIM = root.MKSIM, ART = root.MKART, AU = root.MKAUDIO;
  const { TYPES, GOODS, CONST, CHAPTERS, HOUSE, MEISHO, REGIONS, BELL_NEED } = D;
  const $ = id => document.getElementById(id);
  const MAKER = { wheat: 'field', flour: 'mill', bread: 'bakery', fish: 'fishery', log: 'lumber', plank: 'sawmill', stone: 'quarry', wool: 'pasture', cloth: 'weaver' };
  const UNLOCK_AT = { 1: 2, 2: 3, 3: 4, 4: 4 }; // 地域 → 何章のあとに開くか（1始まり）

  let G = null;
  const UI = {};

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function gimg(g, px) { return '<img src="' + ART.goodURL(g, 32) + '" alt="' + GOODS[g].name + '" title="' + GOODS[g].name + '"' + (px ? ' style="width:' + px + 'px;height:' + px + 'px"' : '') + '>'; }
  function starsHTML(n, max) {
    let s = '<span class="stars">';
    for (let k = 1; k <= max; k++) s += k <= n ? (k === 4 ? '<span class="gold">★</span>' : '<span class="on">★</span>') : '<span class="off">☆</span>';
    return s + '</span>';
  }
  UI.starsHTML = starsHTML;
  function maxStars(t) { const ty = TYPES[t]; if (ty.kind === 'house') return 3; return 1 + ty.conds.length; }

  // ---------- 初期化 ----------
  UI.init = function (g) {
    G = g;
    // くじらのアイコン
    const wc = document.createElement('canvas'); wc.width = 120; wc.height = 60;
    drawWhale(wc.getContext('2d'), 60, 32, 50, 0, false);
    document.querySelector('.whale-ic').style.backgroundImage = 'url(' + wc.toDataURL() + ')';
    document.querySelectorAll('.speed button').forEach(b => b.addEventListener('click', () => { AU.SFX.click(); G.setSpeed(+b.dataset.speed); }));
    $('btn-reroll').addEventListener('click', () => G.reroll());
    $('btn-demolish').addEventListener('click', () => G.toggleDemolish());
    $('btn-undo').addEventListener('click', () => G.undo());
    $('btn-menu').addEventListener('click', () => UI.menu());
    $('btn-book').addEventListener('click', () => UI.book());
    $('vol-sfx').value = AU.st.sfx; $('vol-bgm').value = AU.st.bgm;
    $('vol-sfx').addEventListener('input', e => AU.setVol('sfx', +e.target.value));
    $('vol-bgm').addEventListener('input', e => AU.setVol('bgm', +e.target.value));
    $('btn-reroll').querySelector('#reroll-cost').textContent = CONST.REROLL;
  };

  // 空くじら（UI とマップの両方で使う）
  function drawWhale(ctx, x, y, s, t, shadow) {
    ctx.save();
    ctx.translate(x, y);
    if (shadow) {
      // 雲の影のように、ふちをぼかした薄い影
      ctx.scale(1, 0.3);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
      gr.addColorStop(0, 'rgba(30,50,70,0.09)');
      gr.addColorStop(1, 'rgba(30,50,70,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, 6.28); ctx.fill();
      ctx.restore(); return;
    }
    const fl = Math.sin(t * 2) * 0.15;
    ctx.fillStyle = '#7fb3d8';
    ctx.beginPath();
    ctx.moveTo(-s * 0.9, 0);
    ctx.quadraticCurveTo(-s * 0.85, -s * 0.5, -s * 0.1, -s * 0.48);
    ctx.quadraticCurveTo(s * 0.6, -s * 0.45, s * 0.78, -s * 0.05);
    ctx.lineTo(s * 1.05, -s * 0.3 + fl * s);
    ctx.lineTo(s * 1.08, s * 0.12 + fl * s);
    ctx.lineTo(s * 0.8, s * 0.08);
    ctx.quadraticCurveTo(s * 0.4, s * 0.38, -s * 0.2, s * 0.34);
    ctx.quadraticCurveTo(-s * 0.85, s * 0.3, -s * 0.9, 0);
    ctx.fill();
    ctx.fillStyle = '#e9f3f8';
    ctx.beginPath(); ctx.moveTo(-s * 0.85, s * 0.08); ctx.quadraticCurveTo(-s * 0.4, s * 0.36, s * 0.3, s * 0.26); ctx.quadraticCurveTo(-s * 0.3, s * 0.18, -s * 0.85, s * 0.08); ctx.fill();
    ctx.fillStyle = '#5d93bd';
    ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.18, s * 0.22, s * 0.07, 0.5 + fl, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#28435a'; ctx.beginPath(); ctx.arc(-s * 0.55, -s * 0.05, s * 0.05, 0, 6.28); ctx.fill();
    // 背中の小さな荷
    ctx.fillStyle = '#c9915a'; ctx.fillRect(-s * 0.25, -s * 0.62, s * 0.22, s * 0.16); ctx.fillRect(s * 0.02, -s * 0.58, s * 0.18, s * 0.13);
    ctx.fillStyle = '#e8c070'; ctx.fillRect(-s * 0.25, -s * 0.62, s * 0.22, s * 0.04);
    ctx.restore();
  }
  UI.drawWhale = drawWhale;

  // ---------- 市のカード ----------
  UI.renderCards = function () {
    const S = G.S;
    const box = $('cards');
    box.innerHTML = '';
    const list = S.offers.map((o, k) => ({ o, k }));
    if (S.bellOffer) list.unshift({ o: { tpl: 'X', rot: 0, price: 0 }, k: 'bell' });
    // 空くじらのおすそわけ（家がなく、コインも尽きたときだけ）
    G.reliefShown = SIM.reliefAvail(S);
    if (G.reliefShown) list.unshift({ o: { tpl: SIM.RELIEF_TPL, rot: 0, price: 0 }, k: 'relief' });
    list.forEach(({ o, k }) => {
      if (!o) return;
      const tpl = SIM.TPL[o.tpl];
      const card = document.createElement('div');
      card.className = 'card' + (k === 'bell' || k === 'relief' ? ' special' : '') + (tpl.tier > 0 && tpl.tier === SIM.tierAvail(S) && G.newTier ? ' new' : '');
      card.dataset.k = k;
      const cells = SIM.shapeOf(tpl, o.rot);
      const xs = cells.map(c => c.dx), ys = cells.map(c => c.dy);
      const mx = Math.min(...xs), my = Math.min(...ys);
      const w = Math.max(...xs) - mx + 1, h = Math.max(...ys) - my + 1;
      const s = Math.min(36, Math.floor(84 / Math.max(w, h, 2)) + 6);
      const cv = document.createElement('canvas');
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      cv.width = w * s * dpr; cv.height = h * s * dpr;
      cv.style.width = w * s + 'px'; cv.style.height = h * s + 'px';
      const cx = cv.getContext('2d');
      cx.scale(dpr, dpr);
      if (o.tpl === 'X') ART.facilityMini(cx, 'bell', 0, 0, s * 2, 0);
      else cells.forEach(c => ART.facilityMini(cx, c.k, (c.dx - mx) * s, (c.dy - my) * s, s, 0));
      card.appendChild(cv);
      const names = document.createElement('div');
      names.className = 'names';
      const cnt = {};
      cells.forEach(c => { cnt[c.k] = (cnt[c.k] || 0) + 1; });
      names.textContent = Object.keys(cnt).map(t => TYPES[t].name + (cnt[t] > 1 && t !== 'bell' ? '×' + cnt[t] : '')).join('・');
      card.appendChild(names);
      const pr = document.createElement('div');
      pr.className = 'price';
      pr.innerHTML = k === 'bell' ? '<small style="font-size:11px">おくりもの</small>'
        : k === 'relief' ? '<small style="font-size:11px">おすそわけ</small>'
          : '<span class="coin-ic s"></span>' + o.price;
      card.appendChild(pr);
      card.addEventListener('click', () => G.pickOffer(k));
      card.addEventListener('mouseenter', () => { if (!G.hold) UI.cardInfo(k); });
      card.addEventListener('mouseleave', () => { if (!G.hold) UI.hideInfo(); });
      box.appendChild(card);
    });
    UI.update(true);
  };

  UI.shakeCard = function (k) {
    const c = document.querySelector('.card[data-k="' + k + '"]');
    if (c) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  };

  // ---------- 毎フレームではなく、ときどき更新 ----------
  let lastCoins = -1, alertT = 0;
  UI.update = function (force) {
    const S = G.S;
    if (!S) return;
    const coins = Math.floor(S.coins);
    if (coins !== lastCoins) {
      $('coins').textContent = coins;
      if (lastCoins >= 0 && coins > lastCoins) { $('coins').classList.remove('bump'); void $('coins').offsetWidth; $('coins').classList.add('bump'); }
      lastCoins = coins;
    }
    $('pop').textContent = S.pop;
    $('day').textContent = S.day;
    const ph = S.dayT / CONST.DAY;
    $('sun').classList.toggle('night', ph > 0.78);
    document.querySelectorAll('.speed button').forEach(b => b.classList.toggle('on', (+b.dataset.speed) === (G.paused ? 0 : G.speed)));
    document.querySelectorAll('.card').forEach(c => {
      const k = c.dataset.k;
      const o = k === 'bell' || k === 'relief' ? { price: 0 } : S.offers[+k];
      c.classList.toggle('poor', !!o && o.price > S.coins);
      c.classList.toggle('sel', !!G.hold && String(G.hold.k) === k);
    });
    $('btn-reroll').disabled = S.coins < CONST.REROLL;
    $('btn-reroll').style.opacity = S.coins < CONST.REROLL ? 0.5 : 1;
    $('btn-demolish').classList.toggle('on', G.mode === 'demolish');
    $('btn-undo').classList.toggle('hidden', !G.canUndo());
    if (G.canUndo()) $('btn-undo').textContent = '↶ 取り消し（あと' + G.undoLeft() + '秒）';
    // 目標
    const ch = CHAPTERS[S.ch];
    if (ch) {
      $('goal-ch').textContent = '第' + (S.ch + 1) + '章';
      $('goal-title').textContent = ch.title;
      $('goal-text').textContent = ch.text;
      const pr = SIM.chapterProgress(S);
      $('goal-bar').style.width = (100 * pr.cur / pr.max) + '%';
      let txt = pr.cur + ' / ' + pr.max;
      if (ch.goal.type === 'pop') txt = '人口 ' + pr.cur + ' / ' + pr.max + ' 人';
      if (ch.goal.type === 'house') txt = '二階屋 ' + pr.cur + ' / ' + pr.max + ' 軒';
      if (ch.goal.type === 'bread') txt = pr.cur ? '届いた！' : 'まだ届いていない';
      if (ch.goal.type === 'bell') {
        const b = S.bs[S.bellId];
        if (!b) txt = 'まず、鐘楼を置こう（市のおくりもの）';
        else txt = '石 ' + Math.min(BELL_NEED.stone, b.got.stone) + '/' + BELL_NEED.stone + '　板 ' + Math.min(BELL_NEED.plank, b.got.plank) + '/' + BELL_NEED.plank + '　布 ' + Math.min(BELL_NEED.cloth, b.got.cloth) + '/' + BELL_NEED.cloth;
      }
      $('goal-num').textContent = txt;
    } else {
      $('goal-ch').textContent = '自由';
      $('goal-title').textContent = '鐘の鳴る谷';
      $('goal-text').textContent = '鐘楼が建った。ここから先は、好きなように街を育てよう。屋敷（★3の家に布と石）を増やすと、人口がさらに伸びる。';
      const found = Object.keys(S.found).length;
      $('goal-bar').style.width = (100 * found / 6) + '%';
      $('goal-num').textContent = '名所 ' + found + ' / 6　いちばん多い人口 ' + S.popPeak + ' 人';
    }
    alertT -= 1;
    if (force || alertT <= 0) { alertT = 6; UI.alerts(); }
  };

  // ---------- 街のようす ----------
  function hasSupplier(S, b, g) {
    for (const s of SIM.suppliers(S, b.id)) {
      const d = S.bs[s.from];
      if (!d) continue;
      if (TYPES[d.t].kind === 'market') {
        if ((d.stock[g] || 0) > 0) return true;
        for (const s2 of SIM.suppliers(S, d.id)) { const d2 = S.bs[s2.from]; if (d2 && TYPES[d2.t].out === g) return true; }
      } else if (TYPES[d.t].out === g) return true;
    }
    return false;
  }
  // その荷をつくる施設を、今の土地で手に入れられるか（建っている／市に並びうる）
  function makerAvail(S, g) {
    const t = MAKER[g];
    for (const id in S.bs) if (S.bs[id].t === t) return true;
    const ta = SIM.tierAvail(S);
    return D.TEMPLATES.some(tp => tp.tier <= ta && tp.rows.join('').split('').some(ch => D.KEY[ch] === t));
  }
  function nextNeeds(b) {
    const nxt = HOUSE.needs[b.lv + 1].slice();
    for (const g in HOUSE.build[b.lv + 1]) nxt.push(g);
    return nxt;
  }
  // 広場・市場（集めた荷を配る施設）から届くとき
  function mkText(m) {
    if (!m) return '';
    return '　<span class="gain">' + Object.keys(m).map(t => TYPES[t].name).join('・') + 'に集まった荷も届く</span>';
  }
  UI.computeAlerts = function () {
    const S = G.S;
    const agg = {};
    const add = (key, pri, text, b, good) => {
      if (!agg[key]) agg[key] = { pri, text, list: [], good };
      agg[key].list.push(b.id);
    };
    for (const id in S.bs) {
      const b = S.bs[id];
      const ty = TYPES[b.t];
      if (S.time - b.born < 6) continue;
      if (ty.kind === 'prod' && b.stars === 0) add('cond' + b.t, 0, ty.name + '：' + ty.req.label + 'ではないので、止まっている', b, ty.out);
      if ((ty.kind === 'prod' || ty.kind === 'proc') && b.status === 'full' && (b.stuck || 0) > 6) {
        const ls = SIM.links(S, b.id).filter(l => SIM.capFor(S, S.bs[l.to], ty.out) > 0 || TYPES[S.bs[l.to].t].kind === 'proc');
        if (!ls.length) add('nodest' + b.t, 1, ty.name + '：' + GOODS[ty.out].name + 'の届け先が、届く範囲にない', b, ty.out);
      }
      if (ty.kind === 'proc' && b.status === 'wait') {
        for (const g in ty.in) {
          if ((b.stock[g] || 0) >= ty.in[g] || (b.inc[g] || 0) > 0) continue;
          if (!hasSupplier(S, b, g)) add('noin' + b.t + g, 1, ty.name + '：' + GOODS[g].name + 'が届かない（届く範囲に' + TYPES[MAKER[g]].name + 'がない）', b, g);
        }
      }
      if (ty.kind === 'house') {
        if (b.lv > b.maxLv) add('noisy', 2, '家：まわりが変わって落ち着かず、家賃が下がっている', b, null);
        else if (b.status === 'hungry') {
          const miss = HOUSE.needs[b.lv].filter(n => n === 'food' ? !((b.stock.bread || 0) + (b.stock.fish || 0)) : !(b.stock[n] > 0));
          for (const n of miss) {
            const gs = n === 'food' ? ['bread', 'fish'] : [n];
            if (!gs.some(g => hasSupplier(S, b, g))) add('hungry' + n, 1, '家：' + (n === 'food' ? '食べ物' : GOODS[n].name) + 'が届かず、家賃が下がっている', b, n === 'food' ? 'bread' : n);
          }
        } else if (b.status === 'want') {
          const nxt = HOUSE.needs[b.lv + 1].slice();
          const bm = HOUSE.build[b.lv + 1];
          for (const g in bm) nxt.push(g);
          for (const n of nxt) {
            const gs = n === 'food' ? ['bread', 'fish'] : [n];
            if (gs.some(g => (b.stock[g] || 0) > 0 || (b.inc[g] || 0) > 0)) continue;
            if (!gs.some(g => hasSupplier(S, b, g))) {
              const name = n === 'food' ? '食べ物' : GOODS[n].name;
              if (!gs.some(g => makerAvail(S, g))) add('later' + b.lv + n, 4, '家：' + HOUSE.names[b.lv + 1] + 'になるには' + name + 'が要る（つくる施設は、まだ霧の向こう）', b, n === 'food' ? 'bread' : n);
              else add('want' + b.lv + n, 3, '家：' + HOUSE.names[b.lv + 1] + 'になるには' + name + 'が要る（届く範囲にない）', b, n === 'food' ? 'bread' : n);
            }
          }
        }
      }
    }
    // 人口の目標なのに、どの家もこれ以上育たない
    const chg = CHAPTERS[S.ch];
    if (chg && chg.goal.type === 'pop') {
      const hs = Object.values(S.bs).filter(b => b.lv);
      const canGrow = hs.some(b => b.lv < Math.min(4, b.maxLv) && nextNeeds(b).every(n => (n === 'food' ? ['bread', 'fish'] : [n]).some(g => makerAvail(S, g))));
      if (hs.length >= 3 && !canGrow) add('popcap', 1, '家：今の土地では、どの家もこれ以上大きくなれない。家を増やそう', hs[hs.length - 1], null);
    }
    // 鐘楼
    const bell = S.bs[S.bellId];
    const bsup = SIM.bellSupply(S);
    if (bell && !bell.done && bsup) {
      for (const g in bsup) {
        const r = bsup[g];
        if (r.status === 'none') add('bell' + g, 0, '鐘楼：' + GOODS[g].name + 'が届かない（届く範囲に' + TYPES[MAKER[g]].name + 'も、それを集める市場もない）', bell, g);
        else if (r.status === 'stalled') {
          const d = S.bs[r.stalled[0]], dt = TYPES[d.t];
          const why = dt.kind === 'market' ? dt.name + 'に' + GOODS[g].name + 'が集まっていない'
            : dt.kind === 'proc' ? dt.name + 'に' + Object.keys(dt.in).map(x => GOODS[x].name).join('・') + 'が届いていない'
            : dt.name + 'が止まっている';
          add('bellst' + g, 0, '鐘楼：' + GOODS[g].name + 'が来ない（' + why + '）', bell, g);
          agg['bellst' + g].noCount = true;
          r.stalled.forEach(id => agg['bellst' + g].list.push(id));
        }
      }
    }
    const arr = Object.values(agg).sort((a, b) => a.pri - b.pri || b.list.length - a.list.length);
    return arr;
  };
  UI.alerts = function () {
    const S = G.S;
    const arr = UI.computeAlerts();
    const box = $('alerts-list');
    box.innerHTML = '';
    if (!arr.length) {
      const d = document.createElement('div');
      d.className = 'alert ok';
      d.textContent = Object.keys(S.bs).length > 1 ? '街はうまく回っています。' : 'まだ何もない谷。かけらを置いてみよう。';
      box.appendChild(d);
      return;
    }
    arr.slice(0, 5).forEach(a => {
      const d = document.createElement('div');
      d.className = 'alert';
      d.innerHTML = (a.good && GOODS[a.good] ? gimg(a.good) : '<span class="dot" style="background:#d65a4a"></span>') + '<span>' + esc(a.text) + (a.list.length > 1 && !a.noCount ? ' <b>×' + a.list.length + '</b>' : '') + '</span>';
      let idx = 0;
      d.addEventListener('click', () => { const id = a.list[idx++ % a.list.length]; G.focusBuilding(id); });
      box.appendChild(d);
    });
  };

  // ---------- 情報パネル ----------
  function condRows(t, ev) {
    const ty = TYPES[t];
    let h = '';
    if (ty.req) h += '<div class="cond req ' + (ev.req ? 'ok' : 'ng') + '"><span class="m">' + (ev.req ? '✓' : '✕') + '</span>必要：' + esc(ty.req.label) + '</div>';
    ty.conds.forEach((c, k) => { h += '<div class="cond ' + (ev.met[k] ? 'ok' : 'ng') + '"><span class="m">' + (ev.met[k] ? '★' : '・') + '</span>' + esc(c.label) + '</div>'; });
    if (ev.boost) h += '<div class="cond ok"><span class="m" style="color:#e0742c">★</span>名所「' + MEISHO[ev.boost].name + '」のそば</div>';
    return h;
  }
  function rateText(t, stars) {
    const ty = TYPES[t];
    if (!ty.time || !stars) return '';
    const sec = ty.time / CONST.SPEED[stars];
    return (Math.round(sec * 10) / 10) + '秒で' + GOODS[ty.out].name + (ty.n > 1 ? ty.n + 'つ' : '');
  }

  UI.hideInfo = function () { $('info').classList.add('hidden'); };

  UI.cardInfo = function (k) {
    const S = G.S;
    const o = k === 'bell' ? { tpl: 'X', rot: 0, price: 0 } : k === 'relief' ? { tpl: SIM.RELIEF_TPL, rot: 0, price: 0 } : S.offers[+k];
    if (!o) return;
    const tpl = SIM.TPL[o.tpl];
    const cells = SIM.shapeOf(tpl, 0);
    const seen = {};
    let h = k === 'relief' ? '<div class="sub"><b>空くじらのおすそわけ</b>：家が1軒もなく、コインも尽きたときだけ届く無料のかけら。</div>' : '';
    h += '<div class="sub">このかけらの施設（くっついていて、分けられない）</div>';
    cells.forEach(c => {
      if (seen[c.k]) return; seen[c.k] = 1;
      const ty = TYPES[c.k];
      h += '<div class="pcell"><b>' + ty.name + '</b>　<span class="sub">' + esc(ty.desc) + '</span>';
      if (ty.conds) {
        h += '<div class="sub">' + (ty.kind === 'house' ? '★（住みよさ）：' : '★：') + ty.conds.map(c2 => esc(c2.label)).join('／') + (ty.req ? '<br><span style="color:#9a3b2c">必要：' + esc(ty.req.label) + '</span>' : '') + '</div>';
      }
      h += '</div>';
    });
    $('info').innerHTML = h;
    $('info').classList.remove('hidden');
  };

  UI.previewInfo = function (pv) {
    const S = G.S;
    let h = '';
    if (!pv) return;
    const outBy = {}, inBy = {};
    for (const l of pv.links) {
      const fk = l.from.x + ',' + l.from.y, tk = l.to.x + ',' + l.to.y;
      if (l.dir !== 'in') (outBy[fk] = outBy[fk] || []).push(l);
      if (l.dir !== 'out') (inBy[tk] = inBy[tk] || []).push(l);
    }
    const shown = {};
    pv.cells.forEach(c => {
      const ty = TYPES[c.k];
      const ev = c.ev;
      const key = c.x + ',' + c.y;
      if (ty.kind === 'bell') {
        if (shown.bell) return;
        shown.bell = 1;
        const got = {};
        pv.links.forEach(l => { if (l.dir === 'in') { if (l.good) got[l.good] = 1; else (got._m = got._m || {})[l.fromT] = 1; } });
        h += '<div class="pcell"><h3>鐘楼</h3><div class="sub">' + esc(ty.desc) + '</div>';
        h += '<div class="row">届く荷：' + ['stone', 'plank', 'cloth'].map(g => gimg(g) + (got[g] ? '<span class="gain">○</span>' : '<span style="color:#b9a58a">×</span>')).join(' ') + mkText(got._m) + '</div>';
        h += '<div class="sub">石切り場・製材所・機織り小屋（か、それらから荷が届く市場）の、届く範囲に置こう。あとから近くに置いてもよい。</div></div>';
        return;
      }
      h += '<div class="pcell"><h3>' + ty.name + ' ' + (ev && ev.stars !== null ? starsHTML(ev.stars, Math.max(ev.stars, maxStars(c.k))) : '') + '</h3>';
      if (ev && ty.conds) {
        h += '<div>' + condRows(c.k, ev) + '</div>';
        if (ty.kind === 'house') h += '<div class="sub">→ ' + HOUSE.names[ev.maxLv] + 'まで大きくなれる</div>';
        else if (ev.stars > 0) h += '<div class="sub">' + rateText(c.k, ev.stars) + '</div>';
      }
      const ins = (inBy[key] || []);
      const outs = (outBy[key] || []);
      if (ty.kind === 'proc' || ty.kind === 'house') {
        const want = ty.kind === 'proc' ? Object.keys(ty.in) : ['bread', 'fish'];
        const got = {};
        ins.forEach(l => { if (l.good) got[l.good] = (got[l.good] || 0) + 1; else (got._m = got._m || {})[l.fromT] = 1; });
        h += '<div class="row">届く荷：' + want.map(g => gimg(g) + (got[g] ? '<span class="gain">○</span>' : '<span style="color:#b9a58a">×</span>')).join(' ') + mkText(got._m) + '</div>';
      }
      if (SIM.isDeliverer(c.k) && ty.kind !== 'market') {
        const tg = {};
        outs.forEach(l => { const n = TYPES[l.toT].name; tg[n] = (tg[n] || 0) + 1; });
        const names = Object.keys(tg);
        h += '<div class="row">' + gimg(ty.out) + ' の届け先：' + (names.length ? '<span class="gain">' + names.map(n => n + (tg[n] > 1 ? '×' + tg[n] : '')).join('・') + '</span>' : '<span style="color:#9a3b2c">届く範囲にない</span>') + '</div>';
      }
      if (ty.kind === 'market') {
        h += '<div class="row">荷を集める相手 ' + ins.length + '・配る相手 ' + outs.length + '</div>';
      }
      h += '</div>';
      shown[c.k] = 1;
    });
    if (pv.affected.length) {
      h += '<div class="warn">';
      pv.affected.forEach(a => {
        const up = a.after > a.before;
        h += '<div style="color:' + (up ? '#2f6b32' : '#9a3b2c') + '">まわりの' + TYPES[a.t].name + '：★' + a.before + ' → ★' + a.after + '</div>';
      });
      h += '</div>';
    }
    if (!pv.ok) h = '<div class="st bad">ここには置けない</div>' + h;
    $('info').innerHTML = h;
    $('info').classList.remove('hidden');
  };

  UI.buildingInfo = function (b) {
    const S = G.S;
    const ty = TYPES[b.t];
    let h = '';
    if (ty.kind === 'house') {
      h += '<h3>' + HOUSE.names[b.lv] + ' ' + starsHTML(b.comfort, 3) + '</h3>';
      h += '<div class="sub">住む人 ' + HOUSE.pop[b.lv] + '人　家賃 ' + (b.lv <= 1 || (b.happy && b.lv <= b.maxLv) ? HOUSE.rent[b.lv] : HOUSE.rentHungry[b.lv]) + '／日</div>';
      h += condRows('house', { met: b.met, req: true, boost: b.boost });
      h += '<div class="sub">★' + b.comfort + '：' + HOUSE.names[b.maxLv] + 'まで大きくなれる</div>';
      const need = HOUSE.needs[b.lv];
      if (need.length) h += '<div class="row">暮らしに：' + need.map(n => n === 'food' ? gimg('bread') + '/' + gimg('fish') : gimg(n)).join(' ') + '</div>';
      if (b.lv < Math.min(4, b.maxLv)) {
        const nx = HOUSE.needs[b.lv + 1];
        const bm = HOUSE.build[b.lv + 1];
        let row = '';
        nx.forEach(n => {
          const ok = n === 'food' ? (b.stock.bread || 0) + (b.stock.fish || 0) > 0 : (b.stock[n] || 0) > 0;
          row += (n === 'food' ? gimg('bread') + '/' + gimg('fish') : gimg(n)) + (ok ? '<span class="gain">✓</span>' : '') + ' ';
        });
        for (const g in bm) row += gimg(g) + (b.stock[g] || 0) + '/' + bm[g] + ' ';
        h += '<div class="row">' + HOUSE.names[b.lv + 1] + 'になるには：' + row + '</div>';
        if (b.grow > 0) h += '<div class="pbar"><div style="width:' + Math.min(100, 100 * b.grow / HOUSE.growTime) + '%;background:#7cc6a4"></div></div>';
      }
      const st = { ok: ['good', 'いちばん大きくなった'], want: ['', '荷を待っている'], hungry: ['bad', '暮らしの荷が足りず、家賃が下がっている'], noisy: ['bad', 'まわりが変わって落ち着かない（★が足りない）'] }[b.status] || ['', ''];
      h += '<div class="st ' + st[0] + '">' + st[1] + '</div>';
    } else if (ty.kind === 'prod' || ty.kind === 'proc') {
      h += '<h3>' + ty.name + ' ' + starsHTML(b.stars, Math.max(b.stars, maxStars(b.t))) + '</h3>';
      h += '<div class="sub">' + esc(ty.desc) + '</div>';
      h += condRows(b.t, { met: b.met, req: b.req, boost: b.boost });
      if (b.stars > 0) h += '<div class="sub">' + rateText(b.t, b.stars) + '（★' + b.stars + '：速さ×' + CONST.SPEED[b.stars] + '）</div>';
      if (ty.in) h += '<div class="row">材料：' + Object.keys(ty.in).map(g => gimg(g) + (b.stock[g] || 0) + '/' + CONST.IN_CAP).join(' ') + '</div>';
      h += '<div class="row">できた荷：' + gimg(ty.out) + b.out + '/' + CONST.OUT_CAP + '</div>';
      h += '<div class="pbar"><div style="width:' + Math.min(100, (b.prog || 0) * 100) + '%"></div></div>';
      const ls = SIM.links(S, b.id);
      const tg = {};
      ls.forEach(l => { const n = TYPES[S.bs[l.to].t].name; tg[n] = (tg[n] || 0) + 1; });
      h += '<div class="row">届け先：' + (Object.keys(tg).length ? Object.keys(tg).map(n => n + (tg[n] > 1 ? '×' + tg[n] : '')).join('・') : '<span style="color:#9a3b2c">なし</span>') + '</div>';
      const st = {
        work: ['good', '働いている'], wait: ['', '材料を待っている'], full: ['', 'できた荷を運び出すのを待っている'], cond: ['bad', ty.req ? ty.req.label + 'ではないので止まっている' : '止まっている'], idle: ['', ''],
      }[b.status] || ['', ''];
      h += '<div class="st ' + st[0] + '">' + st[1] + '　<small>稼働 ' + Math.round(b.util * 100) + '%</small></div>';
    } else if (ty.kind === 'market') {
      h += '<h3>' + ty.name + '</h3><div class="sub">' + esc(ty.desc) + '</div>';
      h += '<div class="sub">配る範囲：道のり' + ty.range + 'マス　運ぶ人 ' + ty.carriers + '人</div>';
      const goods = D.GOOD_ORDER.filter(g => b.stock[g] > 0);
      h += '<div class="row">' + (goods.length ? goods.map(g => gimg(g) + b.stock[g]).join(' ') : '<span class="sub">荷はまだない</span>') + '</div>';
      h += '<div class="row">配る相手：' + SIM.links(S, b.id).filter(l => !l.market).length + '</div>';
    } else if (ty.kind === 'bell') {
      h += '<h3>鐘楼</h3><div class="sub">' + esc(ty.desc) + '</div>';
      const bs = SIM.bellSupply(S) || {};
      for (const g in BELL_NEED) {
        const r = bs[g];
        let st = '';
        if (r && r.status === 'ok') st = '<span class="gain">運ばれている</span>';
        else if (r && r.status === 'stalled') st = '<span class="warn">届け手の' + TYPES[S.bs[r.stalled[0]].t].name + 'が止まっている</span>';
        else if (r && r.status === 'none') st = '<span class="warn">届く範囲に' + TYPES[MAKER[g]].name + 'がない</span>';
        h += '<div class="row">' + gimg(g) + ' ' + Math.min(BELL_NEED[g], b.got[g]) + ' / ' + BELL_NEED[g] + '　' + st + '</div>';
      }
      h += '<div class="sub">石切り場・製材所・機織り小屋や市場から、届く範囲に置くと運ばれる。</div>';
    } else {
      h += '<h3>' + ty.name + '</h3><div class="sub">' + esc(ty.desc) + '</div>';
    }
    if (ty.kind !== 'bell' && b.piece && S.pieces[b.piece]) {
      const p = S.pieces[b.piece];
      h += '<div class="sub" style="margin-top:4px">' + p.day + '日目に置いたかけら</div>';
    }
    $('info').innerHTML = h;
    $('info').classList.remove('hidden');
  };

  UI.terrainInfo = function (x, y) {
    const S = G.S;
    const ch = S.ter[y * D.CONST.W + x];
    if (MEISHO[ch]) {
      const m = MEISHO[ch];
      const f = S.found[ch];
      let h = '<h3>名所「' + m.name + '」</h3>';
      h += '<div class="sub">そばに置くと★が1つ増える：' + m.boost.map(t => TYPES[t].name).join('・') + '</div>';
      h += '<div class="st ' + (f ? 'good' : '') + '">' + (f ? f + '日目に見つけた' : 'まだ、そばに合う施設がない') + '</div>';
      $('info').innerHTML = h; $('info').classList.remove('hidden');
      return true;
    }
    return false;
  };

  // ---------- お知らせ ----------
  let bannerTimer = null;
  UI.banner = function (b1, b2, b3, ms) {
    const el = $('banner');
    el.innerHTML = '<div class="b1">' + esc(b1 || '') + '</div><div class="b2">' + esc(b2 || '') + '</div><div class="b3">' + esc(b3 || '') + '</div>';
    el.classList.remove('hidden');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.add('hidden'), ms || 3200);
  };
  let hintKey = null, hintTimer = 0;
  UI.hint = function (key, text) {
    if (G.hintsSeen[key]) return;
    if (G.ending && !G.ending.done) return; // 鐘が鳴っている間は出さない
    hintKey = key;
    const el = $('hint');
    el.innerHTML = '<span>' + text + '</span><button>わかった</button>';
    el.querySelector('button').addEventListener('click', () => UI.clearHint(key, true));
    el.classList.remove('hidden');
    clearTimeout(hintTimer);
    if (key !== 'start') hintTimer = setTimeout(() => UI.clearHint(key, true), 30000);
  };
  UI.clearHint = function (key, mark) {
    if (hintKey !== key) return;
    if (mark) { G.hintsSeen[key] = 1; G.saveHints(); }
    $('hint').classList.add('hidden');
    hintKey = null;
  };
  UI.hintKey = () => hintKey;
  UI.keysHelp = function (on) { $('keys').classList.toggle('show', !!on); };

  // ---------- モーダル ----------
  function modal(html, onclose) {
    $('modal-box').innerHTML = html;
    $('modal').classList.remove('hidden');
    G.modalOpen = true;
    const close = () => { $('modal').classList.add('hidden'); G.modalOpen = false; if (onclose) onclose(); };
    $('modal').onclick = e => { if (e.target === $('modal')) close(); };
    return close;
  }
  UI.closeModal = function () { $('modal').classList.add('hidden'); G.modalOpen = false; };

  UI.howto = function (onclose) {
    const tbl = [
      ['field', '麦畑', '麦をつくる', '水がそば／となりに畑'],
      ['mill', '風車', '麦→小麦粉', '風通し（まわりの建物2つまで）／畑がそば'],
      ['bakery', 'パン屋', '小麦粉→パン2つ', '家がそば／家が3軒そば'],
      ['fishery', '漁師小屋', '魚をとる', '必要：水がそば。水が多いほど★'],
      ['lumber', '木こり小屋', '丸太をつくる（うるさい）', '必要：森がそば。森が多いほど★'],
      ['sawmill', '製材所', '丸太→板（うるさい）', '水がそば／木こり小屋がそば'],
    ];
    let rows = tbl.map(r => '<tr><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('');
    const close = modal(
      '<h2>あそびかた</h2>' +
      '<h3>1. かけらを選んで、回して、置く</h3>' +
      '<p>下の「空くじらの市」でかけらを選ぶ（コインを払う）。マップの上で動かし、<b>R キーか右クリックで回転</b>、左クリックで置く。かけらの施設はくっついていて、分けられない。置いた直後なら「取り消し」で戻せる。</p>' +
      '<h3>2. ★は置き場所のよさ</h3>' +
      '<p>施設ごとに「水がそば」「静か」などの条件がある（「そば」はまわり8マス。「静か」は、そばに木こり小屋・製材所・石切り場がないこと）。条件を満たすたびに★が増え、★が多いほどよく働く。かけらを動かすと★がその場で変わるので、いちばん★が揃う場所を探そう。名所のそばでは★がもう1つ増える。</p>' +
      '<h3>3. 荷は人が歩いて運ぶ</h3>' +
      '<p>できた荷は、<b>道のり6マス以内</b>の相手へ運ばれる（人が歩ける道で数える。川・岩山・池は通れず回り道になる。川は橋で渡れる）。麦→風車→パン屋→家、のようにつなげよう。置くときに出る線が、荷の届く相手。<b>広場と市場</b>は、まわりから届いた荷をためて、広い範囲（広場7マス・市場8マス）の家や工房へ配り直す。</p>' +
      '<h3>4. 家が育つと、人と家賃が増える</h3>' +
      '<p>家にパンか魚が届くと「家」に、板とパンと魚で「二階屋」に、さらに石と布で「屋敷」になる。ただし家の★（静か／緑か水がそば／となりに家）の数までしか大きくならない。毎朝、家賃のコインが入る。かけらは買うたびに少しずつ高くなる。</p>' +
      '<h3>おもな施設</h3><table class="tbl">' + rows + '</table>' +
      '<p class="sub" style="font-size:12px;color:#7a6650">街が育つと、霧の向こうの土地が開け、新しい施設が市に並ぶ。困ったら左の「街のようす」を見よう（クリックで場所へ移動）。</p>' +
      '<h3>操作</h3><p>左クリック：選ぶ・置く／R・右クリック：回転（Q で逆回り）／Esc：やめる／ホイール：拡大縮小／ドラッグか WASD：移動／F：全体を見る／スペース：一時停止／1・2・3：速さ／M：消音</p>' +
      '<div class="modal-btns"><button class="main" id="m-ok">わかった</button></div>', onclose);
    $('m-ok').onclick = () => { AU.SFX.click(); close(); };
  };

  UI.menu = function () {
    if (G.scene !== 'play') return;
    const prevPaused = G.paused;
    G.paused = true;
    const close = modal(
      '<h2>メニュー</h2>' +
      '<div class="vol-row">効果音 <input type="range" id="m-sfx" min="0" max="1" step="0.05" value="' + AU.st.sfx + '">　音楽 <input type="range" id="m-bgm" min="0" max="1" step="0.05" value="' + AU.st.bgm + '"></div>' +
      '<div class="vol-row"><label><input type="checkbox" id="m-mute"' + (AU.st.mute ? ' checked' : '') + '> 音を消す（M）</label></div>' +
      '<p class="sub" style="font-size:12px;color:#7a6650">街は毎朝と、かけらを置いたときに自動で保存されます。</p>' +
      '<div class="modal-btns"><button class="main" id="m-back">つづける</button><button id="m-howto">あそびかた</button><button id="m-title">タイトルへ</button></div>',
      () => { G.paused = prevPaused; });
    $('m-sfx').oninput = e => AU.setVol('sfx', +e.target.value);
    $('m-bgm').oninput = e => AU.setVol('bgm', +e.target.value);
    $('m-mute').onchange = () => AU.toggleMute();
    $('m-back').onclick = () => { AU.SFX.click(); close(); };
    $('m-howto').onclick = () => { AU.SFX.click(); UI.howto(() => { G.paused = prevPaused; }); };
    $('m-title').onclick = () => { AU.SFX.click(); G.save(); UI.closeModal(); G.toTitle(); };
  };

  UI.book = function () {
    const S = G.S;
    if (!S) return;
    let h = '<h2>名所帳</h2><p style="font-size:12.5px;color:#7a6650">谷のあちこちにある名所。そばに合う施設を置くと、その施設の★が1つ増え、ここに記される。</p><div class="book">';
    const where = { A: 'はじまりの谷', B: '東の森', C: '南の入り江', D: '北の岩山', E: '西の高原', F: '西の高原' };
    for (const k in MEISHO) {
      const m = MEISHO[k];
      const f = S.found[k];
      const regIdx = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 4 }[k];
      const open = S.unlocked[regIdx];
      h += '<div class="ent ' + (f ? 'found' : '') + '"><b>' + (open ? m.name : '？？？') + '</b>　<span class="where">' + where[k] + '</span><br>';
      if (f) h += esc(m.text) + '<br><span class="where">' + f + '日目に見つけた／★が増える：' + m.boost.map(t => TYPES[t].name).join('・') + '</span>';
      else if (open) h += '<span class="where">そばに置くと★が増える：' + m.boost.map(t => TYPES[t].name).join('・') + '</span>';
      else h += '<span class="where">まだ霧の向こう</span>';
      h += '</div>';
    }
    h += '</div><div class="modal-btns"><button class="main" id="m-ok">とじる</button></div>';
    const prevPaused = G.paused;
    G.paused = true;
    const close = modal(h, () => { G.paused = prevPaused; });
    $('m-ok').onclick = () => { AU.SFX.click(); close(); };
  };

  UI.confirmNew = function (yes) {
    const close = modal('<h2>はじめから</h2><p>保存してある街は消えます。はじめから遊びますか？</p><div class="modal-btns"><button class="main" id="m-yes">はじめから</button><button id="m-no">やめる</button></div>');
    $('m-yes').onclick = () => { close(); yes(); };
    $('m-no').onclick = () => close();
  };

  UI.ending = function (stats, onContinue, onTitle) {
    const h = '<h2>谷の鐘が鳴った</h2>' +
      '<p>鐘の音は、谷じゅうの屋根をこえて、雲の上まで届いた。<br>空くじらが、ゆっくりと輪をえがいて降りてくる。<br>この谷は、くじらがかならず立ち寄る街になった。</p>' +
      '<div class="stats">' +
      '<span>かかった日数</span><b>' + stats.days + ' 日</b>' +
      '<span>人口</span><b>' + stats.pop + ' 人</b>' +
      '<span>置いたかけら</span><b>' + stats.pieces + ' 個</b>' +
      '<span>施設の★の平均</span><b>' + stats.star + '</b>' +
      '<span>見つけた名所</span><b>' + stats.meisho + ' / 6</b>' +
      '</div>' +
      '<p style="font-size:12.5px;color:#7a6650;text-align:center">このまま街づくりを続けられます。屋敷を増やしたり、残りの名所を探したりしてみよう。</p>' +
      '<div class="modal-btns"><button class="main" id="m-cont">街づくりを続ける</button><button id="m-title">タイトルへ</button></div>';
    const close = modal(h);
    $('m-cont').onclick = () => { AU.SFX.click(); close(); onContinue(); };
    $('m-title').onclick = () => { AU.SFX.click(); close(); onTitle(); };
  };

  UI.$ = $;
  UI.gimg = gimg;
  UI.UNLOCK_AT = UNLOCK_AT;
  root.MKUI = UI;
})(window);

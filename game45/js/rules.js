/*
 * 一手泥棒 ― ルールエンジン
 * 描画に依存しない純粋なロジック。ブラウザでは window.ITTE.Rules、Node では require で使う。
 *
 * 1手番の流れ
 *   1. 怪盗の行動（盗んで使う／1マス移動／見送る）
 *   2. 盗まれなかった敵が、番号順に予告どおりの技を実行する
 *   3. 敵が向き直る（盾兵は一歩近づいてから）。次の予告が決まる
 * 予告は「敵の位置からの向き」で決まる。敵が押し出されると、予告もいっしょに動く。
 */
(function (root) {
  'use strict';

  var W = 5, H = 5;
  // 向き：0=上 1=右 2=下 3=左
  var DX = [0, 1, 0, -1];
  var DY = [-1, 0, 1, 0];
  var DIR_NAME = ['上', '右', '下', '左'];

  var TECH = {
    thrust: { id: 'thrust', name: '突き', glyph: '突', short: '隣を突いて1ダメージ、押し出す',
      desc: '隣のマスを突いて1ダメージ。倒れなければ1マス押し出す。押した先に壁や兵がいれば、ぶつかった両方に1ダメージ。' },
    shot: { id: 'shot', name: '砲撃', glyph: '砲', short: 'まっすぐ撃ち、最初の相手に1ダメージ',
      desc: 'まっすぐ撃ち、最初に当たった相手に1ダメージ。穴の上は飛び越える。柱で止まる。' },
    hook: { id: 'hook', name: '鉤縄', glyph: '鉤', short: '最初の相手を目の前まで引き寄せる',
      desc: 'まっすぐ投げ、最初に当たった相手を目の前まで引き寄せる。引きずる途中に穴があれば、兵は落ちる。' },
    bomb: { id: 'bomb', name: '爆弾', glyph: '爆', short: '2マス先へ投げ、十字に1ダメージ',
      desc: '2マス先へ放り投げ、そのマスと上下左右の5マスに1ダメージ。間にいる相手は飛び越える。' },
    swap: { id: 'swap', name: '入替', glyph: '替', short: '最初の相手と位置を入れ替える',
      desc: 'まっすぐ光を放ち、最初に当たった相手と位置を入れ替える。' }
  };

  var KIND = {
    thief: { name: '怪盗', hp: 3 },
    shield: { name: '盾兵', tech: 'thrust', mobile: true, hp: 1, rule: '毎手番、怪盗へ一歩近づく。縦か横に並んだら怪盗の方を向く。' },
    cannon: { name: '砲兵', tech: 'shot', hp: 1, rule: 'その場を動かない。怪盗と縦か横に並ぶと、そちらへ向き直る。' },
    hook: { name: '鉤兵', tech: 'hook', hp: 1, rule: 'その場を動かない。怪盗と縦か横に並ぶと、そちらへ向き直る。' },
    bomber: { name: '爆弾兵', tech: 'bomb', hp: 1, rule: 'その場を動かない。怪盗が爆風に入る向きがあれば、そちらへ向き直る。' },
    mirror: { name: '鏡兵', tech: 'swap', hp: 1, rule: 'その場を動かない。怪盗と縦か横に並ぶと、そちらへ向き直る。' },
    boss: { name: '零時', tech: 'copy', hp: 6, rule: '直前の手番に怪盗が盗んで使った技を真似る。怪盗と並ぶと向き直る。' },
    keg: { name: '火薬樽', object: true, hp: 1, rule: '壊れると上下左右の4マスに1ダメージの爆発を起こす。' }
  };

  function inB(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }

  // ---------------------------------------------------------------- 状態
  function createState(floor) {
    var S = {
      fid: floor.id,
      map: floor.map.slice(),
      units: [],
      turn: 0,
      status: 'play',
      lastTech: null,
      st: newStats(),
      kq: []
    };
    var id = 0;
    floor.units.forEach(function (d) {
      var k = KIND[d.k];
      if (!k) throw new Error('unknown kind ' + d.k);
      var hp = d.hp || k.hp;
      S.units.push({
        id: id++, k: d.k, x: d.x, y: d.y, hp: hp, mhp: hp,
        cap: !!d.cap, o: d.o || 0, face: d.face != null ? d.face : 2,
        stay: !!d.stay, alive: true, intent: null, robbed: false,
        name: d.name || null
      });
    });
    // 最初の予告：通常の規則で決める（移動はしない）。並んでいない兵は face の向きのまま
    S.units.forEach(function (u) {
      if (u.k === 'thief' || KIND[u.k].object) return;
      aimOne(S, null, u, false);
    });
    return S;
  }

  function newStats() {
    return { dmg: 0, steals: 0, moves: 0, waits: 0, ff: 0, ffKills: 0, kills: 0,
      finisher: null, finishHow: null, finishTech: null, maxFfTurn: 0, stolen: {} };
  }

  function clone(S) {
    var units = new Array(S.units.length);
    for (var i = 0; i < S.units.length; i++) {
      var u = S.units[i];
      units[i] = {
        id: u.id, k: u.k, x: u.x, y: u.y, hp: u.hp, mhp: u.mhp, cap: u.cap, o: u.o, face: u.face,
        stay: u.stay, alive: u.alive, intent: u.intent ? { tech: u.intent.tech, dir: u.intent.dir } : null,
        robbed: u.robbed, name: u.name
      };
    }
    var st = {};
    for (var key in S.st) st[key] = S.st[key];
    st.stolen = {};
    for (var key2 in S.st.stolen) st.stolen[key2] = S.st.stolen[key2];
    return { fid: S.fid, map: S.map, units: units, turn: S.turn, status: S.status, lastTech: S.lastTech, st: st, kq: [] };
  }

  function cell(S, x, y) {
    if (!inB(x, y)) return null;
    return S.map[y].charAt(x);
  }
  function unitAt(S, x, y) {
    for (var i = 0; i < S.units.length; i++) {
      var u = S.units[i];
      if (u.alive && u.x === x && u.y === y) return u;
    }
    return null;
  }
  function byId(S, id) {
    for (var i = 0; i < S.units.length; i++) if (S.units[i].id === id) return S.units[i];
    return null;
  }
  function thiefOf(S) {
    for (var i = 0; i < S.units.length; i++) if (S.units[i].k === 'thief') return S.units[i];
    return null;
  }
  function isFree(S, x, y) {
    var c = cell(S, x, y);
    if (c === null || c === '#' || c === 'o') return false;
    return !unitAt(S, x, y);
  }
  function over(S) { return S.status !== 'play'; }
  function enemies(S) {
    var list = [];
    for (var i = 0; i < S.units.length; i++) {
      var u = S.units[i];
      if (u.alive && u.k !== 'thief' && !KIND[u.k].object) list.push(u);
    }
    list.sort(function (a, b) { return a.o - b.o || a.id - b.id; });
    return list;
  }
  function techOf(S, u) {
    var t = KIND[u.k].tech;
    if (t === 'copy') return S.lastTech || 'shot';
    return t;
  }

  // ---------------------------------------------------------------- 効果
  function damage(S, ev, u, n, by, how) {
    if (!u.alive || over(S)) return;
    u.hp -= n;
    ev.push({ t: 'dmg', u: u.id, n: n, by: by, how: how, hp: u.hp });
    var src = by != null ? byId(S, by) : null;
    if (u.k === 'thief') {
      S.st.dmg += n;
    } else if (src && src.k !== 'thief' && u.k !== 'keg') {
      S.st.ff++;
      S._ffTurn = (S._ffTurn || 0) + 1;
    }
    if (u.hp <= 0) kill(S, ev, u, by, how);
  }

  function kill(S, ev, u, by, how) {
    u.alive = false;
    u.hp = 0;
    ev.push({ t: 'die', u: u.id, by: by, how: how });
    var src = by != null ? byId(S, by) : null;
    if (u.k === 'thief') {
      if (S.status === 'play') {
        S.status = 'lose';
        S.st.loseBy = by;
        ev.push({ t: 'lose', by: by });
      }
      return;
    }
    if (u.k === 'keg') {
      if (how !== 'fall') S.kq.push({ x: u.x, y: u.y, by: by, id: u.id });
      return;
    }
    S.st.kills++;
    if (src && src.k !== 'thief') S.st.ffKills++;
    if (u.cap || u.k === 'boss') {
      var anyLeft = false;
      for (var i = 0; i < S.units.length; i++) {
        var v = S.units[i];
        if (v.alive && (v.cap || v.k === 'boss')) anyLeft = true;
      }
      if (!anyLeft && S.status === 'play') {
        S.status = 'win';
        S.st.finisher = by;
        S.st.finishHow = how;
        S.st.finishTech = S._curTech || null;
        S.st.finishFrom = (src && src.k === 'thief') ? (S._stealFrom != null ? S._stealFrom : null) : null;
        S.st.finishTurnAction = S._actType || null;
        ev.push({ t: 'win', by: by, how: how });
      }
    }
  }

  function flushKegs(S, ev) {
    var guard = 0;
    while (S.kq.length && !over(S) && guard++ < 64) {
      var k = S.kq.shift();
      var cells = [];
      for (var d = 0; d < 4; d++) {
        var nx = k.x + DX[d], ny = k.y + DY[d];
        if (inB(nx, ny)) cells.push([nx, ny]);
      }
      ev.push({ t: 'keg', u: k.id, at: [k.x, k.y], cells: cells, by: k.by });
      for (var i = 0; i < cells.length; i++) {
        if (over(S)) break;
        var v = unitAt(S, cells[i][0], cells[i][1]);
        if (v) damage(S, ev, v, 1, k.by, 'keg');
      }
    }
  }

  function fall(S, ev, u, by) {
    ev.push({ t: 'fall', u: u.id, at: [u.x, u.y] });
    kill(S, ev, u, by, 'fall');
  }

  function push(S, ev, u, d, by) {
    if (!u.alive || over(S)) return;
    var nx = u.x + DX[d], ny = u.y + DY[d];
    var c = cell(S, nx, ny);
    if (c === null || c === '#') {
      ev.push({ t: 'bump', u: u.id, at: [nx, ny], dir: d, wall: true });
      damage(S, ev, u, 1, by, 'bump');
      return;
    }
    var v = unitAt(S, nx, ny);
    if (v) {
      ev.push({ t: 'bump', u: u.id, other: v.id, at: [nx, ny], dir: d });
      damage(S, ev, u, 1, by, 'bump');
      damage(S, ev, v, 1, by, 'bump');
      return;
    }
    if (c === 'o' && u.k === 'thief') {
      // 怪盗はワイヤーで縁にとどまる（壁と同じ扱い）
      ev.push({ t: 'bump', u: u.id, at: [nx, ny], dir: d, wall: true, pit: true });
      damage(S, ev, u, 1, by, 'bump');
      return;
    }
    ev.push({ t: 'push', u: u.id, from: [u.x, u.y], to: [nx, ny], dir: d });
    u.x = nx; u.y = ny;
    if (c === 'o') fall(S, ev, u, by);
  }

  // まっすぐ進む技の軌跡：最初の兵で止まる。柱・盤外で止まる。穴は飛び越える。
  function trace(S, x, y, d) {
    var path = [];
    var cx = x, cy = y;
    for (;;) {
      cx += DX[d]; cy += DY[d];
      var c = cell(S, cx, cy);
      if (c === null) return { path: path, hit: null, end: [cx, cy], stop: 'edge' };
      if (c === '#') return { path: path, hit: null, end: [cx, cy], stop: 'pillar' };
      var v = unitAt(S, cx, cy);
      path.push([cx, cy]);
      if (v) return { path: path, hit: v, end: [cx, cy], stop: 'unit' };
    }
  }

  function pull(S, ev, t, user, d) {
    var back = (d + 2) % 4;
    var path = [[t.x, t.y]];
    for (;;) {
      var nx = t.x + DX[back], ny = t.y + DY[back];
      if (nx === user.x && ny === user.y) break;
      var c = cell(S, nx, ny);
      if (c === null || c === '#' || unitAt(S, nx, ny)) break;
      if (c === 'o') {
        if (t.k === 'thief') break;
        t.x = nx; t.y = ny; path.push([nx, ny]);
        ev.push({ t: 'pull', u: t.id, path: path, by: user.id });
        fall(S, ev, t, user.id);
        return;
      }
      t.x = nx; t.y = ny; path.push([nx, ny]);
    }
    if (path.length > 1) ev.push({ t: 'pull', u: t.id, path: path, by: user.id });
  }

  function useTech(S, ev, user, tech, d) {
    S._curTech = tech;
    var tr, v;
    if (tech === 'thrust') {
      var tx = user.x + DX[d], ty = user.y + DY[d];
      v = unitAt(S, tx, ty);
      ev.push({ t: 'thrust', u: user.id, dir: d, cell: [tx, ty], hit: v ? v.id : null });
      if (v) {
        damage(S, ev, v, 1, user.id, 'tech');
        if (v.alive && !over(S)) push(S, ev, v, d, user.id);
      }
    } else if (tech === 'shot') {
      tr = trace(S, user.x, user.y, d);
      ev.push({ t: 'shot', u: user.id, dir: d, path: tr.path, hit: tr.hit ? tr.hit.id : null, end: tr.end, stop: tr.stop });
      if (tr.hit) damage(S, ev, tr.hit, 1, user.id, 'tech');
    } else if (tech === 'hook') {
      tr = trace(S, user.x, user.y, d);
      ev.push({ t: 'hook', u: user.id, dir: d, path: tr.path, hit: tr.hit ? tr.hit.id : null, end: tr.end, stop: tr.stop });
      if (tr.hit) pull(S, ev, tr.hit, user, d);
    } else if (tech === 'bomb') {
      var cx = user.x + 2 * DX[d], cy = user.y + 2 * DY[d];
      if (!inB(cx, cy)) {
        ev.push({ t: 'bomb', u: user.id, dir: d, target: null, cells: [] });
      } else {
        var cells = [[cx, cy]];
        for (var k = 0; k < 4; k++) {
          var nx = cx + DX[k], ny = cy + DY[k];
          if (inB(nx, ny)) cells.push([nx, ny]);
        }
        ev.push({ t: 'bomb', u: user.id, dir: d, target: [cx, cy], cells: cells });
        for (var i = 0; i < cells.length; i++) {
          if (over(S)) break;
          v = unitAt(S, cells[i][0], cells[i][1]);
          if (v) damage(S, ev, v, 1, user.id, 'blast');
        }
      }
    } else if (tech === 'swap') {
      tr = trace(S, user.x, user.y, d);
      ev.push({ t: 'swap', u: user.id, dir: d, path: tr.path, hit: tr.hit ? tr.hit.id : null, end: tr.end, stop: tr.stop });
      if (tr.hit) {
        var ax = user.x, ay = user.y;
        var h = tr.hit;
        ev.push({ t: 'swapped', a: user.id, b: h.id, pa: [ax, ay], pb: [h.x, h.y] });
        user.x = h.x; user.y = h.y;
        h.x = ax; h.y = ay;
      }
    }
    flushKegs(S, ev);
    S._curTech = null;
  }

  // ---------------------------------------------------------------- 敵の思考
  // 怪盗のいる方角：差の大きい軸。同じなら今の向きを保ち、どちらでもなければ縦。
  function dirToward(ux, uy, tx, ty, cur) {
    var dx = tx - ux, dy = ty - uy;
    var ax = Math.abs(dx), ay = Math.abs(dy);
    var v = dy < 0 ? 0 : 2, h = dx > 0 ? 1 : 3;
    if (ay > ax) return v;
    if (ax > ay) return h;
    if (ax === 0) return cur;
    if (cur === v || cur === h) return cur;
    return v;
  }

  function stepDir(S, u, th) {
    var dx = th.x - u.x, dy = th.y - u.y;
    if (Math.abs(dx) + Math.abs(dy) <= 1) return null;
    var prim = dirToward(u.x, u.y, th.x, th.y, u.face);
    var cands = [prim];
    if (prim === 0 || prim === 2) { if (dx !== 0) cands.push(dx > 0 ? 1 : 3); }
    else { if (dy !== 0) cands.push(dy > 0 ? 2 : 0); }
    for (var i = 0; i < cands.length; i++) {
      var d = cands[i];
      if (isFree(S, u.x + DX[d], u.y + DY[d])) return d;
    }
    return null;
  }

  // 爆風（2マス先の十字）に怪盗が入る向き。中心に入る向きを優先。なければ null
  function bombDir(S, u, th, cur) {
    var d;
    for (d = 0; d < 4; d++) {
      if (u.x + 2 * DX[d] === th.x && u.y + 2 * DY[d] === th.y) return d;
    }
    var order = [cur, 0, 1, 2, 3];
    for (var i = 0; i < order.length; i++) {
      d = order[i];
      var cx = u.x + 2 * DX[d], cy = u.y + 2 * DY[d];
      if (!inB(cx, cy)) continue;
      if (Math.abs(cx - th.x) + Math.abs(cy - th.y) === 1) return d;
    }
    return null;
  }

  // 縦か横に並んでいれば、怪盗の方向。並んでいなければ null
  function sightDir(u, th) {
    if (u.x === th.x && u.y !== th.y) return th.y < u.y ? 0 : 2;
    if (u.y === th.y && u.x !== th.x) return th.x > u.x ? 1 : 3;
    return null;
  }

  // 向き直りの規則：
  //   縦か横に並んだ怪盗の方へ振り向く。並んでいなければ向きはそのまま。
  //   盾兵は先に一歩近づき、並ばなかったら進んだ向きを向く。
  //   爆弾兵は怪盗が爆風に入る向きがあればそちらへ。
  function aimOne(S, ev, u, allowMove) {
    var th = thiefOf(S);
    var K = KIND[u.k];
    if (K.object || !th) return;
    var moved = null;
    if (allowMove && K.mobile && !u.stay) {
      var md = stepDir(S, u, th);
      if (md != null) {
        var from = [u.x, u.y];
        u.x += DX[md]; u.y += DY[md];
        moved = md;
        if (ev) ev.push({ t: 'move', u: u.id, from: from, to: [u.x, u.y], dir: md });
      }
    }
    var tech = techOf(S, u);
    var dir = u.face;
    if (tech === 'bomb') {
      var bd = bombDir(S, u, th, u.face);
      if (bd != null) dir = bd;
      else if (sightDir(u, th) != null) dir = sightDir(u, th);
      else if (moved != null) dir = moved;
    } else {
      var sd = sightDir(u, th);
      if (sd != null) dir = sd;
      else if (moved != null) dir = moved;
    }
    u.face = dir;
    u.intent = { tech: tech, dir: dir };
    if (ev) ev.push({ t: 'aim', u: u.id, tech: tech, dir: dir });
  }

  // ---------------------------------------------------------------- 1手番
  function legal(S, a) {
    if (over(S)) return false;
    var th = thiefOf(S);
    if (a.type === 'move') return isFree(S, th.x + DX[a.dir], th.y + DY[a.dir]);
    if (a.type === 'wait') return true;
    if (a.type === 'steal') {
      var e = byId(S, a.target);
      return !!(e && e.alive && e.intent && !e.robbed && a.dir >= 0 && a.dir < 4);
    }
    return false;
  }

  // opts.playerOnly：怪盗の行動だけを適用（予告の描き直し用）
  function step(S0, a, opts) {
    opts = opts || {};
    if (!legal(S0, a)) return null;
    var S = clone(S0);
    var ev = [];
    var th = thiefOf(S);
    S._ffTurn = 0;
    S._actType = a.type;
    S._stealFrom = null;
    if (a.type === 'move') {
      var from = [th.x, th.y];
      th.x += DX[a.dir]; th.y += DY[a.dir];
      ev.push({ t: 'move', u: th.id, from: from, to: [th.x, th.y], dir: a.dir });
      S.st.moves++;
      S.lastTech = null;
    } else if (a.type === 'wait') {
      ev.push({ t: 'wait', u: th.id });
      S.st.waits++;
      S.lastTech = null;
    } else {
      var e = byId(S, a.target);
      var tech = e.intent.tech;
      e.robbed = true;
      ev.push({ t: 'steal', u: th.id, from: e.id, tech: tech, dir: a.dir });
      S.st.steals++;
      S.st.stolen[tech] = (S.st.stolen[tech] || 0) + 1;
      S._stealFrom = e.id;
      useTech(S, ev, th, tech, a.dir);
      S.lastTech = tech;
    }
    S.turn++;
    if (opts.playerOnly) { finishTurn(S); return { S: S, ev: ev }; }

    // 敵の手番：番号順
    if (!over(S)) {
      ev.push({ t: 'phase', name: 'enemy' });
      var list = enemies(S);
      for (var i = 0; i < list.length; i++) {
        if (over(S)) break;
        var u = list[i];
        if (!u.alive || !u.intent) continue;
        if (u.robbed) { ev.push({ t: 'skip', u: u.id }); continue; }
        ev.push({ t: 'act', u: u.id, tech: u.intent.tech, dir: u.intent.dir });
        useTech(S, ev, u, u.intent.tech, u.intent.dir);
      }
    }
    // 向き直り
    if (!over(S)) {
      ev.push({ t: 'phase', name: 'aim' });
      var list2 = enemies(S);
      for (var j = 0; j < list2.length; j++) {
        list2[j].robbed = false;
        aimOne(S, ev, list2[j], true);
      }
    }
    finishTurn(S);
    return { S: S, ev: ev };
  }

  function finishTurn(S) {
    if ((S._ffTurn || 0) > S.st.maxFfTurn) S.st.maxFfTurn = S._ffTurn;
    delete S._ffTurn;
    delete S._curTech;
    delete S._actType;
    delete S._stealFrom;
    S.kq = [];
  }

  // ---------------------------------------------------------------- 妙技（階ごとの特別な勝ち方）
  var TRICKS = {
    capOwn: { label: '隊長から盗んだ技で、隊長にとどめ', test: function (S) { var f = S.st.finishFrom; var u = f != null ? byId(S, f) : null; return !!(u && (u.cap || u.k === 'boss')); } },
    noSteal: { label: '一度も盗まずに勝つ', test: function (S) { return S.st.steals === 0; } },
    borrowed: { label: '残した敵の攻撃でとどめ', test: function (S) { var u = S.st.finisher != null ? byId(S, S.st.finisher) : null; return !!(u && u.k !== 'thief'); } },
    waitWin: { label: '見送って決着させる', test: function (S) { return S.st.finishTurnAction === 'wait'; } },
    fallWin: { label: '隊長を奈落へ落とす', test: function (S) { return S.st.finishHow === 'fall'; } },
    kegWin: { label: '火薬樽の爆発でとどめ', test: function (S) { return S.st.finishHow === 'keg'; } },
    ff3: { label: '同士討ちを3回起こす', test: function (S) { return S.st.ff >= 3; } },
    ff4: { label: '同士討ちを4回起こす', test: function (S) { return S.st.ff >= 4; } },
    noMove: { label: '一歩も動かずに勝つ', test: function (S) { return S.st.moves === 0; } },
    allDown: { label: '兵を全員倒して勝つ', test: function (S) {
      for (var i = 0; i < S.units.length; i++) { var u = S.units[i]; if (u.alive && u.k !== 'thief' && u.k !== 'keg') return false; }
      return true; } },
    oneTurn: { label: '1手で勝つ', test: function (S) { return S.turn === 1; } },
    bumpWin: { label: '衝突でとどめを刺す', test: function (S) { return S.st.finishHow === 'bump'; } },
    stealOnce: { label: '盗むのは1回だけ', test: function (S) { return S.st.steals <= 1; } }
  };

  // 可能な行動の一覧
  function actions(S) {
    var list = [];
    if (over(S)) return list;
    var th = thiefOf(S);
    for (var d = 0; d < 4; d++) {
      if (isFree(S, th.x + DX[d], th.y + DY[d])) list.push({ type: 'move', dir: d });
    }
    list.push({ type: 'wait' });
    var es = enemies(S);
    for (var i = 0; i < es.length; i++) {
      if (!es[i].intent) continue;
      for (var k = 0; k < 4; k++) list.push({ type: 'steal', target: es[i].id, dir: k });
    }
    return list;
  }

  // 手番の区切りでの状態の識別子（探索用）
  function key(S) {
    var s = (S.lastTech || '-') + S.status;
    for (var i = 0; i < S.units.length; i++) {
      var u = S.units[i];
      if (!u.alive) { s += '|x'; continue; }
      s += '|' + u.x + u.y + u.hp + (u.intent ? u.intent.tech.charAt(0) + u.intent.dir : '-') + u.face;
    }
    return s;
  }

  // 敵の手番で怪盗が受けるダメージ（予告の安全確認用）
  function threatToThief(S, a) {
    var r = step(S, a);
    if (!r) return null;
    var th0 = thiefOf(S);
    var hits = [];
    var dmg = 0;
    for (var i = 0; i < r.ev.length; i++) {
      var e = r.ev[i];
      if (e.t === 'dmg' && e.u === th0.id) { dmg += e.n; hits.push(e.by); }
    }
    return { dmg: dmg, by: hits, status: r.S.status, result: r };
  }

  function actionLabel(S, a) {
    if (a.type === 'move') return '移動' + DIR_NAME[a.dir];
    if (a.type === 'wait') return '見送り';
    var e = byId(S, a.target);
    return '盗' + (e ? TECH[e.intent.tech].glyph : '?') + '#' + (e ? e.o : '?') + DIR_NAME[a.dir];
  }

  var Rules = {
    W: W, H: H, DX: DX, DY: DY, DIR_NAME: DIR_NAME, TECH: TECH, KIND: KIND, TRICKS: TRICKS,
    createState: createState, clone: clone, step: step, legal: legal, actions: actions, key: key,
    cell: cell, unitAt: unitAt, byId: byId, thiefOf: thiefOf, enemies: enemies, isFree: isFree,
    trace: trace, dirToward: dirToward, threatToThief: threatToThief, actionLabel: actionLabel, inB: inB
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Rules;
  else { root.ITTE = root.ITTE || {}; root.ITTE.Rules = Rules; }
})(typeof window !== 'undefined' ? window : this);

/* 操作盤。画面の状態は s にまとめ、URL の検索文字列と行き来させる。保存領域は使わない。 */
((A, H) => {
  'use strict';
  const $ = id => document.getElementById(id), canvas = $('picture'), ctx = canvas.getContext('2d'), V = A.view, W = A.world, B = A.bench, { round, min, max, hypot, floor } = Math, clamp = A.clamp;
  const s = V.base(), TABS = { set: '集合', one: '個別', compare: '新旧比較', scene: '場面', scale: '構造物', trees: '樹木', see: '見分け', bench: '計測' };
  const TITLES = { set: '同じ地面に立つ五つの自然物', one: '一点の素描', compare: '現行の絵と新しい絵', scene: '冒険の風景に置く', scale: '構造物の大きさ', trees: '骨格から育つ木々', see: 'どれが調べられる物か', bench: '描画性能' };
  const SUBS = { set: '並べ方', one: '素材帳', compare: '比べる素材', scene: '舞台と配置', scale: '倍率を試す', trees: '木立', see: '見分けの試験', bench: '計測条件' };
  const NOTES = {
    set: 'フィンの高さは274。新旧を切り替え、線や明暗のなじみを見比べられます。素材を押すと個別の画面へ移ります。',
    one: '状態を押すと、魔法がかかる瞬間も再生します。下の六つは番号の違う同じ素材です。← → で番号を送れます。',
    compare: '左右は、大きさ・接地点・背景・明るさ・状態をすべてそろえています。上が拡大、下が通常の大きさです。',
    scene: '素材とフィンはドラッグで動かせます。「半分ずつ」では、境目の位置を変えながら同じ場所を見比べられます。背景の木も新しい木へ差し替えています。',
    scale: '街灯・井戸・道しるべ・荷車は現在の絵のままです。本編の配置倍率（街灯1.24、ほか1.00）に掛けています。破線はフィンの身長です。',
    trees: '同じ番号からは、いつも同じ木が育ちます。木を押すと拡大します。「森を歩く」は番号を変えるたびに別の林になります。',
    see: '調べられると思う物を押してください。目印は出ません。見当をつけたら「答え合わせ」を押します。',
    bench: '計測中はこのタブを前面にしてください。数値はこのブラウザーでの描画命令の時間とフレーム間隔で、ほかの環境の性能を示すものではありません。'
  };
  const ICON = { play: 'M6 4v16l13-8Z', pause: 'M7 5h3v14H7ZM14 5h3v14h-3Z', hide: 'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', show: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6', png: 'M4 15v6h16v-6M12 3v12m-5-5 5 5 5-5', plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', link: 'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1.500 1.500M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1.500-1.500' };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  for (const k in ICON) if ($(k)) { $(k).innerHTML = icon(k) + ({ png: 'PNG', link: 'URL' }[k] || ''); $(k).ariaLabel = $(k).title; }

  // ---- URL ----
  const PLAIN = ['tab', 'kind', 'role', 'ver', 'bg', 'look', 'place', 'time', 'plan', 'tview', 'season', 'task', 'res'], NUM = ['lod', 'cut', 'struct', 'small', 'first', 'far', 'quiz', 'shrink', 'z', 'dx', 'dy', 'n', 't'], BOOL = ['names', 'guide', 'answer', 'even', 'cache', 'still'];
  function query() {
    const d = V.base(), q = new URLSearchParams(); PLAIN.forEach(k => { if (s[k] !== d[k]) q.set(k, s[k]); }); NUM.forEach(k => { if (k !== 't' && +s[k] !== d[k]) q.set(k, +(+s[k]).toFixed(3)); }); BOOL.forEach(k => { if (s[k] !== d[k]) q.set(k, s[k] ? 1 : 0); });
    const st = Object.keys(s.st).filter(k => s.st[k] !== 'normal').map(k => k + '.' + s.st[k]).join(), no = Object.keys(s.no).filter(k => s.no[k] !== d.no[k]).map(k => k + '.' + s.no[k]).join(), at = Object.entries(s.at).map(([k, p]) => `${k}.${round(p.x)}.${round(p.y)}`).join(); if (st) q.set('st', st); if (no) q.set('no', no); if (at) q.set('at', at); if (s.marks.length) q.set('marks', s.marks.join('.'));
    if (s.still && s.t) q.set('t', s.t.toFixed(2)); return q.toString();
  }
  const okay = { tab: TABS, kind: V.KINDS, role: { target: 1, scenery: 1 }, ver: { new: 1, old: 1, split: 1 }, bg: { ...V.PLAIN, ...V.PLACES }, look: { color: 1, gray: 1, ink: 1 }, place: V.PLACES, time: V.TIMES, plan: { all: 1, one: 1 }, tview: { grid: 1, one: 1, former: 1, forest: 1 }, season: { green: 1, autumn: 1, mix: 1 }, task: B.TASKS, res: Object.fromEntries(B.SIZES.map(k => [k, 1])) };
  const LIMITS = { lod: [0, 2], cut: [0, 100], struct: [80, 170], small: [70, 150], first: [1, 9000], far: [0, 1], quiz: [1, 9999], shrink: [25, 100], z: [.42, 6], dx: [-3, 3], dy: [-3, 3], n: [1, 30], t: [0, 60] };
  function read(str) {
    const q = new URLSearchParams(str); PLAIN.forEach(k => { const v = q.get(k); if (v && Object.hasOwn(okay[k], v)) s[k] = v; }); NUM.forEach(k => { const v = parseFloat(q.get(k)); if (Number.isFinite(v)) s[k] = clamp(v, ...LIMITS[k]); }); BOOL.forEach(k => { if (q.has(k)) s[k] = q.get(k) === '1'; });
    (q.get('st') || '').split(',').forEach(v => { const [k, x] = v.split('.'); if (Object.hasOwn(W.STATES, k) && Object.hasOwn(W.STATES[k], x)) s.st[k] = x; }); (q.get('no') || '').split(',').forEach(v => { const [k, x] = v.split('.'); if (Object.hasOwn(s.no, k) && +x > 0) s.no[k] = clamp(floor(+x), 1, 9999); }); (q.get('at') || '').split(',').forEach(v => { const [k, x, y] = v.split('.'); if (/^[a-z]+\d$/.test(k) && +x && +y) s.at[k] = { x: clamp(+x, 40, 1560), y: clamp(+y, 420, 640) }; });
    s.marks = (q.get('marks') || '').split('.').filter(v => /^\d+$/.test(v)).map(Number); s.first = floor(s.first); s.quiz = floor(s.quiz); s.lod = floor(s.lod);
  }
  let urlTimer; const remember = () => { clearTimeout(urlTimer); urlTimer = setTimeout(() => { const q = query(); try { history.replaceState(null, '', q ? '?' + q : location.pathname); } catch { /* file:// では書き換えられないことがある */ } }, 250); };

  // ---- 部品 ----
  const btn = (k, v, label, on, attr = '') => `<button data-key="${k}" data-value="${v}" ${on == null ? '' : `aria-pressed="${!!on}"`} ${attr}>${label}</button>`, all = (o, f) => Object.entries(o).map(([k, v]) => f(k, v)).join('');
  const many = (k, o, val = s[k]) => all(o, (x, n) => btn(k, x, n, x === String(val))), box = (n, h) => `<div class="box"><div class="label">${n}</div>${h}</div>`, grid = (k, n, o, val, c = 3) => box(n, `<div class="choices" style="--n:${c}">${many(k, o, val)}</div>`);
  const choose = (k, n, o, val = s[k]) => `<label>${n}<select data-key="${k}" id="f-${k}">${all(o, (x, v) => `<option value="${x}" ${x === String(val) ? 'selected' : ''}>${v}</option>`)}</select></label>`, line = (...a) => `<div class="line">${a.join('')}</div>`, ticks = (...a) => `<div class="switch">${a.join('')}</div>`, tick = (k, n) => btn(k, '!', n, s[k]);
  const range = (k, n, a, b, d, unit = '%', f = v => v) => `<label class="box"><span id="v-${k}">${f(s[k])}${unit}</span>${n}<input type="range" data-key="${k}" min="${a}" max="${b}" step="${d}" value="${s[k]}" aria-label="${n}"></label>`;
  const number = (kind, n = '生成番号') => `<div class="page">${btn('step', -1, '‹', null, 'aria-label="前の番号"')}<label>${n}<input type="number" min="1" max="9999" data-key="no" data-kind="${kind}" value="${kind === 'first' ? s.first : s.no[kind]}"></label>${btn('step', 1, '›', null, 'aria-label="次の番号"')}${btn('dice', kind, '別の番号')}</div>`;
  const states = kind => box(V.KINDS[kind], `<div class="tags">${all(W.STATES[kind], (x, v) => btn('state', kind + '.' + x, v[0], s.st[kind] === x))}</div>`);
  const VER = { new: '新しい絵', old: '現行' }, LOOK = { color: 'カラー', gray: '白黒', ink: 'シルエット' }, ROLE = { target: '調べられる物', scenery: '背景の飾り' }, BGS = { ...V.PLAIN, ...V.PLACES };
  const quality = () => grid('lod', '描画品質', { 2: 'High', 1: 'Standard', 0: 'Light' });

  function controls() {
    const m = s.tab, k = s.kind; let h = '', top = '';
    $('tabs').innerHTML = many('tab', TABS); $('plate').textContent = 'Plate 0' + (Object.keys(TABS).indexOf(m) + 1); $('title').textContent = m === 'one' ? V.KINDS[k] : TITLES[m]; $('subtitle').textContent = SUBS[m]; $('note').textContent = NOTES[m]; $('stats').hidden = m !== 'bench'; $('mat').className = V.full(s) || s.bg === 'night' || m === 'bench' ? 'dark' : s.bg === 'alpha' ? 'alpha' : ''; document.querySelector('section').classList.toggle('scene', V.full(s));
    if (m === 'set') { top = many('ver', VER); h += Object.keys(V.KINDS).map(states).join('') + line(choose('bg', '背景', BGS), choose('time', '明るさ', V.TIMES)) + line(choose('look', '見え方', LOOK), choose('role', '描き分け', ROLE)); }
    if (m === 'one') { top = many('look', LOOK); h += grid('kind', '素材', V.KINDS) + box('状態', `<div class="tags">${all(W.STATES[k], (x, v) => btn('state', k + '.' + x, v[0], s.st[k] === x))}</div>`) + `<p class="hint">${HINT[k + '.' + s.st[k]] || HINT[k]}</p>` + number(k) + (k === 'tree' ? '' : line(choose('role', '描き分け', ROLE), choose('ver', '絵', VER))) + line(choose('bg', '背景', V.PLAIN), choose('time', '明るさ', V.TIMES)) + box('素材だけを透過PNGで保存', ticks(btn('part', 1, '等倍'), btn('part', 2, '2倍'), btn('part', 4, '4倍'))); }
    if (m === 'compare') { top = many('look', { color: 'カラー', gray: '白黒', ink: 'シルエット' }); h += grid('kind', '素材', V.KINDS) + box('状態', `<div class="tags">${all(W.STATES[k], (x, v) => btn('state', k + '.' + x, v[0], s.st[k] === x))}</div>`) + number(k, '新しい絵の番号') + line(choose('bg', '背景', BGS), choose('time', '明るさ', V.TIMES)); }
    if (m === 'scene') { top = many('time', V.TIMES); h += grid('place', '場所', V.PLACES, s.place, 2) + grid('ver', '絵', { new: '新しい絵', old: '現行', split: '半分ずつ' }) + (s.ver === 'split' ? range('cut', '境目の位置', 0, 100, 1) : '') + ['rock', 'stone', 'bush', 'log'].map(states).join('') + ticks(btn('home', 1, '配置を戻す'), btn('home', 2, '状態を戻す')); }
    if (m === 'scale') { top = many('plan', { all: '三案を並べる', one: '一案を大きく' }); h += (s.plan === 'one' ? grid('struct', '構造物の倍率', { 100: '1.00', 115: '1.15', 134: '1.34' }, s.struct) + range('struct', '構造物（任意）', 80, 170, 1, '', v => (v / 100).toFixed(2)) : '') + range('small', '小物（石・しげみ・岩・丸太）', 70, 150, 1, '', v => (v / 100).toFixed(2)) + line(choose('bg', '背景', V.PLAIN), choose('time', '明るさ', V.TIMES)); }
    if (m === 'trees') { top = many('tview', { grid: '一覧', one: '一本とフィン', former: '現行と比較', forest: '森を歩く' }); h += number(['one', 'former'].includes(s.tview) ? 'tree' : 'first', ['one', 'former'].includes(s.tview) ? '木の番号' : '最初の番号') + grid('season', '季節', { green: '緑', autumn: '紅葉', mix: '混ぜる' }) + (s.tview === 'forest' ? grid('time', '明るさ', V.TIMES) : line(choose('bg', '背景', V.PLAIN), choose('look', '見え方', LOOK)) + grid('far', '距離', { 0: '近景', 1: '遠景' }, s.far, 2)); }
    if (m === 'see') { top = many('look', LOOK); const n = V.quiz(s).filter(it => it.role === 'target').length; h += grid('place', '場所', V.PLACES, s.place, 2) + `<div class="page">${btn('answer', '!', s.answer ? '答えを隠す' : '答え合わせ', null, 'class="primary"')}${btn('quiz', '+', '次の問題')}</div><p class="hint">選んだ物 ${s.marks.length}点${s.answer ? `　／　正解 ${n}点` : ''}</p>` + grid('time', '明るさ', V.TIMES) + grid('shrink', '表示の大きさ', { 100: '100%', 50: '50%', 25: '25%' }) + ticks(tick('even', 'すべて同じ描き方にする')); }
    if (m === 'bench') { h += line(choose('task', '描く物', B.TASKS), choose('n', '数', { 1: '1点', 10: '10点', 30: '30点' })) + line(choose('res', '解像度', Object.fromEntries(B.SIZES.map(k => [k, k]))), choose('ver', '絵', VER)) + ticks(tick('cache', '画像を保存して使い回す')) + ticks(btn('measure', 1, busy ? '計測中…' : 'この条件で計測', null, `class="primary" ${busy ? 'disabled' : ''}`), btn('copy', 1, '結果をコピー')); }
    else if (m !== 'scene') h += '';
    h += quality() + (m === 'bench' ? '' : ticks(tick('names', '名前'), ...(['set', 'one', 'compare', 'scene', 'see'].includes(m) ? [tick('guide', '接地点と範囲')] : []))) + (s.guide && ['set', 'one', 'compare', 'scene', 'see'].includes(m) ? '<p class="keys"><i style="--c:#d6304a"></i>接地点<i style="--c:#2f7fd6"></i>登録寸法<i style="--c:#d88a1f"></i>選択範囲<i style="--c:#7d7796"></i>絵の範囲</p>' : '');
    $('views').innerHTML = top; $('controls').innerHTML = h; sync();
  }
  const HINT = {
    rock: '平面で切り落とした塊を、面ごとに照らしています。', 'rock.hurt': '頂から下まで口の開いた裂け目。もとからある細い亀裂とは、太さ・深さ・足もとの破片で見分けます。', 'rock.hot': '冷えかけた表面の奥に、熱がこもっています。',
    stone: '角の取れた一つの丸み。白い石英の筋が目印です。', 'stone.up': '埋まっていた土と細い根が、底についてきます。', 'stone.big': '1.46倍を二段。大きくなっても、丸みと白い筋は岩と違います。',
    bush: '白い花は、ところどころに少しだけ。', 'bush.bloom': '白と桃の花が咲き広がり、花の枝が伸び、足もとに花びらが散ります。魔法の光が消えたあとも、花は残ります。', 'bush.burnt': '葉の多くが落ち、縮れた葉と枝が残ります。', 'bush.stone': '葉の重なりをそのまま残して、石になります。',
    log: '右に年輪、左に裂けた端。樹皮の描き方は広葉樹の幹と同じです。', 'log.fire': '割れ目の奥の熾火は素材側、炎は本編と共通の絵です。', 'log.burnt': '炭になった樹皮が、亀の甲のように割れています。', 'log.bloom': '倒れた木から若い芽が出て、花が咲きます。',
    tree: '番号ごとに、骨格から違う木が育ちます。', 'tree.autumn': '同じ骨格のまま、葉の色と足もとの落ち葉が変わります。'
  };
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0, raf = 0, dirty = true, projection, drag, timer, busy = false, report = '';
  s.still = !playing;
  function sync() { $('play').innerHTML = icon(playing ? 'pause' : 'play'); $('play').ariaLabel = playing ? '一時停止' : '再生'; $('fit').textContent = round(s.z * 100) + '%'; ['play', 'fit', 'plus', 'minus'].forEach(k => { $(k).disabled = s.tab === 'bench'; }); }
  function message(str) { clearTimeout(timer); $('message').textContent = str; $('message').hidden = false; timer = setTimeout(() => { $('message').hidden = true; }, 2300); }

  function paint() {
    if (busy) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (s.tab === 'bench') { const [W0, H0] = s.res.split('×').map(Number); if (canvas.width !== W0 || canvas.height !== H0) { canvas.width = W0; canvas.height = H0; } B.paint(ctx, s, s.t); dirty = false; return; }
    const r = min(2.25, 3840 / w, 2600 / h, max(devicePixelRatio, s.lod === 2 ? 1.6 : 1.2)), W1 = round(w * r), H1 = round(h * r); if (canvas.width !== W1 || canvas.height !== H1) { canvas.width = W1; canvas.height = H1; }
    ctx.setTransform(W1 / w, 0, 0, H1 / h, 0, 0); projection = V.art(ctx, w, h, s); dirty = false;
  }
  function refresh() { dirty = true; if (!raf) raf = requestAnimationFrame(step); }
  function step(now) {
    raf = 0; const run = (playing || s.fx) && !document.hidden && s.tab !== 'bench', dt = run && last ? min((now - last) / 1000, .1) : 0; last = run ? now : 0;
    if (dt) { if (playing) { s.still = false; s.t += dt; } if (s.fx) { s.fx.u += dt / 1.5; if (s.fx.u >= 1) s.fx = null; } } if (dirty || run) paint(); if (run) raf = requestAnimationFrame(step);
  }
  const updated = () => { last = 0; controls(); refresh(); remember(); }, fit = () => { s.z = 1; s.dx = s.dy = 0; };
  function setState(kind, to) { const from = s.st[kind]; if (from === to) return; s.st[kind] = to; if (s.ver !== 'old' && s.look === 'color') s.fx = { kind, from, to, u: 0 }; }
  async function measure() { if (busy) return; busy = true; controls(); $('stats').textContent = '計測中…'; try { const r = await B.measure(canvas, s, 180); report = B.report(r); $('stats').textContent = report; } finally { busy = false; controls(); } }
  function change(k, v) {
    if (busy) return;
    if (k === 'tab') { const keep = { kind: s.kind, st: s.st, no: s.no, lod: s.lod, names: s.names, place: s.place }; Object.assign(s, V.base({ ...keep, tab: v }), { still: !playing, fx: null }); if (v === 'one' && !s.kind) s.kind = 'rock'; $('stats').textContent = v === 'bench' ? '「この条件で計測」を押すと測ります。' : ''; V.release(); if (v !== 'scene' && v !== 'see') W.clearBoards(); }
    else if (k === 'state') { const [kind, to] = v.split('.'); setState(kind, to); }
    else if (k === 'step' || k === 'dice') { const kind = s.tab === 'trees' ? (['one', 'former'].includes(s.tview) ? 'tree' : 'first') : s.kind, cur = kind === 'first' ? s.first : s.no[kind], d = kind === 'first' && s.tview === 'grid' ? 12 : 1, to = k === 'dice' ? 1 + floor(Math.random() * 900) : max(1, cur + d * v); if (kind === 'first') s.first = to; else s.no[kind] = to; }
    else if (k === 'home') { if (v === '1') s.at = {}; else for (const q in s.st) s.st[q] = 'normal'; }
    else if (k === 'quiz') { s.quiz++; s.marks = []; s.answer = false; }
    else if (k === 'part') return part(+v);
    else if (k === 'measure') return void measure();
    else if (k === 'copy') { if (!report) return message('先に計測してください'); return copy(report, '計測結果をコピーしました'); }
    else { const b = typeof s[k] === 'boolean', n = typeof s[k] === 'number'; s[k] = b ? !s[k] : n ? +v : v; if (k === 'place') { s.marks = []; s.answer = false; s.at = {}; } if (['kind', 'tview', 'plan'].includes(k)) { fit(); s.fx = null; } if (k === 'kind' && s.kind === 'tree') s.ver = 'new'; if (k === 'bg' && V.PLACES[v] && s.time === undefined) s.time = 'day'; }
    updated();
  }
  function zoom(f, x = 0, y = 0) { if (s.tab === 'bench') return; const z = clamp(s.z * f, .42, 6); s.dx = x + (s.dx - x) * z / s.z; s.dy = y + (s.dy - y) * z / s.z; s.z = z; sync(); refresh(); remember(); }
  const point = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return { x, y, u: (x - projection.ox) / projection.k, v: (y - projection.oy) / projection.k }; };
  const copy = (str, ok) => { const no = () => message('コピーできませんでした。アドレス欄の URL をお使いください'); navigator.clipboard ? navigator.clipboard.writeText(str).then(() => message(ok), no) : no(); };
  const hud = b => { document.body.classList.toggle('clean', b); $('show').hidden = !b; refresh(); };
  const save = (cv, name) => cv.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); message(`PNG 保存　${cv.width} × ${cv.height}`); });
  // 1点だけを、背景も影もない透過画像にする
  function sprite(kind = s.kind, k = 2, o = {}) { const it = { kind, seed: s.no[kind], state: s.st[kind], role: s.role, ver: s.ver, still: true, flat: true, x: 0, y: 0, ...o }, v = W.view(it), b = A.bounds(kind, it.seed), m = 10, q = k * v.k, cv = H.pen.canvas(Math.ceil(b.w * q + m * 2), Math.ceil(b.h * q + m * 2)), g = cv.getContext('2d'); g.translate(m - b.x * q, m - b.y * q); g.scale(q, q); A.paint(g, kind, it.seed, { state: A.resolve(kind, v.s).state, up: !!v.s.up, role: kind === 'tree' ? 'scenery' : it.role, lod: s.lod, mag: v.mag, season: it.state === 'autumn' ? 'autumn' : undefined, cache: false, shadow: false }); return cv; }
  function part(k) { save(sprite(s.kind, k), `beyond9-${s.kind}-no${s.no[s.kind]}-${s.st[s.kind]}-${k}x.png`); }

  canvas.onpointerdown = e => { if (s.tab === 'bench' || !projection) return; const p = point(e), hit = projection.hit.slice().reverse().find(r => p.u >= r.x && p.u < r.x + r.w && p.v >= r.y && p.v < r.y + r.h); drag = { ...p, hit, dx: s.dx, dy: s.dy, from: s.tab === 'scene' && hit ? { x: hit.it.x, y: hit.it.y } : null }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!drag) return; const p = point(e), x = p.x - drag.x, y = p.y - drag.y; if (hypot(x, y) < 5 && !drag.moved) return; drag.moved = true; if (drag.from) s.at[drag.hit.id] = { x: round(clamp(drag.from.x + x / projection.k, 40, 1560)), y: round(clamp(drag.from.y + y / projection.k, 420, 640)) }; else { s.dx = drag.dx + x / canvas.clientWidth; s.dy = drag.dy + y / canvas.clientHeight; } refresh(); };
  canvas.onpointerup = () => { if (!drag) return; const { moved, hit } = drag; drag = null; if (moved) return remember(); if (!hit) return; if (s.tab === 'set' && V.KINDS[hit.id]) { change('tab', 'one'); change('kind', hit.id); } else if (hit.id === 'no') { s.no[s.kind] = hit.no; updated(); } else if (hit.id === 'tree') { s.no.tree = hit.no; s.tview = 'one'; fit(); updated(); } else if (hit.id === 'guess' && !s.answer) { s.marks = s.marks.includes(hit.i) ? s.marks.filter(i => i !== hit.i) : [...s.marks, hit.i]; updated(); } };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onwheel = e => { if (e.ctrlKey || s.tab === 'bench') return; e.preventDefault(); const p = point(e); zoom(Math.exp(-e.deltaY * .0012), p.x / canvas.clientWidth - .5, p.y / canvas.clientHeight - .5); };
  document.addEventListener('click', e => { const b = e.target.closest('button[data-key]'); if (b) change(b.dataset.key, b.dataset.value); });
  $('controls').onchange = e => { const k = e.target.dataset.key; if (k === 'no') { const v = clamp(floor(+e.target.value) || 1, 1, 9999), kind = e.target.dataset.kind; if (kind === 'first') s.first = v; else s.no[kind] = v; updated(); } else if (e.target.matches('select')) change(k, e.target.value); };
  $('controls').oninput = e => { if (e.target.type !== 'range') return; const k = e.target.dataset.key; s[k] = +e.target.value; $('v-' + k).textContent = k === 'cut' ? s[k] + '%' : (s[k] / 100).toFixed(2); refresh(); remember(); };
  $('play').onclick = () => { playing = !playing; last = 0; s.still = !playing; sync(); refresh(); remember(); };
  $('fit').onclick = () => { fit(); sync(); refresh(); remember(); }; $('plus').onclick = () => zoom(1.25); $('minus').onclick = () => zoom(.8); $('hide').onclick = () => hud(true); $('show').onclick = () => hud(false);
  $('png').onclick = () => { paint(); save(canvas, `beyond9-${s.tab}.png`); }; $('link').onclick = () => { const q = query(); copy(location.origin + location.pathname + (q ? '?' + q : ''), 'この表示の URL をコピーしました'); };
  $('reset').onclick = () => { const tab = s.tab; for (const k in s) delete s[k]; Object.assign(s, V.base({ tab }), { still: !playing }); A.bank.clear(); updated(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hud(false); if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select')) return; if (e.key.toLowerCase() === 'h') hud(!document.body.classList.contains('clean')); if (e.key === '0') $('fit').click(); if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); $('play').click(); } if (['one', 'compare', 'trees'].includes(s.tab) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); change('step', e.key === 'ArrowLeft' ? -1 : 1); } });
  new ResizeObserver(refresh).observe(canvas); document.addEventListener('visibilitychange', () => { last = 0; refresh(); });
  // 検査と撮影のための入口。同じ条件なら、いつでも同じ静止画になる
  window.lab = { s, change, paint, query, sprite, render(o = {}) { playing = false; for (const k in s) delete s[k]; const { st, no, ...rest } = o, d = V.base(); Object.assign(s, d, rest, { st: { ...d.st, ...st }, no: { ...d.no, ...no }, still: true }); controls(); paint(); }, get projection() { return projection; }, get playing() { return playing; } };
  read(location.search); if (new URLSearchParams(location.search).has('still')) playing = !s.still; else s.still = !playing; if (s.tab === 'bench') $('stats').textContent = '「この条件で計測」を押すと測ります。'; updated();
})(ObjectArt, HV);

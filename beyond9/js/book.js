/* 地図・魔法書・設定・しるべ・店 */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, U = HV.ui, WD = HV.WORDS, W = HV.world, G = HV.stage, K = HV.book = {}, se = n => HV.audio.se(n), H = HV.hash;
  const esc = U.esc;
  // ---- 地図 ----
  function paintMap(cv) { const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); const W1 = 1000, H1 = 520; c.fillStyle = P.lg(c, 0, 0, W1, H1, '#f6e4b8', '#ecd29a', '#f2dcaa'); c.fillRect(0, 0, W1, H1); for (let i = 0; i < 90; i++) P.e(c, H(i) * W1, H(i * 3) * H1, 20 + H(i * 5) * 50, 10 + H(i * 7) * 20, i % 2 ? 'rgba(160,110,60,.05)' : 'rgba(255,255,240,.10)');
    // 地図は開くときに一枚だけ焼く。目印の真下は淡く、周縁ほど濃い版画の線。
    const ink = '#795235', olive = '#8b975d';
    const hill = (x,y,w,h,col) => P.at(c,x,y,[w/100,h/40],0,()=>{
      P.p(c,'M-100 0C-63-18-47-40-3-40C42-40 66-12 100 0Q10 8-100 0',P.lg(c,0,-40,0,4,col,'#e0cf87','#ecd89f'),olive,1.6);
      for(let i=0;i<7;i++) P.line(c,[[18+i*9,-31+i*4],[5+i*9,-23+i*4]],'#92724872',1.8);
    });
    for(let i=0;i<17;i++)hill(60+i*61,166+H(i)*83,86,36+H(i*7)*47,'#c4c48a');
    for(let i=0;i<21;i++) {
      const x=16+i*49, y=102+H(i*5)*43;
      P.at(c,x,y,.59+H(i*7)*.4,0,()=>{
        P.p(c,'M-69-2L-40-42L-27-49L-4-104L10-88L29-56L42-51L68-9Q6 8-69-2',P.lg(c,0,-104,0,1,'#948298','#b39681','#e1c18c'),ink,2.3);
        P.p(c,'M-4-101L-12-43L-23-39L-11-36L-39-10L-15-17L-31-6L-65-3L-40-40L-26-48Z','#f5d7a3');
        P.p(c,'M-24-52L-4-102L9-87L30-53L15-68L18-55L2-68L-4-57L-8-76Z','#fff9db');
        for(let a=0;a<4;a++)P.line(c,[[1+a*10,-49+a*8],[8+a*10,-40+a*8],[19+a*10,-12+a]],'#855d4e99',2);
      });
    }
    hill(500,212,211,83,'#95b676');hill(249,419,180,60,'#b7c878');hill(110,420,112,48,'#8cb571');
    for (const [x,y,w,h] of [[129,324,108,45],[47,302,70,48],[265,278,53,34],[911,471,84,48],[881,439,47,50]]) {
      P.at(c,x,y,1,-.21,()=>{
        P.rr(c,-w/2,-h/2,w,h,10,'#dcac5890','#99734c88',1.5);
        for(let a=7;a<w-7;a+=7)P.line(c,[[a-w/2,-h/2+4],[a-w/2+2,h/2-5]],'#fff2bbba',2.4);
      });
    }
    for(let i=0;i<108;i++) {
      const x=35+H(i+121)*925, y=115+H(i*7+20)*360;
      if(x<250 || x>865 || (x>566 && y<278) || y>448) P.pine(c,x,y,11+H(i*2)*15,'#93a268','#596342');
    }
    const river=[[814,-24],[834,112],[790,206],[810,316],[780,407],[813,545]];
    for(const [w,col] of [[62,'#8d7844'],[58,'#ffeca3'],[52,'#44768b'],[47,'#7eb0b6'],[36,'#9ccfc9']])P.curve(c,river,null,col,w,true);
    c.save(); c.setLineDash([16,23,9,10]);P.curve(c,river,null,'#fff8d9',3.5,true);c.restore();
    P.at(c,500,171,.335,0,()=>HV.kit.castle(c,0,0,1,'#f0e2d0',['#c86a56','#5f82b0','#7a68a8','#4f9080','#c88a48','#a85a80'],{air:'#ecd29a'}));
    for (let i = 0; i < 46; i++) { const x = 590 + H(i * 3) * 180, y = 330 + H(i * 7) * 130; P.pine(c, x, y + 20, 30 + H(i) * 14, '#7aa870', '#4a7a5a'); } [[430, 440, '#c86a56'], [460, 456, '#5f82a8'], [500, 446, '#c89a4a'], [520, 460, '#7a9a6a']].forEach(q => HV.kit.house(c, q[0], q[1], 26, 14, { roof: q[2], ws: 3, box: 0, plain: 1, rh: 14, wins: [], dw: 6, dh: 9 })); [[86, 420], [118, 428], [146, 418]].forEach((q, i) => HV.kit.house(c, q[0], q[1], 24, 13, { roof: '#cfa05a', ws: 3, box: 0, plain: 1, rh: 13, wins: [], dw: 6, dh: 9 })); P.at(c, 285, 408, .17, 0, () => HV.propArt.windmill(c, { t: 0, s: {} }));
    c.save(); c.setLineDash([9, 8]); [[[118, 440], [200, 420], [285, 420], [380, 440], [470, 450]], [[285, 420], [340, 330], [450, 240]], [[470, 440], [600, 420], [700, 420], [790, 330], [846, 300]], [[846, 280], [890, 220], [905, 170]], [[540, 240], [620, 330], [690, 400]]].forEach(q => P.curve(c, q, null, '#a0603a', 3.4, true)); c.restore();
    P.at(c,808,319,1,-.35,()=>{
      P.p(c,'M-49 10V-7Q0-29 49-7V10H31C27-9-27-9-31 10Z','#e4bd82',ink,2);
      P.p(c,'M-49-4Q0-25 49-4',null,ink,2.6);
      for(let x=-4;x<=4;x++)P.line(c,[[x*10,-13+x*x*.5],[x*9,-7+x*x*.5]],ink,1.5);
    });
    P.at(c, 900, 150, 1, 0, () => { P.p(c, 'M-40 20V-10L-30-24L-20-10V-34L0-56L20-34V-6L30-20L40-6V20Z', P.lg(c,-38,0,41,0,'#786577','#e2bc89','#a89299','#665575'), '#493150', 3);
      P.p(c,'M-25-31L0-59L26-31L0-40ZM-45-7L-30-28L-18-7ZM19-5L30-23L44-5Z','#534562',1,2);
      P.e(c,0,-26,7,7,'#e1c996',1,2);P.star(c,0,-26,5,'#af4a33');
      P.p(c,'M-32 5V0M30 5V0M-18 2H-14M18 0H14M-24 14H-17M23 10H16',null,'#473547',3);
       P.p(c, 'M-10 20V0C-10-12 10-12 10 0V20Z', '#3a305a'); }); if (HV.F('tower7')) P.glow(c, 500, 90, 60, '#a8b4ff', .8); c.strokeStyle = 'rgba(140,90,50,.7)'; c.lineWidth = 5; c.strokeRect(9, 9, W1 - 18, H1 - 18); c.lineWidth = 1.6; c.strokeRect(17, 17, W1 - 34, H1 - 34);
    P.at(c,103,211,1,0,()=>{
      P.e(c,0,0,56,56,'#fff3bfad',ink,2);
      P.e(c,0,0,50,50,null,ink,1.3);
      for(let i=0;i<32;i++) P.at(c,0,0,1,i*Math.PI/16,()=>P.line(c,[[0,-49],[0,i%2?-44:-39]],ink,1.6));
      for(let i=0;i<8;i++) P.at(c,0,0,i%2?.52:1,i*Math.PI/4,()=>{
        P.p(c,'M0-64L10-11L0 0L-10-11Z',i===0?'#b0422f':'#406673',ink,1.6);
        P.p(c,'M0-60L8-11L0-2Z','#ffe1a0');
      });
      P.e(c,0,0,9,9,'#fbcb74',ink,3);
      c.fillStyle=ink;c.textAlign='center'; c.font='bold 23px Georgia'; c.fillText('N',0,-70);
    });
    for(const x of [18,982]) for(const y of [18,502])P.at(c,x,y,[x<500?1:-1,y<250?1:-1],0,()=>{
      P.p(c,'M0 58V0H58C34 14 16-2 12 26Q9 44 0 58','#805238',ink,2);
      P.star(c,11,11,11,'#fff6bb');
    });
  }
  K.map = () => new Promise(res => { const o = U.modal(`<h2>地図<small>${esc(HV.story.goal() || '行きたい場所を えらぶ')}</small></h2><div class="mapw"><canvas width="2000" height="1040"></canvas></div>`, 'wide', '', () => res()); paintMap(o.querySelector('canvas')); const w = o.querySelector('.mapw'), gl = HV.story.where(); Object.keys(HV.places).forEach(k => { const p = HV.places[k]; if (!p.open()) return; const here = W.place === k, b = HV.el('button', 'pin' + (here ? ' here' : '') + (gl === k ? ' goal' : ''), esc(HV.scenes[k].name.replace('ハルヴェルン魔法学院・', '').replace('ミルデ村・市の広場', 'ミルデ村')) + (here ? '<small>いま ここ</small>' : HV.sides.badge(k))); b.type = 'button'; b.dataset.p = k; b.style.left = p.map[0] / 10 + '%'; b.style.top = p.map[1] / 5.2 + '%'; b.onclick = async e => { e.stopPropagation(); if (here) return; const no = HV.story.stay && HV.story.stay(k); if (no) { se('ng'); U.tip(no); o.close(); return; } se('page'); o.close(); await HV.play.enter(k); }; w.appendChild(b); }); });
  // ---- しるべ（めあてと ヒント） ----
  K.guide = () => { const g = HV.story.hints(), key = HV.story.key(), n = (HV.S.hint || (HV.S.hint = {}))[key] || 0; const o = U.modal(`<h2>しるべ<small>見ても、なにも 減らない</small></h2><p style="font-weight:800;font-size:1.15em">★ ${esc(HV.story.goal() || 'すきなところへ 行こう')}</p><div class="hn">${g.slice(0, n).map((t, i) => `<div class="it" style="margin:6px 0"><b>${['手がかり', 'もうすこし', 'こたえに 近い しるべ'][i] || 'しるべ'}</b>${esc(t)}</div>`).join('')}</div><div class="opts">${n < g.length ? `<button type="button" class="btn gold" data-n>${n ? 'もうすこし くわしく' : '手がかりを 見る'}</button>` : ''}<button type="button" class="btn" data-re>この場所の ものを はじめの姿に もどす</button></div>`); const nb = o.querySelector('[data-n]'); if (nb) nb.onclick = e => { e.stopPropagation(); HV.S.hint[key] = n + 1; se('page'); K.guide(); }; o.querySelector('[data-re]').onclick = async e => { e.stopPropagation(); o.close(); await K.resetPlace(); }; };
  K.resetPlace = async () => { W.stow(); const S = HV.S, z = S.ents[W.place] || {}, q = {}; Object.keys(z).forEach(k => { const o = {}; if (S.white[k]) { o.lost = []; const e = W.get(k); o.s = {}; const w = S.white[k], tg = HV.laws.TAG[w]; if (tg) o.s[tg] = 1; if (w === 'gran' && e) o.size = Math.min(4, e.size0 + 1); q[k] = o; } if (z[k].gone) q[k] = Object.assign(q[k] || {}, { gone: z[k].gone }); if (z[k].calmed) q[k] = Object.assign(q[k] || {}, { calmed: 1 }); if (HV.sides.keep(k)) q[k] = z[k]; }); S.ents[W.place] = q; await HV.play.enter(W.place, { fresh: 1, noStory: 1, noTitle: 1 }); U.log('ものは みな、もとの場所に もどった。'); };
  // ---- 魔法書 ----
  let tab = 'word'; const TB = { word: 'ことば', rec: 'じっけん', mono: 'しらべもの', beast: 'いきもの', gear: 'もちもの' };
  K.open = t => { if (t) tab = t; const o = U.modal(`<div class="tabs">${Object.keys(TB).map(k => `<button type="button" data-tb="${k}" class="${k === tab ? 'on' : ''}">${TB[k]}</button>`).join('')}</div><div class="bd"></div>`, 'big'); o.querySelectorAll('[data-tb]').forEach(b => { b.onclick = e => { e.stopPropagation(); se('page'); K.open(b.dataset.tb); }; }); PG[tab](o.querySelector('.bd'), o); };
  const PG = {
    word: b => { const S = HV.S; b.innerHTML = `<p>ひとつの言葉に、ふたつの顔。<b>「どれを」</b>に置けば その性質をもつもの、<b>「どうする」</b>に置けば そうなれという命令。${HV.knows('non') ? '<b>ノン</b>は、すぐ後ろの一語を 裏がえす。' : ''}</p><div class="words">${HV.WORD_ORDER.filter(w => w !== 'nil' || S.words.includes('nil') || S.sight.nil).map(w => { const o = WD[w]; if (!S.words.includes(w)) { const n = (S.sight[w] || []).length; return `<div class="wc un">${n || !['ruf'].includes(w) ? P.svg(w, n ? '#8d86a0' : '#c8c0d4') : ''}<div><b>？？？</b></div><div class="two">${n ? `見つけた ${Math.min(3, n)}/3：${(S.sight[w] || []).slice(0, 4).map(k => esc((HV.things[k] || HV.beasts[k]).name)).join('、')}${n < 3 && HV.sides.nextFor(w) ? `<br>……「${HV.sides.nextFor(w)}」のあたりにも、ありそうだ。` : ''}${n >= 3 && HV.play.readable(w) && !HV.world.fighting ? `<br><button type="button" class="btn gold" data-read="${w}">この字を よみとく</button>` : ''}` : 'まだ どこにも 見つけていない字。'}</div></div>`; } return `<div class="wc" style="--h:${o.hue}">${P.svg(w)}<div><b>${o.kana}</b><i>${o.noun}</i></div><div class="two">${w === 'non' ? '<em data-l="どこでも">〜でない・逆にする</em>' : `<em data-l="どれを">${o.adj}</em><em data-l="どうする">${o.do}</em>${HV.knows('non') ? `<em data-l="ノン＋どれを">${o.nadj}</em><em data-l="ノン＋どうする">${o.ndo}</em>` : ''}`}</div><p>${o.gloss}</p></div>`; }).join('')}</div>`; b.querySelectorAll('[data-read]').forEach(q => { q.onclick = e => { e.stopPropagation(); const o = document.querySelector('#over'); (o.close || (() => {}))(); HV.play.read(q.dataset.read); }; }); },
    rec: b => { const S = HV.S, R = HV.laws.REC, n = Object.keys(S.rec).length; b.innerHTML = `<h2>じっけん記録<small>${n} / ${R.length}</small></h2><p>おもしろいことが 起きると、しぜんに 書きこまれる。</p><div class="list">${R.map(r => S.rec[r[0]] ? `<div class="it"><b>${r[1]}</b>${r[2]}</div>` : '<div class="it no"><b>？？？</b>まだ 起きていない できごと。</div>').join('')}</div>`; },
    mono: b => { const S = HV.S, wn = Object.keys(S.white).length, sn = Object.keys(S.shade).length, sd = HV.sides.list(); b.innerHTML = `<h2>白ぬけ<small>もどした言葉 ${wn}</small></h2><p>言葉が ひとつ ぬけて、まっしろになったもの。${wn ? '' : 'まだ ひとつも もどしていない。'}</p><div class="list">${Object.keys(S.white).map(k => `<div class="it"><b>${esc(HV.sides.nameOf(k))}</b>「${WD[S.white[k]].kana}」を もどした。</div>`).join('')}</div>${sn || HV.at('dusk') ? `<h2 style="margin-top:16px">影だけの忘れもの<small>${sn} / 6</small></h2><div class="list">${Object.keys(S.shade).map(k => `<div class="it"><b>${esc(HV.things[k].name)}</b>${esc(HV.things[k].t)}</div>`).join('') || '<p>影だけが のこっている ものが、どこかに ある。</p>'}</div>` : ''}<h2 style="margin-top:16px">たのまれごと<small>${sd.filter(q => q.done).length} / ${sd.length}</small></h2><div class="list">${sd.map(q => `<div class="it ${q.done ? 'eqd3' : ''}"><b>${q.done ? '✓ ' : ''}${esc(q.name)}</b>${esc(q.t)}</div>`).join('') || '<p>まだ、だれからも たのまれていない。</p>'}</div>`; },
    beast: b => { const S = HV.S, A = Object.keys(HV.beasts).filter(k => k !== 'kage' || S.beasts.kage); b.innerHTML = `<h2>いきもの図鑑<small>${Object.keys(S.beasts).length} / ${A.length}</small></h2><p>たたかうのには、わけがある。わけを なくせば、たたかわずに すむこともある。</p><div class="list">${A.map(k => { const d = HV.beasts[k], q = S.beasts[k]; return q ? `<div class="it"><canvas width="168" height="168" data-k="${k}"></canvas><b>${esc(d.name)}</b>${esc(d.desc)}<br><em>わけ：</em>${esc(d.why)}<br><small>しりぞけた ${q.w}　おだやかに ${q.c}</small></div>` : '<div class="it no"><b>？？？</b>まだ 出会っていない。</div>'; }).join('')}</div>`; b.querySelectorAll('canvas').forEach(c => HV.play.pic(c, c.dataset.k)); },
    gear: (b, o) => { const S = HV.S, h = HV.gear.hero(S), E = HV.gear.EQ, sl = { staff: '杖', robe: 'ローブ', charm: 'おまもり' }; b.innerHTML = `<h2>もちもの<small>Lv${h.lv}　HP ${h.hp}　声 ${h.voice}　息 ${h.breath}語　魔法の力 ${h.power}　${S.coin}コイン</small></h2>${Object.keys(sl).map(s => `<p style="font-weight:800;margin-top:10px">${sl[s]}</p><div class="list">${S.bag.concat(s === 'charm' ? ['none'] : []).filter(k => E[k].slot === s).map(k => `<button type="button" class="it ${S.eq[s] === k ? 'eqd' : ''}" data-e="${k}"><b>${E[k].name}</b>${E[k].t}</button>`).join('')}</div>`).join('')}<p style="font-weight:800;margin-top:10px">どうぐ（戦いで つかう）</p><div class="list">${Object.keys(HV.gear.ITEMS).map(k => `<div class="it" data-stock="${k}"><b>${HV.gear.ITEMS[k].name} ×${S.items[k] || 0}</b>${HV.gear.ITEMS[k].t}</div>`).join('')}</div>`; HV.paintItems(b); b.querySelectorAll('[data-e]').forEach(q => { q.onclick = e => { e.stopPropagation(); const k = q.dataset.e; S.eq[E[k].slot] = k; se('item'); K.wear(); PG.gear(b, o); HV.save(); }; }); },
  };
  K.wear = () => { const f = W.get('fin'), S = HV.S, E = HV.gear.EQ; if (f && !HV.ph('village')) { f.staff = (E[S.eq.staff] || {}).look; f.robe = (E[S.eq.robe] || {}).look; } U.refresh(); };
  K.gearModal = () => new Promise(r => { const o = U.modal('<div class="bd"></div><div class="opts"><button type="button" class="btn gold" data-x>これで いく</button></div>', 'big', '', () => r()); PG.gear(o.querySelector('.bd'), o); });
  HV.give = (k, quiet) => { const S = HV.S, e = HV.gear.EQ[k]; if (S.bag.includes(k)) return; S.bag.push(k); se('item'); U.toast(`<b>${e.name}</b>を 手に入れた！<br>${e.t}`, 'gold', 4200); const cur = HV.gear.EQ[S.eq[e.slot]], v = q => (q.power || 0) * 6 + (q.hp || 0) * .5 + (q.voice || 0) + (q.breath || 0) * 8 + (q.regen || 0) * 5; if (!quiet && v(e) > v(cur)) { S.eq[e.slot] = k; K.wear(); setTimeout(() => U.toast(`さっそく 身につけた。（かえるときは 魔法書の「もちもの」）`), 900 / HV.speed); } };
  // ---- 店 ----
  K.shop = () => { const S = HV.S, E = HV.gear.EQ, I = HV.gear.ITEMS, eq = Object.keys(E).filter(k => E[k].price && !S.bag.includes(k)); const o = U.modal(`<h2>ボルグの どうぐ屋<small>もっているコイン ${S.coin}</small></h2><p>「……いらっしゃい……（とても ちいさい声）」</p><div class="list">${eq.map(k => `<button type="button" class="it ${S.coin < E[k].price ? 'no' : ''}" data-e="${k}"><b>${E[k].name}　${E[k].price}コイン</b>${E[k].t}</button>`).join('')}${Object.keys(I).map(k => `<button type="button" class="it ${S.coin < I[k].price ? 'no' : ''}" data-i="${k}"><b>${I[k].name}　${I[k].price}コイン</b>${I[k].t}（いま ${S.items[k] || 0}こ）</button>`).join('')}</div>`, 'wide'); HV.paintItems(o); o.querySelectorAll('[data-e],[data-i]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); const k = b.dataset.e || b.dataset.i, pr = b.dataset.e ? E[k].price : I[k].price; if (S.coin < pr) { se('ng'); return; } S.coin -= pr; if (b.dataset.e) HV.give(k); else { S.items[k] = (S.items[k] || 0) + 1; se('item'); } HV.save(); K.shop(); }; }); };
  // ---- 設定 ----
  K.opt = title => { const O = HV.opts, o = U.modal(`<h2>設定</h2><div class="row"><label>音楽</label><input type="range" min="0" max="1" step="0.05" value="${O.bgm}" data-o="bgm"></div><div class="row"><label>効果音</label><input type="range" min="0" max="1" step="0.05" value="${O.se}" data-o="se"></div><div class="row"><label>すべての音</label><button type="button" class="btn" data-m>${O.bgm || O.se ? '消す' : 'つける'}</button></div><div class="row"><label>文字と演出の速さ</label><button type="button" class="btn" data-f>${O.fast ? 'はやい' : 'ふつう'}</button></div><div class="row"><label>ゆれ・光の演出</label><button type="button" class="btn" data-c>${O.calm ? 'ひかえめ' : 'ふつう'}</button></div>${title ? '' : `<div class="row"><label>記録</label><span style="flex:1">ひとりでに 保存される。</span><button type="button" class="btn" data-t>タイトルへ</button></div>`}`); o.querySelectorAll('[data-o]').forEach(i => { i.oninput = () => { O[i.dataset.o] = +i.value; HV.audio.vol(); HV.saveOpts(); }; }); const re = () => { HV.saveOpts(); K.opt(title); }; o.querySelector('[data-m]').onclick = e => { e.stopPropagation(); if (O.bgm || O.se) { O.bgm0 = O.bgm; O.se0 = O.se; O.bgm = O.se = 0; } else { O.bgm = O.bgm0 || .7; O.se = O.se0 || .8; } HV.audio.vol(); re(); }; o.querySelector('[data-f]').onclick = e => { e.stopPropagation(); O.fast = O.fast ? 0 : 1; re(); }; o.querySelector('[data-c]').onclick = e => { e.stopPropagation(); O.calm = O.calm ? 0 : 1; re(); }; const t = o.querySelector('[data-t]'); if (t) t.onclick = e => { e.stopPropagation(); HV.save(); o.close(); HV.title(); }; };
})();

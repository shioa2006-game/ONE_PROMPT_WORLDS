/* はじまり：扉、はじめから・つづきから */
(function () {
  'use strict';
  const HV = window.HV, U = HV.ui, G = HV.stage, W = HV.world, $ = HV.$;
  const app = $('#app'); let ttl = null;
  HV.title = () => {
    if (ttl) ttl.remove(); HV.lock++; $('#hud').hidden = true; $('#panel').hidden = true; U.closeCard(); U.hush(); W.place = ''; W.ents = []; HV.sp.marks = []; G.hot = null; W.fighting = 0; HV.bt = null; W.scene = HV.scenes.title; G.time = 'day'; G.tower7 = 0; HV.fx.clear(); G.look(); G.snap(); G.resize(); HV.audio.play('title'); const sv = HV.load(); $('#fade').classList.remove('on');
    ttl = HV.el('div', 'ttl', `<div class="binding">${HV.coverLogo}<nav>${sv ? '<button type="button" class="btn gold" data-g="cont">つづきから</button>' : ''}<button type="button" class="btn ${sv ? '' : 'gold'}" data-g="new">はじめから</button><button type="button" class="btn" data-g="opt">設定</button></nav></div><div class="m">${sv ? `Lv${HV.gear.lvOf(sv.exp)}　おぼえた言葉 ${sv.words.length}　${(HV.scenes[sv.place] || {}).name || ''}` : '音が 出ます。イヤホンも おすすめ。'}</div><small class="version">BEYOND 09　v0.1.0</small>`); app.appendChild(ttl);
    ttl.onclick = e => { const b = e.target.closest('[data-g]'); HV.audio.start(); HV.audio.play('title'); if (!b) return; HV.audio.se('ok'); if (b.dataset.g === 'opt') { HV.book.opt(1); return; } if (b.dataset.g === 'cont') { begin(HV.load()); return; } if (sv) { const o = U.modal('<h2>はじめから</h2><p>いまの記録は 消えて、あたらしい物語が はじまります。よろしいですか？</p><div class="opts"><button type="button" class="btn" data-y>はじめから はじめる</button><button type="button" class="btn gold" data-x>やめる</button></div>'); o.querySelector('[data-y]').onclick = q => { q.stopPropagation(); o.close(); begin(null); }; } else begin(null); };
  };
  const begin = async sv => {
    const fresh = !sv; await U.fade(1, 500); ttl.remove(); ttl = null; HV.S = sv || HV.newState(); if (fresh) { HV.S.step = HV.story.steps[0].id; } $('#hud').hidden = false; $('#panel').hidden = false; HV.lock = 0; U.history = []; HV.play.undo.length = 0; HV.play._g = null;
    const place = HV.places[HV.S.place] ? HV.S.place : 'court', solid = fresh; await HV.play.enter(place, { noTitle: 1, noStory: 1, fresh: 1, quick: solid, dark: HV.story.dark(place) }); G.resize(); await HV.story.enter(place); HV.play.hud(); U.refresh(); HV.save();
  };
  HV.begin = begin; U.init(); G.init(); HV.title();
  document.addEventListener('visibilitychange', () => { if (document.hidden && W.place && !HV.busy()) HV.save(); HV.audio.hide && HV.audio.hide(document.hidden); });
})();

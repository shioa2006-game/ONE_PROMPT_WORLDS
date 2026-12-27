/* 土台：小道具、保存、待ち時間、鍵 */
(function () {
  'use strict';
  const HV = window.HV = window.HV || {};
  HV.SAVE_KEY = 'opw.game62.halvern.v1'; HV.OPT_KEY = 'opw.game62.halvern.opt';
  HV.clamp = (v, a, b) => Math.max(a, Math.min(b, v)); HV.lerp = (a, b, k) => a + (b - a) * k;
  HV.ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; HV.out = k => 1 - Math.pow(1 - k, 3); HV.back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  HV.hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  HV.$ = (s, r) => (r || document).querySelector(s);
  HV.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  HV.opts = { bgm: .7, se: .8, fast: 0, calm: 0 };
  try { Object.assign(HV.opts, JSON.parse(localStorage.getItem(HV.OPT_KEY) || '{}')); } catch (e) { }
  HV.saveOpts = () => { try { localStorage.setItem(HV.OPT_KEY, JSON.stringify(HV.opts)); } catch (e) { } };
  HV.speed = 1; // 検証用。大きくすると演出が短くなる
  HV.wait = ms => new Promise(r => setTimeout(r, ms / HV.speed * (HV.opts.fast ? .45 : 1)));
  // 物語や演出のあいだ、操作を止める鍵（重ねがけできる）
  HV.lock = 0; HV.busy = () => HV.lock > 0;
  HV.hold = async f => { HV.lock++; HV.ui && HV.ui.refresh && HV.ui.refresh(); try { return await f(); } finally { HV.lock--; HV.ui && HV.ui.refresh && HV.ui.refresh(); } };
  HV.newState = () => ({ v: 1, phase: 'village', step: 'v1', place: 'village', exp: 0, coin: 10, words: [], sight: {}, sel: 0, f: {}, ents: {}, eq: { staff: 'mebae', robe: 'seifuku', charm: 'none' }, bag: ['mebae', 'seifuku'], items: { pan: 1, drop: 1, kona: 0 }, rec: {}, beasts: {}, white: {}, shade: {}, hist: [], notes: {}, casts: 0, wins: 0, calms: 0, roam: {}, side: {}, time: 0 });
  HV.S = HV.newState();
  HV.save = () => { if (HV.noSave) return; try { HV.world && HV.world.stow && HV.world.stow(); localStorage.setItem(HV.SAVE_KEY, JSON.stringify(HV.S)); } catch (e) { } };
  HV.load = () => { try { const s = JSON.parse(localStorage.getItem(HV.SAVE_KEY)); if (s && s.v === 1) return Object.assign(HV.newState(), s); } catch (e) { } return null; };
  HV.F = k => !!HV.S.f[k]; HV.setF = (k, v) => { HV.S.f[k] = v === undefined ? 1 : v; };
  HV.knows = w => HV.S.words.includes(w);
})();

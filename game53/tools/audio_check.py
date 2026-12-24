# 制作用：音をオフラインで書き出し、音量・割れ・無音・音の高さのかたよりを数値で調べる（聴取の代わりにはならない）
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
from concurrent.futures import ThreadPoolExecutor
JS = """async (Q)=>{ const YZ=window.YZ, sr=44100, C=new OfflineAudioContext(2, sr*Q.dur, sr), s=new YZ.Sound(); s.force=true; s.vol={music:Q.music??.7,sfx:Q.sfx??.8}; s.start(C); s.scene=Q.scene; s.zone=Q.zone||0; s.glow=Q.glow||0; s.next=.05; s.rnd=null;
 const K=YZ.KINDS, W={ships:[{awake:true}]}; const ev=(Q.ev||[]).slice(); const step=.1; for(let t=0;t<Q.dur-.2;t+=step) C.suspend(t).then(()=>{ s.tick(); while(ev.length&&ev[0].t<=C.currentTime+.001){ const e=ev.shift(); if(e.chain){ const c={fresh:0}; s._c=c; } const o=Object.assign({},e.d); if(o.e==='lit'){ o.chain=s._c||(s._c={}); o.n=Object.assign({kind:o.k,K:K[o.k],x:0,y:0,id:o.i||0},o.n||{}); } if(o.e==='chain-end') o.chain=s._c||{fresh:o.f}; if(o.e==='radiate') o.n={x:0,K:K.jelly}; if(o.e==='touch') o.n={id:o.i,x:0}; if(o.e==='wake') o.giant={key:o.g}; if(o.e==='fossil') o.f={key:o.g}; s.event(o,null,{w:W}); } C.resume(); });
 const b=await C.startRendering(), L=b.getChannelData(0), R=b.getChannelData(1); let pk=0, clip=0, nan=0; const sec=[]; for(let i=0;i<Q.dur;i++){ let e=0, p=0; for(let k=i*sr;k<(i+1)*sr;k++){ const v=Math.max(Math.abs(L[k]),Math.abs(R[k])); if(v!==v) nan++; e+=L[k]*L[k]+R[k]*R[k]; if(v>p)p=v; if(v>=.999)clip++; } sec.push(+(10*Math.log10(e/sr/2+1e-9)).toFixed(1)); pk=Math.max(pk,p); }
 // おおまかな帯域のかたより（低・中・高）
 const o2=new OfflineAudioContext(1,sr*Q.dur,sr); const band=async(type,f)=>{ const c=new OfflineAudioContext(1,sr*Q.dur,sr), src=c.createBufferSource(); src.buffer=b; const g=c.createBiquadFilter(); g.type=type; g.frequency.value=f; const h=c.createBiquadFilter(); h.type=type; h.frequency.value=f; src.connect(g); g.connect(h); h.connect(c.destination); src.start(); const r=(await c.startRendering()).getChannelData(0); let e=0; for(let i=0;i<r.length;i++) e+=r[i]*r[i]; return +(10*Math.log10(e/r.length+1e-9)).toFixed(1); };
 return {name:Q.name, peak:+pk.toFixed(3), clip, nan, rms:+(10*Math.log10(sec.reduce((a,v)=>a+Math.pow(10,v/10),0)/sec.length)).toFixed(1), min:Math.min(...sec.slice(2)), max:Math.max(...sec), low:await band('lowpass',200), mid:await (async()=>{ const c=new OfflineAudioContext(1,sr*Q.dur,sr), src=c.createBufferSource(); src.buffer=b; const g=c.createBiquadFilter(); g.type='highpass'; g.frequency.value=300; const h=c.createBiquadFilter(); h.type='lowpass'; h.frequency.value=3000; src.connect(g); g.connect(h); h.connect(c.destination); src.start(); const r=(await c.startRendering()).getChannelData(0); let e=0; for(let i=0;i<r.length;i++) e+=r[i]*r[i]; return +(10*Math.log10(e/r.length+1e-9)).toFixed(1); })(), high:await band('highpass',3000), sec:sec.join(' ')}; }"""
lit = lambda t0, n, gap, ks: [{'t': round(t0 + i * gap, 3), 'chain': i == 0, 'd': {'e': 'lit', 'k': ks[i % len(ks)], 'fresh': True, 'first': i < 3, 'i': i}} for i in range(n)]
SC = {
 'a': [dict(name='題字', scene='title', dur=26), dict(name='一の海・灯なし', scene='sea', zone=0, glow=0, dur=26), dict(name='一の海・灯8割', scene='sea', zone=0, glow=.8, dur=50)],
 'b': [dict(name='二の海・灯8割', scene='sea', zone=1, glow=.8, dur=50), dict(name='三の海・灯8割', scene='sea', zone=2, glow=.8, dur=50), dict(name='四の海・灯8割', scene='sea', zone=3, glow=.8, dur=50)],
 'c': [dict(name='帯の旅', scene='ride', zone=2, glow=.5, dur=20), dict(name='昇る', scene='rise', dur=26), dict(name='星空', scene='sky', dur=40), dict(name='息をのむ間', scene='hold', dur=12),
       dict(name='めぐりの灯・鼓動', scene='sea', zone=3, glow=.9, dur=16, ev=[{'t': .5, 'd': {'e': 'group-done'}}, {'t': .5, 'd': {'e': 'round'}}, {'t': 2.4, 'd': {'e': 'beat'}}, {'t': 4.3, 'd': {'e': 'beat'}}, {'t': 6, 'd': {'e': 'group-done'}}, {'t': 6, 'd': {'e': 'round-done'}}, {'t': 8.8, 'd': {'e': 'heart'}}])],
 'd': [dict(name='連鎖40（音楽なし）', scene='hold', music=0, dur=8, ev=[{'t': .5, 'd': {'e': 'fire'}}] + lit(.6, 40, .06, ['lily', 'coral', 'fish', 'anem', 'fan', 'jelly', 'port'])), dict(name='連鎖40（音楽あり）', scene='sea', zone=0, glow=.8, dur=8, ev=[{'t': .5, 'd': {'e': 'fire'}}] + lit(.6, 40, .06, ['lily', 'coral', 'fish', 'anem', 'fan', 'jelly', 'port'])),
       dict(name='目ざめ・亀', scene='sea', zone=0, glow=.6, dur=9, ev=[{'t': .5, 'd': {'e': 'group-done'}}, {'t': .5, 'd': {'e': 'wake', 'g': 'turtle'}}]), dict(name='目ざめ・オウムガイ', scene='sea', zone=1, glow=.6, dur=9, ev=[{'t': .5, 'd': {'e': 'wake', 'g': 'nautilus'}}]), dict(name='目ざめ・帯', scene='sea', zone=2, glow=.6, dur=9, ev=[{'t': .5, 'd': {'e': 'wake', 'g': 'ribbon'}}]), dict(name='汽笛', scene='sea', zone=2, glow=.6, dur=9, ev=[{'t': .5, 'd': {'e': 'ship'}}]),
       dict(name='灯す・ふれる', scene='hold', music=0, dur=6, ev=[{'t': .5, 'd': {'e': 'fire'}}, {'t': 2, 'd': {'e': 'touch', 'i': 3}}, {'t': 2.5, 'd': {'e': 'touch', 'i': 4}}, {'t': 3, 'd': {'e': 'puff'}}, {'t': 4, 'd': {'e': 'gulp-lunge'}}]),
       dict(name='石の花', scene='sea', zone=1, glow=.6, dur=8, ev=[{'t': .5, 'd': {'e': 'group-done'}}, {'t': .5, 'd': {'e': 'fossil', 'g': 'flower'}}]), dict(name='石の矢', scene='sea', zone=2, glow=.6, dur=8, ev=[{'t': .5, 'd': {'e': 'group-done'}}, {'t': .5, 'd': {'e': 'fossil', 'g': 'arrow'}}]), dict(name='火が返る', scene='rise', dur=8, ev=[{'t': 1.5, 'd': {'e': 'fire-back'}}]),
       dict(name='のまれる・別れ・ふれる門', scene='hold', music=0, dur=9, ev=[{'t': .5, 'd': {'e': 'ate'}}, {'t': 2, 'd': {'e': 'farewell'}}, {'t': 4.5, 'd': {'e': 'bump'}}, {'t': 6, 'd': {'e': 'group-miss'}}]),
       dict(name='海面を破る', scene='rise', dur=12, ev=[{'t': 4, 'd': {'e': 'finale', 'phase': 3}}, {'t': 8, 'd': {'e': 'finale', 'phase': 4}}])]}
def run(key):
    s, base = serve(); out = []
    with sync_playwright() as p:
        b = launch(p); pg = b.new_page(); pg.on('pageerror', lambda e: out.append('PAGEERROR ' + str(e))); pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function('window.ready===true', timeout=60000)
        for q in SC[key]:
            r = pg.evaluate(JS, q); out.append('%-12s 最大%.3f 割れ%d NaN%d 平均%.1fdB 最小秒%.1f 最大秒%.1f 低域%.1f 中域%.1f 高域%.1f' % (r['name'], r['peak'], r['clip'], r['nan'], r['rms'], r['min'], r['max'], r['low'], r['mid'], r['high']))
        b.close()
    return out
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        for o in ex.map(run, sys.argv[1:] or SC): print('\n'.join(o))

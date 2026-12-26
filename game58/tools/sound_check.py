# 音の確認（聴く代わりに波形をはかる）：ことばの高さの形・効果音の大きさ・音楽の大きさ
from common import Game
import sys
g = Game(); bad = 0
r = g.js(r'''async()=>{const Real=window.AudioContext,out={};
  const offline=async(sec,fn)=>{const c=new OfflineAudioContext(1,44100*sec,44100);const C=function(){return c;};window.AudioContext=C;const s=document.createElement('script');s.src='js/audio.js';const keep=window.Sound;await new Promise(ok=>{s.onload=ok;document.head.appendChild(s);});const S=window.Sound;S.st.mute=false;S.st.bgm=0;S.init();fn(S);const b=await c.startRendering();window.Sound=keep;window.AudioContext=Real;return b.getChannelData(0);};
  const peak=d=>{let m=0,e=0;for(const v of d){m=Math.max(m,Math.abs(v));e+=v*v;}return [m,Math.sqrt(e/d.length)];};
  const pitch=(d,at)=>{const N=2048,i0=Math.round(at*44100);let best=0,lag=0;const x=d.slice(i0,i0+N*2);for(let L=55;L<700;L++){let s=0,a=0,b=0;for(let i=0;i<N;i++){s+=x[i]*x[i+L];a+=x[i]*x[i];b+=x[i+L]*x[i+L];}const c=s/Math.sqrt(a*b+1e-9);if(c>best+0.02){best=c;lag=L;}}return 69+12*Math.log2(44100/lag/440);};
  out.words={};for(const id of Object.keys(Lang.WORDS)){const w=Lang.WORDS[id],dur=1.2,tot=w.tune.reduce((a,n)=>a+n[1],0);const d=await offline(2,S=>S.voice(id,'me',dur,{}));let t=0;const got=[];w.tune.forEach(n=>{const l=n[1]/tot*dur;got.push(+(pitch(d,0.01+t+l*0.45)-62-n[0]).toFixed(1));t+=l;});out.words[w.kana]={err:got,peak:peak(d).map(v=>+v.toFixed(3))};}
  out.fx={};for(const n of ['pick','learn','clap','big','small','sky','land','light','dark','fluffy','water','stone','house','plant','sound','hush','living','sleep','mine','puzz','rumble','thud','wake','wish','clear','drop'])out.fx[n]=peak(await offline(2.5,S=>S.play(n))).map(v=>+v.toFixed(3));return out;}''')
for k, v in r['words'].items():
    e = max(abs(((x + 6) % 12) - 6) for x in v['err']); ok = e < 1.2; bad += not ok; print('○' if ok else '×', k, '設計の高さとの差（半音・オクターブ違いは除く）', round(e, 1), '最大振幅', v['peak'][0])
print('効果音の最大振幅', {k: v[0] for k, v in r['fx'].items()}); bad += any(v[0] > 1.0 or v[0] < .01 for v in r['fx'].values())
g.close()
g = Game(manual=False); p = g.page
p.evaluate('''()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(t,...a){if(t instanceof AudioDestinationNode){window.AN=t.context.createAnalyser();AN.fftSize=32768;c.call(this,AN);}return c.call(this,t,...a);};}''')
p.mouse.click(640, 200); p.wait_for_timeout(300)
for th, sg in [('morning', []), ('night', []), ('wide', []), ('feast', ['bird', 'bell']), ('dance', ['bird', 'bell', 'bread', 'giant', 'tree', 'moon', 'cloud'])]:
    p.evaluate("([t,s])=>{Sound.theme(t);Sound.setSingers(s);Sound.st.step=0}", [th, sg]); mx = 0; en = 0
    for i in range(6):
        p.wait_for_timeout(650); m, e = p.evaluate("()=>{const d=new Float32Array(32768);AN.getFloatTimeDomainData(d);let m=0,e=0;for(const v of d){m=Math.max(m,Math.abs(v));e+=v*v;}return [m,Math.sqrt(e/d.length)]}"); mx = max(mx, m); en += e / 6
    ok = .02 < mx < 1; bad += not ok; print('○' if ok else '×', '音楽', th, sg, '最大 %.2f 平均の強さ %.3f' % (mx, en))
print('JSエラー', g.errors); g.close(); print('不合格' if bad else '合格')

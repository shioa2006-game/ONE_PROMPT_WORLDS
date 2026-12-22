# 音をオフラインで書き出し、音量・音割れ・無音・音の重なりを数値で見る（耳で聴いた確認ではない）
#   python tools/audio_check.py [wavの出力フォルダ]
import sys, json, pathlib, base64, wave
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
url = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
JS = '''async()=>{ const HO=window.HO, res={};
 const mk=async(sec,fn)=>{ const SR=44100, c=new OfflineAudioContext(2,SR*sec,SR); const a=new HO.Audio(); a.start(c); a.next=0.05; const sim=new HO.Sim(); const view={wind:1,cam:{x:0,y:0,w:1280,h:720}};
   const ev=fn(a,sim,c); const N=Math.floor(sec/0.04); for(let i=1;i<N;i++){ const t=i*0.04; c.suspend(t).then(()=>{ while(ev.length&&ev[0][0]<=t) { const e=ev.shift(); e[1](); } try{a.tick(sim,view,true);}catch(e){res.tickErr=String(e)} c.resume(); }); }
   const b=await c.startRendering(); const L=b.getChannelData(0),R=b.getChannelData(1); let pk=0,sq=0,cl=0,mxw=0; const W=SR*0.4|0; let w=0; const win=[]; for(let i=0;i<L.length;i++){ const m=Math.max(Math.abs(L[i]),Math.abs(R[i])); if(m>pk)pk=m; if(m>=0.999)cl++; const q=(L[i]*L[i]+R[i]*R[i])/2; sq+=q; w+=q; if(i%W===W-1){win.push(w/W);w=0;} }
   const db=(x)=>+(10*Math.log10(x+1e-12)).toFixed(1); const s=win.slice().sort((a,b)=>a-b); const pcm=new Int16Array(L.length*2); for(let i=0;i<L.length;i++){pcm[i*2]=Math.max(-1,Math.min(1,L[i]))*32767;pcm[i*2+1]=Math.max(-1,Math.min(1,R[i]))*32767;} let bin='';const u=new Uint8Array(pcm.buffer);for(let i=0;i<u.length;i+=8192)bin+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
   return {m:{peak:+pk.toFixed(3),clip:cl,rms:db(sq/L.length),win_min:db(s[0]),win_med:db(s[s.length>>1]),win_max:db(s[s.length-1])},pcm:btoa(bin)}; };
 const roll=(k,gap,all,first)=>(a,sim)=>{ if(all)sim.palSt.fill(2); else sim.palSt[0]=2; sim.p.ball=true; sim.p.ground=1; sim.p.spd=1/gap*90; const n=HO.SONG[k].mel.length; const ev=[]; for(let i=0;i<n;i++) ev.push([1+i*gap,()=>a.on({t:'note',sec:k,k:i,v:90/gap,first,chain:i+1},sim)]); return ev; };
 res['伴奏だけ・第1層']=await mk(12,()=>[]);
 res['転がる・仲間なし・ゆっくり']=await mk(8,roll(0,.2,false,true));
 res['転がる・仲間全員・速い']=await mk(6,roll(3,.1,true,true));
 res['転がる・仲間全員・最高速']=await mk(5,roll(5,.075,true,false));
 res['掘りつづける']=await mk(6,(a,sim)=>{const ev=[];for(let i=0;i<34;i++)ev.push([.5+i*.155,()=>{a.on({t:'bite',layer:0,x:0,y:0},sim); if(i%9===8)a.on({t:'expose',sec:0,k:i/9|0},sim); if(i%5===4)a.on({t:'amber',v:1},sim);}]);return ev;});
 res['目覚め＋ひといき＋関門']=await mk(7,(a,sim)=>{sim.palSt.fill(2);return [[1,()=>{a.on({t:'note',sec:2,k:26,v:900,first:true},sim);a.on({t:'wake',sec:2},sim);a.on({t:'breath'},sim);}]];});
 res['水晶の連鎖＋はじけ石']=await mk(6,(a,sim)=>{const ev=[];for(let i=0;i<14;i++)ev.push([.6+i*.07,()=>a.on({t:'crystal',step:i},sim)]);for(let i=0;i<8;i++)ev.push([1.8+i*.12,()=>a.on({t:'blast'},sim)]);return ev;});
 res['黒岩を砕く']=await mk(4,(a,sim)=>[[.6,()=>a.on({t:'rockbreak',kind:'rock'},sim)]]);
 res['掘りあてる']=await mk(4,(a,sim)=>[[.6,()=>a.on({t:'find',i:0},sim)]]);
 res['最後の転がり・跳ねて光を受ける']=await mk(8,(a,sim)=>{sim.palSt.fill(2);sim.p.ball=true;sim.p.ground=1;sim.p.spd=850;const ev=[];for(let i=0;i<26;i++)ev.push([.8+i*.1,()=>a.on({t:'note',sec:3,k:i,v:850,first:false,chain:i+1},sim)]);for(let j=0;j<3;j++){for(let i=0;i<6;i++)ev.push([1+j*.9+i*.07,()=>a.on({t:'spark',n:i},sim)]);ev.push([1.55+j*.9,()=>a.on({t:'accent',sec:3,k:6+j*8,v:900},sim)]);}return ev.sort((x,y)=>x[0]-y[0]);});
 res['結末の曲']=await mk(18,(a,sim)=>[[.5,()=>a.fin()]]);
 return res; }'''
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge'); pg = b.new_page(); pg.goto(url); pg.wait_for_timeout(600)
    r = pg.evaluate(JS); b.close()
print('tickErr', r.pop('tickErr', None))
for i, (k, v) in enumerate(r.items()):
    print(k, json.dumps(v['m']))
    if len(sys.argv) > 1:
        d = pathlib.Path(sys.argv[1]); d.mkdir(parents=True, exist_ok=True)
        with wave.open(str(d / f'a{i}.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(base64.b64decode(v['pcm']))

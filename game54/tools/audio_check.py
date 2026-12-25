"""音を OfflineAudioContext で書き出し、大きさを数値で確かめる（耳で聴いた確認ではない）。
python tools/audio_check.py"""
import pathlib
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent.parent
JS = '''async()=>{const Au=MK.Audio,SR=44100,out=[];
const an=b=>{const n=b.length,l=b.getChannelData(0),r=b.getChannelData(1);let pk=0;const w=Math.floor(SR*.4);let best=0,clip=0,s=0,hs=0,p=0;const e=new Float64Array(n+1);for(let i=0;i<n;i++){const a=Math.max(Math.abs(l[i]),Math.abs(r[i]));if(a>pk)pk=a;if(a>=.999)clip++;const v=(l[i]*l[i]+r[i]*r[i])/2;e[i+1]=e[i]+v;const h=l[i]-p;p=l[i];hs+=h*h;s+=l[i]*l[i];}for(let i=w;i<=n;i+=441)best=Math.max(best,(e[i]-e[i-w])/w);return{pk:+(20*Math.log10(pk+1e-9)).toFixed(1),rms:+(10*Math.log10(best+1e-12)).toFixed(1),clip,bright:+Math.sqrt(hs/(s+1e-12)).toFixed(2)}};
const ren=async(sec,f)=>{const c=new OfflineAudioContext(2,SR*sec,SR);Au.attach(c);let er='';try{f(c)}catch(e){er=String(e)}const b=await c.startRendering();return Object.assign(an(b),er?{er}:{})};
const L=[['静けさ（環境音のみ）',()=>{}],['throwStone',()=>Au.throwStone(1,'flat')],['skip 1 ふつう',()=>Au.skip(1,0,0,'flat')],['skip 5 ぴったり',()=>Au.skip(5,2,3,'flat')],['skip 14 ぴったり連続',()=>Au.skip(14,2,9,'flat')],['skip 30',()=>Au.skip(30,2,20,'flat')],['skip 黒石',()=>Au.skip(4,2,2,'black')],['late',()=>Au.late(6,2,3)],['aura',()=>Au.aura()],['gate',()=>Au.gate()],['float',()=>Au.float(2)],['group',()=>Au.group(6)],['smash',()=>Au.smash()],['rock',()=>Au.rock()],['ice',()=>Au.ice(4)],['lily',()=>Au.lily(3)],['sink',()=>Au.sink()],['hop',()=>Au.hop(4,9)],['lantern',()=>Au.lantern(3)],['beam',()=>Au.beam()],['moon',()=>Au.moon(5)],['gift',()=>Au.gift()],['rumble',()=>Au.rumble()],['full',()=>Au.full()],['finalSkip 20',()=>Au.finalSkip(20,true)],['moonHit',()=>Au.moonHit(true)],['road',()=>Au.road(3,true)],['ui',()=>Au.ui(0)],['talk',()=>Au.talk('かえる')],['endMusic',()=>Au.endMusic()]];
for(const [n,f] of L)out.push([n,await ren(3,f)]);
for(const k of [0,3,5,8,12])out.push(['曲 楽器段階'+k+'（16小節の後半8）',await ren(26,()=>{for(let i=0;i<8;i++)Au.layBar(24+i,.1+i*4*Au.BEAT,k)})]);
out.push(['混雑：曲8＋毎0.5秒のぴったり',await ren(12,c=>{for(let i=0;i<4;i++)Au.layBar(8+i,.1+i*4*Au.BEAT,8);for(let i=0;i<6;i++)Au.skip(5+i,2,6,'flat')})]);
return out}'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge'); pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type in ('error', 'warning') else None)
    pg.goto(H.as_uri() + '/index.html?debug'); pg.wait_for_function('window.__mk'); pg.evaluate('__mk.hold()')
    print('名前 / 最大dB / いちばん大きい0.4秒のRMS dB / 振り切れ標本数 / 明るさ(高域の多さ)')
    for n, r in pg.evaluate(JS): print(f"{n:<28} {r['pk']:>6} {r['rms']:>6} {r['clip']:>4} {r['bright']:>5} {r.get('er','')}")
    print('警告・エラー', err[:4]); b.close()

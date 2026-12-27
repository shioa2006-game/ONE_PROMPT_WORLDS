# 音が 鳴っているかの計測（耳の かわりには ならない）： python tools/sound.py [a|b|c|d]   … 出力のすぐ手前の 波を はかる
import sys,os,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__)); u='file:///'+os.path.join(H,'..','index.html').replace('\\','/'); half=sys.argv[1] if len(sys.argv)>1 else ''
TAP="""(()=>{const o=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d===this.context.destination&&!window.__an){const c=this.context,a=window.__an=c.createAnalyser();a.fftSize=32768;o.call(this,a);window.__ac=c}return o.call(this,d,...r)}})()"""
RUN="""async half=>{const A=HV.audio,sl=ms=>new Promise(r=>setTimeout(r,ms)),b=new Float32Array(32768),m=()=>{__an.getFloatTimeDomainData(b);let p=0,s=0;for(const v of b){p=Math.max(p,Math.abs(v));s+=v*v}return [p,Math.sqrt(s/b.length)]};const o={曲:{},音:{}};HV.opts.bgm=.7;HV.opts.se=.8;A.vol();
const S=Object.keys(A.SONG),n=S.length>>1,L=half==='a'?S.slice(0,n):half==='b'?S.slice(n):half?[]:S,E=A.names,h=E.length>>1;for(const k of L){A.stop();await sl(500);A.play(k);let p=0,r=0,c=0;await sl(1100);for(let i=0;i<4;i++){await sl(680);const q=m();p=Math.max(p,q[0]);r+=q[1];c++}o.曲[k]=[+p.toFixed(2),+(r/c).toFixed(3)]}
A.stop();await sl(1600);if(half!=='a'&&half!=='b'){for(const k of half==='c'?E.slice(0,h):half==='d'?E.slice(h):E){A.se(k);await sl(420);o.音[k]=+m()[0].toFixed(2);await sl(260)}
HV.opts.bgm=0;HV.opts.se=0;A.vol();A.play('school');A.se('bell');await sl(2600);o.消音=+m()[0].toFixed(4)}return JSON.stringify(o)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--autoplay-policy=no-user-gesture-required','--mute-audio']); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.add_init_script(TAP); pg.goto(u); time.sleep(1); pg.mouse.click(640,20); time.sleep(.6); print(pg.evaluate("()=>[HV.audio.now,window.__ac&&__ac.state,Object.keys(HV.audio.SONG).length,HV.audio.names.length].join()")); print(pg.evaluate(RUN,half)); b.close()

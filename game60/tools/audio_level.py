# 音の機械的な検査：全曲・全効果音が 無音でないか、割れていないか（最大値・平均の大きさ）を測る。耳で聞いた確認の代わりにはならない
#  python tools/audio_level.py
import sys, os
sys.path.insert(0,os.path.dirname(__file__)); sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from km import URL
PATCH="""()=>{const o=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode){const n=this.context.createAnalyser();n.fftSize=16384;o.call(this,n);window.__an=n;}return o.call(this,d,...a)}}"""
JS="""async([list,kind,ms])=>{KM.au.unlock();KM.opts.bgm=.7;KM.opts.se=.8;KM.au.volumes();const W=t=>new Promise(r=>setTimeout(r,t)),r=[];const b=new Float32Array(16384);await W(200);
 for(const k of list){let pk=0,sq=0,n=0;try{if(kind==='bgm')KM.au.play(k);else if(k==='spell')KM.sfx.spell({q:['L'],v:'sura'});else if(k==='cry')KM.sfx.cry('frogA',340);else if(k==='blab')KM.sfx.blab(400,7);else if(k==='land')KM.sfx.land('L');else if(k==='text')KM.sfx.text(400);else KM.sfx[k]();}catch(e){r.push([k,'エラー '+e.message]);continue}
  const T=performance.now()+ms;while(performance.now()<T){await W(250);window.__an.getFloatTimeDomainData(b);for(const v of b){const a=Math.abs(v);if(a>pk)pk=a;sq+=v*v;n++}}r.push([k,+pk.toFixed(3),+Math.sqrt(sq/n).toFixed(4)]);if(kind==='bgm'){KM.au.stop(.05);await W(250)}else await W(250)}return r}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--autoplay-policy=no-user-gesture-required','--mute-audio']); er=[]
    def page(): p=b.new_page(); p.on('pageerror',lambda e:er.append(str(e))); p.add_init_script('('+PATCH+')()'); p.goto(URL); p.wait_for_timeout(300); return p
    p=page(); tr='title arrive school hall kitchen lake town fest concert dark tower starry night voyage forest gui return star'.split(); fx=[k for k in p.evaluate('()=>Object.keys(KM.sfx)')]
    # 曲は 四つの画面に分けて、同時に測る
    ps=[page() for _ in range(4)]; [q.evaluate("([l,js,ms])=>{window.__r=eval('('+js+')')([l,'bgm',ms])}",[tr[i::4],JS,6000]) for i,q in enumerate(ps)]; [q for q in [p.evaluate("([l,js,ms])=>{window.__r=eval('('+js+')')([l,'se',ms])}",[fx,JS,750])]]
    res=[x for q in ps for x in q.evaluate('()=>window.__r')]; se=p.evaluate('()=>window.__r')
    print('曲　（名前, 最大値, 平均）'); print('  '.join(map(str,sorted(res,key=lambda x:tr.index(x[0]))))); print('効果音'); print('  '.join(map(str,se)))
    bad=[x for x in res+se if isinstance(x[1],str) or x[1]<.004 or x[1]>=.999]; print('気になるもの',bad,'エラー',er[:3]); b.close()

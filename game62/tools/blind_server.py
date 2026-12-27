# 初見の試遊の ための窓口。遊ぶ側は 画面の写真と、画面に 出た文字だけを 受けとる（中身・攻略は わたさない）
#   python tools/blind_server.py <作業フォルダ> [ポート] [つづきのsave.json]   … 命令は 作業フォルダの go.py から
import sys,os,time,json,http.server,urllib.parse
from playwright.sync_api import sync_playwright
D=sys.argv[1]; PORT=int(sys.argv[2]) if len(sys.argv)>2 else 8762; u='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')).replace('\\','/')
WATCH="""()=>{window.__o=[];const push=t=>{t=t.replace(/\\s+/g,' ').trim();if(t&&__o[__o.length-1]!==t)__o.push(t)};const seen=new WeakSet();const lk=()=>{document.querySelectorAll('#toast .tst,#log .ln,.bub').forEach(e=>{if(!seen.has(e)){seen.add(e);push('〔'+e.innerText+'〕')}})};new MutationObserver(lk).observe(document.body,{childList:true,subtree:true})}"""
TALK="()=>{const t=document.querySelector('#talk');return t&&!t.hidden?t.innerText.replace(/\\s+/g,' ').replace(/会話ログ|早送り|▶▶|▸▸/g,'').trim():''}"
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':1280,'height':720}); err=[]; pg.on('pageerror',lambda e:err.append(str(e))); pg.goto(u); time.sleep(.6)
    if len(sys.argv)>3: pg.evaluate("s=>{localStorage.setItem(HV.SAVE_KEY,s)}",open(sys.argv[3],encoding='utf-8').read()); pg.reload(); time.sleep(.8)
    pg.evaluate(WATCH); st={'n':0,'t0':time.time(),'c':0}
    def act(a):
        out=[]; k=a[0]
        if k=='click': pg.mouse.move(a[1],a[2]); pg.mouse.click(a[1],a[2]); st['c']+=1; time.sleep(a[3] if len(a)>3 else .7)
        elif k=='wait': time.sleep(min(8,a[1]))
        elif k=='next':
            idle=0; last=''
            for i in range(int(a[1])):
                t0=time.time(); t=pg.evaluate(TALK)
                while time.time()-t0<2.6 and not t: time.sleep(.15); t=pg.evaluate(TALK)
                if not t: break
                if pg.evaluate("()=>!!document.querySelector('#talk .opts:not([hidden]) button, .learn, .sheet')"): out.append('（えらぶ・見る画面が 出ている。ここで 止まった）'); break
                q=''; 
                while q!=t: q=t; time.sleep(.22); t=pg.evaluate(TALK)
                if t!=last: out.append(t); last=t
                pg.mouse.click(640,600); st['c']+=1; time.sleep(.35)
        elif k=='scroll': pg.mouse.move(a[1],a[2]); pg.mouse.wheel(0,a[3]); time.sleep(.3)
        return out
    class Q(http.server.BaseHTTPRequestHandler):
        def log_message(s,*a): pass
        def do_POST(s):
            r=json.loads(s.rfile.read(int(s.headers['Content-Length']))); o=[]
            for a in r['a']: o+=act(a)
            o+=['']+pg.evaluate("()=>__o.splice(0)"); t=pg.evaluate(TALK); 
            if t: o.append('いま会話の窓： '+t)
            f=''
            if r.get('shot',1): st['n']+=1; f=f"{D}/s{st['n']%12:02d}.jpg"; pg.screenshot(path=f,type='jpeg',quality=72)
            m=int(time.time()-st['t0']); o.append(f"（写真 {f or 'なし'}・開始から {m//60}分{m%60}秒・クリック {st['c']}回）"); open(f'{D}/record.txt','a',encoding='utf-8').write(json.dumps(r['a'],ensure_ascii=False)+'\n'+'\n'.join(o)+'\n'); 
            if err: open(f'{D}/errors.txt','a',encoding='utf-8').write('\n'.join(err)+'\n'); err.clear()
            z='\n'.join(o).encode('utf-8'); s.send_response(200); s.end_headers(); s.wfile.write(z)
            if r.get('quit'): open(f'{D}/save.json','w',encoding='utf-8').write(pg.evaluate("()=>JSON.stringify(HV.S)")); s.server.stop=1
    h=http.server.HTTPServer(('127.0.0.1',PORT),Q); h.stop=0
    while not h.stop: h.handle_request()
    b.close()

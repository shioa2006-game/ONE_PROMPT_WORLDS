"""ギャラリーの同じ描画入口から比較図と短い動画見本を再生成。"""
from pathlib import Path
from base64 import b64decode
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
dest=root/'docs'
dest.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1363,'height':936})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto((root/'index.html').as_uri()+'?mode=A&play=0&t=8.8')
    pg.screenshot(path=dest/'gallery.jpg',quality=92,full_page=True)
    pg.set_viewport_size({'width':844,'height':390})
    pg.screenshot(path=dest/'landscape.jpg',quality=90,full_page=True)
    pg.evaluate("""()=>{
       const canvas=document.createElement('canvas');
       window.sheet=([w,n,list,labels])=>{
         const h=Math.round(w*9/16), bar=labels?36:0;
         canvas.width=w*n;canvas.height=(h+bar)*Math.ceil(list.length/n);
         const c=canvas.getContext('2d');
         c.fillStyle='#12243a';c.fillRect(0,0,canvas.width,canvas.height);
         list.forEach(([mode,t,id,action,opts={}],i)=>{
           const s={...lab.s,mode,t,id,action,state:mode==='magic'?'float':'none',...opts};
           c.save();c.translate(i%n*w,Math.floor(i/n)*(h+bar));
           if(bar)Plays.type(c,(mode==='solo'?Motion.name(id)+'  '+Motion.labels[action]+'   ':Stage.modes[mode]+'　')+t.toFixed(2)+' s',14,h+17,18,'#ffe7b4');
           c.scale(w/1600,h/900);c.beginPath();c.rect(0,0,1600,900);c.clip();
           Stage.render(c,s);c.restore();
         });
         return canvas.toDataURL('image/jpeg',.94).split(',')[1];
       };
    }""")
    def get(w,n,data,labels=True):
        return b64decode(pg.evaluate('params=>window.sheet(params)',[w,n,data,labels]))
    def save(k,data,n=2,w=671):
        (dest/(k+'.jpg')).write_bytes(get(w,n,data,len(data)>1))
    for mode,t in [('A',8.9),('B',3.12),('C',3.69),('magic',3.05),('all',3.07),('trio',2.75),('levels',2.86),('field',1.46)]:
        save(mode,[[mode,t,'fin',{'trio':'cast','all':'special'}.get(mode,'idle')]],1,1600)
    for mode,ts in [('A',[2.83,3.51,5.67,8.53,11.7,14.62]),('B',[1.4,2.45,3.12,3.36,9.7,13.83]),('C',[1.36,3.67,7.72,10.73,13.86,17.24])]:
        save(mode+'-story',[[mode,t,'fin','idle'] for t in ts])
    save('seats',[['dialogue',4.52,'hegel','talk',dict(face=face)] for face in [0,1]])
    save('gear',[[mode,t,i,a] for mode,t,i,a in [('gear',2.42,'uncle','strike'),('gear',3,'nils','page'),('gear',3,'lotta','ready'),('gear',3,'yoroi','guard')]])
    save('states',[['solo',2.7,i,a,dict(state=fx)] for i,a,fx in [('hegel','idle','sleep'),('borg','point','flower'),('fin','walk','wet'),('lotta','joy','small')]])
    for who,act,ts,opts in [
        ('fin','fail',[.12,2.45,3.29,3.63,4.25,5.52],{}),
        ('lotta','ready',[.05,.55,.74,.93,2.52,5.23],{}),
        ('nils','page',[.21,.77,1.21,1.68,2.25,2.83,3.05,4.66,5.39],dict(zoom=2.56,dx=95,dy=70)),
        ('uncle','strike',[.08,1.62,2.45,2.96,3.12,3.39],{}),
        ('borg','pocket',[.12,1.16,2.46,3.3,4.65,5.68],{}),
        ('hegel','look',[.05,1.22,1.48,2.23,3.68,4.54],dict(crop='upper')),
        ('shimi','eat',[.4,2.47,3,3.32,4.1,5.64],{}),
        ('shika','kneel',[0,1.45,2.12,3.24,4.86,5.84],{}),
        ('yoroi','strike',[.25,1.75,2.75,3.13,3.36,4.52],{})]:
        save(who,[['solo',t,who,act,opts] for t in ts],3,516)
    save('guides',[['solo',t,who,act,dict(guides=True)] for t,who,act in [(3.27,'fin','cast'),(3.12,'uncle','strike'),(2.25,'shika','limp'),(3.36,'yoroi','strike')]])
    save('static',[['still',2.15,who,'idle'] for who in pg.evaluate('Motion.ids')],3,535)
    for mode,who,act,start,frames in [('A','fin','idle',2.4,112),('solo','yoroi','strike',.12,66)]:
        images=[]
        for j in range(frames):
            data=get(704,1,[[mode,start+j/12,who,act]],False)
            images.append(Image.open(BytesIO(data)).convert('RGB'))
        images[0].save(dest/(mode+'.webp'),save_all=True,append_images=images[1:],loop=0,quality=79,method=4,duration=83)
    assert not errors,errors
    b.close()

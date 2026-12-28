"""Phase 2.6 固有動作と時刻境界の回帰試験。python -B tools/check26.py [--url URL]"""
from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]

# 小さな透明面に実際に描画し、人物の面積と支点を検査する。接触の美しさは別途目視で判断する。
ACTORS = """() => {
  const ids=Cast.groups.new, poses=Object.keys(Cast.poses), moods=Object.keys(Cast.moods);
  const c=HV.pen.canvas(192,220).getContext('2d',{willReadFrequently:true});
  let combinations=0,frames=0,error=0;
  if(ids.length!==6||poses.length!==10||moods.length!==11)throw Error('人物・動作・表情数');
  function paint(id,opt,ref){
    const key=id+' '+JSON.stringify(opt);
    c.clearRect(0,0,192,220);
    const points=Cast.actor(c,id,96,210,190,{shadow:false,...opt});
    if(!c.getTransform().isIdentity||!points.foot||!points.eyes||!points.tip)throw Error(key);
    if(ref&&Object.keys(ref).sort().join()!==Object.keys(points).sort().join())throw Error('支点数 '+key);
    for(const [name,{x,y}] of Object.entries(points)){
      if(!Number.isFinite(x+y))throw Error(name+' '+key);
      if(ref){
        const dx=x-(opt.flip?192-ref[name].x:ref[name].x);
        error=Math.max(error,Math.hypot(dx,y-ref[name].y));
        if(error>.01)throw Error('反転・品質 '+name+' '+key);
      }
    }
    let area=0;
    const buf=c.getImageData(0,0,192,220).data;
    for(let i=3;i<buf.length;i+=4)if(buf[i]>127)area++;
    if(area<1200)throw Error('描画面積不足 '+key);
    return points;
  }
  for(const id of ids){
    for(const pose of poses)for(const mood of moods){
      const opt={t:1.75,pose,mood,lod:2,gear:true};
      if(mood!=='normal'&&Cast.frame(id,opt).mood!==mood)throw Error('手動表情 '+id+' '+mood);
      paint(id,opt);combinations++;
    }
    for(let i=0;i<=40;i++){
      for(const gear of [true,false]){
        let ref;
        for(const flip of [false,true])for(const lod of [2,1,0]){
          const p=paint(id,{pose:'unique',t:i/10,gear,flip,lod},ref);
          ref??=p;frames++;
        }
      }
    }
    // P25-007 従来の急変点を含む戻り区間で、目・眉と口の補間値を別々に確認。
    let prev;
    for(let i=300;i<=400;i++){
      const a=Cast.frame(id,{t:i/100,pose:'unique'});
      for(const key of ['unique','lips']){
        const d=prev?prev[key]-a[key]:0;
        if(!(d>=0&&d<.04)||(i===300&&a[key]!==1)||(i===400&&a[key]!==0))
          throw Error([id,i,key,d].join(' '));
      }
      prev=a;
    }
  }
  return {combinations,frames,maxError:error};
}"""

# 画面に届いた人物と文字を記録。状態変数だけ正しく更新され、表示が戻るケースも検出する。
SCENES = """() => {
  const canvas=document.getElementById('picture'),ctx=canvas.getContext('2d');
  const actor=Cast.actor,text=ctx.fillText,people=[],words=[];
  const ok=(result,msg)=>{if(!result)throw Error(msg+' '+JSON.stringify({people,words}));};
  function paint(){
    people.length=0;words.length=0;lab.paint();
    ok(people.length,'人物未描画');
  }
  const s=lab.s;
  let solo=0,dialog=0,field=0,show=0;
  try{
    Cast.actor=(c,id,x,y,h,a)=>{
      const result=actor(c,id,x,y,h,a);
      people.push({id,h,t:a.t,pose:a.pose,mood:a.mood,tip:result.tip});
      return result;
    };
    ctx.fillText=function(v,...args){words.push(String(v));return text.call(this,v,...args);};
    for(const id of Cast.groups.new)for(const trim of ['full','upper','face']){
      lab.render({mode:'one',trim,id,pose:'unique',still:false,t:1.75});paint();
      ok(people.length===1&&people[0].id===id&&people[0].pose==='unique','個人 '+trim);solo++;
    }
    for(const [pair,scene] of Cast.lines.entries()){
      lab.render({mode:'dialog',pair,place:scene[2],still:false});
      for(const [line,[side,mood,reaction,quote,move]] of scene[4].entries()){
        for(const t of [1.75,3.35,4]){
          Object.assign(s,{line,t});paint();
          const [ear,voice]=people;
          ok(people.length===2&&ear.id===scene[1-side]&&ear.mood===reaction&&voice.id===scene[side]
             &&voice.mood===mood&&voice.pose===(move||'talk'),'会話 '+pair+' '+line);
          if(t===4)ok(words.join('').includes(quote),'台詞末尾');
          dialog++;
        }
      }
    }
    for(const place of Object.keys(Cast.places))for(const [n,size] of [[3,100],[6,115],[9,110]]){
      lab.render({mode:'field',place,people:n,size,t:2,still:false});paint();
      const ids=Cast.members(s);
      ok(people.length===n&&people.every(p=>ids.includes(p.id))&&lab.projection.hit.length===n+4,'探索 '+place);
      for(const [i,id] of ids.entries()){
        const expected=238*size/100*Cast.roster[id].scale*(i>5?.78:1);
        ok(Math.abs(people.find(p=>p.id===id).h-expected)<.001,'探索倍率 '+id);
      }
      field++;
    }
    const slider=document.getElementById('time');
    for(let j=0;j<4;j++){
      lab.render({mode:'show',show:j});
      const end=j===2?8000:5000;
      ok(+slider.max===end,'実演の尺');
      const ticks=Array.from({length:end/100+1},(_,i)=>i*100);
      let ref;
      for(const ms of [...ticks,end-10,end,3990,4000,end-100,end-10,end,0,end]){
        slider.value=ms;slider.dispatchEvent(new Event('input'));paint();show++;
        ok(s.t===ms/1000&&+slider.value===ms,'時刻 '+ms);
        if(j===2){
          const [ax,fin]=people;
          const final=ms>6380, reply=ms>=4000&&!final;
          ok(ax.id==='axel'&&fin.id==='fin'&&ax.pose===(final?'unique':reply?'idle':'cast')
             &&fin.pose===(ms>=4000?'cast':ms>2380?'hit':'idle'),'決闘姿勢 '+ms);
          const quote=final?'湿度':reply?'アク':'イグ';
          ok(words.at(-2)===(reply?'フィン':'アクセル')&&words.at(-1).includes(quote),'決闘台詞 '+ms);
        }else ok(people.length===5&&people[0].id===(j===1?'brun':'morten'),'授業');
        if(ms===end-10)ref={words:words.slice(-2).join(),cast:people.slice()};
        if(ms===end&&ref){
          ok(words.slice(-2).join()===ref.words,'実演終端の台詞');
          people.forEach((p,i)=>{
            const a=ref.cast[i];
            ok(p.pose===a.pose&&p.mood===a.mood&&Math.abs(p.t-a.t)<.03,'実演終端の姿勢');
            if(p.tip&&a.tip)ok(Math.hypot(p.tip.x-a.tip.x,p.tip.y-a.tip.y)<8,'実演終端の支点');
          });
        }
      }
    }
    return {solo,dialog,field,show};
  }finally{Cast.actor=actor;delete ctx.fillText;}
}"""

# タイマーを置き換えず実際のフレーム更新を監視。決闘は末尾から次の周回を、六人は全区間を再生する。
RUN = """async ([speed,duel])=>{
  const $=id=>document.getElementById(id),button=$('play');
  lab.render(duel?{mode:'show',show:2,t:7.75,still:false}:
    {mode:'group',roster:Cast.groups.new,pose:'unique',lod:2});
  $('speed').value=speed;
  if(!$('speed').value)throw Error('再生速度');
  const s=lab.s,limit=duel?8:4,begin=performance.now();
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  button.click();
  let frames=0,previous=s.t;
  while(true){
    await next();
    if(performance.now()-begin>60000)throw Error('再生停止');
    frames++;
    if(s.t<previous){
      if(previous<limit-.11||s.t>.11)throw Error('ループ時刻');
      break;
    }
    previous=s.t;
  }
  button.click();
  const stopped=s.t,elapsed=performance.now()-begin;
  await next();await next();
  if(stopped!==s.t||elapsed<(duel?.25:4)*1000/Number(speed)-50)throw Error('停止・速度');
  if(duel){
    $('time').value=8000;$('time').dispatchEvent(new Event('input'));await next();
    if(s.t!==8)throw Error('決闘最大時刻');
    button.click();await next();await next();button.click();
    if(!(s.t>0&&s.t<.15))throw Error('最大時刻からの再開');
  }else if(lab.projection.hit.length!==6)throw Error('人数');
  return {frames,seconds:+(elapsed/1000).toFixed(2)};
}"""


def run(page, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(f'{r.failure} {r.url}'))
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.goto(url, timeout=60000)
    assert not errors, errors
    page.evaluate('lab.render()')
    print('人物', page.evaluate(ACTORS), flush=True)
    print('画面', page.evaluate(SCENES), flush=True)
    for duel in (True, False):
        for speed in ('1', '.25'):
            stats = page.evaluate(RUN, [speed, duel])
            print('決闘終端' if duel else '固有動作6人', speed, stats, flush=True)
    assert not errors, errors
    # 再検査用のURLは直に開いても初期表示と時間つまみが一致する。
    for no, mode, key, ms in [
        (1, 'one', 'axel', 1560), (2, 'one', 'morten', 1500),
        (3, 'one', 'mirea', 2000), (4, 'one', 'mirea', 0),
        (5, 'one', 'tera', 2000), (7, 'faces', 6, 3400), (8, 'show', 2, 8000)
    ]:
        page.goto(url.split('?')[0] + f'?issue=P25-{no:03d}', timeout=60000)
        page.wait_for_function("window.lab && lab.projection")
        result = page.evaluate("""()=>{
          const s=lab.s, id=s.mode==='show'?s.show:s.mode==='faces'?s.roster.length:s.id;
          return [s.mode,id,s.t*1000,+document.getElementById('time').value];
        }""")
        assert result == [mode, key, ms, ms], (no, result)
        assert '2.6' in page.title() and not errors, errors
    print('指摘別リンク7件 OK')
    print('Phase 2.6 OK')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--url', default=(ROOT/'index.html').as_uri())
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        print('Edge', browser.version, args.url)
        run(browser.new_page(viewport={'width':1363, 'height':936}), args.url)
        browser.close()

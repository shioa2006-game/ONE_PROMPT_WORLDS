/* 計算の中の人を、画面の人物に移す。計算の状態は読むだけで、書き込まない。
   計算は毎秒10歩なので、前の一歩といまの一歩のあいだを補って、なめらかに歩かせる。
   道の左へ寄る、角を丸く曲がる、立ち位置を少しずらす、といった見た目だけの工夫もここで行う。 */
const Crowd=(()=>{
 'use strict';
 const {min,max,abs,hypot,exp}=Math,DI=[1,0,-1,0],DJ=[0,1,0,-1];
 let town=null,list=[],figures=new Map(),seated=[];
 const own=(id,n)=>Town.mix(id*13+n,5)/4294967296-.5;
 function use(t){town=t;list=[];figures=new Map();for(const o of seated)o.sitter=null;seated=[];before();sync(1,0)}
 function figure(p){
  let f=figures.get(p.id);if(f)return f;
  const c=Looks.person(p.look);
  f={id:p.id,p,who:c.id,name:p.name||'旅人',hero:p.hero>=0,guest:p.kind==='guest',i:0,j:0,dir:1,face:null,act:'idle',hidden:false,seat:null,rank:undefined,ox:own(p.id,1)*.44,oy:own(p.id,2)*.44,sx:0,sy:0,cell:null,prev:null,prop:''};
  figures.set(p.id,f);return f
 }
 // いまのマスの上での位置。歩いている途中なら、次のマスとの間。
 const at=p=>{const i=Board.I(p.a),j=Board.J(p.a);if(p.b<0||!p.u)return [i,j];return [i+(Board.I(p.b)-i)*p.u,j+(Board.J(p.b)-j)*p.u]};
 // 計算を進める直前に呼び、いまの位置を控える。
 function before(){for(const p of town.people){const f=figure(p);f.prev=at(p);f.was=p.mode==='enter'||p.mode==='leave'?p.hold:-1}}

 // 戸口の位置（世界座標）。建物の部品表に書いた扉から求める。
 const doorCache=new Map();
 function doorAt(o,i,j){
  const c=Specs.of[o.k],d=o.f;
  if(!c.kit)return [i-DI[d]*.7,j-DJ[d]*.7];
  let l=doorCache.get(o.k);
  if(!l){l=Kit.bake(c.draw,{view:0}).marks.filter(m=>m.kind==='door'&&m.d===0).map(m=>m.at);doorCache.set(o.k,l)}
  let best=[i-DI[d]*.6,j-DJ[d]*.6],e=2.3;
  for(const m of l){const [u,v]=View.spin(m[0],m[1],o.f),a=o.ci+u/16,b=o.cj+v/16,h=hypot(a-i,b-j);if(h<e){e=h;best=[a,b]}}
  return best
 }
 const rankOf=o=>(Scene.rank().obj.get(o.id)??0)+(((o.f+Scene.S.view)&3)<2?.3:-.3);
 const GEST={gather:'gather',chop:'chop',work:'work',serve:'serve',carry:'gather',net:'gather'};
 function act(p,f){
  const q=p.plan;if(p.mode!=='use'||!q)return 'idle';
  switch(q.k){
   case 'work':return GEST[q.g]||'work';
   case 'eat':return 'eat';
   case 'round':return (f.id+(Scene.S.t>>1))%3?'idle':'greet';
   case 'talk':case 'tour':return ((Scene.S.t/2.4|0)+f.id)%3===0?'greet':'idle';
   case 'look':case 'shop':case 'buy':return ((Scene.S.t/3|0)+f.id)%4===0?'greet':'idle';
   case 'art':return 'work';
   default:return 'idle'
  }
 }
 // 手に持つもの。
 const prop=p=>{const q=p.plan;if(!q)return '';if(q.k==='fish'&&p.mode==='use')return 'rod';if(q.k==='patrol'&&(town.hour>18.4||town.hour<5.5))return 'lantern';if(p.job==='docker'&&q.k==='work'&&q.use==='stand'&&p.mode==='walk')return 'crate';if(p.job==='courier'&&q.k==='round'&&p.mode==='walk')return 'crate';if(p.bag&&p.mode==='walk')return 'bag';return ''};

 // alpha は、前の一歩からいまの一歩までのどこを描くか（0〜1）。dt は実時間の秒。
 function sync(alpha,dt){
  const b=town.board,k=dt?1-exp(-dt*7):1,now=[];list=[];
  for(const o of seated)o.sitter=null;
  for(const p of town.people){
   const f=figure(p);f.p=p;list.push(f);
   let [i,j]=at(p);const old=f.prev;if(old&&hypot(old[0]-i,old[1]-j)<1.6){i=old[0]+(i-old[0])*alpha;j=old[1]+(j-old[1])*alpha}
   f.rank=undefined;f.seat=null;f.hidden=false;f.face=null;f.dir=p.dir;f.prop=prop(p);
   const o=p.pos==='out'?null:b.objects.get(p.on),step=p.mode==='enter'||p.mode==='leave';
   if(o&&!step){
    if(p.pos==='in'){f.hidden=true;f.i=i;f.j=j;f.sx=f.sy=0;continue}
    f.seat=o;f.i=o.ci;f.j=o.cj;f.dir=o.f;f.eating=p.plan?.k==='eat';f.act='idle';o.sitter=f;now.push(o);f.sx=f.sy=0;continue
   }
   if(o){
    // 出入りの短い動き。戸口が奥を向いていれば家の後ろ、手前なら家の前に重なる。
    // 残り1歩で、椅子や外のマスにちょうど着く。
    const total=p.pos==='sit'&&p.mode==='enter'?4:5,h=((f.was>=0?f.was+(p.hold-f.was)*alpha:p.hold)-1)/(total-1),n=min(1,max(0,p.mode==='enter'?1-h:h)),to=p.pos==='sit'?[o.ci,o.cj]:doorAt(o,Board.I(p.a),Board.J(p.a));
    f.i=i+(to[0]-i)*n;f.j=j+(to[1]-j)*n;f.act='walk';f.sx=f.sy=0;
    if(p.pos==='in'||n>.45)f.rank=rankOf(o);
    const x=(to[0]-i)*(p.mode==='enter'?1:-1),y=(to[1]-j)*(p.mode==='enter'?1:-1);if(x||y)f.dir=abs(x)>abs(y)?(x>0?0:2):y>0?1:3;continue
   }
   const go=p.mode==='walk'&&(p.b>=0||p.plan&&p.plan.a!==p.a);
   // 歩くときは進む向きの左へ寄り、立つときは人ごとに少しずらす。
   let x=f.ox,y=f.oy;
   if(go){const s=(p.dir+3)&3,w=b.open(Board.I(p.a)+DI[s],Board.J(p.a)+DJ[s])?.2:.06;x=DI[s]*w+f.ox*.4;y=DJ[s]*w+f.oy*.4}
   f.sx+=(x-f.sx)*k;f.sy+=(y-f.sy)*k;f.i=i+f.sx;f.j=j+f.sy;
   f.act=go?'walk':act(p,f)
  }
  seated=now;
  if(figures.size>town.people.length+20)for(const id of figures.keys())if(!town.ids.has(id))figures.delete(id)
 }
 return {use,before,sync,doorAt,figure,get list(){return list},of:id=>figures.get(id)}
})();

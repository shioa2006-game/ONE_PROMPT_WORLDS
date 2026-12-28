/* 計算の中の人を、画面の人物に移す。計算の状態は読むだけで、書き込まない。
   計算は毎秒10歩なので、前の一歩といまの一歩のあいだを補って、なめらかに歩かせる。
   道の左へ寄る、角を丸く曲がる、立ち位置を少しずらす、といった見た目だけの工夫もここで行う。
   会議と領主の時間は計算が止まる。その間の帰り道（控えた足取りの再生）、夜警の見回り、会話のしぐさは、すべてこの画面だけの動きになる。 */
const Crowd=(()=>{
 'use strict';
 const {min,max,abs,hypot,exp}=Math,DI=[1,0,-1,0],DJ=[0,1,0,-1];
 let town=null,list=[],figures=new Map(),seated=[],reel=new Map(),filmed=null,filmAt=0;
 const own=(id,n)=>Town.mix(id*13+n,5)/4294967296-.5;
 function use(t){town=t;list=[];figures=new Map();for(const o of seated)o.sitters=null;seated=[];reel.clear();filmed=t.film;before();sync(1,0)}
 function figure(p){
  let f=figures.get(p.id);if(f)return f;
  const c=Looks.person(p.look);
  f={id:p.id,p,who:c.id,name:p.name||'旅人',hero:p.hero>=0,guest:p.kind==='guest',i:0,j:0,dir:1,face:null,act:'idle',hidden:false,seat:null,rank:undefined,ox:own(p.id,1)*.44,oy:own(p.id,2)*.44,sx:0,sy:0,cell:null,prev:null,prop:'',low:4,say:false,nod:false,mate:null,beat:null};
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
   case 'look':case 'shop':case 'buy':return ((Scene.S.t/3|0)+f.id)%4===0?'greet':'idle';
   case 'art':return 'work';
   default:return 'idle'
  }
 }
 // 手に持つもの。
 const prop=p=>{const q=p.plan;if(!q)return '';if(q.k==='fish'&&p.mode==='use')return 'rod';if(q.k==='patrol'&&(town.hour>18.4||town.hour<5.5))return 'lantern';if(p.job==='docker'&&q.k==='work'&&q.use==='stand'&&p.mode==='walk')return 'crate';if(p.job==='courier'&&q.k==='round'&&p.mode==='walk')return 'crate';if(p.bag&&p.mode==='walk')return 'bag';return ''};

 // ---- 足取りの再生。計算は会議の始まりと終わりに、歩いている人を行き先まで一気に進める。その控えを、実際の速さで歩いて見せる。
 function load(film){
  filmed=film;
  for(const [id,e] of film.of){
   const l=[...Array(e.from).fill(e.list[0]),...e.list],r=reel.get(id);
   if(r)r.list.push(...l);else reel.set(id,{p:e.p,list:l,x:0,k:-1,q:null})
  }
 }
 function play(dt){
  // 時計が動き出したら、過去の足取りは捨てて、いまの街を映す。
  if(!town.still){reel.clear();return}
  if(town.film&&town.film!==filmed)load(town.film);
  if(!reel.size)return;
  const b=town.board;
  if(filmAt!==b.version){
   // 途中で街が編集され、足取りの上に物が置かれた人は、再生をやめて着いた先を映す。
   filmAt=b.version;for(const [id,r] of reel)if(r.list.some((s,n)=>n>=r.x&&(s.pos==='out'?!b.openAt(s.a)||s.b>=0&&!b.openAt(s.b):!b.objects.has(s.on))))reel.delete(id)
  }
  for(const [id,r] of reel){r.x+=dt*Clock.RATE;const n=Math.floor(r.x);if(n>=r.list.length-1){reel.delete(id);continue}if(n!==r.k){r.k=n;r.q=Object.assign(Object.create(r.p),r.list[n+1])}}
 }
 // ---- 止まった夜の見回り。計算の上では立ち止まっている夜警を、画面でだけ、その場から数マス行き来させる。
 function beat(f,p,dt){
  const b=town.board,w0=f.beat,cell=(d,n)=>p.a+[1,64,-1,-64][d]*n;let w=w0;
  if(!w||w.a!==p.a||w.v!==b.version){
   w=f.beat={a:p.a,v:b.version,d:p.dir,n:0,x:0,way:0,rest:1.5};
   for(const d of [p.dir,(p.dir+1)&3,(p.dir+3)&3,(p.dir+2)&3]){let n=0;while(n<4&&b.openAt(cell(d,n+1)))n++;if(n>w.n){w.d=d;w.n=n}if(n>=3)break}
  }
  if(!w.n)return;
  if(w.way){w.x+=w.way*dt*p.pace*.8;if(w.x>=w.n||w.x<=0){w.x=min(w.n,max(0,w.x));w.turn=w.way;w.way=0;w.rest=2+Town.mix(f.id,Scene.S.t|0)%30/10}}
  else if((w.rest-=dt)<=0)w.way=w.x>0?-1:1;
  const d=w.way<0||!w.way&&w.x<=0&&w.turn<0?(w.d+2)&3:w.d;f.dir=d;f.act=w.way?'walk':'idle';f.i+=DI[w.d]*w.x;f.j+=DJ[w.d]*w.x
 }
 // ---- 会話のしぐさ。だれとだれが話すかは計算が決める。どちらが口を開くか、うなずくか、黙って景色を見るかは、ここで付ける。
 function converse(a,b){
  const n=(Scene.S.t+(a.id*7+b.id*3)%23)/2.3|0,h=Town.mix(n,a.id*64+b.id)%6;if(h===5)return;
  const s=h<3?a:b,l=h<3?b:a;s.say=true;l.nod=(Scene.S.t*2.6|0)%3===0;a.mate=b;b.mate=a;
  if(!s.seat&&!s.hidden&&(Scene.S.t/1.2|0)%2)s.act='greet'
 }

 // alpha は、前の一歩からいまの一歩までのどこを描くか（0〜1）。dt は実時間の秒。
 function sync(alpha,dt){
  const b=town.board,k=dt?1-exp(-dt*7):1,now=[],all=town.people,talk=[];list=[];
  for(const o of seated)o.sitters=null;play(dt);
  // 再生中の人には、すでに街を出て名簿にいない旅人もいる。
  const rest=reel.size?[...reel.values()].filter(r=>!town.ids.has(r.p.id)).map(r=>r.p):[],still=town.still;if(still)alpha=1;
  for(const me of rest.length?[...all,...rest]:all){
   const f=figure(me),r=reel.get(me.id),p=r?r.q:me,step0=r&&r.list[r.k];f.p=p;list.push(f);if(r){alpha=r.x-r.k;f.was=step0.mode==='enter'||step0.mode==='leave'?step0.hold:-1}else if(still)alpha=1;
   f.say=f.nod=false;f.mate=null;f.low=4;
   if(p.mode==='use'&&p.pos!=='in'&&(p.pos==='sit'?p.chat:p.plan&&(p.plan.k==='talk'||p.plan.k==='tour')))talk.push(f);
   let [i,j]=at(p);const old=r?at(step0):f.prev;if(old&&hypot(old[0]-i,old[1]-j)<1.6){i=old[0]+(i-old[0])*alpha;j=old[1]+(j-old[1])*alpha}
   f.rank=undefined;f.seat=null;f.hidden=false;f.face=null;f.dir=p.dir;f.prop=prop(p);
   const o=p.pos==='out'?null:b.objects.get(p.on),step=p.mode==='enter'||p.mode==='leave';
   if(o&&!step){
    if(p.pos==='in'){f.hidden=true;f.i=i;f.j=j;f.sx=f.sy=0;continue}
    [f.i,f.j]=Places.seatAt(o,p.seat);sit(f,o,now);f.eating=p.plan?.k==='eat';continue
   }
   if(o){
    // 出入りの短い動き。戸口が奥を向いていれば家の後ろ、手前なら家の前に重なる。
    // 残り1歩で、椅子や外のマスにちょうど着く。
    const total=p.pos==='sit'&&p.mode==='enter'?4:5,h=((f.was>=0?f.was+(p.hold-f.was)*alpha:p.hold)-1)/(total-1),n=min(1,max(0,p.mode==='enter'?1-h:h)),to=p.pos==='sit'?Places.seatAt(o,p.seat):doorAt(o,Board.I(p.a),Board.J(p.a));
    f.i=i+(to[0]-i)*n;f.j=j+(to[1]-j)*n;f.act='walk';f.sx=f.sy=0;
    // 椅子に寄ったら、腰を下ろす（立ち上がる）途中の絵にして、隣の人や背もたれと正しく重ねる。
    if(p.pos==='sit'&&n>.4){sit(f,o,now);f.low=min(3,(n-.4)*6.6|0);f.eating=false;continue}
    if(p.pos==='in'||n>.45)f.rank=rankOf(o);
    const x=(to[0]-i)*(p.mode==='enter'?1:-1),y=(to[1]-j)*(p.mode==='enter'?1:-1);if(x||y)f.dir=abs(x)>abs(y)?(x>0?0:2):y>0?1:3;continue
   }
   const go=p.mode==='walk'&&(p.b>=0||p.plan&&p.plan.a!==p.a);
   // 歩くときは進む向きの左へ寄り、立つときは人ごとに少しずらす。
   let x=f.ox,y=f.oy;
   if(go){const s=(p.dir+3)&3,w=b.open(Board.I(p.a)+DI[s],Board.J(p.a)+DJ[s])?.2:.06;x=DI[s]*w+f.ox*.4;y=DJ[s]*w+f.oy*.4}
   // 見回りの途中で時計が動き出したら、その場所から、計算の上の位置へなめらかに戻す。
   const round=still&&!r&&p.plan?.k==='patrol'&&p.mode==='use';
   if(f.beat&&!round){f.sx+=DI[f.beat.d]*f.beat.x;f.sy+=DJ[f.beat.d]*f.beat.x;f.beat=null}
   f.sx+=(x-f.sx)*k;f.sy+=(y-f.sy)*k;f.i=i+f.sx;f.j=j+f.sy;
   f.act=go?'walk':act(p,f);if(round)beat(f,p,dt)
  }
  // 話している二人のしぐさ。街じゅうの組み合わせは調べず、相手が決まっている人だけを見る。
  for(const f of talk){
   const p=f.p,e=p.pos==='sit'?town.talking(p):town.ids.get(p.plan.v),g=e&&figures.get(e.id);
   if(!g||g.hidden||p.pos==='sit'&&p.id>e.id||e.mode!=='use'||g.mate)continue;converse(f,g)
  }
  seated=now;
  if(figures.size>town.people.length+20)for(const id of figures.keys())if(!town.ids.has(id))figures.delete(id)
 }
 const sit=(f,o,now)=>{f.seat=o;f.dir=o.f;f.act='idle';f.sx=f.sy=0;f.low=4;if(o.sitters)o.sitters.push(f);else{o.sitters=[f];now.push(o)}};
 return {use,before,sync,doorAt,get playing(){return reel.size>0},figure,get list(){return list},of:id=>figures.get(id)}
})();

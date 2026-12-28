/* 住民の判断。予定表（いつ・何を）と、場所選び（どこで）と、予約（だれが）を分けて書く。
   一人の状態は素のデータだけで、関数や物への参照を持たない。

   mode  think＝次を考える　walk＝歩く　enter＝座る・入る　use＝用事の最中　leave＝立つ・出る
   pos   out＝外に立つ　sit＝座席にいる　in＝建物の中　（on は、その物の番号。seat は、並んだ席の何番目か）
   plan  {k:用事の種類, key:場所, o:物の番号, use, a:立つマス, dur:長さ, why:選んだ理由, …} */
const Folk=(()=>{
 'use strict';
 const {min,max,abs,sqrt,floor:F}=Math,MIN=Clock.MIN,HOUR=Clock.HOUR;
 const rnd=p=>Town.rnd(p),span=(p,a,b)=>F((a+rnd(p)*(b-a))*MIN);
 // 用事の種類。cat は集計の区分。tick:true は時計が止まっていても進む用事。
 const ACTS={
  sleep:{cat:'sleep'},camp:{cat:'sleep'},prepare:{cat:'home'},home:{cat:'free'},eat:{cat:'eat'},buy:{cat:'eat'},
  work:{cat:'work'},round:{cat:'work'},patrol:{cat:'work'},art:{cat:'work'},tour:{cat:'work'},look:{cat:'work'},
  shop:{cat:'free'},rest:{cat:'free'},view:{cat:'free'},talk:{cat:'free'},wait:{cat:'free'},fish:{cat:'free'},tea:{cat:'free'},drink:{cat:'free'},visit:{cat:'free'},stroll:{cat:'free'},
  idle:{cat:'idle'},council:{cat:'duty'},lord:{cat:'duty'},stranded:{cat:'trouble'},leave:{cat:'move'}
 };
 // 用事のうち、お気に入りとして覚えるもの。
 const LOVE=new Set(['rest','view','talk','wait','fish','tea','drink','visit','eat','art','lord']);

 function make(t,o){
  const id=t.nextId++,p={id,kind:'home',name:'',look:0,job:'hand',title:'',hero:-1,likes:[],pace:1.8,home:0,work:0,room:0,
   a:Board.key(24,23),b:-1,u:0,dir:1,pos:'out',on:0,seat:0,stood:0,chat:null,mode:'think',hold:0,until:-1,plan:null,book:'',
   ate:[1,1,1],bag:0,shops:0,worked:0,day:-1,sh:0,last:'',today:[],fond:{},avoid:{},log:[],tiles:0,miss:0,gone:0,...o};
  p.r=Town.mix(t.seed,id*2654435761>>>0);if(p.kind==='home')p.sh=shift(p);
  p.day=dayOf(t,p);t.people.push(p);t.ids.set(id,p);return p
 }
 // 人ごと・日ごとの、予定のずれ（時）。人によって±20分、日によって±12分。
 function shift(p){const own=p.hero>=0?0:(Town.mix(p.id,31)/4294967296-.5)*.7;return own+(rnd(p)-.5)*(p.hero>=0?.2:.4)}
 const daysOf=p=>Roster.DAYS[p.kind==='guest'?'free':Roster.JOBS[p.job].day];
 const dayOf=(t,p)=>F((t.t/HOUR-p.sh-daysOf(p).wake)/24+1e-7);
 // その人にとっての時刻。起きる前は、前の日の続き（24時以降）として数える。
 const hourOf=(t,p)=>{const w=daysOf(p).wake;return w+((t.t/HOUR-p.sh-w+1e-7)%24+24)%24};

 // ---- 記録
 function note(t,p,k,q){
  const o=q?.o&&t.board.objects.get(q.o);
  p.log.push([t.t,k,o?o.k:'',q?.k||'',q?.v||0]);if(p.log.length>14)p.log.shift()
 }
 // 座席と店は一つずつ、立って過ごす場所は「何のそば」「どのあたり（4マス四方）」でまとめて覚える。
 function remember(t,p,q){
  if(!LOVE.has(q.k)||!q.key)return;
  const home=q.o&&q.o===p.home;if(home)return;
  const f=spot(Places.of(t.board),q.key)?.f;if(!f)return;
  const e=p.fond[f];if(e){e[0]++;e[1]=t.day;e[2]=q.k}
  else{
   p.fond[f]=[1,t.day,q.k];const l=Object.keys(p.fond);
   if(l.length>9){let w=l[0],v=1e9;for(const k of l){if(k===f)continue;const s=warmth(t,p.fond[k]);if(s<v){v=s;w=k}}delete p.fond[w]}
  }
  p.today.push(f);if(p.today.length>10)p.today.shift()
 }
 // 親しみ。通った回数が増えるほど強く、しばらく行かないと薄れる。
 const warmth=(t,e)=>e[0]*.93**(t.day-e[1]);
 const spot=(P,key)=>P.spots.get(key)||(key[0]==='c'?(a=>P.ok(Board.I(a),Board.J(a))?P.add(null,P.cell(Board.I(a),Board.J(a),0)):null)(+key.slice(1)):null);
 function count(t,p,q){
  if(!q.o||['idle','sleep','prepare','home','leave','stranded'].includes(q.k))return;
  for(const id of [q.o,q.by]){
   if(!id||!t.board.objects.has(id))continue;
   const u=t.use(id);u.n++;u.all++;
   if(p.kind==='home'&&q.k!=='work'){u.who[p.id]=(u.who[p.id]||0)+1;const l=Object.keys(u.who);if(l.length>12){let w=l[0];for(const k of l)if(u.who[k]<u.who[w])w=k;delete u.who[w]}}
  }
 }

 // ---- 用事の始まりと終わり
 function set(t,p,q){
  const b=t.board;p.plan=q;t.book(p,q.key);
  if(p.pos!=='out'&&p.on===q.o&&(p.pos==='sit'?q.use==='sit'&&(q.seat||0)===p.seat:q.use==='in')){begin(t,p);return}
  t.tally.trips++;
  if(p.pos!=='out'){p.mode='leave';p.hold=5;if(!b.openAt(p.a)||!Places.of(b).ok(Board.I(p.a),Board.J(p.a)))t.nudge(p);return}
  p.mode='walk'
 }
 function stay(t,p,k,dur,more){p.plan={k,key:p.pos==='out'?'':p.book,o:p.on,use:p.pos==='out'?'stand':p.pos,a:p.a,dur,why:[],...more};if(p.pos==='out')t.free(p);p.mode='use';p.hold=0;p.until=t.t+dur}
 function arrive(t,p){
  const q=p.plan;
  if(q.use==='stand'){begin(t,p);return}
  // 前の人が立ち上がるまで、そばで待つ。
  if(q.use==='sit'&&t.people.some(e=>e!==p&&e.pos==='sit'&&e.on===q.o&&e.seat===(q.seat||0)))return;
  p.mode='enter';p.hold=q.use==='sit'?4:5;p.pos=q.use;p.on=q.o;p.seat=q.seat||0;
  if(q.use==='sit')p.stood=Places.stand(t.board.objects.get(q.o))
 }
 function begin(t,p){
  const q=p.plan;p.mode='use';p.hold=0;
  if(q.k==='sleep'||q.k==='camp'){
   // 起きる時刻は一晩に一度だけ決める。夜中に起こされて寝直しても、同じ朝に起きる。
   const next=()=>{const w=daysOf(p).wake+p.sh;return Math.ceil((F((t.t/HOUR-w)/24)+1)*24*HOUR+w*HOUR)};
   if(p.kind==='home'&&p.rolled!==p.day){const old=p.sh;p.rolled=p.day;p.sh=shift(p);if(next()-t.t>HOUR*15)p.sh=old}
   // 寝床へ向かう間に朝になっていたら、眠らずに起きる。
   p.until=dayOf(t,p)!==p.day?t.t:next();if(p.kind==='home'&&q.k==='sleep'&&q.o===p.home)p.slept=t.day
  }else if(q.ticks)p.hold=q.ticks,p.until=-1;
  else p.until=q.dur<0?-1:min(t.t+q.dur,q.end||Infinity);
  if(q.dir!==undefined)p.dir=q.dir;
  if(q.k==='talk'||q.k==='tour'){const e=t.ids.get(q.v);if(e&&e.pos!=='in'){face(p,e);if(e.pos==='out'&&e.mode==='use'&&e.plan?.k!=='work')face(e,p)}}
  if(q.use==='sit'){const o=t.board.objects.get(q.o);if(o)p.dir=o.f}
  count(t,p,q);remember(t,p,q);if(q.k==='talk')t.tally.talks++;if(q.use==='sit')join(t,p);
  if(!['idle','patrol','stroll'].includes(q.k))note(t,p,'do',q)
 }
 // ---- 隣り合って座る二人
 // 同じ物の、ほかの席に座っている人。予約の帳簿から引くので、街に何人いても手間は変わらない。
 function beside(t,p){
  if(p.pos!=='sit')return null;const s=Places.of(t.board).spots.get(Places.seatKey(p.on,p.seat));
  for(const k of s?.mates||[])for(const id of t.books.get(k)||[]){const e=t.ids.get(id);if(e&&e!==p&&e.pos==='sit'&&e.on===p.on&&e.mode==='use')return e}
  return null
 }
 // 先に人が座っている席の隣へ行く気持ち。知らない人の隣には少し遠慮し、話し好きは喜び、静かに過ごしたい人は避ける。
 const TUNE={company:-4,talk:1};
 const company=p=>TUNE.company+likes(p,'talk')*9+likes(p,'lively')*4-likes(p,'quiet')*7-likes(p,'book')*3;
 // 言葉を交わす見込み（0〜1）。二人の好みを足す。だれと、は見ない。
 const open=p=>likes(p,'talk')*.22+likes(p,'lively')*.08-likes(p,'quiet')*.14-likes(p,'book')*.1;
 const QUIET=new Set(['sleep','camp','council','lord']);
 // 二人が並んだとき。いつ話すかを、二人が立つまでの分まとめて決める。話さず、ただ並んで過ごすことも多い。
 function join(t,p){
  const e=beside(t,p);if(!e||QUIET.has(p.plan.k)||QUIET.has(e.plan?.k))return;
  part(t,p);t.tally.pairs++;
  if(p.kind==='home'&&e.kind==='home'){
   // 並んで過ごした回数。画面と、夜の会議の話題に使う事実の記録で、住民の判断には使わない。
   const l=t.use(p.on).pair??={},k=min(p.id,e.id)+'-'+max(p.id,e.id);l[k]=[(l[k]?.[0]||0)+1,t.day];
   const n=Object.keys(l);if(n.length>8){let w=n[0];for(const x of n)if(x!==k&&(w===k||l[x][0]<l[w][0]))w=x;delete l[w]}
  }
  const end=min(p.until<0?t.t:p.until,e.until<0?t.t:e.until),l=[];let h=Town.mix(Town.mix(min(p.id,e.id),max(p.id,e.id)),t.t);
  const next=()=>(h=Town.mix(h,41))/4294967296,w=(.42+open(p)+open(e))*TUNE.talk;
  for(let x=t.t+F(MIN*(1.5+next()*5));l.length<3&&x+MIN*3<end;){
   const y=min(end-MIN,x+F(MIN*(7+next()*11)));if(next()<w)l.push([x,y]);x=y+F(MIN*(5+next()*14))
  }
  if(l.length){p.chat={v:e.id,l};e.chat={v:p.id,l}}
 }
 // いま、隣の人と話しているか。話していれば、その相手。
 function chatting(t,p){
  const c=p.chat;if(!c||p.mode!=='use'||!c.l.some(([x,y])=>t.t>=x&&t.t<y))return null;
  const e=t.ids.get(c.v);return e&&e.pos==='sit'&&e.on===p.on&&e.mode==='use'?e:null
 }
 // どちらかが席を立ったとき。実際に始まった会話だけを数え、二人の記録に残す。
 function part(t,p){
  const c=p.chat;if(!c)return;p.chat=null;const e=t.ids.get(c.v),n=c.l.filter(x=>x[0]<=t.t).length;
  if(e?.chat?.v===p.id)e.chat=null;if(!n)return;
  t.tally.chats+=n;const o=t.board.objects.get(p.on);
  for(const [x,y] of [[p,e],[e,p]])if(x&&y){x.log.push([t.t,'chat',o?o.k:'','',y.id]);if(x.log.length>14)x.log.shift()}
 }
 function face(p,e){const x=Board.I(e.a)-Board.I(p.a),y=Board.J(e.a)-Board.J(p.a);if(x||y)p.dir=abs(x)>abs(y)?(x>0?0:2):y>0?1:3}
 function finish(t,p){
  const q=p.plan;part(t,p);p.plan=null;p.mode='think';p.hold=0;if(!q)return;
  if(q.k!=='idle')p.last=q.k;
  if(q.k==='eat'){p.ate[q.meal]=1;p.bag=0}else if(q.k==='buy')p.bag=q.meal+1;else if(q.k==='shop')p.shops++;else if(q.k==='leave'){p.gone=1;t.tally.left++}
  else if(q.k==='work'||ACTS[q.k].cat==='work')p.worked++;
  // 話し相手が立ち去れば、おしゃべりも終わる。
  if(p.pos==='out'||p.pos==='sit')for(const e of t.people)if(e.mode==='use'&&e.plan?.k==='talk'&&e.plan.v===p.id)e.until=min(e.until,t.t+MIN*2)
 }
 // 予定を取りやめて、考え直す。
 function drop(t,p,why){
  const q=p.plan;part(t,p);t.free(p);p.plan=null;if(q)note(t,p,why,q);
  if(p.mode==='enter'){p.pos='out';p.on=0;if(!t.board.openAt(p.a))t.nudge(p)}
  if(p.mode!=='leave'){p.mode='think';p.hold=0}
 }
 function lost(t,p){const q=p.plan;if(q)shun(t,p,q.key);drop(t,p,'noway')}
 function shun(t,p,key){if(!key)return;p.avoid[key]=t.t+HOUR*3;const l=Object.keys(p.avoid);for(const k of l)if(p.avoid[k]<=t.t||l.length>8&&k===l[0])delete p.avoid[k]}
 // 用事を切り上げる（会議や就寝の合図）。
 function cut(t,p){
  if(p.mode==='use'){p.hold=0;p.until=t.t}
  else if(p.mode==='enter')p.plan.dur=0;
  else if(p.plan){t.free(p);p.plan=null;if(p.mode==='walk')p.mode='think'}
 }

 // ---- 考える
 function think(t,p){
  const b=t.board,P=Places.of(b);
  if(p.pos==='out'&&!P.ok(Board.I(p.a),Board.J(p.a))){
   if(p.last!=='stranded'){t.tally.stranded++;note(t,p,'stranded',null)}
   stay(t,p,'stranded',MIN*20);p.last='stranded';return
  }
  if(p.last==='stranded')p.last='';
  const d=dayOf(t,p);if(d!==p.day)fresh(t,p,d);
  if(p.kind==='guest'){Guests.think(t,p,P);return}
  const S=daysOf(p),hh=hourOf(t,p),c=t.council;
  if(p.hero>=0&&c.phase!=='day'){
   if(c.phase==='gather'||c.phase==='meeting'){council(t,p,P);return}
   if(c.phase==='lord'&&p.hero===0){lordTime(t,p,P);return}
   sleep(t,p,P);return
  }
  // 食べ物を買ってあれば、時間が遅くなっても先に食べる。
  if(p.bag){if(eat(t,p,P,p.bag-1))return;p.bag=0}
  // 夜勤明けの食事のように、寝る前の一食が残っていれば先に食べる。
  if(hh>=S.bed&&!S.eat.some(([s,e],k)=>!p.ate[k]&&hh>=s&&hh<=e+.4)){sleep(t,p,P);return}
  // いま始めること
  for(let k=0;k<S.eat.length;k++)if(!p.ate[k]){
   const [s,e]=S.eat[k];
   if(hh>e+.4)p.ate[k]=-1;
   else if(hh>=mealAt(p,k,s,e)){if(eat(t,p,P,k))return;stay(t,p,'idle',MIN*12);return}
  }
  for(const kind of ['work','tour','look'])for(const [s,e] of S[kind]||[])if(hh>=s&&hh<e-.2&&duties[kind](t,p,P,e-hh))return;
  const [next,duty]=upcoming(t,p,hh);
  // 着くまでの時間を見込んで出かける。
  const go=duty==='work'?travel(t,p,P,p.work,'w'):duty==='bed'?travel(t,p,P,p.home,'h'):duty==='council'?travel(t,p,P,c.place||Council.place(t),'m'):0,slack=next-hh-go;
  if(duty==='work'&&slack<=.04&&go<6){if(duties.work(t,p,P,next-hh+1.5))return}
  if(duty==='bed'&&slack<.4){sleep(t,p,P);return}
  const inHome=p.pos==='in'&&p.on===p.home;
  // 食事の時間に入っていれば、少し早くても食べに行く。
  if(duty==='eat'&&next-hh<.75&&!inHome)for(let k=0;k<S.eat.length;k++)if(!p.ate[k]&&hh>=S.eat[k][0]&&eat(t,p,P,k))return;
  if(slack<.22||inHome&&duty==='eat'&&slack<1.3){stay(t,p,inHome?'prepare':'idle',max(MIN*3,F(min(slack,next-hh)*HOUR)));return}
  leisure(t,p,P,slack)
 }
 // これからの予定のうち、いちばん早いもの。[その人の時刻, 種類]。乱数は使わないので、画面からも呼べる。
 function upcoming(t,p,hh=hourOf(t,p)){
  const S=daysOf(p);let next=S.bed,duty='bed';
  const soon=(h,k)=>{if(h>hh&&h<next){next=h;duty=k}};
  for(let k=0;k<S.eat.length;k++)if(!p.ate[k])soon(mealAt(p,k,...S.eat[k]),'eat');
  for(const kind of ['work','tour','look'])for(const [s] of S[kind]||[])soon(s,kind);
  if(p.hero>=0&&t.council.on&&t.council.day!==t.day)soon(Council.OPEN-.1-p.sh,'council');
  return [next,duty]
 }
 // 一日の始まり。前の日にできなかったことを数え、記録を新しくする。
 function fresh(t,p,d){
  if(p.day>=0&&p.kind==='home'&&d>p.day){
   for(const k of p.ate)if(k<1){t.tally.noMeal++;p.miss++}
   if(p.work&&!p.worked)t.tally.noWork++;
   if(p.home&&p.slept!==undefined&&p.slept<t.day-1)t.tally.noHome++
  }
  p.day=d;p.ate=p.kind==='home'?daysOf(p).eat.map(()=>0):[1,1,1];p.shops=0;p.worked=0;p.today=[];p.bag=0;
  for(const k in p.avoid)if(p.avoid[k]<=t.t)delete p.avoid[k]
 }
 // 食事に出る時刻。幅の前半のどこかに、人と日によってばらける。
 // 会議に出る四人は、呼び出しの前に食べ終わる時刻までに出る。
 const mealAt=(p,k,s,e)=>{const h=s+(e-s)*.62*Town.mix(p.id*4+k,p.day+9)/4294967296;return p.hero>=0?max(s,min(h,Council.CALL-.6-p.sh)):h};
 // 距離表の値（重み）を、歩く時間（時）に直す。舗装の一マスがおよそ 6.5。
 const TILE=7.5;
 function travel(t,p,P,o,u){
  const s=o&&P.spots.get(o+u);let a=s?.a;if(!a?.length){const e=o&&t.board.objects.get(o);if(!e)return 0;a=t.board.around(e).filter(c=>P.ok(...c));if(!a.length)return 0}
  const d=t.board.field(Board.I(p.a),Board.J(p.a)).dist;let m=65535;for(const c of a)m=min(m,d[Board.key(...c)]);
  return m===65535?0:m/TILE*t.hoursPerTile(p)
 }

 // ---- 場所選び
 // 景観の好み。だれでも水辺や花や街灯を少しは好み、好みの景観は強く効く。
 function appeal(p,m,dark){
  let v=6*m.water+6*m.flower+4*m.tree+5*m.sight+(dark?15*m.lamp+8*m.fire:0);
  for(let n=0;n<p.likes.length;n++){const w=Roster.LIKES[p.likes[n]],x=n?.8:1;for(const k in w)if(k!=='name'&&k!=='soft')v+=w[k]*m[k]*x}
  return v
 }
 const noise=(r,s)=>Town.mix(r,s.n)/4294967296;
 // 候補を見比べる入れ物。満席で選べなかった一番の候補も覚えておき、理由と集計に使う。
 function chooser(t,p,limit){
  const b=t.board,dist=b.field(Board.I(p.a),Board.J(p.a)).dist,r=F(rnd(p)*4294967296)>>>0,per=t.hoursPerTile(p),h=t.hour,dark=h>=18.5||h<5.5;
  const c={best:null,v:-1e9,full:null,fv:-1e9,dark,h,dist};
  c.try=(s,k,base,o)=>{
   let a=-1,d=65535;for(const e of s.a){const n=Board.key(e[0],e[1]);if(dist[n]<d){d=dist[n];a=n}}
   if(a<0||p.avoid[s.key]>t.t)return;
   const tiles=d/TILE,way=tiles*per;if(way>limit)return;
   if(s.open){const x=(h+way)%24;if(x<s.open[0]||x>s.open[1]-.25)return}
   let v=base+appeal(p,s.m,dark)*(o?.scene??1)-tiles*.85+noise(r,s)*(s.use==='stand'?6:11);
   const f=p.fond[s.f];if(f)v+=min(16,4*sqrt(warmth(t,f)));
   // 同じ日にもう行った場所は、行った回数だけ魅力を下げる。好きな場所でも、一日に何度も通わない。
   let n=0;for(const e of p.today)if(e===s.f)n++;if(n)v-=12+16*n;
   // できたばかりの場所は、だれもが少し気になる。
   if(s.o>t.fresher&&!f)v+=p.likes.includes('novel')?18:6;
   if(k===p.last)v-=7;
   const used=t.taken(s.key),mine=p.book===s.key?1:0;
   // 隣の席が空いていれば、満席とは数えない。
   if(used-mine>=s.cap){if(v>c.fv&&!s.mates?.some(m=>!t.taken(m))){c.fv=v;c.full=s}return}
   if(s.mates)for(const m of s.mates)if(t.taken(m)&&m!==p.book)v+=company(p);
   if(s.cap>1)v-=used/s.cap*7;
   if(v>c.v){c.v=v;c.best={s,k,a,tiles,o}}
  };
  return c
 }
 // 一番行きたかった所の席が空いておらず、よそへ行くことになったか。同じ店や同じ物のほかの席に着けたなら、数えない。
 const owner=s=>s.by||s.o||0,denied=c=>c.full&&c.fv>c.v&&owner(c.full)&&owner(c.full)!==owner(c.best.s)?owner(c.full):0;
 // 選んだ理由を、短い符号で残す。画面で文に直す。
 function reasons(t,p,c){
  const {s,k,tiles}=c.best,w=[],m=s.m;
  if((p.fond[s.f]?.[0]||0)>=3)w.push('fond');
  if(s.o>t.fresher&&!p.fond[s.f])w.push('new');
  for(const l of p.likes){
   const L=Roster.LIKES[l];let v=0;for(const n in L)if(n!=='name'&&n!=='soft')v+=L[n]*m[n];
   if(v>7||l==='fish'&&k==='fish'||l==='drink'&&(k==='drink'||s.style==='tavern')||l==='talk'&&k==='talk'||l==='food'&&(k==='tea'||k==='eat'))w.push('l:'+l)
  }
  if(denied(c))w.push('full');
  if(s.mates?.some(m=>t.taken(m)&&m!==p.book)&&company(p)>0)w.push('mate');
  if(tiles<8)w.push('near');
  if(w.length<2)for(const [n,x] of [['water',.5],['flower',.45],['lamp',.5],['tree',.5],['sight',.5]])if(m[n]>x&&(n!=='lamp'||c.dark)&&!w.includes('l:'+n)){w.push('m:'+n);break}
  if(w.length<2&&s.soft>=8)w.push('soft');
  return w.slice(0,3)
 }
 function take(t,p,c,q){
  const {s,a}=c.best;
  const no=denied(c);if(no){t.tally.full++;t.use(no).f++}
  const plan={k:c.best.k,key:s.key,o:s.o,use:s.use,a,why:reasons(t,p,c),...q,...c.best.o?.q};
  if(s.by)plan.by=s.by;if(s.seat)plan.seat=s.seat;if(s.dir!==undefined)plan.dir=s.dir;
  set(t,p,plan)
 }
 const likes=(p,k)=>p.likes.includes(k)?1:0;
 // 店や食堂に、働く人がいるか。
 const staffed=(t,o)=>{const e=t.staff??={};if(t.staffAt!==t.people.length+'/'+t.seen){t.staff={};t.staffAt=t.people.length+'/'+t.seen;for(const p of t.people)if(p.work)t.staff[p.work]=1}return t.staff[o]};

 // 食事。家・食堂・屋外の席・持ち帰りから選ぶ。
 function eat(t,p,P,k){
  const h=t.hour,part=h<10.5?0:h<16.5?1:2,c=chooser(t,p,3),dur=span(p,...[[18,28],[24,38],[32,52]][part]);
  const home=p.home&&P.spots.get(p.home+'h');
  if(p.bag){
   for(const s of P.seat)c.try(s,'eat',(s.by?2:6)+(s.soft||0)*.6-(c.dark?8:0));
   for(const s of P.view)c.try(s,'eat',-6-(c.dark?8:0));
   if(home)c.try(home,'eat',c.dark?14:-4,{scene:0})
  }else{
   if(home)c.try(home,'eat',[30,4,15][part],{scene:0});
   for(const s of P.eat){
    const out=s.use==='sit';
    c.try(s,'eat',[6,18,17][part]+(s.style==='tavern'?(part===2?3+likes(p,'drink')*10:-6):s.style==='tea'?-4:s.style==='fire'?4:0)+likes(p,'food')*4+(out?(c.dark?-7:4):0)-(staffed(t,s.by||s.o)?0:14),{scene:out?.55:.2})
   }
   for(const s of P.take)if(staffed(t,s.o))c.try(s,'buy',[9,13,0][part]+(likes(p,'water')+likes(p,'nature')+likes(p,'flower'))*3,{scene:.2})
  }
  if(!c.best)return false;
  take(t,p,c,c.best.k==='buy'?{dur:span(p,3,6),meal:k}:{dur,meal:k,food:1});return true
 }

 // 自由時間。何をするかと、どこでするかを、同じ物差しで一度に選ぶ。
 const LONG={rest:[24,60],view:[14,32],talk:[14,34],wait:[8,18],fish:[45,100],tea:[28,50],drink:[40,85],visit:[16,36],shop:[7,16],home:[35,80]};
 function leisure(t,p,P,slack){
  // 夜が深まるにつれて、外から酒場や家へ引けていく。
  const c=chooser(t,p,slack-.15),{h,dark}=c,D=daysOf(p),hh=hourOf(t,p),late=h>=19.2?h-19.2:h<5?4:0,n=dark?-9-min(24,late*22):0;
  for(const s of P.seat)c.try(s,'rest',17+(s.soft||0)*.8-(s.by?9:0)+n);
  for(const s of P.view)c.try(s,'view',2+n);
  for(const s of P.talk)c.try(s,'wait',1+likes(p,'talk')*7+n);
  if(likes(p,'fish')&&!dark)for(const s of P.fish)c.try(s,'fish',20);
  for(const s of P.eat)if(s.use==='in'){
   if(s.style==='tea')c.try(s,'tea',14+(likes(p,'food')+likes(p,'book')+likes(p,'quiet'))*5,{scene:.4});
   else if(s.style==='tavern')c.try(s,'drink',(h>=18.5?17:5)+likes(p,'drink')*18+likes(p,'talk')*5,{scene:.3})
  }
  for(const s of P.visit)c.try(s,'visit',6+(likes(p,'quiet')+likes(p,'book'))*6,{scene:.4});
  if(p.shops<2){const w=(D.shop&&hh>=D.shop[0]&&hh<D.shop[1]?9:0)+(!p.shops&&Town.mix(p.id,p.day*7+3)%10<6?13:0);for(const s of P.shop)if(s.o!==p.work&&staffed(t,s.o))c.try(s,'shop',7+w+likes(p,'novel')*4+likes(p,'lively')*4-p.shops*11,{scene:.4})}
  // 散歩は、道の上の一点を選んで歩いていき、また考える。
  if(P.road.length)for(let k=0;k<3;k++)c.try(P.road[F(rnd(p)*P.road.length)],'stroll',10+likes(p,'nature')*4+(dark?-5-min(20,late*18):0));
  const home=p.home&&P.spots.get(p.home+'h');if(home)c.try(home,'home',(h>=19?5+(h-19)*10:-8)+(likes(p,'book')+likes(p,'quiet'))*3,{scene:0});
  chat(t,p,P,c,n);
  if(!c.best){stay(t,p,'idle',MIN*10);return}
  const k=c.best.k;
  if(k==='stroll'){take(t,p,c,{dur:MIN*2});return}
  const way=c.best.tiles*t.hoursPerTile(p);
  take(t,p,c,{dur:max(MIN*5,min(span(p,...LONG[k]),F((slack-way)*HOUR)))})
 }
 // 外でくつろいでいる人の隣に立って、話しかける。
 function chat(t,p,P,c,n){
  for(const e of t.people){
   if(e===p||e.mode!=='use'||e.pos==='in'||!['rest','view','talk','wait','fish'].includes(e.plan.k))continue;
   const i=Board.I(e.a),j=Board.J(e.a);if(c.dist[e.a]>TILE*24)continue;
   for(let d=0;d<4;d++){
    const x=i+(d===0?1:d===2?-1:0),y=j+(d===1?1:d===3?-1:0);if(!P.ok(x,y))continue;
    const s=P.add(null,P.cell(x,y,0));if(t.taken(s.key))continue;
    c.try(s,'talk',1+likes(p,'talk')*13+(p.hero>=0&&e.hero>=0?4:0)+n,{q:{v:e.id}})
   }
  }
 }

 // ---- 仕事
 const duties={
  work(t,p,P,left){
   const b=t.board,J=Roster.JOBS[p.job],o=p.work&&b.objects.get(p.work),dur=min(span(p,34,95),F(left*HOUR));
   if(!o)return roam(t,p,P,J.roam||'round',dur);
   const r=Specs.of[o.k].role?.work,dist=b.field(Board.I(p.a),Board.J(p.a)).dist,inside=P.spots.get(o.id+'w');
   if(!inside||rnd(p)<(J.out??r?.out??.5)){
    const r0=F(rnd(p)*4294967296)>>>0;let best=null,v=1e9;
    for(const s of Places.posts(b,o,J.yard)){
     const n=t.taken(s.key)&&p.book!==s.key,k=Board.key(...s.a[0]);if(n||dist[k]===65535||p.avoid[s.key]>t.t)continue;
     const x=s.d*.9+noise(r0,s)*9+(p.today.includes(s.key)?3:0);if(x<v){v=x;best=s}
    }
    if(best){set(t,p,{k:'work',key:best.key,o:o.id,use:'stand',a:Board.key(...best.a[0]),dir:best.dir,g:best.act,dur,why:['duty']});return true}
   }
   if(inside&&inside.a.length&&!(p.avoid[inside.key]>t.t)&&(t.taken(inside.key)<inside.cap||p.book===inside.key)){
    const a=nearest(inside,dist);if(a>=0){set(t,p,{k:'work',key:inside.key,o:o.id,use:'in',a,dur,why:['duty']});return true}
   }
   // 戸口がふさがれているときは、職場のそばで様子を見る。
   const c=b.around(o).filter(e=>P.ok(...e)&&!t.taken('c'+Board.key(...e)));
   if(c.length){const e=c[F(rnd(p)*c.length)];set(t,p,{k:'work',key:'c'+Board.key(...e),o:o.id,use:'stand',a:Board.key(...e),dir:Places.facing(...e,o),g:'work',dur,why:['duty']});return true}
   return roam(t,p,P,'round',dur)
  },
  // 領主の街歩き。働いている人や、建物を順に訪ねる。
  tour(t,p,P,left){
   const l=[];for(const e of t.people)if(e!==p&&e.mode==='use'&&e.pos!=='in'&&ACTS[e.plan.k].cat==='work'&&!p.today.includes('p'+e.id))l.push(e);
   const dist=t.board.field(Board.I(p.a),Board.J(p.a)).dist;let best=null,v=1e9;const r0=F(rnd(p)*4294967296)>>>0;
   for(const e of l)for(let d=0;d<4;d++){
    const a=e.a+[1,64,-1,-64][d],x=Board.I(a),y=Board.J(a);if(a<0||a>4095||!P.ok(x,y)||t.taken('c'+a)||dist[a]>TILE*45)continue;
    const s=dist[a]/TILE+Town.mix(r0,e.id)/4294967296*30;if(s<v){v=s;best={a,e}}
   }
   if(!best)return look(t,p,P,left,'tour');
   p.today.push('p'+best.e.id);if(p.today.length>10)p.today.shift();
   set(t,p,{k:'tour',key:'c'+best.a,o:0,use:'stand',a:best.a,v:best.e.id,dur:min(span(p,7,15),F(left*HOUR)),why:['duty']});return true
  },
  look:(t,p,P,left)=>look(t,p,P,left,'look')
 };
 // 店や市場の様子を見て回る。
 function look(t,p,P,left,k){
  const c=chooser(t,p,left);
  for(const s of P.shop)if(s.o!==p.work)c.try(s,k,10+(s.style==='stall'?10:0)-(p.today.includes('o'+s.o)?25:0),{scene:.3});
  if(!c.best)for(const s of P.view)c.try(s,k,0);
  if(!c.best)return false;
  if(c.best.s.o){p.today.push('o'+c.best.s.o);if(p.today.length>10)p.today.shift()}
  take(t,p,c,{dur:span(p,7,15)});return true
 }
 // 決まった職場を持たない仕事。届け物・見回り・写生。
 function roam(t,p,P,kind,dur){
  const b=t.board,dist=b.field(Board.I(p.a),Board.J(p.a)).dist;
  if(kind==='patrol'){
   for(let n=0;n<8&&P.road.length;n++){
    const s=P.road[F(rnd(p)*P.road.length)],a=Board.key(...s.a[0]),d=dist[a]/TILE;if(d<5||d>30||t.taken(s.key))continue;
    set(t,p,{k:'patrol',key:s.key,o:0,use:'stand',a,ticks:15+F(rnd(p)*30),dur:-1,why:['duty']});return true
   }
   return false
  }
  if(kind==='art'){const c=chooser(t,p,2);for(const s of P.view)c.try(s,'art',0);if(!c.best)return false;take(t,p,c,{dur:min(dur,span(p,45,100)),why:['duty']});return true}
  // 届け物。戸口から戸口へ。
  const l=[];for(const s of P.spots.values())if(s.use==='in'&&s.o!==p.home&&s.a.length&&!p.today.includes('o'+s.o))l.push(s);
  if(!l.length){p.today=p.today.filter(k=>k[0]!=='o');if(!P.road.length)return false;const s=P.road[F(rnd(p)*P.road.length)];if(t.taken(s.key))return false;set(t,p,{k:'round',key:s.key,o:0,use:'stand',a:Board.key(...s.a[0]),dur:span(p,5,12),why:['duty']});return true}
  for(let n=0;n<6;n++){
   const s=l[F(rnd(p)*l.length)],a=nearest(s,dist);if(a<0||dist[a]>TILE*40||t.taken('c'+a))continue;const o=b.objects.get(s.o);
   p.today.push('o'+s.o);if(p.today.length>10)p.today.shift();
   set(t,p,{k:'round',key:'c'+a,o:s.o,use:'stand',a,dir:(o.f+2)&3,dur:span(p,5,14),why:['duty']});return true
  }
  return false
 }
 const nearest=(s,dist)=>{let a=-1,d=65535;for(const e of s.a){const k=Board.key(...e);if(dist[k]<d){d=dist[k];a=k}}return a};

 // ---- 眠る。家がなければ宿、宿もなければ火のそばで夜を明かす。
 function sleep(t,p,P){
  const dist=t.board.field(Board.I(p.a),Board.J(p.a)).dist,home=p.home&&P.spots.get(p.home+'h');
  if(home&&!(p.avoid[home.key]>t.t)){const a=p.pos==='in'&&p.on===p.home?p.a:nearest(home,dist);if(a>=0){set(t,p,{k:'sleep',key:home.key,o:p.home,use:'in',a,dur:-1,why:['home']});return}}
  if(room(t,p,P,dist))return;
  const c=chooser(t,p,9);
  for(const s of P.seat)c.try(s,'camp',s.style==='fire'?20:4);
  for(const s of P.talk)c.try(s,'camp',0);
  for(const s of P.view)c.try(s,'camp',-6);
  if(c.best)take(t,p,c,{dur:-1,why:['nohome']});else stay(t,p,'idle',MIN*30)
 }
 function room(t,p,P,dist){
  if(p.room&&!P.spots.get(p.room+'r'))p.room=0;
  if(!p.room){
   let best=null,d=65535;
   for(const s of P.room){const a=nearest(s,dist);if(a<0)continue;let n=0;for(const e of t.people)if(e.room===s.o)n++;if(n<s.rooms&&dist[a]<d){d=dist[a];best=s}}
   if(!best)return false;p.room=best.o
  }
  const s=P.spots.get(p.room+'r'),a=p.pos==='in'&&p.on===p.room?p.a:nearest(s,dist);if(a<0)return false;
  set(t,p,{k:'sleep',key:s.key,o:s.o,use:'in',a,dur:-1,why:['inn']});return true
 }

 // ---- 夜の会議と、領主の時間
 function council(t,p,P){
  const c=t.council,b=t.board,o=b.objects.get(c.place),dist=b.field(Board.I(p.a),Board.J(p.a)).dist;
  if(o&&Specs.of[o.k].doors.length){const s=P.spots.get(o.id+'m'),a=s?nearest(s,dist):-1;if(a>=0){set(t,p,{k:'council',key:s.key,o:o.id,use:'in',a,dur:-1,why:['duty']});return}}
  // 火のそばの席。足りなければ、まわりに立つ。
  const x=o?o.ci:24,y=o?o.cj:23,l=[];
  for(const s of P.seat){const e=b.objects.get(s.o),d=Math.hypot(e.ci-x,e.cj-y);if(d<3.3)l.push([d+(p.hero===0?0:.3),s])}
  const r=o||{i:24,j:23,w:1,h:1,ci:24,cj:23};
  for(const [i,j] of b.around(r))if(P.ok(i,j))l.push([5,{...P.add(null,P.cell(i,j,0)),dir:Places.facing(i,j,r)}]);
  l.sort((m,n)=>m[0]-n[0]);
  for(const [,s] of l){
   if(t.taken(s.key)&&p.book!==s.key)continue;const a=nearest(s,dist);if(a<0)continue;
   const q={k:'council',key:s.key,o:s.use==='sit'?s.o:0,use:s.use,a,dur:-1,why:['duty']};if(s.seat)q.seat=s.seat;if(s.dir!==undefined)q.dir=s.dir;set(t,p,q);return
  }
  stay(t,p,'council',MIN*10)
 }
 function lordTime(t,p,P){
  const c=chooser(t,p,9);
  for(const s of P.seat)c.try(s,'lord',14+(s.soft||0)*.7-(s.by?6:0));
  for(const s of P.view)c.try(s,'lord',6);
  if(c.best)take(t,p,c,{dur:-1});else stay(t,p,'lord',MIN*30)
 }

 // ---- 読み取り。画面と集計が使う。
 const cat=p=>p.mode==='use'?(ACTS[p.plan?.k]?.cat||'idle'):p.plan||p.mode==='leave'?'move':'idle';
 const inside=p=>p.pos==='in'&&(p.mode==='use'||p.mode==='think');
 return {ACTS,make,think,upcoming,begin,finish,arrive,drop,cut,lost,note,spot,set,stay,chooser,take,span,sleep,room,leisure,hourOf,daysOf,warmth,nearest,travel,cat,inside,rnd,likes,staffed,beside,chatting,part,company,TUNE}
})();

// 時間、客の行程、予約と会計は一つの保存単位。予約の所有者は人物のみ。
const Camp=(()=>{
 const {key,I,J,seat,tent,door,chef,side,pos,area,make,permanent,cost,name}=Ground;
 const names=['シオン','エルナ','バルド','ミルカ','テオ','リナ','ユール','オルド','マロン'];
 const roles=['若き開拓領主','開拓団の補佐官','ドワーフの大工','猫の料理人','旅の行商人','巡礼の薬草師','旅の楽師','旅の語り部','開拓団の栗毛'];
 const bynames=[['リナ','ニナ','メイ','セラ','ロゼ','リズ'],['ユール','モーリ','イオ','ライ','カイ','ジン'],['オルド','グレン','マルコ','サム','ウィル','ニコ']];
 const label=f=>f.nickname||names[f.who];
 const tasks={unload:'荷をほどいている',arrive:'街道を歩いている',leave:'旅を続ける',soup:'スープを受け取りに',wait:'鍋の前で待っている',carry:'スープを運んでいる',sit:'腰を下ろす',eat:'スープを味わっている',rise:'席を立つ',bed:'テントに向かう',sleep:'テントで眠っている',seek:'空きを探している',idle:'ひと休み',work:'仕事中',night:'焚き火を囲む',welcome:'旅人にご挨拶',finish:'仕上げの手入れ',blocked:'通り道を探している',
  fell:'木を伐っている',quarry:'岩を割っている',pick:'野花を摘んでいる',saw:'原木を挽いている'};
 const hour=t=>(6+t/4)%24,day=t=>1+Math.floor(t/96);
 const hh=t=>[Math.floor(hour(t)),Math.floor(t*15)%60].map(x=>String(x).padStart(2,'0')).join(':');
 // 同じ一言を表示中でも日誌でも開けるように、節目・発見への参照も一緒に記録する。
 const line=(s,who,text,important=false,announce=true,link)=>{
  const entry={day:day(s.time),at:hh(s.time),who,text,important,...link};
  s.events.unshift(entry);
  s.events.length=Math.min(48,s.events.length);
  if(announce)s.news={...entry,until:s.time+(important?8:5)};
 };
 // 近さと居心地の両方を評価。表示も同じ距離の上限を使う。席の種類で座り心地が変わる。
 const cushion={log:0,logbench:6,chair:10,bench:12};
 const comfort=(q,taste,h,k)=>(q.table||0)+(q.river?(taste==='river'?105:18):0)+
  (q.flowers?14:0)+(q.fire?18:0)+(q.lamp&&h>=17?25:0)+(cushion[k]||0);
 const carryLimit=value=>160+value*.5;
 const faceObject=d=>d===0||d===3?'left':'right';
 // 足あとは二日分。席を動かしても記録は食べた時点の地面に残す。見送りは理由ごとにも数える。
 const footprints=()=>({steps:{},bowls:{},missed:0,why:{}});
 function tally(counts,a){counts[a]=(counts[a]||0)+1}
 // 思い出は実際に使った品と地面を控える。移動・撤去後も建物や旅人への参照を必要としない。
 function moment(s,p){
  return {time:s.time,day:day(s.time),at:hh(s.time),cell:key(p.i,p.j),k:p.k,r:p.r,shown:false,read:false}
 }
 const night=t=>hour(t)>=20||hour(t)<5;
 function checkMoments(s,bad){
  const count=n=>Number.isSafeInteger(n)&&n>=0,flag=v=>typeof v==='boolean';
  if(s.firstFire!==undefined&&!flag(s.firstFire)||s.firstStay!==undefined&&!flag(s.firstStay))bad();
  if(s.tracks.river!==undefined&&!flag(s.tracks.river))bad();
  const a=s.advice;
  if(a!=null&&(!count(a.day)||a.day<1||a.day>day(s.time)||typeof a.at!=='string'||
     typeof a.first!=='string'||typeof a.text!=='string'||!flag(a.read)||a.shown!==undefined&&!flag(a.shown)))bad();
  // 旧版でこの一言を経験していたら再演しない。日時や場所は補わない。
  if(!s.firstFire&&s.events.some(e=>e?.who===0&&e.text==='この火を囲んだこと、いつか町ができても覚えていよう。'))s.firstFire=true;
  // 前の版で宿泊した事実があれば、入室中・返金後も新しい初回の記録を作らない。
  if(s.firstStay===undefined&&(s.firstRest||s.total.stay>0||s.roster.some(f=>f.slept)||
     s.events.some(e=>e?.text==='客用テントに灯りがついたわ。今夜から、ここも小さな宿ね。'||
                      e?.text==='夜のうちにお部屋を空けてもらったので、宿代16枚をお返ししました。')))s.firstStay=true;
  if(s.moments===undefined)return;
  if(!s.open||!s.moments||typeof s.moments!=='object'||Array.isArray(s.moments))bad();
  for(const [id,m] of Object.entries(s.moments)){
   if(!m||!Number.isFinite(m.time)||m.time<0||m.time>s.time||m.day!==day(m.time)||m.at!==hh(m.time)||
      !count(m.cell)||m.cell>=48*48||!count(m.r)||m.r>=Ground.turns(m.k)||!flag(m.read)||!flag(m.shown)||m.read&&!m.shown)bad();
   if(id==='firstMeal'||id==='firstStay'){
    if(![4,5,6,7].includes(m.who)||typeof m.guest!=='string'||!m.guest.length||m.guest.length>32)bad();
    // v0.4.0 の初杯には個体番号がない。後から同じ席を使う客へ演出を向けない。未読は維持。
    const legacy=id==='firstMeal'&&m.visitorId===undefined&&m.seatId===undefined;
    if(!legacy&&(!count(m.visitorId)||!m.visitorId||m.visitorId>s.serial))bad()
   }
   if(id==='opening'){
    if(m.k!=='hearth')bad()
   }else if(id==='firstStay'){
    if(!s.firstStay||m.k!=='guest'||!count(m.roomId)||!m.roomId||hour(m.time)<15)bad()
   }else if(id==='firstMeal'){
    if(!seat(m.k)||!(s.total.food>=m.amount)||m.amount!==8||!flag(m.elna)||
       m.visitorId!==undefined&&(!count(m.seatId)||!m.seatId)||
       !['川辺','食卓','焚き火のそば','花のそば','街道沿い','野営地'].includes(m.place))bad()
   }else if(id==='firstFire'){
    if(m.k!=='hearth'||!s.firstFire||!night(m.time)||!count(m.cups)||!count(m.full)||
       !count(m.lodging)||!flag(m.milka)||!flag(m.river))bad()
   }else bad();
   // 確かめるのは当時の敷地が陸地に収まることだけ。
   if(new Ground.Board().check(make(m.k,I(m.cell),J(m.cell),m.r)))bad()
  }
 }
 // 銀貨の出入りだけを記録する。素材の消費は stats.used に数量で残し、ここには載せない。
 const freshBook=()=>({food:0,stay:0,supply:0,build:0,refund:0,goods:0,sales:0});
 const outgo=['supply','build','goods'];
 function money(s,what,value){
  s.cash+=outgo.includes(what)?-value:value;
  s.today[what]=(s.today[what]||0)+value;s.total[what]=(s.total[what]||0)+value
 }
 // 営業利益。経営画面とエルナの報告で同じ式を使う（売上＝スープ・宿泊・素材の売却、から仕入れを引く）。
 const profit=b=>b.food+b.stay+(b.sales||0)-b.supply;
 const coins=n=>n<0?'銀貨'+(-n)+'枚の赤字':'銀貨'+n+'枚';
 function actor(who,id,at){
  return {who,id,at,path:[],progress:0,dir:'down',act:'idle',task:'idle',until:0,seat:0,bed:0}
 }
 function fresh(){
  // 同じ川と森。到着したばかりの土地には荷馬車以外の工作物がない。
  const b=Ground.initial();
  b.put(make('wagon',20,21));
  const camp=[key(23,24),key(21,24),key(22,24),key(24,23)];
  const s={v:2,open:false,firstRest:false,tracks:footprints(),previous:null,time:8,cash:Craft.fund,total:freshBook(),today:freshBook(),yesterday:null,
   roster:camp.map((a,i)=>actor(i,i+1,a)),serial:10,
   next:12,wave:0,theo:{visits:0,meals:0,stays:0,memories:[]},events:[],advice:null,
   muted:false,latest:0,lastHint:-100};
  Craft.setup(s);
  Company.prepare(s,b);
  for(const f of s.roster)f.task='unload';
  return new World(s,b)
 }
 const marked=p=>p.k==='guide'&&Math.abs(p.j-23.5)<=3;
 const detour=b=>b.list().some(marked)?255:160;
 // 道の重みは入るマスで決まる。鍋から逆向きに一度探索し、始点・終点の差だけ補正。
 function access(b,p,lane){
  const d=door(p),paths=b.routes(d),limit=detour(b);
  let gate=-1,dist=Infinity,myGate=-1,myCost=Infinity;
  for(let i=0;i<48;i++)for(const j of [23,24]){
   const a=key(i,j),cost=paths.dist[a]+b.weight(d)-b.weight(a);
   if(cost<dist){dist=cost;gate=a}
   if(j===lane&&cost<myCost){myCost=cost;myGate=a}
  }
  // 反対向きの旅人が同じ一点で立ち尽くさないよう、届くなら歩いてきた側で待つ。
  if(myCost<=limit)return {gate:myGate,dist:myCost,ok:true};
  return {gate,dist,ok:dist<=limit}
 }
 // 鍋の場所の案内。今できる手だけを示す（道しるべは作り方を知ってから）。
 // 歩数は草地の一歩の重み11で数え、配置予告の「街道からN歩」と同じ経路で求める。
 function fireNote(b,p,guide=false){
  if(!p)return '焚き火と鍋を置きましょう';
  if(!b.reach(chef(p)))return '金の印は料理人の場所。空けましょう';
  if(!b.reach(door(p)))return '緑の受け渡し口まで道を通しましょう';
  const {dist,ok}=access(b,p);
  if(ok)return '';
  const limit=detour(b),steps=Math.ceil((dist-limit)/11);
  if(guide&&limit<255&&dist<=255)return '街道から遠い鍋です。あと'+steps+'歩近づけるか、街道脇に道しるべを';
  return '調理用焚き火を街道へあと'+steps+'歩ほど近づけましょう'
 }
 // 初客の好みも、立地の予告も、実際の配膳と同じ道筋で計算する。
 function serving(b,p,from,taste,h){
  const a=b.seatPoint(p,from);
  if(a===undefined)return null;
  const dist=b.routes(from).dist[a],value=comfort(b.scenery(p),taste,h,p.k);
  return {a,dist,value,ok:dist<=carryLimit(value)}
 }
 // 配置予告と選択中の説明。warn は「置けるが、このままでは使えない」（配置予告の黄色）。
 const fine=text=>({text,warn:false}),caution=text=>({text,warn:true});
 function outlook(b,p,h,guide){
  const k=p.k,fire=b.find('hearth');
  if(seat(k)){
   if(!b.approaches(p).some(a=>b.reach(a)))return caution('座る側が塞がれています。前か横を1マス空けてください');
   const q=b.scenery(p);
   const place=[q.river?'川辺':'',q.table?'食卓':'',q.fire?'火のそば':'',q.flowers?'緑と花':'',q.lamp?'灯り':''].filter(Boolean).join('・');
   if(!fire)return fine((place?place+'　':'')+'鍋を置くと配膳の道が分かります');
   const d=door(fire),o=serving(b,p,d,'river',h);
   if(!o)return caution('鍋から席への道が塞がれています');
   if(!o.ok)return caution('鍋から遠すぎます。小道で近づけましょう');
   const few=o.dist>carryLimit(comfort(q,'near',h,k));
   const steps=b.routes(d).path(o.a).length;
   return fine('鍋から'+steps+'歩'+(few?'　川好きの人なら届きます':'で届きます'+(place?'　'+place:'')))
  }
  if(k==='hearth'){
   const note=fireNote(b,p,guide);
   if(note)return caution(note);
   const {gate,dist}=access(b,p);
   return fine('街道から'+b.routes(gate).path(door(p)).length+'歩　'+(dist>160?'道しるべが頼り':dist>85?'小道があると便利':'立ち寄りやすい場所'))
  }
  if(tent(k)){
   if(!b.reach(door(p)))return caution('入口が塞がれています。R で向きを変えられます');
   const {gate,dist}=access(b,p);
   if(k==='guest'&&dist>=235)return caution('街道から遠い寝床。小道で近道を');
   const spot=b.scenery(p);
   return fine('入口まで街道から'+b.routes(gate).path(door(p)).length+'歩'+(spot.river?'　川沿い':spot.flowers?'　緑のそば':''))
  }
  if(k==='desk'||k==='wagon'||k==='sawmill')return b.reach(door(p))?fine('作業場所まで通れます'):caution('作業場所を1マス空けてください');
  if(k==='guide')return marked(p)?fine('街道を行く旅人に鍋を案内できます'):caution('街道から遠く、道しるべが見えません');
  return fine('')
 }
 // 置いた後で、すでにある設備が使えなくなるか。テントの入口、席の前と横、作業場所を見る。
 function hindrance(b,q){
  if(tent(q.k))return b.reach(door(q))?'':name(q.k)+'の入口が塞がれます';
  if(['desk','wagon','sawmill'].includes(q.k))return b.reach(door(q))?'':name(q.k)+'の作業場所が塞がれます';
  if(seat(q.k))return b.approaches(q).some(a=>b.reach(a))?'':name(q.k)+'に座れなくなります';
  return ''
 }
 // 開営の前後、配置予告と取り消しのいずれでも必要な通り道。
 function blocked(p,connected){
  if(!p)return '';
  if(p.k==='royal'&&!connected(door(p)))return '領主のテントの入口を空けてください';
  if(p.k==='hearth'){
   if(!connected(door(p)))return '鍋の受け渡し口（緑）を空けてください';
   if(!connected(chef(p)))return '料理人の立つ場所（金）を空けてください'
  }
  return ''
 }
 class World{
  constructor(s,b){
   this.s=s;this.b=b;this.undo=[];this.fx=()=>{};
  }
  pack(){return JSON.stringify({...this.s,map:this.b.list(),seq:this.b.seq})}
  static unpack(str){
   const {map,seq,...s}=JSON.parse(str);
   const bad=()=>{throw Error('保存形式を確認してください')};
   if(s.v!==1&&s.v!==2||typeof s.open!=='boolean'||!Array.isArray(map)||!Array.isArray(s.roster)||s.roster.length<4||
    !Number.isFinite(s.time)||!Number.isFinite(s.cash)||!Number.isSafeInteger(seq)||!Number.isSafeInteger(s.serial)||
    !s.today||!s.total||!s.theo||!Array.isArray(s.theo.memories)||!Array.isArray(s.events))bad();
   for(const row of [s.tracks,s.previous]){
    if(row==null)continue;
    if(!Number.isSafeInteger(row.missed)||row.missed<0)bad();
    for(const counts of [row.bowls,row.steps]){
     if(!counts||typeof counts!=='object'||Array.isArray(counts))bad();
     for(const [cell,n] of Object.entries(counts)){
      if(!Number.isInteger(+cell)||+cell<0||+cell>=48*48||!Number.isSafeInteger(n)||n<0)bad()
     }
    }
   }
   if(!s.tracks)s.tracks=footprints();
   checkMoments(s,bad);
   const b=new Ground.Board();
   for(const p of map){
    if(!Ground.specs[p.k]||!Number.isSafeInteger(p.id)||p.id<1||b.objects.has(p.id)||
     !Number.isInteger(p.i)||!Number.isInteger(p.j)||!Number.isInteger(p.r)||p.r<0||p.r>=Ground.turns(p.k)||!Number.isFinite(p.paid))bad();
    const shape=make(p.k,p.i,p.j,p.r);
    if(shape.w!==p.w||shape.h!==p.h||p.x!==shape.x||p.y!==shape.y||b.check(p)||
      (p.k==='path'&&b.obj(key(p.i,p.j)))||(permanent(p.k)&&b.find(p.k)))bad();
    b.put(p)
   }
   b.seq=Math.max(seq,b.seq);
   if(!b.find('wagon')||s.open&&(!b.find('royal')||!b.find('hearth'))||!s.open&&s.roster.length!==4)bad();
   const ids=new Set(),claims=new Set();
   if(s.previous&&!s.yesterday)bad();
   for(const [i,f] of s.roster.entries()){
    if(!Number.isSafeInteger(f.id)||ids.has(f.id)||f.id>s.serial||i<4&&f.who!==i||
     !Array.isArray(f.path)||!b.reach(f.at))bad();
    ids.add(f.id);
    for(const id of [f.seat,f.bed])if(id){
     const p=b.objects.get(id);
     if(!p||claims.has(id)||!(id===f.seat?seat(p.k):p.k==='guest'))bad();
     claims.add(id)
    }
   }
   // v0.2 までの街には素材・持参品・レシピを補い、新しい岩場を空き地にだけ足す。
   if(s.v===1){
    Craft.migrate(s,b);
    for(const p of Ground.outcrop){
     const cell=key(p.i,p.j);
     if(b.check(p)||[...s.roster,...(s.horse?[s.horse]:[])].some(f=>f.at===cell||f.path?.includes(cell)))continue;
     const q=b.put({...p,id:0});
     if(blocked(b.find('royal'),a=>b.reach(a))||blocked(b.find('hearth'),a=>b.reach(a))||s.roster.some(f=>!b.reach(f.at)))b.take(q)
    }
   }
   Craft.check(s,b);
   Company.prepare(s,b);
   const w=new World(s,b);
   if(s.trip&&!['wait','out','away','back','unload'].includes(s.trip.phase))bad();
   Wilds.sanitize(w);
   return w
  }
  get fire(){return this.b.find('hearth')}
  canRemove(p){return p.k!=='wagon'&&!Wilds.wild(p)&&(!this.s.open||!['royal','hearth'].includes(p.k))}
  // 自然の木や岩は撤去・移動せず、開拓で伐採・採石する。荷馬車は移動だけできる。
  fixed(p){return Wilds.wild(p)}
  // 未精算の予約分は次の客に使えない。案内と注文の両方でこの数を使う。
  availableFood(){
   const s=this.s;
   return Math.max(0,s.stock.food-s.roster.filter(f=>f.visitor&&f.seat&&!f.paid).length)
  }
  pantry(){return this.availableFood()>0}
  away(who){const f=this.s.roster[who];return !!f&&(f.away||f.task==='trip')}
  readiness(){
   const b=this.b,guide=Craft.known(this.s,'guide');
   const evening=hour(this.s.time)>=17;
   if(this.report?.version===b.version&&this.report.evening===evening&&this.report.guide===guide)return this.report.value;
   const tent=b.find('royal'),fire=this.fire,seats=b.list().filter(p=>seat(p.k));
   const tentOK=!!tent&&b.reach(door(tent)),note=fireNote(b,fire,guide);
   const usable=seats.find(p=>fire?serving(b,p,door(fire),'river',hour(this.s.time))?.ok:
    b.approaches(p).some(a=>b.reach(a)));
   const reason=!tent?'領主のテントを好きな草地に':!tentOK?'領主のテントの入口に道を':note||
    (!seats.length?'丸太の腰掛けなど、席を一つ置きましょう':!usable?'鍋から運べる席を。前か横を空けましょう':'');
   const value={tent:tentOK,fire:!note,seat:!!usable,seatId:usable?.id??null,ready:!reason,reason};
   this.report={version:b.version,evening,guide,value};
   return value
  }
  // 配置予告。{text,warn} を返す。warn は置けるが使いにくい状態（置いた物、または周りの設備）。
  survey(p,old){
   const h=hour(this.s.time),guide=Craft.known(this.s,'guide');
   const tag=[this.b.version,p.k,p.i,p.j,p.r,old?.id,h>=17,guide].join('/');
   if(this.sample?.tag===tag)return this.sample.note;
   // 別の盤面で経路を試す。本番のIDや予約は消費しない。
   const b=new Ground.Board(this.b.list().filter(obj=>obj!==old)),q=b.put({...p});
   let note=outlook(b,q,h,guide);
   if(!note.warn&&p.k!=='path')for(const r of b.list()){
    const hit=r!==q&&hindrance(b,r);
    if(hit&&!hindrance(this.b,r)){note=caution(hit);break}
   }
   let path;
   if(seat(q.k)&&b.find('hearth')){
    const start=door(b.find('hearth')),end=b.seatPoint(q,start);
    if(end!==undefined)path={start,steps:b.routes(start).path(end)}
   }else if(tent(q.k)||['hearth','desk','wagon'].includes(q.k)){
    const start=access(b,q).gate;
    if(start>=0)path={start,steps:b.routes(start).path(door(q))}
   }
   this.sample={tag,note,path};return note
  }
  openCamp(){
   const s=this.s;
   if(s.open)return 'すでに開営しています';
   const {reason}=this.readiness();
   if(reason)return reason;
   s.open=true;this.undo.length=0;
   for(const f of s.roster)this.staff(f);
   const i=I(access(this.b,this.fire).gate),east=i>=5;
   this.spawn(4,east,i+(east?-5:5),true,true);
   (s.moments??={}).opening=moment(s,this.fire);
   line(s,3,'火もいい具合。最初のお客さんは誰かな？',true,true,{moment:'opening'});
   return ''
  }
  reserved(id){return this.s.roster.find(f=>f.seat===id||f.bed===id)}
  hint(who,msg){
   const s=this.s;
   if(this.away(who)||s.news?.until>s.time||s.time-s.lastHint<7)return;
   if(s.events.some(e=>e.day===day(s.time)&&e.text===msg))return;
   s.lastHint=s.time;line(s,who,msg)
  }
  spawn(who,east,i,hungry,tired){
   const s=this.s,n=++s.serial,j=east?23:24;
   const f=actor(who,n,key(i,j));
   if(who>4){
    const list=bynames[who-5],taken=new Set(s.roster.map(label));
    f.nickname=list.find(name=>!taken.has(name))||names[who]+'・'+n
   }
   const {gate}=access(this.b,this.fire,j);
   // 好みが空腹や進行方向と同じ周期で固定されないようにする。
   Object.assign(f,{east,hungry,tired,gate,exit:key(east?47:0,j),
    taste:who===4?'river':['near','river','table','near','table','river','near'][n%7],visitor:true});
   s.roster.push(f);
   this.go(f,f.gate,'arrive');
   const h=hour(s.time);
   if(s.open&&(h>=19||h<5))s.stats.nightGuests++;
   if(who===4){
    const t=s.theo;f.visit=++t.visits;t.lastDay=day(s.time);
    Trade.stockTheo(s,f.visit);
    if(t.visits>1){
     const message=t.stays?'あの晩はぐっすり眠れた。また寄らせてもらうよ。':
       t.meals?(t.favorite==='川辺'?'あの川音を聞きながら、また一杯いいかい？':'ミルカの豆のスープ、峠でも思い出してね。'):'またこの街道を通ることになったよ。';
     f.words=message;line(s,4,message,true);this.fx('arrival',f)
    }
   }
   return f
  }
  traffic(){
   const s=this.s;
   if(s.time<s.next)return;
   const wave=s.wave++,clock=hour(s.time);
   // 評判が高いほど、街道から立ち寄る旅人が増える（最大で2倍）。
   s.next+=(clock>=22||clock<4?7:wave%4===0?3.5:5.5)*(1-Math.min(100,s.fame)/200);
   const theo=clock>=13&&day(s.time)>s.theo.lastDay&&!s.roster.some(f=>f.who===4);
   const east=theo||wave%2===0,late=clock>=13&&clock<21;
   this.spawn(theo?4:5+(wave*5+day(s.time))%3,east,east?0:47,theo||wave%4!==1,late&&(wave%3!==0||theo))
  }
  go(f,to,task){
   // 編集時も踏み出した一歩を終えてから新しい道に入る。
   const moving=f.path.length>0&&f.progress>0;
   const route=this.b.routes(moving?f.path[0]:f.at).path(to);
   if(!route)return false;
   if(moving)route.unshift(f.path[0]);else f.progress=0;
   f.task=task;f.to=to;f.path=route;f.until=0;
   f.act=route.length?'walk':'idle';return true
  }
  stop(f,task,dt,act='idle'){
   f.task=task;f.path=[];f.progress=0;f.until=this.s.time+dt;f.act=act;f.dir='down'
  }
  move(f,dt){
   if(!f.path.length)return;
   const a=f.path[0];f.progress+=dt*20/this.b.weight(a);
   f.dir=I(a)>I(f.at)?'right':I(a)<I(f.at)?'left':J(a)>J(f.at)?'down':'up';
   if(f.progress>=1){
    f.at=f.path.shift();f.progress=0;
    if(f.visitor)tally(this.s.tracks.steps,f.at)
   }
  }
  position(f){
   const a=pos(f.at);
   if(f.path.length){
    const z=pos(f.path[0]);return {x:a.x+(z.x-a.x)*f.progress,y:a.y+(z.y-a.y)*f.progress}
   }
   const p=this.b.objects.get(f.seat);
   if(p&&['sit','eat','rise'].includes(f.task)){
    const t=f.task==='eat'?1:Math.max(0,Math.min(1,(f.until-this.s.time)/.44));
    const r=f.task==='sit'?1-t:t;
    return {x:a.x+(p.x-a.x)*r,y:a.y+(p.y-a.y)*r}
   }
   return a
  }
  seatOptions(f){
   const b=this.b,fire=this.fire,d=door(fire),s=this.s,from=f.bowl?f.at:d;
   if(!f.bowl&&(!b.reach(d)||!b.reach(chef(fire))))return [];
   const choices=[];
   for(const p of b.objects.values()){
    if(!seat(p.k)||this.reserved(p.id))continue;
    const o=serving(b,p,from,f.taste,hour(s.time));
    if(!o?.ok)continue;
    const {a,dist,value}=o;
    choices.push({p,a,score:value-dist*(f.taste==='near'?1.45:.84)})
   }
   return choices.sort((a,b)=>b.score-a.score)
  }
  meal(f){
   const fire=this.fire,b=this.b,d=door(fire);
   if(!f.bowl&&!this.pantry())return false;
   if(!f.bowl&&!(b.routes(f.at).dist[d]<=detour(b)))return false;
   const opt=this.seatOptions(f)[0];if(!opt)return false;
   f.seat=opt.p.id;f.approach=opt.a;
   if(f.bowl)return this.go(f,opt.a,'carry');
   return this.go(f,d,'soup')
  }
  serve(f){
   const s=this.s,cook=s.roster[3];
   if(cook.at!==chef(this.fire)||cook.path.length||s.serving>s.time){
    if(!f.waitStart)f.waitStart=s.time;
    if(s.time-f.waitStart>(f.who===4&&f.visit===1?40:12)){f.seat=0;this.depart(f);return}
    this.stop(f,'wait',.3);return
   }
   f.waitStart=0;s.serving=s.time+1.25;
   this.stop(cook,'work',1.25,'serve');cook.dir=faceObject(this.fire.r^1);f.bowl=true;
   this.stop(f,'receive',.85);f.dir=faceObject(this.fire.r);
   if(f.who===4&&s.theo.meals) line(s,3,'テオ、いつものだね。今日は豆を多めにしたよ。')
  }
  payFood(f){
   if(f.paid)return;
   const s=this.s,p=this.b.objects.get(f.seat);
   f.paid=true;f.bowl=false;
   tally(s.tracks.bowls,key(p.i,p.j));
   // 食材は倉庫から一食分。仕入れの銀貨は買ったときに計上済み。
   money(s,'food',8);s.stock.food=Math.max(0,s.stock.food-1);
   const q=this.b.scenery(p),h=hour(s.time),st=s.stats;
   st.bowls++;
   if(p.k==='log'||p.k==='logbench')st.logMeals++;
   if(q.table)st.tableMeals++;
   if(q.river&&h>=11&&h<15)st.noonRiver++;
   if(h>=19||h<5)st.nightMeals++;
   s.fame=Math.min(100,s.fame+(comfort(q,f.taste,h,p.k)>=40?2:1));
   f.place=q.river?'川辺':q.table?'食卓':q.fire?'焚き火のそば':q.bloom?'花のそば':Math.abs(p.j-23.5)<=3?'街道沿い':'野営地';
   this.stop(f,'eat',6.4,'eat');
   if(q.river)s.tracks.river=true;
   if(s.total.food===8){
    const elna=!this.away(1);
    (s.moments??={}).firstMeal={...moment(s,p),who:f.who,guest:label(f),visitorId:f.id,seatId:p.id,place:f.place,elna,amount:8};
    line(s,elna?1:0,elna?'シオンさん、最初の一杯です！　銀貨が八枚、入りましたよ。':'最初の一杯が売れた！　エルナが戻ったら知らせよう。',true,true,{moment:'firstMeal'})
   }else this.noticeSeat(q);
   this.fx('food',f);
   if(f.who===4){
    const t=s.theo;t.meals++;t.lastSeat=p.id;
    if(!t.favorite||f.place==='川辺')t.favorite=f.place;
    f.words=f.place==='川辺'?'水の音を聞きながら食べると、旅の疲れもほどけるね。':'ああ、豆がほろほろだ。もうひと晩ここにいたいな。';
    this.memory(f,'豆のスープを味わった。'+f.place+'の'+name(p.k)+'でひと休み。');
    this.ask(f)
   }
  }
  // 初杯の演出は、座って食事をしているその人と当時の席がともに揃う間だけ。
  firstDiner(){
   const m=this.s.moments?.firstMeal;
   if(!m?.visitorId)return null;
   const p=this.b.objects.get(m.seatId),f=this.reserved(m.seatId);
   return p&&key(p.i,p.j)===m.cell&&p.k===m.k&&p.r===m.r&&f?.id===m.visitorId&&f.task==='eat'&&f.paid?f:null
  }
  // 実際に使われた席の景色を一日一度だけ話題にする。ほかの一言の途中は次の食事まで待つ。
  noticeSeat(q){
   const s=this.s;
   if(s.tracks.noticed||s.news?.until>s.time||s.time-s.lastHint<7)return;
   const lines=[
    [q.river,3,'川辺の席で飲んでくれたよ。あたしもあそこで休もうっと。'],
    [q.bloom,0,'花のそばの席を選んでくれたね。僕もそこで一杯、もらおうかな。'],
    [q.lamp&&night(s.time),0,'灯りの下で、湯気が白く見えるね。あの席まで照らせてよかった。'],
    [q.table,3,'卓のそばで食べてくれたよ。お皿の隣に、パンも並べたくなるね。']
   ];
   for(const [fits,who,text] of lines)if(fits&&!s.events.some(e=>e.text===text)){
    s.tracks.noticed=true;
    line(s,who,text);
    break
   }
  }
  guest(f){
   const s=this.s,b=this.b;
   switch(f.task){
    case 'arrive':
     if(f.who===4&&f.visit===1)f.greeting=s.time+2.6;
     f.limit=s.time+(f.who===4?23:4);
     this.visit(f);break;
    case 'seek':this.visit(f);break;
    case 'soup':case 'wait':this.serve(f);break;
    case 'receive':
     if(!this.go(f,f.approach,'carry'))this.recover(f);break;
    case 'carry':this.stop(f,'sit',.44);break;
    case 'sit':this.payFood(f);break;
    case 'eat':this.stop(f,'rise',.44);break;
    case 'rise':
     f.seat=0;this.depart(f);break;
    case 'bed':this.checkIn(f);break;
    case 'sleep':
     this.wake(f);break;
    case 'leave':f.done=true;break;
    case 'blocked':this.depart(f);break
   }
  }
  memory(f,text){
   const s=this.s,t=s.theo;
   t.memories.unshift({day:day(s.time),visit:f.visit,text});
   if(t.memories.length>16)t.memories.splice(15,1)
  }
  ask(f){
   const s=this.s,t=s.theo;
   if(f.who!==4||s.advice||f.visit<2)return;
   if(t.meals<2&&!(t.stays&&t.meals)&&t.stays<2)return;
   const first=t.stays>=2?'ここで何度も夜を明かしたよ。朝、テントから聞く鳥の声が好きなんだ。':
    t.stays?'あたたかい豆のスープに、風をしのげるテント。旅の途中で、こんなに気を抜けたのは久しぶりだ。':
    t.favorite==='川辺'?'川の音と、豆のスープ。あの席で荷をほどいたとき、ふっと、旅の終わりが見えた気がしたんだ。':
    '峠の向こうでも、あの豆のスープが恋しくてね。ここを通るのが、いつの間にか旅の楽しみになっていたよ。';
   s.advice={day:day(s.time),at:hh(s.time),shown:false,read:false,first,
    text:'僕はずっと、荷をほどいて自分の店を開ける場所を探していたんだ。シオンさん、僕もここで暮らしてみていいかな？'};
   line(s,4,'シオンさん、ここで暮らすこと、相談してもいいかな？',true,true,{moment:'advice'});
   this.fx('wish',f)
  }
  visit(f){
   const s=this.s;
   if(f.hungry&&!f.paid&&this.meal(f))return;
   if(f.hungry&&!f.paid&&s.time<f.limit){
    // 満席なら後から来た人が脇に寄る。待つ間も鍋に届く範囲にとどまる。
    if(s.roster.some(z=>z!==f&&z.at===f.at&&!z.path.length)){
     const d=door(this.fire),limit=detour(this.b);
     const wait=Ground.adj(f.at).find(a=>Ground.road(a)&&a!==chef(this.fire)&&a!==d&&
      !s.roster.some(z=>z.at===a||z.path.length&&z.to===a)&&this.b.routes(a).dist[d]<=limit);
     if(wait!==undefined&&this.go(f,wait,'seek'))return
    }
    if(f.path.length&&f.progress>0)this.go(f,f.path[0],'seek');
    else this.stop(f,'seek',.7);
    return
   }
   if(f.hungry&&!f.paid){
    s.missed=(s.missed||0)+1;s.tracks.missed++;s.fame=Math.max(0,s.fame-1);
    const seats=this.b.list().filter(p=>seat(p.k));
    // 見送りの理由。足あとと経営画面で都市計画の手がかりにする。
    const why=!this.b.reach(door(this.fire))||!this.b.reach(chef(this.fire))?'blocked':!this.pantry()?'food':
     this.seatOptions(f).length?'far':seats.length&&seats.every(p=>this.reserved(p.id))?'full':'seat';
    s.tracks.why[why]=(s.tracks.why[why]||0)+1;
    if(why==='far')s.stats.missFar++;
    if(why==='full')s.stats.missFull++;
    if(why==='food')this.hint(3,'食材が足りなくて、一人お見送りしたよ。経営から朝の仕入れを見てみて。');
    else this.hint(1,{blocked:'ミルカの鍋の前、通れるかしら。お客さんが困っていたわ。',far:'鍋が遠いみたい。街道から鍋までの道を考えてみましょう。',
     full:'ちょうど満席だったの。次の人も、一緒に食べられたらいいわね。',seat:'座れる場所を探していたわ。鍋から席まで、歩いて行けるかしら。'}[why])
   }
   this.depart(f)
  }
  depart(f){
   f.bowl=false;
   const s=this.s,b=this.b,h=hour(s.time);
   if(f.tired&&!f.slept&&(h>=15&&h<23.9)){
    const d=b.routes(f.at).dist;
    const room=b.list().filter(p=>p.k==='guest'&&!this.reserved(p.id)&&d[door(p)]<235&&b.reach(door(p)))
     .sort((a,z)=>d[door(a)]-d[door(z)])[0];
    if(room){
     f.bed=room.id;
     if(this.go(f,door(room),'bed'))return;
     f.bed=0
    }
    if(!f.asked){
     f.asked=true;
     const rooms=b.list().filter(p=>p.k==='guest');
     this.hint(3,!rooms.length?'今夜は、ここで眠れるか聞かれたよ。':
      rooms.every(p=>this.reserved(p.id))?'今夜は満室だよ。泊まりたい人が、もうひとりいたんだけどね。':
      '泊まりたいって。空いたテントの入口まで通れるかな？')
    }
   }
   if(!this.go(f,f.exit,'leave'))this.stop(f,'blocked',1)
  }
  checkIn(f){
   const s=this.s,p=this.b.objects.get(f.bed);
   if(!p||f.slept||door(p)!==f.at||hour(s.time)<15){f.bed=0;this.depart(f);return}
   f.slept=true;f.checkDay=day(s.time);money(s,'stay',16);
   this.stop(f,'sleep',96-s.time%96+.8+f.id%4*.6);
   // 入室の思い出は宿代の返金や、翌朝まで泊まった実績（firstRest）と分ける。
   if(!s.firstStay){
    s.firstStay=true;
    (s.moments??={}).firstStay={...moment(s,p),who:f.who,guest:label(f),visitorId:f.id,roomId:p.id};
    line(s,3,'初めて、うちのテントにお泊まりのお客さんだよ。',true,true,{moment:'firstStay'})
   }
   this.fx('stay',f);
  }
  wake(f){
   const s=this.s;
   if(day(s.time)===f.checkDay){
    // 中途で寝床がなくなった。今夜の売上を取り消し、宿泊経験にも数えない。
    money(s,'stay',-16);
    line(s,1,'夜のうちにお部屋を空けてもらったので、宿代16枚をお返ししました。')
   }else{
    s.fame=Math.min(100,s.fame+3);
    if(!s.firstRest){
     s.firstRest=true;line(s,2,'初めてのお客が朝を迎えた記念に、領主様のテントを飾っておいたぜ。',true)
    }
    if(f.who===4){
     s.theo.stays++;this.memory(f,'客用テントに泊まり、朝を迎えた。');this.ask(f)
    }
   }
   f.bed=0;this.depart(f)
  }
  recover(f){
   f.seat=0;f.bed=0;f.waitStart=0;
   if(f.task==='trip'){this.stop(f,'trip',.1);return}
   if(!f.visitor){f.mark=0;f.markKind=null;this.stop(f,'idle',.1);return}
   if(!f.paid&&f.hungry&&f.task!=='bed'&&f.task!=='sleep'){
    f.limit=this.s.time+3;this.visit(f)
   }else this.depart(f)
  }
  staff(f){
   const s=this.s,b=this.b,h=hour(s.time),fire=this.fire;
   if(f.task==='trip')return;
   // 伐採・採石・野花摘み・加工の作業が終わったところ。
   if(Wilds.tasks.includes(f.task))Wilds.finish(this,f);
   else if(f.task==='saw')Trade.finishBatch(this,f);
   if(f.task==='errand'&&Wilds.tasks.includes(f.job)){
    if(!Wilds.begin(this,f))this.stop(f,'idle',.2);
    return
   }
   if(f.task==='errand'&&f.job==='saw'){Trade.startBatch(this,f);return}
   if(f.task==='errand'&&f.who!==3){
    if(f.job==='groom'){
     const horse=s.horse;
     if(horse.path.length||Ground.near(f.at,horse.at)!==1){this.stop(f,'idle',.2);return}
     this.stop(f,'groom',2.4,'greet');
     horse.until=s.time+2.5;horse.task='rest';horse.loved=s.time+2.2;
     f.dir=pos(f.at).x<pos(horse.at).x?'right':'left';
     horse.dir=f.dir==='right'?'left':'right';
     return
    }
    this.stop(f,f.job,4+f.id%3,f.job==='finish'||f.job==='work'?'work':f.job==='welcome'?'greet':'idle');
    if(f.job==='work'&&f.workDir)f.dir=f.workDir;
    if(f.job==='night')f.dir=pos(f.at).x<fire.x?'right':'left';
    return
   }
   const free=a=>b.reach(a)&&a!==chef(fire)&&a!==door(fire)&&
    !s.roster.some(z=>z!==f&&(z.at===a||z.path.length&&z.to===a));
   const workplace=p=>{
    if(!p||!free(door(p)))return;
    f.workDir=faceObject(Ground.front(p));
    return door(p)
   };
   let dest,job='work';
   f.turn=(f.turn||0)+1;
   if(f.who!==3&&h>=6&&h<19&&this.labor(f))return;
   if(f.who===3){
    dest=chef(fire);
    if(dest===f.at){
     this.stop(f,'work',1,'work');f.dir=faceObject(fire.r^1);return
    }
   }else if(night(s.time)){
    job='night';
    const ring=fire.r<2?[side(fire,2),side(fire,3),key(fire.i-1,fire.j-1)]:
     [side(fire,0),side(fire,1),key(fire.i+fire.w,fire.j+fire.h)];
    dest=[ring[f.who],...ring,...area(fire).flatMap(Ground.adj)].find(free)
   }else if(f.who===0){
    const royal=b.find('royal');
    if(f.turn%2){
     job='welcome';
     const i=I(access(b,fire).gate);
     dest=[key(i-1,25),key(i+1,22),key(i-2,24),key(i+2,23)].find(free)
    }else{
     const visit=[royal,b.find('desk')||b.find('wagon'),b.find('crew')||fire];
     dest=workplace(visit[(f.turn/2-1)%visit.length])??workplace(royal)
    }
   }else if(f.who===1){
    dest=workplace(b.find('desk'))??workplace(b.find('royal'))
   }else{
    const p=b.objects.get(s.latest);
    if(p&&p.id!==f.finished){
     f.finished=p.id;job='finish';dest=[door(p),...area(p).flatMap(Ground.adj)].find(free)
    }else{
     const horse=s.horse;
     if(f.patDay!==day(s.time)&&horse.task==='graze'&&!horse.path.length){
      dest=Ground.adj(horse.at).find(a=>free(a)&&b.routes(f.at).dist[a]<80);
      if(dest!==undefined){
       job='groom';f.patDay=day(s.time);horse.until=s.time+5
      }
     }
     if(dest===undefined)dest=workplace(b.find('wagon'))
    }
   }
   if(dest===undefined||!this.go(f,dest,'errand')){
    this.stop(f,'idle',2);return
   }
   f.job=job
  }
  // 夜に実際に三人が揃った時だけ記録する。表示の順番・安全な割り込みの判断は画面側。
  gathered(){
   const s=this.s;
   return s.open&&night(s.time)&&s.roster.slice(0,3).every(f=>f.task==='night'&&!f.away&&!f.path.length)
  }
  rememberFire(){
   if(this.s.firstFire||!this.gathered())return;
   const s=this.s,fire=this.fire,cook=s.roster[3];
   s.firstFire=true;
   (s.moments??={}).firstFire={...moment(s,fire),cups:s.today.food/8,full:s.tracks.why?.full||0,
    river:!!s.tracks.river,lodging:s.roster.filter(f=>f.task==='sleep').length,
    milka:cook.at===chef(fire)&&!cook.path.length};
   this.fx('firstFire',fire)
  }
  // 日中の手仕事。バルドは加工と伐採・採石、シオンは出迎えの合間に、エルナは野花摘み。
  labor(f){
   const s=this.s;
   if(f.who===2){
    const p=this.b.objects.get(s.latest);
    if(p&&p.id!==f.finished||f.turn%4===0)return false;
    return !!Trade.batch(this,f)||!!Wilds.assign(this,f)
   }
   if(f.who===0)return f.turn%2===0&&!!Wilds.assign(this,f);
   if(f.who===1)return !!Wilds.assign(this,f);
   return false
  }
  tick(dt){
   if(!this.s.open)return;
   const s=this.s,before=day(s.time);s.time+=dt;
   if(day(s.time)!==before){
    s.yesterday=s.today;s.today=freshBook();s.previous=s.tracks;s.tracks=footprints();
    const m=profit(s.yesterday),notes=Trade.morning(this),away=this.away(1);
    line(s,away?0:1,(away?'エルナは宿駅だ。帳簿によると昨日の営業利益は'+coins(m)+'。':m?'昨日の営業利益は'+coins(m)+'でした。':'朝露がきれい。鍋から席まで、通れるか見てみましょう。')+notes.join(''));
    Wilds.tidy(s)
   }
   this.traffic();
   for(const f of s.roster){
    if(f.greeting&&s.time>=f.greeting){
     line(s,4,'峠を越えてきたんだ。いい匂いがするね。布や鉄も少し持っているよ。');delete f.greeting
    }
    if(f.away)continue;
    if(f.path.length){this.move(f,dt);continue}
    if(f.until>s.time||f.task==='trip')continue;
    if(f.visitor)this.guest(f);else this.staff(f)
   }
   s.roster=s.roster.filter(f=>!f.done);
   Company.tick(this,dt);
   Trade.tick(this);
   Craft.tick(this);
   this.rememberFire()
  }
  // 建築履歴には物件の前後と支払差額だけを記録。過ぎた時間・商いは巻き戻さない。
  turning(p,old){
   if(!old||p.r===old.r)return '';
   const task=this.reserved(old.id)?.task;
   if(task==='sleep')return '宿泊中です。朝の出発後に回せます';
   if(['sit','eat','rise'].includes(task))return '利用中です。席を立ってから回せます';
   if(task&&seat(p.k)&&!this.b.approaches(p,this.b.preview(p,old)).length)
    return '予約中です。席の前か横に通り道を残してください';
   if(p.k==='hearth'&&this.s.roster[3].act==='serve')return '手渡し中です。少し待ってから回せます';
   return ''
  }
  check(p,old){
   const s=this.s,b=this.b;
   if(old&&old.k!==p.k)return '移動するものを選び直してください';
   if(old&&this.fixed(old))return '自然の'+name(old.k)+'は、開拓で伐採・採石できます';
   if(permanent(p.k)&&b.find(p.k)&&b.find(p.k)!==old)return name(p.k)+'は一つ。選んで移動できます';
   const price=old?null:Craft.price(s,p.k);
   if(!old&&!price)return Craft.issued[p.k]?name(p.k)+'の持参品はすべて置きました':'まだ作り方を知りません';
   const pause=this.turning(p,old);if(pause)return pause;
   const error=b.check(p,old);
   if(error)return error==='水辺の陸地に置けます'?'敷地が水面にかかります。陸の方へ':error;
   if(price&&!(p.k==='path'&&b.obj(key(p.i,p.j)))){
    const short=Craft.lacking(s,price);
    if(Object.keys(short).length)return (short.coin&&Object.keys(short).length===1?'銀貨が足りません':'素材が足りません')+'　'+Craft.text(short)
   }
   if(p.k!=='path'){
    const cells=area(p);
    if(s.roster.some(f=>!f.away&&(cells.includes(f.at)||cells.includes(f.path[0]))))return '人が通っています';
    const connected=b.preview(p,old);
    for(const k of ['royal','hearth']){
     const problem=blocked(p.k===k?p:b.find(k),connected);
     if(problem)return problem
    }
    if(s.roster.some(f=>!connected(f.at)))return '人の帰り道がなくなります';
    if(old&&s.cash<16){
     const f=this.reserved(old.id);
     if(f?.task==='sleep'&&f.checkDay===day(s.time)&&(p.i!==old.i||p.j!==old.j||p.r!==old.r))
      return '宿代16枚を返せません。朝の出発をお待ちください'
    }
   }
   return ''
  }
  apply(before,after,delta,save=true){
   const b=this.b,s=this.s;
   if(s.cash<delta)return '銀貨が足りません';
   if(before.some(p=>b.objects.get(p.id)!==p))return '選び直してください';
   // 素材と持参品は物件に記録した分で増減する。取り消しも同じ計算。
   const stuff=Craft.change(before,after),short=Craft.shortage(s,stuff);
   if(Object.keys(short).length)return '素材が足りません　'+Craft.text(short);
   // Undo も含め、新しい入口・接近点へ案内し直す予約を特定する。
   const turns=new Set();
   for(const p of after){
    const prior=b.objects.get(p.id);
    if(!prior||p.r===prior.r)continue;
    const pause=this.turning(p,prior);if(pause)return pause;
    turns.add(p.id)
   }
   const changing=new Set(before.filter(p=>!after.some(q=>q.id===p.id&&q.i===p.i&&q.j===p.j&&q.r===p.r)).map(p=>p.id));
   const sleeping=s.roster.filter(f=>f.task==='sleep'&&changing.has(f.bed)&&f.checkDay===day(s.time));
   if(s.cash-delta<sleeping.length*16)return '宿代16枚を返せません。朝の出発をお待ちください';
   if(after.some(p=>p.k!=='path'&&s.roster.some(f=>!f.away&&(area(p).includes(f.at)||area(p).includes(f.path[0])))))return '人が通っています';
   const old=b.list();
   before.forEach(p=>b.take(p));after.forEach(p=>b.put(p));
   // 取り消しでも開拓団の動線と最後の出口を保つ。
   if(after.some(p=>p.k!=='path')){
    const error=blocked(b.find('royal'),a=>b.reach(a))||blocked(this.fire,a=>b.reach(a))||
     (s.roster.some(f=>!b.reach(f.at))?'人の帰り道がなくなります':'');
    if(error){b.reset(old);return error}
   }
   if(delta)money(s,delta>0?'build':'refund',Math.abs(delta));
   Craft.commit(s,stuff);
   if(save){
    this.undo.push({before,after,delta});
    if(this.undo.length>64)this.undo.shift()
   }
   if(after.length&&after[0].k!=='path')s.latest=after[0].id;
   Company.edited(this,[...before,...after].some(p=>p.k==='hitch'||p.k==='wagon'));
   if(!s.open)return '';
   const movedFire=before.some(p=>p.k==='hearth'&&changing.has(p.id));
   for(const f of s.roster){
    const p=b.objects.get(f.seat),sleep=b.objects.get(f.bed);
    if(turns.has(f.seat)){
     const origin=f.bowl?f.at:door(this.fire);
     // 注文済みの人は距離で再選考せず、予約した席へ向かう。
     f.approach=b.seatPoint(p,origin);
     if(f.task==='carry'){this.go(f,f.approach,'carry');continue}
    }
    if(turns.has(f.bed)&&b.reach(door(sleep))){
     this.go(f,door(sleep),'bed');continue
    }
    if((f.seat&&(!p||changing.has(f.seat)&&!turns.has(f.seat)||!b.reach(f.approach)))||
       (f.bed&&(changing.has(f.bed)||!sleep||!b.reach(door(sleep))))){
     if(f.task==='sleep')this.wake(f);else this.recover(f);
     continue
    }
    if(movedFire&&f.seat&&!f.bowl&&!f.paid){
     this.recover(f);continue
    }
    if(!f.visitor&&before.some(p=>permanent(p.k)&&changing.has(p.id)&&(f.who!==3||movedFire))){
     if(f.path.length&&f.progress>0)this.go(f,f.path[0],'idle');
     else this.stop(f,'idle',.05);
     continue
    }
    if(f.path.length){
     if(!this.go(f,f.to,f.task))this.recover(f)
    }
   }
   return ''
  }
  put(p,old){
   if(old?.k==='path'&&(old.i!==p.i||old.j!==p.j))return '小道は敷き直してください';
   const error=this.check(p,old);if(error)return error;
   const was=old||(p.k==='path'&&this.b.paths.get(key(p.i,p.j)));
   if(was&&p.k==='path'&&p.s===was.s)return '';
   delete p.use;delete p.kit;
   if(was){
    p.id=was.id;p.paid=was.paid;
    if(was.use)p.use={...was.use};
    if(was.kit)p.kit=1
   }else{
    const q=Craft.price(this.s,p.k);
    p.id=0;p.paid=q.coin;
    if(q.kit)p.kit=1;else if(Object.keys(q.use).length)p.use=q.use
   }
   const result=this.apply(was?[was]:[],[p],was?0:p.paid);
   if(!result&&!was){
    const st=this.s.stats;
    if(p.k==='flower')st.beds++;
    if(p.k==='fence')st.fences++;
    if(p.k==='tree')st.planted++
   }
   return result
  }
  remove(p){
   if(!this.canRemove(p))return Wilds.wild(p)?'自然の'+name(p.k)+'は、開拓で伐採・採石できます':'撤去せず、移動で場所を変えられます';
   return this.apply([p],[],-p.paid)
  }
  // 焚き火に持参の調理鍋をかける。外すのは開営前だけ。素材は焚き火の分を引き継ぐ。
  cook(p){
   const s=this.s;
   if(p?.k!=='fire')return '焚き火を選んでください';
   if(this.b.find('hearth'))return '調理用焚き火はもうあります';
   if(!s.carried.kettle)return '調理鍋が見当たりません';
   const q=make('hearth',p.i,p.j,0,0,p.id,p.paid);
   q.use={...(p.use||{}),kettle:1};
   return this.apply([p],[q],0)
  }
  uncook(p){
   if(p?.k!=='hearth')return '';
   if(this.s.open)return '営業中は鍋を下ろせません';
   const q=make('fire',p.i,p.j,0,0,p.id,p.paid);
   const use={...(p.use||{})};delete use.kettle;
   if(Object.keys(use).length)q.use=use;
   if(!p.use?.kettle)return '調理鍋の記録がありません';
   return this.apply([p],[q],0)
  }
  back(){
   const u=this.undo.at(-1);if(!u)return '戻せる編集がありません';
   const error=this.apply(u.after,u.before,-u.delta,false);
   if(!error)this.undo.pop();return error
  }
  info(p){
   const b=this.b,s=this.s,f=this.reserved(p.id);
   if(Wilds.wild(p))return (p.k==='tree'?'伐ると':'割ると')+Wilds.yieldText(p.k)+'　'+(Wilds.marked(s,p)?'開拓の指示済み':'「開拓」で指示できます');
   if(p.k==='hitch')return !Company.around(b,p).length||!Company.around(b,b.find('wagon')).length?
    '荷馬車と馬つなぎ場の脇に通り道を空けましょう':s.horse.delivered?'マロンの寝床。荷馬車の荷も運び終えました。':'開営後、マロンが荷馬車から荷物を運びます。';
   if(seat(p.k)&&s.open){
    // 予約は席に、精算した杯数はその日の地面に残る。席を移した後も足あとと同じ数を示す。
    const cups=s.tracks.bowls[key(p.i,p.j)]||0;
    const state=f?(f.task==='eat'?'食事中':f.task==='rise'?'席を立つところ':'予約中')+'　'+label(f):
     fireNote(b,this.fire,Craft.known(s,'guide'))||outlook(b,p,hour(s.time)).text;
    return state+'　／　この場所で今日'+cups+'杯'
   }
   if(f)return (f.task==='sleep'?'宿泊中':f.task==='eat'?'食事中':'予約中')+'　'+label(f);
   const note=outlook(b,p,hour(s.time),Craft.known(s,'guide')).text;
   if(p.k==='hearth')return '豆のスープ 一杯8枚・食材1　'+note;
   if(p.k==='fire')return b.find('hearth')?'近くの席が温まり、夜を照らします':'調理鍋をかけると、スープを作れます';
   if(p.k==='wagon')return '素材と持参品の置き場。選ぶと倉庫の中身を確かめられます';
   if(p.k==='sawmill')return (b.reach(door(p))?'原木1から木材2を挽きます':'作業場所を空けてください');
   return note||Ground.specs[p.k][4]
  }
 }
 function status(f,s){
  if(f.who===8)return Company.status(f,s);
  if(f.task==='trip')return f.away?'峠の宿駅へ買い付けに':['back','unload'].includes(s?.trip?.phase)?'宿駅から戻ってきた':'マロンと街道へ';
  if(f.task==='groom')return 'マロンを撫でている';
  if(f.task==='errand'&&f.job==='groom')return 'マロンの様子を見に';
  if(f.task==='work')return ['地図を広げる','帳簿をつけている','材木を削っている',f.act==='serve'?'スープを手渡す':'鍋をかき混ぜる'][f.who];
  if(f.task==='errand'&&f.job==='night')return '焚き火へ戻る';
  if(f.task==='errand'&&f.job==='finish')return '新しい道具の仕上げに';
  if(f.task==='errand'&&Wilds.tasks.includes(f.job))return {fell:'木を伐りに',quarry:'岩場へ',pick:'野花を摘みに'}[f.job];
  if(f.task==='errand'&&f.job==='saw')return '原木を挽きに';
  if(f.task==='errand')return ['仲間の様子を見に','帳簿をつけに','仕事場に向かう','鍋に向かう'][f.who];
  return tasks[f.task]||'スープを受け取る'
 }
 return {fresh,World,hour,day,hh,profit,coins,names,roles,status,label,line,money,comfort,cushion,freshBook}
})();

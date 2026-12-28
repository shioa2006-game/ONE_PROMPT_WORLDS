/* 街そのもの。時計、住民と旅人、予約、編集への追従、夜の会議、保存と復元をまとめる。
   外から触ってよいのは make / step / do / save / load と、読み取りだけ。
   街の状態は「盤面」と「人物の素のデータ」だけで決まる。経路や施設の一覧は、いつでも作り直せる写しにすぎない。 */
class Town{
 static V=2;
 // 一歩のあいだに次の行動を考えてよい人数。超えた分は次の一歩へ回す。
 static THINK=4;
 // 時計を止めたまま、歩いている人を行き先へ着かせるときの、歩数の上限。街の端から端まで歩いても足りる長さ。
 static SETTLE=2400;
 constructor(board,{seed=1,len=10}={}){
  this.board=board;this.seed=seed>>>0;this.r=Town.mix(seed>>>0,77);
  this.t=Clock.at(1,4);this.tick=0;this.len=len;this.stride=Clock.strideOf(len);
  this.people=[];this.ids=new Map();this.nextId=1;this.books=new Map();
  this.guests=0;this.nextGuest=0;
  this.auto={council:true,sleep:true};
  // 夜の開拓会議。day → gather（集合）→ meeting（会議中）→ lord（領主の時間）→ night（就寝後）
  // meeting と lord のあいだは、街の状態を一歩も進めない。
  this.council={phase:'day',place:0,came:0,on:true};
  this.uses={};this.tally=Town.blank();this.past=[];
  this.fresh=board.seq;this.fresher=board.seq;
  this.seen=0;
  // 時計を止めて歩かせた人の足取り。画面があとから歩いて見せるための控えで、街の状態ではない（保存しない）。
  this.film=null
 }
 static blank(){return {noMeal:0,noWork:0,noHome:0,full:0,nudge:0,stranded:0,came:0,left:0,trips:0,tiles:0,pairs:0,chats:0,talks:0,council:''}}
 // 種つきの乱数。人ごとに別の列を持つので、一人の行動が変わっても、ほかの人の乱数はずれない。
 static mix(a,b){let h=Math.imul(a^Math.imul(b,0x9E3779B1),0x85EBCA6B);h^=h>>>13;h=Math.imul(h,0xC2B2AE35);return (h^h>>>16)>>>0}
 static rnd(o){o.r=(Math.imul(1664525,o.r)+1013904223)>>>0;return Town.mix(o.r,1)/4294967296}

 get day(){return Clock.day(this.t)}
 get hour(){return Clock.hour(this.t)}
 // 会議と領主の時間。遊ぶ人が何分考えても街が変わらないように、時計も、人の行動も、判断も、すべて止める。
 get still(){return this.council.phase==='meeting'||this.council.phase==='lord'}
 // 隣の人と話しているなら、その相手。画面が読む。
 talking(p){return Folk.chatting(this,p)}
 // 1マス歩くのにかかる、ゲーム内の時間（時）。一日を短くするほど、歩く時間が重くなる。
 hoursPerTile(p){return 24/(this.len*60*p.pace)}

 // ---- 一歩
 // 止まっている間は、何度呼んでも何も変わらない。自動で進める設定のときだけ、次の段へ移る。
 step(){
  if(this.still){if(this.council.phase==='meeting'?this.auto.council:this.auto.sleep)Council.next(this);return}
  const d=this.day;
  this.tick++;this.t+=this.stride;if(this.day!==d)this.turnDay();
  if(this.seen!==this.board.version)this.adapt();
  Guests.arrive(this);
  Council.step(this);
  this.pass();
  if(this.still)this.settle()
 }
 // 全員を一歩ぶん進める。frozen は、時計を止めたまま歩かせるとき。見回りの足を止める長さ（歩数）は数えない。
 pass(frozen=false){
  let quota=Town.THINK,gone=0;
  for(const p of this.people){
   switch(p.mode){
    case 'walk':this.walk(p);break;
    case 'enter':if(--p.hold<=0)Folk.begin(this,p);break;
    case 'leave':if(--p.hold<=0){p.pos='out';p.on=0;p.mode=p.plan?'walk':'think';if(!this.board.openAt(p.a))this.nudge(p)}break;
    case 'use':if(p.hold>0?!frozen&&--p.hold===0:p.until>=0&&this.t>=p.until)Folk.finish(this,p);break
   }
   if(p.mode==='think'&&quota>0){quota--;Folk.think(this,p)}
   if(p.gone)gone++
  }
  if(gone){for(const p of this.people)if(p.gone){this.free(p);this.ids.delete(p.id)}this.people=this.people.filter(p=>!p.gone)}
 }
 /* 時計を止めたまま、歩いている人を全員、行き先へ着かせる。会議の始まりと終わりに一度ずつ、その場で終わらせる。
    こうしておくと、止まっている間の街は一つの決まった状態になり、画面をどれだけ眺めても、いつ手を入れても、翌日が変わらない。
    歩いた足取りは film に控え、画面の側が実際の速さで歩いて見せる。 */
 settle(){
  const snap=p=>({a:p.a,b:p.b,u:p.u,dir:p.dir,pos:p.pos,on:p.on,seat:p.seat,mode:p.mode,hold:p.hold,plan:p.plan}),first=new Map(this.people.map(p=>[p.id,snap(p)])),of=new Map();
  const busy=p=>p.mode!=='use'||p.until>=0&&this.t>=p.until;let n=0;
  for(;n<Town.SETTLE;n++){
   const l=this.people.filter(busy);if(!l.length)break;
   this.tick++;this.pass(true);
   for(const p of l){let e=of.get(p.id);if(!e)of.set(p.id,e={p,from:n,list:[first.get(p.id)]});e.list.push(snap(p))}
  }
  this.film={n,of};this.halt()
 }
 // 止まっている間に、まだ「使っている」状態でない人をその場に立たせる。時計が動き出したら、すぐ次を考える。
 halt(){for(const p of this.people)if(p.mode!=='use')Folk.stay(this,p,'idle',0)}
 run(n){for(let k=0;k<n;k++)this.step()}
 turnDay(){
  this.past.push({day:this.day-1,...this.tally});if(this.past.length>30)this.past.shift();
  this.tally=Town.blank();this.fresher=this.fresh;this.fresh=this.board.seq;
  for(const k in this.uses){const u=this.uses[k];if(!this.board.objects.has(+k)){delete this.uses[k];continue}u.y=u.n;u.fy=u.f;u.n=0;u.f=0}
  Homes.settle(this);Homes.balance(this)
 }

 // ---- 予約。一人が持てるのは一つだけ。取る・手放すは、必ずこの二つを通す。
 taken(key){return this.books.get(key)?.length||0}
 book(p,key){
  if(p.book===key)return;this.free(p);if(!key)return;
  p.book=key;const l=this.books.get(key);if(l)l.push(p.id);else this.books.set(key,[p.id])
 }
 free(p){
  if(!p.book)return;const l=this.books.get(p.book);
  if(l){const n=l.indexOf(p.id);if(n>=0)l.splice(n,1);if(!l.length)this.books.delete(p.book)}
  p.book=''
 }
 use(o){return this.uses[o]??={n:0,y:0,all:0,f:0,fy:0,who:{}}}

 // ---- 歩く。行き先ごとの距離表をたどるだけ。次のマスは、毎回いまの盤面の表から選ぶ。
 walk(p){
  const b=this.board,to=p.plan?.a;if(to===undefined){p.mode='think';return}
  let left=p.pace/Clock.RATE*(Specs.floors[b.floor[p.a]]?.go||1);
  for(let n=0;n<4&&left>0;n++){
   if(p.b<0){
    if(p.a===to){Folk.arrive(this,p);return}
    const d=b.field(Board.I(to),Board.J(to)).next[p.a];
    if(d<0){Folk.lost(this,p);return}
    p.dir=d;p.b=p.a+(d===0?1:d===1?64:d===2?-1:-64);p.u=0
   }
   const need=1-p.u;
   if(need<=left){left-=need;p.a=p.b;p.b=-1;p.u=0;p.tiles++;this.tally.tiles++}else{p.u+=left;left=0}
  }
 }

 // ---- 街が編集されたあとの最初の一歩で、全員の足場・予定・住まい・職場を確かめる。
 // 何も変わっていなければ、何も起きない（保存と復元の一致のため、そうなるように書く）。
 adapt(){
  const b=this.board,P=Places.of(b);this.seen=b.version;
  Homes.settle(this);
  for(const p of this.people){
   if(p.pos!=='out'){
    const o=b.objects.get(p.on),s=o&&p.pos==='sit'?P.spots.get(Places.seatKey(p.on,p.seat)):null;
    if(!o||p.pos==='sit'&&(!s?.a.length||Places.stand(o)!==p.stood)){
     // 使っていたものが無くなった、または動いた。隣に座っている人は、その人の席が残っていれば座ったまま。
     Folk.part(this,p);p.pos='out';p.on=0;this.free(p);Folk.note(this,p,'lost',p.plan);p.plan=null;p.mode='think';p.hold=0;
     if(!b.openAt(p.a))this.nudge(p);continue
    }
    // 座ったまま、足元のマスだけがふさがった。立つときは、残っている側へ立つ。
    if(s&&!s.a.some(c=>Board.key(...c)===p.a))p.a=Board.key(...s.a[0]);
    if(p.pos==='in'){
     // 中にいる建物ごと動いたら、新しい戸口から出る。
     const d=b.doors(o).filter(c=>P.ok(...c));if(d.length&&!d.some(c=>Board.key(...c)===p.a))p.a=Board.key(...d[0])
    }
   }else{
    if(p.b>=0&&!b.openAt(p.b)){p.b=-1;p.u=0}
    if(!b.openAt(p.a))this.nudge(p)
   }
   // 予定の行き先が、まだ使えるか。
   const q=p.plan;if(!q)continue;
   if(q.o&&!b.objects.has(q.o)){Folk.drop(this,p,'gone');continue}
   if(p.mode==='walk'||p.mode==='leave'){
    const s=Folk.spot(P,q.key);
    if(!s||!s.a.length){Folk.drop(this,p,'gone');continue}
    if(!s.a.some(c=>Board.key(...c)===q.a))q.a=Board.key(...s.a[0]);
    if(!P.ok(Board.I(q.a),Board.J(q.a)))Folk.drop(this,p,'gone')
   }else if(p.mode==='use'&&p.pos==='out'&&q.key[0]==='c'&&q.a!==p.a){Folk.drop(this,p,'moved')}
  }
 }
 // 足場を失った人を、いちばん近い歩けるマスへ退かせる。街道へつながる側を優先する。
 nudge(p){
  const b=this.board,P=Places.of(b),i=Board.I(p.a),j=Board.J(p.a);let best=-1,d=1e9;
  for(const main of [true,false]){
   for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){
    const e=Math.abs(x)+Math.abs(y);if(e>=d||!b.open(i+x,j+y)||main&&!P.ok(i+x,j+y))continue;d=e;best=Board.key(i+x,j+y)
   }
   if(best>=0)break
  }
  p.a=best>=0?best:Board.key(24,23);p.b=-1;p.u=0;this.tally.nudge++
 }

 // ---- 街への操作。遊ぶ人にできることは、すべてここを通る。同じ操作を同じ一歩で行えば、同じ街になる。
 // 止まっている間の操作は、その場で街に行きわたらせる。だから、いつ操作したかではなく、何をどの順に行ったかだけで結果が決まる。
 do(op){
  const no=this.apply(op);
  if(this.still&&op.k!=='adjourn'){if(this.seen!==this.board.version)this.adapt();this.halt()}
  return no
 }
 apply(op){
  const b=this.board;
  switch(op.k){
   case 'put':{const o=b.shape(op.what,op.i,op.j,op.f||0,op.s||0),no=b.refuse(o);if(no)return no;b.edit('put',o);this.last=o.id;return ''}
   case 'take':{const o=b.objects.get(op.id);if(!o)return 'もうありません';b.edit('take',o);return ''}
   case 'move':{const o=b.objects.get(op.id);if(!o)return 'もうありません';const n=b.shape(o.k,op.i,op.j,op.f??o.f,op.s??o.s),no=b.refuse(n,o.id);if(no)return no;b.edit('move',o,n);return ''}
   case 'pave':{const l=op.cells.filter(([i,j,f])=>!b.refusePave(i,j,f));return l.length&&b.edit('pave',l)?'':b.refusePave(...op.cells[0])||'もう敷いてあります'}
   case 'undo':return b.undo()?'':'これ以上は戻せません';
   case 'lands':b.setLands(op.list);return '';
   case 'len':this.len=op.n;this.stride=Clock.strideOf(op.n);return '';
   case 'pop':Homes.populate(this,op.n);return '';
   case 'guests':this.guests=op.n;return '';
   case 'auto':this.auto={...this.auto,...op.set};return '';
   case 'council':this.council.on=op.on;return '';
   case 'adjourn':return Council.adjourn(this);
   case 'sleep':return Council.sleep(this)
  }
  return '分からない操作です'
 }

 // ---- 保存と復元。人物は素のデータなので、そのまま書き出せる。経路と施設の一覧は書かない。
 save(){
  return JSON.parse(JSON.stringify({v:Town.V,t:this.t,tick:this.tick,seed:this.seed,r:this.r,len:this.len,nextId:this.nextId,guests:this.guests,nextGuest:this.nextGuest,
   auto:this.auto,council:this.council,uses:this.uses,tally:this.tally,past:this.past,fresh:this.fresh,fresher:this.fresher,dirty:this.seen!==this.board.version,
   people:this.people,board:this.board.save()}))
 }
 static load(d){
  if(!d||d.v!==Town.V||!Array.isArray(d.people)||!Clock.LENGTHS.includes(d.len)||!Number.isInteger(d.t))throw new Error('街の記録を読めません');
  d=JSON.parse(JSON.stringify(d));
  const t=new Town(Board.load(d.board),{seed:d.seed,len:d.len});
  for(const k of ['t','tick','r','nextId','guests','nextGuest','auto','council','uses','tally','past','fresh','fresher'])t[k]=d[k];
  for(const p of d.people){t.people.push(p);t.ids.set(p.id,p);if(p.book){const l=t.books.get(p.book);if(l)l.push(p.id);else t.books.set(p.book,[p.id])}}
  t.seen=d.dirty?0:t.board.version;return t
 }
 // 二つの街が同じ状態かを比べるための短い印。
 mark(){
  // 項目の並び順には左右されないように、名前の順へそろえてから印を作る。
  const s=JSON.stringify(this.save(),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(n=>[n,v[n]])):v);
  let h=2166136261;for(let n=0;n<s.length;n++)h=Math.imul(h^s.charCodeAt(n),16777619);return (h>>>0).toString(16)}

 // 街をつくる。朝4時から指定の時刻まで、実際に計算して進めた状態で渡す。
 static make(board,{seed=1,len=10,pop=20,guests=5,hour=8,auto}={}){
  const t=new Town(board,{seed,len});t.guests=guests;if(auto)Object.assign(t.auto,auto);
  Homes.populate(t,pop,true);t.until(Clock.at(1,hour));return t
 }
 until(at,max=2e5){for(let n=0;this.t<at&&n<max;n++)this.step();return this}
}

/* 夜の開拓会議と、領主の時間。会議の中身は持たない（枠だけ）。 */
const Council={
 CALL:20.2,OPEN:20.7,LIMIT:22,
 members:t=>t.people.filter(p=>p.hero>=0),
 // 会議の場所。発展すれば役場や領主館、それまでは火のそば。
 place(t){
  const P=Places.of(t.board);
  for(const k of ['hall','manor','castle','fire','hearth','desk']){
   for(const o of t.board.objects.values())if(o.k===k&&(Specs.of[k].doors.length?P.spots.has(o.id+'m'):t.board.around(o).some(c=>P.ok(...c))))return o.id
  }
  return 0
 },
 step(t){
  const c=t.council,h=t.hour;
  if(c.phase==='day'){
   if(h>=Council.CALL&&h<Council.LIMIT&&c.on&&c.day!==t.day){
    c.phase='gather';c.place=Council.place(t);c.came=0;c.day=t.day;
    // 用事の途中なら、切りのよいところで立つ。
    for(const p of Council.members(t))if(p.mode==='use'&&p.plan.k!=='eat')p.until=p.until<0?t.t:Math.min(p.until,t.t+Clock.MIN*8)
   }
  }else if(c.phase==='gather'){
   const m=Council.members(t);c.came=m.filter(p=>p.mode==='use'&&p.plan?.k==='council').length;
   if(h>=Council.OPEN&&c.came===m.length||h>=Council.LIMIT||h<12){
    c.phase='meeting';c.late=Math.round((h<12?h+24:h)*100)/100;t.tally.council=Clock.text(t.t)+' '+c.came+'/'+m.length
   }
  }else if(c.phase==='night'&&h>=4.9&&h<12)c.phase='day'
 },
 next:t=>t.council.phase==='meeting'?Council.adjourn(t):Council.sleep(t),
 // 会議を終える。三人の帰り道とシオンの散歩は、時計を止めたまま、ここで最後まで歩かせる。
 adjourn(t){
  const c=t.council;if(c.phase!=='meeting')return '会議は開かれていません';
  c.phase='lord';for(const p of Council.members(t))Folk.cut(t,p);t.settle();return ''
 },
 sleep(t){
  const c=t.council;if(c.phase!=='lord')return 'まだ眠る時間ではありません';
  c.phase='night';for(const p of Council.members(t))if(p.hero===0)Folk.cut(t,p);return ''
 }
};

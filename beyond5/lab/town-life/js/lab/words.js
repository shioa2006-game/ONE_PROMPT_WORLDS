/* 計算の中の符号を、画面に出す日本語にする。 */
const Words=(()=>{
 'use strict';
 let town=null;
 const nameOf=o=>Specs.of[o.k].name,obj=id=>town.board.objects.get(id);
 const who=id=>town.ids.get(id)?.name||'旅人';
 const job=p=>p.kind==='guest'?'旅人（'+({pass:'通りがかり',eat:'食事に立ち寄る',shop:'買い物に来た',stay:'宿に泊まる',stroll:'街を見て歩く'})[p.trip.k]+'）':p.title||Roster.JOBS[p.job].name;
 const FISH={wheat:'麦畑',veg:'野菜畑'};
 // まわりの景観から、場所の呼び名をつける。
 function area(i,j){
  const P=Places.of(town.board),a=Board.key(i,j),m=Places.mood(P,a),f=town.board.floorAt(i,j);
  if(f===4)return '桟橋';if(f===3)return m.water>.5?'川べりのテラス':'広場';
  if(m.water>.5)return Terrain.shore(i)-j<5?'港の水辺':'川辺';
  if(town.board.road(i,j))return '街道';if(m.food>.5&&m.bustle>.5)return '店の並ぶあたり';if(m.flower>.45)return '花の咲くあたり';if(m.tree>.55)return '木かげ';
  return f?'道ばた':'野原'
 }
 // 場所の名前。まわりに何があるかを添えて、同じ種類の物を呼び分ける。
 function place(o){
  const c=Specs.of[o.k];if(!c.seat)return nameOf(o);
  const s=Places.of(town.board).spots.get(o.id+'b');if(!s)return nameOf(o);
  const by=s.by&&obj(s.by);if(by)return nameOf(by)+'の屋外席';
  return area(...s.a[0])+'の'+(o.k==='bench'||o.k==='bench1'?'ベンチ':nameOf(o))
 }
 const cellName=k=>{const a=+k.slice(1);return area(Board.I(a),Board.J(a))};
 const target=q=>q.o&&obj(q.o)?place(obj(q.o)):q.key?.[0]==='c'?cellName(q.key):'';
 // いましていること。
 function doing(p){
  const q=p.plan,on=p.mode==='use';
  if(!q)return p.mode==='leave'?'席を立つところです':'次にすることを考えています';
  const t=target(q),home=q.o&&q.o===p.home,to=(home?'自宅':t)||'街なか';
  if(!on&&q.k!=='idle'){
   const why={sleep:home?'家へ帰るところです':'寝床へ向かっています',eat:home?'家へ食べに帰るところです':to+'へ食べに行くところです',buy:to+'へ買いに行くところです',work:q.use==='in'||q.g==='serve'?t+'へ仕事に向かっています':t+'の仕事で、持ち場へ歩いています',council:'開拓会議へ向かっています',leave:'街を出るところです',talk:who(q.v)+'に話しかけに行くところです',tour:who(q.v)+'のところへ様子を見に行きます',patrol:'夜の見回りをしています',round:'届け物を運んでいます',stroll:'散歩をしています',lord:to+'へ歩いています',home:'家へ帰るところです'}[q.k];
   return why||to+'へ向かっています'
  }
  switch(q.k){
   case 'sleep':return home?'自宅で眠っています':to+'で眠っています';
   case 'camp':return '寝る家がなく、'+to+'で夜を明かしています';
   case 'prepare':return '家で身支度をしています';
   case 'home':return '家でくつろいでいます';
   case 'eat':return (home?'家':to)+'で'+beside(p)+'食事をしています';
   case 'buy':return to+'で食べ物を買っています';
   case 'work':return q.use==='in'?t+'の中で仕事をしています':({gather:p.job==='farmer'||p.job==='miller'?'畑の手入れをしています':'花や木の手入れをしています',chop:'薪を割っています',serve:t+'の客の相手をしています',carry:'荷を運んでいます',net:'網と船の手入れをしています'})[q.g]||(q.o&&['desk','royal'].includes(obj(q.o)?.k)?'帳簿の仕事をしています':t+'の外で作業をしています');
   case 'round':return q.o?to+'へ届け物をしています':'街の手伝いをしています';
   case 'patrol':return 'あたりを見回っています';
   case 'art':return to+'で絵や曲の題材を探しています';
   case 'tour':return who(q.v)+'に声をかけています';
   case 'look':return to+'の様子を見ています';
   case 'shop':return to+'で買い物をしています';
   case 'rest':return to+'で'+(beside(p)||'')+(Folk.chatting(town,p)?'話しています':'休んでいます');
   case 'view':return q.o?to+'を眺めています':to+'で景色を眺めています';
   case 'talk':return who(q.v)+'とおしゃべりしています';
   case 'wait':return to+'でだれかを待っています';
   case 'fish':return to+'で釣りをしています';
   case 'tea':return to+'でお茶を飲んでいます';
   case 'drink':return to+'で一杯やっています';
   case 'visit':return to+'を訪れています';
   case 'stroll':return '散歩の足を止めています';
   case 'council':return '開拓会議に出ています';
   case 'lord':return to+'で、静かな夜を過ごしています';
   case 'stranded':return '街へ渡る道がなく、動けません';
   case 'idle':return 'ひと息ついています'
  }
  return ''
 }
 // 隣に人が座っていれば「だれと」。
 const beside=p=>{const e=Folk.beside(town,p);return e?(e.name||'旅人')+'と'+(Folk.chatting(town,p)?'':'並んで'):''};
 const LIKE=k=>Roster.LIKES[k].name;
 const WHY={fond:'なじみの場所だから',new:'新しくできて気になったから',full:'一番行きたい所がいっぱいだったから',mate:'隣に人がいて、話ができそうだから',near:'近いから',soft:'座り心地がよいから',home:'自分の家だから',nohome:'寝る家がないから',inn:'部屋をとったから',duty:'仕事や役目だから','m:water':'水辺だから','m:flower':'花がきれいだから','m:tree':'木があるから','m:lamp':'灯りがあるから','m:sight':'眺めがよいから'};
 const LWHY={flower:'花が好きだから',quiet:'静かな場所が好きだから',water:'水辺が好きだから',nature:'自然が好きだから',food:'食べることが好きだから',talk:'おしゃべりが好きだから',lively:'にぎやかな場所が好きだから',book:'落ち着いて本を読みたいから',fish:'釣りが好きだから',drink:'お酒が好きだから',novel:'新しいものが好きだから'};
 const why=q=>(q?.why||[]).map(k=>k.startsWith('l:')?LWHY[k.slice(2)]:WHY[k]).filter(Boolean).join('、');
 // これまでの行動の一行。
 const DID={sleep:'眠った',camp:'外で夜を明かした',prepare:'身支度をした',home:'家でくつろいだ',eat:'食事をした',buy:'食べ物を買った',work:'仕事をした',round:'届け物をした',tour:'住民を訪ねた',look:'様子を見て回った',shop:'買い物をした',rest:'休んだ',view:'景色を眺めた',talk:'おしゃべりをした',wait:'人を待った',fish:'釣りをした',tea:'お茶を飲んだ',drink:'お酒を飲んだ',visit:'訪れた',council:'開拓会議に出た',lord:'領主の時間を過ごした',art:'題材を探した',leave:'街を出た',stroll:'散歩をした'};
 const ODD={lost:'使っていた場所がなくなった',gone:'行くつもりの場所がなくなった',moved:'場所が変わったので考え直した',noway:'行く道がなくなった',stranded:'街へ渡る道がなくなった',nohome:'住む家がなくなった',nowork:'仕事場がなくなった',newhome:'新しい家が決まった',newwork:'新しい仕事場が決まった'};
 const line=l=>{const [t,k,o,act,v]=l,s=o?Specs.of[o].name:'';return {time:Clock.text(t),day:Clock.day(t),odd:k!=='do'&&k!=='chat',text:k==='chat'?who(v)+'と言葉を交わした'+(s?`（${s}）`:''):k==='do'?(act==='talk'&&v?who(v)+'と':s?s+'で':'')+(DID[act]||''):(ODD[k]||k)+(s?`（${s}）`:'')}};
 // お気に入りの場所。
 function fond(p){
  const l=[];
  for(const [k,e] of Object.entries(p.fond)){
   let name='',at=null,o=null;const m=/^o?(\d+)[a-z]?$/.exec(k);
   if(m){o=obj(+m[1]);if(!o)continue;name=place(o)+(k[0]==='o'?'のそば':'');at=[o.ci,o.cj]}
   else{const [r,c]=k.slice(1).split(',').map(Number),j=(r>>4)*4+1-10,i=c*4+1-8;let q=null;for(let y=0;y<4&&!q;y++)for(let x=0;x<4&&!q;x++)if(town.board.open(i+x,j+y))q=[i+x,j+y];q||=[i,j];name=area(...q);at=q}
   l.push({name,at,o,n:e[0],day:e[1],kind:e[2],w:Folk.warmth(town,e)})
  }
  return l.sort((a,b)=>b.w-a.w)
 }
 const often=(n,days)=>{if(n<3)return '';const r=n/Math.max(1,days);return r>=.7?'ほぼ毎日':r>=.4?'一日おきくらい':r>=.2?'ときどき':'たまに'};
 return {set town(t){town=t},job,doing,why,line,fond,place,area,target,often,like:LIKE,name:p=>p.name||'旅人',nameOf}
})();

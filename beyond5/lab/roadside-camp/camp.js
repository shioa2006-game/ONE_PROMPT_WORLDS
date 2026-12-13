// 時間、客の行程、予約と会計は一つの保存単位。予約の所有者は人物のみ。
const Camp=(()=>{
 const {key,I,J,seat,tent,near,door,chef,side,pos,area,make,road,permanent,cost,name}=Ground;
 const names=['シオン','エルナ','バルド','ミルカ','テオ','リナ','ユール','オルド'];
 const roles=['若き開拓領主','開拓団の補佐官','ドワーフの大工','猫の料理人','旅の行商人','巡礼の薬草師','旅の楽師','旅の語り部'];
 const bynames=[['リナ','ニナ','メイ','セラ','ロゼ','リズ'],['ユール','モーリ','イオ','ライ','カイ','ジン'],['オルド','グレン','マルコ','サム','ウィル','ニコ']];
 const label=f=>f.nickname||names[f.who];
 const tasks={arrive:'街道を歩いている',leave:'旅を続ける',soup:'スープを受け取りに',wait:'鍋の前で待っている',carry:'スープを運んでいる',sit:'腰を下ろす',eat:'スープを味わっている',rise:'席を立つ',bed:'テントに向かう',sleep:'テントで眠っている',seek:'空きを探している',idle:'ひと休み',work:'仕事中',night:'焚き火を囲む',welcome:'旅人にご挨拶',finish:'仕上げの手入れ',blocked:'通り道を探している'};
 const hour=t=>(6+t/4)%24,day=t=>1+Math.floor(t/96);
 const hh=t=>[Math.floor(hour(t)),Math.floor(t*15)%60].map(x=>String(x).padStart(2,'0')).join(':');
 const line=(s,who,text,important=false)=>{
  s.events.unshift({day:day(s.time),at:hh(s.time),who,text,important});
  s.events.length=Math.min(48,s.events.length);
  s.news={who,text,important,until:s.time+(important?8:5)};
 };
 // 近さと居心地の両方を評価。表示も同じ距離の上限を使う。
 const comfort=(q,taste,h)=>(q.table?25:0)+(q.river?(taste==='river'?105:18):0)+
  (q.flowers?14:0)+(q.fire?18:0)+(q.lamp&&h>=17?25:0);
 const carryLimit=value=>160+value*.5;
 const freshBook=()=>({food:0,stay:0,supply:0,build:0,refund:0});
 function money(s,what,value){
  s.cash+=['supply','build'].includes(what)?-value:value;
  s.today[what]+=value;s.total[what]+=value
 }
 const profit=b=>b.food+b.stay-b.supply;
 function actor(who,id,at){
  return {who,id,at,path:[],progress:0,dir:'down',act:'idle',task:'idle',until:0,seat:0,bed:0}
 }
 function fresh(){
  const b=Ground.initial(),camp=[door(b.find('royal')),key(24,17),key(21,21),chef(b.find('hearth'))];
  const s={v:1,time:8,cash:84,total:freshBook(),today:freshBook(),yesterday:null,
   roster:camp.map((a,i)=>actor(i,i+1,a)),serial:10,
   next:11,wave:0,theo:{visits:0,meals:0,stays:0,memories:[]},events:[],advice:null,
   muted:false,latest:0,lastHint:-100};
  s.roster.forEach((f,i)=>{f.until=10+i*.5;f.act=i?'work':'idle';f.task=i?'work':'idle'});
  s.roster[3].dir='right';
  const world=new World(s,b);
  world.spawn(4,true,17,true,true);
  world.spawn(6,false,32,false,false);
  line(s,3,'豆のスープ、できたよ。街道までいい匂いがするでしょ？');
  return world
 }
 class World{
  constructor(s,b){
   this.s=s;this.b=b;this.undo=[];this.fx=()=>{};
  }
  pack(){return JSON.stringify({...this.s,map:this.b.list(),seq:this.b.seq})}
  static unpack(str){
   const {map,seq,...s}=JSON.parse(str);
   if(s.v!==1||!map?.length||!s.roster?.length||!s.theo||!Number.isFinite(s.time))throw Error('保存形式を確認してください');
   const b=new Ground.Board(map);b.seq=Math.max(seq,b.seq);
   return new World(s,b)
  }
  get fire(){return this.b.find('hearth')}
  reserved(id){return this.s.roster.find(f=>f.seat===id||f.bed===id)}
  hint(who,msg){
   const s=this.s;
   if(s.news?.until>s.time||s.time-s.lastHint<7)return;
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
   const turnoff=Math.max(1,Math.min(46,this.fire.i+(east?-5:5)));
   Object.assign(f,{east,hungry,tired,gate:key(turnoff,j),exit:key(east?47:0,j),
    taste:who===4?'river':['near','table','river','near'][n%4],visitor:true});
   s.roster.push(f);
   this.go(f,f.gate,'arrive');
   if(who===4){
    const t=s.theo;f.visit=++t.visits;t.lastDay=day(s.time);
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
   s.next+=clock>=22||clock<4?7:wave%4===0?3.5:5.5;
   const theo=clock>=13&&day(s.time)>s.theo.lastDay&&!s.roster.some(f=>f.who===4);
   const east=theo||wave%2===0,late=clock>=13&&clock<21;
   this.spawn(theo?4:5+(wave*5+day(s.time))%3,east,east?0:47,theo||wave%4!==1,late&&(wave%3!==0||theo))
  }
  go(f,to,task){
   const route=this.b.routes(f.at).path(to);
   if(!route)return false;
   f.task=task;f.to=to;f.path=route;f.progress=0;f.until=0;
   f.act=route.length?'walk':'idle';return true
  }
  stop(f,task,dt,act='idle'){
   f.task=task;f.path=[];f.progress=0;f.until=this.s.time+dt;f.act=act;f.dir='down'
  }
  move(f,dt){
   if(!f.path.length)return;
   const a=f.path[0];f.progress+=dt*20/this.b.weight(a);
   f.dir=I(a)>I(f.at)?'right':I(a)<I(f.at)?'left':J(a)>J(f.at)?'down':'up';
   if(f.progress>=1){f.at=f.path.shift();f.progress=0}
  }
  position(f){
   const a=pos(f.at);
   if(f.who===0&&this.s.time<10&&f.at===door(this.b.find('royal'))){
    const p=this.b.find('royal'),r=Math.min(1,(this.s.time-8)/1.3);
    return {x:a.x+(p.x-a.x)*(1-r)*.43,y:a.y+(p.y-a.y)*(1-r)*.43}
   }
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
   const paths=b.routes(from),choices=[];
   for(const p of b.objects.values()){
    if(!seat(p.k)||this.reserved(p.id))continue;
    const a=b.seatPoint(p,from);
    if(a===undefined)continue;
    const dist=paths.dist[a],q=b.scenery(p);
    const value=comfort(q,f.taste,hour(s.time));
    if(dist>carryLimit(value))continue;
    choices.push({p,a,score:value-dist*(f.taste==='near'?1.45:.84)})
   }
   return choices.sort((a,b)=>b.score-a.score)
  }
  meal(f){
   const fire=this.fire,b=this.b,d=door(fire);
   if(!f.bowl){
    const sign=b.list().some(p=>p.k==='guide'&&Math.abs(p.j-23.5)<=3);
    if(!(b.routes(f.at).dist[d] <=(sign?255:160)))return false
   }
   const opt=this.seatOptions(f)[0];if(!opt)return false;
   f.seat=opt.p.id;f.approach=opt.a;
   if(f.bowl)return this.go(f,opt.a,'carry');
   return this.go(f,d,'soup')
  }
  serve(f){
   const s=this.s,cook=s.roster[3];
   if(cook.at!==chef(this.fire)||cook.path.length||s.serving>s.time){
    if(!f.waitStart)f.waitStart=s.time;
    if(s.time-f.waitStart>12){f.seat=0;this.depart(f);return}
    this.stop(f,'wait',.3);return
   }
   f.waitStart=0;s.serving=s.time+1.25;
   this.stop(cook,'work',1.25,'serve');cook.dir=this.fire.r%2?'left':'right';f.bowl=true;
   this.stop(f,'receive',.85);f.dir=this.fire.r%2?'right':'left';
   if(f.who===4&&s.theo.meals) line(s,3,'テオ、いつものだね。今日は豆を多めにしたよ。')
  }
  payFood(f){
   if(f.paid)return;
   const s=this.s,p=this.b.objects.get(f.seat);
   f.paid=true;f.bowl=false;
   money(s,'food',8);money(s,'supply',3);
   const q=this.b.scenery(p);
   f.place=q.river?'川辺':q.table?'食卓':q.fire?'焚き火のそば':q.flowers?'花のそば':'街道沿い';
   this.stop(f,'eat',6.4,'eat');this.fx('food',f);
   if(s.total.food===8)line(s,1,'最初の一杯！　銀貨8枚、豆と野菜の分を引いて5枚の黒字よ。');
   if(f.who===4){
    const t=s.theo;t.meals++;t.lastSeat=p.id;
    if(!t.favorite||f.place==='川辺')t.favorite=f.place;
    f.words=f.place==='川辺'?'水の音を聞きながら食べると、旅の疲れもほどけるね。':'ああ、豆がほろほろだ。もうひと晩ここにいたいな。';
    this.memory(f,'豆のスープを味わった。'+f.place+'の'+name(p.k)+'でひと休み。');
    this.ask(f)
   }
  }
  guest(f){
   const s=this.s,b=this.b;
   switch(f.task){
    case 'arrive':
     if(f.who===4&&f.visit===1)f.greeting=s.time+2.6;
     f.limit=s.time+(f.who===4?10:4);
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
   s.advice={day:day(s.time),at:hh(s.time),read:false,first,
    text:'僕はずっと、荷をほどいて自分の店を開ける場所を探していたんだ。シオンさん、僕もここで暮らしてみていいかな？'};
   line(s,4,'シオンさん、ここで暮らすこと、相談してもいいかな？',true);
   this.fx('wish',f)
  }
  visit(f){
   const s=this.s;
   if(f.hungry&&!f.paid&&this.meal(f))return;
   if(f.hungry&&!f.paid&&s.time<f.limit){
    this.stop(f,'seek',.7);return
   }
   if(f.hungry&&!f.paid){
    s.missed=(s.missed||0)+1;
    const seats=this.b.list().filter(p=>seat(p.k));
    const note=!this.b.reach(door(this.fire))||!this.b.reach(chef(this.fire))?'ミルカの鍋の前、通れるかしら。お客さんが困っていたわ。':
     this.seatOptions(f).length?'鍋が遠いみたい。街道の道しるべが役立ちそう。':
     seats.length&&seats.every(p=>this.reserved(p.id))?'ちょうど満席だったの。次の人も、一緒に食べられたらいいわね。':
     '座れる場所を探していたわ。鍋から席まで、歩いて行けるかしら。';
    this.hint(1,note)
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
   this.fx('stay',f);
   if(s.total.stay===16)line(s,1,'客用テントに灯りがついたわ。今夜から、ここも小さな宿ね。',true);
  }
  wake(f){
   const s=this.s;
   if(day(s.time)===f.checkDay){
    // 中途で寝床がなくなった。今夜の売上を取り消し、宿泊経験にも数えない。
    money(s,'stay',-16);
    line(s,1,'夜のうちにお部屋を空けてもらったので、宿代16枚をお返ししました。')
   }else if(f.who===4){
    s.theo.stays++;this.memory(f,'客用テントに泊まり、朝を迎えた。');this.ask(f)
   }
   f.bed=0;this.depart(f)
  }
  recover(f){
   f.seat=0;f.bed=0;f.waitStart=0;
   if(!f.visitor){this.stop(f,'idle',.1);return}
   if(!f.paid&&f.hungry&&f.task!=='bed'&&f.task!=='sleep'){
    f.limit=this.s.time+3;this.visit(f)
   }else this.depart(f)
  }
  staff(f){
   const s=this.s,b=this.b,h=hour(s.time),fire=this.fire;
   if(f.task==='errand'&&f.who!==3){
    this.stop(f,f.job,4+f.id%3,f.job==='finish'||f.job==='work'?'work':f.job==='welcome'?'greet':'idle');
    if(f.job==='night'){
     f.dir=pos(f.at).x<fire.x?'right':'left';
     if(!s.firstFire&&s.roster.slice(0,3).every(z=>z.task==='night')&&s.news?.until<s.time){
      s.firstFire=true;line(s,0,'この火を囲んだこと、いつか町ができても覚えていよう。')
     }
    }
    return
   }

   let dest,job='work';
   f.turn=(f.turn||0)+1;
   if(f.who===3){
    dest=chef(fire);
    if(dest===f.at){
     this.stop(f,'work',1,'work');f.dir=fire.r%2?'left':'right';return
    }
   }else if(h>=20||h<5){
    job='night';
    const ring=[side(fire,2),side(fire,3),key(fire.i-1,fire.j-1)];
    const occupied=a=>s.roster.some(z=>z!==f&&(z.at===a||z.path.length&&z.to===a));
    dest=[ring[f.who],...ring,...area(fire).flatMap(Ground.adj)].find(a=>
     b.reach(a)&&a!==chef(fire)&&a!==door(fire)&&!occupied(a));
   }else if(f.who===0){
    job='welcome';
    const visits=[door(b.find('royal')),side(b.find('desk'),0),side(b.find('wagon'),1),side(fire,2)];
    dest=f.turn%2?key(fire.i+1,23):visits[(f.turn/2)%4]
   }else if(f.who===1){
    const desk=b.find('desk');
    dest=f.turn%3?side(desk,1):side(desk,0)
   }else{
    const p=b.objects.get(s.latest);
    if(p&&p.id!==f.finished){
     f.finished=p.id;job='finish';
     dest=area(p).flatMap(Ground.adj).find(a=>b.reach(a)&&a!==door(p))
    }else dest=side(b.find('wagon'),f.turn%2?0:3)
   }
   if(dest===undefined||!b.open(dest)||!this.go(f,dest,'errand')){
    this.stop(f,'idle',2);return
   }
   f.job=job
  }
  tick(dt){
   const s=this.s,before=day(s.time);s.time+=dt;
   if(day(s.time)!==before){
    s.yesterday=s.today;s.today=freshBook();
    const m=profit(s.yesterday);
    line(s,1,m?'昨日の商いは、仕入れを引いて銀貨'+m+'枚。今日はどんな人が来るかしら。':'朝露がきれい。鍋から席まで、通れるか見てみましょう。')
   }
   this.traffic();
   for(const f of s.roster){
    if(f.greeting&&s.time>=f.greeting){
     line(s,4,'峠を越えてきたんだ。いい匂いがするね。');delete f.greeting
    }
    if(f.path.length){this.move(f,dt);continue}
    if(f.until>s.time)continue;
    if(f.visitor)this.guest(f);else this.staff(f)
   }
   s.roster=s.roster.filter(f=>!f.done)
  }
  // 建築履歴には物件の前後と支払差額だけを記録。過ぎた時間・商いは巻き戻さない。
  check(p,old){
   const b=this.b,error=b.check(p,old);
   if(error)return error;
   if(!old&&cost(p.k)>this.s.cash&&!(p.k==='path'&&b.obj(key(p.i,p.j))))return '銀貨が足りません';
   if(p.k!=='path'){
    const cells=area(p);
    if(this.s.roster.some(f=>cells.includes(f.at)||cells.includes(f.path[0])))return '人が通っています';
    const connected=b.preview(p,old);
    if(this.s.roster.some(f=>!connected(f.at)))return '人の帰り道がなくなります';
    if(old&&this.s.cash<16){
     const f=this.reserved(old.id);
     if(f?.task==='sleep'&&f.checkDay===day(this.s.time)&&(p.i!==old.i||p.j!==old.j||p.r!==old.r))
      return '宿代16枚を返せません。朝の出発をお待ちください'
    }
   }
   return ''
  }
  apply(before,after,delta,save=true){
   const b=this.b,s=this.s;
   if(s.cash<delta)return '銀貨が足りません';
   if(before.some(p=>b.objects.get(p.id)!==p))return '選び直してください';
   const changing=new Set(before.filter(p=>!after.some(q=>q.id===p.id&&q.i===p.i&&q.j===p.j&&q.r===p.r)).map(p=>p.id));
   const sleeping=s.roster.filter(f=>f.task==='sleep'&&changing.has(f.bed)&&f.checkDay===day(s.time));
   if(s.cash-delta<sleeping.length*16)return '宿代16枚を返せません。朝の出発をお待ちください';
   if(after.some(p=>p.k!=='path'&&s.roster.some(f=>area(p).includes(f.at)||area(p).includes(f.path[0]))))return '人が通っています';
   const old=b.list();
   before.forEach(p=>b.take(p));after.forEach(p=>b.put(p));
   // 人がいる最後の出口だけは残す。空き物件の封鎖は許可する。
   if(after.some(p=>p.k!=='path')&&s.roster.some(f=>!b.reach(f.at))){
    b.reset(old);return '人の帰り道がなくなります'
   }
   if(delta)money(s,delta>0?'build':'refund',Math.abs(delta));
   if(save){
    this.undo.push({before,after,delta});
    if(this.undo.length>64)this.undo.shift()
   }
   if(after.length&&after[0].k!=='path')s.latest=after[0].id;
   const movedFire=before.some(p=>p.k==='hearth');
   for(const f of s.roster){
    const p=b.objects.get(f.seat),sleep=b.objects.get(f.bed);
    if((f.seat&&(changing.has(f.seat)||!p||!b.reach(f.approach)||(!f.bowl&&!f.paid&&
        (movedFire||!b.reach(chef(this.fire))||!b.reach(door(this.fire))))))||
       (f.bed&&(changing.has(f.bed)||!sleep||!b.reach(door(sleep))))){
     if(f.task==='sleep')this.wake(f);else this.recover(f);
     continue
    }
    if(!f.visitor&&(movedFire||before.some(p=>permanent(p.k)))){
     this.stop(f,'idle',.05);continue
    }
    if(f.path.length){
     const path=b.routes(f.at).path(f.to);
     if(!path){this.recover(f);continue}
     if(path[0]!==f.path[0])f.progress=0;
     f.path=path
    }
   }
   return ''
  }
  put(p,old){
   if(old?.k==='path'&&(old.i!==p.i||old.j!==p.j))return '小道は敷き直してください';
   const error=this.check(p,old);if(error)return error;
   const was=old||(p.k==='path'&&this.b.paths.get(key(p.i,p.j)));
   if(was&&p.k==='path'&&p.s===was.s)return '';
   p.id=was?was.id:0;p.paid=was?was.paid:cost(p.k);
   return this.apply(was?[was]:[],[p],was?0:p.paid)
  }
  remove(p){
   if(permanent(p.k))return '開拓団の道具は移動できます';
   return this.apply([p],[],-p.paid)
  }
  back(){
   const u=this.undo.at(-1);if(!u)return '戻せる編集がありません';
   const error=this.apply(u.after,u.before,-u.delta,false);
   if(!error)this.undo.pop();return error
  }
  info(p){
   const b=this.b,f=this.reserved(p.id);
   if(f)return (f.task==='sleep'?'宿泊中':f.task==='eat'?'食事中':'予約中')+'　'+label(f);
   if(seat(p.k)){
    const d=door(this.fire),a=b.seatPoint(p,d);
    if(!b.reach(chef(this.fire)))return '料理人の立つ場所が塞がれています';
    if(a===undefined||!b.reach(d))return '鍋から席の脇まで通れません';
    const q=b.scenery(p);
    if(b.routes(d).dist[a]>carryLimit(comfort(q,'river',hour(this.s.time))))return '鍋から遠すぎます。近道があると運べます';
    return '空席　'+[q.river?'川辺':'',q.fire?'火のそば':'',q.table?'卓のそば':'',q.flowers?'緑と花':'',q.lamp?'灯り':''].filter(Boolean).join('・')
   }
   if(tent(p.k)){
    if(!b.reach(door(p)))return '入口までの道が塞がれています';
    if(p.k!=='guest')return '入口まで歩けます';
    if(Math.min(...[23,24].map(j=>b.routes(key(I(door(p)),j)).dist[door(p)]))>=235)return '街道から遠く、寄り道が長くなります';
    return '空室　街道から歩けます'
   }
   if(p.k==='hearth')return !b.reach(chef(p))?'料理人の立つ場所が塞がれています':!b.reach(door(p))?'受け渡し口まで通れません':'豆のスープ　銀貨8枚';
   if(p.k==='guide')return Math.abs(p.j-23.5)<=3?'街道から見えます':'街道から遠く、見えません';
   return Ground.specs[p.k][4]
  }
 }
 function status(f){
  if(f.task==='work')return ['地図を広げる','帳簿をつけている','材木を削っている',f.act==='serve'?'スープを手渡す':'鍋をかき混ぜる'][f.who];
  if(f.task==='errand'&&f.job==='night')return '焚き火へ戻る';
  if(f.task==='errand'&&f.job==='finish')return '新しい道具の仕上げに';
  if(f.task==='errand')return ['仲間の様子を見に','机に向かっている','仕事場に向かう','鍋に向かう'][f.who];
  return tasks[f.task]||'スープを受け取る'
 }
 return {fresh,World,hour,day,hh,profit,names,roles,status,label}
})();

// 表示から独立した、駅と走行の共通ルール。編成配列は画面の左から右へ並ぶ。
const LT = (() => {
  const data = {
    engine:['暁の機関車','#ffdf84',1.45,14,'暁の火で単体を撃つ。旅の途中で成長'],
    bolt:['輝弓車','#ffce69',0.95,17,'光の矢で単体を速射'],
    frost:['氷晶車','#8eefff',2.45,15,'最大3体を凍らせ、主以外を0.7秒遅延'],
    arc:['雷雲車','#ceacff',2.25,17,'稲妻が最大4体を伝う'],
    flare:['火鳥車','#ff9473',3.2,35,'炎の翼で最大3体を焼く'],
    sun:['陽鏡車','#fff193',3.8,99,'装甲を貫く単体光線'],
    dynamo:['魔導炉','#64ffdf',4.8,100,'左右の実働車を追加で1回作動'],
    lens:['星眼車','#f7a2ed',0,70,'右隣の実働車か魔導炉の出力＋70%'],
    bell:['共鳴鐘','#f5b7fe',0,55,'右隣の作動を聞き、左隣の実働車を出力55%で作動'],
    repair:['工房車','#98f5ac',7,4,'損傷した車体を修復'],
    ward:['結界車','#75cfff',7,5,'防壁を張る（上限80）'],
    mint:['金庫車','#ffce73',15,1,'金貨を鋳造。端数は次の駅へ持ち越す'],
    coach:['灯客車','#ffb477',0,30,'左右の実働車か魔導炉の出力＋30%']
  };
  const types = {};
  for(const [k,[name,color,cd,pow,desc]] of Object.entries(data)){
    types[k]={k,name,color,cd,pow,desc,active:cd>0&&k!=='dynamo',attack:['engine','bolt','frost','arc','flare','sun'].includes(k)};
  }
  const stages = [
    ['灯台湖','薄暮の湖畔','夜の群れ','大陸に残った最後の朝を、東の灯台まで。この列車が最後の便です。'],
    ['風車の里','風渡る丘','素早い夜羽','一番後ろの窓で、子供たちが空の色を写しています。朝の色は、どんな色？'],
    ['雲の桟橋','浮島航路','装甲を持つ甲殻','雲の上にも、朝を待つ駅がありました。陽鏡車の設計図が届いています。'],
    ['楓の関','錦の峡谷','峡谷の主','線路に大きな影。車掌の私にも、汽笛を鳴らすくらいはできますよ。'],
    ['玻璃の市','砂の王墓','砂嵐と大群','砂に埋もれた駅で、不思議な鐘を見つけました。隣の音に応えるんです。'],
    ['深藍港','水上回廊','硬い甲殻の群れ','車輪に跳ねたしずくが、黄金に光っています。火種が育っているみたい。'],
    ['月詠の森','魔女の樹海','樹海の主','一駅ごとに小さな灯が集まって、もう両手では抱えきれません。'],
    ['白夜峠','極光の峠','吹雪と夜羽の大群','車内で誰かが歌いはじめました。一両、また一両と声が重なります。'],
    ['星見台','銀河鉄橋','流星雨と精鋭','地図はここで終わり。見えますか、あの古い線路の先の光。'],
    ['夜の果て','日蝕の門','黒い嵐と永夜の王','次は終点、曙の灯台。全員の灯をボイラーへ。機関士さん、お願いします。'],
    ['曙の灯台']
  ];
  const num=(n)=>Math.round(n*10)/10;
  function random(seed){
    let x=seed>>>0;
    return ()=>{ x=(Math.imul(x,1664525)+1013904223)>>>0; return x/4294967296; };
  }
  function deal(s){
    const r=random(s.seed+s.stage*4639+(s.deals++)*3011);
    const pick=arr=>arr[Math.floor(r()*arr.length)];
    const atk=['bolt','frost','arc','flare'], util=['ward','repair','dynamo','lens','coach','mint'];
    if(s.stage>=2) atk.push('sun');
    if(s.stage>=4) util.push('bell');
    let options=[];
    if(!s.stage && s.deals===1) options=[['arc','dynamo'],['lens','ward'],['repair','flare']];
    else {
      const a=s.deals===1&&s.stage===2?'sun':pick(atk);
      const b=s.deals===1&&s.stage===4?'bell':pick(util);
      const c=pick(atk.filter(x=>x!==a));
      options=[[a,b],[pick(util.filter(x=>x!==b)),c]];
      const d=pick(['ward','repair','dynamo','lens','coach',...(s.stage>=4?['bell']:[])].filter(x=>x!==b));
      options.push(r()<0.27 ? [c,pick(atk.filter(x=>x!==c))] : [d,pick(['ward','repair','dynamo','mint','bolt'].filter(x=>x!==d))]);
      if(s.stage===0) options[2]=['bolt','dynamo'];
      options=options.map(x=>r()<0.5?x.reverse():x);
    }
    s.shop=options.map((cars,i)=>{
      const n=cars.filter(t=>types[t].attack||t==='dynamo').length;
      const rare=cars.includes('sun')||cars.includes('bell');
      return {cars,lv:1,cost:5+n+(rare?1:0),heat:4+n,id:i};
    });
  }
  function start(seed){
    const s={stage:0,seed,deals:0,hp:130,max:130,gold:12,heat:0,pairs:[{cars:['coach','bolt'],lv:1}],kills:0,links:0,history:[],rescues:0};
    deal(s);return s;
  }
  function lineup(s){
    const list=s.pairs.flatMap(({cars,lv})=>cars.map(k=>({...types[k],lv})));
    list.push({...types.engine,lv:1+Math.floor(s.stage/4)});
    list.forEach((a,i)=>{
      a.i=i; a.mul=1; a.links=[];
      a.power=a.pow*(1+(a.lv-1)*(a.cd?0.55:0.35));
    });
    for(const a of list){
      const i=a.i;
      const connect=(j,label)=>{a.links.push({i,j,label});};
      for(let j of [i-1,i+1]){
        const b=list[j];
        if(!b) continue;
        if((a.k==='lens'&&j>i||a.k==='coach')&&b.cd){
          b.mul+=a.power/100;
          connect(j,'出力+'+num(a.power)+'%');
        }
        if(a.k==='dynamo'&&b.active) connect(j,'追加作動');
      }
      if(a.k==='bell'&&list[i-1]?.active&&list[i+1]?.cd){
        connect(i-1,'追奏 '+num(a.power)+'%');
      }
    }
    return list;
  }
  function detail(a){
    if(a.cd===0) return a.desc.replace(String(a.pow)+'%',num(a.power)+'%');
    const unit=a.attack?'威力':a.k==='ward'?'防壁+':a.k==='repair'?'修復+':a.k==='mint'?'金貨+':'出力';
    const power=a.power*(a.mul||1);
    return a.desc+'。'+a.cd+'秒ごとに'+unit+(a.attack?Math.round(power):num(power))+(a.k==='dynamo'?'%':'');
  }
  function plan(s,op){
    const {kind,index,pos,flip}=op;
    const pairs=s.pairs.slice();
    let cost=0,heat=0,hp=s.hp,err='';
    if(kind==='buy'||kind==='move'){
      const p=kind==='buy'?s.shop[index]:pairs.splice(index,1)[0];
      if(!p||pos<0||pos>pairs.length||!Number.isInteger(pos))return {err:'位置を選んでください'};
      if(kind==='buy'){cost=p.cost;heat=p.heat;}
      else{heat=1;if(index===pos&&!flip)err='反転するか位置を変更';}
      pairs.splice(pos,0,{cars:flip?p.cars.slice().reverse():p.cars,lv:p.lv});
    }else if(kind==='up'){
      const p=pairs[index];
      if(p.lv>=3)err='改造済み';
      pairs[index]={...p,lv:p.lv+1};cost=4+p.lv;heat=3;
    }else if(kind==='reroll'){
      cost=1;heat=1;
    }else if(kind==='heal'){
      if(hp>=s.max)err='耐久は満タン';
      hp=Math.min(s.max,hp+42);cost=3;heat=2;
    }else return {err:'操作を選択'};
    if(cost>s.gold+1e-6)err='金貨が足りません';
    const next={...s,pairs,hp,gold:s.gold-cost,heat:Math.min(10,s.heat+heat)};
    return {cost,heat,err,next,auto:next.heat===10};
  }
  function apply(s,op){
    const p=plan(s,op);
    if(p.err||s.heat>=10)return false;
    Object.assign(s,p.next);
    if(op.kind==='buy')s.shop=s.shop.map((o,i)=>i===op.index?null:o);
    if(op.kind==='reroll')deal(s);
    return true;
  }
  const creatures={
    bat:['夜羽',0.68,6,4.6],eye:['魔眼',1,9,6.6],shell:['甲殻',1.65,13,8.6],
    ray:['星喰い',2.25,16,9],king:['夜の主',1,24,6.8]
  };
  function waves(s){
    const n=s.stage,r=random(s.seed+99*n);
    let out=[],id=0;
    for(let w=0;w<9;w++){
      const horde=[1,4,7].includes(n);
      const swarm=(w===3||w===7||horde&&w%2===0);
      const boss=[3,6,9].includes(n)&&w===8;
      let count=Math.floor(3.5+n*0.83+(w%3)*0.65)+(swarm?2:0);
      if(boss) count=n===9?4:2;
      for(let j=0;j<count;j++){
        const p=r();
        let k=boss&&j===0?'king':swarm&&j%3!==2?'bat':(n>=2&&p<(n===5?0.46:0.21))?'shell':n>=3&&p>0.83?'ray':p<0.55?'bat':'eye';
        const [name,m,d,cd]=creatures[k];
        const hp=k==='king'?[0,0,0,1100,0,0,2500,0,0,6000][n]:Math.round((46+n*12.4)*m*(0.9+0.2*r()));
        const period=cd*0.87+0.4*r();
        const time=2+w*5.9+j*0.115;
        out.push({time,ready:time+.88,w,k,id:id++,hp,max:hp,cd:period,wait:period+0.18*j,d:d+Math.floor(n/2),name,armor:k==='shell'?8:0});
      }
    }
    return out;
  }
  function run(s,emit=()=>{}){
    const queue=waves(s);
    const cars=lineup(s);
    cars.forEach(a=>Object.assign(a,{wait:0.45+(cars.length-1-a.i)*0.09,value:0,uses:0,extra:0,shatter:0}));
    const spare=10-s.heat;
    const b={cars,spare,hp:s.hp,gold:s.gold,shield:spare*5,t:0,enemies:[],target:null,kills:0,links:0,taken:0,blocked:0,healed:0,earned:0,done:'',wave:0,whistle:0,boost:0,auto:true,weather:[4,7,8,9].includes(s.stage),impacts:[],pending:[]};
    const blast=()=>{
      if(b.whistle<100||b.done)return;
      b.whistle=0;b.boost=6;emit('boost',{});
    };
    b.blast=blast;
    function hurt(amount,enemy){
      const block=Math.min(b.shield,amount);
      b.blocked+=block;b.shield-=block; b.hp=Math.max(0,b.hp-amount+block); b.taken+=amount-block;
      emit('hurt',{amount:amount-block,block,enemy});
      if(b.hp<=0)b.done='fail';
    }
    // 先頭の一体が射程に入るまでは、飛来中の姿を見せてから一斉射撃する。
    const visible=e=>e.hp>0&&b.t>=e.ready;
    function trigger(a,strength=1,source=null){
      const i=a.i,m=a.power*a.mul*strength;
      if(a.attack){
        const n={arc:4,frost:3,flare:3}[a.k]||1;
        if(!b.enemies.some(visible))return false;
        const targets=b.enemies.filter(e=>e.hp>0&&b.t>=e.ready-.45).sort((e,f)=>{
          if(e.id===b.target)return -1;
          if(f.id===b.target)return 1;
          return a.k==='sun'?f.hp-e.hp:e.wait-f.wait;
        }).slice(0,n);
        for(let j=0;j<targets.length;j++){
          const e=targets[j];
          const shatter=e.ice>b.t&&a.k==='flare';
          if(a.k==='frost')e.ice=b.t+3;
          if(shatter){e.ice=0;b.links++;a.shatter++;}
          const d=Math.min(e.hp,Math.max(1,Math.round(m*(shatter?1.8:1))-(a.k==='sun'?0:e.armor)));
          e.hp-=d;a.value+=d;
          const slow=a.k==='frost'&&e.k!=='king'?0.7:0;
          e.wait+=slow;
          const delay=0.20+(a.k==='arc'?0.085*j:0);
          // 先に放った連鎖の途中で追撃が届く場合も、致命打は最後に描画する。
          e.hitAt=Math.max(b.t+delay,(e.hitAt||0)+1/60);
          const hit={at:e.hitAt,a,e,d,fatal:e.hp<=0,slow,shatter,prev:a.k==='arc'&&j?targets[j-1]:null};
          b.impacts.push(hit);emit('fire',hit);
        }
      }else if(a.k==='dynamo'){
        for(const {j} of a.links) pulse(a,cars[j],m/100);
        if(!a.links.length&&!(cars[i-1]?.k==='bell'&&cars[i-1].links.length))return false;
      }else{
        let gain=m;
        if(a.k==='repair'){
          gain=Math.min(m,s.max-b.hp);b.hp+=gain;b.healed+=gain;
        }else if(a.k==='ward'){gain=Math.min(gain,80-b.shield);b.shield+=gain;}
        else if(a.k==='mint'){b.earned+=gain;b.gold+=gain;}
        a.value+=gain;
        emit('utility',{a,gain});
      }
      a.uses++;
      if(source){
        a.extra++;b.links++;source.value++;
        if(!b.notice||b.t>b.notice.until)b.notice={until:b.t+2.3,text:source.name+' → '+a.name+(source.k==='bell'?'　追奏':'　追加作動')};
      }
      for(const j of [i-1,i+1]){
        const l=cars[j];
        if(l?.links.some(o=>o.j===i)&&(l.k==='lens'||l.k==='coach')){
          l.value++;b.links++;emit('amp',{a:l,to:a});
        }
      }
      const bell=cars[i-1];
      if(bell?.k==='bell'&&bell.links.length) pulse(bell,cars[i-2],bell.power/100);
      return true;
    }
    function pulse(from,to,mul){
      b.pending.push({at:b.t+0.33,from,to,mul});emit('pulse',{a:from,to});
    }
    let nextStorm=13;
    b.step=dt=>{
      if(b.done)return;
      b.t+=dt;
      while(queue.length&&queue[0].time<=b.t){
        const e=queue.shift();b.enemies.push(e);b.wave=e.w+1;
        emit('spawn',{e});
      }
      if(b.weather&&b.t>=nextStorm&&nextStorm<=50){
        nextStorm+=12;hurt(10+s.stage*2,null);
        if(b.done)return;
      }
      if(b.weather)b.stormIn=nextStorm<=50?nextStorm-b.t:Infinity;
      for(let j=b.impacts.length-1;j>=0;j--){
        const h=b.impacts[j];
        if(h.at>b.t)continue;
        b.impacts.splice(j,1);emit('hit',h);
        if(h.fatal){b.kills++;b.enemies=b.enemies.filter(e=>e!==h.e);if(h.e.id===b.target)b.target=null;}
      }
      if(!b.enemies.length&&!queue.length){if(!b.done)b.done='win';return;}
      b.whistle=Math.min(100,b.whistle+dt*5.3);
      if(b.auto&&b.whistle>=100&&b.enemies.some(visible))blast();
      b.boost=Math.max(0,b.boost-dt);
      for(const e of b.enemies){
        if(!visible(e))continue;
        e.wait-=dt;
        if(e.wait<=0){e.wait+=e.cd;hurt(e.d,e);if(b.done)return;}
      }
      for(let j=b.pending.length-1;j>=0;j--){
        const p=b.pending[j];
        if(p.at<=b.t){b.pending.splice(j,1);trigger(p.to,p.mul,p.from);}
      }
      const rate=(1+spare*0.03)*(b.boost?1.8:1);
      for(const a of cars){
        if(!a.cd)continue;
        a.wait-=dt*rate;
        if(a.wait<=0){
          if(a.k==='dynamo'&&a.links.length&&a.links.every(({j})=>cars[j].attack)&&!b.enemies.some(visible))continue;
          if(trigger(a))a.wait=a.cd;
        }
      }
    };
    return b;
  }
  function arrive(s,b){
    s.kills+=b.kills;s.links+=b.links;
    const income=6+Math.floor(s.stage/3);
    s.gold=b.gold+income;s.hp=Math.min(s.max,b.hp+18);
    s.last={income,earned:b.earned,kills:b.kills,links:b.links,taken:b.taken,blocked:b.blocked,healed:b.healed,
      cars:b.cars.map(({k,value,extra,uses,shatter})=>({k,value,extra,uses,shatter}))};
    s.history.push({kills:b.kills,links:b.links,hp:b.hp});
    s.stage++;s.heat=0;s.deals=0;
    if(s.stage<10)deal(s);
  }
  return {types,start,deal,plan,apply,run,lineup,arrive,stages,detail,num,waves};
})();
if(typeof module!=='undefined') module.exports=LT;

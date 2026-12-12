// 盤面と運行記録。描画の時刻や端末の乱数に依存せず、同じ手なら同じ結果になる。
const Rail = (() => {
  'use strict';
  const W=9, H=5, N=W*H, colors=['炎','水','葉','雷','月'];
  const chapters=['風の浮島','茜の丘陵','宵の樹海','氷鏡山脈','天球都市','朝焼けの海'];
  const upgrades=['星鯨の汽笛','出発時に星釜を設置','汽笛の充填が 45 → 40 個に','出発時の星釜が大星釜に','星釜を1つ追加・連鎖で＋10 km','汽笛の充填が 40 → 34 個に'];
  // 駅名、距離、石炭、星便、氷、駅で出会う人からの便り
  const legs=[
    ['風待ちの駅',50,12,0,0,'雲の下から、ちいさな鯨が顔を出した。汽笛に返事をしてる！'],
    ['水車の町',84,15,0,0,'この子の群れは、夜の向こうへ渡ったのね。空を走れる汽車なら、追いつけるかも。'],
    ['白亜の空城',111,16,0,0,'お城の屋根より高いところで、金色の葉っぱが舞っている。次は風車の国だ。'],
    ['木の実市場',98,16,1,0,'届けた手紙を、木の実屋のおばあさんが宝物のように抱きしめた。'],
    ['風車の丘',122,17,2,0,'風車の羽根が一斉にこっちを向いた。星鯨の通り道にだけ吹く風があるらしい。'],
    ['夕映えの門',149,18,2,0,'水平線が真っ赤に染まる。森の郵便屋が、小さな月をひとつくれた。'],
    ['燐光の森',108,17,0,0,'きのこの傘の下に、きのこの家。眠っていた灯りが、汽笛でぽっと目を覚ます。'],
    ['蛍石の泉',114,18,2,0,'「月のかけらが、ここまで飛んできたよ」泉の底から声がした。'],
    ['夜露の大樹',138,19,3,0,'樹のてっぺんに初雪が降る。ちいさな鯨が、くしゃみをひとつ。'],
    ['氷柱の港',139,18,0,7,'氷の下に星がたくさん。ここは昔、夜空だったのかもしれない。'],
    ['薄明の氷河',159,19,1,10,'乗客がマフラーを編んでくれた。鯨のしっぽにぴったりだ。'],
    ['光の峠',182,20,2,12,'天の川に橋がかかった。向こうに見えるのは、時計じかけの街。'],
    ['星読み横丁',207,19,0,0,'街の誰もが望遠鏡を持っている。けれど、鯨をこんなに近くで見るのは初めてだって。'],
    ['月環劇場',232,20,3,4,'ずっと昔の鯨の歌を聴いた。窓の外で、ちいさな尾が拍子をとる。'],
    ['天球の時計塔',257,21,2,9,'大時計の長針が空を指す。もうすぐ、星鯨たちの目覚める時間。'],
    ['雲海信号所',256,20,2,6,'雲の合間に金色のひれ！　あの子にも、見えたみたい。'],
    ['朝星の灯台',288,21,3,10,'最後の灯りをともした。空の向こうから、懐かしい声がいくつも重なる。'],
    ['鯨の渡り場',325,22,4,12,'雲をぬけた。そのとき、空が歌いはじめた。']
  ].map(([name,goal,moves,mail,ice,line],i)=>({name,goal,moves,mail,ice,line,world:Math.floor(i/3)}));
  // 車両ごとの発動条件と、三段階の改造で変わる値
  const cars={
    forge:['熔鉱車',0,[9,8,7],l=>'炎で ＋'+(6+l*2)+' km'],
    tide:['水族館車',1,[13,11,9],()=>'水で 手数＋1'],
    rose:['薔薇温室車',2,[10,9,8],l=>'葉で '+(4+l)+'個を葉に'],
    volt:['蓄電車',3,[10,9,8],l=>'雷で '+(l===2?'大':'')+'星釜を作る'],
    star:['天文台車',4,[10,9,8],l=>'月で 大星釜'+(l===2?'＋1手':'を作る')],
    cafe:['食堂車',5,[26,23,20],()=>'全色で 手数＋1'],
    post:['郵便車',6,[3,3,2],l=>'5個消し以上で ＋'+(l===1?12:9)+' km'],
    bell:['鐘楼車',7,[3,3,2],l=>'星釜で ＋'+(l===1?14:10)+' km'],
    moon:['夢見寝台車',4,[11,9,8],()=>'月で 汽笛を満たす'],
    kite:['飛行艇車',8,[4,3,2],()=>'2〜3個消しで ＋1手']
  };
  const carKeys=Object.keys(cars);
  const carInfo=(id,l=0)=>({name:cars[id][0],color:cars[id][1],need:cars[id][2][l],text:cars[id][3](l)});
  const near=Array.from({length:N},(_,i)=>[i-W,i+W,i%W?i-1:-1,i%W<W-1?i+1:-1].filter(j=>j>=0&&j<N));
  const cap=s=>s.stage>=15?34:s.stage>=6?40:45;
  const slots=s=>s.stage>=9?4:s.stage>=5?3:s.stage>=2?2:1;
  const count=s=>s.stage>=6?5:4;
  const random=(s,n)=>{
    s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
    return Math.floor(n*s.seed/4294967296);
  };
  function shuffle(s,a){
    for(let i=a.length-1;i>0;i--){
      const j=random(s,i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const indices=()=>Array.from({length:N},(_,i)=>i);
  const open=(s,i)=>s.cells[i]>=0&&s.cells[i]<5&&!s.ice[i];
  function findSpot(s){
    const a=shuffle(s,indices().filter(i=>open(s,i)));
    return a.find(i=>i%W>0&&i%W<W-1&&i>=W&&i<N-W)??a[0];
  }
  const canMove=s=>s.cells.some((v,i)=>v>=5&&v<7||(open(s,i)&&near[i].some(j=>open(s,j)&&s.cells[j]===v)));
  function ensure(s){
    if(canMove(s))return false;
    const i=findSpot(s);
    if(i!=null)s.cells[i]=5;
    return true;
  }
  function start(s,retry=false){
    const a=legs[s.stage];
    s.mode='play';
    s.tries=retry?(s.tries||0)+1:0;
    s.km=0;s.left=a.moves+Math.min(12,s.tries*3);
    s.mail=0;s.horn=cap(s);s.charge={};s.used=0;
    for(const id of s.cars)s.charge[id]=0;
    s.cells=indices().map(()=>random(s,count(s)));
    s.ice=Array(N).fill(false);
    if(!s.stage&&!retry){
      // いちばん初めに星釜の置き場所を試せるようにする
      s.cells='131223013022003101310000231231201221312331300'.split('').map(Number);
    }
    const cols=shuffle(s,[1,2,3,4,5,6,7]);
    for(let k=0;k<a.mail;k++)s.cells[cols[k]+W*(k%2)]=7;
    if(a.world>=1)s.cells[findSpot(s)]=a.world>=3?6:5;
    if(a.world>=4)s.cells[findSpot(s)]=5;
    for(const i of shuffle(s,indices().filter(i=>open(s,i))).slice(0,a.ice))s.ice[i]=true;
    ensure(s);
    return s;
  }
  function create(seed=Date.now(),paint=0,name='ポラリス'){
    return start({stage:0,seed:seed>>>0,paint,name,cars:[],garage:{},marks:[],best:0,actions:0,total:0});
  }
  // 0〜4が鉱石、5・6が大小の星釜、7は星便。予告と確定で同じ判定を使う。
  function inspect(s,index,horn=false){
    if(index<0||index>=N||s.mode!=='play'||(!horn&&s.left<=0))return null;
    const type=s.cells[index], blast=type===5||type===6;
    if(type===7||s.ice[index]&&!horn||horn&&(type>=5||s.horn<cap(s)))return null;
    const hits=new Set([index]), thaw=new Set();
    if(horn){
      s.cells.forEach((v,i)=>{if(v===type)hits.add(i)});
    }else if(blast){
      for(const i of hits){
        const v=s.cells[i];
        if(v===5||v===6){
          const r=v-4;
          for(let y=Math.max(0,Math.floor(i/W)-r);y<=Math.min(H-1,Math.floor(i/W)+r);y++)
            for(let x=Math.max(0,i%W-r);x<=Math.min(W-1,i%W+r);x++)hits.add(y*W+x);
        }
      }
    }else{
      for(const i of hits)for(const j of near[i])if(!s.ice[j]&&s.cells[j]===type)hits.add(j);
      if(hits.size<2)return null;
    }
    const n=hits.size, make=horn||blast?0:n>=8?6:n>=5?5:0;
    let mail=0;
    const freq=Array(9).fill(0);
    for(const i of hits){
      const v=s.cells[i];
      if(v<5){freq[v]++;freq[5]++}
      if(v===5||v===6)freq[7]++;
      if(v===7)mail++;
      for(const j of near[i])if(s.ice[j]&&!hits.has(j))thaw.add(j);
    }
    freq[6]=make?1:0;
    freq[8]=!horn&&!blast&&n<=3?1:0;
    // 星便の下がすべて空いた場合もこの手で配達
    const delivered=[];
    for(let i=0;i<N;i++)if(s.cells[i]===7&&!hits.has(i)){
      let j=i+W;
      while(j<N&&hits.has(j)&&!(make&&j===index))j+=W;
      if(j>=N){mail++;delivered.push(i)}
    }
    // 落ち着く位置までを予告する。配達された鞄のマスにも落ちる。
    let landing=index;
    if(make)for(let k=index+W;k<N;k+=W)if(hits.has(k)||delivered.includes(k))landing+=W;
    const chain=s.stage>=12&&freq[7]>1?10:0;
    let km=n+mail*5+chain, extra=0;
    const active=[],charge={};
    for(const id of s.cars){
      const l=s.garage[id], info=carInfo(id,l);
      const q=s.charge[id]+freq[info.color];
      charge[id]=q%info.need;
      for(let k=0;k<Math.floor(q/info.need);k++){
        active.push(id);
        if(id==='forge')km+=6+l*2;
        if(id==='post')km+=l===1?12:9;
        if(id==='bell')km+=l===1?14:10;
        if(['cafe','tide','kite'].includes(id)||id==='star'&&l===2)extra++;
      }
    }
    return {index,type,horn,blast,make,landing,chain,hits:[...hits],thaw:[...thaw],freq,delivered,mail,km,extra,charge,active};
  }
  function move(s,index,horn=false){
    const r=inspect(s,index,horn);
    if(!r)return null;
    s.actions++;s.used++;
    s.left+=(horn?0:-1)+r.extra;
    s.horn=horn?0:Math.min(cap(s),s.horn+r.freq[5]);
    s.charge=r.charge;s.km+=r.km;s.mail+=r.mail;
    s.best=Math.max(s.best,r.km);s.total+=r.km;
    const {cells,ice}=s;
    for(const i of [...r.hits,...r.delivered]){cells[i]=-1;ice[i]=false}
    for(const i of r.thaw)ice[i]=false;
    if(r.make)cells[index]=r.make;
    // 落下前の行位置を演出側へ渡す
    r.from=Array(N);r.changed=[];
    for(let col=0;col<W;col++){
      let dest=N-W+col;
      for(let i=dest;i>=0;i-=W)if(cells[i]!==-1){
        cells[dest]=cells[i];ice[dest]=ice[i];r.from[dest]=i;
        dest-=W;
      }
      let src=-W+col;
      for(;dest>=0;dest-=W,src-=W){cells[dest]=random(s,count(s));ice[dest]=false;r.from[dest]=src}
    }
    for(const id of r.active){
      const l=s.garage[id];
      if(id==='moon')s.horn=cap(s);
      if(id==='star'||id==='volt'){
        const i=findSpot(s);
        if(i!==undefined){cells[i]=(id==='star'||l===2)?6:5;r.changed.push(i)}
      }
      if(id==='rose'){
        const center=findSpot(s);
        if(center===undefined)continue;
        const dist=i=>Math.abs(i%W-center%W)+Math.abs(Math.floor(i/W)-Math.floor(center/W));
        for(const i of indices().filter(i=>open(s,i)&&cells[i]!==2).sort((a,b)=>dist(a)-dist(b)).slice(0,4+l)){
          cells[i]=2;r.changed.push(i);
        }
      }
    }
    r.rescue=ensure(s);
    const a=legs[s.stage];
    if(s.km>=a.goal&&s.mail>=a.mail){
      s.marks.push({left:s.left,tries:s.tries,km:s.km});
      if(s.stage===legs.length-1)s.mode='end';
      else{s.mode='station';s.offers=offer(s);s.picked=null}
    }else if(s.left<=0&&s.horn<cap(s))s.mode='fail';
    return r;
  }
  function offer(s){
    if(s.stage===0)return ['volt','forge','rose'];
    const ok=carKeys.filter(id=>!(s.stage<5&&cars[id][1]===4)&&(s.garage[id]??-1)<2);
    const fresh=shuffle(s,ok.filter(id=>!(id in s.garage)));
    const held=shuffle(s,ok.filter(id=>s.cars.includes(id)));
    return [...new Set([fresh[0],held[0],...shuffle(s,ok)].filter(Boolean))].slice(0,3);
  }
  function take(s,id,swap){
    if(s.mode!=='station'||s.picked||!s.offers.includes(id))return false;
    if(id in s.garage)s.garage[id]++;
    else{
      const max=slots({stage:s.stage+1});
      if(s.cars.length<max)s.cars.push(id);
      else if(s.cars.includes(swap))s.cars[s.cars.indexOf(swap)]=id;
      s.garage[id]=0;
    }
    s.picked=id;
    return true;
  }
  function depart(s){
    if(s.mode!=='station'||!s.picked)return false;
    s.stage++;start(s);return true;
  }
  return {W,H,N,legs,colors,carKeys,carInfo,chapters,upgrades,slots,cap,create,start,inspect,move,take,depart};
})();
if(typeof module!=='undefined')module.exports=Rail;

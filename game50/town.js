'use strict';
// 座標は岩棚の半区画ごと。奇数は家の中心、偶数は道の分岐。
const Town = (() => {
  const plots = [
    [[0,4],[8,12]], [[1,3],[5,7],[9,11]], [[2,4],[6,9]],
    [[3,6],[9,11]], [[3,5],[7,10]], [[4,7],[9,9]], [[6,8]]
  ];
  const clan = ['岩浜の漁師','坑道の火使い','丘の蔦編み'];
  const colors = ['#76eaff','#ff9471','#b8ed7d'];
  const names = ['ルカ','オットー','ピピ','マリナ','エダ','ノーラ','フィン','ブラム','リーフ','ロゼ','ミント','ベル'];
  const things = {
    road:['階段','岩登りの道に、灯りのついた木の階段を。'],
    bridge:['吊り橋','離れた岩棚を結び、谷をひとまたぎ。'],
    lift:['滑車','途中の棚を通らず、二段を一気に上り下り。'],
    fish:['魚市場','朝獲れの魚が届く。隣に炭火があると…',0,'銀うろこの魚'],
    dry:['干し場','風に揺れる魚。下の階から熱が届くかも。',0,'干し魚'],
    forge:['鍛冶場','釣り針を打つ。炉の熱は上の階にも届く。',1,'釣り針'],
    bakery:['パン屋','窯の香りで人が集まる。粉が近くに欲しい。',1,'丸パン'],
    loom:['織物工房','蔦で布を織る。花で色がつけられそう。',2,'蔦の布'],
    mill:['風車小屋','海風で粉をひく。風は上の階にも吹く。',2,'白い粉'],
    garden:['花園','誰でもくつろげる、花とハーブの庭。',-1,'野の花'],
    inn:['酒場','三つの一族が出会う食卓。料理の腕は確か。',-1,'果実酒'],
    homeSea:['貝殻の浜','漁師たちの家。魚を担いで岩棚を登る。',0],
    homeFire:['熾火の坑道','火使いの家。岩の奥には赤い鉱脈がある。',1],
    homeLeaf:['風織りの丘','蔦編みの家。高い空と海風がお気に入り。',2],
    pier:['東の灯台','夜市の灯りを積んだ船が着く港。ここからも鐘楼へ道をつなごう。'],
    bell:['星の鐘楼','三つの一族が集い、夜市を開く場所。']
  };
  const combos=[
    ['forge','dry','火の粉くんせい','炉の熱が昇って、魚が黄金色に！',1],
    ['mill','dry','風切りの干物','帆が送る風で、ひれまでぱりぱり。',1],
    ['forge','fish','熾火の串焼き','焼きたてを釣り針の串で頬張った。'],
    ['fish','bakery','お魚パイ','尾びれの形に生地を折ったよ。'],
    ['fish','loom','星結びの投網','この目の細かさなら星もすくえそう。'],
    ['forge','loom','風鳴りの鈴','鉄の鈴に蔦の紐。風が鳴り出した。'],
    ['mill','bakery','雲の白パン','ひきたての粉が、雲みたいに膨らむ。'],
    ['garden','loom','花染めの旗','丘の花を織り込むと、潮風にも色が残った。'],
    ['garden','bakery','蜂蜜ビスケット','庭から来た蜂まで、窯をのぞき込んだ。'],
    ['garden','mill','香草びん','丘まで届く、ひきたてのハーブの香り。'],
    ['inn','fish','潮だまりのスープ','殻の奥まで海の味がする。'],
    ['inn','dry','旅人のお弁当','薄く削った魚で、旅路のごちそう。'],
    ['inn','forge','銅のマグ','火にかけられる軽い器ができた。'],
    ['inn','loom','三色の卓布','どの一族も座れる長いテーブル。'],
    ['garden','dry','花茶','花びらを乾かしたら、お湯の中でまた咲いた。'],
    ['inn','bakery','まるごとパンシチュー','お皿まで食べられるって本当だった！']
  ];
  const X=n=>(n%32)*58, Y=n=>-98*(n>>5), at=(c,r)=>r*32+2*c+1;
  const homes=[at(1,0),at(3,2),at(10,4)], peak=at(7,6), pier=at(12,0);
  const fixed={[homes[0]]:'homeSea',[homes[1]]:'homeFire',[homes[2]]:'homeLeaf',[peak]:'bell',[pier]:'pier'};
  const cells=[], nodes=new Set(), edges=[], links={}, paths={};
  function link(a,b,type){
    const e={a,b,type,id:type[0]+a};
    edges.push(e); paths[e.id]=e;
    for(const n of [a,b]) (links[n]??=[]).push(e);
  }
  plots.forEach((row,r)=>{
    row.forEach(([a,b],i)=>{
      for(let c=a;c<=b;c++){
        let n=at(c,r);cells.push(n);
        nodes.add(n-1);nodes.add(n);nodes.add(n+1);
        link(n-1,n,'walk');link(n,n+1,'walk');
      }
      if(i) link(at(row[i-1][1],r)+1,at(a,r)-1,'bridge');
    });
  });
  for(const n of nodes) if(n%2===0){
    if(nodes.has(n+32))link(n,n+32,'road');
    if(nodes.has(n+64))link(n,n+64,'lift');
  }
  const crafts=Object.keys(things).slice(3,11);
  function matches(a,ka,b,kb){
    let dx=Math.abs(X(a)-X(b)),dy=Y(a)-Y(b);
    if(dx>116||Math.abs(dy)>98||a===b)return -1;
    return combos.findIndex(([u,v,,,up])=>(ka===u&&kb===v&&(!up||dy===98))||(ka===v&&kb===u&&(!up||dy===-98)));
  }
  const wish=[
    ['forge','釣り針を直せたら、沖まで行けるな。'],['dry','潮の香る干物を、孫にも食わせたい。'],
    ['bakery','おさかなの形のパン、焼けるかな？'],['loom','破れない網を編む糸がほしいの。'],
    ['forge','海の見える炉で、鉄を打ってみたい。'],['inn','火の番が終わったら、誰かと乾杯したいな。'],
    ['forge','煙突のいちばん上、星に届きそう！'],['fish','鉄板にのせる魚がほしいもんだ。'],
    ['mill','ここの風なら、大きな羽根も回るぞ。'],['garden','布を花の色に染められたら素敵ね。'],
    ['dry','おさかなの旗を風になびかせたい！'],['loom','海とおんなじ青い糸で夜を織ろう。']
  ];
  const voices=[
    'この針でいちばん大きな魚を釣ってくるよ。','この一枚、孫にとっておこう。','パンのおさかな、しっぽから食べちゃった！',
    'ひと晩かけて、新しい網に仕立てるね。','金床に、海の青が映ってる。','今夜は火の番の話を、最後まで聞いてくれたよ。',
    '火の粉と星、どっちが上まで届くかな。','今夜は魚をまるごと焼こう。','海風が小麦をひく音、聞こえるかい？',
    '明日はいちばん赤い花で染めてみるわ。','ほら、魚が空を泳いでる！','海の青、ようやく糸にできたわ。'
  ];
  const group=p=>p.id>>2;
  const cost=(s,e)=>e.type==='walk'?1:e.type==='road'?(s.roads[e.id]?1.85:6.5):s.roads[e.id]?(e.type==='bridge'?(X(e.b)-X(e.a))/66:2.35):Infinity;
  function initial(){
    return {version:1,time:0,clock:0.31,day:1,buildings:{},roads:{},traffic:{},flags:{},recipes:{},friends:{},journal:[],people:[],market:null,cleared:false,seed:821,history:[],intro:0};
  }
  class Game{
    constructor(data,emit){
      this.s=data||initial(); this.emit=emit||(()=>{});
      this.resetRoutes();
      if(!data){
        for(let i=0;i<12;i++)if(i%4!==3)this.spawn(i);
        // 夜明け前から歩いてもらい、開幕のふみあとも実際の移動で刻む。
        for(let i=0;i<460;i++)this.tick(.08,true);
        this.s.clock=.315;
      }
    }
    spawn(id){
      let n=homes[id>>2];
      this.s.people.push({id,n,next:null,via:null,t:0,to:n,dir:1,delay:(id%4)*2.2,action:'idle',goods:'',talk:0,turn:0,visits:0});
    }
    rand(){let s=this.s; s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0; return s.seed/4294967296}
    resetRoutes(){
      this.cache={}; this.safe=new Set([peak]);
      for(const n of this.safe)for(const e of links[n])if(e.type==='walk'||this.s.roads[e.id])this.safe.add(e.a+e.b-n);
      this.pairs=[];
      const b=this.s.buildings;
      for(const a in b)for(const j in b)if(+j>+a){
        const k=matches(+a,b[a].kind,+j,b[j].kind);
        if(k>=0)this.pairs.push({a:+a,b:+j,k});
      }
    }
    route(to,paved=false){
      const key=paved?'p'+to:to;
      if(this.cache[key])return this.cache[key];
      let dist={[to]:0},step={},open=[to];
      while(open.length){
        let i=open.pop();
        for(const e of links[i]){
          if(paved&&e.type==='road'&&!this.s.roads[e.id])continue;
          let j=e.a+e.b-i,d=dist[i]+cost(this.s,e);
          if(d<(dist[j]??Infinity)){dist[j]=d; step[j]=e; open.push(j)}
        }
      }
      return this.cache[key]={step,dist};
    }
    connected(){return homes.map(n=>this.safe.has(n))}
    menu(){
      // 同じ名物が別の通りにあれば、どこからでも出荷できる。
      const ids=new Set();
      for(const {a,b,k} of this.pairs)if(this.s.recipes[k]&&this.safe.has(a)&&this.safe.has(b)&&this.s.buildings[a].worked&&this.s.buildings[b].worked)ids.add(k);
      return [...ids];
    }
    ready(){let s=this.s;return Object.keys(s.flags).length===3&&this.menu().length>=4&&this.safe.has(pier)&&this.connected().every(Boolean)}
    log(n,text,type='memo',who=null){
      let s=this.s;
      s.journal.unshift({n,text,day:s.day,type,who});
      if(s.journal.length>90)s.journal.pop();
      this.emit('memo',n,text,type);
    }
    kind(n){return fixed[n]||this.s.buildings[n]?.kind}
    can(kind,n){
      const s=this.s,e=paths[n];
      if(s.market)return '夜市の間は大工もひと休み';
      if(kind==='remove')return (e?s.roads[n]:s.buildings[n])?'':fixed[n]?'一族の家・灯台・鐘楼は残そう':'取り外したい建物か道を選ぼう';
      if(['road','lift','bridge'].includes(kind)){
        if(e?.type!==kind)return {road:'上下の岩棚を結ぶ点線に合わせよう',bridge:'棚と棚のあいだの点線に合わせよう',lift:'二段を結ぶ点線に合わせよう'}[kind];
        if(s.roads[n])return 'ここにはもう道がある';
        if(kind==='road'&&[n.slice(1),+n.slice(1)-32].some(a=>s.roads['l'+a]))return 'ここは滑車が通るよ';
        if(kind==='lift'&&['r'+e.a,'r'+(e.a+32),'l'+(e.a-32),'l'+(e.a+32)].some(j=>s.roads[j]))return '途中の道が重なっているよ';
        return '';
      }
      if(!cells.includes(n)||!crafts.includes(kind))return '緑の印がある岩棚に合わせよう';
      if(this.kind(n))return 'ここには'+things[this.kind(n)][0]+'があるよ';
      return '';
    }
    build(kind,n,undo=false,dreamer=null){
      let s=this.s,b=s.buildings,roads=s.roads,e=paths[n];
      if(this.can(kind,n))return false;
      const old=e?roads[n]:b[n];
      if(!undo){s.history.push({n,old}); if(s.history.length>80)s.history.shift()}
      if(kind==='remove'){delete (e?roads:b)[n];}
      else if(e)roads[n]=true;
      else b[n]={kind,visits:0,worked:null,guest:null,variant:0,decor:false};
      this.resetRoutes();
      for(let p of s.people){
        if(p.via===n&&e&&kind==='remove'){
          if(p.t>=.5)p.n=p.next;
          p.next=p.via=null;p.t=0;
        }
        if(p.ship?.from===n&&kind==='remove')p.ship=null;
        if(p.plan?.n===n&&kind==='remove')p.plan=null;
        if(p.to===n&&kind==='remove'){p.to=homes[group(p)];p.delay=0;p.goods='';p.ship=null}
      }
      if(!e&&kind!=='remove'){
        const c=things[kind][2], near=this.route(n).dist;
        // 初めて訪れる仕事場へ職人とよその客を送り出す。
        for(let role=0;role<2;role++){
          const pool=s.people.filter(p=>!p.lantern&&(c<0?group(p)===(role?1:0):role?group(p)!==c:group(p)===c));
          const rank=p=>near[p.n]+(b[p.to]&&!b[p.to].visits?32:0)+(p.id%4===2&&!role?15:0)+(p.goods?6:0);
          const p=pool.sort((a,b)=>rank(a)-rank(b))[0];
          p.to=n;p.delay=0;p.goods='';p.ship=null;p.invite=true;
        }
        // 絵を見せてくれた本人には、場所を変えても完成を知らせる。
        const guest=s.people.find(p=>p.id===dreamer);
        if(guest){
          guest.plan={n,kind};
          if(!guest.lantern)Object.assign(guest,{to:n,delay:0,goods:'',ship:null,invite:true});
        }
      }
      if(e&&kind!=='remove'){
        // 通行中に階段が完成しても、現在の区間から恩恵を受ける。
        const near=this.route(e.a).dist;
        if(!s.people.some(p=>p.via===n)){
          const p=s.people.slice().sort((a,b)=>near[a.n]+(a.invite?18:0)-near[b.n]-(b.invite?18:0))[0];
          if(!p.lantern&&!p.ship&&!p.invite&&near[p.n]<6){p.to=e.b;p.delay=0}
        }
      }
      this.emit(undo?'undo':kind==='remove'?'remove':'build',n,kind);
      return true;
    }
    undo(){
      if(this.s.market)return;
      const h=this.s.history.pop();if(!h)return;
      if(this.build(h.old?(paths[h.n]?.type||h.old.kind):'remove',h.n,true)&&h.old&&!paths[h.n])this.s.buildings[h.n]=h.old;
    }
    pos(p){
      let n=p.n,j=p.next??n,x=X(n),y=Y(n),t=p.t,e=paths[p.via];
      x+=(X(j)-x)*t;y+=(Y(j)-y)*t;
      if(e?.type==='road'&&this.s.roads[p.via]){
        const u=(n===e.a?t:1-t);
        x+=slope(e)*((u-.5)*46)*Math.min(1,u*9,(1-u)*9);
      }
      if(e?.type==='bridge')y+=Math.sin(t*Math.PI)*9;
      if(!p.via&&(n%2||this.s.market)){
        if(this.s.market&&p.atMarket)x+=(p.id%4-1.5)*23;
        else{
          const party=this.s.people.filter(q=>q.n===n&&!q.via);
          x+=(party.indexOf(p)-(party.length-1)*.5)*Math.min(17,78/party.length);
        }
      }
      if(p.via&&p.action==='climb')x+=(p.id%2?1:-1)*3;
      return {x,y};
    }
    imagine(p){
      let [kind,quote]=wish[p.id],s=this.s, best=-Infinity,n=null;
      const buildings=Object.entries(s.buildings);
      for(const a of cells){
        if(this.kind(a))continue;
        let score=-this.route(p.to).dist[a]*.25-this.route(p.n).dist[a];
        for(const [j,b] of buildings){
          let k=matches(a,kind,+j,b.kind);
          if(k>=0&&!s.recipes[k])score+=8;
        }
        if(score>best){n=a;best=score}
      }
      if(n!==null&&buildings.some(([,b])=>b.kind===kind)){
        // 思い描いた施設がある時は、近場の新しい組み合わせを夢見る。
        let score=-Infinity;
        for(const [j,b] of buildings)for(const k of crafts)for(const a of cells){
          if(this.kind(a))continue;
          const i=matches(a,k,+j,b.kind); if(i<0||s.recipes[i])continue;
          const pt=-this.route(p.n).dist[a]+(things[k][2]===group(p)?2:0)+((i+p.id)%5)*.68;
          if(pt>score){score=pt;n=a;kind=k;quote='あの'+things[b.kind][0]+'の'+(combos[i][4]?(combos[i][0]===k?'下':'上'):'そば')+'に、'+things[k][0]+'があったら…'}
        }
      }
      return n===null?{n:homes[group(p)],kind:null,quote:'わたしの家から、どこまで灯りが見えるかな。'}:{kind,n,quote};
    }
    choose(p){
      let s=this.s,g=group(p),h=homes[g],b=s.buildings;
      if(s.market){p.to=at(6+g,6);return}
      p.turn++;
      if(p.plan&&!p.lantern&&p.n!==p.plan.n){p.to=p.plan.n;p.goods='';p.invite=true;return}
      // 相性のよい施設を見つけたら、作った品を実際に持ち寄る。未発見の名物を優先。
      if(p.goods&&b[p.n]?.worked&&!p.delivered){
        let options=this.pairs.filter(v=>(v.a===p.n||v.b===p.n)&&b[v.a].worked&&b[v.b].worked);
        const score=v=>(s.recipes[v.k]?10:0)+s.people.filter(q=>q.ship?.k===v.k).length*3+((v.k+p.turn+p.id)%7)*.3;
        options.sort((a,b)=>score(a)-score(b));
        const pair=options[0];
        if(pair&&(!s.recipes[pair.k]||(p.turn+p.id)%3===0)){
          p.ship={from:p.n,k:pair.k};
          p.to=pair.a+pair.b-p.n;
          return;
        }
      }
      p.delivered=false;
      if(p.goods||p.turn%4===0&&p.n!==h){p.to=h;return}
      let best=-Infinity,to;
      const dist=this.route(p.n).dist;
      for(let k in b){
        let n=+k;if(n===p.n)continue;
        let o=b[k],c=things[o.kind][2],worker=c===g||c===-1;
        let need=(worker?!o.worked:c>=0&&!o.guest);
        let score=this.rand()*12-dist[n]*.37+(need?22:0)+(worker?4:0)+(wish[p.id][0]===o.kind?4:0);
        if(this.pairs.some(a=>(a.a===n||a.b===n)&&!s.recipes[a.k]))score+=8;
        score-=s.people.filter(q=>q.to===n).length*5;
        if(score>best){best=score;to=n}
      }
      if(to!==undefined&&(best>0||p.n===h||p.n===peak)){p.to=to;return}
      let targets=[homes[g===0?1:g===1?(p.turn%3===0?2:0):1],h,peak,at(g===2?8:g===1?4:2,g===2?4:g===1?3:1)];
      if(p.n===h)p.to=targets[p.id%4===2?3:(g===2&&p.turn%3?2:0)];
      else p.to=h;
    }
    arrive(p){
      let s=this.s,g=group(p),n=p.n,o=s.buildings[n],name=names[p.id],h=homes[g];
      const parcel=p.ship;
      p.ship=null;
      p.invite=false;
      p.delay=3+this.rand()*4;p.visits++;
      if(s.market){
        p.atMarket=true;p.action='dance';p.delay=2;p.goods='';return;
      }
      p.action=n===h?'rest':'idle';p.goods='';
      if(p.lantern==='seek'&&n===pier){
        p.lantern='carry';p.to=h;p.delay=2;
        this.log(n,name+'が東の灯台で夜市の灯りを受け取った。','lamp',p.id);
        return;
      }
      if(p.lantern==='carry'&&n===h){
        p.lantern=null;s.flags[g].lit=true;
        this.log(n,name+'が町に持ち帰った灯り。'+clan[g]+'の家に旗がかかった。','lamp',p.id);
        this.emit('special',n,'灯りが届いた！');
      }
      if(!o){if(n===h&&p.turn<2)p.delay=1.6;return}
      const [title,,c]=things[o.kind];
      o.visits++;
      if(p.plan?.n===n||(!p.memory&&o.kind===wish[p.id][0])){
        const words=o.kind===wish[p.id][0]?voices[p.id]:'あの棚に'+title+'ができて、寄り道が増えそう。';
        p.memory={n,day:s.day,words,title};
        this.log(n,name+'「'+words+'」','voice',p.id);
        if(p.plan)this.emit('wish',n,name+'「'+words+'」');
        p.plan=null;
      }
      if(o.visits===1){this.log(n,name+'が初めて'+title+'を訪れた。','first',p.id);this.emit('float',n,name+'が到着！')}
      let work=c===g||c<0;
      p.action=work?(o.kind==='garden'?'rest':'work'):'talk';
      p.delay=work?8+this.rand()*5:5+this.rand()*3;
      if(work)o.worked={id:p.id};
      else o.guest={id:p.id};
      if(o.worked)p.goods=o.kind;
      if(o.worked&&o.guest&&c>=0&&!s.flags[c]){
        const visitor=names[o.guest.id],owner=names[o.worked.id];
        s.flags[c]={n,title,visitor,owner};
        this.spawn(4*c+3);
        Object.assign(s.people.at(-1),{to:pier,delay:0,lantern:'seek'});
        this.log(n,owner+'の'+things[o.kind][3]+'を'+visitor+'が受け取った。'+clan[c]+'が出店を決め、'+names[4*c+3]+'が仲間入り！','flag',p.id);
      }
      for(const {a,b,k} of this.pairs){
        if(!parcel||parcel.k!==k||parcel.from+n!==a+b||!s.buildings[a].worked||!s.buildings[b].worked)continue;
        p.delivered=true;
        if(s.recipes[k]){
          s.recipes[k].trips++;
          if(s.recipes[k].trips%4===2)this.emit('special',n,combos[k][2]);
          continue;
        }
        s.recipes[k]={a,b,by:name,trips:1};
        this.log(n,name+'が届けた'+things[s.buildings[parcel.from].kind][3]+'で「'+combos[k][2]+'」'+combos[k][3],'recipe',p.id);
        this.emit('pair',a,b,k);
      }
    }
    festival(){
      let s=this.s;
      if(!this.ready()||s.market)return false;
      s.market={time:0,show:0,menu:this.menu()};
      for(const p of s.people){p.delay=0;p.talk=0;p.ship=null;p.delivered=false;p.lantern=null;p.to=at(6+group(p),6);p.goods=['fish','forge','loom'][group(p)]}
      this.log(peak,'鐘の音が響く。みんなが星の広場へ向かい始めた。','bell');
      return true;
    }
    finish(){
      this.s.market=null;this.s.clock=.84;
      for(const f of Object.values(this.s.flags))f.lit=true;
      for(const p of this.s.people){p.atMarket=false;p.delay=(p.id%4)*.65;p.to=homes[group(p)]}
    }
    tick(dt,warm=false){
      const s=this.s, m=s.market;
      s.time+=dt;
      if(!m){s.clock+=dt/190;if(s.clock>=1){s.day++;s.clock--}}else{
        m.time+=dt;
        if(!m.show&&s.people.every(p=>p.atMarket)){m.show=.001;this.emit('show',peak)}
        if(m.show){
          m.show+=dt;
          if(m.show>=13&&!m.end){m.end=true;s.cleared=true;this.log(peak,'夜市の広場。海と火と蔦の灯りが、ひとつになった。','end')}
        }
      }
      const d=dt*(m?2.1:1);
      for(const edge of Object.values(s.traffic))edge.heat*=Math.pow(.5,dt/82);
      for(let p of s.people){
        if(p.talk>0)p.talk-=d;
        if(p.atMarket){p.action='dance';continue}
        if(p.delay>0){p.delay-=d;continue}
        if(!p.via){
          if(p.n===p.to&&(m||p.plan?.n===p.n)){
            this.arrive(p);
            continue;
          }
          if(p.n===p.to)this.choose(p);
          let e=this.route(p.to,!!m&&this.safe.has(p.n)).step[p.n];
          if(!e){p.to=homes[group(p)];p.delay=.25;continue}
          p.via=e.id;p.next=e.a+e.b-p.n;p.t=0;
          if(X(p.next)!==X(p.n))p.dir=Math.sign(X(p.next)-X(p.n));
        }
        const e=paths[p.via],built=s.roads[p.via];
        p.action=e.type==='road'&&!built?'climb':e.type==='lift'?'idle':'walk';
        if(e.type==='road'&&built)p.dir=(p.n===e.a?1:-1)*slope(e);
        const f=d/(cost(s,e)*1.16);
        p.t+=f;
        let tr=s.traffic[e.id]??={heat:0,total:0};
        tr.heat+=f;
        if(p.t>=1){
          tr.total++;p.n=p.next;p.next=p.via=null;p.t=0;
          if(p.n===p.to)this.arrive(p);
          if(!m&&!warm){
            let other=s.people.find(q=>q!==p&&q.n===p.n&&!q.via&&group(q)!==group(p)&&q.talk<=0);
            if(other){
              let key=[p.id,other.id].sort().join('-');
              if(!s.friends[key]){
                s.friends[key]=s.day;
                p.talk=other.talk=2.6;p.delay=Math.max(p.delay,2.6);other.delay=Math.max(other.delay,2.6);
                if(p.action==='walk'||p.action==='climb')p.action='talk';
                this.log(p.n,names[p.id]+'と'+names[other.id]+'が'+(this.kind(p.n)?things[this.kind(p.n)][0]+'で':'道ばたで')+'初めてあいさつした。','meet',p.id);
                this.emit('heart',p.n);
              }
            }
          }
        }
      }
    }
  }
  function slope(e){return ((e.a>>1)+(e.a>>5))%2?1:-1}
  return {Game,plots,clan,colors,names,things,combos,X,Y,at,homes,peak,pier,fixed,cells,nodes,edges,paths,crafts,matches,group,slope,cost};
})();
if(typeof module!=='undefined')module.exports=Town;

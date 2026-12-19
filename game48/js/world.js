// 「家系樹」の世界。画面・音・時計に依存しないよう、旅と継承の規則をここに置く。
const World = (() => {
  const W=15, H=9, home=61, spring=74, goal=6, plots=35;
  const genes=['灯花','巻蔓','綿羽','雫葉','針葉','月鈴'];
  const blocks=['暗い洞窟','切り立つ崖','風の裂谷','灼熱の砂','茨の森','眠り茸'];
  const powers=['洞窟を照らす','崖に蔓を架ける','裂谷を飛び越す','砂漠を冷やす','茨を切り開く','眠り茸を鎮める'];
  const combos=[
    {name:'灯り蔓',effect:'最初の難所で水＋2'},
    {name:'雲の羽',effect:'水場でさらに水＋2'},
    {name:'星鳴り',effect:'雨音を預かると水＋3'}
  ];
  const names=['ニコ','ツムギ','フワリ','ミナモ','コハク','スズ','チトセ','ミオ','トト','ナギ','リリ','ソヨ','マル','ユラ','ネネ','アサヒ','ナナ','モモ','カノ','キリ','サク','ノノ','ウタ','ヒナタ','シオン','アオ','ユズ','メイ','ハク','ミツ','トワ','リン','ソラ','ヒヨリ','リク','シズク','キナリ','ホノカ','カエデ','ハル','ヨル','ムギ','メグ','セリ','オト','フミ','レイ','トキ','サヨ','コト','フウ','サナ','チヨ','イロハ','コヨミ','カイ','アメ','レモン','ヒカル','アカリ'];
  const sayings=['山の背中をなでてみたいな','こっちの風、いいにおい','ぼく、雲には詳しいんだ','水の音がしたら教えてね','寄り道も、たまにはいいよね','静かに。土の下で歌ってる','ひとつだけ、石を持ち帰ろう','おべんとうは、半分こしよう','帰り道の目印、つけとくね','高いところで歌いたい！','いちばん星を見つけよう','いつか、鳥の宿になるんだ'];
  const index=(x,y)=>y*W+x, xy=p=>[p%W,Math.floor(p/W)];
  const ruins=[
    [3,3,'ひばりの庭','はじまりの音',[],'背の低い石の椅子が三つ。腰かけると、見えない鳥が歌い出した。'],
    [3,7,'貝殻の浜','潮騒の音',[3],'水の消えた浜で、貝がひとつだけ口を開いた。遠い波が、足元に寄せる。'],
    [6,0,'空縫いの塔','風切りの音',[2],'はためくもののない旗ざおに、ちぎれた雲が結ばれていく。'],
    [7,5,'木霊の井戸','呼び合う音',[0],'名前を呼ぶと、まだ生まれていない子の声が返ってきた。'],
    [8,8,'針の舟','舟漕ぎの音',[4,1],'逆さに埋もれた舟の底。一本の根が、川の形を覚えていた。'],
    [10,2,'月の揺りかご','寝息の音',[5,0],'鈴がひとりでに鳴った。半分の月が、もう半分に子守歌を歌う。'],
    [12,6,'雨待ちの街','足踏みの音',[1,3],'広場いっぱいに並ぶ、小さな長靴。雨の踊りの続きを、今も待っている。'],
    [13,0,'白鹿の峠','雪解けの音',[2,5],'鹿の角から落ちた白い花が、地面に触れる前に水になった。']
  ].map(([x,y,name,song,need,story])=>({p:index(x,y),name,song,need,story}));
  const rows=[
    '.w.2*2r2.5*4*r.',
    '*..1.*1.0.*52*5',
    '.4*.0w*1.5r*0.2',
    '.*.r1..3w.01w*.',
    '.h***/4*2./3..s',
    '*..3.*0r4*2.5*1',
    '.1*.w53*0.14r.3',
    '.*3r.*14*w3.*5*',
    '...4*3.1r2.*2.w'
  ];
  const kinds={'.':'plain','*':'plain','w':'well','r':'ruin','s':'spring','h':'home','/':'arch'};
  const map=rows.join('').split('').map((v,p)=>({kind:kinds[v]??+v,drop:v==='*',p,ruin:ruins.find(r=>r.p===p)}));
  function adj(p) {
    const [x,y]=xy(p), d=y%2;
    return [[x-1,y],[x+1,y],[x+d-1,y-1],[x+d,y-1],[x+d-1,y+1],[x+d,y+1]]
      .filter(([a,b])=>a>=0&&a<W&&b>=0&&b<H).map(([a,b])=>index(a,b));
  }
  const around=map.map(c=>adj(c.p));
  function reveal(s,p){
    const cells=new Set([p,...around[p],...around[p].flatMap(i=>around[i])]);
    for(const c of cells) if(!s.seen.includes(c))s.seen.push(c);
  }
  const kid=(s,id)=>s.people[id-1], members=(s,ids=s.run.party)=>ids.map(i=>kid(s,i));
  const combo=person=>{
    let [a,b]=person.genes;
    return (a^1)===b?combos[a>>1]:null;
  };
  const has=(s,i,ids)=>members(s,ids).find(k=>k.genes.includes(i));
  const gift=(s,i)=>members(s).find(k=>combo(k)===combos[i]);
  const capacity=s=>8+Math.min(8,Math.floor(s.bank/4));
  function create(s,g,parents=[]) {
    const n=s.people.length, mother=kid(s,parents[0]), other=kid(s,parents[1]);
    const k={id:n+1,name:names[n%60]+(n>=60?'・'+(1+Math.floor(n/60)):''),genes:g,parents,
      face:other?.face??mother?.face??((n*5)%12),voice:(n+Math.floor(n/6)*2)%12,
      gen:1+Math.max(0,...parents.map(i=>kid(s,i).gen)),born:s.trip, memory:''};
    s.people.push(k);
    return k.id;
  }
  function fresh(){
    const s={v:1,phase:'team',trip:1,bank:0,people:[],roster:[],trees:[],wild:[],logs:[],seen:[],road:[home],edges:[],looted:[],tuned:[],run:null,born:[],plots:[]};
    for(let i=0;i<6;i++)s.roster.push(create(s,[i]));
    reveal(s,home);reveal(s,home+1);
    return s;
  }
  function depart(s,party) {
    if(s.phase!=='team'||party.length!==3||new Set(party).size!==3||party.some(i=>!s.roster.includes(i)))return false;
    s.run={start:party.slice(),party:party.slice(),p:home,water:capacity(s),max:capacity(s),bag:0,song:null,used:[],found:[],steps:0,trail:[],notes:[],first:false};
    s.phase='walk';
    return true;
  }
  const tileName=p=>map[p].ruin?.name??({plain:'金の草原',home:'故郷の丘',well:'湧き水',arch:'星の門',spring:'涸れた源泉'}[map[p].kind]||blocks[map[p].kind]);
  function gate(s,p,ids=s.run.party) {
    const k=map[p].kind;
    if(s.road.includes(p))return '';
    if(k==='arch'&&!members(s,ids).some(combo))return '特別な花合わせが必要';
    if(typeof k==='number'&&!has(s,k,ids))return genes[k]+'が必要';
    return '';
  }
  function need(s,p,ids=s.run.party){
    return map[p].ruin?.need.filter(i=>!has(s,i,ids)).map(i=>genes[i])??[];
  }
  function ready(s,ids=s.run.party){
    if(s.tuned.length<goal)return '丘にあと'+(goal-s.tuned.length)+'つの雨音を届けよう';
    if(!members(s,ids).some(k=>k.genes.length>1))return '二つの特徴を継いだ子が必要';
    return '';
  }
  function path(s,from,to,ids=s.run.party) {
    if(from===to||!s.seen.includes(to)||gate(s,to,ids))return [];
    // 道がつながった部分だけを自動で歩く。未踏のマスは終点に限る。
    const queue=[[from]],done=new Set([from]);
    for(const route of queue)for(const p of around[route.at(-1)]){
      if(done.has(p))continue;
      if(p===to)return [...route.slice(1),p];
      if(p!==home&&s.road.includes(p)){queue.push([...route,p]);done.add(p)}
    }
    return [];
  }
  const edge=(a,b)=>Math.min(a,b)*200+Math.max(a,b);
  function refill(s,p){
    if(s.run.used.includes(p))return 0;
    let value=0;
    if(s.wild.some(t=>t.p===p&&t.trip<s.trip))value+=2;
    if(map[p].kind==='well')value+=gift(s,1)?5:3;
    if(s.tuned.includes(p))value+=2;
    if(!s.road.includes(p)&&!s.run.first&&(typeof map[p].kind==='number'||map[p].kind==='arch')&&gift(s,0))value+=2;
    return value;
  }
  // 既知経路だけを通る移動で途中の水切れを含めて予測
  function predict(s,route){
    let water=s.run.water;
    for(const [i,p] of route.entries()){
      if(water<=0)return {water,stopped:i};
      water=Math.min(s.run.max,water-1+refill(s,p));
    }
    return {water,stopped:route.length};
  }
  function remember(k,line,priority=1){
    if(!k.memory||priority>=(k.priority||0)){k.memory=line;k.priority=priority}
  }
  function advance(s){
    let r=s.run;
    if(r.p===home)finish(s);
    else if(!r.water)s.phase='root';
    else s.phase='walk';
  }
  function step(s,p){
    const r=s.run;
    if(s.phase!=='walk'||!around[r.p].includes(p)||gate(s,p))return null;
    const c=map[p], k=c.kind, isNew=!s.road.includes(p), effect=refill(s,p);
    const result={p,isNew,pick:0,heal:0,guide:null,shade:null,notes:[]};
    const e=edge(r.p,p);
    if(!s.edges.includes(e))s.edges.push(e);
    r.p=p;r.steps++;r.water--;r.trail.push(p);
    if(isNew){
      s.road.push(p);reveal(s,p);
      if(typeof k==='number'||k==='arch'){
        const guide=k==='arch'?members(s).find(combo):has(s,k);
        result.guide=guide; r.first=true;
        remember(guide,tileName(p)+'に道を開いた。',2);
        const from=typeof k==='number'?kid(s,guide.parents[guide.genes.indexOf(k)]):null;
        result.notes.push(guide.name+'が'+(from?from.name+'譲りの'+genes[k]+'で':'')+tileName(p)+'を越えた！');
      }
    }
    if(c.drop&&!s.looted.includes(p)&&!r.found.includes(p)){
      result.pick=1;r.bag++;r.found.push(p);
      const finder=members(s)[r.steps%r.party.length];
      remember(finder,'草むらのしずくを一番に見つけた。');
      result.notes.push(finder.name+'がしずくを拾った。');
    }
    if(effect){
      r.used.push(p);
      result.heal=Math.min(r.max-r.water,effect);r.water+=result.heal;
      result.shade=s.wild.find(t=>t.p===p&&t.trip<s.trip);
      const place=result.shade?kid(s,result.shade.id).name+'の木陰':s.tuned.includes(p)?'懐かしい雨音':k==='well'?(gift(s,1)?'湧き水と雲の羽':'湧き水'):'灯り蔓';
      result.notes.push(place+'で水＋'+result.heal);
      if(result.shade)members(s).forEach(a=>remember(a,kid(s,result.shade.id).name+'の木陰でひと休みした。',2));
    }
    if(k==='ruin'&&!s.tuned.includes(p)){
      if(r.song===null&&!need(s,p).length)s.phase='song';
      else result.notes.push(r.song!==null?'雨音を運べるのは一旅にひとつ。':need(s,p).join('・')+'があれば歌を聴ける。');
    }
    if(k==='spring'){
      if(!ready(s)){
        s.phase='ending';
        members(s).forEach(a=>remember(a,'源泉で最初の雨に触れた。',4));
        return result;
      }
      result.notes.push(ready(s));
    }
    if(s.phase!=='song')advance(s);
    return result;
  }
  function listen(s,take){
    if(s.phase!=='song')return;
    const r=s.run,ruin=map[r.p].ruin;
    if(take){
      r.song=r.p;r.bag+=2;
      if(gift(s,2))r.water=Math.min(r.max,r.water+3);
      const singer=has(s,ruin.need[0])||members(s)[0];
      remember(singer,ruin.name+'で「'+ruin.song+'」を歌った。',3);
    }
    advance(s);
  }
  function root(s,id){
    const r=s.run;
    if(s.phase!=='root'||!r.party.includes(id))return;
    s.wild.push({id,p:r.p,trip:s.trip});
    r.party.splice(r.party.indexOf(id),1);
    kid(s,id).rest=tileName(r.p)+'に根を下ろした。';
    if(r.party.length){r.water=4;s.phase='walk'}
    else finish(s);
  }
  function finish(s){
    const r=s.run;
    if(r.party.length){
      s.bank+=r.bag;s.looted.push(...r.found);
      if(r.song!==null)s.tuned.push(r.song);
      members(s).forEach(k=>remember(k,'仲間と'+r.steps+'歩を歩き、丘に帰った。'));
    }
    s.logs.push({trip:s.trip,ids:r.start,back:r.party,p:r.p,steps:r.steps,bag:r.party.length?r.bag:0,song:r.party.length?r.song:null});
    s.plots=[];s.phase='plant';
  }
  function page(s){
    const last=Math.floor((s.trees.at(-1)?.slot||0)/plots);
    const occupied=s.trees.filter(t=>Math.floor(t.slot/plots)===last).length;
    return occupied+s.run.party.length>plots?last+1:last;
  }
  const near=(a,b)=>Math.floor(a/plots)===Math.floor(b/plots)&&
    (Math.abs(a-b)===7||Math.abs(a-b)===1&&Math.floor(a/7)===Math.floor(b/7));
  function matches(s,t){
    const g=kid(s,t.id).genes[0],options=[];
    for(const a of [...s.plots,...s.trees])if(near(t.slot,a.slot)){
      for(const h of kid(s,a.id).genes)if(h!==g)options.push({id:a.id,h});
    }
    return options;
  }
  function place(s,id,slot){
    if(s.phase!=='plant'||!s.run.party.includes(id)||!Number.isInteger(slot)||slot<0||Math.floor(slot/plots)!==page(s))return false;
    if([...s.plots,...s.trees].some(t=>t.slot===slot))return false;
    const chosen=new Map(s.plots.map(t=>[t.id,matches(s,t)[t.choice]]));
    s.plots=s.plots.filter(t=>t.id!==id);
    s.plots.push({id,slot,choice:0});
    for(const t of s.plots){
      const old=chosen.get(t.id);
      t.choice=Math.max(0,matches(s,t).findIndex(o=>o.id===old?.id&&o.h===old?.h));
    }
    return true;
  }
  function preview(s,id){
    const p=kid(s,id),t=s.plots.find(a=>a.id===id);
    const match=t&&matches(s,t)[t.choice];
    return {genes:[p.genes[0],...(match?[match.h]:[])],parents:[id,...(match?[match.id]:[])],face:kid(s,match?.id)?.face??p.face};
  }
  function bloom(s){
    if(s.phase!=='plant'||s.plots.length!==s.run.party.length)return false;
    const previews=s.run.start.map(id=>s.run.party.includes(id)?preview(s,id):{genes:[kid(s,id).genes[0]],parents:[]});
    s.trees.push(...s.plots.map(a=>({...a,trip:s.trip})));s.plots=[];
    s.born=previews.map(a=>create(s,a.genes,a.parents));
    s.roster=s.roster.filter(i=>!s.run.start.includes(i)).concat(s.born);
    s.phase='birth';
    return true;
  }
  function next(s){
    if(s.phase!=='birth')return;
    s.phase='team';s.trip++;s.run=null;
  }
  return {W,H,home,spring,goal,plots,genes,blocks,powers,combos,sayings,index,xy,ruins,map,around,kid,members,combo,has,gift,capacity,fresh,depart,tileName,gate,need,ready,path,edge,refill,predict,step,listen,root,page,near,matches,place,preview,bloom,next};
})();
if(typeof module!=='undefined')module.exports=World;

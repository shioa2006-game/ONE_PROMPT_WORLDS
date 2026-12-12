// 風渡りの王国 ── 巡回・町の仕事と手紙。描画や時刻に依存しないルール。
'use strict';
const Realm = (() => {
const goods = ['麦','木材','金貨','星晶'];
const names = ['','風の村','風車の町','雲上都市','天空の都','風渡りの王国'];
const people = [
  ['ミナ','郵便屋'],['コル','麦農家'],['トマ','大工'],['アンネ','パン職人'],['ラウル','旅商人'],
  ['リリ','羊飼い'],['セナ','星読み'],['ガロ','船長'],['ニコ','見習い'],['フィオ','花守り']
];
const work = {
  farm:   ['麦畑',1,[],[3],[],[],'金色の麦を刈りとる。'],
  wood:   ['木こり小屋',1,[],[0,3],[],[],'森で丈夫な木を切り出す。'],
  mill:   ['風車パン屋',1,[2,4],[2,0,1],['farm'],[2,0,2],'挽きたての粉でパンを焼く。'],
  craft:  ['職人工房',1,[4,2],[0,2,1],['wood'],[0,2,2],'木材で風読みの道具を作る。'],
  market: ['青空市場',2,[7,8,4],[0,0,4],['mill','craft','sheep'],[0,0,4],'地元の品で市が賑わう。'],
  sheep:  ['羊牧場',2,[9,6,3],[4,1],['farm','wood'],[3,2],'柵を新調して羊を放つ。'],
  garden: ['空中庭園',2,[10,12,6],[2,0,0,2],['sheep','farm'],[3,0,0,2],'土を耕して星の花を育てる。'],
  inn:    ['旅人の宿',3,[14,18,14,3],[3,0,3],['mill','market'],[3,0,4],'名物料理で旅人を迎える。'],
  tower:  ['星見の塔',3,[12,21,13,5],[0,0,0,4],['garden','craft'],[0,0,0,3],'望遠鏡で星の海を覗く。'],
  port:   ['空の港',3,[17,24,20,7],[0,5,2],['market','tower'],[0,4,4],'風を読んで交易船を飛ばす。'],
  shrine: ['大聖堂',4,[26,32,25,14],[4,0,0,4],['inn','garden'],[5,0,0,4],'花と歌で旅の安全を祈る。'],
  school: ['魔法学院',4,[22,36,31,16],[0,4,0,4],['tower','port'],[0,5,0,4],'星の力で森を育てる。']
};
const types = Object.keys(work);
const need = [
  null, [3,4,[7,7,3]], [7,6,[18,18,16,6]], [12,9,[34,36,31,16]], [18,11,[60,60,60,36]]
];
const boons = [
  null, [['森の歌','巡回ごとに木材＋2'],['実りの歌','巡回ごとに麦＋2']],
  [['星の歌','巡回ごとに星晶＋2'],['商いの歌','巡回ごとに金貨＋3']],
  [['風の歌','追い風の建物がもう1軒'],['祝祭の歌','5日ごとの祭りで全資源＋6']],
  [['夜明けの歌','巡回ごとに全資源＋2'],['絆の歌','連携1回ごとに金貨・星晶＋1']]
];
// 段階・差出人・題名・本文・品物・条件・お礼。立ち寄った記録は次の日も残る。
const letters = [
  [1,0,'はじめての巡回','麦畑と木こり小屋に手紙を届けてね。両方を選んで、鐘を鳴らしてみて！',[],{stops:2},[2,2]],
  [1,2,'風の通り道','丘に新しい仕事場を建てよう。どこに建てるかは、君の好きなところでいいよ。',[],{count:3},[2,2]],
  [1,1,'村の食卓','新しいご近所さんを囲んで晩ごはんだ。麦と、薪にする木を頼めるかな。',[6,6],{},[0,0,3]],
  [2,3,'窯からのいい匂い','麦を挽いたその日に焼くパンは特別よ。風車まで、麦の香りを運んでほしいの。',[6],{path:['farm','mill']},[0,4,4]],
  [2,4,'虹色の露店','雲の向こうからもお客が来るさ。活気ある市を見せてくれないか。',[0,6,5],{place:'market'},[7,3]],
  [2,5,'子羊のゆりかご','この島で最初の子羊が生まれたの。ふかふかの寝床を用意してあげたいな。',[9,7],{place:'sheep'},[0,0,5,2]],
  [2,2,'二階の窓から','屋根を一つ高くしてみよう。仕事場を選んで増築すれば、もっと遠くが見える。',[5,0,5],{up:1},[0,9]],
  [2,9,'雲から落ちた種','種の中で星が瞬いてる。空中庭園に植えたら、夜にも咲く花になるかしら。',[5,4,0,5],{place:'garden'},[0,0,9]],
  [3,7,'風をつかむ翼','風読みの針を作ってくれ。うまくいったら、船にきみの島の名前を刻もう。',[0,14,9],{path:['wood','craft','market']},[10,0,0,4]],
  [3,0,'遠くの消印','届け先の違う手紙がこんなに！ 一度の巡回で、二つの連携をつないでみよう。',[13,0,10],{combo:2},[0,12,0,4]],
  [3,6,'北の星を探して','花びらに透かすと、昼でも星が見えるのよ。今夜、一緒に観測しませんか。',[9,5,0,8],{path:['garden','tower']},[0,0,12]],
  [3,3,'パンの宿','明日は旅人が十人も来るの。焼きたてを届けて、忘れられない朝にしましょう。',[18,7,6],{path:['mill','inn']},[0,0,0,8]],
  [3,4,'島を渡る市','雲海の先から、織物の注文だ。市場から港への航路を開こう。',[0,14,14,6],{path:['market','port']},[12,8]],
  [3,8,'ぼくの親方','にぎやかな通りが大好き。大きな仕事場が三つあれば、ぼくも弟子になれるかな。',[12,10,10],{up:3},[0,0,5,6]],
  [4,6,'星の教室','星を数える子たちに、空の広さを教えたい。塔に集めた星図を学院に届けましょう。',[15,0,16,13],{path:['tower','school']},[0,16,6]],
  [4,5,'花冠の行列','牧場から白い羊たちを連れていくね。みんなで花を編んで、お堂を飾るの。',[22,0,12,8],{path:['sheep','garden','shrine']},[0,19]],
  [4,7,'初めての長旅','小さな客が船を待ってる。宿で弁当をもらったら、空の旅に送り出そう。',[17,18,11],{path:['inn','port']},[0,0,0,12]],
  [4,8,'雲まで届く屋根','一番高い窓から旗を振るよ！ どの仕事場でもいいから、大きくしてほしいんだ。',[12,15,0,11],{max:1},[0,0,19]],
  [4,0,'手から手へ','次の人のためのお届け物で、鞄がいっぱい。連携を三つつなげてみない？',[16,14,18,7],{combo:3},[10,10,10]],
  [4,1,'千粒の種','最初の畑のこと、覚えてるかい？ あの一握りの麦を、雲の先の村にも分けよう。',[35,0,10],{place:'farm',lv:2},[0,10,0,9]],
  [4,9,'帰り道の灯り','どれだけ遠くからでも、この島だと分かるように。道の端に星の花を植えたいの。',[0,23,15,18],{count:11},[20,0,12]],
  [5,2,'十二の煙突','とうとう空き地もあと少しかな。島じゅうに仕事の音が響く日を待ってるよ。',[20,20,15],{count:12},[0,0,0,20]],
  [5,4,'空飛ぶ祝宴','王国じゅうのご馳走を船に積もう。雲の上で、みんなで乾杯だ！',[32,20,30,16],{path:['farm','mill','market','port']},[0,0,0,24]],
  [5,0,'明日も、また','最初の配達の日より、ずいぶん手紙が増えたね。とびきり長い巡回をしようよ。',[25,25,25,25],{combo:4},[25,25,25,25]]
];
// 投函後に島から届く短い便り。手帳からも読み返せる。
const replies=[
 '鐘が鳴ったよ！ 次は「建設・増築」で仕事場を建てよう。',
 '新しい小道に、さっそく小さな足跡がついてたよ。',
 '麦のスープ、鍋がからっぽだ。今度は大鍋を買わなきゃ。',
 '窓を開けたら、パンの香りにつられて行列ができてたわ。',
 'あの露店の屋根、遠くからでも見えるだろう？',
 '「わたげ」って名づけたよ。もう坂道を駆け回ってる！',
 '上の窓から手を振ったら、下でみんなが振り返してくれた。',
 '夜の庭が星空みたい。空がもうひとつ、足元にあるの。',
 'この針は北じゃなく、いつでもこの島を指すんだ。',
 '鞄は空っぽなのに、胸はいっぱい。いい日だね。',
 '見つけた星には、あの花と同じ名前をつけたのよ。',
 '宿帳に「次は家族と来ます」って。パンくずつきでね。',
 '反物を広げたら、向こうの島の潮の香りがしたよ。',
 '親方が、ぼく専用の小さな道具箱を作ってくれたよ！',
 '子どもたちの最初の星図に、この島も描いてあったわ。',
 'わたげが先頭で歩いたの。花冠を半分食べちゃったけど。',
 '雲を抜けるまで、あの子はずっと甲板で手を振ってたぞ。',
 '見えた？ ぼくが染めた、あのてっぺんの旗だよ。',
 '手紙の角がすこし丸くなってる。たくさんの手を渡ったんだね。',
 '最初のひと粒から、海の向こうにまで畑が広がるんだな。',
 '霧の日も、星の花をたどればまっすぐ帰れるね。',
 '十二の仕事の音が、ここまで聞こえる。いい町になったなあ。',
 '雲の上で食べると、いつものパンが少し軽くなる気がするよ。',
 '明日も鐘の広場で。空っぽの鞄と、一緒にね。'
];
function fresh(){
  return {version:1, day:1, rank:1, stock:[0,0,0,0], lots:{farm:[4,1],wood:[5,1]},
    done:[], dates:{}, met:[], last:[], perks:[], history:[], active:0, ended:false};
}
const lv=(s,k)=>s.lots[k]?.[1]||0;
const count=s=>Object.keys(s.lots).length;
const population=s=> 6+ (count(s)-2)*5+Object.values(s.lots).reduce((n,l)=>n+(l[1]-1)*4,0)+s.done.length*3+[0,0,9,27,55,116][s.rank];
const can=(s,c)=>c.every((n,i)=>n<=s.stock[i]);
const adjust=(s,c,t=1)=>c.forEach((v,i)=>s.stock[i]+=t*v);
const available=(s,k)=>work[k][1]<=s.rank;
function price(s,k) {
  const n=lv(s,k), tier=work[k][1];
  return !n ? work[k][2] : n===1 ? [7+3*tier,7+3*tier,4+2*tier,tier===1?0:tier*2] : [17+4*tier,18+4*tier,14+4*tier,8+2*tier];
}
function build(s,k,plot){
  const n=lv(s,k), cost=price(s,k);
  if(!available(s,k)||n>=Math.min(s.rank,3)||!can(s,cost))return false;
  if(n)plot=s.lots[k][0];
  else if(!Number.isInteger(plot)||plot<0||plot>11||Object.values(s.lots).some(v=>v[0]===plot))return false;
  adjust(s,cost,-1);
  s.lots[k]=[plot,n+1];
  return true;
}
const wind=s=>s.breeze||morning(s);
function morning(s) {
  if(s.day===1)return [];
  const deck=types.filter(k=>lv(s,k));
  let n=s.day*134775813>>>0;
  for(let i=deck.length-1;i>0;i--){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    const j=n%(i+1);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck.slice(0,1+(s.rank>=3?1:0)+(s.perks[2]===0?1:0));
}
function plan(s,route){
  const total=[0,0,0,0], gust=wind(s), festival=s.day%5===0;
  let combos=0;
  const stops=route.map((k,i)=>{
    const [, , ,base,from,extra]=work[k];
    const link=route.slice(0,i).reverse().find(t=>from.includes(t));
    if(link)combos++;
    const items=total.map((_,j)=>{
      const amt=(base[j]||0)+(link&&extra[j]||0);
      return amt ? amt+lv(s,k)-1+(gust.includes(k)?2:0)+Number(festival) : 0;
    });
    items.forEach((v,j)=>total[j]+=v);
    return {k,items,link,wind:gust.includes(k)};
  });
  const bonus=[0,0,0,0];
  if(route.length){
    if(s.perks.length)bonus[1-s.perks[0]]+=2;
    if(s.perks.length>1)bonus[3-s.perks[1]]+=2+s.perks[1];
    if(s.perks[2]===1&&festival)bonus.forEach((_,j)=>bonus[j]+=6);
    if(s.perks[3]===0)bonus.forEach((_,j)=>bonus[j]+=2);
    if(s.perks[3]===1)bonus[2]+=combos,bonus[3]+=combos;
  }
  bonus.forEach((v,j)=>total[j]+=v);
  return {total,stops,bonus,combos};
}
function open(s) {
  return letters.map((_,i)=>i).filter(i=>letters[i][0]<=s.rank&&!s.done.includes(i)&&(s.done.length||i===0));
}
function check(s,i,r=[]){
  const [, , , ,cost,q]=letters[i];
  let ok=true, desc='';
  if(q.path) {
    let j=0;
    r.forEach(k=>{if(k===q.path[j])j++});
    ok=j===q.path.length;
    desc=q.path.map(k=>work[k][0]).join(' → ')+' の順で巡回';
  }else if(q.combo){
    ok=plan(s,r).combos>=q.combo;
    desc='一度の巡回で連携 '+q.combo+' 回';
  }else if(q.stops){
    ok=r.length>=q.stops;
    desc='2軒を選んで鐘を鳴らす';
  }else if(q.count){
    ok=count(s)>=q.count;
    desc='仕事場を '+q.count+' 軒にする（今 '+count(s)+' 軒）';
  }else if(q.place){
    ok=lv(s,q.place)>=(q.lv||1);
    desc=work[q.place][0]+(q.lv?'を Lv.'+q.lv+' にする':'を建てる');
  }else if(q.up||q.max){
    const n=Object.values(s.lots).filter(v=>v[1]>=(q.up?2:3)).length;
    ok=n>=(q.up||q.max);
    desc='Lv.'+(q.up?2:3)+' 以上の仕事場 '+(q.up||q.max)+' 軒（今 '+n+' 軒）';
  }
  ok=ok||s.met.includes(i);
  return {desc,ok,ready:ok&&can(s,cost)};
}
function trip(s,r){
  if(!r.length||s.day===1&&r.length!==2||r.length>s.rank+1||new Set(r).size!==r.length||r.some(k=>!lv(s,k)))return false;
  const p=plan(s,r);
  for(const i of open(s))if(!s.met.includes(i)&&check(s,i,r).ok)s.met.push(i);
  adjust(s,p.total);
  s.last=r.slice(); s.day++;
  s.breeze=morning(s);
  return p;
}
function deliver(s,i){
  if(!open(s).includes(i)||!check(s,i).ready)return false;
  adjust(s,letters[i][4],-1);
  adjust(s,letters[i][6]);
  s.done.push(i);
  (s.dates??={})[i]=s.day;
  s.active=open(s)[0]??-1;
  return true;
}
function levelReady(s) {
  if(s.rank===5)return false;
  const [a,b,c]=need[s.rank];
  return s.done.length>=a&&count(s)>=b&&can(s,c);
}
function ascend(s,option) {
  if(!levelReady(s)||![0,1].includes(option))return false;
  adjust(s,need[s.rank][2],-1);
  s.perks.push(option);
  s.history.push({lots:JSON.parse(JSON.stringify(s.lots)),day:s.day,pop:population(s),rank:s.rank,completed:s.done.length});
  s.rank++;
  // 昇格で風が増える日も、朝から吹いていた場所は変えない。
  if(s.breeze){const a=morning(s);s.breeze=[...new Set([...s.breeze,...a])].slice(0,a.length)}
  s.active=letters.findIndex(l=>l[0]===s.rank);
  s.ended=s.rank===5;
  return true;
}
return {goods,names,people,work,types,need,boons,letters,replies,fresh,lv,count,population,can,available,price,build,wind,plan,open,check,trip,deliver,levelReady,ascend};
})();
if(typeof module!=='undefined')module.exports=Realm;

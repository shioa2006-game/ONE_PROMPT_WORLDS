/* 願いの主役と、そこで始まる日課 */
const Story=(()=>{
 const near=(list,count=1)=>({near:list.split(' '),count});
 const road=list=>({road:list.split(' '),count:1});
 const water={count:1,water:true};
 function wish(at,title,speech,place,needs,name,thanks,doing,thought){
  return {at,title,speech,place:place.split(' '),needs,name,thanks,doing,thought};
 }
 const cast=[
 {name:'リコ',job:'旅のパン職人',color:'#bb5238',wishes:[
  wish(0,'はじまりのパン','旅のかまどはもう卒業。花のそばにパン屋を開きたいな。','bakery',[near('flower')],'花かおるパン屋','風で花びらが一枚、パンにぺたり。ふふっ、これをうちの印にしよう！','花びらパンを焼いている','ほら、今日の一枚目！'),
  wish(3,'空をこねる','海風で麦を挽いたら、ふかふかの雲パンができそう。お店まで粉を運ぶ道もね。','mill',[near('wheat flower',2),road('bakery')],'雲を挽く風車','粉の袋を抱えて帰ったら、白い足跡がずっとお店まで。道に迷う心配はないね。','風に合わせて麦を挽いている','ひと袋、ふた袋っと。'),
  wish(10,'ひとつ多い椅子','前はひとりで食べてた朝ごはん。今は、いくつ席があっても足りないや。','picnic cafe',[near('bench stall',2),road('bakery'),near('tree arch')],'おかわり広場','ひとつ多く椅子を出すの。いつか旅をしてた頃の私みたいな子が来るでしょ？','遅い朝食をふるまっている','はい、お隣どうぞ！')
 ]},
 {name:'フィン',job:'エルフの花師',color:'#428054',wishes:[
  wish(1,'川の声をきく木','波の音を葉っぱに覚えさせたいんだ。木陰に座れるか、花があればいいな。','tree',[water,near('bench flower')],'さざなみの木','耳を当ててみて。海の音、川の音、それから……きみの足音も覚えたよ。','幹に耳を当てている','あ、また来てくれた。'),
  wish(3,'虹の生まれる庭','雨のない日も、ちいさな虹を見られたら。水しぶきを花で囲ってみようよ。','fountain',[near('flower tree',3),near('bench path')],'七色のしずく','虹の端っこを虫が歩いてた。ぼくたちより先にこの庭を見つけたんだね。','花と虫に水をまいている','虹のたね、いる？'),
  wish(10,'遠い森の入口','故郷の森には、くぐると背が伸びる門があったよ。水音をたどって行けるんだ。','arch tree',[near('tree flower',3),road('fountain'),near('lamp crystal')],'背くらべの森','あれ、くぐっても背が変わらない。そうか。もうここでも、大人になれるんだ。','枝に背丈の印を刻んでいる','去年の印はこのへん。')
 ]},
 {name:'ガルド',job:'元近衛騎士',color:'#a46232',wishes:[
  wish(2,'ただいまの道','橋の向こうまで、焼きたての匂いがしたぞ。宿からパン屋へ、迷わぬ道が欲しいな。','inn',[road('bakery')],'麦の穂の宿','「ご到着です」なんて堅苦しいな。よし、今夜からは全員に「おかえり」だ！','旅人の荷物を預かっている','おう、おかえり！'),
  wish(5,'剣を置いた手','この手で鍋や小さな鈴を作ってみたい。日が暮れても宿へ帰れるようにしてくれるか。','smith',[near('lamp'),road('inn')],'夕鈴の鍛冶屋','最初の鈴だ。どこに付けようか迷って、自分の靴にした。子どもがすぐ見つけてくれる。','旅の鈴を磨いている','ちりん。いい音だ。'),
  wish(12,'扉のない城','守りたかったのは、笑って帰れる場所だ。宿へ続く、誰でも入れる城か広場を頼む。','castle stage',[near('banner arch',2),near('lamp bench'),road('inn')],'扉のない城庭','合言葉は「ただいま」。……何だ、全員知ってたか。こりゃ見張りは要らんな！','子どもに礼の仕方を教えている','胸を張って、一礼！')
 ]},
 {name:'ミナ',job:'見習い魔女',color:'#8055a8',wishes:[
  wish(4,'本は暗がりが苦手','私じゃないよ。本がおばけを怖がるの。明るくて、葉っぱが窓を叩く書庫がいい。','library',[near('lamp'),near('tree flower')],'夜ふかし書庫','おばけのお客さんが来たよ。ううん、ちっとも怖くなかった。貸出札、書いてくれたし。','宙に浮いた本を戻している','しーっ。本が寝てる。'),
  wish(6,'真夜中の朗読会','夜しか会えない友達が増えちゃって。書庫から灯りの集まるところまで案内したいな。','chapel cafe',[near('lamp',2),road('library')],'月の朗読室','ろうそくを消しても、みんなが光ってるから読めた。最後の一行まで、ちゃんと。','小声で冒険譚を読んでいる','次の頁、めくって。'),
  wish(12,'水鏡の向こう','水辺に魔法の光を置こう。空に浮かぶ街にも、私の声が届くかもしれない。','crystal observatory',[water,near('lamp flower',2),road('library chapel')],'逆さまの空','「友達になって」って唱えたら「もうなってる」だって。向こうの私は素直だなぁ。','水面に言葉を浮かべている','裏返すと読めるよ！')
 ]},
 {name:'スイ',job:'旅猫の仕立屋',color:'#b75273',wishes:[
  wish(6,'窓越しの注文','お隣の窓から、糸や布をひょいと渡せるお店が夢でした。花の刺繍も練習したいわ。','atelier',[near('cottage stall'),near('flower tree')],'おとなり仕立店','窓の向こうに山ほど布が。最初の注文は、この街の色で旗を一枚、ですって。','布に花模様を写している','尻尾の穴も忘れずに。'),
  wish(8,'風の試着室','風にも服を縫ってみたの。旗や花を飾った門で、お披露目しましょう。','arch stall',[near('banner flower',2),road('atelier')],'そよ風の衣装市','あら、風ったら気に入って脱いでくれないわ。季節ごとに縫ってあげましょうね。','旗のほつれを直している','その色、よく似合う。'),
  wish(12,'舞台は街角に','晴れ着を着たら、みんな主役。工房から続く花道の先に、お席と飾りをお願いね。','stage castle',[near('bench picnic',2),near('banner arch'),road('atelier')],'星縫いの舞台','裾にこっそり街の地図を縫ったの。踊ってくるりと回れば、ほら、あなたの街。','衣装の裾を合わせている','そこで、くるりと。')
 ]},
 {name:'ノア',job:'星読みの青年',color:'#406caa',wishes:[
  wish(8,'海に降る星','塔から水面の星を数えたい。明け方まで付き合う人に休む場所もほしいな。','observatory',[water,near('bench picnic'),near('lamp flower')],'潮騒の天文台','一つだけ、泳ぐ星があるんだ。……魚かな。明日も同じ時間に来てみよう。','星の位置を記録している','昨日より、少し西へ。'),
  wish(9,'落としもの係','空ばかり見て、家の鍵を落としたよ。塔から目印のある家まで道をつないでくれる？','cottage inn',[near('banner tree',2),road('observatory')],'北極星の家','玄関に鍵がかかったままだった。あの道を歩いていたら、やっと家に帰った気がしたよ。','玄関で星図を乾かしている','鍵、持った。よし。'),
  wish(13,'まだ名のない星座','見つけたよ。地上にも星座がある。塔と灯りの庭を線で結んでみたい。','crystal fountain',[near('lamp crystal',3),near('tree arch'),road('observatory')],'地上の星座','地図に線を引けば、あの日の足跡が星座になる。名前を付けるのは、きみだよ。','地上の星図を描いている','ここが、一等星。')
 ]}
 ];
 function phase(s,i){return s.hearts.filter(h=>h.who===i).length}
 function active(s,i=s.who){
  const q=cast[i]?.wishes[phase(s,i)];
  return q&&q.at<=s.hearts.length?q:null;
 }
 const here=(s,i)=>cast[i].wishes[0].at<=s.hearts.length;
 function next(s){
  const eligible=cast.map((c,i)=>i).filter(i=>active(s,i));
  return eligible.sort((a,b)=>phase(s,a)-phase(s,b)||active(s,a).at-active(s,b).at)[0]??0;
 }
 const names=ks=>ks.map(k=>Town.items[k].name).join('・');
 function need(n){return n.water?'川・海・泉に接する':n.road?names(n.road)+' と小道で結ぶ':'周りに '+(n.count>1?names(n.near)+' 計':n.near.map(k=>Town.items[k].name).join('か'))}
 return {cast,phase,here,active,next,names,need};
})();

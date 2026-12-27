/* 一般住民の見た目と名前。髪型・髪色・肌・服・小物の組み合わせで描き分ける。
   0〜7 番は本編の8人（シオン・エルナ・バルド・ミルカ・テオ・リナ・ユール・オルド）。 */
const Looks=(()=>{
 'use strict';
 const L=[
  {name:'マルタ',job:'パン焼き',hair:7,coat:'rose',lock:12,bun:1,dress:1,apron:1,accent:'white'},
  {name:'ハンス',job:'大工',hair:3,coat:'olive',lock:8,face:1,beard:1,vest:1,accent:'leather'},
  {name:'ニーナ',job:'花売り',hair:5,coat:'green',lock:11,long:1,dress:1,accent:'gold'},
  {name:'ヨナス',job:'漁師',hair:0,coat:'navy',lock:13,face:1,cap:1,accent:'slate'},
  {name:'アガタ',job:'仕立屋',hair:1,coat:'plum',lock:9,dress:1,accent:'rose'},
  {name:'ルカ',job:'配達人',hair:2,coat:'sky',lock:10,strap:1,bag:-8,accent:'orange'},
  {name:'グレタ',job:'農家',hair:7,coat:'linen',lock:12,scarf:1,dress:1,apron:1,accent:'rust'},
  {name:'オットー',job:'農家',hair:8,coat:'olive',lock:8,face:3,hat:'straw',accent:'leather'},
  {name:'エマ',job:'薬草係',hair:6,coat:'teal',lock:9,long:1,cape:1,accent:'gold'},
  {name:'カール',job:'鍛冶屋',hair:0,coat:'leather',lock:8,face:2,beard:1,apron:1,accent:'slate'},
  {name:'ペトラ',job:'宿の女将',hair:3,coat:'wine',lock:12,bun:1,dress:1,apron:1,accent:'gold'},
  {name:'ティム',job:'船乗り',hair:5,coat:'white',lock:13,scarf:1,accent:'blue'},
  {name:'ソフィ',job:'帳簿係',hair:2,coat:'blue',lock:11,pony:1,dress:1,accent:'rust'},
  {name:'フリッツ',job:'木こり',hair:1,coat:'rust',lock:10,face:1,beard:1,accent:'leather'},
  {name:'クララ',job:'紅茶屋',hair:9,coat:'linen',lock:9,dress:1,apron:1,accent:'rose'},
  {name:'エミル',job:'学び手',hair:7,coat:'navy',lock:11,collar:1,accent:'gold'},
  {name:'ローザ',job:'果樹園',hair:0,coat:'orange',lock:10,scarf:1,dress:1,face:2,accent:'green'},
  {name:'マックス',job:'荷揚げ',hair:8,coat:'slate',lock:8,face:1,vest:1,accent:'rust'},
  {name:'イルマ',job:'織り手',hair:4,coat:'plum',lock:12,bun:1,dress:1,cape:1,accent:'gold'},
  {name:'ノア',job:'見習い',hair:5,coat:'teal',lock:13,face:3,strap:1,accent:'orange'},
  {name:'ヘレナ',job:'司書',hair:6,coat:'wine',lock:11,long:1,dress:1,collar:1,accent:'gold'},
  {name:'ヴィム',job:'水車番',hair:4,coat:'leather',lock:8,beard:1,hat:'plain',accent:'green'},
  {name:'リゼ',job:'菓子職人',hair:7,coat:'sky',lock:9,dress:1,apron:1,scarf:1,accent:'rose'},
  {name:'ブルーノ',job:'酒場の主',hair:3,coat:'green',lock:8,face:3,beard:1,apron:1,accent:'rust'},
  {name:'エルザ',job:'旅芸人',hair:9,coat:'gold',lock:10,cape:1,pony:1,accent:'plum'},
  {name:'ディルク',job:'灯台守',hair:4,coat:'blue',lock:8,beard:1,cap:1,cape:1,accent:'navy'},
  {name:'アニカ',job:'市場番',hair:2,coat:'olive',lock:12,pony:1,dress:1,apron:1,accent:'orange'},
  {name:'ミロ',job:'笛吹き',hair:1,coat:'green',lock:13,hat:'feather',collar:1,accent:'gold'},
  {name:'ドーラ',job:'畑仕事',hair:3,coat:'sky',lock:9,face:1,hat:'straw',dress:1,accent:'blue'},
  {name:'イザーク',job:'石工',hair:0,coat:'linen',lock:10,face:2,vest:1,accent:'wine'},
  {name:'ユリア',job:'歌い手',hair:5,coat:'rose',lock:11,long:1,dress:1,accent:'plum'},
  {name:'パウル',job:'馬の世話',hair:8,coat:'rust',lock:13,face:3,strap:1,bag:-8,accent:'leather'},
  {name:'テレザ',job:'医師',hair:6,coat:'white',lock:12,bun:1,cape:1,dress:1,accent:'teal'},
  {name:'ゲルト',job:'衛兵',hair:1,coat:'navy',lock:8,cape:1,trim:1,collar:1,accent:'gold'},
  {name:'アイリ',job:'絵描き',hair:9,coat:'teal',lock:9,scarf:1,strap:1,bag:-8,accent:'plum'},
  {name:'ロルフ',job:'石炭運び',hair:0,coat:'wine',lock:10,face:1,cap:1,vest:1,accent:'slate'}
 ];
 const heroes=[['シオン','領主'],['エルナ','帳簿と段取り'],['バルド','大工頭'],['ミルカ','料理人'],['テオ','行商人'],['リナ','薬草師'],['ユール','吟遊詩人'],['オルド','元学者']]
  .map(([name,job],id)=>({id,name,job,hero:id<5}));
 for(const l of L)l.id=People.add(l);
 const extra=['アルマ','ベック','シグナ','ダン','エッダ','フィン','ギルダ','ホルガー','イェンス','カヤ','レオ','メリ','ニルス','オルガ','ペール','リタ','スヴェン','ティナ','ウルス','ヴェラ','ワルター','イングリ','ヨルク','ツィラ','ベルタ','コンラート','デリア','エッボ','フリーダ','ゲオルク','ヒルダ','イダ','ユスト','キルステン','ランベルト','ミーナ','ノルベルト','オティリエ','パトリク','ラヘル','ザムエル','トルデ','ウーヴェ','ヴィレム','イルゼ','アドルフ','ビルギット','クヌート','ドリス','エリアス','ファニー','グンター','ヘディ','イーゴン','ユッテ','カミル','リディア','モーリッツ','ネレ','オスカー','ピア','ルドルフ','ジルケ','トーマ'];
 // n 番目の住民。37人目からは名前だけを変え、同じ見た目が隣り合いにくい順で使い回す。
 function person(n){
  if(n<heroes.length)return heroes[n];
  n-=heroes.length;if(n<L.length)return L[n];
  const b=L[(n*7+3)%L.length];return {...b,name:extra[(n-L.length)%extra.length]}
 }
 return {list:L,heroes,person,length:L.length}
})();

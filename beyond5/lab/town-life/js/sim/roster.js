/* 人物の名簿。職業・一日の型・好み・名前の一覧と、街の施設に合わせた割り当て。
   look は見た目の番号（0〜3 は最初の4人、8〜43 は render/looks.js の一覧の順）。sim は番号を覚えるだけで、絵は知らない。 */
const Roster=(()=>{
 'use strict';
 // ---- 一日の型。数字は時刻（24 を超えたら翌日）。
 // eat は食事に出る時間の幅、work は仕事、shop は買い物に出てよい幅。人ごと・日ごとに前後へずらして使う。
 const DAYS={
  dawn:{wake:4.4,bed:20.7,eat:[[4.5,5.6],[12.5,14.2],[17.8,19.6]],work:[[5.2,9],[9.4,12.5]],shop:[14.2,17]},
  sea:{wake:4.6,bed:21,eat:[[4.7,5.8],[11.6,13.4],[18,20]],work:[[5.4,11.5],[13.3,15]],shop:[15,18]},
  farm:{wake:5.2,bed:21.2,eat:[[5.3,6.4],[11.6,13.4],[18,20]],work:[[6.2,11.5],[13.2,17]],shop:[17,18.4]},
  craft:{wake:6,bed:22.2,eat:[[6.1,7.5],[11.8,13.6],[18.3,20.4]],work:[[7.6,11.7],[13.3,17.3]],shop:[17.3,18.5]},
  shop:{wake:6.3,bed:22.4,eat:[[6.4,7.8],[12,14],[18.6,20.7]],work:[[7.8,12.1],[13.3,18]],shop:null},
  cook:{wake:5.3,bed:22,eat:[[9.2,10.4],[14,15.3],[20,21.2]],work:[[5.9,9.2],[11,14],[17,20]],shop:[10.2,11]},
  inn:{wake:5.8,bed:22.6,eat:[[6,7.2],[13,14.6],[20,21.4]],work:[[7,10],[10.8,13],[15,20]],shop:[10,10.8]},
  tavern:{wake:8.6,bed:24,eat:[[8.8,10.4],[13.4,15],[18,19.2]],work:[[15,18],[19,23.5]],shop:[11,13]},
  office:{wake:6.5,bed:22.3,eat:[[6.6,8.1],[12,13.6],[18.4,20.5]],work:[[8.4,12],[13.3,17]],shop:[17,18.5]},
  free:{wake:7.2,bed:22.8,eat:[[7.3,9.2],[12,14],[18.5,20.6]],work:[[9.6,11.9],[14.2,16.6]],shop:[16.6,18.4]},
  night:{wake:14.6,bed:31,eat:[[14.8,16.4],[18,19.3],[30,31]],work:[[19.3,24],[24.5,29.6]],shop:[16.4,18]},
  keeper:{wake:9,bed:26.4,eat:[[9.2,10.8],[13,14.6],[18.8,20.2]],work:[[16.5,18.8],[20.2,25.8]],shop:[11,13]},
  // ---- 最初の4人。council は開拓会議。
  lord:{wake:6.6,bed:23,eat:[[6.8,8.2],[12,13.5],[18,19.8]],work:[[8.4,10.9]],tour:[[10.9,12],[13.8,16]],council:true},
  aide:{wake:6.2,bed:22.6,eat:[[6.3,7.7],[12.2,13.7],[18.2,20]],work:[[8,10.3],[13.7,16.3]],look:[[10.4,11.7]],council:true},
  chief:{wake:5.9,bed:22.6,eat:[[6,7.2],[11.7,13.3],[17.6,19.4]],work:[[7.4,11.6],[13.3,16.8]],council:true},
  chef:{wake:5,bed:22.4,eat:[[9.3,10.2],[14,15],[19.7,20.6]],work:[[5.6,9.2],[11.2,13.9],[16.9,19.6]],look:[[10.2,11.1]],council:true}
 };
 // ---- 職業。at は職場になる建物、yard は屋外の持ち場の探し方（places.js）、day は一日の型。
 // roam は決まった職場を持たず街を回る仕事。
 const JOBS={
  lord:{name:'領主',at:['hall','manor','castle','desk','royal'],yard:'desk',day:'lord'},
  aide:{name:'領主補佐官',at:['hall','manor','castle','desk'],yard:'desk',day:'aide'},
  chief:{name:'開拓大工',at:['workshop','sawmill','smithy','wagon'],yard:'craft',day:'chief'},
  chef:{name:'料理人',at:['diner','hearth','inn'],yard:'cook',day:'chef'},
  baker:{name:'パン職人',at:['bakery'],yard:'store',day:'dawn'},
  fisher:{name:'漁師',at:['fisher'],yard:'sea',day:'sea'},
  farmer:{name:'農夫',at:['farmhouse','barn'],yard:'field',day:'farm'},
  miller:{name:'粉ひき',at:['windmill'],yard:'mill',day:'farm'},
  carpenter:{name:'大工',at:['workshop','sawmill'],yard:'craft',day:'craft'},
  smith:{name:'鍛冶屋',at:['smithy'],yard:'craft',day:'craft'},
  woodcutter:{name:'木こり',at:['sawmill','workshop'],yard:'wood',day:'craft',out:.92},
  docker:{name:'荷揚げ人',at:['warehouse'],yard:'dock',day:'craft'},
  merchant:{name:'商人',at:['store'],yard:'store',day:'shop'},
  florist:{name:'花屋',at:['florist'],yard:'garden',day:'shop'},
  seller:{name:'市場の売り子',at:['stall'],yard:'store',day:'shop'},
  teahouse:{name:'紅茶店の店員',at:['tea'],yard:'serve',day:'shop'},
  cook:{name:'料理人',at:['diner','inn'],yard:'serve',day:'cook'},
  innkeeper:{name:'宿屋の主人',at:['inn'],yard:'serve',day:'inn'},
  taverner:{name:'酒場の主人',at:['tavern'],yard:'serve',day:'tavern'},
  clerk:{name:'役場の書記',at:['hall','manor'],yard:'store',day:'office'},
  priest:{name:'教会の世話人',at:['church'],yard:'garden',day:'office'},
  keeper:{name:'灯台守',at:['lighthouse'],yard:'store',day:'keeper'},
  courier:{name:'配達人',roam:'round',day:'craft'},
  watch:{name:'夜警',roam:'patrol',day:'night'},
  artist:{name:'絵描き',roam:'art',day:'free'},
  hand:{name:'手伝い',roam:'round',day:'craft'},guest:{name:'旅人',day:'free'}
 };
 // ---- 好み。まわりの景観への重み。like は画面での呼び名。
 const LIKES={
  flower:{name:'花',flower:26},quiet:{name:'静かな場所',quiet:15,bustle:-22},water:{name:'水辺',water:26},nature:{name:'自然',tree:22,flower:5},
  food:{name:'食べること',food:12},talk:{name:'おしゃべり',bustle:8},lively:{name:'にぎやかな場所',bustle:22,sight:6},book:{name:'読書',quiet:12,flower:4,soft:.8},
  fish:{name:'釣り',water:10},drink:{name:'お酒'},novel:{name:'新しいもの'}
 };
 const LEAN={fisher:['water','fish'],farmer:['nature'],florist:['flower'],merchant:['lively','novel'],seller:['talk','lively'],baker:['food'],cook:['food'],smith:['drink'],carpenter:['drink','nature'],docker:['drink','talk'],clerk:['book','quiet'],priest:['quiet','flower'],artist:['nature','water'],watch:['quiet'],teahouse:['flower','book'],taverner:['talk','drink'],courier:['talk','novel'],woodcutter:['nature']};

 // ---- 名前と見た目。[名前, 性別の見た目 f/m, 職業, 仕事の呼び名（職業名と違うとき）]
 const CAST=[
  ['マルタ','f','baker'],['ハンス','m','carpenter'],['ニーナ','f','florist'],['ヨナス','m','fisher'],['アガタ','f','merchant','仕立屋'],['ルカ','m','courier'],
  ['グレタ','f','farmer'],['オットー','m','farmer'],['エマ','f','priest','薬草係'],['カール','m','smith'],['ペトラ','f','innkeeper','宿の女将'],['ティム','m','docker','船乗り'],
  ['ソフィ','f','clerk','帳簿係'],['フリッツ','m','woodcutter'],['クララ','f','teahouse'],['エミル','m','artist','学び手'],['ローザ','f','farmer','果樹園の世話人'],['マックス','m','docker'],
  ['イルマ','f','merchant','織り手'],['ノア','m','carpenter','大工の見習い'],['ヘレナ','f','clerk','司書'],['ヴィム','m','miller'],['リゼ','f','baker','菓子職人'],['ブルーノ','m','taverner'],
  ['エルザ','f','artist','旅芸人'],['ディルク','m','keeper'],['アニカ','f','seller'],['ミロ','m','artist','笛吹き'],['ドーラ','f','farmer'],['イザーク','m','carpenter','石工'],
  ['ユリア','f','artist','歌い手'],['パウル','m','courier','馬の世話係'],['テレザ','f','priest','医師'],['ゲルト','m','watch'],['アイリ','f','artist'],['ロルフ','m','smith','炭焼き']
 ];
 const NAMES={
  f:'アルマ シグナ エッダ ギルダ カヤ メリ オルガ リタ ティナ ヴェラ イングリ ツィラ ベルタ デリア フリーダ ヒルダ イダ キルステン ミーナ オティリエ ラヘル トルデ イルゼ ビルギット ドリス ファニー ヘディ ユッテ リディア ネレ ピア ジルケ アネッテ ロッテ マイケ ゾフィア カーリン エルケ'.split(' '),
  m:'ベック ダン フィン ホルガー イェンス レオ ニルス ペール スヴェン ウルス ワルター ヨルク コンラート エッボ ゲオルク ユスト ランベルト ノルベルト パトリク ザムエル ウーヴェ ヴィレム アドルフ クヌート エリアス グンター イーゴン カミル モーリッツ オスカー ルドルフ トーマ アルノー ベルント ディーター エーリク フランツ ヘルマン'.split(' ')
 };
 const HEROES=[
  {name:'シオン',look:0,job:'lord',likes:['water','talk','novel'],pace:2.15},
  {name:'エルナ',look:1,job:'aide',likes:['flower','quiet','book'],pace:2.1},
  {name:'バルド',look:2,job:'chief',likes:['water','drink','lively'],pace:1.95},
  {name:'ミルカ',look:3,job:'chef',likes:['food','water','novel'],pace:2.3}
 ];
 // 施設の数に応じて職を割り振る順番。上から順に、空きのある職場へ一人ずつ入れ、最後まで来たら先頭へ戻る。
 const ORDER=['baker','farmer','innkeeper','merchant','fisher','seller','taverner','smith','watch','docker','cook','clerk','seller','farmer','courier','florist','carpenter','teahouse','fisher','priest','miller','seller','docker','artist','keeper','woodcutter','farmer','merchant','seller','carpenter','docker','artist','cook','clerk'];
 // 街を回る職は、人口に対する上限を決めておく。
 const ROAMERS={watch:18,courier:20,artist:12,hand:1};
 return {DAYS,JOBS,LIKES,LEAN,CAST,NAMES,HEROES,ORDER,ROAMERS}
})();

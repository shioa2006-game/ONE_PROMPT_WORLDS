/* 1582年調査案 R。旧三案の原データは保持し、地図の読込み時に一度だけ組み替える。
 * 典拠と年代の限界は資料24・25、データから作る一覧は26。経緯度・範囲・能力は設計値。
 */
(function (W) {
  'use strict';
  if (typeof location !== 'undefined' && ['S','M','L'].includes(new URLSearchParams(location.hash.slice(1)).get('v'))) return;
  W.research = true;
  W.previous = { territory: W.territory, standard: W.derive('M'), provinces: structuredClone(W.provinces) };
  W.variants = [{id:'R', name:'調査反映', note:'1582年の政治勢力と交易拠点を再検討した推奨案'}];
  W.variantOrder.R = 0;
  W.replacements = {};
  W.regions.push({id:'naf',name:'北アフリカ沿岸',stage:3});
  W.stages[2].note = 'ユーラシアと北アフリカの主要拠点。駐留と反乱';
  const P = W.provinces;
  W.changeFor = id => W.replacements[id] ? '移設' : W.previous.standard.byCity.has(id) ? '継続' : '追加';
  const prov = id => P.find(p=>p.id===id);
  const city = id => W.cities.find(c=>c.id===id);
  const nation = id => W.nations.find(n=>n.id===id);
  const area = id => W.areas.find(a=>a.id==='a_'+id);
  const assign = (id, district) => {
    for (const a of W.areas) a.provs = a.provs.filter(k=>k!==id);
    area(district).provs.push(id);
  };
  const move = (src,dst,pred) => {
    const a = prov(src);
    prov(dst).anchors.push(...a.anchors.filter(([x,y])=>pred(x,y)));
    a.anchors = a.anchors.filter(([x,y])=>!pred(x,y));
  };
  function anchors(id, ...pts) { prov(id).anchors.push(...pts); }
  function zone(id,name,kind,initial,reason,pts=[]) {
    let p = prov(id);
    if (!p) { p = {id,anchors:[]}; P.push(p); }
    Object.assign(p,{name,kind:kind==='E'?'out':'wild',landType:kind,initial,reason});
    anchors(id,...pts);
  }
  // 詳細案から独立勢力と港、遠隔地の受け皿を選ぶ。残りは旧標準の統合規則を使用。
  const use = new Set('karakorum fuzhou udaipur sitawaka mrauku thanhhoa lovek ava pajang ternate tbilisi astrakhan dublin genoa samarkand danzig lubeck'.split(' '));
  for (const c of W.cities) {
    const p = prov(c.prov);
    if (c.v==='L' && !use.has(c.id)) {
      if (!p.alt?.M?.p) throw Error('統合先なし '+c.id);
      p.alt.R = {...p.alt.M};
      p.nation = prov(p.alt.R.p).nation;
    } else {
      c.v='R';
      c.role=c.role.replace(/詳細案のみ[。・]?/g,'').trim() || '地域の中心';
    }
  }
  W.cities = W.cities.filter(c=>c.v==='R');
  W.nations = W.nations.filter(n=>W.cities.some(c=>c.nation===n.id));
  W.relations = W.relations.filter(r=>nation(r.a)&&nation(r.b));
  for (const [id,name,culture] of [
    ['maghreb','マグリブ西部','ot'],['ifriqiya','チュニス・トリポリ','ot'],['gulf','アラビア湾岸','ot'],
    ['alps','アルプス諸邦','eu'],['caucasus','コーカサス','st'],['mekong','メコン中流・下流','ic'],
    ['spice','スラウェシ・香料諸島','ns'],['sumatra','スマトラ','ns'],['hills','ヒマラヤ南麓','sa'],
    ['sind','インダス下流','sa'],['philippines','フィリピン諸島','ns'],['ireland','アイルランド','eu']
  ]) W.areas.push({id:'a_'+id,name,culture,provs:[]});
  for(const [p,a] of Object.entries({georgia:'caucasus',cambodia:'mekong',maluku:'spice',aceh:'sumatra',
    luzon:'philippines',p_dublin:'ireland'})) assign(p,a);
  area('egypt').name='ナイル・紅海';
  // 人口を史料で絞れない場合は未設定。国力七段組は旧設計と同じ順の相対値。
  function polity(id,name,label,ruler,color,culture,persona,r,role,basis) {
    W.nations.push({id,name,label,ruler,color:'#'+color,culture,persona,r:[...r].map(Number),pop:[null,null,'?'],
      role,strong:role,weak:'一拠点を失うと存続が難しい',basis:'【簡略化】'+basis});
  }
  function base(id,name,lon,lat,n,province,region,district,tier,port,feat,role,works=[],culture=nation(n).culture) {
    const [pid,pname]=province.split('/');
    if(!prov(pid)) P.push({id:pid,anchors:[]});
    const p=prov(pid);
    delete p.kind;
    Object.assign(p,{name:pname,nation:n,region,culture,alt:null});
    anchors(pid,[lon,lat]); assign(pid,district);
    W.cities.push({id,name,nation:n,prov:pid,lon,lat,v:'R',tier,port:!!port,feat,role,works});
  }
  // 位置を差し替えたときは道路・航路・商館も同時に変更する。
  function replace(old,id,name,lon,lat,feat) {
    W.replacements[id]=old;
    const c=city(old);
    Object.assign(c,{id,name,lon,lat,feat});
    anchors(c.prov,[lon,lat]);
    for (const r of [...W.roads,...W.sealanes]) {
      r.via=r.via.map(p=>p===old?id:p);
      for(const k of ['from','to']) if(r[k]===old) r[k]=id;
    }
    for(const s of W.posts) if(s.host===old) s.host=id;
    for(const s of Object.values(W.landings)) if(s[1]===old) s[1]=id;
    for(const n of Object.keys(W.capitals)) if(W.capitals[n]===old) W.capitals[n]=id;
  }
  polity('swiss','スイス盟約者団','スイス','諸邦の代表','b9515b','eu','守勢','2341311','峠と都市の防衛','ベルンを代表に選ぶ。盟約諸邦の単一首都を意味しない。周辺同盟地も含む');
  base('bern','ベルン',7.45,46.95,'swiss','w_swiss/盟約諸邦・周辺同盟地','weu','alps',2,0,'アーレ川沿い。チューリヒと山岳諸邦も代表','ライン上流とアルプスの通路');
  polity('savoy','サヴォイア公国','サヴォイア','カルロ・エマヌエーレ1世','729cbe','eu','守勢','2232321','峠の両側を結ぶ','1563年の遷都後。シャンベリとニースを含める');
  base('turin','トリノ',7.69,45.07,'savoy','w_savoy/サヴォイア・ピエモンテ','weu','alps',2,0,'ポー川上流の公都','フランスと北イタリアの境');
  polity('tyrone','ティロンのオニール氏ほか','ゲール諸侯','オニール氏諸派','74914e','eu','守勢','1232211','西部・北部の地域支配','アルスターを中心に西部の諸侯もまとめる。統一政権を仮定しない');
  base('dungannon','ダンガノン',-6.77,54.5,'tyrone','w_ireland/アルスターと西部諸侯','weu','ireland',1,0,'ティロンの代表地','ダブリン側への対抗軸');
  move('p_dublin','w_ireland',(x,y)=>x<-8.35&&y>52.45);
  prov('p_dublin').name='ペイルと南部の王権側';
  city('dublin').feat='王権側を代表。南部でも実効支配はまだら';
  replace('brussels','tournai','トゥルネー',3.39,50.61,'1581年に王軍が奪回した要地。ブリュッセル再占領は1585年');
  move('sp_netherlands','netherlands',(x,y)=>y>=50.8);
  prov('sp_netherlands').name='エノー・アルトワと王党派諸州';
  prov('netherlands').name='反乱諸州・ブラバント主要都市';
  nation('spain').basis='【簡略化】イベリアの王領、南イタリア、ミラノ、低地地方の王党派側、オラン、マニラとセブ。ポルトガルとは同君連合。新大陸は航路のみ';
  nation('netherlands').basis='【簡略化】1581年の主権放棄宣言後。北部だけに限定せず、ブリュッセルなど反乱側の都市も含む。帰属は流動的';
  polity('saadi','モロッコ（サアド朝）','サアド朝','アフマド・アルマンスール','ad6146','ot','商人','3333332','アトラス山麓と大西洋交易','フェズも含め、沿岸のイベリア系小要塞は省略。1591年の南征後の範囲を用いない');
  base('marrakesh','マラケシュ',-7.99,31.63,'saadi','x_morocco/サアド朝主要部','naf','maghreb',2,1,'王都。港印はサフィ方面の大西洋岸を代表','隊商と大西洋交易の接点');
  base('algiers','アルジェ',3.06,36.75,'ottoman','x_maghreb/アルジェ州沿岸','naf','maghreb',2,1,'オスマンの西地中海拠点。地方政権の裁量を含む','海峡と中部地中海を結ぶ',['nav']);
  base('tunis','チュニス',10.17,36.81,'ottoman','na_tunis/チュニス州沿岸','naf','ifriqiya',2,1,'1574年以降のオスマン支配','シチリア海峡の対岸');
  base('tripoli','トリポリ',13.19,32.89,'ottoman','na_tripoli/トリポリ州沿岸','naf','ifriqiya',1,1,'1551年以降の港と東方の沿岸拠点','ナイル方面への中継');
  move('x_maghreb','na_tripoli',x=>x>=12);
  move('x_maghreb','na_tunis',x=>x>=7.8);
  base('oran','オラン',-0.63,35.7,'spain','na_oran/オラン・メルスエルケビール','naf','maghreb',1,1,'スペインの沿岸飛び地','アルジェとイベリアの間の小港',[],'ot');
  move('x_maghreb','na_oran',x=>x<0);
  anchors('x_maghreb',[-.9,35.48],[-.32,35.68],[-.64,35.36],[-1.3,35.28],[-.2,35.3],[.9,36.1],[7.5,36.8]);
  anchors('na_tunis',[8.8,36.5],[9.3,35.7],[10.7,35.75]);
  move('x_africa','na_tripoli',(x,y)=>x===25.3&&y>31);
  anchors('na_tripoli',[24.6,31.9],[12.6,32.6],[14.3,32.5],[19.9,31.3]);
  base('alexandria','アレクサンドリア',29.91,31.2,'ottoman','na_delta/ナイル下流と地中海岸','naf','egypt',2,1,'地中海側の港。内陸のカイロは紅海側の港を代表','穀物と地中海航路');
  move('ot_egypt','na_delta',(x,y)=>y>30.65&&x<32.4||x<30);
  prov('ot_egypt').region='naf'; prov('ot_egypt').name='カイロ・ナイル中流とスエズ';
  city('cairo').feat='ナイル沿いの中枢。紅海側はスエズを代理';
  nation('ottoman').basis='【簡略化】アルジェ・チュニス・トリポリの地方政権、ヒジャーズの間接支配、バルカンの属領は同じ色でまとめる。各攻略拠点は別々に移転';
  zone('sahara','サハラ北縁の砂漠','D','砂漠・隊商路','港の後背限界。オアシスと縦断交易を認め、広大な乾燥地の一括移転を避ける');
  move('x_africa','sahara',(x,y)=>y>=20&&x<30);
  anchors('sahara',[-10,28.5],[-4,29.6],[1,32],[7,32.6],[12.5,31],[18,29.5],[21.5,30],[26,29],[29,26.5]);
  zone('x_africa','アフリカ内陸・東岸諸国','E','ソンガイ・エチオピア・スワヒリ諸港ほか','都市・王国・交易圏がある。今回の南限は地中海沿岸とナイル流域の一部');
  zone('x_australia','豪州北端の諸共同体','E','先住諸集団','居住域。地図の端で攻略対象から除外');
  // 離れた大陸の領地、地中海の主要島をイタリア本土と切り離す。
  W.areas.push({id:'a_central_sea',name:'地中海中央の島々',culture:'md',provs:[]},
    {id:'a_east_sea',name:'東地中海の島々',culture:'md',provs:[]});
  polity('order','聖ヨハネ騎士団','マルタ騎士団','騎士団総長','93504d','md','守勢','1231444','港の防衛と航路監視','授封関係を持つ島を自律した攻略主体にする');
  base('valletta','ヴァレッタ',14.51,35.9,'order','malta/マルタ諸島','weu','central_sea',1,1,'騎士団の拠点港','シチリアと南岸を結ぶ',['nav']);
  base('palermo','パレルモ',13.36,38.12,'spain','sicily/シチリア','weu','central_sea',2,1,'島の西部の都市。メッシーナを併せる','海峡と北アフリカへの海路',[],'md');
  base('cagliari','カリャリ',9.11,39.22,'spain','sardinia/サルデーニャ','weu','central_sea',1,1,'スペイン王権下の島の南岸','ティレニア海とマグリブの間',[],'md');
  base('dole','ドール',5.49,47.09,'spain','county/フランシュ＝コンテ','weu','alps',1,0,'ブルゴーニュ伯領の中心','低地地方への通路',[],'eu');
  base('candia','カンディア',25.13,35.34,'venice','crete/クレタ','weu','east_sea',1,1,'ヴェネツィアの島嶼領','アドリア海とエジプトの中継');
  base('nicosia','ニコシア',33.37,35.17,'ottoman','cyprus_isle/キプロス','was','east_sea',1,1,'1571年までに占領。港はファマグスタを代理','レヴァントへの中継',[],'md');
  move('sp_naples','malta',(x,y)=>y<36);
  move('sp_naples','sardinia',x=>x<11);
  move('sp_naples','sicily',(x,y)=>y<38.2);
  move('sp_milan','county',(x,y)=>y>46);
  move('ot_anatolia','cyprus_isle',(x,y)=>y<35.5);
  move('venice','crete',(x,y)=>y<36);
  prov('sp_milan').name='ミラノ公国'; prov('sp_naples').name='ナポリ王国本土';
  prov('venice').name='ヴェネツィアとアドリア沿岸';
  W.roads.find(r=>r.id==='spanish').via=['milan','turin',[5.92,45.57],'dole',[6.13,49.61],'tournai'];
  anchors('fr_north',[3.6,49.8],[4.7,49.65],[5.6,48.2]);
  anchors('sp_netherlands',[3.7,50.19],[5.88,49.83]);
  anchors('dc_bijapur',[74.35,15.24],[74.35,14.83],[73.75,15.92]);
  anchors('iran_south',[56.3,27.21],[56.8,27.15],[55.49,26.66],[57.1,26.85]);
  prov('hormuz').name='ホルムズ島と近隣の島';
  anchors('w_arabia',[47.4,26.7],[51.8,24.3]);
  // 草原の宿営地は遊牧範囲の代表点。都市の固定境界と同じ精度を意味しない。
  polity('oirat','オイラト諸部','オイラト','諸部の首長','bba158','st','遊牧','1234111','山麓の牧地と北回りの道','四オイラトの広域連合を一拠点に圧縮。後世のジュンガル国家は置かない');
  base('altai','アルタイ山麓の宿営地',89.5,48.5,'oirat','w_dzungar/アルタイ・西モンゴル牧地','ias','steppe',1,0,'季節移動圏の代表点。位置は仮置き','山麓と草原の中継',['cav']);
  polity('nogai','ノガイ諸部','ノガイ','諸ミールザー','7ba16a','st','遊牧','1224111','ヤイク川の牧地','サライチク周辺の宿営を代表させる。破壊前の市街規模は仮定しない');
  base('yaik','ヤイク川の宿営地',51.72,47.5,'nogai','w_nogai/カスピ海北東岸の牧地','ias','steppe',1,0,'河畔の冬営地を抽象化','ヴォルガとホラズムを結ぶ',['cav']);
  city('karakorum').name='オルホン河畔'; city('karakorum').feat='カラコルム旧址付近でハルハの移動圏を代表';
  city('karakorum').role='漠北の草原の中継点';
  replace('hetuala','jianzhou','建州の集落群',124.85,41.73,'建州諸部の代表地点。後年の王都を先取りしない');
  Object.assign(nation('jurchen'),{ruler:'建州・海西の諸首長',basis:'【簡略化】建州と海西などの女真諸部を集約。統一以前として扱う'});
  Object.assign(nation('sibir'),{basis:'【簡略化】遠征年代に異説があり、イスケル陥落前の配置を採用。ロシアのシベリア横断を先取りしない'});
  nation('bukhara').ruler='イスカンダル（実権はアブドゥッラー）';
  nation('bukhara').basis='【簡略化】1582年中の勢力関係を圧縮。サマルカンド、バルフを含む。ヘラートは含まない';
  base('balkh','バルフ',66.9,36.76,'bukhara','balkh/バルフと北麓','ias','turan',2,0,'1573年に獲得した南方の要地','アム川と峠の分岐',['cav']);
  move('transoxiana','balkh',(x,y)=>y<37.5&&x>65);
  anchors('balkh',[65.8,36.7],[68.5,36.8],[66.3,35.8]);
  zone('w_pamir','パミール高地','D','高山・季節牧地','峠越えは可能。西の河谷とは扱いを分ける');
  zone('badakh','バダフシャーン河谷','C','山間諸勢力','ブハラの拡大途上。1584年前後の勢力変化を1582年の確定線にしない',[[70.6,37.2],[70,36.8]]);
  move('w_pamir','badakh',x=>x<71.5);
  zone('w_karakum','カラクム砂漠','D','乾燥地・井戸道','砂漠を一括でオアシス領にしない');
  zone('turkmen','コペトダグ北麓・トルクメン諸部','C','トルクメン諸集団','牧地と山麓の往来。帰属は変動',[[57,38.4],[59.2,37.5]]);
  move('w_karakum','turkmen',(x,y)=>y<=38.6);
  move('transoxiana','khorasan',(x,y)=>x<62&&y<38);
  anchors('khorasan',[62.18,37.66],[61.7,37.4]);
  prov('khorasan').name='ホラーサーン・メルヴのオアシス';
  zone('w_gobi','ゴビの乾燥帯','D','季節的往来','牧地の外縁。宿営と街道は南北の都市に寄せる');
  zone('w_takla','タクラマカン砂漠','D','砂漠内部','北道と南道のオアシスはヤルカンド側');
  zone('w_qinghai','チャンタン高原・柴達木','D','高寒・乾燥帯','湖周辺の会盟・放牧地を分離');
  zone('kokonor','青海湖の牧地','C','アムドの諸集団とモンゴル諸部','1578年の会見と高原の往来。一元的な支配者を置かない',[[100.4,36.9],[100.1,35.9]]);
  move('w_qinghai','kokonor',x=>x>98.2);
  zone('w_siberia','北方森林・ツンドラ','D','狩猟・採集・移動の地域','オビ・バイカル・レナなどの主要な居住・交易域を切り出した残部。無人という意味ではない');
  for(const [id,name,people,pts] of [
    ['ob','オビ中下流の河畔','ハンティ・マンシなど',[[67,63],[66.6,66],[70.8,61],[75,60.9],[78,59]]],
    ['yenisei','エニセイ上流','南シベリアの諸集団',[[91.5,53.5],[92.8,55.9],[94.5,51.7],[90.5,55]]],
    ['baikal','バイカル湖畔','ブリヤート系諸集団など',[[104.3,52.3],[106.7,53.5],[107.6,51.8],[109.8,53.9]]],
    ['lena','レナ中流の牧地','サハなどの諸集団',[[129.7,62],[128,61],[123,63],[133.3,62.8],[125,62.4]]]
  ]) {
    zone(id,name,'C',people,'河畔の居住・生業と交易を示す。境は地形からの推定。後世のロシア都市は置かない',pts);
    move('w_siberia',id,(x,y)=>pts.some(([a,b])=>Math.hypot((x-a)*.6,y-b)<1.6));
  }
  zone('w_amur','アムール・樺太の諸集団','C','ニヴフなどの漁撈・交易共同体','流域と海岸をまたぐ交易。南の女真との境は概略');
  move('w_ezo','w_amur',(x,y)=>y>46);
  zone('w_ezo','蝦夷地の交易圏','C','アイヌ諸集団と道南の和人拠点','道南での折衝と交易。小田原の攻略や日本統一では移転しない');
  zone('w_taiwan','台湾の諸社','C','西部平野・山地などの諸社','平地のシラヤなど多様な集落。明や琉球の直轄領とせず、後の植民拠点も置かない');
  zone('w_lapland','サーミの生活圏','C','サーミ諸共同体','狩猟・交易と重層的な徴税。北欧王国の排他的境界にしない');
  zone('w_wildfields','ドン河畔の草原','C','コサックなどの諸集団','草原の移動域。西のドニプロ川沿いを分離');
  zone('sich','ドニプロ下流','C','ザポロージャ・コサック','トマキウカのシーチ周辺。定まった国境を置かない',[[34.6,47.6]]);
  move('w_wildfields','sich',x=>x<37.3);
  zone('w_caucasus','北コーカサス諸侯','C','カバルダ・チェルケスなど','山麓の諸侯と峠道。ロシア・オスマンの影響が重なる');
  // 1578年以降の戦線を表す。トビリシの占領を全ジョージアの帰属に拡張しない。
  Object.assign(city('tbilisi'),{nation:'ottoman',feat:'戦時の駐屯拠点。周辺の山地勢力は独立',role:'東西の峡谷の通過点'});
  Object.assign(prov('georgia'),{nation:'ottoman',name:'トビリシ回廊'});
  base('kutaisi','クタイシ',42.7,42.26,'georgia','imereti/西ジョージア諸侯','was','caucasus',1,0,'イメレティを代表。カルトリの抵抗勢力とも区別','黒海への出口');
  move('georgia','imereti',x=>x<43.8);
  Object.assign(nation('georgia'),{name:'西ジョージア諸侯',label:'イメレティ',ruler:'地方諸侯',basis:'【簡略化】西部を一勢力とし、東部の争奪と分ける'});
  nation('safavid').basis='【簡略化】カズヴィーンに宮廷を置く。トビリシを外し、係争地シルヴァーンは暫定的にタブリーズ側。1590年の講和線は採用しない';
  W.capitals.safavid='qazvin';
  nation('khiva').basis='【簡略化】16世紀のホラズムをヒヴァで代表。17世紀の首都化以前で、当時の都を意味しない';
  nation('khiva').name='ホラズム（ヒヴァ）';
  nation('khiva').label='ホラズム';
  city('khiva').feat='下流オアシスの代表。王都の厳密な位置は未確定';
  zone('w_baluch','バルーチ・マクラーン諸部','C','ケーチなどの地方勢力','海岸と内陸の隊商路。複数の部族を一国で塗らない');
  polity('oman','オマーン内陸諸勢力','オマーン','地方首長','ad884f','ot','守勢','2222111','山地とオアシス','内陸の諸部を集約。後世の統一王朝を置かない');
  base('nizwa','ニズワ',57.53,22.93,'oman','oman_in/ハジャル山地とオアシス','was','gulf',1,0,'内陸諸勢力の代表点','港と内陸の境');
  move('w_arabia','oman_in',(x,y)=>x>55&&y>21);
  base('muscat','マスカット',58.59,23.61,'portugal','muscat/マスカット港','was','gulf',1,1,'ホルムズ海峡東側のポルトガル拠点','対岸のホルムズと別々に攻略可能',['nav'],'ot');
  move('hormuz','muscat',x=>x>57);
  anchors('oman_in',[56.25,25.85],[56.36,25.25],[58.4,23.33],[58.94,23.22],[58,23.67],[59.3,22.65],[56.8,24.38]);
  base('hofuf','フフーフ',49.59,25.38,'ottoman','lahsa/アルハサ・カティーフ','was','gulf',1,1,'オアシスと外港カティーフを代表','バスラとホルムズの中間');
  move('w_arabia','lahsa',(x,y)=>x>48.5&&x<52&&y>=25);
  base('aden','アデン',45.03,12.8,'ottoman','yemen/イエメン沿岸','was','egypt',1,1,'紅海入口。高地の支配は流動的','メッカとインド洋の中継');
  move('ot_hejaz','yemen',(x,y)=>y<17);
  prov('ot_hejaz').name='ヒジャーズ';
  zone('w_arabia','内陸砂漠・大砂砂漠','D','井戸道・移牧の地域','オアシスと沿岸は別区画。砂漠の広域支配を省く');
  zone('najd','ナジュドのオアシス','C','ワーディー・ハニーファなどの諸集落','ディルイーヤ周辺の定住圏。後世のサウード国家を置かない',[[46.57,24.74],[44.5,26.1]]);
  move('w_arabia','najd',(x,y)=>x>42&&x<48&&y>=23&&y<27);
  zone('hadramaut','ハドラマウト・南岸','C','地域の港と河谷の共同体','海岸の往来と谷の集落。正確な帰属は史料不足',[[48.7,15.9],[52.2,16.3],[54.2,17]]);
  move('w_arabia','hadramaut',(x,y)=>x>45&&y<17.2);
  anchors('w_arabia',[47.7,22],[52,20],[54.5,22],[45.5,27.5],[48.4,27.4],[43,23.5],[47,18.1],[50,23.4],[53,18.8]);
  // 南アジア。1585年以後の併合を巻き戻す。
  replace('agra','sikri','ファテープル・シークリー',77.67,27.095,'アクバルの宮廷。近隣のアーグラを同じ支配エリアで扱う');
  prov('in_doab').name='シークリー・アーグラと中流平野';
  replace('gaur','tanda','タンダ',88.03,24.88,'ガウル近傍の行政拠点。河道変化のため位置は概略、海港はデルタを代理');
  nation('mughal').basis='【簡略化】グジャラートとベンガルを含む。東部には在地首長が残る。カーブル、カシミール、シンド下流、オリッサは別勢力';
  W.capitals.mughal='sikri';
  polity('kabul_house','カーブルのムガル分家','カーブル','ミールザー・ハキーム','a282b5','pe','守勢','2234221','峠と盆地の防衛','同族だが独自の権力基盤を持つ。1585年の併合前');
  city('kabul').nation=prov('in_kabul').nation='kabul_house';
  polity('kashmir','カシミール王国','カシミール','ユースフ・シャー','ab9751','sa','守勢','2222211','山間の盆地を防衛','1586年以降の服属を先取りしない');
  base('srinagar','シュリーナガル',74.8,34.08,'kashmir','kashmir/カシミール盆地','sas','hills',1,0,'山地の盆地と峠','パンジャーブ北方の要地');
  move('in_punjab','kashmir',(x,y)=>x>=74.5&&y>33);
  anchors('kashmir',[74,34.5],[75.6,34],[75.1,33.5]);
  polity('sindh','シンド下流のタルハーン朝','シンド','ムハンマド・バーキー','aa6d68','sa','商人','3223222','河口と海の交易','タッターを中心とする下流域を独立。上流には広げない');
  base('thatta','タッター',67.92,24.75,'sindh','sindh/シンド下流','sas','sind',2,1,'インダス川下流の交易拠点','西インドとペルシア湾を結ぶ');
  move('in_punjab','sindh',(x,y)=>x<70&&y<28);
  polity('odisha','オリッサのアフガン勢力','オリッサ','地方首長','659778','sa','守勢','2223221','東岸と河川の防衛','ベンガルからの征服が完了する前。諸侯を集約');
  base('cuttack','カタック',85.88,20.46,'odisha','odisha/オリッサ沿岸','sas','bengal',1,0,'マハーナディー川下流の代表点','沿岸平野の南北路');
  move('in_bengal','odisha',(x,y)=>y<22);
  polity('malla','ネパール盆地のマッラ諸王','マッラ諸王','三王都の諸王','9e657c','sa','商人','2221211','峠と盆地の市','パタンとバクタプルをカトマンズで代表。全山脈の王ではない');
  base('kathmandu','カトマンズ',85.32,27.71,'malla','w_himalaya/カトマンズ盆地と近郊','sas','hills',1,0,'盆地の王都群','チベットとインドの間の交易路');
  zone('himalayan','ヒマラヤ山麓諸侯','C','山地の諸政権と谷の共同体','盆地の東西には別の領主がいる。峠道を残す');
  move('w_himalaya','himalayan',x=>x<84||x>86.5);
  anchors('w_himalaya',[84.8,27.9],[85.5,27.5],[85.8,27.7]);
  polity('ahom','アーホーム王国','アーホーム','アーホーム王家','b47749','sa','守勢','2222211','谷と水路の防衛','ブラフマプトラ上流に限定。西部諸勢力と分ける');
  base('garhgaon','ガルガオン',94.75,26.96,'ahom','w_assam/アッサム上流','sas','bengal',1,0,'16世紀に築かれた中心地','上流農業地帯');
  zone('koch','コーチと丘陵諸部','C','コーチ系勢力と丘陵の諸集団','アッサム全体をアーホームに与えない。境は簡略化');
  move('w_assam','koch',(x,y)=>x<92.5||y<25.5);
  zone('w_gond','ゴンド諸王国・森林諸部','C','ガルハー・マンドラーなど','征服・服属後も在地支配が残る。森林全域を直轄扱いしない');
  polity('lanxang','ラーンサーン王国','ラーンサーン','王家と地方有力者','ab6187','ic','守勢','2222111','メコン中流の谷','ビルマの宗主権下で独自の中心を持つ政治単位として表示');
  base('vientiane','ヴィエンチャン',102.61,17.97,'lanxang','w_laos/メコン中流域','sea','mekong',2,0,'王都とルアンパバーンを代表','メコンの中継地');
  W.relations.push({a:'toungoo',b:'lanxang',type:'宗主権',note:'影響下にある別の攻略拠点。ペグー攻略では移転しない'});
  city('lovek').role='メコン下流と湖の交易。上流域とは別の攻略目標';
  polity('champa','南部チャンパ諸勢力','チャンパ','地方王家','cc8051','ic','商人','2212112','南部沿岸と港','パーンドゥランガ周辺を中心にまとめ、山地を分離');
  base('panduranga','パーンドゥランガ',108.99,11.57,'champa','w_champa/チャンパ南岸','sea','mekong',1,1,'海岸平野の代表港','南シナ海沿岸の中継');
  zone('highlands','中部高原の諸集団','C','高地の諸共同体','沿岸王権の直轄とみなさない',[[107.8,13],[107.85,14.4]]);
  move('w_champa','highlands',x=>x<108.3);
  polity('johor','ジョホール王国','ジョホール','ジョホール王家','7d71ac','ns','商人','2221223','海峡東口の港','マラッカの対抗拠点。1587年の破壊以前の旧都を置く');
  base('johor','ジョホール・ラマ',104.02,1.58,'johor','w_malay/ジョホール川と半島南部','sea','straits',2,1,'河口の王都','海峡の東側から航路を開く',['nav']);
  polity('patani','パタニ王国','パタニ','パタニ王家','bc9863','ns','商人','3221113','湾岸の貿易港','北半島の諸港を集約。周辺のペラなども同一王領という意味ではない');
  base('patani','パタニ',101.32,6.88,'patani','patani/半島北部諸港','sea','straits',1,1,'シャム湾側の港市','湾岸と海峡をつなぐ');
  move('w_malay','patani',(x,y)=>y>4);
  anchors('w_malay',[102.6,2.4],[102.43,2.13],[101.78,2.8],[102.1,2.9]);
  polity('palembang','パレンバンと東岸諸港','パレンバン','河口の有力者','6e9859','ns','商人','2211113','胡椒の集散地','ジャンビと東岸を集約。港別の独立性は省略');
  base('palembang','パレンバン',104.75,-2.99,'palembang','w_sumatra/スマトラ南東岸','sea','sumatra',1,1,'ムシ川流域の河港','ジャワ海と海峡の間');
  zone('minang','スマトラ高地と西岸','C','ミナンカバウなどの諸集団','河口勢力による山地の一括支配を避ける');
  move('w_sumatra','minang',x=>x<102);
  polity('banjar','バンジャル王国','バンジャル','バンジャル王家','b3845f','ns','商人','2221112','南岸の河港','河川流域に限定。内陸は共同体として残す');
  base('banjar','バンジャルマシン',114.59,-3.32,'banjar','banjar/バリト川下流','sea','isles',1,1,'ボルネオ南岸の代表河港','ジャワ海の対岸');
  move('w_borneo','banjar',(x,y)=>y<-1.4&&x>112);
  zone('w_borneo','ボルネオ内陸・東西岸諸部','C','河川沿いの諸共同体','南岸のバンジャルと北岸のブルネイの間。各流域のまとまりを一色で略す');
  polity('sulu','スールー王国','スールー','スールー王家','af5a80','ns','商人','2221223','島列の海上交易','ホロ島と近隣諸島。ミンダナオ本島と分ける');
  base('jolo','ホロ',121,6.05,'sulu','sulu/スールー島列','sea','philippines',1,1,'島列の交易中心','ブルネイとビサヤの間');
  zone('palawan','パラワンの諸集団','C','島の共同体と周辺の海上勢力','ブルネイ・スールー方面との往来を推定。ホロと一括で移転させない',[[118.45,9.5],[119.45,10.7]]);
  move('w_mindanao','palawan',(x,y)=>x<120&&y>7);
  move('w_mindanao','sulu',x=>x<122);
  polity('maguindanao','マギンダナオ勢力','マギンダナオ','河谷の諸首長','8b8b49','ns','守勢','1221222','河口と水運','プランギ川流域を代表。全島統一は想定しない');
  base('pulangi','プランギ川河口',124.24,7.2,'maguindanao','w_mindanao/ミンダナオ西部・流域','sea','philippines',1,1,'河口の代表集落','ミンダナオ西部の入口');
  zone('mindanao_e','ミンダナオ東部の諸集団','C','沿岸と山地の共同体','河谷の首長の支配外を別に示す');
  move('w_mindanao','mindanao_e',x=>x>125);
  base('cebu','セブ',123.9,10.31,'spain','visayas/ビサヤの拠点群','sea','philippines',1,1,'マニラに先行するスペインの拠点','南部諸港への中継',[],'ns');
  move('luzon','visayas',(x,y)=>y<12.55);
  prov('luzon').name='マニラとルソンの主要平野';
  zone('cordillera','ルソン北部山地','C','山地の諸共同体','マニラの支配が島の隅々まで及ぶ表現を避ける',[[120.91,17.48],[121.13,16.88],[120.86,16.55]]);
  polity('gowa','ゴワ＝タロ','ゴワ','ゴワ・タロ両王家','6294b0','ns','商人','3221223','マカッサル海峡の港','南西半島を中心に置く。17世紀の最盛期の版図を遡及しない');
  base('makassar','マカッサル',119.42,-5.15,'gowa','gowa/スラウェシ南西部','sea','spice',2,1,'ゴワとタロの港域を代表','香料諸島とジャワ海の中継',['nav']);
  move('w_sulawesi','gowa',(x,y)=>x<120.6&&y<-2.5);
  move('maluku','w_sulawesi',x=>x<125);
  move('java_w','w_sumatra',(x,y)=>y>-5.6);
  prov('w_sumatra').name='スマトラ南東岸とランプン';
  city('palembang').feat='ムシ川の河港。ランプンは同島南部の集約で、バンテンとの交易も重要';
  zone('w_sulawesi','スラウェシ諸侯','C','ボネなどの諸勢力','南西の港市とは異なる王国・集団を省略表示');
  zone('w_sunda','バリ・小スンダ交易圏','C','バリの王権・ティモール諸集団など','白檀の交易圏。個別の帰属を海を越えて連動させない');
  zone('w_papua','ニューギニアの諸集団','C','沿岸の交易集団と内陸の共同体','西部と香料諸島の交流を認める。内陸境界は史料不足');
  zone('w_andaman','アンダマン・ニコバル諸島','C','各島の共同体','寄航の記録は主としてニコバル。両群島を一国家としない');
  for (const n of W.nations) for (const key of ['basis','role','strong','weak']) {
    n[key]=n[key].replace(/詳細案だけに登場する|詳細案のみ。?|詳細案では|詳細案で/g,'');
  }
  nation('mac').basis='【簡略化】北の莫朝と清化を中心とする後黎朝を別の勢力として扱う';
  nation('netherlands').name='ネーデルラント反乱諸州';
  for(const n of W.nations) for (const k of ['basis','role','strong','weak']) n[k]=n[k].replace(/簡潔案では[^。]*。?/g,'');
  // 自国の都市名と、都市を代表地に用いたときの王都名を区別する。
  W.representatives = ['bern','altai','yaik','karakorum','jianzhou','khiva','pulangi','nizwa','lhasa','turkistan'];
  for (const rel of W.relations) if(rel.note==='詳細案のみ') rel.note='独立した拠点間の初期関係案';
  W.routesNote='地中海南岸・海峡・島嶼の接続は設計用の一航程';
  W.sealanes=W.sealanes.filter(r=>!r.only && r.id!=='red' && [r.from,r.to].every(x=>city(x)||W.landings[x]));
  for (const r of W.sealanes.filter(r=>['levant','cyprus'].includes(r.id))) {
    if(r.from==='cairo') r.from=r.via[0]='alexandria';
    if(r.to==='cairo') r.to=r.via[r.via.length-1]='alexandria';
  }
  function lane(id,name,months,from,to,via=[],type='coast') {
    W.sealanes.push({id,name,from,to,months,via:[from,...via,to],type,minNav:type==='coast'?1:3,global:false,offMap:false});
  }
  lane('atlas','モロッコ大西洋岸',2,'lisbon','marrakesh',[[-10,37],[-10,32.5],[-9.24,32.3]]);
  lane('strait_w','ジブラルタル東口',2,'seville','oran',[[-6.6,36.5],[-5.6,35.96],[-3.8,36]]);
  lane('barbary','オラン沖',1,'oran','algiers',[[0,36.4],[2.5,37]]);
  lane('barbary_e','マグリブ沿岸',2,'algiers','tunis',[[5,37.3],[9.8,37.6]]);
  lane('sicily','シチリア海峡',2,'palermo','tunis',[[12.2,38.2],[11.3,37.5]]);
  lane('naples_s','ティレニア海南部',1,'naples','palermo',[[13.5,39.8]]);
  lane('malta_w','マルタ西口',1,'tunis','valletta',[[11,37.4],[12,36.9]]);
  lane('malta_n','シチリア西回り',1,'palermo','valletta',[[12.2,38.25],[12.2,37.4],[13.4,36.5]]);
  lane('malta_s','マルタ南口',1,'valletta','tripoli',[[13.7,34]]);
  lane('sardinia_w','アルジェ湾横断',2,'algiers','cagliari',[[6,38]],'ocean');
  lane('sardinia_e','サルデーニャ水道',1,'cagliari','palermo',[[11,38.7]]);
  lane('sardinia_n','コルシカ西回り',2,'cagliari','genoa',[[8,38.7],[7.5,41],[8,43.4]]);
  lane('candia','クレタ航路',3,'venice','candia',[[15,43],[19,40],[21.4,36.3],[23.8,35.9]]);
  lane('candia_s','クレタ南口',2,'candia','alexandria',[[26.8,35.55],[28,33]],'ocean');
  lane('cyprus_w','東地中海島伝い',2,'candia','nicosia',[[29,35.3],[32,34.4],[34.2,34.8]]);
  lane('cyprus_e','キプロス東口',1,'nicosia','syrian',[[34,35.1]]);
  lane('tripoli_e','シチリアとトリポリ',2,'palermo','tripoli',[[12,38.2],[12,36.7],[13,34.5]]);
  lane('sardinia','サルデーニャ西回り',2,'genoa','algiers',[[7.8,43],[7,39]],'ocean');
  lane('syrtis','ガベス湾',2,'tunis','tripoli',[[10.45,37.35],[11.55,37.1],[11.4,34],[12,33.25]]);
  lane('libya','キレナイカ沖',4,'tripoli','alexandria',[[17,32.8],[22,33.4],[27,32.2]]);
  lane('yemen','紅海南口',2,'mecca','aden',[[38.6,20],[41.7,15.6],[43.3,12.55],[44,12.2]]);
  lane('dhofar','アラビア南岸',4,'aden','muscat',[[48,13],[53,15],[58,18],[60.2,22.5]]);
  lane('masqat','オマーン湾西口',1,'hormuz','muscat',[[56.85,26.5],[57.3,24.7]]);
  lane('qatif','カティーフ沿岸',2,'hormuz','hofuf',[[55,26.6],[51.5,26.8],[50,26.5]]);
  lane('indus','マクラーン沿岸',2,'muscat','thatta',[[61,24.4],[66.8,24]]);
  lane('kutch','カッチ沿岸',2,'thatta','ahmedabad',[[68,22],[69.5,21],[71.4,20.2],[72.55,21.3]]);
  lane('cinnamon','セイロン海峡',2,'calicut','sitawaka',[[76,7.5],[79.7,6.8]]);
  city('sitawaka').port=true; city('sitawaka').feat='内陸の王都。港印は島の交易口を抽象化。コロンボは別のポルトガル拠点';
  lane('malay','マレー半島西岸',1,'malacca','johor',[[103.5,1.15],[104.2,1.25]]);
  lane('malay_e','マレー半島東岸',2,'johor','patani',[[104.5,3.7],[103.7,6.7]]);
  lane('patani','シャム湾西岸',2,'patani','ayutthaya',[[101.8,9],[100.6,13]]);
  lane('cham','チャンパ沿岸',3,'thanglong','panduranga',[[107,20],[109,16.6],[109.6,12.6]]);
  lane('south_china','南シナ海南部',3,'panduranga','brunei',[[111,7]],'ocean');
  lane('bangka','バンカ海峡',2,'johor','palembang',[[105.2,.3],[105,-2.4]]);
  lane('sunda_s','スンダ海峡',1,'palembang','banten',[[105.6,-3.6],[106.4,-5]]);
  lane('java','ジャワ海横断',3,'banten','banjar',[[109,-5.5],[114,-4.2]],'ocean');
  lane('makassar','マカッサル海峡',2,'banjar','makassar',[[116,-4.5]]);
  lane('flores','フローレス海',3,'makassar','ternate',[[120,-6.4],[126,-5.8],[127,-1.5]]);
  lane('visayas','ルソン・ビサヤ',2,'manila','cebu',[[120.35,13.8],[121.8,12],[123.3,11.4]]);
  lane('sulu','スールー海',2,'brunei','jolo',[[116.6,7.4],[118,7.4]]);
  lane('sulu_e','ビサヤ南口',2,'jolo','cebu',[[121,9],[123.5,9]]);
  lane('moro','モロ湾',1,'jolo','pulangi',[[123,6.35]]);
  lane('celebes','セレベス海',2,'pulangi','ternate',[[125.6,4.4],[127,3]]);
  for(const [id,name,...via] of [
    ['alpine','アルプスの峠道','lyon','turin','milan','bern','nuremberg'],
    ['maghreb','北岸諸都市の道','marrakesh',[-5,34],'oran','algiers','tunis','tripoli',[18.2,30.5],[22.4,32.5],'alexandria','cairo'],
    ['oxus','アム川とヒンドゥークシュ','bukhara','samarkand','balkh','kabul'],
    ['merv','カラクム南縁','herat',[62.18,37.66],'bukhara','khiva'],
    ['altai','北方の牧道','karakorum','altai',[81,44],'turkistan','yaik','astrakhan'],
    ['mekong','メコン川沿い','lovek',[105.8,15.1],'vientiane','thanglong'],
    ['indus','インダス川沿い','srinagar','lahore',[71.5,30],'thatta'],
    ['nepal','ヒマラヤ交易路','lhasa','kathmandu',[85.1,25.6],'tanda','garhgaon']
  ]) W.roads.push({id,name,via});
})(globalThis.WORLD_DESIGN);

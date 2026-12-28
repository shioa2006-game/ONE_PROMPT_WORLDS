/* 図鑑順。本編の設定寸法は当たり判定用。ここでは推奨の外形高（舞台 1600×900）を別に持つ。 */
((A,F)=>{
 'use strict';
 const rows={
   mokujin:['木人くん',180,'中庭','何度倒されても起き上がる、まじめな稽古相手。',18],
   hokori:['ホコリン',72,'大図書館','棚のすみから窓を見上げる。綿毛に、まだ小さな光が残っている。',10],
   shimi:['紙魚（しみ）',79,'大図書館','本の上を泳ぐたびに、食べた文字が背中を渡る。',20],
   usagi:['ツノウサギ',125,'風車の丘','片方の耳が物音を追い、後ろ脚にはもう力が入っている。',20],
   kaeru:['カラカラガエル',96,'風車の丘','ひび割れた背中。池のあった場所から動こうとしない。',22],
   kabu:['カブっこ',91,'大温室','葉の数も土の付き方も少しずつ違う、畑の六つ子。',11],
   dake:['ネムレズダケ',146,'シダルの森','夜道を照らす明かりが、今夜も自分の目にまぶしい。',32],
   hino:['ヒノコトカゲ',126,'石橋の谷','振り向くとき、尾の先にひとすじの火がついてくる。',35],
   mogu:['イワモグラ',116,'石橋の谷','土を掘る爪の上には、重そうな岩のよろい。',34],
   shika:['カミナリジカ',324,'石橋の谷','雷が枝角を走る。よく見ると、前脚を一本、浮かせている。',84],
   yoroi:['さまようよろい',246,'しずかな書庫','三百年ものあいだ、持ち場を離れなかった空のよろい。',54],
   kage:['カゲヒョウ',165,'シダルの森','地面に伸びる影だけが、先にこちらに気づいた。',120],
   cow:['牛',166,'ミルデ村','ゆっくり首を振るたびに、鈴が鳴る。'],
   sheep:['ヒツジ',97,'風車の丘','ふわふわの毛に、手がすっぽりと沈む。'],
   cat:['ネコ',57,'ミルデ村・ソルベリの町','村のネコはお昼寝中。町で暮らすミケは、ボルグの大切な家族。'],
   owl:['フクロウ',82,'シダルの森','木のうろから、しょぼしょぼした目がのぞいている。'],
   birds:['つがいのオシドリ',56,'石橋の谷','水の上で、二羽そろって首を傾げる。'],
   jarfrog:['びんのカエル',74,'ウル語教室','薬草びんの中で、春を待っている。'],
   lion:['石の獅子',162,'学院の中庭','古い石のたてがみの下、まぶたが動いたような……。'],
   portrait:['肖像画',159,'大広間','歴代校長のまなざしは、額の外までついてくる。'],
   chainbook:['眠る禁書',118,'大図書館','耳を近づけると、鎖の奥から寝息が聞こえる。'],
   scarecrow:['かかし',201,'風車の丘','麦畑でいつもひとり、両手を広げて待っている。'],
   door:['眠る扉',263,'しずかな書庫','両開きの扉の合わせ目から、静かな寝息。'],
   libra:['大紙魚リブラ',384,'名のない間','めくれる銀の背びれ。三百年にわたって食べつづけた言葉が、長い体の奥を流れる。',170]
 };
 const added=Object.keys(rows),variants=[],data={...F.data},all=added.concat(F.all),future=F.future;
 for(const [id,[name,height,job,description,hp]] of Object.entries(rows)){
   const def=A.data[id];
   if(!def)throw Error('原画がありません '+id);
   for(const [state,label] of Object.entries({base:name,...def.variants})){
     const key=state==='base'?id:id+':'+state;
     if(id!==key)variants.push(key);
     const size=A.bounds(id,state);
     data[key]={id,state,name:id===key?name:id==='cat'?state==='stone'?'ネコの石像':'ミケ':name+'・'+label,
       job,description,hp,...size,unit:id==='cat'&&state!=='base'?85/size.height:height/def.height,anchor:id==='cat'&&state!=='base'?85:height*size.height/def.height};
   }
 }
 const combat=added.slice(0,12),trio=['fin','lotta','nils'],six=Array(6).fill('kabu');
 const categories={
   all:['全種類',added],combat:['戦闘',combat],animal:['動物',added.slice(12,18)],relic:['特殊',added.slice(18,23)],libra:['大紙魚リブラ',['libra']],
   foes:['フィンと全魔物',['fin',...combat,'libra']],giant:['三人とリブラ',[...trio,'libra']],kin:['二匹の紙魚',['shimi','libra']],
   family:['ボルグとミケ',['borg','cat:awake']],stone:['ミケと石像',['cat:awake','cat:stone']],dig:['二人のモグラ',['mogo','mogu']],
   frogs:['二匹のカエル',['kaeru','jarfrog']],six:['カブっこ六体',six],armor:['よろいとフィン',['yoroi','fin']],storm:['三人と雷の鹿',[...trio,'shika']],
   states:['静止差分',variants]
 };
 const places={
   village:['ミルデ村',['tilda','fin','cow','cat']],court:['学院の中庭',['brun','fin','mokujin','lion']],
   hall:['大広間',['fin','portrait','odile']],class:['ウル語教室',['fin','morten','jarfrog','lotta']],
   hill:['風車の丘',['fin','inga','sheep','kaeru','usagi','scarecrow']],town:['ソルベリの町',['fin','cat:stone','borg']],
   library:['大図書館',['hegel','fin','hokori','shimi','chainbook']],greenhouse:['大温室',['fin','mogo',...six]],
   forest:['シダルの森',[...trio,'dake','usagi','owl']],gorge:['石橋の谷',[...trio,'birds','shika']],
   ruin1:['しずかな書庫',[...trio,'door','yoroi','shimi']],ruin2:['名のない間',[...trio,'libra']]
 };
 const fights={court:['mokujin','mokujin'],hill:['kaeru','kaeru','kaeru'],library:['hokori','shimi','hokori'],greenhouse:six,
   forest:['dake','dake','usagi'],gorge:['hino','mogu','hino'],ruin1:['yoroi','shimi','shimi'],ruin2:['libra']};
 const original=(c,key)=>{
   const {id,state}=data[key],kind=key==='cat:stone'?'stonecat':id;
   const s={sleep:['jarfrog','cat','chainbook','door','lion'].includes(id)&&state==='base'||state==='sleep',
     stone:id==='mogu'||kind==='stonecat'||id==='lion'&&state!=='living',light:id==='dake'&&state!=='dark',hurt:id==='shika'&&state==='base',shock:id==='shika'&&state!=='calm',life:state==='life'||id==='yoroi'&&state==='base',fire:id==='hino'&&state!=='cold'};
   (HV.beastArt[kind]||HV.propArt[kind])(c,{kind,t:.45,seed:0,act:0,s,charge:0,mood:s.sleep?'sleep':state==='calm'?'calm':'mad',noNil:state==='calm',open:state==='open'});
 };
 const pins={},measures={};
 function point(key,part){
   const d=data[key];
   if(!d.state)return {x:0,y:d.eye-1004};
   const pp=pins[key]??=A.draw(HV.pen.canvas(1,1).getContext('2d'),d.id,0,0,d.height,{state:d.state});
   if(part==='pins')return pp;
   return pp[part]||pp.eye||{x:0,y:-d.height*.5};
 }
 function measure(key){
   if(measures[key])return measures[key];
   const c=HV.pen.canvas(1000,680).getContext('2d');c.translate(500,530);original(c,key);
   const buf=c.getImageData(0,0,1000,680).data;
   let x0=1000,x1=0,y0=680,y1=0;
   for(let i=3;i<buf.length;i+=4)if(buf[i]>20){
     const x=(i>>2)%1000,y=Math.floor(i/4000);
     x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
   }
   return measures[key]={width:x1-x0+4,height:y1-y0+4,center:(x0+x1)/2-500,end:y1+2-530};
 }
 const renderActor=(c,key,x,y,unit,index=0,lod=2)=>{
   const d=data[key];
   if(d.state)return A.draw(c,d.id,x,y,unit*d.height,{state:d.state,index,lod});
   return F.actor(c,key,x,y,unit*1000,{lod});
 };
 window.Book={categories,all,data,places,added,variants,future,point,measure,original,renderActor,trio,fights};
})(Atlas,Folio);

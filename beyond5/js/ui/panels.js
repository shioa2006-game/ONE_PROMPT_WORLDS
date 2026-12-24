// 建築の一覧、右側の帳面、取引の画面。HTML の文字列だけを組み立て、操作は Play が data-act で受ける。
const Panels=(()=>{
 const {day,hh,names,roles,label}=Camp;
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const G=Glyphs.html;
 const act=(id,text,arg='',cls='',title='')=>'<button data-act="'+id+'"'+(arg!==''?' data-arg="'+esc(arg)+'"':'')+
  (cls?' class="'+cls+'"':'')+(title?' title="'+esc(title)+'"':'')+'>'+text+'</button>';
 const face=(i,smile=false,size=64)=>'<canvas class="face s'+size+'" data-face="'+i+'" data-smile="'+(+smile)+'" width="64" height="64"></canvas>';
 const art=(k,w=72,h=54,style=0,r=0)=>'<canvas class="art" data-art="'+k+'" data-style="'+style+'" data-r="'+r+'" width="'+w+'" height="'+h+'"></canvas>';
 // 日付は朝6時に変わる。0〜6時は前の日付のまま「深夜」を添え、時刻の前後を取り違えないようにする。
 const when=t=>day(t)+'日目 '+(Camp.hour(t)<6?'深夜':'')+hh(t);
 const unit=g=>Craft.units[g]||'';
 const amount=o=>Object.entries(o||{}).filter(([,n])=>n).map(([g,n])=>Craft.names[g]+n).join('・');

 // 最初のひらめきを聞く前は、品名と絵を伏せておく。
 function revealed(s,k){
  const f=s.finds.at(-1);
  return !(f?.shown===false&&!f.seen&&f.items.includes(k))
 }
 function listed(w,k){
  const s=w.s;
  return revealed(s,k)&&Craft.listed(s,k)||!!Craft.issued[k]&&w.b.list().some(p=>p.k===k)
 }
 function shelves(w,current){
  const s=w.s;
  return Craft.shelves.map(q=>{
   const fresh=q.items.some(k=>s.fresh.includes(k)&&listed(w,k));
   return '<button data-act="shelf" data-arg="'+q.id+'" class="'+(q.id===current?'on':'')+(fresh?' fresh':'')+'">'+q.title+'</button>'
  }).join('')
 }
 function cost(w,k){
  const s=w.s,b=w.b;
  if(Ground.permanent(k)&&b.find(k))return {text:'配置済・移動',cls:'placed'};
  if(Craft.kit(s,k))return {text:'持参 '+s.carried[k],cls:'kit'};
  const q=Craft.price(s,k);
  if(!q)return {text:'持参品は配置済',cls:'placed'};
  const parts=Object.entries(q.use).map(([g,n])=>(Craft.names[g])+n);
  if(q.coin)parts.push('銀貨'+q.coin);
  const short=Object.keys(Craft.lacking(s,q)).length>0;
  return {text:parts.join(' ')||'素材なし',cls:short?'short':''}
 }
 function items(w,shelf,tool){
  const s=w.s,q=Craft.shelves.find(z=>z.id===shelf);
  const list=q.items.filter(k=>listed(w,k));
  const unknown=q.items.length-list.length;
  return list.map(k=>{
   const c=cost(w,k),hint=(s.fresh.includes(k)?'新しく棚に並んだ品　':'')+Ground.specs[k][4];
   return '<button data-item="'+k+'" title="'+esc(hint)+'" class="item '+c.cls+(k===tool?' on':'')+(s.fresh.includes(k)?' fresh':'')+'">'+
    art(k,140,92)+'<span>'+esc(Craft.title(k))+'</span><small>'+esc(c.text)+'</small></button>'
  }).join('')+(unknown?'<div class="unknown">'+G('spark',32)+'<span>まだ知らない作り方<b>'+unknown+'</b></span><small>仲間との会話や暮らしの中で</small></div>':'')
 }
 // 選んだ品の詳細。必要な素材と手持ち、足りないときの入手先を並べる。
 function detail(w,k,moving,active=false){
  if(!k||!Ground.specs[k])return '<h3>建築</h3><p class="use">左の品目を選ぶと、置き場所を選べます。置いたものは「見る」で選んで移動・撤去できます。</p>';
  const s=w.s,b=w.b,q=Ground.make(k,0,0,0),turns=Ground.turns(k);
  const size=q.w+'×'+q.h+(turns===4?'・向き4方向':turns===2?'・縦横に回せる':'');
  let need='';
  const placed=Ground.permanent(k)&&b.find(k);
  const price=Craft.price(s,k);
  if(moving||placed)need='<p class="ok">配置済みです。置き場所を選ぶと移動します（無料）。</p>';
  else if(price?.kit)need='<p class="ok">持参品　残り '+s.carried[k]+'　素材を使わずに置けます。撤去すると持参品に戻ります。</p>';
  else if(price)need=Supply.detail(w,k,active);
  else need='<p class="lack">持参品はすべて置きました。置いたものを選ぶと移動できます。</p>';
  const use=k==='fire'&&!w.fire?'暖を取る火。置いたあと「見る」で選び、調理鍋をかけると営業できます。':Ground.specs[k][4];
  return '<h3>'+esc(Craft.title(k))+'<small>'+size+'</small></h3>'+(active&&price&&!price.kit&&!moving&&!placed&&Object.keys(price.use).length?'':'<p class="use">'+esc(use)+'</p>')+need
 }

 // 資材：荷馬車の倉庫、持参品、加工、荷駄隊、テオの店、朝の仕入れ。
 function goods(w){
  const s=w.s;
  return '<div class="goods">'+Craft.goods.map(g=>{
   const pending=Sources.pending(w,g);
   return act('stockGood',G(g,32)+'<span>'+Craft.names[g]+' ›</span><b>'+s.stock[g]+'<small>'+unit(g)+'</small></b>'+
    (pending?'<small>'+esc(pending)+'</small>':''),g,'good',Craft.sources[g])
  }).join('')+'</div>'
 }
 function carried(s){
  const list=Object.keys(Craft.issued).map(k=>{
   const n=s.carried[k]||0,pic=k==='kettle'?G('kettle',32):art(k,60,44);
   return '<figure class="'+(n?'':'none')+'">'+pic+'<figcaption>'+esc(k==='kettle'?'調理鍋':Ground.name(k))+'<b>×'+n+'</b></figcaption></figure>'
  });
  return '<div class="kits">'+list.join('')+'</div>'
 }
 function shop(w){
  const s=w.s,theo=Trade.theo(w);
  let html='<section id="shopStatus"><h3>'+G('shop',24)+'テオの店</h3>';
  if(!theo||!s.shop)return html+'<p>'+esc(Trade.absence(w))+'</p><p class="note">テオが立ち寄ったときに、木材・布・鉄・食材・苗木を買えます。素材の買い取りもしてくれます。</p></section>';
  return html+'<p>テオが荷を広げています。取引のあいだは時間が止まります。</p>'+act('shop','品物を見る','', 'gold')+'</section>'
 }
 function foodStock(w){
  const food=w.s.stock.food,available=w.availableFood(),t=w.s.trip;
  let html='<p class="sum">倉庫 '+food+'食　予約済み '+(food-available)+'食　<b>使える分 '+available+'食</b></p>';
  if(t?.buy?.food){
   const phase={wait:'出発前',out:'往路',away:'買い付け中',back:'帰り道',unload:'荷下ろし中'};
   html+='<p class="note">荷駄隊の食材 '+esc(t.buy.food)+'食分（'+phase[t.phase]+'）は入庫後に使えます。</p>'
  }
  return html
 }
 function farm(w){
  const s=w.s,{target,n,need,cost}=Trade.farmOrder(s),next=Math.floor(s.time/96+1)*96;
  const preview=!s.farm?'毎朝の受け取りを止めています。':!target?'目標が0食のため仕入れはありません。':
   '次回 '+when(next)+'<br>今の在庫と所持金なら'+(!need?'仕入れはありません。':
    !n?'銀貨が足りず仕入れられません。':n+'食分・銀貨'+cost+'枚。'+(n<need?'所持金の範囲で補います。':''));
  return '<section id="farmSettings"><h3>'+G('food',24)+'朝の仕入れ</h3>'+foodStock(w)+
   '<div class="row">'+act('farm',(s.farm?'✔ ':'')+'毎朝受け取る','',s.farm?'on':'',s.farm?'受け取らないに切り替え':'毎朝受け取るに切り替え')+
   '<span>1食分 銀貨'+Trade.farmPrice+'枚</span></div>'+
   '<div class="stepper">'+act('farmTarget','−4食','-4','','4食分減らす')+'<b>'+target+'食</b>'+act('farmTarget','＋4食','4','','4食分増やす')+'<span>まで毎朝補う</span></div>'+
   '<p>'+preview+'</p><p class="note">朝6時、川上の村から倉庫の食材を目標まで補い、補った分だけ払います。予約分も倉庫に含みます。スープ一杯に1食分。余っても傷みません。</p></section>'
 }
 function stock(w,draft){
  const s=w.s,q=Trade.quote(draft.buy,draft.sell);
  return '<nav class="storeLinks">'+act('sourceMill',G('saw',24)+'加工'+(s.make?' '+s.make:''))
   +act('openTheo',G('shop',24)+'テオ')+act('sourceTrip',G('trip',24)+'荷駄隊')+'</nav>'+
   (s.trip?act('sourceTrip',Trade.phaseName(s.trip)+'　'+esc(amount(s.trip.buy)||amount(s.trip.sell))+' ›','','trackTrip'):
    q.load||q.out?act('sourceTrip','荷駄隊に下書きがあります ›','','trackTrip'):'')+
   '<section><h3>'+G('stock',24)+'荷馬車の倉庫 <small>素材を押して入手方法へ</small></h3>'+goods(w)+
   '<p class="note">注文・加工中の分は入庫後に使えます。</p></section>'+
   '<section><h3>持参品</h3>'+carried(s)+'</section>'+farm(w)+shop(w)
 }

 // 仲間：開拓団と旅人。
 function people(w){
  const s=w.s,list=[...s.roster.slice(0,4),s.horse,...s.roster.slice(4)];
  return list.map(f=>'<div class="people">'+face(f.who,f.task==='eat')+'<span><b>'+esc(label(f))+'</b><small>'+roles[f.who]+'</small><small>'+esc(Camp.status(f,s))+'</small></span>'+
   (f.away?'':act('locate','居場所',f.id))+(f.task==='sleep'||f.away?'':act('talkTo',f.who===8?'ふれあう':'話す',f.id,'gold'))+'</div>').join('')
 }

 // 経営：売上と仕入れ、投資と素材の購入を分けて、所持金の増減に二重に数えない。
 function supply(w){
  const s=w.s,short=s.open&&!w.pantry(),buy=Trade.room(w,'food','buy');
  const heading=short?s.stock.food?'予約分のみ':'食材切れ':'食材';
  const reasons=Talk.reasons(s.tracks).map(([k,n])=>Talk.why[k]+' '+n+'人').join('・');
  return '<section><h3>'+G('food',24)+heading+'<small>朝の仕入れ　'+(s.farm?(s.farmTarget??Trade.farmTarget)+'食まで':'停止中')+'</small></h3>'+
   foodStock(w)+'<div class="row">'+act('toFarm','朝の仕入れを見る','',short?'gold':'')+
   (buy.n?act('shop','テオの店へ','','','今は食材を'+buy.n+'食分まで買えます'):'')+'</div>'+
   '<p>今日の食事 '+s.today.food/8+'杯　見送り '+s.tracks.missed+'人</p>'+
   (reasons?'<p class="note">見送りの内訳　'+reasons+'</p>':'')+'</section>'
 }
 function money(w){
  const s=w.s,values=[s.today,s.yesterday,s.total];
  const sign=n=>n>0?'+'+n:n<0?'−'+(-n):'0';
  const sales=q=>q.food+q.stay+(q.sales||0),op=Camp.profit;
  const invest=q=>q.build-q.refund,net=q=>op(q)-invest(q)-(q.goods||0);
  const row=(title,fn,cls='')=>'<tr class="'+cls+'"><th>'+title+'</th>'+values.map(v=>'<td>'+(v?fn(v):'—')+'</td>').join('')+'</tr>';
  let html=supply(w)+'<table class="ledger"><tr><th>銀貨</th><th>今日</th><th>昨日</th><th>累計</th></tr>'+
   row('　スープ',q=>q.food,'sub')+row('　宿泊',q=>q.stay,'sub')+row('　素材の売却',q=>q.sales||0,'sub')+
   row('売上',sales,'sum')+row('食材などの仕入れ',q=>sign(-q.supply))+row('営業利益',q=>sign(op(q)),'total')+
   row('建築への投資',q=>sign(-invest(q)))+row('素材の購入',q=>sign(-(q.goods||0)))+row('所持金の増減',q=>sign(net(q)),'total')+'</table>';
  html+='<p>所持金 <b>'+s.cash+'枚</b>　（開拓資金 '+s.fund+'枚から）</p>';
  html+='<p>今日の宿泊 '+s.today.stay/16+'人　客用テント　'+(Talk.lodging(w)||'未設置')+'</p>';
  const fame=Math.round(s.fame);
  html+='<div class="fame"><span>評判</span><span class="meter"><i style="width:'+fame+'%"></i></span><b>'+fame+'</b></div><p class="note">居心地のよい席で食べた人、朝まで泊まった人が噂を広め、街道から立ち寄る旅人が増えます。見送った人がいると少し下がります。</p>';
  if(s.total.aid)html+='<p class="note">王国の開拓支援で届いた食材　累計 '+s.total.aid+'食分</p>';
  html+='<p class="note">建築への投資は、建てるときに払った銀貨から撤去で戻った分を引いた額です。素材の消費は銀貨に含めず、資材の数で管理します。日付は朝6時に変わります。</p>';
  return html
 }

 // 見たい記録へ直接戻る。日誌を開いたことと、各発見を確かめたことは別。
 function journal(w,part='memories'){
  const s=w.s,t=s.theo;
  const groups=[['memories','便り',Stories.unread(s)],['ideas','ひらめき',s.finds.filter(f=>!f.seen).length],['voices','ひとこと',0]];
  let html='<nav class="chapters" aria-label="旅日誌">'+groups.map(([k,name,n])=>
   act('chapter',name+(n?'<b>'+n+'</b>':''),k,k===part?'on':'')).join('')+'</nav>';
  if(part==='ideas'){
   html+='<h3>'+G('spark',24)+'ひらめきの記録</h3>';
   if(!s.finds.length)return html+'<p class="note">仲間が思いついた作り方が、ここに残ります。</p>';
   // 未確認を先に。同じ区分の中は新着順。
   for(const f of [...s.finds].sort((a,b)=>Number(a.seen)-Number(b.seen))){
    if(f===s.finds.at(-1)&&f.shown===false&&!f.seen){
     html+='<article class="record idea unseen">'+face(f.who,true,48)+'<div><em>未確認</em>'+
      act('discover',names[f.who]+'のひらめきを聞く 〉',f.id,'findName')+'</div></article>';
     continue
    }
    html+='<article class="record idea'+(f.seen?'':' unseen')+'">'+face(f.who,true,48)+'<div><div class="date">'+
     esc(Stories.date(f))+'　'+names[f.who]+(f.seen?'':'<em>本を未確認</em>')+'</div>'+
     act('discover',esc(f.items.map(Craft.title).join('・'))+'　〉',f.id,'findName')+
     '<small>'+esc(f.cause)+'</small><div class="arts">'+
     f.items.map(k=>act('recipe',art(k,56,40)+'配置を試す',k,'',Craft.title(k)+'を選んで配置へ')).join('')+
     '</div></div></article>'
   }
   return html
  }
  if(part==='voices'){
   html+='<h3>仲間のひとこと</h3>';
   const entries=s.events.map((a,i)=>a.moment||a.findId?'':act('recall',face(a.who,a.smile??a.important,48)+
    '<span><small>'+esc(Stories.date(a))+'　'+esc(a.name||names[a.who])+'</small>'+esc(a.text)+'</span><b>〉</b>',i,'utterance')).join('');
   return html+(entries||'<p class="note">仲間の言葉を、ここで読み返せます。</p>')
  }
  html+=Stories.list(s,true);
  if(s.moments?.opening)html+=act('arrivalAgain','リーヴェの朝を読み返す');
  if(t.visits)html+='<h3>行商人 テオ</h3><p>立ち寄り '+t.visits+'回　食事 '+t.meals+'杯　泊まった夜 '+t.stays+'回</p>'+t.memories.map(a=>'<div class="date">'+a.day+'日目　'+esc(a.text)+'</div>').join('');
  if(!s.open)html+='<p>開拓団は王国から授かった領地に到着しました。いまは朝の設営中です。</p>';
  return html
 }

 // テオとの取引。時間を止めたダイアログで使う。
 function market(w,note,g,missing,isBuild){return Orders.market(w,note,g,missing,isBuild)}

 // 直近の一件は顔と作例を並べる。遅れて開いたときも、未確認の一覧から選べる。
 function finding(list,compact=false){
  if(!list.length)return '';
  const [f]=list;
  if(compact)return act('allIdeas',G('spark',24)+'ひらめき　'+list.length+'件 〉','','more');
  return act('discover',face(f.who,true,64)+'<span><small>'+G('spark',24)+names[f.who]+'のひらめき</small>'+
   '<strong>'+esc(f.items.map(Craft.title).join('・'))+'</strong></span>'+art(f.items[0],84,62)+'<b>〉</b>',f.id,'find','仲間の話と作り方を見る')+
   (list.length>1?act('allIdeas','未確認のひらめき　'+list.length+'件を見る 〉','','more'):'')
 }
 return {esc,act,face,art,when,revealed,shelves,items,detail,stock,people,money,journal,market,finding,amount}
})();

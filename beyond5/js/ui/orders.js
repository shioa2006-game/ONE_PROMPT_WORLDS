// 調達の見積もり。下書きの編集と表示だけでは注文も取引も行わない。
const Orders=(()=>{
 'use strict';
 const {act,art,amount,esc,face,when}=Panels;
 const {names,units}=Craft,G=Glyphs.html;
 const unit=g=>units[g]||'つ';
 const disabled=text=>'<button disabled>'+text+'</button>';

 // 不足分を既存の下書きに足す。同じボタンをもう一度押しても増えない。
 function fill(w,draft,g,missing){
  if(w.s.trip||!w.s.open)return '今は注文を編集できません';
  if(!Trade.prices[g]?.[1])return '宿駅では扱っていません';
  if(!Number.isSafeInteger(missing)||missing<1)return 'この素材は足りています';
  if((draft.buy[g]||0)>=missing)return '不足分は下書きに入っています';
  draft.buy[g]=missing;
  return ''
 }
 function stepper(side,g,n){
  const label=names[g]+'の'+(side==='buy'?'買い荷':'売り荷');
  const key=x=>act(side+'Draft',(x>0?'＋':'−')+Math.abs(x),g+':'+x,'',label+'を'+Math.abs(x)+(x>0?'増やす':'減らす'));
  return '<span class="stepper">'+key(-1)+'<b>'+n+'</b>'+key(1)+key(5)+'</span>'
 }
 function orderList(s,draft,side,focus){
  const buying=side==='buy',list=draft[side];
  const goods=Craft.goods.filter(g=>buying?Trade.prices[g][1]&&g!==focus:Trade.prices[g][2]&&(s.stock[g]||list[g]));
  if(!goods.length)return buying?'':'<p class="note">いまは売り荷にできる素材がありません。</p>';
  return '<h4>'+(buying?(focus?'ほかに買う':'買う'):'売る')+'<small>手元 ／ 単価</small></h4>'+
   goods.map(g=>'<div class="loadLine'+(list[g]?' marked':'')+'">'+G(g,24)+names[g]+
    '<small>'+s.stock[g]+' ／ '+Trade.prices[g][buying?1:2]+'枚</small>'+stepper(side,g,list[g]||0)+'</div>').join('')
 }
 function request(s,draft,g,missing,isBuild){
  const n=draft.buy[g]||0,delta=missing-n;
  const note=!isBuild?'買い付ける数':!missing?'注文は任意です':delta<0?'不足分＋予備'+(-delta)+unit(g):'不足分を入力済み';
  return '<div class="request"><div>'+G(g,32)+'<strong>'+names[g]+'</strong>手元 '+s.stock[g]+
   (isBuild?'　'+(missing?'あと'+missing+unit(g):'足りています'):'')+'<b>単価 '+Trade.prices[g][1]+'枚</b></div><div>'+
   (delta>0&&isBuild?act('fillDraft',(n?'残り':'不足分')+delta+unit(g)+'を追加',g,'','下書きに追加します。注文の確定は別です'):
    '<span>'+note+'</span>')+stepper('buy',g,n)+'</div></div>'
 }
 // 買い荷は前払い。売り荷の収入を先に差し引かない。
 function checkout(w,draft){
  const q=Trade.quote(draft.buy,draft.sell),error=Trade.orderError(w,draft.buy,draft.sell);
  const editing=q.load||q.out;
  return '<div class="checkout"><div><b>下書き・未注文</b><span>買い荷 '+q.load+' / '+Trade.capacity+'　売り荷 '+q.out+' / '+Trade.capacity+'</span></div>'+
   '<p>'+(q.load?'買う　'+amount(draft.buy):'')+(q.out?(q.load?'　':'')+'売る　'+amount(draft.sell)+'　帰着後 ＋'+q.income+'枚':'')+
   (!editing?'買い荷や売り荷を選んでください。':'')+'</p>'+
   '<div>所持金 '+w.s.cash+'枚<b>前払い　銀貨 '+q.cost+'枚</b></div>'+
   (editing&&error?'<p class="problem">'+esc(error)+'</p>':'')+
   '<div>'+(error?disabled('注文を確定'):act('order','注文を確定','','gold','代金を支払い、売り荷を預けます'))+
   (editing?act('clearOrder','下書きを消す'):disabled('下書きを消す'))+'</div></div>'
 }
 function journey(s){
  const t=s.trip,q=Trade.quote(t.buy,t.sell),wait=t.phase==='wait',unload=t.phase==='unload';
  const at=['wait','out','away','back','unload'].indexOf(t.phase);
  const steps=['準備','出発','買付','帰路','荷下ろし','入庫'];
  return '<div class="journey"><strong>注文済み　'+Trade.phaseName(t)+'</strong>'+
   '<ol class="steps">'+steps.map((x,i)=>'<li class="'+(i<at?'done':i===at?'on':'')+'">'+x+'</li>').join('')+'</ol>'+
   '<p>出発'+(wait?'予定':'済み')+'　'+when(t.depart)+'</p>'+
   (unload?'<p>帰着しました。まもなく入庫します。</p>':
    '<p>帰着目安　'+when(t.eta)+(s.time>t.eta?'（遅れています）':'')+'</p>')+
   (q.load?'<p>買い荷 '+q.load+' / '+Trade.capacity+'　支払済み '+t.cost+'枚<br><b>'+amount(t.buy)+'</b></p>':'')+
   (q.out?'<p>売り荷 '+q.out+' / '+Trade.capacity+'　帰着後 ＋'+q.income+'枚<br><b>'+amount(t.sell)+'</b></p>':'')+
   '<p class="note">'+(wait?'出発前なら代金と売り荷が戻ります。':'出発後は取り消せません。')+
   (q.load?'届いた品は荷下ろしのあとに使えます。':'')+'</p>'+
   (wait?act('cancelTrip','注文を取り消す'):'')+'</div>'
 }
 function trip(w,draft,g='',missing=0,receipt=null,isBuild=true){
  const s=w.s,t=s.trip,focus=Trade.prices[g]?.[1]?g:'';
  let html='<section class="maron"><h3>'+face(8,false,48)+'マロンの荷駄隊<small>峠の宿駅へ</small></h3>';
  if(t)return html+journey(s)+'</section>';
  if(!s.open)return html+'<p>旅人を迎えると、エルナとマロンに買い付けを頼めます。</p></section>';
  if(receipt){
   const goods=amount(receipt.buy),income=Trade.quote({},receipt.sell).income;
   html+='<p class="receipt">'+when(receipt.time)+' 帰着済み<br>'+(goods?'入庫　'+goods:'')+(income?'　売上 ＋'+income+'枚':'')+'</p>'
  }
  const depart=Trade.departure(s.time);
  const buy=orderList(s,draft,'buy',focus),sell=orderList(s,draft,'sell','');
  return html+'<div class="schedule"><span>出発予定<b>'+when(depart)+'</b></span>→<span>帰着目安<b>'+when(Trade.eta({depart}))+'</b></span></div>'+
   '<p class="note">エルナが同行します。取消は出発前まで。</p>'+
   (focus?request(s,draft,focus,missing,isBuild):'')+checkout(w,draft)+
   (g==='coin'?sell+buy:buy+sell)+'</section>'
 }

 // 見積もりも通常の「1つ」「まとめて」も、その時の店の在庫と双方の銀貨で上限を決める。
 function offer(w,g,missing){
  const s=w.s,back=act('resumePlan','配置に戻る');
  if(g==='coin')return '<div class="offer">'+G('coin',48)+'<strong>銀貨'+(missing?'　あと'+missing+'枚':'は足りています')+'</strong><span>素材を売ると、すぐに銀貨が入ります。</span>'+back+'</div>';
  const price=Trade.prices[g]?.[0];
  if(!price)return '<div class="offer">'+G(g,48)+'<strong>'+names[g]+'</strong><span>この品は取り扱っていません。</span>'+back+'</div>';
  const limit=Trade.room(w,g,'buy'),n=Math.min(missing,limit.n),cost=n*price;
  const incoming=s.trip?.buy[g]||0;
  const reason=s.shop.items[g]?(limit.why||''):'売り切れ';
  const quote=n?'購入後 '+(s.cash-cost)+'枚　'+(n<missing?'あと'+(missing-n)+unit(g)+'不足':names[g]+'が揃います'):
   missing?reason:names[g]+'は揃っています';
  return '<div class="offer">'+G(g,48)+'<div><strong>'+names[g]+'　'+(missing?'あと'+missing+unit(g):'✓')+'</strong>'+
   '<small>手元 '+s.stock[g]+'　店 '+(s.shop.items[g]||0)+'　単価 '+price+'枚</small></div>'+
   '<div><b>'+quote+'</b><small>'+(incoming?'荷駄隊にも'+incoming+unit(g)+'注文済み・未入庫':
    n<missing?missing+unit(g)+'で銀貨'+missing*price+'枚'+(n?'・'+(limit.by==='have'?'店の在庫分のみ':'払える分のみ'):''):'')+'</small></div>'+
   (n?act('buy',n+unit(g)+'買う　'+cost+'枚',g+':'+n,'exact'):disabled(missing?'購入不可':'補充完了'))+back+'</div>'
 }
 function deals(w,g,side){
  const r=Trade.room(w,g,side),buying=side==='buy',verb=buying?'買う':'売る';
  if(!r.n)return '<span class="note">'+(r.why.includes('銀貨')?buying?'銀貨が足りません':'テオの銀貨が不足':buying?'売り切れ':'手持ちなし')+'</span>';
  const button=n=>{
   const total=r.p*n,balance=w.s.cash+(buying?-total:total);
   return act(side,n+unit(g)+verb,g+':'+n,'',names[g]+'を'+n+unit(g)+verb+'　銀貨'+total+'枚　取引後 '+balance+'枚')
  };
  return button(1)+(r.n>1?button(Math.min(5,r.n)):'')
 }
 function market(w,note,g='',missing=0,isBuild=true){
  const s=w.s,shop=s.shop;
  if(!Trade.theo(w)||!shop)return '<p>'+esc(Trade.absence(w))+'</p>';
  const row=(item,side)=>{
   const buy=side==='buy',price=Trade.prices[item][buy?0:2];
   return '<tr'+(item===g&&buy?' class="wanted"':'')+'><th>'+G(item,32)+names[item]+'</th><td>'+price+'枚</td><td>'+
    (buy?shop.items[item]:s.stock[item])+unit(item)+'</td><td>'+deals(w,item,side)+'</td></tr>'
  };
  const buy=Object.keys(shop.items).sort((a,b)=>(b===g)-(a===g)).map(item=>row(item,'buy')).join('');
  const sell=Craft.goods.filter(item=>Trade.prices[item][2]&&s.stock[item]).map(item=>row(item,'sell')).join('');
  const patterns=Trade.patterns(w).map(k=>'<tr><th colspan="2">'+art(k,48,36)+esc(Craft.title(k))+'の型紙</th>'+
   '<td>'+Trade.pattern+'枚</td><td>'+(s.cash>=Trade.pattern?act('pattern','型紙を買う',k):'銀貨が足りません')+'</td></tr>').join('');
  const list=(heading,rows)=>'<div><h3>'+heading+'</h3>'+(rows?'<table class="order">'+rows+'</table>':'<p class="note">買い取れる素材がありません。</p>')+'</div>';
  const a=list('買う<small>単価 ／ 店の在庫</small>',buy+patterns);
  const b=list('売る<small>単価 ／ 手元　・　テオの銀貨 '+shop.budget+'枚</small>',sell);
  return face(4,true)+'<div role="status" class="greeting'+(note?.warn?' problem':'')+'">'+
   (note?esc(note.text):'峠の向こうの品を少しね。余った素材があれば、引き取るよ。')+'</div>'+
   '<div class="purse">'+G('money',32)+'所持金 <b>'+s.cash+'枚</b><small>取引中は時間が止まります</small></div>'+
   (g&&isBuild?offer(w,g,missing):'')+'<div class="wares">'+(g==='coin'?b+a:a+b)+'</div>'
 }
 return {market,trip,fill}
})();

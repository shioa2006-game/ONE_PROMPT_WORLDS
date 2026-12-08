'use strict';
(() => {
const R=RF,I=R.icon,U=R.ui={};
const names={map:['map','広域地図'],city:['town','都市景観'],build:['build','建設'],trade:['trade','交易'],politics:['flag','外交・軍事'],charter:['bridge','大橋事業'],history:['book','年代記'],help:['help','遊び方'],menu:['menu','手記と保存'],stock:['wood','領内の備蓄'],ending:['bridge','大橋の開通式'],restart:['book','新しい年代記']};
const namesEn={map:'World atlas',city:'Townscape',build:'Town works',trade:'Caravan exchange',politics:'Foreign council',charter:'The dawn bridge',history:'Chronicle',help:'Field guide',menu:'The ledger',stock:'Storehouse',ending:'The dawn bridge',restart:'A new chronicle'};
const types={gift:['seal','返礼'],trade:['cart','交易'],route:['cart','定期便'],news:['leaf','産況'],pact:['scroll','外交'],march:['flag','出征'],battle:['swords','戦果'],build:['build','建設'],civic:['bridge','普請']};
const btn=(act,label,cls='',attrs='')=>`<button class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
const disabled=reason=>reason?`disabled title="${reason}"`:'';
const badge=(t,cls='')=>`<span class="badge ${cls}">${t}</span>`;
const heading=(text,small='')=>`<div class="subheading"><h3>${text}</h3>${small?`<small>${small}</small>`:''}</div>`;
const cost=(g,w,t=0)=>`銀${g}・木材${w}${t?'・道具'+t:''}`;
const signed=n=>(n>0?'＋':n<0?'−':'')+Math.abs(n);
const chooseCity=i=>`<label class="select-label">相手領 <select id="partner">${R.sites.slice(1).map((d,j)=>`<option value="${j+1}" ${i===j+1?'selected':''}>${d.name}・${d.role}</option>`).join('')}</select></label>`;
const goodsSelect=k=>`<div class="good-tabs" role="group" aria-label="品目">${R.keys.map(g=>btn('good',I(g)+R.goods[g].name,g===k?'on':'',`data-k="${g}" aria-pressed="${g===k}"`)).join('')}</div>`;
U.nav=(s,v)=>['map','city','build','trade','politics','charter'].map(k=>btn(k,I(names[k][0],17)+`<span>${names[k][1]}</span>`,(v.modal||v.view)===k?'active':'')).join('');
U.stats=s=>`<span title="領庫の銀貨">${I('coin',23)}<span><small>領庫</small><b>${s.cities[0].gold}</b> 銀</span></span><span title="領内の世帯数">${I('people',23)}<span><small>人口</small><b>${s.cities[0].pop}</b> 世帯</span></span><span><i class="pens">${[0,1].map(n=>`<i class="${n<s.ap?'full':''}"></i>`).join('')}</i><span><small>今季の政務</small><b>${s.ap}</b> / 2 手</span></span>`;
U.clock=s=>`<span class="season">${I('sun',19)} 第${R.date(s.turn)}</span>${btn('next','季節を進める '+I('arrow',16),'green')}`;
U.viewHead=(s,v)=>`<div class="view-head"><div class="view-name">${I(v.view==='map'?'map':'town',26)}<div><h2 id="viewTitle">${v.view==='map'?'五領の広域図':R.name(v.selected)+'の街並み'}</h2><small>${v.view==='map'?'Atlas of the Five Marches':R.sites[v.selected].en+' · Townscape'}</small></div></div><div class="seg">${v.view==='map'?['trade','power'].map((k,i)=>btn('layer',i?'勢力':'交易路',v.layer===k?'on':'',`data-k="${k}"`)).join(''):btn('map',I('map',15)+' 広域図へ')}</div></div>`;
U.scene=(s,v)=>`<div class="illustration">${v.view==='map'?R.atlas(s,v.selected,v.layer):R.cityScene(s,v.selected)}<i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i></div><div class="map-caption"><span>${I(v.view==='map'?'zoom':'town',14)} ${v.view==='map'?'都市を選ぶと領地の様子を確認できます。':R.sites[v.selected].land+'　／　施設 '+R.level(s.cities[v.selected])+' 棟'}</span><span class="legend">${v.view==='map'?v.layer==='trade'?'┄ 街道　 ◆ 都市':'━ 同盟　 ┄ 交戦':''}</span></div>`;
U.stock=s=>`<div class="stock-line">${btn('stock',I('wood',16)+' 本領の備蓄','stock-title')}${R.keys.map(k=>`<span title="${R.goods[k].name}">${I(k,16)} <em>${R.goods[k].name}</em> <b>${s.cities[0].stock[k]}</b></span>`).join('')}</div>`;
U.aside=(s,v)=>{
 const i=v.selected,c=s.cities[i],d=R.sites[i],p=c.project,order=R.hints(s)[0],ch=R.charter(s);
 const available=R.quote(s,order.i,order.k,true,order.need);
 return `<section class="dossier"><div class="section-label">${I('book',15)} 領地台帳 <small>DOMAINS</small></div><div class="lord-heading">${R.crest(i,43)}<div><small>${d.en}　/　${i?d.role:'あなたの領地'}</small><h2>${d.name}</h2></div>${badge(i?R.status(s,0,i):'本領',i?'':'home')}</div>
 ${R.panorama(i,R.level(c))}
 <div class="dossier-detail"><div class="inline-line"><span>${I('map',15)} ${d.land}</span><b>${R.level(c)}施設 · ${c.pop}世帯</b></div>
 ${i?`<p><b>普請</b>　${R.projects[p.index].name}　${R.goods[p.key].name} 残${p.need-p.paid}</p><p class="reason">${c.reason}。</p>`:`<p class="bridge-aim">五領を結ぶ<b>暁の大橋</b>を架けよう。</p><p>${btn('charter','大橋事業','inline-btn')}　${s.won?'開通':ch.name} <span class="progress-pips">${[0,1,2].map(n=>`<i class="${n<s.stage?'done':''}"></i>`).join('')}</span></p>`}
 <div class="rowbuttons">${btn(v.view==='map'?'city':'map',I(v.view==='map'?'town':'map',16)+(v.view==='map'?' 街を眺める':' 広域地図'),'paper-btn')}${i?btn('order','注文へ '+I('arrow',14),'paper-btn',`data-i="${i}" data-k="${p.key}"`):btn('build','建設へ '+I('arrow',14),'paper-btn')}</div></div></section>
 <section class="order-card"><div class="section-label">${I('scroll',15)} 街道の便り <small>DISPATCH</small></div><div class="order-body"><span class="order-stamp">${I(order.k,26)}</span><div><small>${R.name(order.i)}の普請注文</small><h3>${R.goods[order.k].name}を求む</h3></div></div>
 <p>${R.projects[s.cities[order.i].project.index].name}に、あと<b>${order.need}</b>個。買値は1個<b>${available.unit}</b>銀。</p>
 ${btn('order','注文を見る '+I('arrow',16),'order-link',`data-i="${order.i}" data-k="${order.k}"`)}</section>`;
};
U.chronicle=s=>{
 const rows=[...s.events].sort((a,b)=>b.t-a.t||Number(['battle','pact','civic'].includes(b.type))-Number(['battle','pact','civic'].includes(a.type))||b.id-a.id).slice(0,3);
 return `<div class="chron-head"><h2>${I('quill',20)} 五領年代記 <em>Chronicle</em></h2>${btn('history','記録を開く '+I('chev',13),'text-btn')}</div><div class="recent">${rows.map(e=>btn('event',`<span class="event-type">${I(types[e.type][0],15)} ${types[e.type][1]}</span><span>${e.message}</span>`,'event-link',`data-n="${e.id}"`)).join('')}</div>`;
};
function receipt(v){
 return v.receipt?`<div class="receipt ${['battle','march'].includes(v.receipt.type)?'featured':''}">${R.vignette(v.receipt)}<div><small>${R.date(v.receipt.t)}　${types[v.receipt.type][1]}</small><p>${v.receipt.message}</p>${v.receipt.type==='build'&&!v.receipt.a?btn('inspectnew','完成した街並みへ','receipt-link'):''}</div></div>`:'';
}
function trade(s,v){
 const {partner:i,k,sell}=v,c=s.cities[i],h=s.cities[0],p=c.project,rel=R.rel(s,0,i);
 const cap=v.small?3:Infinity,q=R.quote(s,i,k,sell,cap),route=s.routes.find(r=>r.i===i&&r.k===k&&r.sell===sell);
 return `<div class="toolrow">${chooseCity(i)}${badge(R.status(s,0,i))}</div>
 <div class="request-line">${I('scroll',23)}<span><b>${R.projects[p.index].name}</b>　普請で${R.goods[p.key].name}をあと${p.need-p.paid}個募集。</span>${btn('good','品目を選ぶ','text-btn',`data-k="${p.key}"`)}</div>
 <p class="note">本領の納入 ${p.gift||0} / ${Math.ceil(p.need/4)}個で、落成後に返礼の${R.goods[R.specialty[i]].name}が届きます（4季、余剰から最大2個ずつ）。</p>${goodsSelect(k)}<div class="trade-info"><div><small>ローワンの在庫</small><strong>${h.stock[k]}</strong><small>領庫 ${h.gold}銀</small></div>${I('trade',28)}<div><small>${R.name(i)}の在庫</small><strong>${c.stock[k]}</strong><small>領庫 ${c.gold}銀</small></div></div>
 <div class="toolrow"><div class="seg">${btn('direction','輸出する',sell?'on':'','data-k="sell"')}${btn('direction','輸入する',sell?'':'on','data-k="buy"')}</div><label class="select-label">積荷 <select id="quantity"><option value="max" ${v.small?'':'selected'}>満載（最大${R.capacity(h)}）</option><option value="small" ${v.small?'selected':''}>小口（最大3）</option></select></label></div>
 <div class="quote"><span>${R.goods[k].name} <b>${q.qty}</b> 個 × ${q.unit} 銀</span><strong>${sell?'＋':'−'}${q.total} <small>銀</small></strong></div>
 <div class="button-line">${btn('deal',I('cart')+(sell?' 商隊を送り出す':' 商隊を迎える'),'green',disabled(s.ap===0?'今季の手を使い切りました':q.qty===0?'在庫・資金または街道を確認':''))}
 ${btn('route',route?'定期便を解約':'+ 定期便にする','paper-btn',disabled(!route&&(s.ap===0||s.routes.length>=h.b.market||R.enemy(s,0,i))?'政務・隊商宿の空き・街道を確認':''))}</div>
 <p class="note">${R.enemy(s,0,i)?'交戦で街道は閉鎖中。外交で停戦を結べます。':q.qty===0?'積載できません。売り手の在庫と買い手の資金を確認してください。':rel.pact?'同盟による通行税免除。':'通行税は売値・買値に反映済み。'} 定期便は6季、今の単価以上で輸出・以下で輸入（最大4個）。</p>
 ${s.routes.length?heading('運行中の定期便')+s.routes.map((r,j)=>`<div class="inline-line"><span>${R.name(r.i)}・${R.goods[r.k].name}${r.sell?'輸出':'輸入'}　残${r.remaining}季</span>${btn('cancelroute','解約','text-btn',`data-n="${j}"`)}</div>`).join(''):''}`;
}
function build(s){
 const c=s.cities[0];
 return `<p class="intro">ローワンでの建設は1手。新しい施設は次の季節から働きます。</p><div class="build-wallet">${I('coin')} 領庫 ${c.gold}銀　${I('wood')} 木材 ${c.stock.wood}</div><div class="build-grid">${Object.entries(R.buildings).filter(([k])=>k!=='mine').map(([k,b])=>{
 const [g,w]=R.buildCost(c,k),max=c.b[k]>=4,can=R.canPay(c,g,w);
 return `<div class="building"><div class="building-name">${I(b.icon,23)}<h3>${b.name}</h3><small>${c.b[k]}棟</small></div><p>${b.desc}</p><div><span class="cost">${cost(g,w)}</span>${btn('erect',max?'最大':!can?'資材不足':'建てる','tiny',`data-k="${k}" ${disabled(max||!can||!s.ap?'資材・政務・規模を確認':'')}`)}</div></div>`;}).join('')}</div>${heading('機織り場への穀物配分')}<div class="seg">${btn('reserve','加工を優先',s.reserve?'':'on','data-k="off"')}${btn('reserve','食料を2季分留保',s.reserve?'on':'','data-k="on"')}</div><p class="note">次季から適用。食料を留保すると織物の生産を抑え、移住世帯に備えます。配分変更は政務を消費しません。</p>`;
}
function politics(s,v){
 const i=v.partner,c=s.cities[i],h=s.cities[0],p=R.rel(s,0,i),war=R.enemy(s,0,i),support=v.style==='supply',issue=R.campaignIssue(s,0,i,v.style);
 return `<div class="toolrow">${chooseCity(i)}${badge(R.status(s,0,i))}</div>
 <div class="treaty">${R.crest(i,46)}<div><h3>${R.name(i)}の評議会</h3><p>${c.reason}。</p></div></div>
 <div class="mini-stats"><span>信頼 <b>${p.trust}</b></span><span>後援印 <b>${Math.min(8,s.partners[i]||0)} / 8</b></span><span>相手の守備 <b>${R.strength(s,i,0)}</b></span></div>
 <p class="note">通商同盟は相互の通行税を免除し、第三国との防衛戦に守備＋2。普請への納入・交易・外交は後援印につながります。</p>
 <div class="button-line">${war?btn('peace','停戦を結ぶ · 銀12','green',disabled(!s.ap||h.gold<12?'政務と銀12が必要':'')):btn('envoy','使節を送る · 銀15','paper-btn',disabled(!s.ap||h.gold<15||p.trust>=12?'政務・旅費・信頼を確認':''))+btn('pact',p.pact?'同盟締結済み':'同盟を結ぶ · 銀20','green',disabled(p.pact||p.trust<4||!s.ap||h.gold<20?'信頼4、銀20、政務1手が必要':''))}</div>
 ${p.pact?btn('withdraw','同盟を解消する（2季の停戦へ）','text-btn',disabled(!s.ap?'政務が必要':'')):''}${heading('街道への出征','信頼4で同盟締結可')}<div class="toolrow"><label class="select-label">作戦 <select id="strategy"><option value="swift" ${support?'':'selected'}>軽装行軍</option><option value="supply" ${support?'selected':''}>輜重隊を伴う</option></select></label><span>攻勢 <b>${R.strength(s,0,i,true)+(support?5:1)}</b> ／ 守備 <b>${R.strength(s,i,0)}</b></span></div>
 <p class="note">銀8・穀物${support?8:5}・道具${support?3:1}を使用。次季に決着し、勝てば賠償と6季の徴収権を得ます。戦役は兵を失い、相手の同盟国とも関係が悪化します。</p>
 ${btn('sortie',I('flag',16)+' 出征を命じる','rust',disabled(!s.ap?'政務が必要':issue))}
 ${issue?`<p class="note">${issue}</p>`:''}<p class="note">常備隊 ${h.army}隊　領庫 ${h.gold}　穀物 ${h.stock.grain}　道具 ${h.stock.tools}${p.truce>s.turn?'　停戦 残'+(p.truce-s.turn)+'季':''}${s.forces.some(f=>!f.a||!f.b)?'　旗隊が行軍中':''}</p>`;
}
function charter(s,v){
 const ch=R.charter(s),[g,w,t]=ch.cost,h=s.cities[0],ready=ch.req.every(([,a,b])=>a>=b)&&R.canPay(h,g,w)&&h.stock.tools>=t;
 if(s.won)return ending(s);
 return `<div class="charter-banner">${I('bridge',43)}<div><small>ローワン渡河領の大事業</small><h3>暁の大橋</h3></div></div><p class="intro">川辺の細い木橋を、五領の人々が集う大橋に架け替えましょう。普請を三期終えると開通式です。</p><div class="phases">${['橋詰の礎','両岸の橋脚','暁の大橋'].map((n,i)=>`<span class="${i<=s.stage?'on':''}">${i<s.stage?'✓ ':''}${n}</span>`).join('')}</div>
 ${heading(ch.name,s.path?R.paths[s.path].name:'現在の普請')}<div class="requirements">${ch.req.map(([n,a,b])=>`<div><span>${n}</span><b>${a} / ${b}</b><progress value="${a}" max="${b}"></progress></div>`).join('')}</div>
 <p class="note">名声は建設・交易・同盟・勝ち戦で増えます。後援印は相手領ごとに交流8点で獲得。普請への納入は3点、同盟締結は4点です。</p>
 ${s.stage===1?heading('橋の将来を選ぶ')+`<div class="path-list">${Object.entries(R.paths).map(([k,p])=>btn('path',I(p.icon)+`<span><b>${p.name}</b><small>${p.desc}</small></span>`,v.path===k?'chosen':'',`data-k="${k}"`)).join('')}</div>`:''}
 <div class="quote"><span>事業費</span><b>${cost(g,w,t)}</b></div><p class="note">現在の備蓄　銀${h.gold} ／ 木材${h.stock.wood} ／ 道具${h.stock.tools}</p>${btn('complete',I('bridge')+' 普請を完成させる','green',disabled(!ready||!s.ap?'事業条件・資材・政務を確認':''))}`;
}
function ending(s){
 const end=s.ending||{t:s.turn,pop:s.cities[0].pop,trade:s.tradeVolume,seals:R.seals(s)};
 return `<div class="charter-banner">${I('bridge',45)}<div><small>第${R.date(end.t)}　ローワン渡河領</small><h3>暁の大橋、開通。</h3></div></div><div class="ending-art">${R.cityScene(s,0).replace('class="city-svg"','class="bridge-portrait"').replace('viewBox="0 0 820 485"','viewBox="228 216 360 155"')}</div><p>川の両岸を結ぶ「${R.paths[s.path]?.name||''}」に、五領の旗が翻ります。</p><div class="mini-stats"><span>開通時の世帯 <b>${end.pop}</b></span><span>交易量 <b>${end.trade}</b></span><span>後援印 <b>${end.seals}</b></span></div><div class="button-line">${btn('continue','開通後の領地へ','green')} ${btn('restart','別の年代記を始める','paper-btn')}</div>`;
}
function history(s,v){
 return `<div class="seg hist-filter">${[['all','五領すべて'],['home','本領のみ'],['major','外交・戦役'],['legacy','領主の功績']].map(([k,n])=>btn('filter',n,v.filter===k?'on':'',`data-k="${k}"`)).join('')}</div><div class="history-list">${v.filter==='legacy'?(s.history.map(e=>`<article><small>${R.date(e.t)}</small><p>${e.msg}</p></article>`).reverse().join('')||'<p>普請に貢献すると、領主の功績がここに残ります。</p>'):s.events.filter(e=>v.filter==='all'||(v.filter==='home'?e.a===0||e.b===0:['pact','march','battle'].includes(e.type))).map(e=>`<article><small>${R.date(e.t)}</small><b>${I(types[e.type][0],15)} ${types[e.type][1]}</b><p>${e.message}</p></article>`).join('')||'<p>まだ記録がありません。</p>'}</div>`;
}
const help=`<p class="intro">あなたは川辺の街ローワンの領主です。隣町の普請を支え、交易の利益で街を育て、両岸を結ぶ「暁の大橋」を架けましょう。</p>
 <ol class="guide"><li><b>街道の便りから、最初の商隊を送る</b><p>「注文を見る」で品目と相手領が選ばれます。買値と積荷を見て輸出しましょう。</p></li><li><b>次の季節に備えて建設する</b><p>機織り場は穀物を織物に、鍛冶工房は輸入した鉄鉱と木材を道具に変えます。</p></li><li><b>季節を進めて世界の変化を読む</b><p>政務は毎季2手。生産・消費・定期便・他領の判断が進みます。各都市を選ぶと進行中の普請を読めます。</p></li><li><b>後援を得て大橋を築く</b><p>大橋事業で条件を確認。途中から商人・職人・守備の三つの開通方針を選べます。</p></li></ol><p class="note">地図・施設・政務はマウスまたはTabとEnter。Escで帳面を閉じます。操作のたびにこのブラウザへ自動保存します。</p>`;
U.sheet=(s,v)=>{
 const m=v.modal;if(!m)return '';
 const body=m==='build'?build(s):m==='trade'?trade(s,v):m==='politics'?politics(s,v):m==='charter'?charter(s,v):m==='ending'?ending(s):m==='history'?history(s,v):m==='help'?help:m==='stock'?`${heading('本領の備蓄','前季からの総差分')}<div class="history-list">${R.keys.map(k=>`<article><b>${I(k)} ${R.goods[k].name}</b><strong>${s.cities[0].stock[k]}個</strong><span>前季 ${signed(s.report?.net[k]||0)}</span></article>`).join('')}</div><p>保管上限は各品${36+s.cities[0].b.market*8+s.cities[0].b.house*3}。超過分は季節の生産処理時に廃棄されます。</p>`:m==='restart'?`<p>いまの領地の自動保存を、新しい世界で上書きします。</p><div class="button-line">${btn('newgame','新しい領主として着任','rust')}${btn('menu','戻る','paper-btn')}</div>`:`<p class="intro">第${R.date(s.turn)}　ローワン領主の手記</p><p>${v.storage?'このブラウザに自動保存しています。':'この環境では保存領域が利用できません。'}</p><div class="button-line">${btn('help','遊び方','paper-btn')}${btn('history','年代記','paper-btn')}${btn('restart','最初から遊ぶ','paper-btn')}</div>`;
 const work=['build','trade','politics','charter'].includes(m)&&!s.won||s.won&&['build','trade','politics'].includes(m);
 return `<header class="sheet-head"><div>${I(names[m][0],23)}<div><small>${namesEn[m]}</small><h2 id="sheetTitle">${names[m][1]}</h2></div></div>${btn('close',I('cross'),'close','aria-label="閉じる"')}</header><div class="sheet-body">${v.notice?`<p class="sheet-notice" role="status">${v.notice}</p>`:''}${m==='ending'?'':receipt(v)}${body}</div>${work?`<footer class="sheet-foot"><div class="desk-links" aria-label="他の政務へ">${['build','trade','politics','charter'].filter(k=>k!==m).map(k=>btn(k,names[k][1],'text-btn')).join('')}</div><span>第${R.date(s.turn)}　<b>残り${s.ap}手</b></span>${btn('next','季節を進める '+I('arrow',15),'paper-btn')}</footer>`:''}`;
};
})();
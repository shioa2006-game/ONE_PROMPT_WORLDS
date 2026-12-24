// 便りを開く処理と「話す」による発見を混同しないための表示側の試験。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

module.exports=({Camp,Ground,Stories,Panels,street,open,until})=>{
 test('設営完了を含む四通の受信箱と旅日誌は同じ記録。未読・表示済み・読了を分け、手紙への返答を作らない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  assert.equal(Stories.list(s),'');
  open(w);until(w,()=>s.advice,360);
  const all=Stories.ids(s);
  assert.equal(all.length,4);
  assert.ok(all.includes('opening'));
  assert.equal(all[0],'advice');
  assert.equal(Stories.unread(s),4);
  s.moments.firstFire.shown=true;
  assert.equal(Stories.unread(s),4);
  s.moments.firstFire.read=true;
  assert.equal(Stories.unread(s),3);
  const before=w.pack();
  const journal=Panels.journal(w);
  for(const id of all){
   const m=Stories.entry(s,id),lines=Stories.pages(id,m);
   assert.equal(journal.split('data-arg="'+id+'"').length,2);
   for(let index=0;index<lines.length;index++){
    const html=Stories.speech({id,m,lines,index});
    assert.equal(html.includes('あの場所を見る'),id!=='advice');
    assert.equal(html.includes('読み終える'),!m.read&&index===lines.length-1);
    assert.equal(html.includes('あとで'),!m.read)
   }
  }
  assert.equal(w.pack(),before);
  assert.equal(Stories.unread(Camp.World.unpack(before).s),3);
  assert.throws(()=>Camp.World.unpack(JSON.stringify({...JSON.parse(before),advice:true})),/保存形式/)
 });
 test('最初の火は記録時点の実績で振り返り、不在の料理人の発言を作らない',()=>{
  const fire={cups:0,milka:true,day:1};
  const say=m=>Stories.pages('firstFire',{...fire,...m});
  assert.match(say({})[1].text,/一杯も/);
  assert.match(say({cups:6})[1].text,/6杯/);
  assert.match(say({cups:1,river:true})[1].text,/川辺/);
  assert.match(say({full:1})[2].text,/席がいっぱい/);
  assert.match(say({lodging:1})[2].text,/泊まり/);
  const late=say({milka:false,day:3,cups:1});
  assert.ok(!late.some(q=>q.who===3||q.text.includes('今朝、馬車')));
  assert.equal(late.at(-1).text,'この火を囲んだこと、いつか町ができても覚えていよう。')
 });
 test('初杯の再読は当時の表示名と席を使い、保存由来の名前をHTMLにしない',()=>{
  const m={guest:'旅人<メイ>',k:'log',elna:false,place:'川辺',amount:8,day:1,at:'10:00'};
  const lines=Stories.pages('firstMeal',m);
  assert.ok(lines.every(q=>q.who===0));
  const html=Stories.speech({id:'firstMeal',m,lines,index:1});
  assert.ok(html.includes(Ground.name(m.k))&&html.includes('川辺'));
  assert.ok(html.includes('旅人&lt;メイ&gt;')&&!html.includes('<メイ>'))
 });
 test('未提示の火・初杯・発見が揃った時だけ、火→一杯→初発見。保留・再開後の再演なし',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);
  until(w,()=>s.moments.firstFire&&s.finds.length>0,180);
  const {firstFire,firstMeal}=s.moments;
  assert.equal(Stories.automatic(w,true,true),'firstFire');
  firstFire.shown=true;
  assert.equal(Stories.automatic(w,false,true),undefined);
  assert.equal(Stories.automatic(w,true,true),'firstMeal');
  firstMeal.shown=true;
  assert.equal(Stories.automatic(w,true,false),undefined);
  assert.equal(Stories.automatic(w,true,true),'idea');
  s.finds.at(-1).shown=true;
  const r=Camp.World.unpack(w.pack());
  assert.equal(Stories.automatic(r,true,true),undefined);
  assert.equal(r.s.moments.firstMeal.read,false);
  assert.equal(r.s.finds.at(-1).seen,false);
  until(r,()=>r.s.finds.length>=2,300);
  assert.equal(Stories.automatic(r,true,true),undefined)
 });
 test('朝を越した火、旧版の精算と発見、手紙は自動表示の対象外',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);until(w,()=>s.advice,360);
  const legacy=JSON.parse(w.pack());
  delete legacy.moments.firstMeal.seatId;
  delete legacy.moments.firstMeal.visitorId;
  for(const f of legacy.finds)delete f.shown;
  const r=Camp.World.unpack(JSON.stringify(legacy));
  assert.ok(r.s.advice&&!r.s.advice.read);
  assert.equal(Stories.automatic(r,true,true),undefined);
  assert.ok(Stories.list(r.s).includes('最初の火'))
 });
 test('旅日誌の各欄と発見通知を開く。既読、棚のNEW、手紙、会話回数、銀貨を変えない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);until(w,()=>s.finds.length>=2,300);
  Camp.line(s,3,'ここの席、いいね。',false,true,{name:'ねこ<料理人>'});
  const before=w.pack();
  for(const page of ['memories','ideas','voices']){
   const html=Panels.journal(w,page);
   assert.ok(html.includes('data-act="chapter"'));
   if(page==='ideas'){
    assert.equal(html.split('data-act="discover"').length-1,s.finds.length);
    assert.ok(html.includes('未確認')&&html.includes('配置を試す'))
   }
   if(page==='voices')assert.ok(html.includes('data-act="recall"')&&html.includes('ねこ&lt;料理人&gt;'))
  }
  assert.match(Panels.finding(s.finds),/data-act="allIdeas"/);
  assert.match(Panels.finding(s.finds,true),/ひらめき/);
  assert.equal(w.pack(),before)
 });
 test('宿の便りでは実際に入室した客に言及し、宿代や朝を確定しない',()=>{
  const m={guest:'ニナ',k:'guest',day:1,at:'18:00'},lines=Stories.pages('firstStay',m);
  assert.equal(lines[0].who,3);
  assert.match(lines[0].text,/ニナ/);
  assert.doesNotMatch(lines[0].text,/銀貨|宿代|朝を迎え/);
  assert.match(Stories.speech({id:'firstStay',m,lines,index:0}),/あの場所を見る/)
 })
};

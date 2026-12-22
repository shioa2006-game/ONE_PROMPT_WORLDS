// 便りを開く処理と「話す」による発見を混同しないための表示側の試験。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

module.exports=({Camp,Ground,Stories,Panels,street,open,until})=>{
 test('三通の受信箱と旅日誌は同じ記録。未読・表示済み・読了を分け、手紙への返答を作らない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  assert.equal(Stories.list(s),'');
  open(w);until(w,()=>s.advice,360);
  const all=Stories.ids(s);
  assert.equal(all.length,3);
  assert.equal(all[0],'advice');
  assert.equal(Stories.unread(s),3);
  s.moments.firstFire.shown=true;
  assert.equal(Stories.unread(s),3);
  s.moments.firstFire.read=true;
  assert.equal(Stories.unread(s),2);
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
  assert.equal(Stories.unread(Camp.World.unpack(before).s),2);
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
 })
};

// check.cjs から同じゲームと試験用の街を利用。帳面のHTMLはブラウザと同じ関数で作る。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
module.exports=({Panels,Camp,Craft,Trade,Talk,street,build,open,until})=>{
 const erna=w=>Talk.speak(w,w.s.roster[1]).text;
 const stock=w=>Panels.stock(w,{buy:{},sell:{}});

 test('朝の仕入れを切った三席の街。食材だけで見送った日、増席を勧めず、入庫後は実績だけ残す',()=>{
  const w=street(Camp.fresh()),s=w.s;
  build(w,'log',27,20);build(w,'log',28,25);
  open(w);s.farm=false;
  until(w,()=>s.tracks.why.food===1,300);
  assert.equal(s.tracks.missed,1);
  assert.equal(w.pantry(),false);
  const note=erna(w);
  assert.match(note,/食材切れで1人/);assert.doesNotMatch(note,/もう一席|満席/);
  assert.match(Panels.money(w),/朝の仕入れを見る/);
  assert.match(stock(w),/毎朝の受け取りを止めています/);
  assert.equal(Trade.order(w,{food:5}),'');
  assert.match(erna(w),/荷下ろし/);
  Trade.deliver(w);
  assert.match(erna(w),/食材切れで1人.*あと5食分/);
  assert.match(Panels.money(w),/使える分 5食.*食材切れ 1人/);
  assert.doesNotMatch(Panels.money(w),/食材切れ<small>|予約分のみ/);
 });
 test('未精算の予約で最後の食材を確保。新規の注文に使えず、実際に買えるときだけ経営に店の入口がある',()=>{
  const w=street(),s=w.s;
  open(w);until(w,()=>s.roster[4].seat);
  s.stock.food=1;
  assert.equal(w.availableFood(),0);assert.equal(w.pantry(),false);
  assert.match(erna(w),/予約.*テオさんの店/);
  const before=w.pack(),html=Panels.money(w);
  assert.match(html,/予約分のみ.*倉庫 1食.*予約済み 1食.*使える分 0食.*テオの店へ/);
  assert.match(stock(w),/id="farmSettings".*予約済み 1食/);
  assert.equal(w.pack(),before);
  s.cash=2;assert.doesNotMatch(Panels.money(w),/テオの店へ/);
  s.cash=100;s.shop.items.food=0;assert.doesNotMatch(Panels.money(w),/テオの店へ/);
  s.shop.items.food=1;s.roster[4].task='leave';assert.doesNotMatch(Panels.money(w),/テオの店へ/);
 });
 test('食材を含まない配送では欠品が続く。仕入れ見込みは所持金で制限し、支援を含めない',()=>{
  const w=street(),s=w.s;
  open(w);s.stock.food=0;
  assert.equal(Trade.order(w,{cloth:1}),'');
  assert.doesNotMatch(erna(w),/荷下ろし/);
  Trade.deliver(w);
  assert.equal(w.pantry(),false);
  s.cash=5;
  assert.match(stock(w),/1食分・銀貨3枚。所持金の範囲/);
  assert.equal(Trade.farmOrder(s).n,1);
  Trade.morning(w);
  assert.equal(s.total.supply,3);assert.equal(s.total.aid,10);
  assert.match(stock(w),/銀貨が足りず/);
  s.farmTarget=0;
  assert.match(stock(w),/目標が0食/);
 });
 test('満席と満室は別に扱う。空いた席、複数理由、内訳のない旧記録を誤案内しない',()=>{
  const w=street(),s=w.s;
  const room=build(w,'guest',27,18);
  open(w);until(w,()=>s.roster[4].seat);
  s.tracks.missed=2;s.tracks.why={full:2};
  assert.match(erna(w),/満席で2人.*今も席/);
  build(w,'log',27,20);
  assert.match(erna(w),/満席で2人.*空いています/);
  s.tracks.missed=6;s.tracks.why.food=4;
  w.spawn(5,true,0,false,true).bed=room.id;
  const advice=erna(w);
  assert.match(advice,/食材切れで4人.*満席で2人.*お泊まり.*満室/);
  assert.doesNotMatch(advice,/もう一席/);
  assert.match(Panels.money(w),/見送り 6人.*食材切れ 4人.*満席 2人.*客用テント　満室/);
  s.tracks.why={};assert.match(erna(w),/理由は帳簿に残っていません/);
  assert.match(Panels.money(w),/内訳なし 6人/);
  s.tracks.missed=0;
  assert.match(erna(w),/お泊まり.*満室/);
 });
 test('鍋の通行不可、鍋までの遠さ、席までの道を区別し、直したあとの状態を伝える',()=>{
  const w=street(),s=w.s;
  open(w);s.tracks.missed=1;
  s.tracks.why={blocked:1};assert.match(erna(w),/鍋の前を通れず.*今は街道から鍋まで/);
  s.tracks.why={far:1};assert.match(erna(w),/鍋まで遠くて/);assert.doesNotMatch(Panels.money(w),/席まで遠/);
  s.tracks.why={seat:1};
  assert.match(erna(w),/使える席がなくて.*空いています/);
  assert.equal(w.remove(w.b.find('log')),'');
  assert.match(erna(w),/席を一つ/);
 });
 test('宿のない街の木の看板。テオ再訪で発見した日誌に宿泊を記さず、手紙の既読後は催促しない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);
  until(w,()=>Craft.known(s,'sign'),400);
  const sign=s.finds.find(q=>q.id==='sign');
  assert.equal(s.firstRest,false);assert.ok(s.theo.visits>=2);
  assert.match(sign.cause,/テオ.*再び/);assert.doesNotMatch(sign.text,/泊|宿/);
  until(w,()=>s.advice,200);
  const theo=s.roster.find(f=>f.who===4);
  until(w,()=>theo.task==='rise');
  assert.match(Talk.speak(w,theo).text,/読んでもらえると/);
  s.advice.read=true;
  assert.match(Talk.speak(w,theo).text,/読んでくれた/);
 });
 test('木の看板を宿泊のみで発表、または発表の保留中に再訪もあれば両者に合う理由を残す',()=>{
  for(const again of [false,true]){
   const w=street(Camp.fresh()),s=w.s;
   open(w);s.firstRest=true;Craft.watch(w);
   if(again)s.theo.visits++;
   const {entry}=Craft.chat(w,1);
   assert.equal(entry.id,'sign');
   assert.match(entry.cause,again?/旅人を迎えるうちに/:/泊まって朝/);
   s.theo.visits=4;
   assert.equal(Camp.World.unpack(w.pack()).s.finds[0].text,entry.text);
  }
 });
 test('別経路のひらめきで、体験していない出来事や置いていない灯りを語らない',()=>{
  for(const [id,stats,avoid] of [
   ['seats',{bowls:2,missFull:1},/丸太/],['lamp',{nightMeals:2},/ランタン/],
   ['pot',{beds:1},/摘んだ/],['hedge',{planted:1},/柵/],['barrel',{deliveries:1},/箍/],
   ['sawmill',{bought:{lumber:8}},/板を削るのが追いつか/]
  ]){
   const w=street(Camp.fresh()),s=w.s;
   open(w);s.time=200;Object.assign(s.stats,stats);
   const idea=Craft.ideas.find(q=>q.id===id);
   assert.ok(idea.when(s,w));const {entry}=Craft.chat(w,idea.who);
   assert.equal(entry.id,id);assert.doesNotMatch(entry.text+entry.cause,avoid);
  }
 });
 test('テオの滞在中に日傘を思いついたら、店頭の型紙は下がり、買い直しても銀貨を失わない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);until(w,()=>s.theo.visits===2&&Trade.theo(w),300);
  assert.match(Panels.market(w),/日傘の型紙/);
  s.stats.noonRiver=2;
  assert.equal(Talk.speak(w,s.roster[3]).found.id,'parasol');
  const next=Camp.World.unpack(w.pack()),before=next.pack();
  assert.doesNotMatch(Panels.market(next),/日傘の型紙/);
  assert.ok(Trade.learnPattern(next,'parasol'));
  assert.equal(next.pack(),before);
 });
 test('バルドが製材中に話す加工量は、作業できる製材所の有無と合う',()=>{
  const w=street(),s=w.s;
  open(w);s.roster[2].task='saw';
  assert.match(Talk.speak(w,s.roster[2]).text,/原木二本/);
  build(w,'sawmill',28,25);
  assert.match(Talk.speak(w,s.roster[2]).text,/原木一本.*二つ/);
 });
};

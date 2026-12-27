// 仲間の放課後研究。現在の舞台だけを使い、引き受け前でも条件を満たせば達成。
const Studies={
 twin:{loc:'class',at:9,name:'落ちこぼれの二人星',who:'mina',
 wish:'小さい赤い石を二つだけ。二つが同時に、こだまで流れ星になるところを描きたい。ほかの石は地面にね。',
 tip:'復元後、条件の「浮遊・鉱石」に光を予約。赤くて小さい鉱石をすべて浮かせよう。',
 story:`mina|よしっ、今のふたつ、描けた！　一方はものすごい速さで、もう一方は道に迷ってぐるぐるしてた。|happy
lev|誰かさんたちに似てる。初日、正門に着くまで三回も道を間違えたよね。
finn|三回目だけは、わざとだよ。ミーナが地図の続きを描きたそうで。
mina|……気付いてた？　ありがと。次の道は君が決めてよ。`,
 check:(s,reply)=>reply.length===2&&reply.every(k=>s[k].stone&&s[k].small&&s[k].red&&s[k].light&&s[k].air)&&!Object.values(s).some(x=>x.stone&&!x.red&&x.air||x.stone&&x.big&&x.air)},
 feast:{loc:'dorm',at:11,name:'食卓の四季',who:'chef',
 wish:'一つの食卓で春夏秋冬だ。春は花に虹、夏は鍋の湯煙、秋はでっかいパン、冬は紅茶の雪雲。',
 tip:'白い花に水と光。鍋に水と炎。丸パンは巨大。紅茶には氷と浮遊。途中で復元せずに並べよう。',
 story:`chef|さ、いただきます！　今日の食卓は丸一年かけて食べるつもりでな。|happy
lev|先生。ここ、来年も変わらずありますか。
chef|バカだな、お前さんたちが帰ってくる限り、毎朝パンを焼くよ。
finn|じゃあ毎朝、焼き立てが冷める前に帰ってくる。僕ら、冒険できるのは夜だけだね。`,
 check:s=>s.flower.rain&&s.flower.light&&s.pot.fog&&s.bread.big&&s.cup.cold&&s.cup.air},
 escort:{loc:'town',at:15,name:'誰のための雨？',who:'girl',
 wish:'雨の日の渡し舟が見たいな。でもニナ婆ちゃんとあたしは濡らさないで。舟は飛べるように！',
 tip:'ぬれている人をリセ。舟に巨大と浮遊。こだま貝に「浮いた道具すべてに水」を予約してから浮かせてもいいよ。',
 story:`girl|うわあ、水車より高い！　川のむこうに、ひとの家がいっぱい。|happy
keeper|あの屋根も、こっちの窓も、みんなあんたの家で直した靴を履いてるよ。
finn|僕、広い世界に出たら靴屋のことなんか忘れちゃうと思ってた。
mina|ね。見えるものが増えると、知ってる道も長くなるね。`,
 check:s=>s.boat.air&&s.boat.big&&s.boat.rain&&!s.girl.rain&&!s.keeper.rain},
 memory:{loc:'tower',at:16,name:'同じ月の下',who:'lev',
 wish:'祖父に見せたい絵がある。鏡に極光を作って、僕たち三人だけで子守歌を歌ってほしい。僕はちょっと音痴だけど。',
 tip:'鏡に水・氷・光、そのあと浮遊。条件ナムで三人を小さくして声を添える。鏡に声が残っていたらリセから。',
 story:`lev|灯台ひとつ、灯台ふたつ。海が寝たら、うちに帰ろう……。
finn|間違えた？　なんで、泣くんだよ。|sad
lev|この歌、僕が覚えてたの、一番だけなんだ。今、鏡のずっと奥から、二番が聞こえた。|happy
mina|覚えようよ。次は三人で、最後まで。`,
 check:s=>Tide.fields(s.mirror).includes('aurora')&&!s.mirror.voice&&crew.every(o=>s[o.id].voice&&s[o.id].small)}
};
function checkClub(reply){
 for(const [key,q] of Object.entries(Studies)){
  if(g.loc!==q.loc||g.step<q.at||g.club?.includes(key))continue;
  const state=Object.fromEntries(scene().map(o=>[o.id,o.s]));
  if(!q.check(state,reply))continue;
  (g.club??=[]).push(key);
  g.ink++;
  say([...parse(q.story),['story',award('部活動「'+q.name+'」を記録。青インク＋1。',8)]]);
  audioFX('find');
 }
}
function armEcho(){
 const s=g.spell;
 if(!s.all||!s.do.length){g.note='こだま貝には「条件」と「変える」の両方が必要。宛先が今は0件でも大丈夫。';return}
 g.echo=clone(s);g.spell=initialSpell();mode='do';focus='';negative=multi=false;overlay='';
 g.note='貝に声を吹き込んだ。次の魔法のあと一度だけ、条件を判定するよ。';audioFX('bell','rain');
}
function ringEcho(){
 const e=g.echo;g.echo=null;
 const {hits,missing}=Tide.select(scene(),e);
 const list=hits.map(o=>({o,...Tide.apply(o,o.s,e.do)}));
 for(const c of list)g.world[stageKey(c.o)]=c.s;
 const r=list.length?'こだま → '+list.map(c=>c.o.name).join('・')+'　'+Tide.kana(e.do):'こだまは空振り。'+missing;
 if(list.length){
  pulse(list.map(c=>c.o.id),e.do);audioFX('bell',e.do[0]);
 }
 return {list,r};
}

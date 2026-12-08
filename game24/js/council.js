'use strict';
(() => {
const R=RF;
function councilTrade(s,c){
 let offers=[];
 for(const k of R.keys){
 const missing=R.target(c,k)-c.stock[k];if(missing<=0)continue;
 for(const src of s.cities.slice(1)){
 if(src===c||R.enemy(s,src.id,c.id))continue;
 const spare=src.stock[k]-Math.ceil(R.target(src,k)*.55);
 const unit=Math.max(1,R.price(c,k)-(R.rel(s,src.id,c.id).pact?0:1));
 const qty=Math.min(5,spare,missing,Math.floor(c.gold/unit));
 if(qty>0&&unit>=R.price(src,k))offers.push({src,k,qty,unit,score:missing/R.target(c,k)+(k===c.project.key?0.5:0)+(k==='grain'&&c.stock.grain<4?2:0)+R.rand(s)*.2});
 }}
 const o=offers.sort((a,b)=>b.score-a.score)[0];if(!o)return;
 R.exchange(s,o.src.id,c.id,o.k,o.qty,o.unit);
 const why=o.k===c.project.key?'普請資材':o.k==='grain'?'食糧備蓄':'在庫不足';
 c.reason=why+'を補うため'+R.name(o.src.id)+'から'+R.goods[o.k].name+'を輸入';
 R.log(s,'trade',`${R.name(o.src.id)} → ${R.name(c.id)}　${R.goods[o.k].name}${o.qty}を輸送。`,o.src.id,c.id,o.k,o.qty);
}
function develop(s,c){
 const neighbours=s.cities.slice(1).filter(o=>o!==c);
 const threat=s.cities.some(o=>o!==c&&R.enemy(s,c.id,o.id));
 let options=[
 ['house',c.pop>=21+c.b.house*12?8:0,'移住世帯の受け入れ'],
 ['farm',c.stock.grain<R.target(c,'grain')*.55?7:1,'食料の自給'],
 ['fort',threat?10:c.id===1?3:1,'国境の守備'],
 ['forge',c.stock.iron>=4&&(c.stock.tools<6||neighbours.some(o=>o.project.key==='tools'))?6:0,'道具の需要'],
 ['loom',c.stock.grain>8&&c.stock.cloth<9?5:1,'織物の供給'],
 ['mill',c.stock.wood<12?5:1,'建材の確保'],
 ['market',c.id===4?4:2,'街道の繁栄'],
 ['mine',c.id===1?3:0,'鉱脈の開発']];
 options=options.filter(([k,v])=>v>0&&c.b[k]<4&&(k!=='mine'||c.id===1)&&R.canPay(c,...R.buildCost(c,k))).map(([k,v,why])=>({k,why,v:v+R.rand(s)*2-c.b[k]*.8})).sort((a,b)=>b.v-a.v);
 if(options.length&&c.gold>20){const o=options[0];R.build(s,c.id,o.k);c.reason=o.why+'を重視し、'+R.buildings[o.k].name+'を建設';}
}
function foreignPolicy(s,c){
 for(const d of s.cities.slice(1)){
 if(d===c)continue;const p=R.rel(s,c.id,d.id);
 if(!R.enemy(s,c.id,d.id)&&p.trust>=6&&!p.pact&&p.truce<=s.turn&&c.gold>=15){
 c.gold-=15;p.pact=true;R.log(s,'pact',`${R.name(c.id)}と${R.name(d.id)}が街道同盟を結んだ。`,c.id,d.id);return;
 }}
 const rivals=s.cities.filter(d=>d!==c&&!R.rel(s,c.id,d.id).pact&&R.rel(s,c.id,d.id).truce<=s.turn&&
 (!(!d.id&&(s.turn<9||R.rel(s,c.id,0).trust>=3)))&&R.strength(s,c.id,d.id,true)+1>=R.power(d));
 rivals.sort((a,b)=>R.rel(s,c.id,a.id).trust-R.rel(s,c.id,b.id).trust||b.stock.grain-a.stock.grain);
 if(rivals.length&&(c.id===1||c.stock.grain<4)&&R.rand(s)<.38){
 const d=rivals[0];if(R.march(s,c.id,d.id,'swift').ok)c.reason=R.name(d.id)+'の街道権を求めて出征';
 }
}
R.nextSeason=s=>{
 s.seasonEvents=[];s.turn++;s.ap=2;
 if(s.turn%4===1||s.turn===1){
 const i=1+Math.floor(R.rand(s)*4),k=['','iron','wood','grain','cloth'][i],bad=R.rand(s)<.6;
 s.weather={i,k,delta:bad?-5:4,end:s.turn+3};
 R.log(s,'news',`${R.name(i)}で${bad?'不作・減産':'豊作・増産'}。3季の間、${R.goods[k].name}の産出${bad?'が減る':'が増える'}。`,i,null,k);
 }else if(s.weather&&s.weather.end<=s.turn)s.weather=null;
 const h=s.cities[0],prev={gold:h.gold,pop:h.pop,stock:{...h.stock}};
 s.cities.forEach(c=>R.produce(s,c));
 R.resolveBattles(s);R.deliverGifts(s);R.runRoutes(s);
 const start=s.turn%4;
 for(let j=0;j<4;j++){
 const c=s.cities[1+(start+j)%4];c.project.age++;
 councilTrade(s,c);
 R.offerProject(s,c,Math.min(c.project.key==='grain'?Math.max(0,c.stock.grain-4):c.stock[c.project.key],3));
 if((s.turn+c.id)%3===0)develop(s,c);
 if((s.turn+c.id)%3===1)foreignPolicy(s,c);
 }
 s.report={gold:h.gold-prev.gold,pop:h.pop-prev.pop,net:Object.fromEntries(R.keys.map(k=>[k,h.stock[k]-prev.stock[k]]))};
 return R.result(true,`${R.date(s.turn)}。政務が2手に回復しました。`);
};
})();

'use strict';
(() => {
const R=RF;
R.power=c=>c.army+2+c.b.fort*4;
R.status=(s,a,b)=>{const p=R.rel(s,a,b);return R.enemy(s,a,b)?'交戦':p.pact?'通商同盟':p.truce>s.turn?'停戦':p.trust>=5?'親善':p.trust<0?'緊張':'中立';};
R.diplomacy=(s,i,act)=>R.work(s,()=>{
 const h=s.cities[0],p=R.rel(s,0,i),war=R.enemy(s,0,i);
 if(act==='envoy'){
 if(war)return R.fail('交戦中です。先に停戦を結んでください。');
 if(p.trust>=12)return R.fail('すでに最大の信頼を得ています。');
 if(h.gold<15)return R.fail('使節の旅費として銀15が必要です。');
 h.gold-=15;p.trust=Math.min(12,p.trust+4);R.sign(s,i,1);
 }else if(act==='pact'){
 if(war||p.pact||p.trust<4||h.gold<20)return R.fail('締結には平時・信頼4以上・銀20が必要です。');
 h.gold-=20;p.pact=true;s.renown+=4;R.sign(s,i,4);
 }else if(act==='withdraw'){
 if(!p.pact)return R.fail('解消できる同盟がありません。');
 p.pact=false;p.trust=-2;p.truce=s.turn+2;
 }else if(act==='peace'){
 if(!war||h.gold<12)return R.fail('交戦中に銀12で停戦できます。');
 h.gold-=12;s.cities[i].gold+=12;p.war=0;p.truce=s.turn+6;p.trust=0;
 s.forces=s.forces.filter(f=>R.pair(f.a,f.b)!==R.pair(0,i));
 }else return R.fail('未知の条項です。');
 const msg=act==='pact'?`${R.name(i)}と通商同盟を締結。通行税を免除し、守備を援護。`:act==='withdraw'?`${R.name(i)}との同盟を解消。通行税が復活し、2季の停戦に移行。`:act==='peace'?`${R.name(i)}と6季の停戦を締結。`:`${R.name(i)}に使節が到着。信頼＋4。`;
 R.log(s,'pact',msg,0,i);return R.result(true,msg);
});
R.strength=(s,a,b,attack=false)=>{
 let total=R.power(s.cities[a]);
 if(attack)total=s.cities[a].army+2+s.cities[a].b.fort;
 else for(const c of s.cities)if(c.id!==a&&c.id!==b&&R.rel(s,a,c.id).pact&&!R.rel(s,b,c.id).pact)total+=2;
 return total;
};
R.campaignIssue=(s,a,b,style)=>{
 const c=s.cities[a],p=R.rel(s,a,b),supply=style==='supply',food=supply?8:5,kit=supply?3:1;
 if(p.truce>s.turn||p.pact)return '停戦・同盟期間中は出征できません。';
 if(s.rights.some(r=>r.a===a&&r.b===b))return '徴収権の履行中です。満了後に再出征できます。';
 if(s.forces.some(f=>f.a===a||f.b===a||f.a===b||f.b===b))return 'この領地はすでに戦役中です。';
 if(c.army<3||c.stock.grain<food||c.stock.tools<kit||c.gold<8)return `出征には3隊・銀8・穀物${food}・道具${kit}が必要です。`;
 return '';
};
R.march=(s,a,b,style)=>{
 const issue=R.campaignIssue(s,a,b,style);if(issue)return R.fail(issue);
 const c=s.cities[a],p=R.rel(s,a,b),food=style==='supply'?8:5,kit=style==='supply'?3:1;
 c.gold-=8;R.change(c,'grain',-food);R.change(c,'tools',-kit);
 p.war=s.turn+4;p.trust=-7;p.pact=false;s.forces.push({a,b,style,t:s.turn+1});
 for(const other of s.cities)if(other.id!==a&&other.id!==b&&R.rel(s,b,other.id).pact){const rel=R.rel(s,a,other.id);rel.trust=Math.max(-9,rel.trust-3);rel.pact=false;}
 const msg=`${R.name(a)}の旗隊が${R.name(b)}へ出征。街道が閉ざされた。`;
 R.log(s,'march',msg,a,b);return R.result(true,msg);
};
R.sortie=(s,i,style)=>R.work(s,()=>R.march(s,0,i,style));
R.resolveBattles=s=>{
 for(const f of s.forces.filter(f=>f.t<=s.turn)){
 const a=s.cities[f.a],b=s.cities[f.b],atk=R.strength(s,f.a,f.b,true)+(f.style==='supply'?5:1),def=R.strength(s,f.b,f.a);
 const win=atk*(.82+R.rand(s)*.36)>=def*(.82+R.rand(s)*.36);
 const lostA=Math.min(a.army,win?1:3),lostB=Math.min(b.army,win?3:1);
 a.army-=lostA;b.army-=lostB;
 let detail='守備側が街道を保持。';
 if(win){const k=[...R.keys].sort((x,y)=>R.sites[f.b].base[R.keys.indexOf(y)]-R.sites[f.b].base[R.keys.indexOf(x)])[0];
 s.rights=s.rights.filter(r=>r.b!==f.b||r.k!==k);s.rights.push({a:f.a,b:f.b,k,left:6});
 const gold=Math.min(20,b.gold);b.gold-=gold;a.gold+=gold;detail=`賠償銀${gold}と${R.goods[k].name}の徴収権を6季獲得。`;
 if(!f.a){s.expeditions++;s.renown+=6;R.sign(s,f.b,4);}
 }
 R.log(s,'battle',`${R.name(win?f.a:f.b)}が勝利。攻勢${atk}・守備${def}。${R.name(f.a)}は${lostA}隊、${R.name(f.b)}は${lostB}隊を損耗。${detail}`,f.a,f.b,null,win?1:-1);
 }
 s.forces=s.forces.filter(f=>f.t>s.turn);
 for(const r of s.rights){
 const a=s.cities[r.a],b=s.cities[r.b],q=Math.min(3,b.stock[r.k]);R.change(b,r.k,-q);R.change(a,r.k,q);r.left--;
 }
 s.rights=s.rights.filter(r=>r.left>0);
};
R.paths={
 guild:{name:'商人の回廊',icon:'cart',desc:'交易量120と、3領の後援印で橋に大市を開く。'},
 artisan:{name:'職人の連橋',icon:'tools',desc:'加工品90と、工房・機織り場合計4棟で橋上工房を築く。'},
 banner:{name:'誓旗の城門',icon:'flag',desc:'同盟と勝ち戦を合計3件、兵力8隊で五領の道を守る。'}
};
R.seals=s=>Object.values(s.partners).filter(v=>v>=8).length;
R.allies=s=>s.cities.slice(1).filter(c=>R.rel(s,0,c.id).pact).length;
R.charter=s=>{
 const c=s.cities[0],base=[
 {name:'橋詰の礎',cost:[42,12,0],req:[['領内の施設',R.level(c),5],['名声',s.renown,8]]},
 {name:'両岸の橋脚',cost:[85,20,5],req:[['領内の世帯',c.pop,39],['名声',s.renown,27],['後援印',R.seals(s),1]]},
 {name:'暁の大橋',cost:[175,32,10],req:[['名声',s.renown,55],...(s.path==='artisan'?[['領内の加工累計',s.crafted,90],['工房と機織り場',c.b.forge+c.b.loom,4]]:s.path==='banner'?[['同盟と勝ち戦',R.allies(s)+s.expeditions,3],['常備隊',c.army,8]]:[['累計交易量',s.tradeVolume,120],['後援印',R.seals(s),3]])]}
 ];return base[Math.min(2,s.stage)];
};
R.complete=(s,path)=>R.work(s,()=>{
 if(s.won)return R.fail('大橋は完成しています。');
 if(s.stage===1&&!R.paths[path])return R.fail('橋上に築く街の姿を選んでください。');
 const p=R.charter(s),c=s.cities[0],[g,w,t]=p.cost;
 if(p.req.some(([,a,b])=>a<b)||!R.canPay(c,g,w)||c.stock.tools<t)return R.fail('建設資材と事業条件を確認してください。');
 R.charge(c,g,w);R.change(c,'tools',-t);if(s.stage===1)s.path=path;s.stage++;
 const msg=`「${p.name}」完成。${s.stage===3?R.paths[s.path].name+'が開かれた！':'渡河領の風景が変わった。'}`;
 s.won=s.stage===3;if(s.won)s.ending={t:s.turn,pop:c.pop,trade:s.tradeVolume,seals:R.seals(s)};
 s.history.push({t:s.turn,msg});R.log(s,'civic',msg);return R.result(true,msg);
});
})();

'use strict';
globalThis.RF = {};
(() => {
const R = globalThis.RF;
R.goods = {
 grain:{name:'穀物',price:3,icon:'grain'}, wood:{name:'木材',price:4,icon:'wood'},
 iron:{name:'鉄鉱',price:5,icon:'iron'}, tools:{name:'道具',price:10,icon:'tools'},
 cloth:{name:'織物',price:8,icon:'cloth'}
};
R.keys = Object.keys(R.goods);
R.sites = [
 {name:'ローワン',en:'ROWAN',land:'河畔の街道',role:'渡河領',mark:'bridge',color:'#a44d32',x:414,y:276,base:[4,2,0,0,0],initial:[17,16,0,3,7]},
 {name:'ヴァルデン',en:'VALDEN',land:'北境の山岳',role:'鉱山侯領',mark:'peak',color:'#586777',x:442,y:112,base:[0,1,7,0,0],initial:[10,6,24,3,0]},
 {name:'エルム',en:'ELM',land:'西方の古森',role:'森林伯領',mark:'tree',color:'#43694c',x:184,y:205,base:[2,7,0,0,0],initial:[11,25,0,1,2]},
 {name:'アウレア',en:'AUREA',land:'南部の平野',role:'穀倉領',mark:'wheat',color:'#a07733',x:253,y:402,base:[8,1,0,0,0],initial:[28,6,0,2,1]},
 {name:'マレア',en:'MAREA',land:'東の入江',role:'自由港',mark:'ship',color:'#407981',x:648,y:302,base:[4,0,0,0,3],initial:[16,5,1,1,17]}
];
R.buildings = {
 farm:{name:'段々畑',cost:[14,4],icon:'grain',desc:'毎季 穀物＋3。平野では＋5。'},
 mill:{name:'製材所',cost:[18,5],icon:'wood',desc:'毎季 木材＋2。森林では＋4。'},
 mine:{name:'採鉱場',cost:[24,7],icon:'iron',desc:'山岳の鉱脈から毎季 鉄鉱＋4。'},
 forge:{name:'鍛冶工房',cost:[26,8],icon:'tools',desc:'毎季 鉄鉱2と木材1から道具2を作る。'},
 loom:{name:'機織り場',cost:[22,6],icon:'cloth',desc:'毎季 穀物2から織物2を作る。'},
 house:{name:'長屋',cost:[16,5],icon:'house',desc:'定住できる世帯＋12。人口が増えると税収も増える。'},
 market:{name:'隊商宿',cost:[27,8],icon:'cart',desc:'交易の積載量＋2、定期便の枠＋1。毎季の市税＋1。'},
 fort:{name:'城塞兵舎',cost:[30,9],icon:'flag',desc:'守備力＋4。道具1と穀物1があれば毎季1隊を募兵。'}
};
R.projects=[
 {name:'石工組合の会館',key:'tools',qty:12,build:'house'},
 {name:'織旗の大市',key:'cloth',qty:14,build:'market'},
 {name:'城門の改築',key:'wood',qty:20,build:'fort'},
 {name:'冬越しの穀倉',key:'grain',qty:24,build:'farm'},
 {name:'水車の歯車',key:'iron',qty:16,build:'mill'}
];
R.seasons=['春','夏','秋','冬'];
R.date=t=>`${Math.floor(t/4)+1}年・${R.seasons[t%4]}`;
R.values=(arr=[])=>Object.fromEntries(R.keys.map((k,i)=>[k,arr[i]||0]));
R.level=c=>Object.values(c.b).reduce((a,b)=>a+b,0);
R.plots=c=>c.plots||Object.entries(c.b).flatMap(([k,n])=>Array(n).fill(k));
R.addFacility=(s,c,k)=>{
 if(c.b[k]>=4)return;
 c.plots=R.plots(c);c.plots.push(k);c.b[k]++;
 c.lastChange={k,t:s.turn,index:c.plots.length-1};
};
R.clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
R.rand=s=>{s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296};
R.pair=(a,b)=>[Math.min(a,b),Math.max(a,b)].join('-');
R.rel=(s,a,b)=>s.pairs[R.pair(a,b)];
R.enemy=(s,a,b)=>R.rel(s,a,b).war>s.turn;
R.log=(s,type,message,a=0,b=null,k=null,n=0)=>{
 const e={id:++s.serial,t:s.turn,type,message,a,b,k,n};
 s.events.unshift(e);if(s.events.length>120)s.events.pop();
 s.seasonEvents.push(e);return e;
};
R.setProject=(s,c,index)=>{
 const p=R.projects[index];c.project={index,key:p.key,need:p.qty+Math.min(12,c.works*2),paid:0,gift:0,age:0};
};
R.newGame=(seed=Date.now()>>>0)=>{
 const s={version:1,seed,rng:seed,turn:0,ap:2,serial:0,events:[],seasonEvents:[],pairs:{},routes:[],forces:[],rights:[],stage:0,path:null,won:false,
 renown:0,tradeVolume:0,crafted:0,expeditions:0,partners:{},history:[],gifts:[],reserve:false,weather:null,report:null};
 s.cities=R.sites.map((d,i)=>{
 const c={id:i,gold:i?100:85,pop:i?23:20,army:i===1?8:4,stock:R.values(d.initial),works:0,b:Object.fromEntries(Object.keys(R.buildings).map(b=>[b,0])),reason:'領内の備えを整えている',lastNet:R.values(),lastChange:null};
 c.b.house=1;c.b[['market','mine','mill','farm','loom'][i]]=1;
 if(i===1)c.b.forge=1;
 if(i){c.pop+=Math.floor(R.rand(s)*6);R.setProject(s,c,[0,1,0,2,4][i]);}
 return c;});
 for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)s.pairs[R.pair(a,b)]={trust:0,pact:false,war:0,truce:0,traffic:0};
 R.log(s,'civic','渡河領の領主に就任。五領を結ぶ大橋の敷地が定まった。');
 return s;
};
R.change=(c,k,n)=>{if(!Number.isInteger(n)||!Number.isFinite(n)||c.stock[k]+n<0)throw Error('在庫計算の不整合');c.stock[k]+=n;};
R.canPay=(c,g,w=0)=>c.gold>=g&&c.stock.wood>=w;
R.charge=(c,g,w=0)=>{c.gold-=g;R.change(c,'wood',-w)};
R.result=(ok,msg,extra={})=>({ok,msg,...extra});
R.fail=msg=>R.result(false,msg);
R.work=(s,fn)=>{if(s.ap<=0)return R.fail('今季の政務は終了。季節を進めると2手に戻ります。');let res=fn();if(res.ok)s.ap--;return res;};
R.name=i=>R.sites[i].name;
})();

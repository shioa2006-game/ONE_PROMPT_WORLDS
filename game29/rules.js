// 城下の開発・街道・勢力の推移。描画と時間経過から独立した規則。
(function(global){
'use strict';
const lords = {
  oda:['織田家','織田信長','#efb736'], tokugawa:['徳川家','徳川家康','#40cdb3'],
  mori:['毛利家','毛利輝元','#ca4351'], hojo:['北条家','北条氏直','#7a58c6'],
  uesugi:['上杉家','上杉景勝','#477ad7'], date:['伊達家','伊達輝宗','#246f83'],
  shimazu:['島津家','島津義久','#ac3759'], otomo:['大友家','大友宗麟','#62913f'],
  choso:['長宗我部家','長宗我部元親','#c36432'],
  ryukyu:['琉球王国','尚永王','#ed6d4c'], korea:['朝鮮','宣祖','#437dc6'],
  ming:['明','万暦帝','#b93343'], mongol:['モンゴル','トゥメン・ハーン','#7c59bc'],
  ayutthaya:['アユタヤ朝','マハータンマラーチャー','#b86632']
};
// 各城・都市の座標、初期守備（千人）、得意な産業、土地の風景
const japan = [
  ['安土',136.14,35.15,'oda',0,'market','琵琶湖を見下ろす信長の居城。楽市の賑わいが諸国の商人を呼ぶ。'],
  ['姫路',134.69,34.84,'oda',0,'camp','西国への足掛かり。秀吉はここから備中へと向かった。'],
  ['甲府',138.56,35.69,'oda',0,'farm','山々に囲まれた甲斐の盆地。武田氏の旧領が新たな支えとなる。'],
  ['浜松',137.73,34.72,'tokugawa',0,'camp','三河・遠江・駿河を領する盟友。東国へ通じる街道を守る。'],
  ['備中高松',133.82,34.7,'mori',9,'farm','水に囲まれた境目の城。秀吉のもとへ援軍が届けば、西国への道が開く。'],
  ['郡山',132.7,34.67,'mori',23,'camp','安芸吉田。幾重もの曲輪に守られた毛利の本拠。'],
  ['高嶺',131.46,34.18,'mori',17,'market','山口の町を見下ろす山城。海峡の先には九州が待つ。'],
  ['岡豊',133.65,33.61,'choso',15,'farm','土佐の穀倉地帯に立つ城。四国から豊後水道を渡る道がある。'],
  ['府内',131.61,33.24,'otomo',26,'market','南蛮の風が吹く豊後。異国の品と人が集まる。'],
  ['内城',130.55,31.61,'shimazu',42,'camp','桜島を望む薩摩の本拠。九州の南で島津の精鋭が待つ。'],
  ['魚津',137.4,36.8,'uesugi',12,'market','越中の前線。海沿いの道は上杉の本国へと続く。'],
  ['春日山',138.2,37.15,'uesugi',29,'farm','越後の堅城。雪解け水が麓の田を潤す。'],
  ['小田原',139.16,35.25,'hojo',32,'market','西から関東へ抜ける要地。海辺に豊かな城下町が広がる。'],
  ['河越',139.49,35.93,'hojo',21,'farm','武蔵の平野を押さえる要衝。街道は北の山々へと延びる。'],
  ['米沢',140.12,37.91,'date',38,'camp','奥羽の諸家が行方を見守る伊達の居城。']
];
const jpRoads='0-1 0-2 0-3 0-10 1-4 1-7 2-12 2-10 3-12 4-5 4-7 5-6 6-8 7-8 8-9 10-11 11-14 12-13 13-14';
const asia = [
  ['日本',135.7,35.2,'oda',0,'market','安土に諸国の富が集う。かつての城と町は今も国を支えている。'],
  ['首里',127.72,26.22,'ryukyu',18,'market','南の島々を結ぶ中継地。交易船は南海と大陸の両方に届く。'],
  ['漢城',126.98,37.56,'korea',65,'camp','漢江に面した王都。北へ向かう隊商の出発地でもある。'],
  ['釜山',129.06,35.15,'korea',32,'market','対馬海峡の向こう岸。海と陸の道がここで交わる。'],
  ['平壌',125.75,39.04,'korea',70,'farm','大同江沿いの古都。川をさかのぼれば北の大地は近い。'],
  ['遼陽',123.17,41.27,'ming',83,'camp','遼東を守る城郭。街道は西の山海関へ続く。'],
  ['察哈爾',119.2,44.6,'mongol',92,'camp','風に草がなびき、移動する天幕と馬の群れが地平を渡る。'],
  ['大漠',107.6,46.6,'mongol',108,'camp','草原に点々と泉が光る。駿馬を連れた隊商が東西を往来する。'],
  ['大同',113.3,40.08,'ming',124,'camp','長城の内側に並ぶ軍鎮。草原と中原を結ぶ北の門。'],
  ['北京',116.39,39.92,'ming',238,'camp','紫禁城の甍が幾重にも連なる明の都。周囲の都市から援軍が駆けつける。'],
  ['済南',117,36.66,'ming',132,'farm','山東の泉の都。北と南の街道がここで結ばれる。'],
  ['南京',118.8,32.06,'ming',178,'market','長江に守られた明の副都。江南の富と人がここに集まる。'],
  ['寧波',121.55,29.87,'ming',76,'market','東海を望む港町。海の商人が潮時を待つ。'],
  ['福州',119.3,26.08,'ming',79,'market','閩江の河口。琉球からの船を迎える門戸。'],
  ['広州',113.27,23.13,'ming',95,'market','珠江の水面を、積荷を満載した船が埋める。'],
  ['瓊州',110.34,20.03,'ming',55,'farm','南海に浮かぶ海南島。暖かな雨が田畑を潤す。'],
  ['アユタヤ',100.57,14.36,'ayutthaya',81,'market','運河で結ばれた王都。南海の香木が水辺の市に並ぶ。'],
  ['南寧',108.32,22.82,'ming',88,'farm','水路と山道を結ぶ町。西南の山間へ続く道がある。'],
  ['昆明',102.71,25.04,'ming',101,'farm','雲南の高原。湖の縁を通って馬と茶の隊商が往く。'],
  ['成都',104.07,30.65,'ming',125,'farm','山に抱かれた沃野。水路が都の隅々まで延びる。'],
  ['武昌',114.31,30.56,'ming',142,'market','長江中流の要。舟を連ねて江南と蜀をつなぐ。'],
  ['西安',108.94,34.27,'ming',148,'camp','関中の古都。城壁の外に西域からの荷が届く。'],
  ['開封',114.35,34.8,'ming',151,'farm','黄河と中原の麦畑。ここを押さえれば南北の両京が見える。'],
  ['ナコン',99.96,8.43,'ayutthaya',58,'market','ナコンシータンマラート。南の海を渡る船が停泊する交易港。']
];
const asiaRoads='0-1 0-3 0-12 1-13 1-15 1-16 2-3 2-4 2-10 4-5 5-6 5-9 6-7 6-8 7-8 8-9 8-21 9-10 9-22 10-11 10-22 11-12 11-20 11-22 12-13 13-14 13-20 14-15 14-17 14-20 15-16 15-17 15-23 16-17 16-23 17-18 18-19 19-20 19-21 20-22 21-22';
const voyages = [[],['0-1','0-3','0-12','1-13','1-15','1-16','2-10','14-15','15-16','15-17','15-23','16-23']];
voyages[0]=['1-7','4-7','6-8','7-8'];
const wares = {
  1:['珊瑚',180,0,0,2500], 2:['白磁',160,70,0,5200], 3:['木綿',105,60,0,3400],
  4:['人参',70,130,0,5400], 6:['駿馬',65,0,2400,7500], 7:['羊毛',105,0,1800,8000],
  16:['蘇木',205,100,0,6800], 23:['胡椒',245,0,0,4500]
};
const works = {market:'市',farm:'田畑',camp:'兵舎'};
const special = [9,11], goal=20;
function world(ch){
  const cell=ch===1?4:12;
  const road=(ch===1?jpRoads:asiaRoads).split(' ').map(k=>[...k.split('-').map(Number),voyages[ch-1].includes(k)]);
  const cities=(ch===1?japan:asia).map(([name,lon,lat,clan,def,good,desc],id)=>{
    const x=Math.round(lon*80/cell)*cell, y=Math.round(-lat*100/cell)*cell;
    return {id,name,x,y,clan,def:def*1000,good,desc,
      near:road.filter(r=>r[0]===id||r[1]===id).map(r=>r[0]===id?r[1]:r[0])};
  });
  return {cities,road,cell};
}
const maps=[null,world(1),world(2)];
const holdings=ch=>maps[ch].cities.map(c=>({status:c.clan==='oda'?'home':c.clan==='tokugawa'?'friend':'free',build:[],wear:0}));
function start(){
  return {ch:1,month:0,ap:2,g:245,f:240,n:21000,pos:0,land:holdings(1),built:0,levies:0,wins:0,policies:[],jp:null,end:false};
}
const home=(s,i)=>['home','friend','ally'].includes(s.land[i].status);
const count=s=>s.land.filter((_,i)=>home(s,i)).length;
const city=(s,i)=>maps[s.ch].cities[i];
const slots=(s,i)=>i===0&&s.ch===2?6:3;
const cities=s=>maps[s.ch].cities;
const date=s=>[1582+Math.floor((s.month+4)/12),(s.month+4)%12+1];
const done=s=>s.ch===1?count(s)===s.land.length:count(s)>=goal&&special.every(i=>home(s,i));
function build(s,i,k) {
  let good=city(s,i).good===k;
  const a=s.ch===1;
  const cost=a?{market:85,farm:65,camp:100}:{market:540,farm:390,camp:790};
  const gain=a?{market:36,farm:48,camp:1200}:{market:135,farm:180,camp:2400};
  return {k,g:cost[k],good,amount:Math.round(gain[k]*(good?1.5:1))};
}
function yieldAt(s,i){
  const l=s.land[i], a=s.ch===1, t=l.status;
  let g=0,f=0,n=0,b=0;
  if(t==='home'||t==='friend'){
    if(i===0&&!a) ({g,f,n}=s.jp.income);
    else {g=a?16:52; f=a?18:68;}
    for(const k of l.build){
      const v=build(s,i,k).amount;
      if(k==='market')g+=v;
      if(k==='farm')f+=v;
      if(k==='camp')n+=v;
    }
  }
  if(t==='trade'||t==='ally'){
    const w=wares[i];
    g=w[1]; f=w[2]; n=w[3]; b=t==='ally'?w[4]:0;
    if(s.policies.includes('convoy')) g=Math.round(g*1.5);
  }
  return {g,f,n,b};
}
function income(s){
  const total={g:0,f:0,n:s.ch===1?4000:5000,b:0};
  s.land.forEach((_,i)=>{const value=yieldAt(s,i); for(const k in total)total[k]+=value[k];});
  if(s.policies.includes('harvest'))total.f+=350;
  if(s.policies.includes('guard'))total.b+=20000;
  return total;
}
// 街道の最短経路。領内の再配置をまとめ、最後の一辺だけを戦場にする。
function path(s,to){
  const q=[[s.pos]], seen=new Set([s.pos]);
  for(let j=0;j<q.length;j++){
    const p=q[j],i=p[p.length-1];
    if(i===to)return p;
    for(const v of city(s,i).near){
      if(seen.has(v)||(!home(s,v)&&v!==to))continue;
      seen.add(v);q.push([...p,v]);
    }
  }
  return null;
}
const sea=(s,a,b)=>maps[s.ch].road.some(([i,j,ship])=>ship&&((i===a&&j===b)||(i===b&&j===a)));
// 明は接する街道のうち最も守備の薄い場所へ、三か月ごとに予備兵を移す。
// 転戦先を読んで別の道から回ることも、戦力で押し切ることもできる。
function respond(s){
  if(s.ch!==2||count(s)<4||s.month<s.until)return;
  const front=cities(s).filter(c=>c.clan==='ming'&&!home(s,c.id)&&c.near.some(j=>home(s,j)));
  front.sort((a,b)=>a.def-b.def);
  const dest=front.find(c=>c.id!==s.reserve)||front[0];
  if(!dest)return;
  s.reserve=dest.id;s.until=s.month+3;
}
function recruit(s,mass=false){
  const a=s.ch===1;
  const n=income(s).n;
  // 大軍の維持を募兵時にまとめて精算
  const g=a?65:365+Math.floor(s.n/10000)*36,f=a?25:230+Math.floor(s.n/10000)*22;
  if(mass&&!a)return {g:Math.ceil(g*2.6),f:Math.ceil(f*2.35),n:n*2};
  return {g,f,n};
}
function battle(s,i){
  const c=city(s,i),a=s.ch===1, p=path(s,i);
  const links=c.clan==='ming'?c.near.filter(j=>city(s,j).clan==='ming'&&!home(s,j)).length:0;
  const reserve=!a&&s.reserve===i?32000:0;
  const help=links*(special.includes(i)?23500:10500)+reserve;
  const def=Math.max(1000,c.def+help-s.land[i].wear);
  const support=income(s).b, power=s.n+support;
  const win=power>=def;
  const ship=p&&p.length>1&&sea(s,p[p.length-2],i);
  const r=Math.min(1,def/power);
  const loss=Math.min(s.n-1000,Math.ceil((win?def*(a?.06+.16*r:.085+.24*r):s.n*.18)*(s.policies.includes('aid')?.70:1)/100)*100);
  const wear=win?0:Math.floor(power*.45/100)*100;
  const f=(a?65:450)+(ship?(a?25:240):0)+Math.max(0,(p||[]).length-2)*(a?10:70)+Math.floor(s.n/10000)*(a?4:55);
  return {p,def,help,reserve,power,support,win,loss,wear,f,ship};
}
function deal(s,i){
  const c=city(s,i), w=wares[i];
  if(s.ch===1||!w)return null;
  return {name:w[0],g:w[1],f:w[2],n:w[3],b:w[4],fee:Math.round(340+c.def/200),pact:Math.round(450+c.def/125)};
}
const councils=[
  [4,'海を渡る風','最初の使節が安土へ。海を越えたばかりの国を、何で支えようか。',
    ['convoy','商船を護る','交易による金収入が常に1.5倍'],['harvest','水路を拓く','毎月の兵糧が350増える']],
  [10,'遠征の支度','街道は長く、故郷の山は遠い。誰を次の船に乗せるか。',
    ['aid','医師を招く','以後の戦で失う兵が30%減る'],['guard','精鋭を募る','すべての戦に援軍20,000']],
  [16,'両京への道','明の大路を行く使者が、安土に最後の裁可を求めた。',
    ['levy','諸国を集める','ただちに兵力が45,000増える'],['treasury','御蔵を開く','ただちに金・兵糧を各5,000得る']]
];
function council(s){const q=councils[s.policies.length];return s.ch===2&&q&&count(s)>=q[0]?q:null;}
function next(s){
  if(s.end||done(s)||council(s))return false;
  const z=income(s);s.month++;s.ap=2;s.g+=z.g;s.f+=z.f;respond(s);return true;
}
function order(s,type,i,k){
  if(s.end||done(s))return false;
  const q=council(s);
  if(q){
    if(type!=='policy'||!q.slice(3).some(x=>x[0]===k))return false;
    s.policies.push(k);
    if(k==='levy')s.n+=45000;
    if(k==='treasury'){s.g+=5000;s.f+=5000;}
    return true;
  }
  const l=s.land[i]; if(!l)return false;
  if(type==='move'&&home(s,i)&&path(s,i)){s.pos=i;return true;}
  if(!s.ap)return false;
  function pay(g,f=0){
    if(g>s.g||f>s.f)return false;
    s.ap--;s.g-=g;s.f-=f;return true;
  }
  if(type==='recruit'){
    const t=recruit(s,k==='mass');if(!pay(t.g,t.f))return false;
    s.n+=t.n;s.levies++;return true;
  }
  if(home(s,i)){
    if(type==='build'&&l.status==='home'&&l.build.length<slots(s,i)&&Object.hasOwn(works,k)&&pay(build(s,i,k).g)){
      l.build.push(k);s.built++;return true;
    }
  } else if(path(s,i)){
    const d=deal(s,i);
    if(type==='trade'&&d&&l.status==='free'&&pay(d.fee)){
      l.status='trade';return true;
    }
    if(type==='ally'&&d&&l.status==='trade'&&pay(d.pact)){
      l.status='ally';return true;
    }
    if(type==='attack'){
      const b=battle(s,i);if(!pay(0,b.f))return false;
      s.n-=b.loss;
      if(b.win){l.status='home';s.pos=i;s.wins++;}
      else l.wear+=b.wear;
      return true;
    }
  }
  return false;
}
function cross(s){
  if(s.ch!==1||!done(s))return false;
  s.jp={income:income(s),land:s.land,month:s.month,built:s.built,pos:s.pos,n:s.n};
  s.ch=2;s.land=holdings(2);s.pos=0;s.g+=800;s.f+=900;s.n+=25000;s.ap=2;
  return true;
}
global.Realm={start,home,count,city,cities,maps,slots,date,done,build,yieldAt,income,path,sea,recruit,battle,deal,council,order,cross,next,works,lords,goal,special};
})(globalThis);


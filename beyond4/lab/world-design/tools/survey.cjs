#!/usr/bin/env node
// 調査案と旧三案を独立したデータ空間で読み、資料24の出典キーと25・26の表を照合する。
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const docs=path.resolve(__dirname,'../../../docs');
const file=n=>path.join(docs,fs.readdirSync(docs).find(f=>f.startsWith(n+'_')));
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');
function load(research) {
  const ctx=vm.createContext({structuredClone});
  for(const k of ['world','world_map','derive','territory',...(research?['research','territory_1582']:[]),'review']) {
    vm.runInContext(read(path.resolve(__dirname,'../data/'+k+'.js')),ctx,{filename:k+'.js'});
  }
  return ctx.WORLD_DESIGN;
}
const old=load(false), W=load(true);
const oldMaps=old.variants.map(v=>old.review(v.id));
const M=oldMaps[1], d=W.review('R'), P=W.provinces;
const blank=new Set(old.provinces.filter((p,i)=>oldMaps.some(m=>m.blanks[i])).map(p=>p.id));
const refs=new Map([...read(file(24)).matchAll(/<a id="ref-([\w]+)"><\/a>\1\|[^|]+\|([^|]+)\|/g)].map(m=>[m[1],m[2]]));
const rows=read(path.join(__dirname,'survey.tsv')).trim().split('\n').filter(s=>!s.startsWith('#')).map(s=>s.split('\t'));
const checked=new Map();
for(const row of rows) {
  assert(row.length===8&&row.every(Boolean),row.join(' '));
  for(const k of row[0].split(' ')){
    assert(M.pIdx.has(k)&&!checked.has(k),k);
    checked.set(k,row);
    if(blank.has(k)) assert(row[0]===k,'旧空白は個別に記載 '+k);
  }
  for(const id of row[6].split(' ')) assert(refs.has(id),'典拠なし '+id);
}
assert.equal(checked.size,old.provinces.length);
assert.equal(blank.size,57);
const table=(head,rs)=>[head.split(' '),head.split(' ').map(()=>'---'),...rs].map(r=>'| '+r.join(' | ')+' |').join('\n');
const uniq=arr=>[...new Set(arr)].join('・');
const textOf=(m,i)=>m.blanks[i]?m.blanks[i].type+' '+m.blanks[i].initial:m.nById.get(m.owner[i]).label;
const source=ids=>ids.split(' ').map(k=>'['+k+' '+refs.get(k)+']('+path.basename(file(24))+'#ref-'+k+')').join(' ／ ');
function compare(isBlank) {
  return table('旧地域 旧分類・帰属（S／M／L） 当時の実態 主要拠点 特徴 旧図の問題 調査案の同名原区画 修正・維持の理由 出典と年代 確度',
    rows.filter(r=>blank.has(r[0].split(' ')[0])===isBlank).map(([ids,what,city,feat,gap,reason,ref,quality])=>{
      const keys=ids.split(' '), before=keys.map(k=>M.pIdx.get(k)), now=keys.map(k=>d.pIdx.get(k));
      assert(now.every(Number.isInteger));
      const oldNames=before.map(i=>old.provinces[i].name);
      const prev=oldMaps.map(m=>uniq(before.map(i=>textOf(m,i))));
      return [oldNames.join('、'),new Set(prev).size===1?prev[0]:prev.join(' ／ '),what,city,feat,gap,
        uniq(now.map(i=>d.control[i]?textOf(d,i)+'（'+d.control[i].name+'）':d.blanks[i].type+' '+P[i].name)),reason,source(ref),quality];
    }));
}
const nation=id=>d.nById.get(id).name;
const area=i=>W.areas[d.areaOfProv[i]].name;
const region=id=>W.regions.find(r=>r.id===id).name;
const oldCities=new Set(old.cities.map(c=>c.id));
const citiesOf=id=>d.cities.filter(c=>c.initial===id);
const mainTables={
  blank:()=>compare(true), colored:()=>compare(false),
  remainder:()=>table('区分 地域 初期状態 残す理由',P.flatMap((p,i)=>d.blanks[i]?[[p.landType,p.name,p.initial,p.reason]]:[])),
  variants:()=>table('配置 拠点 勢力 地方 支配エリア 港 通常 遠洋 非征服区画',
    [...oldMaps,d].map((a,i)=>[['旧簡潔','旧標準','旧詳細','調査案'][i],a.stats.cities,a.stats.nations,a.stats.areas,a.stats.units,a.stats.ports,
      a.routes.filter(r=>!r.global).length,a.routes.filter(r=>r.global).length,a.blanks.filter(Boolean).length])),
  units:()=>table('旧標準比 攻略拠点 初期所属 支配エリア（統合区画を含む） 地方 港 格 経緯度（東・北が正）',d.cities.map(c=>{
    const i=d.cityProv.get(c.id), oldId=W.replacements[c.id], prev=M.byCity.get(oldId||c.id);
    const delta=oldId?'置換・'+prev.name:!prev?oldCities.has(c.id)?'旧詳細から':'新設':prev.nation!==c.nation?'移管・'+M.nById.get(prev.nation).label:'継続';
    return [delta,c.name,nation(c.initial),P.filter((p,j)=>d.control[j]===c).map(p=>p.name).join('、'),area(i),c.port?'港':'—',' 城府都'[c.tier],c.lon+' / '+c.lat];
  })),
  countries:()=>table('旧標準比 国家・勢力 代表者（暫定） 本拠 都市数 国力7値 AI5値 通常 遠洋',d.nations.map(n=>{
    const a=W.reach(d,n.id);
    return [M.cityCount.has(n.id)?'継続':M.nById.has(n.id)?'旧詳細から':'新設',n.name,n.ruler,d.byCity.get(d.capital.get(n.id)).name,
      citiesOf(n.id).length,n.r.join(' '),W.strategy(n)[0].join(' '),a.routes.filter(r=>!r.global).length,a.routes.filter(r=>r.global).length];
  })),
  routes:()=>table('区間 名称 種類 航海段 月数（仮）',d.routes.map(r=>[W.endpoint(r.from)+' ↔ '.replace('↔',W.landings[r.to]?'→':'↔')+W.endpoint(r.to),r.name,W.laneNames[r.type],r.minNav,r.months])),
  additions:()=>table('地域 旧標準→調査 追加した勢力 追加した攻略拠点（置換を除く）',d.stats.byRegion.map(r=>{
    const here=c=>P[d.cityProv.get(c.id)].region===r.id;
    return [region(r.id),(M.stats.byRegion.find(x=>x.id===r.id)?.cities||0)+' → '+r.cities,
      d.nations.filter(n=>!M.cityCount.has(n.id)&&here(d.byCity.get(d.capital.get(n.id)))).map(n=>n.name).join('、')||'—',
      d.cities.filter(c=>here(c)&&W.changeFor(c.id)==='追加').map(c=>c.name).join('、')||'—'];
  })),
};
const used = new Set();
for(const n of [25,26]) {
  const src=read(file(n));
  const out=src.replace(/<!-- SURVEY:(\w+) -->[\s\S]*?<!-- \/SURVEY:\1 -->/g,(_,key)=>{
    used.add(key);
    return '<!-- SURVEY:'+key+' -->\n'+mainTables[key]()+'\n<!-- /SURVEY:'+key+' -->';
  });
  if(process.argv.includes('--write')) fs.writeFileSync(file(n),out);
  else assert(out===src,'再生成が必要 '+n);
}
assert.equal(used.size,Object.keys(mainTables).length);
console.log('典拠',refs.size,'旧原区画',checked.size,'うち旧空白',blank.size,'現行表',used.size,'件を照合');

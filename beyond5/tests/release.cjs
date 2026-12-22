// 配信前の検査も既存の node beyond5/tests/check.cjs から実行する。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,readdirSync}=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {plan}=require('../tools/release.cjs');
const read=file=>readFileSync(path.join(__dirname,'..',file),'utf8');
const html=read('index.html');
const {version}=JSON.parse(read('release.json'));

test('更新履歴、起動画面、配信情報、ギャラリーと資料の版が同期している',()=>{
 const result=plan();
 assert.deepEqual([...result.changes.keys()],[],'node beyond5/tools/release.cjs で版と照合値を同期してください');
 assert.equal(result.version,version);
 assert.ok(html.includes('data-version="'+version+'"'));
 assert.ok(read('../assets/js/beyond.js').includes("path: 'beyond5/index.html?v="+version+"'"));
 assert.ok(read('../beyond.html').includes('src="assets/js/beyond.js?beyond5='+version+'"'))
});

test('起動用のJSとCSSを全件列挙し、各URLの版と内容のSHA-256を検査する',()=>{
 const files=['js','css'].flatMap(dir=>readdirSync(path.join(__dirname,'..',dir),{recursive:true})
  .map(name=>dir+'/'+name.replaceAll('\\','/')))
  .filter(name=>/\.(?:css|js)$/.test(name)&&!name.startsWith('js/art/stock/'));
 const tags=[...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)\?v=([^"]+)" integrity="([^"]+)"/g)];
 assert.deepEqual(tags.map(m=>m[1]).sort(),files.sort());
 for(const [,file,v,hashes] of tags){
  assert.equal(v,version,file);
  const lf=read(file).replace(/\r\n/g,'\n');
  for(const content of [read(file),lf,lf.replace(/\n/g,'\r\n')]){
   const sha='sha256-'+createHash('sha256').update(content).digest('base64');
   assert.ok(hashes.split(' ').includes(sha),file+' の内容と照合値が異なります')
  }
 }
});

test('次版の一括更新をメモリ内で試し、再実行で追加変更が出ないことを確認する',()=>{
 const next=version.split('.');
 next[2]=String(Number(next[2])+1);
 const v=next.join('.');
 const staged=new Map();
 const source=file=>staged.get(file)??read(file);
 const bump=n=>'## 2030-01-02　正式開発版 v'+n+'「次の版」\n\n'+read('CHANGELOG.md');
 staged.set('CHANGELOG.md',bump(version));
 assert.throws(()=>plan(source),/大きい番号/);
 staged.set('CHANGELOG.md',bump(v));
 const {changes}=plan(source);
 for(const [file,text] of changes)staged.set(file,text);
 assert.equal(JSON.parse(source('release.json')).version,v);
 assert.ok(source('../assets/js/beyond.js').includes("path: 'beyond5/index.html?v="+v+"'"));
 assert.ok(source('../assets/js/beyond.js').includes("updatedDate: '2030-01-02'"));
 assert.ok(source('../beyond.html').includes('beyond.js?beyond5='+v));
 assert.ok(source('index.html').includes('次の版　v'+v+'</title>'));
 assert.ok(source('index.html').includes('v'+v+'「次の版」</small>'));
 for(const doc of ['00_開発方針','02_開発ロードマップ'])
  assert.ok(source('docs/'+doc+'.md').includes('正式開発版 v'+v+'「次の版」'));
 assert.ok(!source('index.html').includes('?v='+version+'"'));
 assert.equal(plan(source).changes.size,0)
});

test('版なしの参照、別内容のファイル、重複と管理外の読み込みを見逃さない',()=>{
 const check=text=>plan(file=>file==='index.html'?text:read(file));
 assert.ok(check(html.replace('play.js?v='+version,'play.js')).changes.has('index.html'));
 const changed=plan(file=>read(file)+(file==='js/ui/play.js'?'\n// 編集後\n':''));
 assert.ok(changed.changes.has('index.html'));
 assert.throws(()=>check(html.replace('</template>','<script src="js/ui/play.js"></script></template>')),/重複/);
 assert.throws(()=>check(html+'<script src="js/added.js"></script>'),/assets/)
});

// 実際の起動処理に小さなDOMを渡し、配信の切替中にゲームが始まらないことを検査する。
// 照合値の判定自体はブラウザが担当する。ここでは失敗時の error イベントを再現する。
async function start({query='',latest=version,bad,local=false}={}){
 const url=(local?'file:///game/':'https://example.invalid/game/')+'index.html'+query;
 const result={requests:[],checks:0},button={hidden:true},message={};
 const boot={remove(){result.ready=true},querySelector:key=>key==='button'?button:message};
 const children=[...html.matchAll(/<(script|link) (?:rel="stylesheet" )?(?:src|href)="([^"]+)" integrity="([^"]+)"/g)]
  .map(([,localName,path,integrity])=>({localName,integrity,getAttribute:()=>path}));
 const env={
  URL,AbortController,setTimeout,clearTimeout,console:{error(){}},
  location:{href:url,protocol:new URL(url).protocol,replace:u=>{result.redirect=String(u)}},
  history:{replaceState(){}},
  fetch:async(path,options)=>{
   result.checks++;result.policy=options.cache;
   return {ok:true,json:async()=>({version:latest})}
  },
  document:{
   documentElement:{dataset:{version},classList:{remove(){}}},
   getElementById:id=>id==='boot'?boot:{content:{children}},createElement:()=>({}),
   head:{append(el){
    const path=el.src||el.href;
    result.requests.push({path,integrity:el.integrity});
    if(bad&&path.includes(bad))return el.onerror();
    if(path.includes('play.js'))env.Play={};
    el.onload()
   }}
  }
 };
 const code=html.match(/<script>([\s\S]+?)<\/script>/)[1];
 await require('node:vm').runInNewContext(code,env);
 return {...result,button,message,started:!!env.Play}
}

test('配信時だけ新版を確認し、古い入口なら他の引数を保って新しいURLへ移る',async()=>{
 const local=await start({local:true});
 assert.ok(local.ready&&local.started);
 assert.equal(local.checks,0);
 const live=await start();
 assert.equal(live.policy,'no-store');
 assert.ok(live.ready&&live.started&&live.requests.every(r=>r.integrity));
 const latest=version.replace(/\d+$/,n=>String(Number(n)+10));
 const stale=await start({latest,query:'?test=1&v='+version+'#town'});
 assert.equal(stale.requests.length,0);
 assert.ok(stale.redirect.endsWith('?test=1&v='+latest+'#town'));
 const lag=await start({latest,query:'?v='+latest+'&lieveRetry=1'});
 assert.ok(!lag.started&&!lag.redirect&&!lag.button.hidden)
});

test('不一致の自動再取得は1回。CSSや操作ファイルが揃わなければ起動を保留する',async()=>{
 for(const bad of ['camp.css','play.js']){
  const first=await start({bad});
  assert.ok(!first.started&&first.redirect.includes('lieveRetry='));
  const query=new URL(first.redirect).search;
  const second=await start({query,bad});
  assert.ok(!second.started&&!second.ready&&!second.redirect&&!second.button.hidden);
  assert.ok(second.requests.every(r=>r.path.includes('&retry=')));
  const restored=await start({query});
  assert.ok(restored.ready&&restored.started)
 }
});

test('配信ファイルの改行混在は、起動時に照合で拒否される前に検出する',()=>{
 assert.throws(()=>plan(file=>file==='css/camp.css'?'a\nb\r\n':read(file)),/改行が混在/)
});

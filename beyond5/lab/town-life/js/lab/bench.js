/* ［性能を測る］。決まった街の決まった場面を自動で回り、結果を文章にまとめる。
   どのPCでもアドレスを開いて押すだけで測れる。結果は画面に出すだけで、どこにも送らない。 */
const Bench=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),{round:R,max}=Math,S=Scene.S;
 // 内蔵GPUのPC・標準設定での目標（PHASE_0C_PLAN.md 10章）。単位は ms。
 const GOAL={gap95:34,gap99:50,work95:20,stop:100,first:100,full:300,build:100,boot:3000};
 let on=false,why='',rows=[],ops=[],ready=0,result=null,total=1,gone=0;

 // ---- 進め方
 const rest=ms=>new Promise((ok,no)=>{const end=performance.now()+ms,step=()=>{if(why)no(new Error(why));else if(performance.now()>=end)ok();else setTimeout(step,Math.min(100,max(1,end-performance.now())))};step()});
 async function until(test,cap){const t=performance.now();while(!test()&&performance.now()-t<cap)await rest(60);return performance.now()-t}
 // 地面の塗り直しが終わり、1秒続けて残りがなくなるまで待つ。遅いPCで、塗り直しの途中を「落ち着いた状態」として測らないため。
 async function settled(name,cap=20000){
  const t=performance.now();let since=t;say(name+'：落ち着くのを待つ');
  while(performance.now()-since<1000&&performance.now()-t<cap){await rest(30);if(Scene.perf.late)since=performance.now()}
  await rest(500)
 }
 function say(name){gone++;$('benchStep').textContent=name;$('benchBar').style.width=100*gone/total+'%'}
 async function watch(name,ms,kind='steady',work){
  say(name);Probe.clear(1);if(work)await work();else await rest(ms);
  const r=Probe.summary();if(r.hidden)throw new Error('測定中に、画面が隠れました');
  rows.push({name,kind,...r});return r
 }
 function town(key){
  // 昼前の、いちばん人が出歩いている時刻から始める。夜の絵で測るときも、街の時計はそのまま進む。
  Lab.open(key,64,true,'bench',{hour:11.8,day:1,len:10,seed:1,auto:{council:true,sleep:true}});
  S.view=0;zoom(2);Lab.jump(26,29)
 }
 const zoom=z=>Scene.setScale(z==='fit'?'fit':z/(devicePixelRatio||1));
 async function turns(name,n){
  const l=(await watch(name,0,'moment',async()=>{for(let k=0;k<n;k++){Lab.turn(1);await rest(700)}})).acts['回転']||[];
  ops.push({name,first:Probe.mid(l,'first'),full:Probe.mid(l,'full'),goal:[GOAL.first,GOAL.full]})
 }
 async function builds(){
  const b=S.board;let seed=5;const rnd=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296);
  const l=(await watch('建てる・取り消す',0,'moment',async()=>{
   for(let n=0;n<10;n++){
    let o=null;for(let q=0;q<4000&&!o;q++){const c=b.shape(n&1?'cottage':'flower',R(S.cam.i-12+rnd()*24),R(S.cam.j-12+rnd()*24),n&3,0);if(!b.refuse(c))o=c}
    if(!o)continue;Probe.act('建築');b.edit('put',o);await rest(250);Probe.act('建築');b.undo();await rest(250)
   }})).acts['建築']||[];
  ops.push({name:'建てる・取り消す',first:Probe.mid(l,'first'),full:Probe.mid(l,'full'),goal:[GOAL.build,GOAL.build]})
 }

 async function run(){
  if(on)return;
  on=true;why='';rows=[];ops=[];result=null;gone=0;total=20;
  const keep=Lab.state();
  $('bench').hidden=false;$('benchRun').hidden=false;$('benchDone').hidden=true;document.body.classList.add('measuring');
  try{
   Lab.prepareState();
   // 作り置きがない、いちばん重い状態での回転。
   Art.reset();Lab.cold=true;town('port');await rest(500);await turns('視点の切り替え（作り置きなし）',3);
   // 街を開き直し、先回りの作り置きが動く状態にする。
   Art.reset();Lab.cold=false;const opened=performance.now();town('port');await rest(300);await watch('街を開いた直後',4000,'moment');
   say('作り置きを待つ');await until(()=>Lab.ready,15000);ready=Lab.ready?Lab.ready-opened:Infinity;
   await turns('視点の切り替え（作り置きあり）',4);
   await watch('2倍・昼',8000);
   Lab.setSpeed(2);await watch('2倍・昼・時間は2倍速',6000);Lab.setSpeed(1);
   await watch('2倍・昼・地図を動かす',0,'steady',async()=>{for(const v of [[620,0],[0,310],[-620,0],[0,-310]]){Lab.glide=v;await rest(1500)}Lab.glide=null});
   Lab.jump(26,29);await settled('建てる・取り消す');await builds();
   await watch('日没（昼→夕暮れ→夜）',0,'moment',async()=>{
    // 街の時計で日が沈むところを、変わる約9秒前から見る。ふだんと同じく、次の色の先回りが働く。
    Lab.setTime('');for(const h of [16.5,19]){Lab.town.until(Clock.at(Lab.town.day,h)-Lab.town.stride*90);await rest(12000)}Lab.setTime('night')});
   await settled('2倍・夜');await watch('2倍・夜',8000);
   zoom('fit');await settled('全体・夜');await watch('全体・夜',8000);
   Lab.setTime('noon');await settled('全体・昼');await watch('全体・昼',8000);
   town('heavy');await settled('高負荷の街');await until(()=>Lab.ready,8000);await watch('高負荷の街 2倍・昼',6000);
   Lab.setTime('night');zoom('fit');await settled('高負荷の街');await watch('高負荷の街 全体・夜',8000);
   result={at:new Date(),env:await environment(),rows,ops,ready,boot:Probe.boot};
   result.marks=judge(result);result.text=text(result);report(result)
  }catch(e){why=why||e.message;failed(why)}
  Lab.glide=null;Lab.cold=false;Lab.setSpeed(1);Lab.restore(keep);
  on=false;document.body.classList.remove('measuring');return result
 }

 // ---- このPCについて。型番はブラウザから分からないので、書き足してもらう。
 async function environment(){
  const n=navigator,b=n.userAgentData?.brands?.filter(e=>!/Not/.test(e.brand)).map(e=>e.brand.replace('Microsoft ','')+' '+e.version).filter((e,k,l)=>l.length<2||!e.startsWith('Chromium')).join(' ')||n.userAgent.match(/(Firefox|Version|Chrome)\/[\d.]+/)?.[0]||'不明';
  let gpu='不明',power='不明';
  try{const g=document.createElement('canvas').getContext('webgl'),e=g?.getExtension('WEBGL_debug_renderer_info');gpu=g?String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)):'使えません';g?.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}
  try{const p=await n.getBattery?.();if(p)power=p.charging?'電源につないでいる':'電池で動いている'}catch(e){}
  const light=rows.reduce((a,e)=>e.kind==='steady'&&e.gap.p50<a?e.gap.p50:a,99);
  return {browser:b,cores:n.hardwareConcurrency||0,memory:n.deviceMemory||0,gpu,power,screen:[screen.width,screen.height],dpr:devicePixelRatio||1,view:[innerWidth,innerHeight],hz:light<99?R(1000/light):0,soft:/SwiftShader|Basic Render|llvmpipe/i.test(gpu)}
 }

 // ---- 目標との比べ方。画面の更新は約16.7msきざみで、3回分は50.1msのように出る。1ms未満の差では不合格にしない。
 function judge(r){
  const l=[],add=(name,value,goal,unit='ms')=>l.push({name,value,goal,unit,ok:R(value)<=goal});
  for(const e of r.rows){
   if(e.kind==='steady'){add(e.name+'　コマ間隔 95%',e.gap.p95,GOAL.gap95);add(e.name+'　コマ間隔 99%',e.gap.p99,GOAL.gap99);add(e.name+'　1コマ全体 95%',e.work.p95,GOAL.work95)}
   else if(!/視点/.test(e.name))add(e.name+'　一番長い停止',e.gap.max,GOAL.stop)
  }
  for(const e of r.ops)if(e.first){add(e.name+'　最初の変化（最大）',e.first.max,e.goal[0]);add(e.name+'　描き終わり（最大）',e.full.max,e.goal[1])}
  add('起動してから最初の絵まで',r.boot,GOAL.boot);
  return l
 }
 const f0=x=>x.toFixed(0),f1=x=>x.toFixed(1);
 const nameOf=k=>{const s=Scenes.of[k];return `${s.name}（住民${s.folk}・来訪者${s.guests}・建物${s.houses}・足した飾り${s.deco}）`};
 function text(r){
  const e=r.env,bad=r.marks.filter(m=>!m.ok),d=r.at,two=n=>String(n).padStart(2,'0'),o=[];
  o.push('LITTLE LIEVE 性能の測定（Phase 0-C 第2.5段階・測り方 2）',`日時：${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`,
   'PCの型番・CPU：（書き足してください）',`ブラウザ：${e.browser}　論理コア：${e.cores||'不明'}　メモリ：${e.memory?e.memory+'GB以上':'不明'}　電源：${e.power}`,
   `GPU：${e.gpu}${e.soft?'　※GPUを使わない描画です':''}`,`画面：${e.screen.join('×')}　表示の拡大率：${R(e.dpr*100)}%　街の表示：${e.view.join('×')}　更新：約${e.hz}回/秒`,
   '街：'+nameOf('port')+'、'+nameOf('heavy')+'、64×64','',
   `結果：${r.marks.length}項目のうち${r.marks.length-bad.length}項目が、内蔵GPUのPCの目標に届いています`,'','■ 場面ごとの動き（単位 ms）','場面／fps／コマ間隔 95%・99%・最大／1コマ全体 平均・95%・最大／34ms超のコマ');
  o.push('（「2倍・昼」は拡大率が2倍。住民の計算は1秒10歩、時間を2倍速にすると20歩）');
  for(const s of r.rows)if(!/視点/.test(s.name))o.push(`${s.name}／${f0(s.fps)}／${f0(s.gap.p95)}・${f0(s.gap.p99)}・${f0(s.gap.max)}／${f1(s.work.mean)}・${f1(s.work.p95)}・${f1(s.work.max)}／${s.over34}（全${s.frames}）`);
  o.push('','■ 操作への反応（単位 ms）','操作／最初の変化 中央・最大／描き終わり 中央・最大');
  for(const s of r.ops)if(s.first)o.push(`${s.name}／${f0(s.first.mid)}・${f0(s.first.max)}／${f0(s.full.mid)}・${f0(s.full.max)}`);
  o.push(`街の時計の遅れ（2倍速）／${((r.rows.find(s=>/2倍速/.test(s.name))?.lag||0)*100).toFixed(2)}%`,`起動してから最初の絵まで／${f0(r.boot)}`,`先回りの作り置きが終わるまで／${r.ready<Infinity?f0(r.ready):'終わらず'}`,'','■ 1コマの内訳（平均 ms）','場面／'+Probe.PARTS.join('・'));
  for(const s of r.rows)if(s.kind==='steady')o.push(s.name+'／'+Object.values(s.parts).map(x=>x.toFixed(2)).join('・'));
  const w=r.rows.flatMap(s=>s.worst.map(x=>({...x,scene:s.name}))).sort((a,b)=>b.gap-a.gap).slice(0,8);
  o.push('','■ 長く止まったコマ（34ms超、上位8つ）','場面／止まった長さ／うち、プログラムの処理（主な内訳）',...(w.length?w.map(x=>`${x.scene}／${f0(x.gap)}ms／${f0(x.work)}ms（${x.part} ${f0(x.share)}ms）${x.work<x.gap/2?'　残りはブラウザ側の時間':''}`):['なし']));
  o.push('','■ 目標に届かなかった項目',...(bad.length?bad.map(m=>`${m.name}／${f0(m.value)}ms（目標 ${m.goal}ms以内）`):['なし']));
  return o.join('\n')
 }
 function report(r){
  const bad=r.marks.filter(m=>!m.ok),row=(cells,tag='td')=>{const t=document.createElement('tr');for(const c of cells){const e=document.createElement(tag);e.textContent=c;t.append(e)}return t};
  $('benchRun').hidden=true;$('benchDone').hidden=false;$('benchTitle').textContent=`${r.marks.length}項目のうち${r.marks.length-bad.length}項目が目標に届きました`;
  $('benchNote').textContent=`目標は、内蔵GPUのPCを想定した値です。${r.env.soft?'このブラウザはGPUを使っていません。':''}${r.env.power==='電池で動いている'?'電池で動いているため、遅く出ている可能性があります。':''}`;
  const t=$('benchTable');t.innerHTML='';t.append(row(['測ったこと','結果','目標',''],'th'));
  for(const m of [...bad,...r.marks.filter(m=>m.ok)]){const e=row([m.name,f0(m.value)+' ms',m.goal+' ms以内',m.ok?'○':'×']);e.className=m.ok?'':'bad';t.append(e)}
  t.parentElement.scrollTop=0;$('benchText').value=r.text;$('benchCopy').hidden=false;$('benchCopy').focus()
 }
 function failed(s){$('benchRun').hidden=true;$('benchDone').hidden=false;$('benchTitle').textContent='測定を途中でやめました';$('benchNote').textContent=s+'。もう一度測るときは、終わるまでこの画面を表示したままにしてください。';$('benchTable').innerHTML='';$('benchText').value='';$('benchCopy').hidden=true}
 async function copy(){
  const e=$('benchText');let ok=false;
  try{await navigator.clipboard.writeText(e.value);ok=true}catch(x){e.focus();e.select();try{ok=document.execCommand('copy')}catch(y){}}
  $('benchCopy').textContent=ok?'コピーしました':'下の文章を選んでコピーしてください';setTimeout(()=>$('benchCopy').textContent='結果をコピー',2500)
 }
 const quit=s=>{if(on)why=s};
 $('measure').addEventListener('click',run);$('benchStop').addEventListener('click',()=>quit('中止しました'));$('benchCopy').addEventListener('click',copy);$('benchClose').addEventListener('click',()=>{$('bench').hidden=true});
 addEventListener('keydown',e=>{if($('bench').hidden)return;if(e.key==='Escape'){if(on)quit('中止しました');else $('bench').hidden=true}if(on||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)quit('測定中に、画面が隠れました')});
 addEventListener('resize',()=>quit('測定中に、画面の大きさが変わりました'));
 if(new URLSearchParams(location.search).has('bench'))setTimeout(run,600);
 return {run,GOAL,get on(){return on},get result(){return result}}
})();

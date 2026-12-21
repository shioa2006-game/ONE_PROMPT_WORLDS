// 1回の計測では1方式だけを表示。rAFの実間隔と描画命令の所要時間を別々に保存。
window.Bench=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const modal=$('bench'),sample=$('sample'),g=sample.getContext('2d',{alpha:false});
  const raf=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())));
  let running=false,stop=false,result=null;
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const round=x=>Math.round(x*100)/100;
  function summary(a){
    if(!a.length)return null;
    const b=a.slice().sort((x,y)=>x-y),p=n=>round(b[Math.ceil(n*b.length)-1]);
    return {n:a.length,fps:round(1000/mean(b)),median:p(.5),p95:p(.95),p99:p(.99),worst:p(1),over50:b.filter(x=>x>50).length};
  }
  function env(){
    const gl=document.createElement('canvas').getContext('webgl');
    const ext=gl?.getExtension('WEBGL_debug_renderer_info');
    const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    const entries=performance.getEntriesByType('resource').filter(a=>['link','script'].includes(a.initiatorType));
    return {browser:navigator.userAgent,os:navigator.platform,threads:navigator.hardwareConcurrency,
      gpu:renderer,softwareHint:/swiftshader|llvmpipe|warp|basic render/i.test(renderer||''),canvasAcceleration:'不明',
      dimensions:[sample.width,sample.height],viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,seed:Azuchi.seed,
      pageStartToDrawMs:Lab.first,initialMode:new URLSearchParams(location.search).get('mode')||'A',
      decodedResourceBytes:entries.reduce((n,e)=>n+e.decodedBodySize,0)||null,protocol:location.protocol};
  }
  const paths={
    still:['静止',()=>({})],
    pan:['連続移動',u=>({x:1+3*Math.sin(u*2*Math.PI),y:1+4*Math.sin(u*Math.PI)})],
    zoom:['連続拡縮',u=>({scale:1.6+.58*Math.cos(u*Math.PI*2)})],
    rotate:['回転',(u,i)=>({a:u*2*Math.PI,q:Math.floor(i/15)%4})],
    march:['行軍',u=>({time:7+10*u,x:1.5,y:6,lift:20})],
    dense:['大都市',u=>({time:7+2*u,x:3.7,y:2.9,scale:1.13,lift:29})],
    stress:['過負荷',u=>({time:7+2*u,x:3.7,y:2.9,scale:1.13,lift:29,stress:true})],
    levels:['世界往復',u=>{
      const zoom=1.26*(1+Math.cos(2*Math.PI*u));
      return {zoom,scale:1.05*2**(zoom-2),time:7+2*u};
    }],
    load:['区画追加',u=>({x:1+14*u,y:1-15*u})],
    add:['蔵を追加',u=>({x:4,y:-2,lift:40,built:u>.1})]
  };
  function paint(mode,params){
    const a=performance.now();Render.reset();
    const state={x:1,y:1,stage:3,armies:true,px:0,py:0,a:0,q:0,lift:70,zoom:2.52,scale:1.5,time:7,...params};
    Render.paint(g,mode,state,1280,800);
    const cost=performance.now()-a;
    const {build,other,land,chunks,generated}=Render.stats;
    return {draw:round(cost),build:round(build),other:round(other),land:round(land),generated,chunks:chunks.map(round)};
  }
  function sizes(){
    return {...Render.memory(),heap:performance.memory?.usedJSHeapSize||null};
  }
  function check(){
    if(stop||document.hidden)throw new Error('計測を中止しました。タブを表示した状態で再実行できます。');
  }
  async function trial(mode,repeat){
    check();Render.clear();
    await raf();const start=await raf();
    const cold=paint(mode,{}),after=await raf(),first=sizes();
    const warm=paint(mode,{});await raf();
    const row={mode,repeat,cold,firstFrameMs:round(after-start),first,warm,cases:{}};
    for(const [id,[title,path]] of Object.entries(paths)){
      if(mode==='B'&&id==='rotate'){row.cases[id]=null;continue}
      $('progress').textContent=(repeat+1)+' / 2 周　'+mode+'　'+title+'　·　単独表示で計測中';
      // 区画の追加だけは未生成の範囲を必ず通るよう一度地表を空にする。
      if(id==='load')Land.clear();
      paint(mode,path(0,0));await raf();
      let last=await raf();
      const frames=[];
      for(let i=0;i<60;i++){
        check();
        const f=paint(mode,path((i+1)/60,i+1));
        const now=await raf();
        f.dt=round(now-last);last=now;frames.push(f);
      }
      row.cases[id]={summary:summary(frames.map(f=>f.dt)),memory:sizes(),frames};
    }
    return row;
  }
  function table(){
    let html='<table><thead><tr><th>方式</th><th>条件</th><th>FPS</th><th>中央</th><th>p95</th><th>p99</th><th>最悪</th><th>超過</th></tr></thead><tbody>';
    for(const [id,[title]] of Object.entries(paths)){
      for(const mode of 'ABC'){
        const fs=result.runs.filter(r=>r.mode===mode).flatMap(r=>r.cases[id]?.frames||[]);
        const s=summary(fs.map(f=>f.dt));
        html+='<tr><td>'+mode+'</td><td>'+title+'</td>'+(s?[s.fps,s.median,s.p95,s.p99,s.worst,s.over50].map(n=>'<td>'+n+'</td>').join(''):'<td colspan="6">対象外</td>')+'</tr>';
      }
    }
    $('results').innerHTML=html+'</tbody></table>';
    $('progress').textContent='2周分を集計。時間は ms、超過は 50 ms 超の回数。詳細は JSON に収録。';
    sample.hidden=true;$('save').hidden=false;$('cancel').textContent='閉じる';
  }
  async function run(){
    if(running)return;
    Lab.stop();running=true;stop=false;
    $('results').replaceChildren();sample.hidden=false;$('cancel').textContent='中止';$('save').hidden=true;
    $('progress').textContent='計測を準備中';modal.showModal();
    const data={recordedAt:new Date().toISOString(),environment:env(),runs:[]};
    try{
      for(let i=0;i<2;i++)for(const mode of i?'CBA':'ABC')data.runs.push(await trial(mode,i));
      result=data;table();$('showResult').hidden=false;
    }catch(e){
      $('progress').textContent=e.message;
      sample.hidden=true;$('cancel').textContent='閉じる';
      if(!stop)console.error(e);
    }finally{
      running=false;Render.clear();
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop=true});
  $('benchBtn').onclick=run;
  $('showResult').onclick=()=>{table();modal.showModal()};
  $('cancel').onclick=()=>running?stop=true:modal.close();
  modal.oncancel=e=>{if(running){e.preventDefault();stop=true}};
  modal.onclose=()=>Lab.start();
  $('save').onclick=()=>Lab.download(new Blob([JSON.stringify(result)],{type:'application/json'}),'azuchi-benchmark.json');
  return {run,get result(){return result},get running(){return running}};
})();

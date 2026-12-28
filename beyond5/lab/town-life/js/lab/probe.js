/* 性能の計測。1コマの始まりから、作り置きを含む終わりまでを測る。
   値は 0.1ms きざみの度数で持つ。何時間測っても記録そのものは増えず、メモリの試験の邪魔をしない。 */
const Probe=(()=>{
 'use strict';
 const {min,max,floor:F,round:R}=Math,now=()=>performance.now();
 const PARTS=['住民','地面','重なり順','物','人','灯りほか','作り置き','画面の欄'],TOP=3000;
 const f1=x=>x.toFixed(1),mb=b=>(b/1048576).toFixed(0)+' MB';

 // ---- 度数で持つ分布
 class Tally{
  constructor(){this.bin=new Uint32Array(TOP*10+1);this.clear()}
  clear(){this.bin.fill(0);this.n=0;this.sum=0;this.max=0}
  add(ms){this.bin[min(TOP*10,max(0,R(ms*10)))]++;this.n++;this.sum+=ms;if(ms>this.max)this.max=ms}
  at(p){if(!this.n)return 0;let need=min(this.n,F(this.n*p)+1);for(let k=0;k<this.bin.length;k++)if((need-=this.bin[k])<=0)return k/10;return this.max}
  over(ms){let s=0;for(let k=R(ms*10)+1;k<this.bin.length;k++)s+=this.bin[k];return s}
  get sum4(){return {mean:this.n?this.sum/this.n:0,p50:this.at(.5),p95:this.at(.95),p99:this.at(.99),max:this.max}}
 }

 // ---- 1コマの記録
 const N=300,ringGap=new Float32Array(N),ringWork=new Float32Array(N),part=new Float64Array(PARTS.length);
 const all={gap:new Tally(),work:new Tally(),parts:new Float64Array(PARTS.length)};
 let count=0,last=0,t0=0,mark=0,skip=0,hidden=false,lag=0,due=0,worst=[],before=null,acts={},long=[],boot=0,slow=0;
 function clear(k=0){all.gap.clear();all.work.clear();all.parts.fill(0);worst=[];acts={};long=[];lag=due=slow=0;hidden=document.hidden;last=0;before=null;skip=k;count=0}
 // コマの始まり。step は、このコマで街の時計が進んだ量（ms）。
 function open(at,step){
  t0=mark=now();part.fill(0);
  if(last&&!skip){
   const gap=at-last;all.gap.add(gap);ringGap[count%N]=gap;if(step!==null){due+=gap}
   // 間隔が開いたのは、直前のコマのせい。work がその処理時間で、gap との差はプログラムの外（絵をGPUへ送る、画面を組み立てるなど）。
   if(gap>34&&before){worst.push({gap,...before});worst.sort((a,b)=>b.gap-a.gap);worst.length=min(5,worst.length)}
  }
  open.kept=!!last&&!skip;last=at
 }
 // 遅いPCで、街の時計を遅らせた量（ms）。
 const late=ms=>{slow+=ms};
 // 前の区切りからここまでを、名前の付いた仕事の時間として足す。
 function lap(k){const t=now();part[k]+=t-mark;mark=t}
 // 描画の内訳は、描画の側が記録した値を受け取る。
 function drawn(p){part[1]=p.ground;part[2]=p.order;part[3]=p.things;part[4]=p.folk;part[5]=p.rest;mark=now()}
 function close(done){
  const ms=now()-t0;
  settle(done);
  if(skip>0){skip--;return ms}
  if(!open.kept)return ms;
  all.work.add(ms);ringWork[count%N]=ms;count++;for(let k=0;k<part.length;k++)all.parts[k]+=part[k];
  let k=0;for(let m=1;m<part.length;m++)if(part[m]>part[k])k=m;
  before={work:ms,part:PARTS[k],share:part[k]};
  return ms
 }

 // ---- 操作から画面まで。操作が起きた時刻から、その結果を描いたコマが画面へ渡るまでを測る。
 // first は最初に絵が変わるまで、full は描き残しがなくなるまで。
 let waiting=[],posted=[];const wire=new MessageChannel();
 wire.port1.onmessage=()=>{const t=now();if(!boot)boot=t;for(const [a,k] of posted){a[k]=t-a.t;if(k==='full')(acts[a.kind]??=[]).push(a)}posted=[]};
 function act(kind){const e=window.event;waiting.push({kind,t:e?.isTrusted&&e.timeStamp||now()})}
 function settle(done){
  for(const a of waiting){if(!a.seen){a.seen=true;posted.push([a,'first'])}if(done)posted.push([a,'full'])}
  if(done)waiting=[];
  if(posted.length||!boot)wire.port2.postMessage(0)
 }

 // ---- ブラウザ自身が記録する「長いコマ」。Chrome と Edge だけで使える。描画の外の処理も含む。
 const canLong=!!window.PerformanceObserver?.supportedEntryTypes?.includes('long-animation-frame');
 if(canLong)new PerformanceObserver(l=>{for(const e of l.getEntries()){long.push(R(e.duration));if(long.length>500)long.shift()}}).observe({type:'long-animation-frame'});
 document.addEventListener('visibilitychange',()=>{hidden=true;last=0});

 function summary(){
  const g=all.gap,w=all.work;if(!w.n)return null;
  const parts={};PARTS.forEach((n,k)=>parts[n]=all.parts[k]/w.n);
  return {frames:g.n,fps:g.n?1000*g.n/g.sum:0,gap:g.sum4,work:w.sum4,over34:g.over(34),over50:g.over(50),parts,lag:due?slow/due:0,worst:worst.slice(),long:canLong?{n:long.length,max:max(0,...long)}:null,acts,hidden}
 }
 const memory=()=>({js:performance.memory?.usedJSHeapSize||0,art:Art.bytes,ground:Ground.bytes,kinds:Art.kinds,chunks:Ground.chunks});
 const mid=(l,k)=>{const a=l.map(e=>e[k]).sort((x,y)=>x-y);return a.length?{mid:a[a.length>>1],max:a.at(-1)}:null};

 // ---- 画面の性能欄。直近300コマを表示する。
 let shown=0,graph,box;
 function show(t){
  if(t-shown<250)return;shown=t;
  graph??=document.getElementById('graph').getContext('2d');box??=document.getElementById('numbers');
  const k=min(count,N);if(!k)return;
  const sort=a=>[...a.subarray(0,k)].sort((x,y)=>x-y),g=sort(ringGap),w=sort(ringWork),at=(a,p)=>a[min(k-1,F(k*p))],mean=a=>a.reduce((x,y)=>x+y)/k;
  const S=Scene.S,b=S.board,p=Scene.perf,m=memory(),said=kind=>{const l=acts[kind],a=l&&mid(l,'first'),c=l&&mid(l,'full');return a?f1(a.mid)+' / '+f1(c.mid)+' / '+f1(c.max):'—'};
  const rows=[
   ['FPS',f1(1000/mean(g))],['間隔 平均/95%/最大',f1(mean(g))+' / '+f1(at(g,.95))+' / '+f1(g[k-1])],
   ['1コマ全体 平均/95%/最大',f1(mean(w))+' / '+f1(at(w,.95))+' / '+f1(w[k-1])],
   ...PARTS.map((n,q)=>['　'+n,f1(all.parts[q]/max(1,all.work.n))]),
   ['回転 反応/完了/最大',said('回転')],['建築 反応/完了/最大',said('建築')],
   ['街',b.size+'×'+b.size+'・主要な建物 '+Towns.count(b)],['物（画面内）',b.objects.size+'（'+p.objects+'）'],
   ['人（画面内）',Crowd.list.length+'（'+p.people+'）'],
   ['絵 / 地面の保管',mb(m.art)+' / '+mb(m.ground)]];
  if(m.js)rows.push(['JS のメモリ',mb(m.js)]);
  box.innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  const c=graph;c.clearRect(0,0,240,44);c.fillStyle='#ffd88740';for(const ms of [16.7,33.3])c.fillRect(0,44-ms,240,1);
  for(let x=0;x<240;x++){const q=count-240+x;if(q<0)continue;const v=ringGap[q%N];c.fillStyle=v>34?'#ff7a5c':v>18?'#ffd05c':'#7fe0a0';c.fillRect(x,44-min(44,v),1,min(44,v));c.fillStyle='#ffffffb0';c.fillRect(x,44-min(44,ringWork[q%N]),1,1)}
 }
 return {PARTS,open,late,lap,drawn,close,act,clear,summary,memory,mid,show,canLong,get boot(){return boot},get idle(){return !waiting.length&&!posted.length}}
})();

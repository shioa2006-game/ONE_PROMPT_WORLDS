/* 性能の計測。平均の FPS だけでなく、フレーム間隔のばらつき（95%点・最大）と、回転一回にかかった時間も残す。 */
const Perf=(()=>{
 'use strict';
 const N=300,gap=new Float32Array(N),work=new Float32Array(N);let n=0,last=0,shown=0,skip=0,graph,box;
 const turns={first:[],again:[],last:0};
 const sum=a=>{let s=0;for(const e of a)s+=e;return s};
 function frame(now,ms){
  // 街を開いた直後の作り置きは、ふだんの動きの記録に混ぜない。
  if(skip>0){skip--;last=now;return}
  if(last){gap[n%N]=now-last;work[n%N]=ms;n++}
  last=now
 }
 function summary(){
  const k=Math.min(n,N);if(!k)return null;
  const g=[...gap.subarray(0,k)].sort((a,b)=>a-b),w=[...work.subarray(0,k)].sort((a,b)=>a-b),at=(a,p)=>a[Math.min(k-1,Math.floor(k*p))];
  return {fps:1000*k/sum(g),low:1000/at(g,.99),gap:sum(g)/k,gap95:at(g,.95),gapMax:g[k-1],work:sum(w)/k,work95:at(w,.95),workMax:w[k-1],frames:k}
 }
 const clear=(k=12)=>{n=0;last=0;skip=k};
 // 回した直後の一枚にかかった時間。区画や絵を新しく作ったかどうかで分ける。
 function turned(ms,made){turns.last=ms;const l=made?turns.first:turns.again;l.push(ms);if(l.length>200)l.shift()}
 const f1=x=>x.toFixed(1),mb=b=>(b/1048576).toFixed(1)+' MB';
 function show(now){
  if(now-shown<250)return;shown=now;
  graph??=document.getElementById('graph').getContext('2d');box??=document.getElementById('numbers');
  const s=summary();if(!s)return;
  const S=Scene.S,b=S.board,p=Scene.perf,mean=a=>a.length?f1(sum(a)/a.length)+' ms':'—';
  const people=Folk.list.filter(f=>!f.cart).length;
  const rows=[
   ['FPS（下位1%）',f1(s.fps)+'（'+f1(s.low)+'）'],['間隔 平均/95%/最大',f1(s.gap)+' / '+f1(s.gap95)+' / '+f1(s.gapMax)],
   ['処理 平均/95%',f1(s.work)+' / '+f1(s.work95)+' ms'],['描画（うち地面）',f1(p.draw)+'（'+f1(p.ground)+'）ms'],['住民の計算',f1(Folk.perf.ms)+' ms'],
   ['マップ',b.size+'×'+b.size],['主要な建物',Towns.count(b)+' 棟'],['置いてある物',b.objects.size+'（画面内 '+p.objects+'）'],
   ['住民',people+' 人（画面内 '+p.people+'）'],['カメラ',['基本','右90°','180°','左90°'][S.view]],['倍率',S.cam.scale.toFixed(2)+' 倍'],
   ['回転 初回/再訪',mean(turns.first)+' / '+mean(turns.again)],
   ['絵の保管',Art.kinds+' 種 '+mb(Art.bytes)],['地面の保管',Ground.chunks+' 区画 '+mb(Ground.bytes)],
   ['経路の場',b.fields.size+' 枚（'+(Board.stats.fields?(Board.stats.ms/Board.stats.fields).toFixed(2):'0')+' ms/枚）']];
  if(performance.memory)rows.push(['JS のメモリ',mb(performance.memory.usedJSHeapSize)]);
  box.innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  const g=graph;g.clearRect(0,0,240,44);
  g.fillStyle='#ffd88740';for(const ms of [16.7,33.3])g.fillRect(0,44-ms,240,1);
  for(let x=0;x<240;x++){const k=n-240+x;if(k<0)continue;const v=gap[k%N];g.fillStyle=v>34?'#ff7a5c':v>18?'#ffd05c':'#7fe0a0';g.fillRect(x,44-Math.min(44,v),1,Math.min(44,v));g.fillStyle='#ffffffb0';g.fillRect(x,44-Math.min(44,work[k%N]),1,1)}
 }
 return {frame,summary,clear,turned,turns,show}
})();

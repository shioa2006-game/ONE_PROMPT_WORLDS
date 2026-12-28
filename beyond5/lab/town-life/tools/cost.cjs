/* 街の計算にかかる時間の内訳（画面なし）。
     node tools/cost.cjs            全部の街（約15秒）。ほかの重い処理と同時に動かさないこと
     node tools/cost.cjs port       港町だけ
   値はこのPCの Node.js でのもの。ブラウザやほかのPCでの値ではない。
   「一歩」は、1倍速なら毎秒10回、2倍速なら毎秒20回。
   内訳は、計測を差し込んだ別の回で取る（差し込みの分だけ遅くなるので、合計は素の値と一致しない）。 */
const {Town,Clock,Folk,Board,Places,Scenes,Council,Guests,Homes}=require('./simload.cjs');
const now=()=>performance.now(),f=(x,n=3)=>x.toFixed(n),at=(a,q)=>{a.sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*q))]};
const only=process.argv[2],KEYS=only?[only]:['camp','port','life','heavy','limit'];
const fresh=k=>Scenes.town(k,64,{seed:1,len:10,hour:5});

// ---- 計測の差し込み。内側の仕事の時間は、外側から引く。
const spent={},count={};let stack=[];
function wrap(o,k,name,when){
 const g=o[k];
 o[k]=function(...a){
  if(when&&!when.call(this,...a))return g.apply(this,a);
  const t=now();stack.push(0);const r=g.apply(this,a),d=now()-t,inner=stack.pop();
  spent[name]=(spent[name]||0)+d-inner;count[name]=(count[name]||0)+1;if(stack.length)stack[stack.length-1]+=d;return r
 };
 return ()=>{o[k]=g}
}
function days(t,n,each){const to=t.t+n*Clock.DAY;let steps=0;while(t.t<to){const a=now();t.step();each(now()-a);steps++}return steps}
const rows=[];
for(const key of KEYS){
 // 会議と領主の時間は、自動で通り抜ける設定にしておく。
 const open=()=>{const t=fresh(key);t.auto.council=t.auto.sleep=true;return t};
 // 素の値。一回目は処理系が温まっていないので捨てる。
 days(open(),1,()=>{});
 const t=open(),l=[];let sum=0;const steps=days(t,3,d=>{l.push(d);sum+=d});
 const over=l.filter(d=>d>4).length,max=Math.max(...l),p99=at(l,.99);
 // 内訳。
 for(const k in spent)delete spent[k];for(const k in count)delete count[k];
 const off=[
  wrap(Folk,'think','行動判断と施設選び'),
  wrap(Board.prototype,'field','経路（距離表づくり）',function(i,j){return this.fieldsAt!==this.version||!this.fields.has(Board.key(i,j))}),
  wrap(Town.prototype,'walk','移動'),wrap(Folk,'begin','着席・入店'),wrap(Folk,'finish','用事の終わり'),
  wrap(Town.prototype,'book','予約'),wrap(Town.prototype,'free','予約'),
  wrap(Council,'step','会議の進行'),wrap(Guests,'arrive','旅人の到着'),wrap(Town.prototype,'turnDay','一日の変わり目')];
 const u=open();let all=0;const m=days(u,3,d=>all+=d);off.forEach(g=>g());
 const known=Object.values(spent).reduce((a,b)=>a+b,0);
 // 保存と復元。
 const n=30,S=[],J=[],R=[];let text='';
 for(let k=0;k<n;k++){let a=now();const d=t.save();S.push(now()-a);a=now();text=JSON.stringify(d);J.push(now()-a);a=now();Town.load(JSON.parse(text)).step();R.push(now()-a)}
 // 就寝から翌朝まで（22時から5時）の早送り。
 const v=open();while(v.hour<22||v.hour>22.5)v.step();const from=v.t;let a=now(),night=0;while(v.day===Clock.day(from)||v.hour<5){v.step();night++}const sleep=now()-a;
 // 建てた直後の一歩。昼に、空いている所へ花壇を置いて外すのをくり返す。
 const w=open();w.until(Clock.at(2,12));const E=[];
 for(let k=0;k<30;k++){
  let o=null;for(let q=0;q<4096&&!o;q++){const c=w.board.shape('flower',(q*37+k*11)%64,(q*53>>3)%64,0,0);if(!w.board.refuse(c))o=c}
  if(!o)break;a=now();w.do({k:'put',what:'flower',i:o.i,j:o.j});w.step();E.push(now()-a);w.do({k:'undo'});w.step()
 }
 rows.push({key,people:t.people.length,mean:sum/steps,p99,max,over,steps});
 console.log(`\n■ ${Scenes.of[key].name}（いま ${t.people.length}人・建物など ${t.board.objects.size}個）`);
 console.log(`一歩：平均 ${f(sum/steps)} ms・99% ${f(p99)} ms・最大 ${f(max,2)} ms（4msを超えた歩 ${over}/${steps}）。1倍速で毎秒 ${f(sum/steps*10,2)} ms、2倍速で毎秒 ${f(sum/steps*20,2)} ms`);
 console.log('内訳（一歩あたりの平均 ms・割合・一日あたりの回数）');
 for(const [k,x] of [...Object.entries(spent),['そのほか（全員の見回りなど）',Math.max(0,all-known)]].sort((p,q)=>q[1]-p[1]))console.log(`  ${k}：${f(x/m,4)}・${f(100*x/all,1)}%${count[k]?'・'+Math.round(count[k]/3):''}`);
 console.log(`保存 ${f(at(S,.5)+at(J,.5),2)} ms・復元と最初の一歩 ${f(at(R,.5),2)} ms・大きさ ${(Buffer.byteLength(text)/1024).toFixed(0)} KB`);
 console.log(`就寝から翌朝まで（${night}歩）${f(sleep,0)} ms`);
 console.log(`建てた直後の一歩：中央 ${f(at(E,.5),2)} ms・最大 ${f(Math.max(...E),2)} ms（${E.length}回）`)
}

/* ページの中で動かす検査のうち、town-view から引き継いだ「描画と盤面」の分。tools/check.py が読み込んで実行する。
   戻り値は {名前: [合否, 内容]}。画面の見た目ではなく、座標・順序・住民の状態が食い違わないことを調べる。 */
(async()=>{
 const S=Scene.S,out={},say=(k,ok,note='')=>{out[k]=[!!ok,String(note)]},b=()=>S.board;
 const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const land=document.getElementById('land');
 let seed=11;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const snap=()=>{const g=land.getContext('2d'),d=new Uint32Array(g.getImageData(0,0,land.width,land.height).data.buffer);let h=17;for(let k=0;k<d.length;k++)h=Math.imul(h,31)+d[k]|0;return h};
 Lab.paused=true;Lab.setTime('noon');Lab.setMode('normal');S.pointer=null;S.hover=null;

 // ---- カメラ
 {
  let worst=0;
  for(let v=0;v<4;v++){S.view=v;for(let n=0;n<400;n++){const i=rnd()*50-2,j=rnd()*50-3,p=Scene.toScreen(i,j),w=Scene.toWorld(p.x,p.y);worst=Math.max(worst,Math.hypot(w.i-i,w.j-j))}}
  S.view=0;say('カメラ：4方向で世界→画面→世界が戻る',worst<1e-6,'最大誤差 '+worst.toExponential(1)+' マス')
 }
 {
  Scene.setScale(2/devicePixelRatio);S.cam.i=26.37;S.cam.j=22.81;await frame();await frame();
  Scene.render([],performance.now());const a=snap(),c={...S.cam};
  for(let n=0;n<4;n++)Lab.turn(1);Scene.render([],performance.now());const h1=snap();
  for(let n=0;n<100;n++){Lab.turn(n%3?1:-1);if(n%10===0)Scene.render([],performance.now())}
  while(S.view)Lab.turn(1);Scene.render([],performance.now());const h2=snap();
  say('カメラ：4回転で画素まで同じ絵に戻る',a===h1,'');
  say('カメラ：100回転後も中心・倍率・絵が同じ',a===h2&&c.i===S.cam.i&&c.j===S.cam.j&&c.scale===S.cam.scale,`中心 ${S.cam.i}, ${S.cam.j}`)
 }
 {
  let bad=0;for(const [i,j] of [[b().i0,b().j0],[b().i1-1,b().j0],[b().i0,b().j1-1],[b().i1-1,b().j1-1]]){Lab.jump(i,j);for(let n=0;n<4;n++){Lab.turn(1);Scene.render([],0);const p=Scene.toScreen(i,j);if(Math.hypot(p.x-innerWidth/2,p.y-innerHeight/2)>1)bad++}}
  say('カメラ：地図の四隅で回しても、見ている場所が中央に残る',!bad,bad+' 件')
 }
 {
  let worst=0;Lab.jump(24,24);
  for(let v=0;v<4;v++){S.view=v;for(const d of [1,1,-1,-1]){const at={x:333,y:512},w=Scene.toWorld(at.x,at.y);Scene.zoom(d,at);const z=Scene.toWorld(at.x,at.y);worst=Math.max(worst,Math.hypot(w.i-z.i,w.j-z.j))}}
  S.view=0;say('カメラ：拡大・縮小でカーソルの下の場所が動かない',worst<1e-6,'最大 '+worst.toExponential(1)+' マス')
 }

 // ---- 前後関係。画面で重なりうる全ての組について、手前にあるはずの物が後に描かれるかを調べる。
 for(const st of ['A','B','C']){
  Lab.open(st,56);let pairs=0,wrong=[];
  for(let v=0;v<4;v++){
   S.view=v;const R=Scene.rank(v),l=b().list().map(o=>{const c=Specs.of[o.k],p=View.project(o.ci,o.cj,v),[a,d]=View.spin(o.ci-View.C,o.cj-View.C,v),w=(v&1?o.h:o.w)/2,h=(v&1?o.w:o.h)/2,half=(o.w+o.h)*8+6;return {o,r:R.obj.get(o.id),a0:a-w,a1:a+w,b0:d-h,b1:d+h,x0:p.x-half,x1:p.x+half,y0:p.y-c.h-half/2,y1:p.y+half/2}});
   for(let m=0;m<l.length;m++)for(let n=m+1;n<l.length;n++){
    const p=l[m],q=l[n];if(p.x1<q.x0||q.x1<p.x0||p.y1<q.y0||q.y1<p.y0)continue;
    // p が q の奥にある＝どちらかの軸で完全に奥、かつ逆の軸で手前に回り込んでいない。
    const pb=p.a1<=q.a0||p.b1<=q.b0,qb=q.a1<=p.a0||q.b1<=p.b0;if(pb===qb)continue;pairs++;
    if(pb!==(p.r<q.r))wrong.push(p.o.k+'/'+q.o.k+' v'+v)
   }
  }
  say(`前後関係（${st}）：重なりうる組の描画順`,!wrong.length,`${pairs} 組中 ${wrong.length} 件の矛盾 ${wrong.slice(0,4).join(' ')}`)
 }

 // ---- 選択。隠れず見えている画素を指したとき、描いた物と同じ物が選ばれるか。
 {
  Lab.open('C',56);for(const o of b().list())o.sitters=null;let n=0,bad=[];
  for(let v=0;v<4;v++){
   S.view=v;Lab.jump(28,24);Scene.setScale(2/devicePixelRatio);Scene.render([],0);const L=Scene.rank(v).list;
   for(let k=0;k<700;k++){
    const x=Math.floor(rnd()*innerWidth),y=Math.floor(rnd()*innerHeight),p=Scene.toPixel(x,y),X=Math.round(p.x),Y=Math.round(p.y);let top=null;
    for(const e of L)if(e.o){const q=View.project(e.o.ci,e.o.cj,v);if(Art.solidAt(Art.base(e.o.k,e.o.s,(e.o.f+v)&3,false,false),X-q.x,Y-q.y))top=e.o}
    const h=Scene.pick(x,y,[]);n++;if((h.object?.id||0)!==(top?.id||0))bad.push(top?.k+'→'+h.object?.k)
   }
  }
  S.view=0;say('選択：見えている物と選ばれる物が一致（4方向）',!bad.length,`${n} 点中 ${bad.length} 件 ${bad.slice(0,3)}`)
 }

 // ---- 絵と占有マス。敷地の菱形から足元がはみ出していないか。
 {
  const over=[];let n=0;
  for(const c of Object.values(Specs.of))if(c.kit)for(let q=0;q<4;q++){
   const e=Art.base(c.k,0,q,false,Art.canLow(c)),w=(q&1?c.W:c.D)*8,h=(q&1?c.D:c.W)*8;n++;let m=0;
   // 足元（低層版）の画素が、敷地の下側の二辺より何 px 下へ出ているか。
   for(let y=0;y<e.h;y++)for(let x=0;x<e.w;x++)if(e.px[y*e.w+x]>>>24>200){const X=x-e.ox,Y=y-e.oy;m=Math.max(m,Y-Math.min((2*w-X)/2+(h-w)*0+0,(2*h+X)/2)-0,0)}
   if(m>6&&!c.water)over.push(`${c.k}/${q}:${m.toFixed(0)}`)
  }
  say('建物：足元が占有マスの下側へ 6px（輪郭と段差のぶん）を超えて出ない',!over.length,`${n} 枚 ${over.join(' ')}`)
 }

 // ---- 編集。全種類を4方向から置き、入口の向きと取り消しを調べる。
 {
  Lab.open('A',64,true);const before=JSON.stringify([...b().at]),flo=JSON.stringify([...b().floor]);let put=0,bad=[];
  for(let v=0;v<4;v++){
   S.view=v;
   for(const c of Object.values(Specs.of)){
    const f=v%c.turns;let spot=null;
    for(let t=0;t<4000&&!spot;t++){const o=b().shape(c.k,Math.floor(rnd()*60)-6,Math.floor(rnd()*56)-8,f,0);if(!b().refuse(o))spot=o}
    if(!spot){if(!c.water)bad.push('置き場なし '+c.k);continue}
    const free=b().cells(spot);b().edit('put',spot);put++;
    if(!free.every(([i,j])=>b().obj(i,j)===spot))bad.push('占有 '+c.k);
    for(const [i,j] of b().doors(spot)){const D=[[1,0],[0,1],[-1,0],[0,-1]][spot.f];if(!free.some(([x,y])=>x+D[0]===i&&y+D[1]===j))bad.push('入口 '+c.k)}
    Scene.render([],0);b().undo()
   }
  }
  S.view=0;say('建築：全種類を4方向で置いて取り消すと元どおり',!bad.length&&before===JSON.stringify([...b().at])&&flo===JSON.stringify([...b().floor]),`${put} 回 ${bad.slice(0,4)}`)
 }
 {
  // 持ったまま回す。
  Lab.open('B',56,true);Lab.edit(true);Lab.jump(28,18);Lab.startPlace('cottage');Lab.moveGhost({i:31,j:18.3});const a={...S.ghost.o};let ok=true;
  for(let n=0;n<8;n++){Lab.turn(1);await frame();const o=S.ghost?.o;ok&&=!!o&&o.i===a.i&&o.j===a.j&&o.f===a.f&&o.k===a.k}
  Lab.spinGhost();const f1=S.ghost.o.f;Lab.turn(1);ok&&=S.ghost.o.f===f1&&f1===(a.f+1)%4;Lab.home();
  say('建築：手に持ったままカメラを回しても、場所・向き・種類が変わらない',ok,'');Lab.cancel();
  // 移動・向き変更・配色・撤去・道の敷設を続けて行い、すべて取り消す。
  const at0=JSON.stringify([...b().at].map(x=>x?1:0)),fl0=JSON.stringify([...b().floor]);
  const o=b().list().find(o=>o.k==='bench'),t=b().list().find(o=>o.k==='tree'),g=b().list().find(o=>o.k==='garden');
  b().edit('take',t);const n=b().shape('bench',t.i,t.j,(o.f+1)&3,2);b().edit('move',o,n);b().edit('take',g);b().edit('pave',b().cells(g).map(([i,j])=>[i,j,3]));
  let u=0;while(b().undo())u++;
  say('建築：移動・撤去・道を続けて行い、全部取り消すと元どおり',u===4&&at0===JSON.stringify([...b().at].map(x=>x?1:0))&&fl0===JSON.stringify([...b().floor]),u+' 操作');Lab.edit(false)
 }

 // ---- 計算と描画の橋渡し。計算の一歩（0.1秒）の間を補って描いた人の位置と、席・屋内の食い違いを数える。
 // 計算そのもの（壁抜け・予約・長期運転など）は、画面なしの tools/check_sim.cjs が調べる。
 for(const [key,sec] of [['camp',240],['port',240],['limit',60]]){
  Lab.open(key,64,true,'check',{hour:10.5,auto:{council:true,sleep:true}});const t=Lab.town,seen={wall:0,jump:0,seat:0,hide:0,back:0,nan:0,sat:0,ate:0,walk:0,held:0},was=new Map();
  for(let n=0;n<sec*60;n++){
   // 1秒60コマ。10歩を割り振り、端数で位置を補う。
   const a=n/6%1;if(n%6===0){Crowd.before();t.step()}Crowd.sync(a,1/60);S.view=Math.floor(n/300)&3;
   for(const f of Crowd.list){
    const p=was.get(f.id);if(!(f.i>=0&&f.j>=-99))seen.nan+=isNaN(f.i)||isNaN(f.j)?1:0;
    // 建物の出入りと着席の動きの間は、戸口や椅子へ向けて少し速く動く。
    if(p&&!f.hidden&&!p[2]&&Math.hypot(p[0]-f.i,p[1]-f.j)>.45)seen.jump++;was.set(f.id,[f.i,f.j,f.hidden]);
    if(f.p.mode==='walk'){seen.walk++;const o=b().obj(Math.round(f.i),Math.round(f.j));if(o&&Math.abs(f.i-Math.round(f.i))<.4&&Math.abs(f.j-Math.round(f.j))<.4)seen.wall++}
    if(f.seat){seen.sat++;if(f.eating)seen.ate++;if(!f.seat.sitters?.includes(f))seen.seat++;const q=Places.seatAt(f.seat,f.p.seat);if(f.low===4&&(q[0]!==f.i||q[1]!==f.j))seen.seat++}
    if(f.prop)seen.held++;
    if(f.p.mode==='use'&&f.p.pos==='in'&&!f.hidden)seen.hide++;if(f.p.mode==='use'&&f.p.pos==='out'&&f.hidden)seen.back++
   }
   if(n%30===0)for(const o of b().list())if(o.sitters&&(o.sitters.length>(Specs.of[o.k].seat||0)||o.sitters.some(f=>f.seat!==o)||new Set(o.sitters.map(f=>f.p.seat)).size!==o.sitters.length))seen.seat++
  }
  S.view=0;const e=seen;say(`橋渡し（${Scenes.of[key].name}・${t.people.length}人・${sec}秒）：描いた人の位置・席・屋内が、計算と食い違わない`,!(e.wall+e.jump+e.seat+e.hide+e.back+e.nan),`壁 ${e.wall} 飛び ${e.jump} 席 ${e.seat} 隠れ残り ${e.hide}/${e.back} ／歩行 ${e.walk} 着席 ${e.sat} 食事 ${e.ate} 持ち物 ${e.held}`)
 }
 // ---- 二人掛けの絵。見本の20台を4つの視点で描き、席の位置・重なり順・選びやすさを調べる。
 {
  Lab.sample();Scene.setScale(2/devicePixelRatio);const t=Lab.town,bad=[];let n=0,faces=0,alone=0;
  for(let v=0;v<4;v++){
   S.view=v;Crowd.sync(1,.016);
   for(const o of b().list()){
    Lab.jump(o.ci,o.cj);Scene.setScale(2/devicePixelRatio);Scene.render(Crowd.list,0);const c=View.project(o.ci,o.cj,v),l=o.sitters||[],back=((o.f+v)&3)>1;
    for(const f of l){
     n++;const dx=f.px.x-c.x,dy=f.px.y-c.y;if(Math.abs(dx)!==8||Math.abs(dy)!==4)bad.push(`席のずれ v${v} f${o.f} ${dx},${dy}`);
     // 頭のまん中を押すと、その人が選ばれる。
     const s=Scene.toScreen(f.i,f.j,20),h=Scene.pick(s.x,s.y,Crowd.list);if(h.person!==f)bad.push(`選べない v${v} f${o.f} 席${f.p.seat} ${h.person?.name||h.object?.k}`)
    }
    if(l.length>1&&!(l[0].px.y<l[1].px.y))bad.push('手前の人が先に描かれた');
    if(back!==!!Art.back(o.k,o.s,(o.f+v)&3))bad.push('背もたれの重ね方が違う');
   }
   // 会話中の二人は、どちらかの向きが変わる。黙っている二人は変わらない。
   for(const f of Crowd.list){if(f.p.chat&&f.turn)faces++;if(!f.p.chat&&(f.turn||f.say||f.nod))alone++}
  }
  S.view=0;say('二人掛け：4方向×4視点で、席の位置・重なり順・背もたれ・選択が正しい',!bad.length&&n===96,`${n} 人 ${[...new Set(bad)].slice(0,4).join('、')}`);
  say('二人掛け：会話のしぐさは、話している二人だけに出る',!alone&&faces>0,`向きを変えた数 ${faces}、話していない人の動き ${alone}`)
 }
 // ---- 止まった街の見せ方。帰り道の再生が途切れず、着いた先が計算と一致し、街の状態には触れないか。
 for(const key of ['camp','life']){
  Lab.open(key,64,true,'check',{hour:20,auto:{council:false,sleep:false}});const t=Lab.town;let n=0,jump=0,ends=0,moved=0,through=0;while(!t.still){Crowd.before();t.step();Crowd.sync(1,.1)}
  const play=()=>{const was=new Map();for(n=0;n<9000&&(Crowd.playing||n<2);n++){Crowd.sync(1,1/60);S.view=n>>6&3;for(const f of Crowd.list){const p=was.get(f.id);if(p&&!f.hidden&&!p[2]){const d=Math.hypot(p[0]-f.i,p[1]-f.j);if(d>.45)jump++;if(d>.01)moved++}was.set(f.id,[f.i,f.j,f.hidden]);
    if(f.p.mode==='walk'&&b().obj(Math.round(f.i),Math.round(f.j))&&Math.abs(f.i-Math.round(f.i))<.4&&Math.abs(f.j-Math.round(f.j))<.4)through++}}
   // 着いた先。夜警だけは、画面の上で近くを歩いている。
   for(const f of Crowd.list){const p=t.ids.get(f.id);if(p&&f.p===p&&p.pos==='out'&&p.plan.k!=='patrol'&&Math.hypot(Board.I(p.a)-f.i,Board.J(p.a)-f.j)>.6)ends++}return n};
  const m0=t.mark(),a=play(),m1=t.mark();t.do({k:'adjourn'});const m2=t.mark(),c=play(),m3=t.mark();S.view=0;
  say(`止まった街（${Scenes.of[key].name}）：足取りの再生が飛ばず、着いた先が計算と一致し、街の状態を変えない`,!jump&&!ends&&!through&&moved>0&&m0===m1&&m2===m3,`会議の始まり ${(a/60).toFixed(0)}秒・帰り道 ${(c/60).toFixed(0)}秒、飛び ${jump}・ずれ ${ends}・物を抜けた ${through}`)
 }
 // ---- カメラ・表示方式・描画の有無・札を開くことが、街の結果を変えないか。
 for(const key of ['camp','port']){
  const make=()=>{Lab.open(key,64,true,'check',{hour:11,seed:5,auto:{council:true,sleep:true}});return Lab.town},a=make();for(let n=0;n<900;n++)a.step();const plain=a.mark();
  const c=make();for(let n=0;n<900;n++){
   Crowd.before();c.step();Crowd.sync(rnd(),.05);
   if(n%9===0){S.view=Math.floor(rnd()*4);Lab.setMode(['normal','fade','low','peek'][Math.floor(rnd()*4)]);S.cam.i=rnd()*48;S.cam.j=rnd()*46;S.pointer={x:rnd()*innerWidth,y:rnd()*innerHeight};Scene.render(Crowd.list,n*50);
    const f=Crowd.list[Math.floor(rnd()*Crowd.list.length)];Lab.select(rnd()<.6?{person:f}:{object:b().list()[Math.floor(rnd()*b().objects.size)]});Panels.full=true;Panels.slow();Census.now(c)}
  }
  S.view=0;S.pointer=null;Lab.setMode('normal');Panels.full=false;Lab.select(null);say(`街の計算（${Scenes.of[key].name}）：カメラ・表示方式・描画・札を開くことで、結果が変わらない`,c.mark()===plain,`90秒ぶん、${c.people.length}人`)
 }
 // ---- 寸法と種類の表が、絵の側と同じか。
 {
  const bad=[];for(const [k,c] of Object.entries(Buildings.list)){const s=Specs.of[k];if(!s){bad.push('表に無い '+k);continue}for(const n of ['name','cat','W','D','h','styles','turns'])if(c[n]!==undefined&&s[n]!==c[n])bad.push(k+'.'+n+' '+s[n]+'≠'+c[n])}
  // 家具や木などの小物（kit でないもの）は、部品表ではなく手描きの絵を使う。
  for(const k in Specs.of)if(!Buildings.list[k]&&Specs.of[k].kit)bad.push('絵が無い '+k);say('計算の側の表と、絵の側の寸法・名前が一致する',!bad.length,Object.keys(Specs.of).length+' 種 '+bad.slice(0,5).join('、'))
 }
 // ---- 透過。隠していない物まで透けないか。
 {
  let wrong=0,n=0,none=0;Lab.setMode('fade');
  for(let v=0;v<4;v++){
   S.view=v;for(let k=0;k<250;k++){
    const i=Math.floor(rnd()*30)+16,j=Math.floor(rnd()*30)+8;if(!b().open(i,j))continue;n++;
    const set=new Set(),p=View.project(i,j,v),r=Scene.cellRank(i,j);Scene.cover([[p.x,p.y]],r,null,set);if(!set.size)none++;
    for(const id of set){const o=b().objects.get(id),q=View.project(o.ci,o.cj,v),[a,c]=View.spin(i-View.C,j-View.C,v),[oa,oc]=View.spin(o.ci-View.C,o.cj-View.C,v),w=(v&1?o.h:o.w)/2,h=(v&1?o.w:o.h)/2;if(oa+w<=a-.4||oc+h<=c-.4)wrong++}
   }
  }
  S.view=0;Lab.setMode('normal');say('自動透過：奥にある物を誤って透かさない',!wrong,`${n} マス、誤り ${wrong}、遮る物なし ${none}`)
 }
 // ---- 配置の点検
 for(const st of ['A','B','C','L'])for(const sz of st==='L'?[64]:[48,56,64]){const m=Towns.check(Towns.make(st,sz));say(`街の配置（${st}・${sz}）：重なりなし、すべての入口と椅子へ歩いて行ける`,!m.length,m.join(' '))}
 say('保存領域を使っていない',!localStorage.length&&!sessionStorage.length&&!document.cookie,'');
 Lab.paused=false;return out
})()

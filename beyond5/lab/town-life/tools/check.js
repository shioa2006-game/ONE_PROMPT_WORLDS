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
  Scene.setScale(2/devicePixelRatio);S.cam.i=26.37;S.cam.j=22.81;Folk.setCount(0);await frame();await frame();
  Scene.render(Folk.list,performance.now());const a=snap(),c={...S.cam};
  for(let n=0;n<4;n++)Lab.turn(1);Scene.render(Folk.list,performance.now());const h1=snap();
  for(let n=0;n<100;n++){Lab.turn(n%3?1:-1);if(n%10===0)Scene.render(Folk.list,performance.now())}
  while(S.view)Lab.turn(1);Scene.render(Folk.list,performance.now());const h2=snap();
  say('カメラ：4回転で画素まで同じ絵に戻る',a===h1,'');
  say('カメラ：100回転後も中心・倍率・絵が同じ',a===h2&&c.i===S.cam.i&&c.j===S.cam.j&&c.scale===S.cam.scale,`中心 ${S.cam.i}, ${S.cam.j}`)
 }
 {
  let bad=0;for(const [i,j] of [[b().i0,b().j0],[b().i1-1,b().j0],[b().i0,b().j1-1],[b().i1-1,b().j1-1]]){Lab.jump(i,j);for(let n=0;n<4;n++){Lab.turn(1);Scene.render(Folk.list,0);const p=Scene.toScreen(i,j);if(Math.hypot(p.x-innerWidth/2,p.y-innerHeight/2)>1)bad++}}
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
  Lab.open('C',56);Folk.setCount(0);let n=0,bad=[];
  for(let v=0;v<4;v++){
   S.view=v;Lab.jump(28,24);Scene.setScale(2/devicePixelRatio);Scene.render(Folk.list,0);const L=Scene.rank(v).list;
   for(let k=0;k<700;k++){
    const x=Math.floor(rnd()*innerWidth),y=Math.floor(rnd()*innerHeight),p=Scene.toPixel(x,y),X=Math.round(p.x),Y=Math.round(p.y);let top=null;
    for(const e of L)if(e.o){const q=View.project(e.o.ci,e.o.cj,v);if(Art.solidAt(Art.base(e.o.k,e.o.s,(e.o.f+v)&3,false,false),X-q.x,Y-q.y))top=e.o}
    const h=Scene.pick(x,y,Folk.list);if(h.person)continue;n++;if((h.object?.id||0)!==(top?.id||0))bad.push(top?.k+'→'+h.object?.k)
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

 // ---- 住民。10分ぶん動かし、壁抜け・水の上・取り残し・席の食い違いを数える。
 for(const [st,people] of [['A',30],['B',100],['C',150]]){
  Lab.open(st,56,true);Folk.setCount(people);S.time='noon';const seen={wall:0,water:0,stuck:0,seat:0,bridge:0,sat:0,ate:0,house:new Set(),jump:0},still=new Map(),was=new Map();
  for(let n=0;n<12000;n++){
   Folk.update(.05);S.view=Math.floor(n/300)&3;
   if(n%4)continue;
   for(const f of Folk.list){
    if(f.cart)continue;const i=Math.round(f.i),j=Math.round(f.j),p=was.get(f);
    if(p&&Math.hypot(p[0]-f.i,p[1]-f.j)>1.2)seen.jump++;was.set(f,[f.i,f.j]);
    if(['walk','rest','think'].includes(f.state)){
     const o=b().obj(i,j);if(o&&Math.abs(f.i-i)<.42&&Math.abs(f.j-j)<.42)seen.wall++;
     if(b().waterAt(i,j)&&b().floorAt(i,j)<4&&Math.abs(f.i-i)<.42&&Math.abs(f.j-j)<.42)seen.water++;
     if(b().floorAt(i,j)>=6)seen.bridge++
    }
    if(f.state==='walk'){const s=still.get(f);if(s&&s[0]===f.i&&s[1]===f.j){if(++s[2]===150)seen.stuck++}else still.set(f,[f.i,f.j,0])}else still.delete(f);
    if(f.state==='seated'){seen.sat++;if(f.eating)seen.ate++;if(f.seat.sitter!==f||f.dir!==f.seat.f)seen.seat++}
    if(f.state==='inside')seen.house.add(f.house.o.id)
   }
   for(const o of b().list())if(o.sitter&&o.sitter.seat!==o)seen.seat++
  }
  S.view=0;const e=seen;
  say(`住民（${st}・${people}人・10分）：壁抜け・水上・立ち往生・瞬間移動・席の食い違い`,!(e.wall+e.water+e.stuck+e.seat+e.jump),`壁 ${e.wall} 水 ${e.water} 停滞 ${e.stuck} 席 ${e.seat} 飛び ${e.jump}／橋 ${e.bridge} 着席 ${e.sat} 食事 ${e.ate} 入った建物 ${e.house.size}`)
 }
 // ---- 住民がいるまま街を大きく変える。
 {
  Lab.open('B',56,true);Folk.setCount(100);for(let n=0;n<2000;n++)Folk.update(.05);
  let bad=0;
  for(let r=0;r<120;r++){
   const l=b().list(),o=l[Math.floor(rnd()*l.length)];if(r%2)b().edit('take',o);else{const n=b().shape('cottage',Math.floor(rnd()*44),Math.floor(rnd()*38),Math.floor(rnd()*4),0);if(!b().refuse(n))b().edit('put',n)}
   for(let n=0;n<40;n++)Folk.update(.05);
   for(const f of Folk.list)if(!f.cart&&['walk','rest','think'].includes(f.state)&&!b().open(f.ci,f.cj))bad++
  }
  for(let n=0;n<600;n++)Folk.update(.05);
  const lost=Folk.list.filter(f=>!f.cart&&(isNaN(f.i)||f.hidden&&!b().objects.has(f.house?.o.id))).length;
  say('住民：120回の増改築のあとも、全員が歩ける場所か建物の中にいる',!bad&&!lost,`足場なし ${bad} 行方不明 ${lost}`);
  Lab.open('B',56,true)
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
 for(const st of ['A','B','C'])for(const sz of [48,56,64]){const m=Towns.check(Towns.make(st,sz));say(`街の配置（${st}・${sz}）：重なりなし、すべての入口と椅子へ歩いて行ける`,!m.length,m.join(' '))}
 say('保存領域を使っていない',!localStorage.length&&!sessionStorage.length&&!document.cookie,'');
 Lab.paused=false;return out
})()

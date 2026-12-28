/* ページの中で動かす検査のうち、第1段階で作った「計測・試験条件・人の選び方」の分。tools/check.py が読み込んで実行する。 */
(async()=>{
 const S=Scene.S,out={},say=(k,ok,note='')=>{out[k]=[!!ok,String(note)]},frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const busy=ms=>{const t=performance.now();while(performance.now()-t<ms);};
 let seed=11;const rnd=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296);

 // ---- 計測。わざと時間のかかる処理を差し込み、正しい場所に、正しい長さで記録されるか。
 {
  const near=(a,b,d)=>Math.abs(a-b)<=d,was=Crowd.sync,warm=Scene.warm;
  // 作り置きが終わって落ち着くまで待つ。
  for(let n=0;n<200&&!Lab.ready;n++)await new Promise(r=>setTimeout(r,100));
  Probe.clear(1);await frame();await frame();let left=1;Crowd.sync=(...a)=>{if(left-->0)busy(70);return was(...a)};
  await frame();await frame();await frame();Crowd.sync=was;let r=Probe.summary();
  say('計測：住民の計算にかかった70msが、コマの処理と次の間隔の両方に出る',r.work.max>=70&&r.work.max<95&&r.gap.max>=65&&r.worst[0]?.part==='住民'&&near(r.worst[0].share,70,6),`処理 ${r.work.max.toFixed(1)} 間隔 ${r.gap.max.toFixed(1)} ${r.worst[0]?.part}`);
  // 以前の計測から漏れていた、描画のあとの作り置き。
  S.view=(S.view+1)&3;Probe.clear(1);left=1;Scene.warm=n=>{if(left-->0)busy(50);return warm(n)};
  for(let n=0;n<240&&left>0;n++)await frame();await frame();Scene.warm=warm;r=Probe.summary();
  say('計測：描画のあとの作り置きも、1コマの処理に含まれる',left<=0&&r.work.max>=50&&r.parts['作り置き']*r.work.mean>0&&r.worst.some(e=>e.part==='作り置き'&&e.share>=48),`処理 最大${r.work.max.toFixed(1)} ${r.worst[0]?.part}`);
  // コマの外で止まった場合。間隔には出て、処理には出ない。間隔は画面の更新（約17ms）きざみなので、80ms の停止は67ms以上に出る。
  Probe.clear(1);await frame();await frame();setTimeout(()=>busy(80),0);await new Promise(r=>setTimeout(r,250));r=Probe.summary();
  say('計測：コマの外で止まった時間も、間隔として見つかる',r.gap.max>=65&&r.work.max<40&&r.worst[0]?.gap>=65&&r.worst[0].work<40,`間隔 ${r.gap.max.toFixed(1)} 処理 ${r.work.max.toFixed(1)}`);
  if(Probe.canLong){await new Promise(r=>setTimeout(r,200));say('計測：ブラウザの「長いコマ」の記録とも一致する',Probe.summary().long.max>=78,`最大 ${Probe.summary().long.max}ms`)}
  Probe.clear(1);await frame();S.view=0;Lab.turn(1);await new Promise(r=>setTimeout(r,400));const a=Probe.summary().acts['回転'];
  say('計測：操作から画面までの時間が、一度の操作につき一つ記録される',a?.length===1&&a[0].first>0&&a[0].full>=a[0].first,a&&`${a[0].first.toFixed(0)} / ${a[0].full.toFixed(0)}ms`);S.view=0;
  Lab.paused=true;Probe.clear(1);await new Promise(r=>setTimeout(r,200));const still=Probe.summary().lag;Lab.paused=false;Probe.clear(1);await frame();await frame();setTimeout(()=>busy(650),0);await new Promise(r=>setTimeout(r,900));r=Probe.summary();
  say('計測：街の時計の遅れを数える（停止中は数えない）',still===0&&r.lag>.1&&r.lag<.6,`${(100*r.lag).toFixed(0)}%`)
 }

 // ---- 試験用の街
 Lab.paused=true;
 for(const k of Scenes.STEPS){
  const s=Scenes.of[k],a=Scenes.make(k,64),b=Scenes.make(k,64),same=JSON.stringify(a.list())===JSON.stringify(b.list()),full=k==='limit'?a.deco>=600:s.deco===undefined||a.deco===s.deco;
  say(`試験用の街（${s.name}）：建物と飾りが決めた数で、入口をふさがず、毎回同じ`,(s.houses===undefined||Towns.count(a)===s.houses)&&full&&!Scenes.shut(a)&&same,`建物 ${Towns.count(a)} 飾り ${a.deco} 物 ${a.objects.size}`)
 }
 {
  const f=t=>{const k=Scenes.fromURL(new URLSearchParams(t));return [k,Scenes.of[k]]},a=f(''),b=f('town=heavy'),c=f('town=town&people=90&deco=0&houses=33'),d=f('stage=C&people=999&guests=999');
  say('試験条件：アドレスの指定を読む',a[0]==='life'&&b[0]==='heavy'&&c[0]==='url'&&c[1].folk===90&&c[1].deco===0&&c[1].houses===33&&c[1].base==='B'&&d[1].folk===150&&d[1].guests===80&&Scenes.of.town.deco===300)
 }

 // ---- 人の選び方。偶然に左右されないよう、多数の場面で割合を出す。
 // 対象は、押す点に本人の絵が見えている場合だけ。建物の裏の人は、自動透過で透けてから押す。
 for(const [key,scale] of [['port',2],['heavy',2],['port',1]]){
  Lab.open(key,64,true,'check',{hour:11.6,auto:{council:true,sleep:true}});Lab.setMode('fade');Scene.setScale(scale/devicePixelRatio);S.quick=true;
  const T={mid:[0,0,0],any:[0,0,0],back:[0,0,0]};let lost=0;
  const css=(X,Y)=>{const c=View.project(S.cam.i,S.cam.j,S.view);return [(X+.02-c.x)*S.cam.scale+innerWidth/2,(Y+.02-c.y)*S.cam.scale+innerHeight/2]};
  const on=(f,X,Y)=>{const s=f.shape,W=s.img.width,x=s.mirror?f.px.x+W-s.ox-X:X-f.px.x+s.ox,y=Y-f.px.y+s.oy;return x>=0&&y>=0&&x<W&&y<s.img.height&&Art.maskOf(s.img)[y*W+x]};
  // 実際に押したときと同じ選び方（Lab.choose）で一度目と二度目を調べる。
  const press=(k,f,X,Y)=>{
   const [x,y]=css(X,Y),h=Scene.pick(x,y,Crowd.list);if(!h.people.includes(f))return false;
   const e=T[k];e[2]++;Lab.select(null);const a=Lab.choose(h,x,y);S.selected={person:a};const b=Lab.choose(h,x,y);if(a===f)e[0]++;if(a===f||b===f)e[1]++;S.selected=null;return true
  };
  for(let m=0;m<18;m++){
   for(let n=0;n<30;n++){Crowd.before();Lab.town.step()}Crowd.sync(1,3);
   for(let v=0;v<4;v++){
    S.view=v;
    for(const f of Crowd.list){
     if(f.hidden||f.seat||(m*7+v*3+f.id)%4)continue;
     S.cam.i=f.i;S.cam.j=f.j;Scene.clamp();S.pointer=null;S.hover=null;Scene.render(Crowd.list,performance.now()+m*1e4);
     const p=f.px,set=new Set();Scene.cover([[p.x,p.y-16]],f.key-.01,null,set);
     if(set.size){
      // 足元を指して待つと、手前の建物が透ける。
      const s=Scene.toScreen(f.i,f.j,2),q=Scene.toPixel(s.x,s.y),w=Scene.toWorld(s.x,s.y);S.pointer={x:s.x,y:s.y};S.hover={i:Math.floor(w.i+.5),j:Math.floor(w.j+.5),x:q.x,y:q.y,since:-1e9};
      for(let k=0;k<3;k++)Scene.render(Crowd.list,performance.now()+k*50);
      if(!press('back',f,p.x,p.y-14))lost++;continue
     }
     press('mid',f,p.x,p.y-14);
     for(let k=0,t=0;k<2&&t<40;t++){const X=p.x-14+Math.floor(rnd()*28),Y=p.y-29+Math.floor(rnd()*30);if(!on(f,X,Y)||Crowd.list.some(e=>e!==f&&!e.hidden&&!e.seat&&e.shape&&e.key>f.key&&Math.abs(e.px.x-X)<96&&Math.abs(e.px.y-Y)<96&&on(e,X,Y)))continue;if(press('any',f,X,Y))k++}
    }
   }
  }
  const pc=(e,k)=>(100*e[k]/e[2]).toFixed(1)+'%',good=(e,first=.95)=>e[2]>60&&e[0]/e[2]>=first&&e[1]/e[2]>=.99,name=`${Scenes.of[key].name}・${scale}倍`;
  say(`人を選ぶ（${name}）：体の中央を押すと95%以上で本人`,good(T.mid),`一度目 ${pc(T.mid,0)} 二度目まで ${pc(T.mid,1)}（${T.mid[2]}回）`);
  say(`人を選ぶ（${name}）：見えている所のどこを押しても95%以上で本人`,good(T.any),`一度目 ${pc(T.any,0)} 二度目まで ${pc(T.any,1)}（${T.any[2]}回）`);
  say(`人を選ぶ（${name}）：建物の裏で透けて見える人は90%以上、押し直せば99%以上で本人`,good(T.back,.9),`一度目 ${pc(T.back,0)} 二度目まで ${pc(T.back,1)}（${T.back[2]}回、ほかの物の陰 ${lost}回）`)
 }
 return out
})()

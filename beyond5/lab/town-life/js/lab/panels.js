/* 見るための画面。時計、選んだ住民や施設の札、住民の一覧、街のようす、夜の会議の案内。
   ふだんは札を小さくし、詳しい内容は［くわしく］を押したときだけ出して、街の景色を隠さない。 */
const Panels=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),S=Scene.S,{round:R,max,min}=Math;
 const WAY=['南東','南西','北西','北東'];
 let full=false,who='home',sig='',rows=new Map();
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const put=(e,s)=>{if(e.textContent!==s)e.textContent=s};
 const link=(text,fn)=>{const b=el('button','link',text);b.onclick=fn;return b};
 const goTo=o=>()=>{Lab.follow=false;Lab.select({object:o});Lab.jump(o.ci,o.cj)};
 const times=(n,days)=>[Words.often(n,days),n+'回'].filter(Boolean).join('・');
 const portrait=(g,look,z)=>{g.imageSmoothingEnabled=false;g.drawImage(People.pose(Looks.person(look).id,0,'down','idle').img,0,0,32,32,0,z===64?2:0,z,z)};

 // ---- 時計
 function clock(){
  const t=Lab.town;if(!t)return;
  put($('date'),t.day+'日目');put($('hour'),Clock.text(t.t));put($('band'),Clock.BANDS[Clock.band(t.hour)][1]);
  $('dial').style.setProperty('--h',t.hour/24*360+'deg')
 }

 // ---- 夜の開拓会議と、領主の時間
 function council(){
  const t=Lab.town,p=t.council.phase,box=$('council'),show=!t.sample&&(p==='meeting'&&!t.auto.council||p==='lord'&&!t.auto.sleep);
  box.hidden=!show;if(!show)return;
  const o=t.board.objects.get(t.council.place),at=o?Specs.of[o.k].name:'広場';
  put($('councilName'),p==='meeting'?'夜の開拓会議':'領主の時間');
  put($('councilNote'),p==='meeting'?`${at}に${t.council.came}人が集まりました。時計は止まっています。`:Crowd.playing?'仲間が家へ帰っていきます。時計は止まっています。街を眺めたり、手を入れたりできます。':'仲間は家へ帰りました。時計は止まっています。どれだけゆっくり考えても、明日の街は変わりません。');
  put($('councilGo'),p==='meeting'?'会議を終える':'眠って朝を迎える');
  $('councilGo').onclick=()=>{t.do({k:p==='meeting'?'adjourn':'sleep'});council()};
  $('councilSee').onclick=()=>{if(p==='lord'){const s=t.people.find(e=>e.hero===0);if(s)Lab.meet(s.id)}else if(o){Lab.follow=false;Lab.jump(o.ci,o.cj)}};
  put($('councilSee'),p==='lord'?'シオンを映す':'会議の場所を映す')
 }

 // ---- 選んだもの
 const chips=(box,l)=>{for(const s of l)box.append(el('span','chip',s))};
 const field=(name,...v)=>{const d=el('div','field');d.append(el('small','',name));const b=el('div');b.append(...v.map(e=>typeof e==='string'?el('span','',e):e));d.append(b);return d};
 function card(){
  const s=S.selected,box=$('card');box.hidden=!s||Lab.editing&&!!S.ghost;S.marks=[];if(box.hidden)return;
  const acts=$('cardActs');acts.innerHTML='';
  const add=(label,fn,cls='')=>{const e=el('button',cls,label);e.onclick=fn;acts.append(e);return e};
  const g=$('face').getContext('2d');g.clearRect(0,0,64,64);
  if(s.person){
   const f=s.person,p=f.p;put($('cardName'),Words.name(p));put($('cardSub'),Words.job(p));portrait(g,p.look,64);
   add(Lab.follow?'追うのをやめる':'追いかける',()=>{Lab.follow=!Lab.follow},Lab.follow?'on':'');add('映す',()=>Lab.jump(f.i,f.j))
  }else{
   const o=s.object,c=Specs.of[o.k];put($('cardName'),c.role||c.seat?Words.place(o):c.name);put($('cardSub'),`${c.cat}・${c.W}×${c.D}マス${c.turns>1?'・正面は'+WAY[o.f]:''}`);
   g.imageSmoothingEnabled=true;Lab.thumb(g,o.k,o.s,64,64,(o.f+S.view)&3);
   add('移動',()=>Lab.startMove(o));if(c.turns>1)add('回す',()=>Lab.spinPlaced(o));if(c.styles>1)add('配色',()=>Lab.recolor(o));add('撤去',()=>Lab.remove(o));add('映す',()=>Lab.jump(o.ci,o.cj))
  }
  add(full?'短く':'くわしく',()=>{full=!full;card()},full?'on more':'more');
  note();more()
 }
 // 札の一行。住民なら、していることと、その場所を選んだ理由。
 function note(){
  const s=S.selected;if(!s||$('card').hidden)return;
  if(s.person){const p=s.person.p,w=Words.why(p.plan);put($('cardNote'),Words.doing(p));put($('cardWhy'),w&&!/^(仕事や役目|自分の家)/.test(w)?'理由：'+w:'')}
  else{put($('cardNote'),brief(s.object,true));put($('cardWhy'),'')}
 }
 // 施設の短い説明。
 function brief(o,bare){
  const t=Lab.town,c=Specs.of[o.k],i=Census.place(t,o),r=i.rows.find(e=>e.u==='e')||i.rows.find(e=>e.u==='s')||i.rows.find(e=>e.u==='v')||i.rows.find(e=>e.u==='h')||i.rows.find(e=>e.u==='w'),out=i.rows.find(e=>e.u==='o');
  const name=bare?'':(c.seat?Words.place(o):c.name)+'　';
  if(c.seat&&!i.rows.length)return name+'正面も両脇もふさがっていて、だれも座れません';
  if(c.seat){
   const l=t.people.filter(p=>p.on===o.id&&p.pos==='sit'),row=i.rows.find(e=>e.u==='b');
   return name+(l.length>1?l.map(Words.name).join('と')+(Folk.chatting(t,l[0])?'が話しています':'が並んで座っています'):l.length?Words.name(l[0])+'が使っています'+(row.cap>1?'（隣は空いています）':''):row?.due?'これから人が来ます':'空いています')
  }
  if(!r)return name.trim();
  return name+(r.u==='h'?`${r.own.length}人が住んでいます（在宅 ${r.here}人）`:`${r.name} ${r.here}/${r.cap}`+(out?`・屋外の席 ${out.here}/${out.cap}`:''))
 }
 let moreSig='';
 function more(){
  const box=$('cardMore'),s=S.selected;box.hidden=!full||!s;if(box.hidden)return;
  const t=Lab.town;box.innerHTML='';
  if(s.person){
   const p=s.person.p,h=t.board.objects.get(p.home),w=t.board.objects.get(p.work),marks=[];
   if(p.kind==='home'){
    box.append(field('住まい',h?link(Words.nameOf(h),goTo(h)):'決まっていません'),field('仕事場',w?link(Words.nameOf(w),goTo(w)):Roster.JOBS[p.job].roam?'街のあちこち':'決まっていません'));
    if(h)marks.push({cells:t.board.cells(h),color:'#7ff0a8'});if(w&&w!==h)marks.push({cells:t.board.cells(w),color:'#8fc7ff'})
   }
   const c=el('div');chips(c,p.likes.map(Words.like));box.append(field('好きなもの',...c.childNodes));
   if(p.kind==='home'){
    const [n,k]=Folk.upcoming(t,p),name={eat:'食事',work:'仕事',tour:'街歩き',look:'店や市場めぐり',council:'開拓会議',bed:'就寝'}[k];
    box.append(field('次の予定',`${Clock.text(((n+p.sh)%24)*Clock.HOUR)}ごろ ${name}`));
    const l=[],days=t.day;for(const e of Words.fond(p)){const m=l.find(x=>x.name===e.name);if(m)m.n+=e.n;else l.push({...e})}l.sort((a,b)=>b.n-a.n);l.splice(4);
    box.append(field('お気に入り',...(l.length?l.map(e=>{const d=el('div','fond');d.append(link(e.name,()=>{Lab.follow=false;if(e.o)goTo(e.o)();else Lab.jump(...e.at)}),el('small','',times(e.n,days)));return d}):['まだ決まっていません'])))
   }
   if(p.plan?.a!==undefined&&p.mode!=='use')marks.push({cells:[[Board.I(p.plan.a),Board.J(p.plan.a)]],color:'#ffe27a'});
   S.marks=marks;
   const log=el('ol','log');for(const e of p.log.slice(-8).reverse()){const x=Words.line(e),li=el('li',x.odd?'odd':'');li.append(el('small','',x.time),el('span','',x.text));log.append(li)}
   box.append(field('このごろの行動',log))
  }else{
   const o=s.object,i=Census.place(t,o),c=Specs.of[o.k];
   for(const r of i.rows)if(r.u!=='h')box.append(field(r.name,`${r.here} / ${r.cap}`+(r.due?`（ほかに ${r.due}人が向かっています）`:'')));
   const own=i.rows.find(r=>r.u==='h'),people=l=>l.map(id=>link(Words.name(t.ids.get(id)),()=>Lab.meet(id)));
   if(own)box.append(field(own.name+` ${own.own.length}/${own.cap}`,...(own.own.length?people(own.own):['いません'])));
   if(i.staff.length)box.append(field('働く人',...people(i.staff)));else if(c.role?.work&&o.k!=='hearth'&&o.k!=='desk')box.append(field('働く人','いません（客が選びにくくなります）'));
   if(i.users.length)box.append(field('いま使っている人',...people(i.users)));
   if(c.role||c.seat){box.append(field('使われた回数',`今日 ${i.n}・きのう ${i.y}・これまで ${i.all}`));if(i.f||i.fy)box.append(field('席が空かず、よそへ行った',`今日 ${i.f}回・きのう ${i.fy}回`))}
   if(i.fans.length)box.append(field('お気に入りにしている人',...i.fans.slice(0,5).map(e=>{const d=el('div','fond');d.append(link(Words.name(t.ids.get(e.id)),()=>Lab.meet(e.id)),el('small','',times(e.n,t.day)));return d})));
   // 並んで過ごした二人。回数は数えた事実だけで、仲のよさを表す点数ではない。
   const two=Object.entries(t.uses[o.id]?.pair||{}).map(([k,e])=>[k.split('-').map(n=>t.ids.get(+n)),e]).filter(([l])=>l.every(Boolean)).sort((a,b)=>b[1][0]-a[1][0]);
   if(two.length)box.append(field('並んで過ごした二人',...two.slice(0,4).map(([l,e])=>{const d=el('div','fond');d.append(link(l.map(Words.name).join('と'),()=>Lab.meet(l[0].id)),el('small','',`${e[0]}回・最後は${e[1]}日目`));return d})));
   const m=Places.mood(Places.of(t.board),Board.key(...(t.board.approach(o)[0]||t.board.doors(o)[0]||[o.i,o.j])));
   const l=[['water','水辺'],['flower','花'],['tree','木かげ'],['quiet','静か'],['bustle','にぎやか'],['food','食べ物の近く'],['sight','眺めがよい'],['lamp','夜も明るい'],['fire','火のそば']].filter(([k])=>m[k]>(k==='quiet'?.75:.38)).map(e=>e[1]);
   if((c.seat||c.role)&&l.length){const d=el('div');chips(d,l);box.append(field('まわりの雰囲気',...d.childNodes))}
  }
 }

 // ---- 住民の一覧。人の増減があったときだけ作り直し、していることだけを書き換える。
 function people(){
  if($('people').hidden)return;
  const t=Lab.town,word=$('find').value.trim(),l=t.people.filter(p=>(p.kind==='home')===(who==='home')&&(!word||(Words.name(p)+Words.job(p)+Words.doing(p)).includes(word))),now=who+word+l.map(p=>p.id).join();
  put($('peopleCount'),`住民 ${t.people.filter(p=>p.kind==='home').length}人・旅人 ${t.people.filter(p=>p.kind==='guest').length}人`);
  for(const e of $('kind').children)e.classList.toggle('on',e.dataset.v===who);
  if(now!==sig){
   sig=now;rows=new Map();const box=$('peopleList');box.innerHTML='';
   for(const p of l){
    const e=el('button'),c=el('canvas'),d=el('span','',Words.name(p)),m=el('small'),j=el('i','',p.kind==='home'?Words.job(p):'');c.width=c.height=32;portrait(c.getContext('2d'),p.look,32);
    d.append(j,m);e.append(c,d);e.onclick=()=>Lab.meet(p.id);box.append(e);rows.set(p.id,m)
   }
   if(!l.length)box.append(el('p','none',who==='guest'&&!word?'いまは旅人がいません':'見つかりません'))
  }
  for(const p of l)put(rows.get(p.id),Words.doing(p))
 }

 // ---- 街のようす
 const TONE={sleep:'#6f7fc4',home:'#b9a7dc',work:'#e0a34f',eat:'#e8735a',free:'#74c27c',move:'#8fc7ff',duty:'#ffd76a',idle:'#c9d4c4',trouble:'#ff4d4d'};
 function pulse(){
  if($('pulse').hidden)return;
  const t=Lab.town,n=Census.now(t),box=$('pulseBody'),d=t.tally,y=t.past.at(-1);box.innerHTML='';
  const big=el('div','big');for(const [k,v] of [['定住する人',n.all],['旅人',n.guest],['屋外',n.outside+n.guest-n.gin],['屋内',n.inside+n.gin]]){const e=el('div');e.append(el('b','',String(v)),el('small','',k));big.append(e)}box.append(big);
  const bar=el('div','bands'),key=el('div','keys');
  for(const c of Census.CATS){if(!n[c]&&c!=='trouble')continue;if(n[c]){const s=el('i');s.style.cssText=`flex:${n[c]};background:${TONE[c]}`;s.title=Census.NAMES[c]+' '+n[c];bar.append(s)}const e=el('span');const m=el('i');m.style.background=TONE[c];e.append(m,`${Census.NAMES[c]} ${n[c]}`);key.append(e)}
  box.append(el('small','cap','住民がいましていること'),bar,key);
  const tb=el('table'),row=(a,...v)=>{const r=el('tr');r.append(el('th','',a),...v.map(x=>el('td','',String(x))));tb.append(r)};
  row('','今日','きのう');row('来た旅人',d.came,y?.came??'—');row('席が空かず、よそへ行った',d.full,y?.full??'—');row('食べそこねた食事',d.noMeal,y?.noMeal??'—');row('仕事に出られなかった人',d.noWork,y?.noWork??'—');row('家で眠れなかった人',d.noHome,y?.noHome??'—');row('並んで座った・言葉を交わした',d.pairs+'・'+d.chats,y?y.pairs+'・'+y.chats:'—');row('道が断たれた回数',d.stranded,y?.stranded??'—');row('会議の始まりと出席',d.council||'—',y?.council||'—');
  box.append(tb);
  const odd=t.people.filter(p=>Folk.cat(p)==='trouble'||p.kind==='home'&&(!p.home||!p.work&&Roster.JOBS[p.job].at));
  if(odd.length){box.append(el('small','cap','困っている人'));const l=el('div','odds');for(const p of odd.slice(0,8))l.append(link(Words.name(p)+'：'+(Folk.cat(p)==='trouble'?'道がない':!p.home?'家がない':'仕事場がない'),()=>Lab.meet(p.id)));box.append(l)}
 }
 $('kind').addEventListener('click',e=>{const b=e.target.closest('button');if(b){who=b.dataset.v;people()}});$('find').addEventListener('input',people);
 function opened(id){sig='';if(id==='people')people();if(id==='pulse')pulse()}
 // 1秒ごと。開いている画面だけを書き換える。指が札の上にあるあいだは、押し損ねないよう作り直さない。
 function slow(){people();if(!$('pulse').matches(':hover'))pulse();if(full&&!$('cardMore').matches(':hover'))more()}
 const reset=()=>{sig='';people();pulse();clock();council()};
 return {WAY,clock,council,card,note,brief,opened,slow,reset,get full(){return full},set full(v){full=v;card()}}
})();

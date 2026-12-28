/* URL に評価条件だけを保存。本編の状態やセーブ領域は利用しない。 */
((F)=>{
 'use strict';
 const $=id=>document.getElementById(id),page=$('page'),area=$('scroll');
 const {categories:groups,added,data,all,places,idsFor}=F;
 const choices=all.concat(F.variants),archive=[...added,'cat:stone'];
 const modes={sheet:'一覧',one:'個別',pick:'自由比較',old:'新旧比較',stage:'舞台'};
 const views={full:'全身',face:'目元'},inks={color:'カラー',gray:'白黒',shadow:'影絵'};
 const details={heart:'字の奥',horn:'角',wing:'ひれ・翼',tail:'尾',hoof:'脚',bell:'鈴',target:'的',grip:'手甲',shield:'盾',leaf:'葉',paw:'前脚',claw:'爪',skin:'肌',wool:'毛',pair:'二羽',mane:'たてがみ',hat:'帽子',cap:'笠',cork:'栓',toes:'指先',shell:'岩鎧',lock:'錠',chain:'鎖',hand:'手',key:'鍵',knob:'取っ手'};
 const bgs={paper:'生成り',white:'白',gray:'灰色',ink:'紺',clear:'透過'};
 const defaults={mode:'sheet',group:'all',id:'libra',ids:groups.family[1],party:places.village[1],place:'village',
    shot:'field',size:115,view:'full',line:'fit',lod:2,names:true,ink:'color',equal:true,bg:'paper',zoom:100,x:0,y:0};
 const ranges={mode:modes,group:groups,view:{...views,...details},id:data,line:{fit:1,large:1,strip:1},ink:inks,bg:bgs,shot:{field:1,battle:1},place:places};
 const reset={zoom:100,x:0,y:0};
 let s,boxes=[],w,h,drag,timer,raf=0,renders=0,back;
 function clean(input){
   const t={...defaults};
   for(const [key,v] of Object.entries(input)){
     if(!Object.hasOwn(defaults,key))continue;
     if(ranges[key]){if(Object.hasOwn(ranges[key],v))t[key]=v;}
     else if(typeof t[key]==='boolean')t[key]=!['0','false'].includes(String(v));
     else if(Array.isArray(t[key]))t[key]=String(v).split(',').filter(id=>choices.includes(id)).slice(0,80);
     else if(Number.isFinite(+v))t[key]=+v;
   }
   if(!('mode' in input))t.mode=input.id?'one':'sheet';
   if(!('equal' in input))t.equal=t.mode!=='pick'&&(t.mode!=='sheet'||['all','combat','animal','relic','states'].includes(t.group));
   if(t.shot==='battle'&&!F.fights[t.place])t.place='library';
   if(![0,1,2].includes(t.lod))t.lod=2;
   if(t.mode==='old'&&!archive.includes(t.id))t.id=data[t.id].state?data[t.id].id:'libra';
   if(t.view in details&&(t.mode!=='one'||!data[t.id].state||!Object.hasOwn(F.point(t.id,'pins'),t.view)))t.view='full';
   if(![100,115,120].includes(t.size))t.size=115;
   if(!('party' in input))t.party=places[t.place][1];
   if(!t.party.length)t.party=['fin'];
   t.party=t.party.slice(0,8);
   t.zoom=Math.max(50,Math.min(420,t.zoom));
   for(const k of ['x','y'])t[k]=Math.max(-2.5,Math.min(2.5,t[k]));
   return t;
 }
 function saveLink(){
   const p=new URLSearchParams({mode:s.mode});
   for(const k in s){
     if(k==='mode'||String(defaults[k])===String(s[k])&&k!=='party'&&k!=='equal')continue;
     if(k==='party'&&s.mode!=='stage'||k==='ids'&&s.mode!=='pick')continue;
     p.set(k,typeof s[k]==='boolean'?Number(s[k]):s[k]);
   }
   const url=location.href.split(/[?#]/)[0]+'?'+p;
   try{history.replaceState(null,'',url);}catch{/* file: で履歴更新を許さない場合もコピー可 */}
   return url;
 }
 const button=(k,v,title,cls='')=>`<button class="${cls}" data-key="${k}" data-v="${v}" aria-pressed="${String(s[k])===String(v)}">${title}</button>`;
 const list=(k,dict)=>Object.entries(dict).map(([v,label])=>button(k,v,label)).join('');
 const group=(title,html,cls='grid')=>`<h3>${title}</h3><div class="${cls}">${html}</div>`;
 const check=(k,label)=>`<label><input type="checkbox" data-pref="${k}" ${s[k]?'checked':''}> ${label}</label>`;
 function select(id,roster,k,title){
   return `<select aria-label="${title}" data-select="${k}">${roster.map(i=>`<option value="${i}" ${i===id?'selected':''}>${data[i].name}</option>`).join('')}</select>`;
 }
 function panel(){
   const stage=s.mode==='stage',old=s.mode==='old',one=s.mode==='one',pick=s.mode==='pick',ids=idsFor(s),d=data[s.id];
   document.body.classList.toggle('stage',stage);
   $('nav').innerHTML=list('mode',modes);
   const title={sheet:(s.group==='all'?'第一章の生き物':groups[s.group][0]),one:d.name,pick:'自由比較',old:d.name,stage:places[s.place][0]}[s.mode];
   $('title').textContent=title; $('plate').textContent='PLATE　0'+(Object.keys(modes).indexOf(s.mode)+1);
   $('crops').innerHTML=stage?list('shot',{field:'探索',battle:'戦闘'}):old?'':list('view',views);
   $('inks').innerHTML=list('ink',inks);
   let ctx='',prefs='';
   if(one||old){
     const arr=old?archive:d.state?added:Folio.all;
     const main=old?s.id:d.id;
     const definition=Atlas.data[d.id];
     ctx=group(old?'本編と新作の24種＋石像':'生き物手帳',`<button data-step="-1" aria-label="前の対象">‹</button>${select(main,arr,'id','対象')}<button data-step="1" aria-label="次の対象">›</button>`,'walk');
     ctx+=`<div class="intro"><b>${d.job}</b><small>${F.future.includes(s.id)?'将来の登場候補':d.state?'第一章　/　新デザイン':'第一章　/　既存デザイン'}　·　${arr.indexOf(main)+1} / ${arr.length}</small><p>${d.description}</p></div>`;
     if(one&&definition&&Object.keys(definition.variants).length)ctx+=group('姿を選ぶ',button('id',d.id,'通常')+Object.entries(definition.variants).map(([k,label])=>button('id',d.id+':'+k,label)).join(''));
     if(one&&definition){
       const parts=Object.keys(F.point(s.id,'pins')).filter(id=>Object.hasOwn(details,id));
       if(parts.length)ctx+=group('部分拡大',parts.map(k=>button('view',k,details[k])).join(''),'pair');
     }
     if(d.state)ctx+=group('見比べる',button('mode',old?'one':'old',old?'個別表示へ':'本編と並べる')+(back?'<button id="back">元の図版へ</button>':''),'pair');
     else if(back)ctx+='<button id="back">元の図版へ</button>';
     if(old)ctx+='<p class="note">左は本編、右は今回の基本画です。比率は本編のフィンと研究室のフィンを同じ高さに換算します。</p>';
   }else if(stage){
     ctx=group('場所を選ぶ',list('place',Object.fromEntries(Object.entries(places).filter(([k])=>s.shot!=='battle'||F.fights[k]).map(([k,v])=>[k,v[0]]))));
     if(s.shot==='field'){
       ctx+=group('人物の探索倍率',[100,115,120].map(v=>button('size',v,v+'%')).join(''),'pair');
       ctx+=group('配置する対象',s.party.map((id,i)=>select(id,choices,'party'+i,'対象 '+(i+1))).join(''));
       ctx+=`<div class="pair" style="margin-top:8px"><button id="less" ${s.party.length<=1?'disabled':''}>一枠減らす</button><button id="more" ${s.party.length>=8?'disabled':''}>一枠追加</button></div>`;
       ctx+='<p class="note">人物は115%を基準にし、生き物には種類ごとに倍率を設定。横幅を超える場合のみ全体を縮小します。</p>';
     }else ctx+='<p class="note">HP、名前と下部の操作盤の重なりを見るための静止見本です。</p>';
   }else{
     const keys=Object.keys(groups);
     if(pick){
       ctx=group(`選択中　${ids.length} 枠`,'<button id="clear">すべて解除</button><button id="fill">全24種</button>','pair');
       for(const [label,roster] of [['生き物',added],['人物',Folio.all],['静止差分',F.variants]]){
         ctx+=group(label,roster.map(id=>`<button data-pick="${id}" aria-pressed="${ids.includes(id)}">${data[id].name}</button>`).join(''));
       }
     }else{
       ctx=group('収録対象',keys.slice(0,4).map(k=>button('group',k,groups[k][0]+'<small>'+groups[k][1].length+'種</small>',k==='all'?'first':'')).join(''));
       ctx+=group('組み合わせ',keys.slice(4).map(k=>button(k==='libra'?'feature':'group',k,groups[k][0],k==='libra'?'first':'')).join(''));
     }
     prefs=group('並べ方',list('line',{fit:'一覧',large:'大きく',strip:'横一列'}),'pair');
   }
   if(!stage&&!one&&(s.view==='full'||old))prefs+=group('全身の基準',button('equal',false,'実寸比')+button('equal',true,'高さを統一'),'pair');
   prefs+=group('画質',list('lod',{2:'High',1:'標準',0:'軽量'}),'pair');
   if(!stage)prefs+=group('背景',list('bg',bgs),'pair');
   prefs+=`<div class="checks">${old?'':check('names','名前を表示')}</div>`;
   if(!one&&!old&&ids.some(id=>F.future.includes(id))&&s.names&&!stage)prefs+='<p class="note">◇ は将来の登場候補です。</p>';
   prefs+='<p class="note">'+(stage?'舞台は本編の背景を使った配置見本です。':'拡大後はドラッグで移動。倍率を押すと元に戻ります。')+(one||old?' 左右キーで対象を切り替えられます。':' 対象を押すと個別表示になります。')+(s.bg==='clear'&&!stage?' 市松模様は保存されません。':'')+'</p>';
   $('context').innerHTML=ctx;$('prefs').innerHTML=prefs;
   page.setAttribute('aria-label',title+'　'+ids.map(i=>data[i].name).join('、'));
 }
 function paint(){
   raf=0;renders++;
   let a=area.clientWidth,b=area.clientHeight;
   const n=idsFor(s).length,grid=s.mode==='sheet'||s.mode==='pick';
   if(grid&&s.line==='large'){
     const cols=Math.max(2,Math.floor(a/(s.view==='full'?177:215)));
     b=Math.max(b,Math.ceil(n/cols)*(s.view==='full'?345:228));
   }
   if(grid&&s.line==='strip')a=Math.max(a,n*192);
   w=a;h=b;
   page.style.width=w+'px';page.style.height=h+'px';
   area.classList.toggle('clear',s.bg==='clear'&&s.mode!=='stage');
   page.classList.toggle('pan',s.zoom>100);
   document.querySelector('[data-zoom="0"]').textContent=s.zoom+'%';
   const opts=grid?s:{...s,line:'fit'};
   boxes=F.render(page,w,h,opts,Math.min(2,Math.max(1.5,devicePixelRatio)));
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
 function update(part,restore=false){
   const before=s;
   s=clean({...s,...part,...(restore?reset:{})});
   if(restore)area.scrollTo(0,0);
   const prev=document.querySelector('aside');
   const scroll=before?.mode===s.mode?prev.scrollTop:0;
   panel();prev.scrollTop=scroll;saveLink();schedule();
 }
 function step(dir){
   if(!['one','old'].includes(s.mode))return;
   const a=s.mode==='old'?archive:data[s.id].state?added:Folio.all;
   update({id:a[(a.indexOf(s.mode==='old'?s.id:data[s.id].id)+dir+a.length)%a.length]},true);
 }
 function toast(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',3000);}
 function zoom(dir){
   const zoom=dir?Math.min(420,Math.max(50,s.zoom+25*dir)):100;
   s={...s,...(zoom<=100?reset:{}),zoom};saveLink();schedule();
 }
 function action(k,v){
   if(k==='mode'){
     if(v===s.mode)return;
     if(v==='pick'&&back?.mode==='pick'&&s.mode==='one')return update(back);
     if(v==='pick')return update({mode:v,ids:s.mode==='old'?[s.id]:idsFor(s),line:'fit'},true);
     if(v==='old')return update({mode:v,id:s.id==='cat:stone'?s.id:data[s.id].state?data[s.id].id:'libra',equal:true,view:'full'},true);
     if(v==='sheet'&&s.mode==='one'&&back?.mode==='sheet')return update(back,true);
     return update({mode:v},true);
   }
   if(k==='feature'){back={...s};return update({mode:'one',id:v,view:'full'},true);}
   if(k==='group'){back=null;return update({group:v,line:'fit',equal:['all','combat','animal','relic','states'].includes(v)},true);}
   if(k==='lod')v=+v;
   if(k==='id')return update({id:v},true);
   if(k==='place')return update({place:v,party:places[v][1]},true);
   if(k==='equal')v=v==='true';
   if(k==='shot'&&v==='battle'&&!F.fights[s.place])return update({shot:v,place:'library',party:places.library[1]},true);
   update({[k]:v},['line','view','shot'].includes(k));
 }
 function focus(){document.body.classList.toggle('focus');schedule();}
 document.addEventListener('click',async e=>{
   const b=e.target.closest('button');
   if(!b)return;
   const {key,v,zoom:z,step:d,pick:id}=b.dataset;
   if(key)return action(key,v);
   if(d)return step(+d);
   if(z)return zoom(+z);
   if(id)return update({ids:s.ids.includes(id)?s.ids.filter(i=>i!==id):s.ids.concat(id)},true);
   switch(b.id){
     case 'clear':return update({ids:[]},true);
     case 'fill':return update({ids:added},true);
     case 'less':return update({party:s.party.slice(0,-1)},true);
     case 'more':return update({party:s.party.concat(all.find(id=>!s.party.includes(id)))},true);
     case 'restore':case 'hide':return focus();
     case 'back':return update(back);
     case 'copy':{
       const url=saveLink();
       try{await navigator.clipboard.writeText(url);toast('この表示へのリンクをコピーしました');}
       catch{prompt('この表示へのリンク',url);}
       break;
     }
     case 'save':{
       const out=document.createElement('canvas');
       F.render(out,w,h,{...s,line:s.mode==='sheet'||s.mode==='pick'?s.line:'fit'},Math.max(2,3200/Math.max(w,h)));
       const name='Beyond9-'+s.mode+'-'+(s.mode==='sheet'?s.group:s.mode==='stage'?s.place:s.mode==='pick'?'group':s.id)+'-'+s.view+'.png';
       out.toBlob(blob=>{
         if(!blob)return toast('保存できませんでした。表示範囲を小さくしてください。');
         const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
         toast(`PNG　${out.width} × ${out.height}`);
         out.width=1;setTimeout(()=>URL.revokeObjectURL(a.href),30000);
       });
     }
   }
 });
 document.addEventListener('change',e=>{
   const {select:k,pref}=e.target.dataset;
   if(pref)return update({[pref]:e.target.checked});
   if(k?.startsWith('party')){const party=[...s.party];party[Number(k.slice(5))]=e.target.value;update({party});}
   else if(k)update({[k]:e.target.value},true);
 });
 document.addEventListener('keydown',e=>{
   if(e.target.matches('select,input')||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1);
   if(e.key==='h'||e.key==='Escape'&&document.body.classList.contains('focus'))focus();
   if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1:-1);
 });
 page.onpointerdown=e=>{
   if(e.button!==0)return;
   page.setPointerCapture(e.pointerId);
   drag={a:e.clientX,b:e.clientY,x:s.x,y:s.y};
 };
 page.onpointermove=e=>{
   if(!drag)return;
   const dx=e.clientX-drag.a,dy=e.clientY-drag.b;
   if(Math.hypot(dx,dy)>5)drag.moved=true;
   if(s.zoom>100&&drag.moved){
     const lim=(s.zoom/100-1)/2+.05;
     s.x=+Math.max(-lim,Math.min(lim,drag.x+dx/w)).toFixed(4);
     s.y=+Math.max(-lim,Math.min(lim,drag.y+dy/h)).toFixed(4);schedule();
   }
 };
 page.onpointercancel=()=>{drag=null;};
 page.onpointerup=e=>{
   const d=drag;drag=null;
   if(!d||d.moved||s.mode==='one')return saveLink();
   const r=page.getBoundingClientRect(),x=(e.clientX-r.left-w*(.5+s.x))*100/s.zoom+w/2,y=(e.clientY-r.top-h*(.5+s.y))*100/s.zoom+h/2;
   const hit=boxes.find(b=>x>=b.left&&x<b.left+b.wide&&y>=b.top&&y<=b.top+b.high+(b.tag||0));
   if(hit){
     if(s.mode!=='old')back={...s};
     update({mode:'one',id:hit.id,view:s.mode==='stage'?'full':s.view},true);
   }
 };
 function load(){s=clean(Object.fromEntries(new URLSearchParams(location.search)));panel();schedule();}
 window.addEventListener('popstate',load);
 new ResizeObserver(schedule).observe(area);
 load();
 window.gallery={get state(){return {...s}},get draws(){return renders},get boxes(){return boxes},set:input=>update(clean(input))};
})(Book);

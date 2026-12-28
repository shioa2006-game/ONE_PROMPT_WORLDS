/* 状態は URL とメモリのみ。時刻停止後に描き続けない。 */
window.lab=((M,S)=>{
 'use strict';
 const $=id=>document.getElementById(id),canvas=$('stage'),c=canvas.getContext('2d',{alpha:false});
 const params=new URLSearchParams(location.search),valid=(v,choices,d)=>choices.includes(v)?v:d;
 const read=(k,d,lo,hi)=>params.has(k)&&Number.isFinite(+params.get(k))?Math.max(lo,Math.min(hi,+params.get(k))):d;
 const bool=(k,d)=>params.has(k)?params.get(k)!=='0':d;
 const mode=valid(params.get('mode'),Object.keys(S.modes),'A'),id=valid(params.get('id'),M.ids,'fin');
 const choices=()=>s.mode==='field'?['idle','walk','talk','wow','hit']:s.mode==='all'?['special','idle','walk','hit']:s.mode==='trio'?['idle','walk','talk','think','wow','cast','float','hit']:M.actions[s.id];
 const rates=[.1,.25,.5,1,1.5,2],powers=[.7,1,1.18];
 const s={mode,id,mood:valid(params.get('mood'),Object.keys(M.moods),'auto'),
   state:valid(params.get('state'),Object.keys(S.effects),mode==='magic'?'float':'none'),
   bg:valid(params.get('bg'),Object.keys(S.places),mode==='field'?'court':'paper'),
   level:Math.floor(read('level',2,0,3)),power:valid(Number(params.get('power')),powers,1),
   face:read('face',0,0,1)?1:0,lod:Math.round(read('lod',2,0,2)),gear:bool('gear',true),
   names:bool('names',true),guides:bool('guides',false),crop:valid(params.get('crop'),['full','upper','face'],'full'),
   field:read('field',1.15,1,1.2),zoom:read('zoom',1,.45,4),dx:read('dx',0,-6000,6000),dy:read('dy',0,-6000,6000),
   group:[...new Set((params.get('group')||'fin,lotta,uncle').split(',').filter(x=>M.ids.includes(x)))],
   speed:valid(Number(params.get('speed')),rates,1),loop:bool('loop',true),play:bool('play',!matchMedia('(prefers-reduced-motion: reduce)').matches)};
 if(!s.group.length)s.group=[id];
 if(s.mode==='group')s.id=s.group[0];
 s.t=read('t',0,0,S.duration(s));
 s.action=valid(params.get('action'),choices(),choices()[0]);
 const tabs={A:'演出劇場',solo:'個人',trio:'三人組',all:'九体一覧',levels:'動作量',group:'自由比較',magic:'魔法反応',field:'探索',dialogue:'会話'};
 const tab=()=>['A','B','C'].includes(s.mode)?'A':['still','gear'].includes(s.mode)?'group':s.mode;
 const entries=Object.entries,labels={...M.labels,special:'それぞれの見せ場'};
 const options=(dict,current)=>entries(dict).map(([v,label])=>`<option value="${v}" ${String(current)===v?'selected':''}>${label}</option>`).join('');
 const pick=(key,title,dict)=>`<label>${title}<select id="${key}">${options(dict,s[key])}</select></label>`;
 const row=(...items)=>`<div class="row">${items.join('')}</div>`;
 const button=(key,value,label,active)=>`<button data-key="${key}" data-val="${value}" class="${active?'on':''}" aria-pressed="${!!active}">${label}</button>`;
 const menu=(ids,dict)=>Object.fromEntries(ids.map(id=>[id,dict[id]]));
 const stateUrl=()=>{
   const url=new URL(location.href);url.search='';
   for(const [k,v] of entries(s))url.searchParams.set(k,typeof v==='boolean'?+v:typeof v==='number'?+v.toFixed(5):v);
   return url.href;
 };
 let models=[],start=performance.now(),last=start,frames=0,cost=0,ms=0,raf,dirty=true,focus=0;
 function panel(){
   $('tabs').innerHTML=entries(tabs).map(([key,str])=>button('mode',key,str,tab()===key)).join('');
   const story=S.scripts[s.mode],main=tab()==='A',marks=story?.marks||[];
   const individual=['solo','levels','gear','still','group'].includes(s.mode);
   const person=pick('id','人物・魔物',Object.fromEntries(M.ids.map(x=>[x,M.name(x)])));
   const action=pick('action','動作',menu(choices(),labels)),mood=pick('mood','表情',M.moods);
   const direction=pick('face',s.mode==='dialogue'?'司書の位置':'向き',s.mode==='dialogue'?{0:'右席',1:'左席'}:{0:'基本',1:'反対'});
   let html='';
   if(main){
     html='<h3>演出を選ぶ</h3><div class="list">'+['A','B','C'].map((k,i)=>button('mode',k,`<i>${['Ⅰ','Ⅱ','Ⅲ'][i]}</i>${S.modes[k]}<span>${S.scripts[k].seconds} 秒</span>`,s.mode===k)).join('')+'</div>';
   }else if(s.mode==='dialogue')html='<h3>大図書館のふたり</h3>'+row(direction);
   if(story){
     html+=`<p>${S.places[story.place]}　·　${story.tag}</p><div class="steps">${marks.map(([a,n])=>button('seek',a,n,false)).join('')}</div>`;
   }else{
     if(tab()==='group')html+='<div class="steps">'+['group','still','gear'].map(k=>button('mode',k,S.modes[k],s.mode===k)).join('')+'</div>';
     else html+='<h3>'+S.modes[s.mode]+'</h3>';
     if(s.mode==='group'){
       html+='<div class="group">'+M.ids.map(x=>`<label><input type="checkbox" data-person="${x}" ${s.group.includes(x)?'checked':''}>${M.name(x)}</label>`).join('')+'</div><p>選択順に並びます。左の人物を基準に、共通する動作を再生します。</p>';
     }
     if(s.mode==='magic'){
       html+=row(pick('state','魔法の効果',menu(Object.keys(S.effects).slice(1),S.effects)))+'<p>同じ言葉に、五人はどう反応する？</p>';
     }else if(s.mode==='field'){
       html+=row(pick('bg','場所',menu(Object.keys(S.sets),S.places)),pick('field','人物の倍率',{'1':'100%','1.15':'115%','1.2':'120%'}));
       html+=row(pick('action','動作',menu(['idle','walk','talk','wow','hit'],labels)),mood);
     }else if(individual){
       html+=s.mode==='group'?row(action,mood):row(person,action)+row(mood,direction);
       if(s.mode==='solo')html+=row(pick('crop','構図',{full:'全身',upper:'上半身',face:'顔'}),pick('state','重ねる魔法',S.effects));
       if(Atlas.data[s.id])html+='<p>魔物の表情は動作に連動します。</p>';
     }else html+=s.mode==='all'?row(action):row(action,mood);
     if(s.mode!=='field')html+=row(pick('bg','背景',S.places));
   }
   $('panel').innerHTML=html;
   $('levels').innerHTML=S.levels.map((v,i)=>button('level',i,`<b>${i}</b>${v}`,s.level===i)).join('');
   $('levels').hidden=s.mode==='levels';
   $('power').innerHTML=options({'0.7':'やわらかく',1:'標準','1.18':'力強く'},s.power);
   $('lod').innerHTML=[2,1,0].map(i=>`<option value="${i}" ${s.lod===i?'selected':''}>${['Light','Standard','High'][i]}</option>`).join('');
   $('speed').innerHTML=rates.map(n=>`<option value="${n}" ${s.speed===n?'selected':''}>${n} 倍</option>`).join('');
   $('time').max=S.duration(s);
   $('dots').innerHTML=marks.map(([at])=>`<i style="left:${100*at/story.seconds}%"></i>`).join('');
   for(const x of ['loop','names','gear','guides'])$(x).checked=s[x];
   $('legend').hidden=!s.guides;
   if(s.guides)$('legend').textContent='水色は関節、緑は接地、金は道具や口元。破線は静止時の目安。';
   $('title').textContent=story?.title||([individual?M.name(s.id):S.modes[s.mode],s.mode==='magic'?S.effects[s.state]:labels[s.action]].join('　／　'));
   sync();
 }
 function sync(){
   $('zoom').value=s.zoom;$('size').textContent=Math.round(s.zoom*100)+'%';
   $('play').textContent=s.play?'❚❚ 停止':'▶ 再生';
   $('time').value=s.t;
   $('time').style.setProperty('--played',s.t*100/S.duration(s)+'%');
   $('when').textContent=(s.guides?Math.round(100*s.t/S.duration(s))+'%  ':'')+s.t.toFixed(2)+' / '+S.duration(s).toFixed(2)+' s';
 }
 function paint(){
   const start=performance.now();
   c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
   models=S.render(c,s);
   if(s.guides)$('legend').textContent='水色は関節、緑は接地、金は道具や口元。破線は静止時の目安。　'+models.map(({o})=>M.name(o.id)+'・'+labels[o.action]+' '+Math.round(100*o.u)+'%').join('　');
   ms=performance.now()-start;dirty=false;
 }
 function tick(now){
   raf=0;
   if(s.play){
     s.t+=Math.max(0,now-last)/1000*s.speed;
     if(s.t>=S.duration(s)){
       if(s.loop)s.t%=S.duration(s);
       else{s.t=S.duration(s);s.play=false;}
     }
     dirty=true;
   }
   last=now;
   if(dirty){
     paint();sync();cost+=ms;frames++;
     if(!s.play||now-start>=700){
       $('fps').textContent=(s.play?Math.round(1000*frames/(now-start))+' fps · ':'')+(s.play?cost/frames:ms).toFixed(1)+' ms';
       frames=0;cost=0;start=now;
     }
   }
   if(s.play)schedule();
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(tick);}
 function refresh(set=true){
   if(set)panel();
   last=performance.now();dirty=true;schedule();
   history.replaceState(null,'',stateUrl());
 }
 function seek(t){s.t=Math.max(0,Math.min(S.duration(s),t));s.play=false;refresh(false);}
 function home(){s.zoom=1;s.dx=s.dy=0;}
 function toggle(){
   if(!s.play&&s.t>=S.duration(s))s.t=0;
   s.play=!s.play;start=performance.now();frames=cost=0;refresh(false);
 }
 function change(k,v){
   if(k==='seek')return seek(+v);
   if(k==='mode'){
     if(v===s.mode)return;
     home();s.t=0;s.state=v==='magic'?'float':'none';s.mood='auto';s.crop='full';s.face=0;
     if(v==='field'&&!S.sets[s.bg])s.bg='court';
     if(v==='group')s.id=s.group[0];
     s.action=v==='all'?'special':'idle';
   }
   s[k]=typeof s[k]==='number'?+v:v;
   if(k==='id'||k==='action'||k==='crop'){home();if(k!=='crop')s.t=0;}
   if(k==='id'&&s.mode==='group')s.id=s.group[0];
   if(!choices().includes(s.action))s.action=choices()[0];
   refresh();
 }
 function resize(){
   const d=Math.min(2,devicePixelRatio),w=Math.min(2560,Math.max(640,Math.round(canvas.clientWidth*d)));
   if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*9/16);}
   dirty=true;schedule();
 }
 const downloads={png:1,strip:8};
 function save(n){
   const el=document.createElement('canvas'),g=el.getContext('2d');
   const w=n===1?2560:800,h=w*9/16;
   el.width=n===1?w:w*2;el.height=n===1?h:(h+44)*4;
   for(let i=0;i<n;i++){
     const t=n===1?s.t:S.duration(s)*i/(n-1);
     g.save();g.translate(i%2*w,Math.floor(i/2)*(h+44));
     if(n>1){g.fillStyle='#172b42';g.fillRect(0,h,w,44);Plays.type(g,t.toFixed(2)+' s',17,h+20,20,'#fff2c7');}
     g.scale(w/1600,h/900);g.beginPath();g.rect(0,0,1600,900);g.clip();S.render(g,{...s,t});g.restore();
   }
   el.toBlob(blob=>{
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);
     a.download=`Beyond9-${s.mode}-${s.id}-${n===1?s.t.toFixed(2):'8frames'}.png`;
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
   });
 }
 document.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.key)return change(b.dataset.key,b.dataset.val);
   switch(b.id){
     case 'prev':seek(s.t-1/60);break;
     case 'next':seek(s.t+1/60);break;
     case 'play':toggle();break;
     case 'reset':s.t=0;refresh(false);break;
     case 'home':home();refresh(false);break;
     case 'link':{
       const url=stateUrl();history.replaceState(null,'',url);
       try{await navigator.clipboard.writeText(url);$('msg').textContent='コピーしました';setTimeout(()=>$('msg').textContent='',2500);}
       catch{prompt('共有するURL',url);}break;
     }
     default:if(downloads[b.id])save(downloads[b.id]);
   }
 });
 document.addEventListener('change',e=>{
   const el=e.target,key=el.id;
   if(el.dataset.person){
     const id=el.dataset.person;
     if(el.checked)s.group.push(id);
     else if(s.group.length>1)s.group=s.group.filter(k=>k!==id);
     s.id=s.group[0];s.action=valid(s.action,choices(),'idle');refresh();
   }else if(el.type==='checkbox')change(key,el.checked);
   else if(el.tagName==='SELECT')change(key,el.value);
 });
 $('time').oninput=e=>seek(+e.target.value);
 $('zoom').oninput=e=>{s.zoom=+e.target.value;sync();dirty=true;schedule();};
 $('zoom').onchange=()=>refresh(false);
 document.addEventListener('keydown',e=>{
   if(/SELECT|INPUT/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.code==='Space'){e.preventDefault();toggle();}
   else if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();seek(s.t+(e.code==='ArrowRight'?1:-1)/60);}
 });
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);focus=[e.clientX,e.clientY,s.dx,s.dy];};
 canvas.onpointermove=e=>{
   if(!focus)return;
   s.dx=focus[2]+(e.clientX-focus[0])*1600/canvas.clientWidth;
   s.dy=focus[3]+(e.clientY-focus[1])*900/canvas.clientHeight;
   dirty=true;schedule();
 };
 canvas.onlostpointercapture=()=>{focus=0;refresh(false);};
 canvas.onwheel=e=>{
   e.preventDefault();
   const z=Math.max(.45,Math.min(4,s.zoom*Math.exp(-e.deltaY*.001)));
   s.dx+=(1-z/s.zoom)*(e.offsetX*1600/canvas.clientWidth-800-s.dx);
   s.dy+=(1-z/s.zoom)*(e.offsetY*900/canvas.clientHeight-450-s.dy);
   s.zoom=z;sync();dirty=true;schedule();
 };
 new ResizeObserver(resize).observe(canvas);
 document.addEventListener('visibilitychange',()=>{last=performance.now();});
 resize();panel();paint();last=performance.now();
 return {s,paint,refresh,stateUrl,seek,save,get models(){return models;},get cost(){return ms;},first:performance.now()};
})(Motion,Stage);

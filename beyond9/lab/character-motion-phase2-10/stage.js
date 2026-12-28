/* 出力も画面も同じ 1600×900 の舞台。装備・身体の印は舞台上で拡大して確認できる。 */
window.Stage=((M,P)=>{
 'use strict';
 const modes={A:'ロッタとトランク',B:'町の職人たち',C:'石橋の谷の雷',solo:'個人',trio:'主人公三人',all:'全九体',levels:'動作量',still:'静止と演技',gear:'装備の有無',group:'自由比較',magic:'魔法反応',field:'探索',dialogue:'会話'};
 const levels=['静止','控えめ','標準','豊か'];
 const effects={none:'なし',float:'浮遊',sleep:'睡眠',wet:'水に濡れる',flower:'花が咲く',small:'縮小',big:'巨大化'};
 const places={paper:'生成り',navy:'夜紺',white:'白',court:'学院の中庭',town:'ソルベリ',library:'大図書館',gorge:'石橋の谷',ruin1:'しずかな書庫',forest:'シダルの森'};
 const sets={court:['fin','lotta','nils','hegel'],town:['fin','lotta','nils','uncle','borg'],library:['fin','nils','hegel','shimi'],gorge:['fin','lotta','nils','shika'],ruin1:['fin','lotta','nils','yoroi'],forest:['fin','lotta','nils','shika']};
 const {type,scripts}=Plays;
 const duration=s=>scripts[s.mode]?.seconds||6;
 const human=id=>!!Folio.data[id];
 const ratio=id=>Folio.data[id]?.scale||({shimi:.43,shika:1.62,yoroi:1.23})[id];
 const fit=(id,w,h)=>{
   const width={shimi:3.65,shika:1.45,yoroi:1.94,uncle:1.18,borg:1.28,hegel:.73}[id]||.91;
   return Math.min(h*(id==='yoroi'?.78:id==='hegel'?.92:1),w/width);
 };
 function guides(c,{pts:v,bounds:b}){
   c.save();c.setLineDash([7,6]);c.lineWidth=2;c.strokeStyle='#9256e4';c.strokeRect(b.x,b.y,b.w,b.h);
   c.setLineDash([]);c.strokeStyle='#e13e40';c.lineWidth=3;
   for(const group of ['shoulder elbow wrist grip tip','shoulder2 elbow2 wrist2 hand','head eyes bill','shoulder knee1 hoof1','hip knee3 hock3 hoof3','mouth '+Array.from({length:9},(_,i)=>'segment'+(i+1)).join(' ')+' tail']){
     let last;
     for(const key of group.split(' ')){
       const p=v[key];
       if(last&&p)P.line(c,[[last.x,last.y],[p.x,p.y]],'#e13e40b0',2);
       last=p;
     }
   }
   for(const [key,q] of Object.entries(v)){
     const hot=['tip','glyph','mouth','impact','support','horn'].includes(key);
     P.e(c,q.x,q.y,hot?9:6,hot?9:6,hot?'#ffcd35':q.planted?'#54ef9b':'#5de6f8','#182642',2);
   }
   c.restore();
 }
 function render(c,s){
   const {mode,t,id,action}=s,scene=scripts[mode],models=[];
   const bg=scene?.place||(mode==='field'&&!sets[s.bg]?'court':s.bg),world=!!sets[bg];
   c.save();c.lineCap=c.lineJoin='round';
   if(world)Atelier.land(c,bg,s.level?t:0);
   else{
     c.fillStyle=bg==='navy'?'#182840':bg==='white'?'white':P.lg(c,0,0,0,900,'#fff9ea','#fffdf5','#f6ecd9');
     c.fillRect(0,0,1600,900);
   }
   const tags=[];
   const draw=(who,x,y,h,opts={})=>{
     const v={level:s.level,lod:s.lod,gear:s.gear,face:s.face,power:s.power,action,t,state:s.state,mood:s.mood,...opts};
     if(!M.actions[who].includes(v.action))v.action='idle';
     const data=M.draw(c,who,x,y,h,v);models.push(data);
     return data;
   };
   const tag=(x,y,str)=>tags.push([x,y,str]);
   c.save();c.translate(800+s.dx,450+s.dy);c.scale(s.zoom,s.zoom);c.translate(-800,-450);
   let overlay;
   if(scene)overlay=Plays.scene(c,s,draw);
   else if(mode==='solo'){
     const h=fit(id,1440,s.state==='big'||action==='float'||s.state==='float'?568:744);
     const m=Atlas.data[id],factor=s.crop==='face'?3.48:s.crop==='upper'?1.81:1;
     const eye=human(id)?(1004-Folio.data[id].eye)/1000:({shimi:.46,shika:.59,yoroi:.85})[id];
     const off=m?({shimi:-.62,shika:-.235,yoroi:0})[id]:0;
     const H=h*factor;
     draw(id,800-(s.face===1?-1:1)*off*H*(factor>1?1:0),factor===1?818:eye*H+(factor>2?425:256),H);
   }else if(mode==='field'){
     const cast=sets[bg];
     cast.forEach((who,i)=>{
       const x=152+(i+.5)*1296/cast.length,y=695-61*(i%2);
       draw(who,x,y,183*ratio(who)*s.field,{face:0});
       tag(x,y+44,M.name(who));
     });
   }else if(mode==='all'){
     M.ids.forEach((who,i)=>{
       const x=270+530*(i%3),y=234+297*Math.floor(i/3);
       const a=action==='special'?['cast','raise','page','strike','point','warn','eat','bolt','guard'][i]:action;
       draw(who,x,y,fit(who,497,a==='float'?172:208),{action:a});
       tag(x,y+33,M.name(who));
     });
   }else{
     const list=({trio:M.ids.slice(0,3),magic:M.ids.slice(0,5),still:[id,id],gear:[id,id],levels:[id,id,id,id],group:s.group})[mode];
     const dx=1540/list.length;
     const common=Math.min(...list.map(who=>fit(who,dx,mode==='magic'?512:639)/ratio(who)));
     list.forEach((who,i)=>{
       const x=mode==='magic'?[132,403,669,965,1378][i]:30+dx*(i+.5),extras={};
       let text=M.name(who);
       if(mode==='levels'){extras.level=i;text=i+'  '+levels[i];}
       if(mode==='still'){extras.level=i?s.level:0;text=i?'演技':'図録';}
       if(mode==='gear'){extras.gear=!i;text=i?'装備なし':'装備あり';}
       if(mode==='magic'){
         extras.action=s.state==='float'?'float':'idle';
         extras.mood='auto';extras.face=0;
       }
       let h=common*ratio(who);
       if(['still','gear','levels'].includes(mode))h=fit(who,dx,625);
       if(mode==='magic')h=Math.min(ratio(who)*319,who==='uncle'?335:393);
       const y=mode==='magic'?705:743;
       draw(who,x,y,h,extras);
       tag(x,y+70,text);
     });
   }
   if(s.guides)models.forEach(m=>guides(c,m));
   c.restore();
   if(overlay)overlay();
   if(s.names)for(const [x,y,str] of tags){
     const dark=bg==='navy'||world;
     if(world)P.rr(c,x-str.length*15-25,y-23,str.length*30+50,46,23,'#14233ac9');
     type(c,str,x,y,mode==='all'?27:31,dark?'#fff6e4':'#463344','center','serif');
   }
   c.restore();
   return models;
 }
 return {modes,levels,effects,places,sets,scripts,render,duration,ratio};
})(Motion,HV.pen);

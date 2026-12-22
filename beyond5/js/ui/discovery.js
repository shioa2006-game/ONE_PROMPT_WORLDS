// ひらめきの見開き。名前ときっかけは発見時のもの、材料と配置状況は開いたときのもの。
const Discovery=(()=>{
 'use strict';
 const {act,face,esc}=Panels;
 const G=Glyphs.html;
 const branch='<svg aria-hidden="true" viewBox="0 0 110 24" fill="currentColor">'+
  '<path d="M2 14q34-9 68 0q18 6 37-5Q92 24 69 16Q42 8 2 14"/>'+
  '<path d="M77 14Q62 2 47 6Q62 15 77 14M89 13Q78 2 62 2Q72 11 89 13M92 11Q94 2 106 1Q103 9 92 11M69 17Q55 14 43 22Q55 24 69 17"/>'+
  '<path d="m34 7 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/></svg>';

 function supplies(s,k,placed){
  if(placed)return '<p class="ready">配置済み　移動できます</p>';
  const q=Craft.price(s,k);
  if(!q)return '<p>作り方を確認できません</p>';
  if(q.kit)return '<p class="ready">持参品を使えます</p>';
  const need={...q.use},lack=Craft.lacking(s,q);
  if(q.coin)need.coin=q.coin;
  const parts=Object.entries(need).map(([g,n])=>'<span>'+G(g,32)+Craft.names[g]+' <b>×'+n+'</b></span>');
  const missing=Object.entries(lack).map(([g,n])=>Craft.names[g]+' ×'+n).join('・');
  return '<div class="materials">材料'+parts.join('')+'</div>'+
   (missing?'<p class="missing">不足　'+missing+'</p>':'<p class="ready">材料が揃っています</p>')
 }
 function item(s,k,b){
  const title=Craft.title(k),placed=Ground.permanent(k)&&b?.find(k);
  return '<section class="design">'+
   '<div class="drawing" aria-hidden="true"><i></i><canvas data-sketch="'+k+'"></canvas><i></i></div>'+
   '<div class="plan"><h3>'+esc(title)+'</h3><p class="purpose">'+esc(Ground.specs[k][4]).replace(/([。 、])(?=.)/g,'$1<wbr>')+'</p>'+
   supplies(s,k,placed)+
   '<button data-act="tryItem" data-arg="'+k+'" aria-label="'+title+'を建築メニューで見る">'+G('build',32)+'建築メニューで見る<span> ›</span></button></div></section>'
 }
 function page(s,f,b){
  const items=f.items.filter(k=>Object.hasOwn(Ground.specs,k)&&Craft.known(s,k));
  const title=f.who===4?'新しい作り方を教わった':'新しい作り方をひらめいた';
  return '<article class="folio">'+
   '<header><h2 id="subject">'+branch+title+branch+'</h2>'+
   '<div class="origin">'+face(f.who,true,64)+'<strong>'+esc(Camp.names[f.who])+'</strong><span>'+esc(f.cause)+'</span></div></header>'+
   '<div class="leaves">'+items.map(k=>item(s,k,b)).join('')+'</div>'+
   '<footer>'+act('prev','前へ')+'<small>'+esc(f.day)+'日目 '+esc(f.at)+'</small>'+
   (f.seen?'':act('close','あとで'))+act('next',f.seen?'閉じる':'確認して戻る','','gold')+'</footer></article>'
 }

 // 建築棚と同じ原画をいったん3倍で描く。余白を除き、原画の1ドットを整数倍で見せる。
 function paint(parent){
  for(const canvas of parent.querySelectorAll('[data-sketch]')){
   const src=document.createElement('canvas');
   src.width=336;src.height=360;
   Scene.icon(src,canvas.dataset.sketch);
   const ctx=src.getContext('2d'),pixels=ctx.getImageData(0,0,src.width,src.height).data;
   let x0=src.width,y0=src.height,x1=0,y1=0;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
    const x=(i>>2)%src.width,y=Math.floor((i>>2)/src.width);
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
   }
   const w=x1-x0+1,h=y1-y0+1;
   if(w<1||h<1)continue;
   const box=canvas.parentElement;
   const scale=Math.max(1,Math.min(8,Math.floor(((box.clientWidth||300)-32)*3/w),Math.floor(((box.clientHeight||150)-8)*3/h)));
   canvas.width=Math.round(w*scale/3);canvas.height=Math.round(h*scale/3);
   box.style.setProperty('--picture',canvas.height+'px');
   const g=canvas.getContext('2d');
   g.imageSmoothingEnabled=false;
   g.drawImage(src,x0,y0,w,h,0,0,canvas.width,canvas.height)
  }
 }
 return {page,paint}
})();

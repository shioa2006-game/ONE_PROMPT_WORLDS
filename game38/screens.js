(() => {
'use strict';
const {c,tau,sin,cos,ivory,gold,mint,night,poly,path,ell,circle,box,place,end,gradient,glow,star,ray,diamond,rim,glyph,serif,latin,sans,label,shade}=Ink;
const {color,clamp,seals,names,notes,part,chapters,nights,spirits,delay,cd}=Weave;
const g=Game, soft='#bdcfdd', dim='#869bb2',deep='#091327',edge='#a99570',sky='#b4e6fc';
const pad=n=>String(n).padStart(2,'0');
const regular=(s,x,y,size=19,col=soft,align='center')=>label(s,x,y,size,col,align,sans,600);
const roman=(s,x,y,size=16,col=gold,ls=2,align='center')=>label(s,x,y,size,col,align,latin,500,ls);
function hit(id,x,y,w,h){
  if(!id)return false;
  g.buttons.push({id,x,y,w,h});
  const m=g.pointer;
  return !g.page||g.modal?m.x>=x&&m.x<x+w&&m.y>=y&&m.y<y+h:false;
}
function line(x,y,len,col=edge){
  const grad=gradient(x-len/2,y,x+len/2,y,col+'00',col,col+'00');
  box(x-len/2,y,len,1.35,grad);
}
function ornament(x,y,w){
  place(x,y);
  for(const d of [1,-1]){
    place(0,0,d,1);
    poly([12,0,w*.5,0],null,gradient(0,0,w/2,0,gold,gold+'00'),1.3);
    diamond(24,0,3,gold);
    poly([33,0,42,-4,59,0,42,4,33,0],null,gold);
    end();
  }
  star(0,0,11,gold);end();
}
function cut(x,y,w,h,d=12,fill=deep,col=edge,l=1.3){
  poly([x+d,y,x+w-d,y,x+w,y+d,x+w,y+h-d,x+w-d,y+h,x+d,y+h,x,y+h-d,x,y+d,x+d,y],fill,col,l);
}
function panel(x,y,w,h){
  cut(x,y,w,h,24,gradient(x,y,x,y+h,'#122944fa','#071529fa','#0e1b34fc'),gold,1.5);
  cut(x+7,y+7,w-14,h-14,20,null,'#b4976777',1);
  for(const i of [x+22,x+w-22])for(const j of [y+22,y+h-22])star(i,j,8,gold);
  ornament(x+w/2,y,325);ornament(x+w/2,y+h,325);
}
function btn(id,txt,x,y,w,h=58,primary=false,size=22){
  const hover=hit(id,x-w/2,y-h/2,w,h);
  const border=hover?ivory:id?gold:'#65768e';
  const back=primary?gradient(x,y-h/2,x,y+h/2,hover?'#fff5d6':'#ffedba',hover?'#ffe7ab':'#edc47c',hover?'#f4ca85':'#dba85d'):
    gradient(x,y-h/2,x,y+h/2,hover?'#264965':'#152e48f7',hover?'#143455':'#0a192cf8');
  if(primary||hover)glow(x,y,w*.8,primary?gold:mint,.19,h*1.6);
  cut(x-w/2-4,y-h/2-4,w+8,h+8,h*.34,'#061526dd',border,1.1);
  cut(x-w/2,y-h/2,w,h,h*.31,back,primary?'#ffe7b0':border,1.25);
  const col=primary?'#2b2031':id?ivory:dim;
  if(w>200)for(const d of [-1,1])star(x+d*(w/2-24),y,7,primary?'#806136':gold);
  label(txt,x+1,y+2,size,col,'center',serif,700,1.6);
}
function icon(id,x,y,kind){
  const hover=hit(id,x-27,y-27,54,54);
  place(x,y);
  circle(0,0,24,hover?'#284460':'#0b1c32e6',hover?ivory:edge,1.45);
  const col=hover?ivory:gold;
  if(kind==='sound'){
    path('M-14 -4 L-9 -4 L-3 -10 L-3 10 L-9 4 L-14 4Z',col);
    if(g.mute)path('M3 -5 L13 5 M3 5 L13 -5',null,col,2);
    else for(const r of [7,12])ray(-1,0,r,-.82,.82,col,2);
  }else if(kind==='pause'){
    for(const j of [-5,5])box(j-2,-9,4,18,col,null,0,1);
  }else if(kind==='help')label('?',0,1,28,col,'center',latin);
  else path('M-8 -8 L8 8 M-8 8 L8 -8',null,col,2);
  end();
}
function small(id,txt,x,y,w=190){
  const hover=hit(id,x-w/2,y-19,w,38);
  label(txt,x,y,20,hover?ivory:soft);
  line(x,y+17,w,hover?ivory:edge);
}
function wreath(x,y,s,t){
  place(x,y,s);
  glow(0,0,84,gold,.29);
  circle(0,0,32,null,gold,1.4);diamond(0,0,45,null,gold);
  star(0,0,57,gold,0,.8);star(0,0,34,ivory,.785);
  for(const j of [-1,1]){
    place(0,0,j,1);
    path('M44 0 Q94 -1 121 -26 Q93 3 55 6 Q105 11 142 -7 M55 -6 Q86 -11 91 -20 M29 26 Q53 30 88 18',null,gold,1.2);
    diamond(60,0,3,gold);star(122,-27,7+2*sin(t),ivory);end();
  }
  diamond(0,0,10,night,gold);star(0,0,8,mint);
  end();
}
function title(){
  const t=g.t,x=765;
  Vista.draw(c,t,0,'title');
  box(0,0,1600,900,gradient(0,603,0,900,'#02081500','#0208157a'));
  glow(730,307,497,'#030f2b',.77,232);
  // 杖から流れる二本の星糸
  for(let j=0;j<2;j++){
    const pos=u=>[415+844*u,431+43*sin(4.4*u)-134*u**5+(j?21:0)*sin(u*12)+7*sin(t+9*u)];
    const p=[];
    for(let i=0;i<=100;i++)p.push(...pos(i/100));
    poly(p,null,gradient(410,0,1240,0,'#cfffff','#ffeeacbd','#c4f9ff00'),j?.9:1.45);
    for(let i=0;i<32;i++){
      const k=(i*.713+t*(.042+j*.03))%1,[a,b]=pos(k);
      star(a,b+sin(i*37)*19,2+4*(.5+.5*sin(t*2+i*76)),j?mint:ivory,.23);
    }
  }
  Witch.draw(c,t,{mode:'title',color:'#70eeff'});
  wreath(x,161,1,t);
  place(x,293);
  shade('#021233',18,6);
  const titleColor=gradient(0,-55,0,61,'#fff7cc','#fffdf4','#fff4cb','#edbd6a');
  [...'星織りの魔女'].forEach((ch,i)=>{
    const sm=i===2||i===3,offset=[-279,-158,-51,39,145,267][i];
    label(ch,offset,sm?9:0,sm?88:121,titleColor,'center',serif,700);
  });
  end();
  place(0,0);shade('#061130',7,3);
  roman('T H E   S T A R W E A V E R',x+3,387,22,ivory,4);
  for(const d of [-1,1]){line(x+d*265,386,150,gold);star(x+d*220,386,8,gold);}
  end();
  place(0,0);shade('#000c24',8,2);
  roman('ONE PROMPT WORLDS',61,48,16,ivory,3,'left');
  star(39,46,10,gold);roman('Nº 38',324,48,17,gold,2,'left');end();
  icon('sound',1544,54,'sound');
  const text=g.save.finish?'夜空をもう一度':g.exists?'研究をつづける':'研究をはじめる';
  btn('play',text,800,692,344,68,true,27);
  if(g.exists){
    regular(g.save.finish?'全十二夜　完結　 ·　魔法 '+g.found+' / 36':'第 '+pad(g.save.n+1)+' 夜　 ·　魔法 '+g.found+' / 36',800,622,19,ivory);
    small('restart','最初から',900,780,143);
  }
  small('help','遊び方',g.exists?700:800,780,145);
  if(g.readOnly) regular('この環境では記録を保存できません',800,850,18);
}
function top(){
  const s=g.sky,n=s.n,l=s.lab,t=g.t;
  box(0,0,1600,143,gradient(0,0,0,143,'#050f23fc','#061329dd','#06132900'));
  place(57,56);
  diamond(0,0,38,'#0e2341e8',edge,1.5);diamond(0,0,32,null,gold,1);
  roman(pad(n+1),1,2,30,ivory,0);end();
  roman('NIGHT   /   '+chapters[part(n)],107,36,17,gold,1.9,'left');
  label(nights[n][0],105,72,28,ivory,'left');
  if(l){
    label('試し撃ち',800,35,24,mint,'center',serif,700,3);
    for(const d of [-1,1]){line(800+d*146,32,148);star(800+d*85,32,7,gold);}
    regular(nights[n][1],800,74,20,ivory);
  }else{
    const b=s.boss;
    if(b){
      label(spirits[s.act],802,36,24,'#ffdacb');
      box(565,67,470,10,'#301939',edge);
      box(566,68,468*clamp(b.hp/b.max,0,1),8,gradient(565,0,1035,0,'#ec5474','#ffb484'));
    }else{
      roman('WAVE   '+pad(s.wave)+' / '+pad(s.groups.length),800,36,22,ivory,2.6);
      for(let i=0;i<s.groups.length;i++){
        const x=800+29*(i-(s.groups.length-1)/2);
        diamond(x,69,7,i<s.wave?gold:night,edge);if(i===s.wave-1)star(x,69,13,ivory);
      }
    }
    regular('結界',42,136,20,ivory,'left');
    roman(s.hp+' / '+s.maxHP,287,136,21,g.hurt?'#ff9b95':mint,1,'right');
    for(let i=0;i<s.maxHP;i++)diamond(49+i*17.5,168,8,i<s.hp?g.hurt?'#ff9b95':mint:'#17354e','#85decb',1);
  }
  const hover=hit('book',1210,25,208,60);
  cut(1210,25,208,60,13,hover?'#22425b':'#0e2037ed',edge);
  place(1244,53);
  path('M0 -10 Q-7 -16 -17 -14 L-17 10 Q-6 9 0 15 Q6 9 17 10 L17 -14 Q6 -16 0 -10 L0 14',null,gold,1.7);
  star(-9,-2,5,gold);path('M5 -6 L12 -7 M5 0 L12 -1',null,gold,1.3);end();
  label('魔法書',1274,56,21,ivory,'left');roman(g.found+'/36',1377,56,19,gold,.7);
  icon('sound',1468,55,'sound');icon('pause',1542,55,'pause');
  if(s.chain>2&&!l){
    place(163,247);shade('#101730',6);
    roman(s.chain+'   CHAIN',0,0,26,gold,1);end();
  }
  if(g.freed){
    const y=l?174:313,h=hit('stars',35,y-28,253,56);
    cut(35,y-28,253,56,15,h?'#22435d':'#0a1935d9',g.summon>=0?gold:edge);
    star(67,y,14,gold);star(82,y-10,6,mint);
    label(g.summon>=0?spirits[g.summon]:'星座魔法',166,y+2,22,g.summon>=0?mint:ivory);
    if(g.summon>=0){
      for(let i=0;i<3;i++)diamond(244+i*13,y,5,i<3-s.summonWait?gold:deep,edge);
    }else roman('?',254,y+3,23,gold);
    if(l){
      const i=Math.max(0,g.summon>=0?g.summon:g.freed-1);
      regular(g.summon>=0?'写し星と一緒に召喚':spirits[i]+'の手掛かり',163,y+58,19,gold);
      regular(g.summon>=0?Weave.contracts[i][1]:Weave.contracts[i][0],163,y+93,18,ivory);
    }
  }else if(l){
    const pts=[[65,205],[127,162],[185,194],[256,145]];
    poly(pts.flat(),null,'#d7eaff98',1.3);
    pts.forEach(([x,y],j)=>{
      const k=.5+.5*sin(t*2+j);
      glow(x,y,21+k*9,j?sky:gold,.6);star(x,y,9+k*6,j?sky:gold);
    });
    label('四つの星座を取り戻そう',160,255,20,ivory);
    roman('01   —   12',159,293,17,gold,3);
  }
}

function sealDisk(x,y,i,r,active,locked=false){
  const col=locked?'#53647a':color(i);
  glow(x,y,r*1.8,col,active?.45:.15);
  circle(x,y,r+4,'#071528f9',active?ivory:locked?'#4b6170':edge,active?2.5:1.4);
  circle(x,y,r,gradient(x,y-r,x,y+r,col+(active?'8f':'37'),night,col+'29'),col,1.3);
  if(!locked){
    for(let j=0;j<4;j++)star(x+cos(j*tau/4)*r,y+sin(j*tau/4)*r,4,col);
    glow(x,y,r*.84,col,.25);
    glyph(x,y,r*.68,i);if(active)ray(x,y,r+7,g.t*3,g.t*3+2.4,col,2.5);
  }else {
    place(x,y);ray(0,-3,8,Math.PI,tau,'#8496af',2.4);
    box(-12,-3,24,18,'#73869b',null,0,3);diamond(0,5,3,deep);end();
  }
}
function pair(x,y,id,r){
  if(id===null)return;
  for(const j of [0,1]){
    const i=j?id%6:Math.floor(id/6);
    circle(x+j*(r*2+12),y,r,night,color(i),1.4);
    glyph(x+j*(r*2+12),y,r*.66,i);
  }
}
function echo(x,y){
  const id=g.save.echo,cd=g.sky.echoCool;
  const h=hit('copy',x-141,y-27,282,54);
  cut(x-141,y-27,282,54,11,h?'#1e4457':'#102840',h?ivory:'#699b9e');
  pair(x-117,y,id,15);
  regular(id===null?'未設定':names[id],x-50,y,18,mint,'left');
  regular('写す',x+110,y,18,ivory);
  box(x-124,y+20,248*clamp(1-cd/delay(g.found),0,1),2,mint);
}
function deck(){
  const s=g.sky,l=s.lab,t=g.t,cur=g.save.cur;
  const a=g.first??(cur!==null?Math.floor(cur/6):null), b=g.first!==null||cur===null?null:cur%6;
  box(0,710,1600,190,gradient(0,710,0,900,'#050c1b00','#060e20fa','#071222'));
  cut(-27,732,1654,205,22,gradient(0,732,0,900,'#142942fa','#071227','#091829'),edge);
  line(800,739,1600,gold);
  for(const x of [410,1190]){
    box(x,736,1.5,164,gradient(0,738,0,900,edge+'00',gold,edge+'00'));
    diamond(x,816,5,gold);
  }
  const left=g.first!==null?'二つ目の印を':cur===null?'印を選ぼう':g.save.found.includes(cur)?names[cur]:'未知の魔法';
  label(left,37,775,28,ivory,'left');
  if(g.first!==null)small('cancel','取消',344,774,80);
  else if(cur!==null&&a!==b)small('flip','入れ替え',322,775,121);
  for(const j of [0,1]){
    const i=j?b:a,y=824+41*j;
    const col=i===null?soft:color(i);
    if(i!==null)glyph(52,y,15,i);else diamond(52,y,13,null,col);
    regular(j?'後':'先',90,y,18,col);
    regular(i===null?(j?'命中の効果':'魔法の飛び方'):seals[i][j?4:2],121,y,19,ivory,'left');
    if(i!==null)regular(seals[i][j?5:3],186,y,18,soft,'left');
  }
  let over=-1;
  for(let i=0;i<6;i++){
    const x=488+i*125,y=805, locked=i>=g.limit;
    const hover=hit(locked?'locked'+i:'rune'+i,x-56,750,112,138);
    if(hover)over=i;
    const active=g.first===i||(!locked&&hover);
    sealDisk(x,y,i,39,active,locked);
    if(!locked) {
      circle(x-35,y-28,13,night,edge);roman(String(i+1),x-35,y-27,16,ivory,0);
      label(seals[i][0],x,873,23,color(i));
    }else roman('NIGHT '+pad([0,0,0,2,4,7][i]),x,872,15,dim,1.1);
  }
  if(l){
    btn(g.ready?'fight':'',g.ready?'夜を迎える':'試し撃ちしよう',1395,787,269,54,g.ready,23);
    if(g.hasEcho)echo(1395,858);
    else regular('結界を守れば、次の夜へ',1395,854,19,gold);
  }else if(g.hasEcho){
    label('写し星',1395,768,22,gold,'center',serif,700,3);
    echo(1395,822);
    regular('長押し中に自動で発射',1395,874,18,soft);
  }else{
    label('左の結界を守ろう',1395,793,23,gold);
    regular('空を長押しで連射',1395,841,22,ivory);
  }
  if(over!==-1){
    const f=seals[over],first=g.first===null;
    tip(over>=g.limit?'第 '+pad([0,0,0,2,4,7][over])+' 夜から使える印':
      (first?'先の印　':'後の印　')+f[0]+'・'+f[first?2:4]+'　｜　'+f[first?3:5],over>=g.limit?soft:f[1]);
  }else if(g.hover==='copy')tip('今の魔法を写す　｜　長押し中、およそ '+delay(g.found).toFixed(1)+' 秒ごとに追加発射',mint);
  else if(g.first!==null)tip('後の印を選ぼう　　同じ印を重ねてもいい',color(a));
  else if(cur===null)tip('下の印を二つ選ぼう　　同じ印も選べる',ivory);
  else if(!g.ready)tip('空の影を狙って長押し　　新しい魔法を放とう',mint);
  else if(g.toast){
    const m=g.toast;place(0,0);c.globalAlpha=Math.min(1,m.time*3,(m.d-m.time)*12+.2);
    const y=l?619:650;
    box(330,y,940,729-y,gradient(330,0,1270,0,'#06122500','#061225e8','#061225ed','#061225e8','#06122500'));
    label(m.head,800,l?654:672,l?28:24,m.col);regular(m.sub,800,l?695:708,l?20:18,ivory);
    end();
  }else if(l){
    tip(g.hasEcho?(g.save.echo===cur?'今の術を写し中　　別の印を選んで一緒に放とう':
      '長押しで「'+names[cur]+'」と写し星「'+names[g.save.echo]+'」を発射'):
      g.found===1?'印を選び直して試すか、右下から夜を迎えよう':
      '空を長押しで連射　　魔法書で発見した術を選べる',soft);
  }
}
function tip(text,col){
  box(294,654,1012,67,gradient(294,0,1306,0,'#06122500','#061225ef','#061225f2','#061225ef','#06122500'));
  label(text,800,690,23,col,'center',serif,600,1.25);
}
function play(){
  const {t,sky:s,aim,flash,hurt,snap}=g;
  const id=g.save.cur, col=id===null?mint:color(Math.floor(id/6));
  place(sin(t*111)*(hurt*6+snap*3),cos(t*96)*(hurt*4+snap*2));
  Vista.draw(c,t,s.act,'play');
  place(0,0);
  if(s.ended)c.globalAlpha=g.slow>0?Math.min(1,g.slow*(s.hp?1.8:3)):.12;
  Spark.field(s,t,hurt);
  end();
  if(s.ended&&s.hp&&g.slow){
    const u=1-g.slow;
    place(s.boss?.x??930,s.boss?.y??398);
    glow(0,0,296,gold,sin(u*Math.PI)*.7);
    if(s.boss){
      c.globalAlpha=sin(u*Math.PI);
      Beasts.beast(s.act,t,true);
    }
    Spark.dust(331,u,68,gold,t*.18);
    star(0,0,146*g.slow,ivory);
    end();
  }
  Witch.draw(c,t,{mode:'play',angle:Math.atan2(aim.y-468,aim.x-303),color:col,cast:flash,hurt,act:s.act});
  if(g.hasEcho&&g.save.echo!==null){
    const y=360+cos(t*2)*6,ec=color(g.save.echo%6);
    glow(315,y,40,ec,.43);
    circle(315,y,17,deep,ec);star(315,y,15,ec);
    ray(315,y,22,-1.57,-1.57+tau*clamp(1-s.echoCool/delay(g.found),0,1),ec,2.6);
  }
  end();
  if(hurt)box(0,0,1600,745,gradient(0,0,720,0,'#fb3259'+Math.round(110*hurt).toString(16).padStart(2,'0'),'#fb325900'));
  top();deck();
  if(g.onField&&!g.page&&g.playing&&g.hover!=='stars'){
    const x=g.aim.x,y=g.aim.y;
    if(id!==null&&g.first===null){
      const a=Math.floor(id/6);
      if(a===1){
        const q=Math.atan2(y-468,x-303);
        const sides=id===7?2:1;
        for(let j=-sides;j<=sides;j++)poly([303,468,303+1450*cos(q+.102*j),468+1450*sin(q+.102*j)],null,col+'55',1.4);
      }
      if(a===0||a===3)circle(x,y,a===0?119:id===21?186:144,col+'0b',col+'71',1.3);
      if(a===2||a===5){
        const target=s.near(g.aim,a===2?187:166);
        if(target){
          for(let j=0;j<4;j++){
            const start=j*tau/4+.49;
            ray(target.x,target.y,target.r+12,start,start+.59,col,2.8);
          }
        }
      }
      circle(x,y,21,null,'#ffffff70',1.5);
      ray(x,y,21,-1.57,-1.57+tau*clamp(1-s.cool/cd[a],0,1),col,3);
      for(let j=0;j<4;j++)star(x+cos(t+j*tau/4)*26,y+sin(t+j*tau/4)*26,5,col);
    }
    star(g.pointer.x,g.pointer.y,12,'#ffffff');
  }
  if(g.slow>0)box(0,0,1600,900,(s.hp?'#fff1c6':'#af2b58')+Math.round(82*g.slow).toString(16).padStart(2,'0'));
}

function book(){
  panel(77,56,1446,788);
  label('魔法書',171,118,37,ivory,'left',serif,700,4);
  roman('GRIMOIRE',330,120,19,gold,4,'left');
  if(g.freed)small('stars','星座魔法　'+g.save.called.length+' / 4',778,119,258);
  label('発見　'+g.found+' / 36',1341,120,24,gold);
  icon('close',1460,116,'close');
  line(800,169,1370);
  regular('左の列が先の印、上の行が後の印。好きなマスを選んで装備。',571,205,20,ivory);
  let chosen=g.entry;
  for(let i=0;i<6;i++){
    const col=i<g.limit?color(i):dim;
    glyph(314+i*121,263,22,i,col);glyph(201,340+i*77,23,i,col);
    for(let j=0;j<6;j++){
      const id=i*6+j,x=314+j*121,y=340+i*77,known=g.save.found.includes(id);
      const locked=Math.max(i,j)>=g.limit;
      const hover=!locked&&hit('spell'+id,x-58,y-35,116,70);
      if(hover)g.entry=chosen=id;
      const current=id===g.save.cur;
      cut(x-58,y-35,116,70,9,hover?'#2c4864':current?'#214653':known?'#142f46':locked?'#071327':'#111e33',hover||current?gold:known?'#5e8ea0':'#354860');
      if(locked)diamond(x,y,4,'#435572');
      else if(known){
        label(names[id],x,y+2,names[id].length>5?17:19,ivory);
        star(x,y-23,5,color(j));
      }else roman('?',x,y+3,25,hover?ivory:soft);
    }
  }
  const a=Math.floor(chosen/6),b=chosen%6,known=g.save.found.includes(chosen);
  const x=1235;
  pair(x-35,245,chosen,29);
  label(known?names[chosen]:'未知の魔法',x,318,30,ivory);
  regular(seals[a][2]+'　'+seals[a][3],x,377,19,color(a));
  regular(seals[b][4]+'　'+seals[b][5],x,418,19,color(b));
  regular(known?notes[chosen]:'選んで放つと魔法書に記録',x,475,18,ivory);
  ornament(x,514,354);
  label('共鳴の記録',x,559,23,gold);
  regular('敵に残る「後の印」を重ねると…',x,602,19,ivory);
  for(let k=0;k<3;k++){
    const i=k*2,y=650+k*44;
    pair(x-127,y,i*6+i+1,15);
    label(g.save.rx.includes(k)?Weave.reactions[k]:'未観測',x+29,y+1,20,g.save.rx.includes(k)?mint:dim);
  }
  if(g.hasEcho)regular('魔法を3つ発見するごとに、写し星の発射間隔が短くなる',570,788,18,gold);
}
function starPage(){
  panel(176,65,1248,770);
  label('星座魔法',800,129,36,ivory,'center',serif,700,3);
  icon('close',1360,123,'close');
  small('book','魔法書へ',334,125,170);
  regular('手元の術と写し星、合わせて四つの印が星座を呼ぶ。',800,197,22,ivory);
  regular('条件が揃うと、写し星の発射に合わせて初回と以後三回ごとに召喚。',800,239,19,soft);
  for(let i=0;i<4;i++){
    const y=336+i*115,lock=i>=g.freed,matched=i===g.summon;
    line(800,y-57,1085);
    if(lock){
      diamond(326,y,19,null,dim);star(326,y,11,dim);
      label('第 '+pad((i+1)*3)+' 夜の向こうに',445,y,22,dim,'left');continue;
    }
    place(326,y,.31);Beasts.beast(i,g.t,true);end();
    label(spirits[i],449,y,26,gold,'left');
    regular(Weave.contracts[i][0],656,y-17,22,ivory,'left');
    regular(Weave.contracts[i][1],656,y+21,20,sky,'left');
    regular(matched?'召喚可能':g.save.called.includes(i)?'召喚済み':'未観測',1225,y,21,matched?mint:soft);
  }
  line(800,744,1085);
  regular('手元の術',501,788,20,ivory);pair(597,788,g.save.cur,18);
  regular('写し星',947,788,20,mint);pair(1030,788,g.save.echo,18);
}
function guide(){
  panel(295,74,1010,752);
  label('星織りの手引き',800,144,35,ivory,'center',serif,700,3);
  icon('close',1242,137,'close');ornament(800,189,435);
  const rows=[
    ['十二の夜','星座が夜の影に覆われた。印を織って魔法を作り、','左の結界に届く前に影を祓おう。結界は毎夜回復する。'],
    ['研究','下の印を二つ選ぶ。先が飛び方、後が命中時の効果。','同じ印を重ねてもいい。新しい術は放つと魔法書に残る。'],
    ['詠唱','狙いたい場所で左ボタンを長押し。戦いの途中も変更できる。','魔法書を開くと時間が止まり、術をひとつ選んで戻れる。'],
    ['写し星','第二夜からは、右下の「写す」で今の術を覚えさせられる。','別の術を撃つときにも一緒に放つ。後の印の共鳴を探そう。']
  ];
  rows.forEach(([h,a,b],i)=>{
    const y=244+i*112;
    glyph(382,y+14,24,[4,2,0,5][i]);
    label(h,432,y+16,24,gold,'left');
    regular(a,573,y,20,ivory,'left');regular(b,573,y+37,20,soft,'left');
  });
  line(800,670,780);
  regular('1〜6　印を選ぶ　　 X　入れ替え　　 C / 右クリック　写す',800,716,19,sky);
  regular('B　魔法書　　 Esc　取消・メニュー　　 M　消音　　 Enter　進む',800,761,19,sky);
}
function map(){
  panel(210,114,1180,672);icon('close',1324,177,'close');
  label('十二夜の記録',800,183,36,ivory,'center',serif,700,3);
  regular('発見した魔法を持って、もう一度。金の星は結界を無傷で守った夜。',800,247,20,soft);
  for(let i=0;i<12;i++){
    const x=465+i%3*335,y=337+Math.floor(i/3)*99;
    btn('visit'+i,pad(i+1)+'　'+nights[i][0],x,y,299,61,false,20);
    const full=g.save.best[i]===14;
    diamond(x,y-31,12,night,full?gold:edge);
    if(full) {glow(x,y-31,18,gold,.6);star(x,y-31,12,gold);}
  }
  small('epilogue','結末を見る',800,722);
}
function panelMenu(){
  g.buttons=[];g.modal=true;
  box(0,0,1600,900,'#01071acc');
  if(g.page==='book')book();
  if(g.page==='stars')starPage();
  if(g.page==='help')guide();
  if(g.page==='map')map();
  if(g.page==='pause'){
    panel(474,131,652,638);icon('close',1067,189,'close');
    label('ひと休み',800,215,35,ivory,'center',serif,700,4);ornament(800,260,315);
    btn('close','再開',800,328,356,56,true);
    btn('help','遊び方',800,415,356,54);
    btn('lab','試し撃ちに戻る',800,502,356,54);
    btn('title','タイトルへ',800,589,356,54);
    regular(g.readOnly?'記録を保存できません':g.save.finish?'研究を自動保存　 ·　タイトルから夜を選択可能':'自動保存　 ·　タイトルからはこの夜の試し撃ちへ',800,686,19);
  }
  if(g.page==='confirm'){
    panel(411,228,778,444);icon('close',1125,288,'close');
    label('はじめから',800,314,34,ivory);
    regular('これまでの夜と魔法書の記録を消して、第一夜から始めます。',800,393,20,ivory);
    btn('close','記録を残す',800,483,323,58,true);
    small('erase','消してはじめる',800,583,224);
  }
  g.modal=false;
}
function result(){
  g.buttons=[];
  const s=g.sky,n=s.n,win=g.mode==='clear',saved=win&&n%3===2;
  box(0,0,1600,900,'#030c20a8');
  panel(385,100,830,700);
  roman('N I G H T   '+pad(n+1),800,161,20,gold,4);
  if(saved){
    place(800,322,.81);Beasts.beast(s.act,g.t,true);end();
    label(spirits[s.act]+'が空に還った',800,484,34,ivory);
    regular(['角の先で、湖の灯りがひとつずつ目を覚ます。','茜色の海を泳ぐ歌が、遠い雪の国に届く。','翼が氷を払うと、その先には小さな暗い星があった。','最後の糸を結ぶと、夜空が大きく息をした。'][s.act],800,528,20,mint);
    regular('星座魔法を授かった　　手掛かりは「'+Weave.contracts[s.act][0]+'」',800,567,19,gold);
  }else{
    wreath(800,268,1,g.t);
    label(win?'結界を守り抜いた':'結界がほどけた',800,374,40,ivory);
    if(win){
      regular(n===0?'写し星を獲得。次からは二つの魔法を一緒に放てる。':'次の夜　　'+nights[n+1][0],800,452,23,mint);
      regular(n===0?'さらに「風」の印が使えるようになった。':nights[n+1][1],800,509,20,ivory);
    }else{
      regular('影が結界を越えた。発見した魔法はすべて残っている。',800,454,21,ivory);
      regular(nights[n][1],800,513,20,mint);
    }
  }
  line(800,saved?591:577,560);
  regular('祓った影　'+s.kills+'　　 結界　'+s.hp+' / '+s.maxHP+'　　 新発見　'+g.fresh.length+' 術',800,615,20,soft);
  if(win)btn('next',n===11?'夜明けへ':'次の夜へ',800,710,313,60,true,25);
  else {btn('lab','試し撃ちへ',639,707,255,55);btn('retry','もう一度',956,707,255,55,true);}
}
function ending(){
  const t=g.t;
  Vista.draw(c,t,3,'end');
  glow(934,536,590,'#07142a',.91,405);
  glow(934,547,508,'#07142a',.92,413);
  glow(931,412,485,'#07142a',.86,228);
  const curve=u=>[415+1020*u,434-280*sin(u*1.98)+sin(t+u*11)*18];
  const points=[];
  for(let j=0;j<=88;j++)points.push(...curve(j/88));
  poly(points,null,'#ffdfa797',1.4);
  for(let j=0;j<g.found;j++){
    const [x,y]=curve((j*.618+t*.033)%1);
    star(x,y+sin(j*23+t)*28,5+4*sin(4*t+j),ivory);
  }
  for(let i=0;i<4;i++){
    const x=538+265*i,y=194+sin(i*3+t)*25;
    place(x,y,.55);Beasts.beast(i,t,true);end();
  }
  Witch.draw(c,t,{mode:'end',color:'#ffde80'});
  place(0,0);shade('#07142a',8,3);
  label('星織りの魔女',934,370,57,ivory,'center',serif,700,5);ornament(934,430,515);
  label('四つの星座が空に還り、長い夜が明けた。',934,497,25,ivory);
  label('「さて、今夜はどの印を重ねてみようか」',934,550,25,ivory);
  regular('発見した魔法　'+g.found+' / 36　　 共鳴　'+g.save.rx.length+' / 3',934,623,22,mint);
  end();
  btn('map','夜を選んで研究する',935,707,342,59,true,22);small('title','タイトルへ',935,793);
  icon('sound',1544,54,'sound');
}
function draw(){
  if(g.mode==='title')title();
  else if(g.mode==='end')ending();
  else{
    play();
    if(!g.playing)result();
  }
  if(g.page)panelMenu();
}
window.Screens={draw};
})();

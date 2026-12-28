/* 中庭と森の同じ場所に三種の絵を置く。魔法の判定やゲームのセーブは行わない。 */
((A,H)=>{
  'use strict';
  const P=H.pen,{lg,rr,e,at,star,glow,glyph}=P,{sin,cos,PI}=Math;
  const ink='#29233f',gold='#ebc27e',ivory='#fff5dc';
  H.out=k=>1-(1-k)**3;
  const boards=new Map();
  function text(c,s,x,y,n,color=ink,align='center',weight=700) {
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.font=weight+' '+n+'px "Yu Gothic UI","Hiragino Sans",sans-serif';c.fillText(s,x,y);
  }
  function frame(c,x,y,w,h,paper=false) {
    rr(c,x,y,w,h,17,lg(c,0,y,0,y+h,...(paper?['#fffdf2fa','#efdabeFA']:['#343155f8','#17162ff8'])),ink,6);
    rr(c,x+3,y+3,w-6,h-6,14,null,gold,2.6);
  }
  A.clearBoards=()=>boards.clear();
  A.land=(c,id,t)=>{
    const d=H.scenes[id],q=Math.min(1.6,Math.max(.5,Math.ceil(Math.abs(c.getTransform().a)*4)/4));
    const key=id+q;
    if(!boards.has(key)){
      if(boards.size>=2)boards.delete(boards.keys().next().value);
      const pic=P.canvas(1600*q,900*q),g=pic.getContext('2d');
      g.scale(q,q);
      for(const fn of [d.back,d.mid,d.front]){
        if(fn){g.save();fn(g);g.restore();}
      }
      H.kit.vig(g,'#1a1030',.16);
      boards.set(key,pic);
    }
    c.drawImage(boards.get(key),0,0,1600,900);
    c.save();if(d.anim)d.anim(c,t);c.restore();
  };
  A.boardBytes=()=>[...boards.values()].reduce((n,b)=>n+4*b.width*b.height,0);
  const locations={
    court:[['fountain',800,500,1,{wet:1}],['flowerbed',575,536,1,{flower:1}],['flowerbed',1010,460],['lion',1220,500,1,{stone:1,sleep:1}],['puddle',1060,610,1,{wet:1}],['stone',640,610]],
    forest:[['bigtree',1050,470,.9],['owl',1020,330],['hedge',1200,540],['mushroom',470,480,1,{light:1}],['mushroom',640,470,1,{light:1}],['mushring',560,620],['log',1020,598],['box',1420,520]]
  };
  function prop(c,t,[id,x,y,k=1,s={}]) {
    at(c,x,y,k,0,()=>{
      if(!['bigtree','owl'].includes(id))e(c,0,-2,id==='fountain'?106:50,9,'#1d163843');
      (H.propArt[id]||H.beastArt[id])(c,{t,s,d:{},seed:3,mood:'normal',size:1});
    });
  }
  const lines=['（あれも、火じゃない 光だ。……字が ある）','わあ……。朝なのに、夜みたい。','……きのこが、光ってる。'];
  A.lines=lines;
  const other=[2,0,1];
  function talk(c,v,s) {
    const i=s.id,dual=v==='D',big=v==='C'||dual;
    const version=big?'D':v==='B'?'C':'A';
    function bust(j,right,speaker){
      const o=A.frame(j,version,speaker?s.mood:'normal',speaker?'talk':'idle',s.t,s.still);
      const flip=big?((j===0)===right):right;
      o.look=(right?-1:1)*(flip?-1:1)*.66;
      const h=big?(j===1?1410:1610):version==='A'?399:805;
      const pad=j===0?362:326;
      const x=big?(right?1600-pad:pad):version==='A'?210:270;
      const y=big?106:version==='A'?530:305;
      if(!speaker)c.globalAlpha=.86;
      A.actor(c,j,version,o,x,y+h,h,flip,false);
      c.globalAlpha=1;
    }
    if(big){
      c.fillStyle=lg(c,0,30,0,900,'#2317352b','#1d0f31cc');
      c.fillRect(0,0,1600,900);
      if(dual)bust(other[i],true,false);
      bust(i,false,true);
    }
    const x=big?350:version==='A'?398:600;
    frame(c,29,689,1542,184,true);
    if(!big)bust(i,false,true);
    frame(c,x-5,649,229,61);
    text(c,A.names[i],x+109,679,31,ivory);
    text(c,lines[i],x+9,774,35,ink,'left');
    P.p(c,'M1500 817h33l-17 19Z','#b98345',ink,1.4);
  }
  function panel(c,forest,spell){
    frame(c,21,21,445,88);text(c,forest?'シダルの森':'ハルヴェルン魔法学院・中庭',43,48,20,gold,'left');
    text(c,spell?'かばんを うかべる':'気になるものを しらべる',43,82,26,ivory,'left');
    ['地図','魔法書','設定'].forEach((name,j)=>{
      frame(c,1260+j*108,20,99,64);text(c,name,1309+j*108,52,22,ivory);
    });
    frame(c,18,656,1564,228,true);
    text(c,'どれを',56,692,21,ink,'left');text(c,'どうする',468,692,21,ink,'left');
    [[53,335,spell?'かばん':'ものを さわる'],[463,680,spell?'ルフ　　うかべる':'言葉を えらぶ']].forEach(([x,w,label],i)=>{
      rr(c,x,712,w,54,9,'#fffdf7','#c79a58',2);
      text(c,label,x+25+(spell&&i?49:0),740,24,spell?ink:'#74657a','left');
    });
    if(spell)glyph(c,'ruf',504,739,34,'#34977d',2);
    text(c,'→',424,736,36);
    for(const [j,w] of ['ruf','ig','ak','non','gran','som','sil','tera','sana','vel','lumi'].entries()){
      const x=53+j*111,k=H.WORDS[w];
      rr(c,x,785,101,74,8,lg(c,0,785,0,860,'#fffffa','#ffeccc'),k.hue,2.4);
      glyph(c,w,x+50,810,32,k.hue,2.6);text(c,k.kana,x+50,843,19);
    }
    frame(c,1290,717,250,137);text(c,'となえる',1415,785,36,'#ffdc96');
  }
  // magic.trail の構えと放物線をタイムラインでスクラブできるようにしたもの。
  A.spark=(c,tip,o,k=1)=>{
    const a=o.cast;
    c.save();c.translate(tip.x,tip.y);c.scale(k,k);c.globalAlpha*=a;
    const r=20+9*a, col='#98fff0';
    glow(c,0,0,92,col,.66);
    at(c,0,0,1,o.t*2,()=>{
      e(c,0,0,r,r,null,'#fff7c6',1.85);
      for(let j=0;j<4;j++){c.rotate(PI/2);star(c,r,0,6,col);star(c,r,0,3,'white');}
    });
    glyph(c,'ruf',0,0,r*1.48,'#263549',4.5);glyph(c,'ruf',0,0,r*1.48,'#fffbd5',2.2);
    c.restore();
  };
  function flight(c,point,o,dst,k){
    A.spark(c,point,o,k);
    const u=(o.phase-.49)/.17,col='#98fff0';
    if(u>0&&u<1){
      const pt=k=>[H.lerp(point.x,dst.x,k),H.lerp(point.y,dst.y,k)-sin(k*PI)*148];
      const tail=Array.from({length:13},(_,j)=>pt(Math.max(0,u-(12-j)*.045)));
      P.line(c,tail,col,10);P.line(c,tail,'#fffee2',3);
      const [x,y]=pt(u);glow(c,x,y,53,col,.8);star(c,x,y,17,'white',u*4);
      for(let j=1;j<12;j+=2)star(c,tail[j][0],tail[j][1]+14*sin(j+u*8),j*.69,'#ffffd6');
    }
    if(u>=1&&o.phase<.91)H.magic.seal(c,{...dst,r:68,w:'ruf',col},(o.phase-.66)/.25);
  }
  A.scene=(c,w,h,v,s)=>{
    const scale=Math.min(w/1600,h/900)*s.zoom;
    c.save();c.translate(w*(.5+s.dx),h*(.5+s.dy));c.scale(scale,scale);c.translate(-800,-450);
    c.beginPath();c.rect(0,0,1600,900);c.clip();
    const dialog=s.mode==='dialog',magic=s.mode==='magic',land=s.place;
    A.land(c,land,s.t);
    const forest=land==='forest',pos=magic?[495,593]:forest?[350,590]:[430,580];
    const order=locations[land].map(p=>[p[2],()=>prop(c,s.t,p)]);
    let point,action;
    const variant=dialog?'A':v;
    const h0=s.size/100*238;
    const spacing=(magic?170:128)*s.space/100;
    pos[0]=Math.max(pos[0],spacing*2+h0*.36);
    const castOnly=dialog&&v!=='A';
    for(const i of castOnly?[]:[0,1,2]){
      const x=pos[0]-spacing*i,y=pos[1]+[0,-38,12][i];
      order.push([y,()=>{
        const o=A.frame(i,variant,dialog&&i===s.id?s.mood:'normal',magic&&!i?'cast':dialog&&i===s.id?'talk':'idle',s.t,s.still);
        const p=A.actor(c,i,variant,o,x,y,h0,magic&&i===0&&v!=='A',true,s.still);
        if(!i){point=p;action=o;}
      }]);
    }
    order.sort(([a],[b])=>a-b).forEach(([,fn])=>fn());
    if(magic&&point){
      const u=action.phase,lift=A.wave(u,.65,.785,.9,1);
      const dst={x:915,y:560-lift*(128+8*sin(s.t*9))};
      e(c,dst.x,596,95-lift*26,17,'#21153b4a');
      e(c,dst.x,596,91,22,null,'#fff9bc',3);
      at(c,dst.x,dst.y+32,1.4,-lift*.07,()=>H.propArt.trunk(c,{s:{},d:{},t:s.t}));
      A.lastTip=point;flight(c,point,action,dst,v==='A'?1:v==='B'?h0/525:h0/368);
    }
    if(dialog)talk(c,v,s);else panel(c,forest,magic);
    c.restore();
  };
})(Atelier,HV);

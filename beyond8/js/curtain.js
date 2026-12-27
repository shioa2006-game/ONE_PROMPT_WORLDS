/* 手紙の夜。物語用の舞台は世界の写しだけを読み、札や持ち主の判定を行わない。 */
(function(root){
  'use strict';
  const {PI,sin,cos,abs,max,min}=Math;
  const {hash,rng,css,hex,mix,lerp,clamp,E,blob,solid}=root.Art;
  const A=root.Art,G=root.Giant,W=root.World;
  const ease=(p,a=0,b=1)=>{
    const u=clamp((p-a)/(b-a),0,1);
    return u*u*(3-2*u);
  };
  const between=(u,v,k)=>[lerp(u[0],v[0],k),lerp(u[1],v[1],k)];
  const arc=(u,v,k,h)=>[lerp(u[0],v[0],k),lerp(u[1],v[1],k)-h*sin(k*PI)];
  function dot(c,x,y,rx,ry,col,a=0){
    E(c,x,y,rx,ry,a);c.fillStyle=col;c.fill();
  }
  function line(c,pts,col,size){
    c.lineWidth=size;c.strokeStyle=col;blob(c,pts,true);c.stroke();
  }
  function halo(c,x,y,r,col,alpha){
    if(alpha<=0)return;
    const paint=c.createRadialGradient(x,y,0,x,y,r);
    paint.addColorStop(0,css(col,alpha));paint.addColorStop(1,css(col,0));
    dot(c,x,y,r,r,paint);
  }
  function star(c,x,y,r,a=1,ang=0){
    if(a<=0||r<=0)return;
    c.save();c.translate(x,y);c.rotate(ang);
    c.globalAlpha*=a;
    dot(c,0,0,r*.24,r,'#fff8c3');dot(c,0,0,r*.78,r*.21,'#fffacd');
    dot(c,0,0,r*.28,r*.28,'#fff');
    c.restore();
  }
  function inPlace(c,x,y,s,angle,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);draw();c.restore();
  }
  const blink=(t,d=0)=>{
    const q=(t+d)%4.31;
    return ease(q,2.14,2.205)*(1-ease(q,2.23,2.353));
  };
  const toneLines=[['bo','tam'],['io','ra','tio'],['io','nu','bo','tam','ra','pin']];
  // 札の声の線を同じ形で紙に戻す。
  function contour(c,id,x,y,w,scale,col,thickness){
    const tune=Lang.WORDS[id].tune, length=tune.reduce((sum,p)=>sum+p[1],0);
    let dx=x;
    c.beginPath();
    for(let i=0;i<tune.length;i++){
      const [pitch,duration]=tune[i];
      c.lineTo(dx,y-(pitch-3)*scale);
      dx+=duration*w/length;
      c.lineTo(i+1===tune.length?dx:dx-duration*w/length*.35,y-(pitch-3)*scale);
    }
    c.strokeStyle=col;c.lineWidth=thickness;c.stroke();
  }
  function letter(c,pos,s,open,a,reading){
    inPlace(c,...pos,s,a,()=>{
      const h=28+open*23;
      halo(c,0,0,121,[255,212,103],.39);
      c.fillStyle='#48244855';c.fillRect(-63,-h+4,131,2*h+3);
      const paper=c.createLinearGradient(-65,-h,67,h);
      paper.addColorStop(0,'#ffe7ad');paper.addColorStop(.42,'#fff8de');paper.addColorStop(1,'#ffc973');
      c.fillStyle=paper;c.fillRect(-65,-h,130,2*h);
      c.strokeStyle='#ad633c';c.lineWidth=1.6;c.strokeRect(-65,-h,130,2*h);
      if(open<.33){
        line(c,[[-64,-h],[0,10],[64,-h]],'#bd7d46',2);
        dot(c,0,5,10,10,'#bd4239');
        for(let j=0;j<5;j++)dot(c,sin(j*1.257)*4,5+cos(j*1.257)*4,2.5,2.7,'#ffd784');
      }else{
        for(const sign of [-1,1]){
          const y=sign*h/3;
          c.fillStyle='#b17b432c';c.fillRect(-65,y,130,3);
          c.fillStyle='#fffbdbdf';c.fillRect(-65,y-1.8,130,1.8);
        }
        const ink='#9a503b';
        toneLines.forEach((row,j)=>{
          const y=(j-1)*h*.62;
          const shine=ease(reading,.36+j*.18,.47+j*.18)*(1-ease(reading,.51+j*.18,.66+j*.18));
          if(shine>0)line(c,[[-53,y],[36,y]],css([255,220,75],.48*shine),15);
          row.forEach((id,i)=>contour(c,id,-52+i*18,y,13,.46,ink,2.25));
        });
        dot(c,41,-29,6,3,'#89975a',.6);dot(c,51,-34,4,8,'#75a256',.63);
      }
    });
  }
  // 額に結ぶ草色のリボン。世界の赤い結び目と同じ二つの輪に、長い吹き流しが残る。
  function bow(c,x,y,r,t){
    if(r<.01)return;
    inPlace(c,x,y,r,-.24,()=>{
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        const bend=sin(4*t+s);
        const tail=[[0,1],[7,9],[14+3*bend,15],[17+3*bend,20]];
        line(c,tail,'#fff2b9',9.2);line(c,tail,'#59a45c',6.2);
        const loop=[[0,-1],[14,-11],[22,-9],[23,5],[16,10],[0,4]];
        blob(c,loop);c.lineWidth=5;c.strokeStyle='#ffefb7';c.stroke();
        solid(c,q=>blob(q,loop),hex('#6abe5b'),[0,-11,23,23]);
        dot(c,14,3,6.8,3.5,'#267254',.1);
        dot(c,13,-5,5,1.8,'#d4f285',-.25);
        c.restore();
      }
      dot(c,0,0,7,7,'#fff9c4');dot(c,0,0,5,5,'#739f39');dot(c,-1,-2,2,2,'#eaff97');
    });
  }
  // 峠では二つの草の縁の間から、遥か下の祭りをのぞく。
  function nearHill(c){
    const r=rng(702);
    for(const s of [1,-1]){
      c.save();
      if(s<0){c.translate(1280,0);c.scale(-1,1);}
      const edge=x=>457+75*Math.pow(x/586,4)+9*sin(.015*x+s);
      const pts=Array.from({length:18},(_,i)=>[i*34,edge(i*34)]);
      pts.push([609,582],[612,720],[-100,730],[-100,450]);
      solid(c,q=>blob(q,pts),hex('#365c63'),[0,448,610,200],{grain:.35,hi:.12});
      line(c,pts.slice(0,18),'#a3b476',7);
      for(let i=0;i<560;i++){
        const x=575*r(),y=edge(x)+r()*111;
        const a=r()*4+.6;
        dot(c,x,y,a*1.7,a*.6,r()<.68?'#2d324c7f':'#94c7847c',r()*1.3-.65);
      }
      for(let i=0;i<159;i++){
        const x=578*r(),y=edge(x)+8*r(),a=r()*14-7;
        line(c,[[x,y],[x+2,y-6],[x+a,y-9-r()*13]],i%3?'#6a8a69':'#adba72',1.5+r()*2.5);
        if(i%6===0)dot(c,x+a,y-14,4,4,i%12?'#f89a8c':'#f6d499');
      }
      c.restore();
    }
  }
  function border(c,high){
    const r=rng(17);
    for(let j=0;j<3;j++){
      const base=high?'#132945':'#392341';
      for(let i=0;i<85;i++){
        const x=r()*1280,y=633+31*r()-max(0,abs(x-640)-355)*.22+j*13;
        const h=13+r()*37,a=r()*1.55-.8;
        dot(c,x,y,12+r()*12,h,j?base:high?'#21455a':'#553249',a);
        if(j===1&&i%2===0){
          const xx=x+h*sin(a),yy=y-h*cos(a),size=r()*6+4;
          for(let q=0;q<5;q++){
            dot(c,xx+size*cos(q*1.257),yy+size*sin(q*1.257),size*.76,size*.73,
              (high?['#fedfa9','#94bbd5','#ffa795']:['#f7bd6b','#ea7475','#ffcdaa'])[i%3]);
          }
          dot(c,xx,yy,size*.49,size*.51,'#ffe05e');
        }
      }
    }
  }
  function paperLayer(fn){
    const canvas=document.createElement('canvas');
    canvas.width=1536;canvas.height=744;
    const c=canvas.getContext('2d');c.scale(1.2,1.2);
    c.lineCap=c.lineJoin='round';fn(c);return canvas;
  }
  function limb(c,a,b,width,color,bow=0){
    const joint=between(a,b,.52);
    joint[1]+=bow;
    line(c,[a,joint,b],color,width);
    line(c,[a,joint,b].map(([x,y])=>[x,y-width*.18]),'#ffdf9e33',width*.41);
  }
  function mitten(c,x,y,s){
    solid(c,q=>E(q,x,y,4.9*s,5.2*s),hex('#ffdaaa'),[x-5*s,y-5*s,10*s,10*s]);
    dot(c,x+2*s,y-3*s,2.7*s,2.3*s,'#ffe8bc');
  }
  function horn(c,m,n,t,high){
    const {x,y,s}=m, place=n.place;
    // 角笛を肩から外す。最後の歌は、角笛を置いてから。
    const put=[high?404:505,high?615:592];
    const pos=arc([x-21*s,y-13*s],put,place,13);
    if(place)dot(c,put[0],put[1]-4*s,15*s,2.6*s,css([47,36,59],place*.38));
    inPlace(c,...pos,s*(1-.17*place),lerp(.34+sin(2.8*t)*.05,1.03,place),()=>{
      solid(c,q=>blob(q,[[0,-23],[-3,-10],[-15,-7],[-8,4],[-1,-2],[3,-8],[2,-23]]),
        hex('#d38738'),[-15,-24,22,29]);
      line(c,[[0,-21],[1,-11],[-3,-7],[-11,-4]],'#efb459',1.7);
      line(c,[[-3,-23],[3,-23]],'#ffdc81',2.5);
      dot(c,-11,-1,7,3,'#ffcc70',.88);
      dot(c,-11,-1,5.7,2.2,'#693040',.88);
    });
  }
  function person(c,me,m,n,v,t,still){
    const {x,y,s}=m, left=m.left, right=m.right;
    inPlace(c,x,y,s,0,()=>{
      const smile=n.dancing>.3&&n.song<.1;
      A.draw(c,me.sp,v,t,{noHands:true,noGlow:true,noFx:true,look:.96,seed:0,blink:max(n.hush,blink(t,.5)),
        mood:smile?'happy':'',talk:n.song*(.72+.25*sin(t*7.33)),
        dance:n.dancing*(.68+.32*sin(7.33*t)),tilt:-.05+n.reading*.25-n.gazing*.29,walk:n.walk,still});
    });
    const shoulder=d=>[x+d*13*s,y-37*s];
    const cloth=css(A.tint(v,{living:true},[168,43,53]));
    limb(c,shoulder(-1),left,s*9.4,cloth,10);
    limb(c,shoulder(1),right,s*9.4,cloth,13);
    for(const wrist of [left,right])mitten(c,...wrist,s);
  }
  function mountainBody(c,g,b,n,t){
    const {x,y,s}=b, sk=G.pal(g,G.SK), moss=G.pal(g,G.MOSS);
    // 膝を曲げるのは踊りの裏拍。つま先を残してから片脚を上げる。
    const step=sin(t*7.33)*n.dancing;
    inPlace(c,x,y,s,0,()=>{
      for(const d of [-1,1]){
        const offset=max(0,d*step),foot=[d*87+d*18*offset,-24-24*offset];
        G.limb(c,g,[65*d,-98],foot,78,60,sk);
        solid(c,q=>E(q,foot[0]+d*9,foot[1],56,31,d*.13),mix(sk,G.SKD,.21),
          [foot[0]-46,foot[1]-31,100,62]);
        for(let i=0;i<3;i++)dot(c,foot[0]+d*(i*18-8),foot[1]-4,7,5,css(mix(sk,[245,210,156],.49)));
      }
      solid(c,q=>blob(q,[[-94,-41],[-134,-100],[-122,-202],[-6,-257],[113,-218],[139,-95],[91,-41],[1,-34]]),
        sk,[-139,-257,278,235]);
      for(let i=0;i<14;i++){
        const u=-110+i*17, v=-67-abs(u)*.2+cos(i*6)*9;
        dot(c,u,v,27,28,css(moss),u*.01);
        dot(c,u-7,v-7,18,8,'#ebde7b66',u*.01);
      }
    });
  }
  function mountainArm(c,g,b,side){
    const wrist=side>0?b.right:b.left;
    const s=b.s, start=[b.x+side*98*s,b.y-192*s];
    const middle=between(start,wrist,.46);
    middle[0]+=side*(39+(side<0?77*b.heart:0))*s;
    middle[1]+=(side<0?54-147*b.arch:54)*s;
    const tone=G.pal(g,G.SK);
    G.limb(c,g,start,middle,99*s,83*s,tone);
    G.limb(c,g,middle,wrist,86*s,64*s,tone);
    const angle=Math.atan2(wrist[1]-middle[1],wrist[0]-middle[0])-PI/2;
    inPlace(c,...wrist,s*.87,angle,()=>G.hand(c,g,{side,point:0,curl:.46,press:0}));
  }
  function mountainFace(c,g,b,n,t){
    const {x,y,s}=b;
    g.lx=-.85+n.gazing*.63;
    g.ly=n.reading*.94-n.gazing*.93-n.lift*.65+n.glance*.7+.05;
    g.mouth=n.dancing>.3?'laugh':'smile';
    g.happy=1-n.reading*.68;
    g.mo=.025+n.dancing*.48+n.talk*(.41+sin(t*14)*.22)+n.lift*.29;
    g.mw=.91-.31*n.talk-.14*n.reading;
    g.ear=n.song*.61+.13;
    g.blink=blink(t);
    g.wink=n.wink;
    g.brow=.25+n.talk*.41+n.gazing*.32;
    g.blush=.7+n.dancing*.28;
    const turn=n.reading*.145-n.gazing*.16-n.lift*.12+n.glance*.082+n.wink*.042;
    inPlace(c,x,y-392*s+sin(t*1.8)*2,s,-turn+.061*sin(t*3.66)*n.dancing,()=>{
      G.head(c,g,t);
    });
  }
  // 主人公の左手から右手、ボータムの手へと、一枚の紙の重みを移す。
  function pose(high,phase,p,t,still){
    const meet=phase==='meet', dance=phase==='dance', give=phase==='give', read=phase==='read';
    const reply=phase==='reply', tie=phase==='ribbon', song=phase==='song';
    const reach=meet?ease(p,.2,.84):1;
    const beat=still?0:sin(7.33*t), swing=still?0:sin(3.665*t);
    const lift=high?0:tie?ease(p,.68,.94):song?1-ease(p,0,.27):0;
    const perch=high?0:tie?ease(p,.53,.71):song?1-ease(p,.18,.41):0;
    const hands=meet?reach:dance?1:give?1-ease(p,0,.19):song?ease(p,.54,.87):0;
    const dancing=dance?ease(p,0,.23):song?ease(p,.5,.91):give?1-ease(p,0,.2):0;
    const reading=read?1:give?ease(p,.35,.83):reply?1-ease(p,0,.34):0;
    const gazing=reply?ease(p,0,.13)*(1-ease(p,.15,.28)):tie?ease(p,.17,.37)*(1-ease(p,.42,.57)):0;
    const knot=tie?ease(p,.41,.61):song?1:0;
    const moving=meet?1-ease(p,0,.89):0;
    const place=song?ease(p,high?.02:.13,.33):0;
    const n={lift,knot,dancing,reading,gazing,reach,reply,place,walk:!high&&moving>.18,
      glance:meet?sin(PI*reach):0,
      wink:dance?ease(p,.28,.34)*(1-ease(p,.43,.52)):0,
      hush:tie?ease(p,.32,.4)*(1-ease(p,.55,.68)):0,
      talk:reply?ease(p,.06,.12)*(1-ease(p,.79,.9)):0,song:song?ease(p,.25,.34):0};
    const ground=high?523:520;
    const m={
      x:(high?363:468)-moving*(high?92:84)+dancing*swing*21+perch*94,
      y:ground+(high?64:2)*moving-dancing*max(beat,0)*14-lift*139,
      s:(high?4.95:3.46)*(1-(high?.32:0)*moving-.044*lift),
    };
    const b={
      x:(high?890:789)+moving*(high?0:117)+dancing*swing*18-lift*20,
      y:ground-(high?0:sin(p*PI)*66*moving)-dancing*max(-beat,0)*17,
      s:(high?.704:.49)*(1+moving*(high?0:.43)),
    };
    const parcel=[high?576:636,high?390:418];
    const pouch=[m.x-18*m.s,m.y-23*m.s];
    const seat=[m.x+34,m.y+8];
    const hood=[m.x+(16-gazing*5)*m.s,m.y-(81+gazing*3-.9*sin(t*2.3))*m.s];
    // 広場では小さく手を振って踊る。高い丘ではつないだ腕で祭りの灯りを囲む。
    const hold=[high?615:630,ground-(high?172:120)-dancing*(high?118+beat*42:beat*18)];
    m.left=[m.x-(21+9*dancing)*m.s,m.y-(26+19*dancing+8*beat*dancing)*m.s];
    m.right=between([m.x+22*m.s,m.y-31*m.s],[hold[0]-13,hold[1]],hands);
    m.hood=hood;
    b.left=between([b.x-159*b.s,b.y-94*b.s],[hold[0]+32*b.s,hold[1]],hands);
    b.arch=high?dancing:0;
    b.right=[b.x+(161+57*dancing)*b.s,b.y-b.s*(102+147*dancing-beat*dancing*49)];
    if(give||read||reply){
      const travel=give?ease(p,.16,.84):1, open=read?ease(p,0,.62):+reply;
      const book=arc(pouch,parcel,travel,82);
      book[1]-=open*24;
      const size=(high?1.22:1)*(.54+.15*travel+.45*open);
      const done=reply?ease(p,.25,.69):0;
      const carry=give?ease(p,.12,.3)*(1-ease(p,.38,.61)):0;
      m.left=between(m.left,[book[0]-37*size,book[1]+14],carry);
      m.right=between(m.right,[book[0]-49*size,book[1]+23*size],
        (give?ease(p,.31,.54):1)*(1-done));
      b.left=between(b.left,[book[0]+61*size,book[1]+27*size],give?ease(p,.29,.77):1);
      n.paper={xy:book,size,open,angle:.07-.43*(1-travel)-.1*open};
    }
    if(tie){
      const reachTie=ease(p,.04,.5)*(1-ease(p,.53,high?.89:.71));
      const size=high?1.39:1.14;
      const from=[parcel[0]+61*size,parcel[1]-24+27*size];
      const returnHand=between(from,b.left,ease(p,.62,.96));
      b.left=between(returnHand,[hood[0]+(high?75:45),hood[1]+29],reachTie);
      if(p<.22)n.paper={xy:[parcel[0],parcel[1]-24],size:(1-ease(p,0,.22))*size,open:1,angle:-.03};
      n.tie=arc([parcel[0]+47,parcel[1]-11],hood,ease(p,.07,.52),65);
    }
    if(perch>0){
      m.left=between(m.left,[m.x-27*m.s,m.y-60*m.s],perch);
      m.right=between(m.right,[m.x+25*m.s,m.y-49*m.s],perch);
      b.left=between(b.left,seat,perch);
      b.right=between(b.right,[b.x+143,b.y-164],lift);
    }
    // 丘では、同じ高さのまま相手のしぐさをまねる。胸に、ふたりの手。
    b.heart=high?(tie?ease(p,.66,.96):song?1-ease(p,.18,.44):0):0;
    if(b.heart){
      m.right=between(m.right,[m.x+3*m.s,m.y-32*m.s],b.heart);
      b.left=between(b.left,[b.x-28*b.s,b.y-151*b.s],b.heart);
    }
    if(song){
      const put=ease(p,0,.21)*(1-ease(p,.23,.39));
      m.left=between(m.left,[m.x-22*m.s,m.y-14*m.s],put);
    }
    return {m,b,n};
  }
  function airborneRibbon(c,n,m,p,t){
    if(n.tie&&p<.6){
      const [x,y]=n.tie;
      const trail=ease(p,.04,.19)*(1-ease(p,.43,.6));
      if(trail>0){
        const points=Array.from({length:11},(_,i)=>[x+trail*(6*i+19*sin(i*.85+5*t)),y+i*12*trail]);
        line(c,points,'#fff7bd',16*trail);line(c,points,'#7cc84b',10*trail);
        halo(c,x,y,131,[255,244,162],.49);
      }
    }
    const [x,y]=m.hood;
    bow(c,x,y,m.s*.47*n.knot,t);
    if(n.tie)for(let i=0;i<16;i++){
      const u=ease(p,.4+hash(i)*.13,.9);
      star(c,x+cos(i*2.4)*u*105,y+sin(i*2.4)*u*71,9*sin(PI*u),.86,t);
    }
  }

  function trajectory(c,high,n,p,t){
    const curves=toneLines[2].slice(0,4);
    const y=high?50:108;
    const x=high?623:640;
    const a=n.reply?ease(p,.08,.28):0;
    if(!a)return;
    halo(c,x,y,182,[255,192,82],.26*a);
    for(let i=0;i<4;i++){
      const u=ease(p,.1+i*.196,.21+i*.196);
      const dx=x-148+77*i,dy=y+(i-1.5)**2*7;
      if(u<=0)continue;
      c.save();
      c.globalAlpha*=u;
      inPlace(c,dx,dy+(1-u)*25,1,.11*(i-1.5),()=>{
        const id=curves[i];
        contour(c,id,0,0,53,1.6,'#653442',10);
        contour(c,id,0,0,53,1.6,'#ffe28d',6);
        contour(c,id,0,-1,53,1.6,'#fff6d7',2);
        star(c,64,-2,4+sin(3*t+i)*1.5);
      });
      c.restore();
    }
  }
  function songThreads(c,m,t,strength){
    if(strength<=0)return;
    const start=[m.x+13*m.s,m.y-51*m.s];
    for(let i=0;i<4;i++){
      const u=(t*.29+i/4)%1;
      const alpha=sin(PI*u)*strength;
      const x=start[0]+104*sin(PI*u*.83)+59*u;
      const y=start[1]-u*(start[1]-126);
      const s=min(4,m.s)*.3*(.5+.5*u);
      halo(c,x+5,y-6,30,[255,190,89],alpha*.28);
      A.note(c,x,y,s,alpha,'#743850',i%2);
      A.note(c,x-2,y-2,s,alpha,i%2?'#ffcf78':'#fffad4',i%2);
    }
  }
  function parade(c,memories,high,t,strength,still){
    if(!strength)return;
    // 朝からの思い出が星座のようにつながる。発言を捏造せず、姿だけをたどる。
    const stops=high?[[64,158],[157,72],[573,69],[688,86],[1110,77],[1215,154]]:
      [[87,155],[275,114],[452,86],[644,85],[825,104],[994,142]];
    line(c,stops,css([255,243,171],strength*.39),2.2);
    for(let i=0;i<stops.length;i++){
      const show=ease(strength,i*.13,.35+i*.13);
      if(!show)continue;
      c.save();c.globalAlpha*=show;
      const [x,y]=stops[i],r=high?39:47;
      const by=y+sin(t*1.8+i)*4+23*(1-show);
      const {thing,v}=memories[i];
      const [bx,by0,bw,bh]=A.P[thing.sp].bb;
      halo(c,x,by,r*1.6,[255,219,128],.62);
      dot(c,x,by,r,r,'#fff3c89a');c.strokeStyle='#ffdb88';c.lineWidth=3;c.stroke();
      const z=r*1.43/max(bw,bh);
      inPlace(c,x-(bx+bw/2)*z,by-(by0+bh/2)*z,z,0,()=>{
        A.draw(c,thing.sp,v,t,{still,noGlow:true,blink:blink(t,i),seed:i});
      });
      star(c,x-r*.63,by-r*.76,8+3*sin(t+i),.94);
      star(c,x+r*.85,by+r*.36,4,1);
      c.restore();
    }
  }
  function sparkle(c,t,amount){
    if(!amount)return;
    for(let i=0;i<66;i++){
      const u=(hash(i+100)+t*(.13+.04*hash(i)))%1;
      const x=hash(i+730)*1306+24*sin(t+i),y=u*638-15;
      if(x>270&&x<1040&&y>175&&y<435)continue;
      const a=sin(u*PI)*amount;
      if(i%3===1){
        star(c,x,y,3+5*hash(i+54),a,t+i);
      }else{
        dot(c,x,y,5+hash(i+54)*4,2+2*sin(i+t*5),
          css(i%4?[255,210,112]:[255,150,142],a),t*2+i);
      }
    }
  }
  function create(route,world){
    const high=route==='B', name=high?'highsong':'twinkling';
    const bg=BG.paint(name,1.2);
    const left=high?paperLayer(nearHill):null;
    const rim=paperLayer(c=>border(c,high));
    const memory=world.memory;
    const memories=['sheep','lantern','cloud','snail','scare','peak'].map(id=>{
      const thing=id==='peak'&&memory?memory:W.make(id,id,0,0);
      return {thing,v:A.visOf(thing)};
    });
    const get=id=>W.get(world,id)||W.make(id,id,0,0);
    const hero=get('me'), g=G.make(), giant=get('giant');
    const visual=e=>A.visOf(W.snap(e));
    const heldFlower=get('flower');
    // 寄り道の色・性質を残し、近景では顔と額の結び目を優先する。
    const heroV=visual(hero);heroV.mine=0;
    heroV.fluffy*=.49;heroV.plant*=.48;heroV.house*=.45;
    Object.assign(g,{vis:visual(giant),awake:1,lid:1,moonlight:.83,amb:hex('#5e5485'),ambK:.1});
    // 一緒に大きくなった子だけを丘の両側に。ほかの子は、下の小さな広場で見守る。
    const cast=['kid','girl'].map((id,i)=>{
      const e=get(id),large=e.size>e.base;
      return {e,v:visual(e),x:high?(large?[96,1177]:[613,671])[i]:[220,1057][i],
        y:high?(large?475:412):469,s:high?(large?2.12:.46):clamp(1.52*A.scaleOf(e),1.25,1.92)};
    });
    const flowerV=visual(heldFlower);
    function draw(c,phase,progress,time,still=false){
      const t=still?.87:time, p=still?1:clamp(progress,0,1);
      const {m,b,n}=pose(high,phase,p,t,still);
      const {reading,dancing}=n;
      c.save();c.lineCap=c.lineJoin='round';
      c.beginPath();c.rect(0,0,1280,620);c.clip();
      // 紙を真ん中に、二人が同じ行に目を落とす間だけ近づく。
      const zoom=1+(high?.052:.118)*reading;
      c.translate(640*(1-zoom),305*(1-zoom));c.scale(zoom,zoom);
      c.drawImage(bg.back,0,0,1280,720);
      BG.wind(c,name,t,false,world);
      if(memory){
        c.save();c.globalAlpha=.68;
        const h=high?.26:.36;
        inPlace(c,high?116:185,(high?296:399)-(memory.a.sky?59:0),h*A.scaleOf(memory),-.06,()=>{
          A.draw(c,'peak',A.visOf(memory),t,{still,noGlow:true,seed:71});
        });
        c.restore();
      }
      c.drawImage(bg.front,0,0,1280,720);
      BG.wind(c,name,t,true,world);
      if(left)c.drawImage(left,0,0,1280,620);
      if(!high){
        const moon=get('moon'), bell=get('bell');
        inPlace(c,107,499-98*moon.a.sky,1.04,0,()=>A.draw(c,'moon',visual(moon),t,{stage:22,still,seed:1,fete:1}));
        line(c,[[1130,-5],[1130,137]],'#af6045',5);
        inPlace(c,1130,224,1.11,.12*sin(t*3.66)*dancing,()=>A.draw(c,'bell',visual(bell),t,{still,seed:2,noFx:phase==='song'}));
      }
      for(const a of cast){
        dot(c,a.x,a.y,25*a.s,4.6*a.s,'#2a203859');
        inPlace(c,a.x,a.y-a.v.sky*55,a.s,0,()=>{
          A.draw(c,a.e.sp,a.v,t,{still,dance:dancing,mood:dancing>.2?'happy':'',noGlow:true,
            look:Math.sign(640-a.x),blink:blink(t,a.x*.027),arms:dancing*.58,owner:a.e.owner});
        });
      }
      c.fillStyle=css([32,19,59],reading*.23+.075);c.fillRect(0,0,1280,620);
      const shine=[255,202,128];
      halo(c,634,395,394,shine,.20+reading*.23);
      parade(c,memories,high,t,phase==='song'?ease(p,.38,.99):0,still);
      dot(c,m.x,525,28*m.s,4.35*m.s,css([39,26,52],.27-.15*n.lift));
      dot(c,b.x,527,156*b.s,26*b.s,'#271a3456');
      if(!high)for(let i=0;i<3;i++){
        const x=918+i*50,y=516-i*14+(i%2)*16;
        dot(c,x,y,17,9,'#6e4a435e',-.17);
        for(let j=0;j<3;j++)dot(c,x-17+2*j,y-9+7*j,4-j*.7,3,'#6e4a4377');
      }
      if(g.vis.light)halo(c,b.x,b.y-395*b.s,267,[252,218,123],.57);
      if(heroV.light)halo(c,m.x,m.y-54*m.s,205,[252,218,123],.56);
      mountainBody(c,g,b,n,t);
      mountainArm(c,g,b,1);
      mountainFace(c,g,b,n,t);
      mountainArm(c,g,b,-1);
      horn(c,m,n,t,high);
      person(c,hero,m,n,heroV,t,still);
      if(b.heart){
        for(const palm of [m.right,b.left]){
          halo(c,...palm,82,[255,202,105],b.heart*(.41+.16*sin(7.33*t)));
          star(c,palm[0]-16,palm[1]-18,6,b.heart,t);
        }
      }
      inPlace(c,high?161:295,554-flowerV.sky*82,high?1.34:1.17,-.18,()=>{
        A.draw(c,'flower',flowerV,t,{still,stage:27,look:1,owner:heldFlower.owner});
      });
      if(n.paper&&n.paper.size>.01){
        const q=n.paper;
        letter(c,q.xy,q.size,q.open,q.angle,phase==='read'?p:0);
        if(q.open>.4){
          mitten(c,...m.right,m.s);
          dot(c,b.left[0]-17*b.s,b.left[1]-11*b.s,16*b.s,20*b.s,css(G.pal(g,G.SK)),-.56);
        }
      }
      trajectory(c,high,n,p,t);
      airborneRibbon(c,n,m,p,t);
      songThreads(c,m,t,n.song);
      if(phase==='meet'||phase==='dance'){
        const [x,y]=m.right;
        halo(c,x+11,y,70,shine,.39*n.reach);
        star(c,x+16,y-18,sin(n.reach*PI)*19+4*n.reach,n.reach,t*.7);
      }
      sparkle(c,t,.28+.58*dancing+.14*n.lift);
      c.drawImage(rim,0,0,1280,620);
      c.restore();
    }
    return {draw};
  }
  root.Curtain={create};
})(window);

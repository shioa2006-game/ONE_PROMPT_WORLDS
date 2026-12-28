/* 一語の筆跡。判定は laws / battle、ここは画面と時間だけを読む。
 * 発射中の軌跡は一語につき一つ。着弾の短い絵は fx の粒と同じ寿命管理を使う。 */
(function () {
  'use strict';
  const H = window.HV, P = H.pen, M = H.magic = {}, {sin, cos, PI} = Math;
  const {p, e, at, glow, star, lg} = P;
  let stroke;
  M.reset = () => { stroke = null; };
  const pigment = {
    ruf:'#98fff0', ig:'#ff8b49', ak:'#81dfff', gran:'#e6a2ff', som:'#b3a7ff',
    sil:'#b9ed74', tera:'#f0cb9a', sana:'#ff9fbe', vel:'#83e8ff', lumi:'#fff9a8',
    ami:'#ffb76d', tor:'#ffea51', vita:'#ffa6d4', nil:'#b6baff', non:'#e1d5ff'
  };
  // 杖先で結んだ文字を対象へ。原作の11コマ（間隔26ms）内でためと放出を分ける。
  M.launch = async (who, w, targets, neg) => {
    const line = stroke = {who, w, targets, neg, u:0};
    for (let i = 1; i <= 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 26 / H.speed));
      if (stroke !== line) return;
      line.u = i / 10;
    }
    stroke = null;
    targets.forEach(target => {
      const b = H.stage.body(target);
      H.fx.add('seal', b.cx, b.cy, { w, neg, r: H.clamp(b.w*.47,28,54), col:pigment[w], life:.46 });
    });
  };
  // 字形は札と同じものを使う。裏返しは二つの色が逆回転する。
  function glyph(c, w, x, y, r, col, alpha) {
    P.glyph(c,w,x,y,r,'#372251',5,alpha*.85);
    P.glyph(c,w,x,y,r,col,2.45,alpha);
  }
  // 舞台側の傾き・押しつぶしを含んだ実際の杖先を、飛んでいる間だけ保持する。
  M.anchor = (c, actor) => {
    if (stroke && stroke.who === actor && H.chars.tip) {
      stroke.tip = c.getTransform().transformPoint(H.chars.tip(actor));
    }
  };
  M.trail = c => {
    if (!stroke) return;
    const {who, w, targets, neg, u} = stroke, G = H.stage;
    const b = who && G.box(who), k = who && who._k || 1;
    const tip = who && H.chars.tip ? H.chars.tip(who) : { x:45,y:-175 };
    const {x,y} = stroke.tip ? c.getTransform().inverse().transformPoint(stroke.tip) :
      b ? {x:b.x + tip.x*k*(who.flip ? -1 : 1), y:b.y + tip.y*k} : {x:400,y:300};
    const col = pigment[w], pulse = Math.min(1, u*5), a = H.opts.calm ? .35 : 1;
    c.save();
    const d = 22+19*pulse;
    glow(c,x,y,94,col,a*.54);
    at(c,x,y,1,(neg?-u:u)*1.8,() => {
      e(c,0,0,d,d,null,'#fff7c6',2);
      for(let i=0;i<4;i++) {
        c.rotate(PI/2);
        star(c,d,0,8,col); star(c,d,0,4,'white');
      }
    });
    glyph(c, w, x, y, d*1.38, '#fffbe6', 1-u*.4);
    if (neg) glyph(c,'non',x-43,y-26,35,pigment.non,1);
    if (u > .2) {
      const end = (u-.2)*1.25, count=targets.length;
      targets.forEach((target,j) => {
        const dst = G.body(target), arc = Math.min(150,60+Math.abs(dst.cx-x)*.09+j%3*12);
        const point = m => [H.lerp(x,dst.cx,m),H.lerp(y,dst.cy,m)-sin(m*PI)*arc];
        const head = point(end), tail=[];
        for(let i=0;i<=8;i++) tail.push(point(Math.max(0,end-(8-i)*.077)));
        c.globalAlpha = count>6 ? .54 : .86;
        P.line(c,tail,col,count>6?5:9);
        P.line(c,tail,'#fffce4',2.6);
        glow(c,head[0],head[1],42,col,.86*a);
        star(c,head[0],head[1],14,'#fffce4',u*3);
        if(count<7) for (let i=1;i<7;i+=2) {
          const [xx,yy] = tail[i];
          star(c,xx,yy+sin(i*4+u*9)*14,3+i*.6,'#fff9d8');
        }
        c.globalAlpha = 1;
      });
    }
    c.restore();
  };
  M.seal = (c,q,u) => {
    const r = q.r * (.64 + .7 * H.out(u));
    c.save();
    c.globalAlpha *= (1-u)*(H.opts.calm ? .65 : 1);
    glow(c,q.x,q.y,r*1.6,q.col,.44);
    at(c,q.x,q.y,1,(q.neg?-1:1)*u,()=>{
      c.setLineDash([r*.57,r*.21]); e(c,0,0,r,r,null,q.col,3.6);
      c.setLineDash([]); e(c,0,0,r*.89,r*.89,null,'#fff9dc',1.5);
      for (let i=0;i<4;i++){c.rotate(PI*.5);star(c,r,0,6,'#fffceb');}
    });
    glyph(c,q.w,q.x,q.y,r*1.2,q.col,1);
    c.restore();
  };
  // できごとを材質別に描く。術者の言葉と実際に起きた現象が異なる場合にも追従。
  const brush = {
    heal:'heal mend regrow refresh born lively pal warm regain',
    frost:'freeze chill icelight slick icy',
    surf:'wet drink splash wetwake sprout',
    gust:'float higher fly dreamfloat bigballoon unheavy spin',
    seed:'flowerhead moss bloom vines leafshade',
    shield:'guard', strike:'hit smash sneak', quiet:'calm', dust:'victory',
    fail:'cannot resist toohot tooshock forbid coldseed notyet'
  };
  const paint = {};
  for(const [kind, names] of Object.entries(brush)) for(const n of names.split(' ')) paint[n]=kind;
  M.accent = (ev,b) => {
    const kind=paint[ev]; if(!kind || !b) return;
    H.fx.add('accent',b.cx,b.f,{kind, r:H.clamp(b.w*.6,34,128),h:H.clamp(b.h,48,260),
      life:kind==='strike' ? .26 : kind==='dust' ? 1.05 : .73});
  };
  M.accentPaint = (c,q,u) => {
    const {kind,r,h}=q, a=H.out(u), y=-h*.5;
    c.save(); c.translate(q.x,q.y); c.globalAlpha *= Math.min(1,(1-u)*3)*(H.opts.calm ? .55 : 1);
    if (kind==='gust'||kind==='heal'||kind==='quiet'||kind==='dust') {
      const col=kind==='gust'?'#a6fff7':kind==='heal'?'#ffc3d8':'#ffe186';
      for(let i=0;i<2;i++) {
        c.beginPath(); c.ellipse(0,-a*h*(.36+i*.42),r*(1+i*.2),r*.28,-.2,u*6+i*PI,u*6+i*PI+4);
        P.fs(c,null,col,4*(1-u)+.6);
      }
      for(let i=0;i<9;i++) {
        const theta=i*2.4+u*3, x=cos(theta)*r, yy=-a*h*(.56+H.hash(i)*.64)+sin(theta)*r*.18;
        if(kind==='heal'||kind==='quiet') at(c,x,yy,.5+H.hash(i)*.5,theta,()=>p(c,'M0 8Q-13-4-3-8Q9-4 0 8',col,'#fff7e9',1.3));
        else star(c,x,yy,5+H.hash(i)*6,col);
      }
    } else if(kind==='frost') {
      for(let i=0;i<5;i++) at(c,cos(i*2.4)*r*.84,-a*h*(i+.5)*.2,a*(.55+H.hash(i)),i+u,()=>{
        for(let j=0;j<6;j++){c.rotate(PI/3);p(c,'M0 0V-14M-4-12L0-8L4-12',null,'#edffff',2);}
      });
    } else if(kind==='surf') {
      for(let i=0;i<2;i++)e(c,0,0,r*(a+.3*i),r*(a+.3*i)*.23,null,i?'#fff':'#78dfff',2);
      for(const side of [-1,1])at(c,side*r*.6,0,[side*a,sin(u*PI)],0,()=>{
        p(c,'M-14 0Q10-8 8-52Q21-48 18-20Q22-32 38-29Q28-26 28-13Q38-21 48-15Q26-2 46 2Z',lg(c,0,-49,0,0,'#f4ffff','#51b9f1a6'),'#ecffff',2);
      });
    } else if(kind==='seed') {
      for(const side of [-1,1])at(c,side*r*.63,0,[side*a,a*h/135],0,()=>{
        p(c,'M0 0C50-34-18-59 10-92Q18-104 16-126',null,'#c7f883',4);
        p(c,'M12-23Q48-41 47-14Q29-7 12-23M8-54Q-18-55-21-78Q6-80 8-54M5-80Q32-105 38-88Q24-68 5-80','#80ca66','#d9fc86',2);
      });
    } else if (kind==='shield') {
      at(c,r*.7,y,.78+.2*a,0,()=> {
        p(c,'M0-57Q13-43 43-42V-12Q40 35 0 56Q-40 35-43-12V-42Q-13-43 0-57Z',lg(c,-32,-36,32,40,'#d6ffffe0','#51a1f484','#ddffff'),'#eaffff',3);
        P.crest(c,0,-4,1.8);
      });
    } else if(kind==='strike') {
      at(c,0,y,a,-.65,()=>p(c,'M-98 0Q-15-6 0-5L14-41L8-6L84-4L6 3L-16 38L-10 5Z','#fff9d0','#ffab4e',2));
    } else if(kind==='fail'){
      for(let i=0;i<3;i++) P.line(c,[[r*.6,y-i*9],[r*(.82+.42*a),y-i*12-16*a]],'#ffeac7',3);
    }
    c.restore();
  };
  // 常時表示は足もと・縁・頭上へ分散し、顔の内側は空ける。
  M.surface=(c,obj,w,h,t)=>{
    const s=obj.s;
    if(s.up && !obj.d.flyer){
      for(let i=0;i<2;i++){
        c.beginPath();c.ellipse(0,7+i*9,w*(.37+i*.08),w*.095,-.02,t*2+i*PI,t*2+i*PI+4);
        P.fs(c,null,i?'#a4f3ff':'#fcffe0',2.4);
      }
    }
    if(s.ice && obj.kind !== 'river' && obj.kind !== 'bridge') {
      const x=w*.62, y=h+10;
      const pts=[[-x,4],[-x*.9,-y*.68],[-x*.54,-y],[x*.5,-y*.96],[x,-y*.64],[x*.94,4]];
      P.poly(c,pts,lg(c,0,-y,0,5,'#e4ffff9c','#9ddef226','#63a6e78f'),'#eaffff',3);
      for(const d of [-1,1]) at(c,0,0,[d*x/100,y/100],0,()=>{
        p(c,'M98 0L84-64L53-96L75-43L58-10L0 2Z','#d8ffff66');
        p(c,'M89-55L74-25M82-59L72-40M-6 0L54-9L72-21','#ffffff40','#f7ffffd8',2);
      });
      star(c,x*.71,-y*.76,9+sin(t*3)*3,'white');
    } else if(s.wet && !obj.d.water && !/\bak\b/.test(obj.d.tags||'')) {
      for(let i=0;i<4;i++){
        const k=(t*.76+i*.27)%1;
        at(c,(i%2?1:-1)*w*(.42+.05*sin(t+i)),-h*(1-k),sin(PI*k)*.95,.12,()=>{
          p(c,'M0-10Q-11 4 0 6Q10 4 0-10','#5ab6edcc','#efffff',1.4);e(c,-1,1,1.6,2.5,'white');
        });
      }
    }
    if(s.born) at(c,0,-h*.38,1,0,()=>{
      for(const d of [-1,1]){e(c,d*8,0,3,5,'#372044','#fff9e9',1.4);e(c,d*8-1,-2,1,1,'white');}
      p(c,'M-4 6Q0 10 4 6',null,'#372044',2);
    });
    if(s.pal && !obj.d.person) at(c,w*.4,-h*.86+sin(t*2)*3,.8,0,()=>p(c,'M0 9C-26-9-6-16 0-7C6-16 26-9 0 9','#fa828e','#fff5b9',2));
    if(s.light && !/lumi/.test(obj.d.tags||'')) for(let i=0;i<4;i++) {
      const a=t*.78+i*PI/2;
      star(c,cos(a)*w*.59,-h*.5+sin(a)*h*.53,4+sin(2*a)*3,'#fffbd0');
    }
  };
})();

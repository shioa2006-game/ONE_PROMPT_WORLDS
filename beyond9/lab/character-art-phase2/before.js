/* 再検証専用。7f235157 の腕・脚・時計・全身を独立した名前空間で凍結。
   衣服の身頃・三人の頭と共通の筆は本体を使う。描き分けに legacy を渡す。
   新しいポーズの修正をここに反映しない。Phase 2.5 からは読み込まない。 */
(()=>{
 'use strict';
 const Uniform={...window.Uniform};
 const {bodies,wave,gear}=Uniform, {sin,cos,PI}=Math;
  function frame(i,opts={}){
    const {pose='idle',t=0,still=false,lod=2,turn=0}=opts;
    const d=bodies[i],k=d.k,u=t/4%1,phase=u*PI*2, beat=i*1.38+t*(1.8+.24*k);
    const a=wave(u,.055,.27/k,.72,.965),joy=pose==='joy'||pose==='win',walk=pose==='walk',step=pose==='step';
    const gait=walk?sin(phase*3):step?sin(phase*1.55)*sin(phase*.5)**2:0;
    const back=step?wave(u,.05,.42,.57,.96):0;
    const surprise=pose==='wow'?wave(u,.08,.19,.35,.74):0,hit=pose==='hit'?wave(u,.12,.23,.33,.8):0;
    const ready=pose==='ready'?a:0, cast=pose==='cast'?wave(u,.17,.43,.64,.9):0;
    const fire=pose==='cast'?wave(u,.46,.545,.62,.83):0;
    const study=pose==='study'?a:0,watch=pose==='watch'?a:0;
    let mood=opts.mood||'normal';
    if(mood==='normal'&&a>.2)mood=({wow:'wow',joy:'happy',down:'sad',hit:'pain',study:['think','smug','calm','think'][i],watch:['wow','smile','think','smile'][i],ready:'brave',cast:fire?'brave':'think',win:['happy','laugh','shy','smile'][i]})[pose]||mood;
    const low=['cry','sad','sleepy','shy'].includes(mood), perk=['laugh','happy','smug'].includes(mood);
    const breath=still?0:sin(beat), sway=still?0:sin(beat-.75);
    const nod=pose==='nod'?wave(u,.16,.27,.32,.49)+.6*wave(u,.54,.68,.7,.83):pose==='talk'?wave(u,.13,.21,.24,.34):0;
    const blink=still?0:wave((t+i*.63)%[3.83,3.3,4.24,3.61][i],2.04,2.13,2.16,2.28);
    const rise=joy?(i===2&&pose==='win'?0:Math.max(0,sin((u-.21)*PI*4))*a):0;
    const lean=turn*.028+.115*hit-.09*surprise+.046*fire+(mood==='shy'?.034:0)+.018*gait;
    const tilt= k*(.009*sway+.09*nod+(pose==='tilt'?.17*a:0)+(mood==='worry'?.103:mood==='shy'?-.087:mood==='think'?-.07:0)-.08*surprise-.12*hit+.022*turn);
    const lift=(low?6:perk?-4:0)+hit*19-8*surprise-2.6*breath-4*rise;
    const look=opts.look??(watch*(i===0?.78:i===2?-.55:0)+(mood==='shy'?-.81:mood==='think'?-.45:0)+turn*.7+(still?0:wave(u,.18,.25,.49,.58)*.25));
    const talk=opts.talk??((pose==='talk'?wave(u,.01,.055,.66,.74):i===2?cast:0)*Math.abs(sin(15*t+sin(6*t))));
    return {legacy:true,i,d,pose,t,u,mood,blink,turn,lod,breath,nod,look,talk,tilt,lean,lift,gait,back,rise,cast,fire,ready,study,watch,a,joy,low,perk,surprise,hit,
      dx:step?38*back:walk?65*sin(phase):.7*gait,dy:-24*k*rise-6*Math.abs(gait)+back*16,
      sway:Math.min(1,Math.max(-1,.42*sway+.33*gait+fire-.5*hit)),student:i===3,...gear,...opts.gear,
      robe:i===0?(opts.gear?.robe||gear.robe):gear.robe};
  }

 Uniform.frame=frame;
/* 生徒服。身頃の基準点はベルトの中心 (0,474)。左上からの光を共有する。 */
((U,P)=>{
 'use strict';
 const {p,e,at,lg,rg,rr,path}=P, ink='#291929', line='#493038', boot='#3b1e1b', black='#241a2c';
 const {stud,gold}=U;
 function shoe(c,o){
  const q=o.lod;
  p(c,'M-27-3Q-33 32-28 53L-29 77L-22 125L-25 139L1 145L5 152Q36 156 58 150Q61 137 56 132L48 111L34 93L26 58L27-3Z',lg(c,-32,47,38,36,'#512c24','#8c4d31','#654038','#4c2922'),ink,2.5);
  p(c,'M-27 41L27 43L25 72L-21 66L-27 81Z','#381d1b66');
  p(c,'M-21 95Q6 68 35 94Q37 109 52 117Q63 125 56 145Q18 151-12 143Q-22 130-21 95Z',lg(c,15,84,1,143,'#512b25','#9a5737','#b16c45','#693723'),boot,2);
  p(c,'M-18 121Q-8 101 9 105Q54 108 56 134Q31 125 9 130L-10 137Z','#67302270');
  p(c,'M-15 139Q-6 107 36 114Q58 118 57 138L56 145Q17 150-15 142Z',lg(c,-9,125,51,140,'#613323','#965638','#aa6942','#77402f'),boot,1.6);
  p(c,'M-26 128L-12 134L-9 142Q18 146 57 142L58 152Q34 156-13 153L-15 145L-26 144Z',lg(c,-26,0,54,0,'#211721','#432a2b','#28191f'),ink,2);
  if(q){
   p(c,'M-14 141Q12 147 56 142M-16 99Q7 80 33 96M7 49L12 84',null,'#d18b56',1.45);
   p(c,'M-4 123Q13 110 39 119Q45 126 20 125Z',lg(c,4,0,42,0,'#dc865220','#f9bc76bb','#ed965667'));
   if(q===2)p(c,'M38 121q-7-4-13-2M-10 119Q10 103 33 112M-19 75L-14 85',null,'#f6bb8299',1.5);
  }
  p(c,'M-41-1Q-38-13-9-12Q38-14 41-2L38 19L44 44Q32 52 0 53L-7 10L-14 54Q-35 53-43 45L-39 21Z',lg(c,-41,-1,42,7,'#53291e','#804531','#a86340','#673727'),boot,2.4);
  p(c,'M-41-1Q-33-14-6-12Q37-13 41-2Q23 10-7 9Q-31 8-41-1Z','#301c22',boot,1.7);
  p(c,'M-38 0Q-25 6-9 7L-16 49L-37 46L-41 43L-36 22Z M-5 7Q22 7 40-1L35 20L42 43Q27 50 1 49Z',lg(c,0,2,0,48,'#8e4f37','#764331','#875038'));
  p(c,'M-40-1Q-32 6-9 8L-16 49Q-30 48-40 44M-5 8Q18 8 39-1M-5 8L1 49Q31 50 41 43',null,'#da8a51',3.4);
  if(q){p(c,'M-35 22L-11 12L-17 44L-20 30ZM36 9L26 19L39 40L35 22Z','#391b1d4d');p(c,'M-3 11L3 48Q22 49 35 45M-36 3L-16 8',null,'#ffbb7d93',1.1);}
 }
 function legs(c,o){
  const {d,lod:q,gait:g,back}=o, girl=d.skirt;
  if(girl)p(c,'M-52 464H49L63 556H-64Z','#21182b');
  if(!girl)p(c,'M-64 486L64 486L68 578H-73Z',lg(c,0,493,0,578,'#271b29','#443746'),black,2);
  for(const s of [-1,1]){
   const step=s*g, lift=Math.max(0,-step), ax=(girl?81:65)-g*6+o.turn*s*6;
   const ay=850-lift*50+step*6+back*(s>0?9:-8);
   at(c,0,0,[s,1],0,()=>{
    const knee=(girl?65:53)+step*13,ky=(girl?743:721)-lift*25+step*17;
    const fill=lg(c,2,539,92,795,...(girl?['#291d2b','#3e303d','#4a3c49']:['#352839','#4b3d4b','#3e3342']));
    const d='M0 549L'+(girl?74:79)+' 545 Q84 626 '+(knee+30)+' '+(ky-23)+' l4 18 -4 19 Q'+(ax+36)+' '+(ay-70)+' '+(ax+27)+' '+(ay-19)+' L'+(ax+30)+' '+(ay+1)+' Q'+ax+' '+(ay+14)+' '+(ax-30)+' '+(ay+2)+' L'+(ax-27)+' '+(ay-15)+' Q'+(ax-42)+' '+(ay-79)+' '+(knee-26)+' '+(ky+28)+' L'+(knee-32)+' '+(ky+10)+' l3 -15 L0 582Z';
    if(girl){
     const pathLeg=`M25 693L91 685Q92 713 ${knee+22} ${ky-8}Q${ax+26} ${ay-62} ${ax+23} ${ay+1}Q${ax} ${ay+11} ${ax-22} ${ay+1}Q${ax-40} ${ay-74} ${knee-22} ${ky}L23 707Z`;
     p(c,pathLeg,lg(c,60,710,91,851,'#2b1d2a','#473747','#3c2c38'),black,2.2);
     at(c,ax,ay,[.94,1],.12*lift,()=>shoe(c,o));
     p(c,'M'+(ax-23)+' '+(ay-13)+' l2 15 q24 8 43 0 l-1 -15','#3f303e',black,1.9);
     return;
    }
    p(c,d,fill,black,2.4);
    c.save();c.clip(path(d));
    p(c,'M-5 507H110V556L31 572L22 604L3 579L18 617L-1 604Z','#160f1c92');
    {
     p(c,'M43 547Q51 616 '+(knee+4)+' '+ky+' Q'+(ax+1)+' '+(ay-27)+' '+(ax+5)+' '+(ay+6),null,'#1f1525b5',1.6);
     at(c,knee,ky,1,0,()=>p(c,'M-35-23L-6 22L-20 17L-28 35L-39 9ZM39-8L9 24L32 20ZM-30 26L-5 51L-25 38Z','#281f2eaa'));
     if(q)p(c,'M21 573Q25 675 46 710L22 694L24 790L41 856L16 866L-5 625Z','#7d647024');
    }
    c.restore();
    at(c,ax,ay,1,.12*lift,()=>shoe(c,o));
    p(c,'M'+(ax-29)+' '+(ay-19)+' l1 20 q24 10 56 0 l-1 -19',fill,black,2);
    if(q)p(c,'M'+(ax+4)+' '+(ay-39)+' l2 45 m-35 -22 l20 8 -18 -19',null,'#281c28',1.5);
   });
  }
  if(girl){
   at(c,0,0,1,o.sway*.007,()=>{
    p(c,'M-61 513L59 514L135 691Q91 722 0 719Q-98 716-135 689Z','#231a2d',ink,2);
    for(let j=-2;j<=2;j++){
     const a=j*24,b=j*54+(o.sway*6),w=j?27:41, y=723-7*j*j;
     const shape=`M${a-14} 505L${a+14} 505L${b+w} ${y-4*j}Q${b} ${y+5} ${b-w} ${y+4*j}Z`;
     p(c,shape,lg(c,b-w,665,b+w,674,'#2b2337','#48405b','#373049'),ink,2.3);
     c.save();c.clip(path(shape));
     p(c,`M${b-w-3} ${y-25+4*j} Q${b} ${y-19} ${b+w+3} ${y-25-4*j}`,null,gold(c,b-w,0,60,0),10);
     if(j&&q)p(c,`M${a} 550L${b-Math.sign(j)*w} ${y}l${j*6} 0Z`,'#1914288a');
     c.restore();
    }
    p(c,'M-78 540L-68 576L-4 551L42 576L80 539Z','#17112255');
   });
  }
 }
 U.legs=legs;
})(Uniform,HV.pen);
/* 腕と道具。画面外側を正の x とする片腕の座標を使う。握りの奥、道具、親指の順。 */
((U,H)=>{
 'use strict';
 const P=H.pen,{at,p,rr,e,lg,rg,glow,glyph,star}=P,{sin,cos,atan2,hypot,PI}=Math;
 const ink='#271929',rim='#532619', skin='#ffdbb9';
 function staff(c,o,pin){
  const {staff:s,lod:q}=o;
  const r={crystal:134,mebae:135,kashi:162,hiuchi:148,kazakiri:159,inazuma:169}[s]||129;
  const wood=s==='kazakiri'?['#28544e','#79b799','#2b514a']:['#45271e','#ba7442','#5e392b','#44211c'];
  const paint={crystal:['#cfff8c','#58b82a','#0e7443'],hiuchi:['#fff793','#ff9743','#a02613'],kazakiri:['#cdfefd','#6bddd8','#025670'],inazuma:['#fff1af','#c1aeff','#523487']}[s];
  at(c,0,0,[1,r/125],0,()=>{
   p(c,'M-5-21Q-9-24-3-28L5-27Q9-26 6-12L5 50L8 81H-7L-5 47Z',lg(c,-6,0,7,0,...wood),ink,2);
   if(q)p(c,'M-3 14L0 32L-2 43M3 39L1 54L4 67M2 6L2 21',null,'#e59a566e',1.4);
   if(s==='kashi'||s==='mebae'){
    p(c,'M-6 72L-7 104L-3 125L4 125L7 90L6 67Z',lg(c,-7,0,7,0,...wood),rim,2);
    if(s==='kashi'){
     p(c,'M1 96L-23 71L-21 84L-6 114M4 109L18 89L16 80L4 92',lg(c,-8,80,4,109,...wood),rim,2);
     p(c,'M-12 83Q-25 63-11 55Q-1 71-12 83Z','#78ad50','#2a4227',2);
    }
   }else{
    const [a,b,d]=paint||['#d2e7b7','#5a9681','#206d4f'];
    if(s!=='crystal')for(const side of [-1,1])at(c,0,80,[side,1],0,()=>{
      p(c,s==='inazuma'?'M3 8L16 4L28-22L26 9L19 9L16 25L5 30Z':'M3 4Q21 6 25-14Q31 17 5 25Z',U.gold(c,0,-14,22,45),rim,2);
    });
    p(c,'M0 75L15 93L0 125L-15 93Z',lg(c,-12,96,12,94,d,b,a),'#24402b',2);
    p(c,'M0 76V96L-11 93Z',d);
    p(c,'M0 96L0 123L11 93Z',a);
    p(c,'M0 123L-11 93L0 96Z',d);
    if(q)p(c,'M-10 92L0 96L10 92M0 80V120',null,'#fffdb4',1.5);
   }
   rr(c,-9,71,18,11,4,U.gold(c,-8,70,17,5),rim,1.8);
   p(c,'M-7 77L7 77',null,'#ffe097',1.5);
   pin(0,125);
   if(o.cast+o.ready>0)glow(c,0,125,51,(paint||['#fff4ab'])[0],.67*(o.cast+o.ready));
  });
 }
 const angleCorrection=o=>-2.55*o.cast+1.87*o.fire-4.16*o.ready;
 function hammer(c,o,pin){
  rr(c,-9,-26,18,115,5,lg(c,-9,0,8,0,'#472323','#ba7044','#663727'),ink,2.4);
  if(o.lod)for(let j=0;j<6;j++)p(c,'M-8 '+(11+j*11)+'q8-4 16-3',null,'#422221',1.8);
  rr(c,-13,70,26,16,3,U.gold(c,-12,64,25,17),rim,2);
  p(c,'M-44 86L-30 78H36L48 86V126L33 137H-35L-45 129Z',lg(c,-40,74,46,135,'#b69a83','#644f50','#513c3b','#382930'),ink,2.7);
  p(c,'M-30 79L-23 87L-24 126L-35 136L-45 128V87Z','#3f3034');
  p(c,'M-44 88L-25 87L-23 126L-34 136M-22 87L45 87M-23 126L44 126M-31 79L-24 87',null,'#ecceba9f',1.9);
  at(c,9,108,[-1,1],angleCorrection(o),()=>{
   p(c,'M-13 3Q-16-5-8-10L-6-4Q2-9 1-20Q9-13 10-4L14-9Q18 10 4 15Q-8 18-13 3Z','#f96615','#983413',1.5);
   p(c,'M-8 7Q-8-1 2-6L1 6L9 3Q8 13 1 14Q-5 13-8 7Z','#ffe566');
  });
  pin(9,108);
  if(o.cast||o.ready){
   c.save();c.globalAlpha*=o.cast+o.ready;
   glow(c,9,104,106,'#ff812a',.84);
   for(let j=-2;j<=2;j++){
    const h=34+12*cos(o.t*17+j);
    at(c,j*16,130,1,.14*sin(o.t*12+j),()=>p(c,`M-11 -2Q-7 13 2 ${h}Q-1 21 10 18L9 -3Z`,lg(c,0,0,0,h,'#fff49f','#ff9525','#ff411000')));
   }
   c.restore();
  }
 }
 function volume(c,o,pin,open,roll){
  c.save();c.rotate(-roll);
  const embrace=Math.max(o.study,open,o.ready,o.cast,o.watch);
  at(c,-34-16*embrace,18-65*embrace,[1.08,1],-.22+.1*embrace,()=>{
   const q=o.lod;
   rr(c,-78,-53,109,141,6,lg(c,-79,0,28,86,'#133239','#425c5e','#21424a'),ink,3);
   rr(c,-71,-49,92,130,2,lg(c,-72,0,-37,0,'#af7f5a','#ffe1b2','#a87a55'),rim,2);
   if(q)for(let j=0;j<4;j++)p(c,'M'+(-69+j*4)+'-45v122',null,'#a968486e',1.5);
   rr(c,-55,-55,92,137,4,lg(c,-54,-55,37,82,'#153747','#345863','#203641'),ink,2.8);
   rr(c,-47,-46,76,118,1,null,U.gold(c,-47,-41,68,98),3.6);
   if(q)for(const x of [-41,23])for(const y of [-40,66])e(c,x,y,2.4,2.4,'#fcc16c');
   p(c,'M-23-12C4-15 4 36-25 27C-7 58 28 24 7-6Q-7-21-23-12Z',U.gold(c,-22,-6,33,53),'#563529',1.3);
   pin(-11,8);
   if(open>.005){
    at(c,29,9,[open,1],0,()=>{
     p(c,'M-5-61Q27-60 88-47L88 72Q30 56 0 67Z','#164954',ink,3);
     p(c,'M-3-55Q24-61 82-43L81 63Q26 51-4 62Z',lg(c,-5,4,78,4,'#d5a178','#ffefd1','#ffd897'),rim,1.6);
     if(q)for(let j=0;j<10;j++)p(c,'M9 '+(-41+9*j)+'q20-2 63 5',null,'#91482c71',1.5);
     const x=78*cos(o.t*6.5);
     p(c,`M-6-57Q${x*.35}-80 ${x}-61L${x} 47Q${x*.55} 27 -5 61Z`,lg(c,0,40,x,50,'#be8c69','#fff4d7','#f9cd96'),'#885330',1.4);
     c.save();c.scale(-1,1);
     for(let j=0;j<3;j++){
      const x=-1-33*j,y=-70-87*((o.t*.72+j/3)%1);
      glow(c,x,y,27,'#89edff',.74);glyph(c,['ak','ruf','sana'][j],x,y,22,'#58f5fb',2.2);
     }
     c.restore();
    });
   }
  });c.restore();
 }
 function palm(c,o,hand){
  const flesh=lg(c,0,0,21,86,'#e49261','#ffe2c3','#ffd8ad','#efab7f');
  if(hand==='open'){
   p(c,'M-14-17L-23 18L-37 33Q-42 46-32 42L-19 32L-17 73Q-13 87-7 76L-6 46L-3 86Q0 93 6 86L7 48L12 80Q17 88 21 79L19 42L29 65Q36 71 37 61L26 23L15-13Z',flesh,rim,2.2);
   p(c,'M-16 9Q-3 22-14 30L4 23M6 40L19 33',null,'#cc794a',1.7);return;
  }
  p(c,'M-13-21L-17 11Q-26 26-22 43L-21 62Q-18 76-11 68L-10 56L-6 43L-2 62L-10 77Q-23 81-15 87Q-19 94-10 94L11 82Q16 79 16 72L23 44L16-17Z',flesh,rim,2.3);
  p(c,'M-20 57L-14 62L-8 42L-2 34L-5 41L-1 63L-9 78L-14 80L-6 64L-8 55L-14 68L-19 66Z','#a54b32');
  p(c,'M-20 65Q-18 60-13 63M-15 87L-4 80L4 70M-11 76Q-2 74 0 67',null,'#b8613c',1.6);
  if(o.lod===2)p(c,'M-19 29Q-21 39-18 56M12 22L17 41',null,'#fff6d5',2.4);
 }
 function hold(c,o,kind,pin,angle,open,roll){
  const book=kind==='book';
  if(book)volume(c,o,pin,open,roll);
  p(c,'M-15-23L-21 16L-16 41Q-16 75 3 75L21 70L29 58L25 22L15-16Z',lg(c,0,-1,22,69,'#ec9b6f','#ffdfb8','#fbc293','#d48462'),rim,2.35);
  if(!book){
   at(c,8,52,1,angle,()=>kind==='hammer'?hammer(c,o,pin):staff(c,o,pin));
   p(c,'M-16 15Q-21 36-13 51L-9 61Q-2 72 3 60L1 50Q-1 41 4 36L22 48L26 62Q32 60 29 47L28 25L15-3L-12-4Z',lg(c,-3,4,18,59,'#efac78','#ffdfc0','#ffd0a4'),rim,2);
  }else{
   p(c,'M-14 10Q-25 23-20 56Q-18 65-10 59L-6 39L-4 58L7 68L18 66L28 55L25 21L14-4Z',lg(c,-8,10,24,66,'#ffdfbf','#ffcfa8','#e79968'));
   p(c,'M-18 54Q-12 50-9 56M-6 38L-4 59L6 68M7 48L11 63L16 68',null,'#aa5637',2);
  }
  if(o.lod)p(c,'M-8 58q1-5 6-3M22 33L18 19',null,'#fff0d7',1.9);
 }
 function armPlan(o,s){
  const left=s<0,{i,gait,ready,cast,fire,study,watch,joy,a,hit,surprise}=o;
  let x=130+(i===1?18:0)+(left?4:0)-(left&&i===2?4:0)+gait*7+surprise*45+hit*26+(o.perk?9:0),y=546+(i===1?12:0)-14*Math.max(0,s*gait)-12*hit;
  let angle=i===1?-.36:-.68,roll=-.21+.07*o.sway,open=0,hand='';
  const move=(k,X,Y,R)=>{x+=(X-x)*k;y+=(Y-y)*k;roll+=(R-roll)*k;};
  if(left&&i===0&&o.staff!=='none'){
   hand='staff';move(ready+cast,196,292,-1.96);move(fire,254,346,-1.46);angle-=1.98*(ready+cast)-.87*fire;
  }else if(left&&i===1&&o.hammer){
   hand='hammer';move(cast,174,329,-2.33);move(ready,206,350,-1.98);move(fire,251,400,-1.35);angle-=2.55*cast-1.87*fire+4.16*ready;
  }else if(left&&i===2&&o.book!=='none'){
   hand='book';open=o.book==='open'?1:o.book==='closed'?0:watch+ready+cast;
   move(Math.max(study,watch,ready+cast,open),96,436,1.05);
  }else if(!left){
   if(i===0||i===3){
    move(study,57,326,2.49);
    move(watch,224,395,-1.88);if(watch>.48)hand='open';
    move(cast,187,479,-.7);
   }else if(i===1){
    move(Math.max(study,ready),92,464,.99);
    move(watch,219,287,-2.78+sin(o.t*12)*.4);if(watch>.22)hand='open';
   }else if(i===2&&o.book!=='none'){
    move(Math.max(study,watch,cast+ready,o.book==='open'?1:0),79,428,1.39);
   }
   if(joy&&i!==2){move(a,187,257,-2.82);if(a>.5)hand='open';}
  }
  if(!hand&&left)move(cast+ready,238,353,-2);
  // 二節を曲げ、手首の先に掌を置く。肘は体の外側または下方に向ける。
  const sx=76,sy=319, dx=x-sx,dy=y-sy,len=Math.max(1,hypot(dx,dy));
  const bend=Math.min(111,Math.sqrt(Math.max(0,115*115-len*len/4)));
  const t=U.clamp((475-y)/115),side=dx>0?-1:1;
  let ex=sx+dx*.51+dy/len*bend*(1-2*U.smooth((dx-29)/60))*t,ey=sy+dy*.51-dx/len*bend*side*t;
  const lower=U.smooth((dy-82)/35);ex+=Math.min(10,Math.max(0,dx*.1))*lower;ey-=6*lower;
  return {s,sx,sy,x,y,ex,ey,hand,roll,angle,open,front:y<492||!!open};
 }
 function sleeve(c,o,a,lower){
  const {sx,sy,x,y,ex,ey}=a;
  const X=lower?ex:sx,Y=lower?ey:sy,dx=(lower?x:ex)-X,dy=(lower?y:ey)-Y;
  const len=hypot(dx,dy),theta=atan2(-dx,dy);
  at(c,X,Y,1,theta,()=>{
   const color=lg(c,-24,0,24,5,'#292136','#47405b','#39334f','#282033');
   const d=lower?`M-23 3C-20-31 22-25 23-3L21 ${len}H-22Z`:`M-26 0Q0-37 28-4L23 ${len+3}Q0 ${len+31}-23 ${len+2}Z`;
   p(c,d,color,ink,2.4);
   if(o.lod){
    if(lower){
     p(c,`M-22 21Q-6-1 17 2L-13 4L-20 ${len-18}Z M21 9L3 40L18 28Z`,'#21192c8a');
     if(o.lod===2)p(c,`M17 30L16 ${len-22}`,null,'#77668965',2.8);
    }else p(c,`M-22 36L23 50L19 ${len}Q13 ${len-19}-21 ${len-14}Z`,'#1d1629a6');
   }
  });
 }
 function forearm(c,o,a,pin){
  const {hand,x,y,angle,roll,open,ex,ey}=a;
  sleeve(c,o,a,true);
  at(c,x,y,1,roll,()=>{
   if(['staff','book','hammer'].includes(hand))hold(c,o,hand,pin,angle-roll,open,roll);
   else{palm(c,o,hand);pin(0,62);}
   if(o.watch&&a.s===1&&o.i===0){
    c.save();c.globalAlpha*=o.watch;
    at(c,5,132,[-1,1],-roll,()=>{glow(c,0,0,95,'#fff097',.6);glyph(c,'ruf',0,0,55,'#c77520',2);star(c,34,12,8,'#ffe073');});c.restore();
   }
  });
  at(c,x,y,1,atan2(ex-x,y-ey),()=>{
   p(c,'M-30-2Q-24 10 29 1L26 11Q0 18-25 10Z','#8d573d',rim,1.9);
   p(c,'M-27-40Q0-49 26-42Q30-40 30-34L31 4Q15-6-12 0L-27 5Q-32 5-31 2L-31-34Z',lg(c,-29,-12,30,-15,'#c39177','#f2d5b7','#ffedcf','#ffe9d0'),rim,2.3);
   p(c,'M-29 6L-28-38L-18-41L-20 5Z','#8c5b4a47');
   at(c,20,-21,[.68,1],0,()=>U.stud(c,0,0,6.6,o.lod));
  });
 }
 U.arms=o=>[-1,1].map(s=>armPlan(o,s));
 U.armLayer=(c,o,plans,layer,pin)=>{
  plans.forEach(a=>at(c,0,0,[a.s,1],0,()=>{
   if(layer===0)sleeve(c,o,a,false);
   if(layer===(a.front?2:1))forearm(c,o,a,a.s<0?pin:()=>{});
  }));
 };
})(Uniform,HV);
/* 足元と装備の接点を舞台座標で返す。顔の原寸座標は制服側で吸収する。 */
((U,A,P)=>{
 'use strict';
 U.actor=(c,i,v,opts,x,y,h,flip=false)=>{
  if(v!=='D'&&i!==3){
   const t=opts.t||0,keys=['normal','smile','laugh','wow','sad','worry','angry','brave','cry','shy'];
   const a=A.frame(i,v,v==='A'||keys.includes(opts.mood)?opts.mood||'normal':'normal',opts.pose||'idle',t,!!opts.still);
   if(opts.look!=null)a.look=opts.look;if(opts.talk!=null)a.talk=opts.talk;
   return {tip:A.actor(c,i,v,a,x,y,h,flip),eyes:{x,y:y-h*.77}};
  }
  const o=U.frame(i,opts),d=o.d,arms=U.arms(o);
  const inv=c.getTransform().inverse(),result={};
  const record=(name,x,y)=>{const p=inv.multiply(c.getTransform()).transformPoint({x,y});result[name]={x:p.x,y:p.y};};
  const tip=(x,y)=>record('tip',x,y);
  c.save();c.translate(x,y);c.scale((flip?-h:h)/1000,h/1000);
  c.translate(o.dx,0);
  if(opts.shadow!==false){
   c.save();c.scale(1,.074);P.e(c,0,-134+o.back*192,167,165,P.rg(c,0,-130,4,166,'#69352f58','#7638314b','#7e493c38'));c.restore();
  }
  c.translate(0,-1004+o.dy);
  record('foot',0,1004);
  function upper(f){
   c.save();c.translate(0,d.y);c.scale(d.sx,d.sy);c.translate(0,474);c.rotate(o.lean);c.translate(0,-474);
   c.translate(0,o.lift);f();c.restore();
  }
  upper(()=>U.lining(c,o));
  U.legs(c,o);
  upper(()=>{
   U.armLayer(c,o,arms,0,tip);
   U.torso(c,o);
   U.armLayer(c,o,arms,1,tip);
   U.cape(c,o);
   arms.forEach(a=>{record(a.s<0?'grip':'hand',a.s*a.x,a.y);record(a.s<0?'elbow':'elbow2',a.s*a.ex,a.ey);});
   c.save();c.translate(o.turn*6,(d.chin-d.y)/d.sy+o.nod*8+(o.low?6:0)+o.hit*5);
   c.rotate(o.tilt);c.scale(1/d.sx,1/d.sy);c.translate(-d.x,-d.chin);
   record('eyes',d.x,d.eye);
   U[i===3?'fin':U.ids[i]](c,o);
   c.restore();
   U.armLayer(c,o,arms,2,tip);
  });
  c.restore();return result;
 };
})(Uniform,Atelier,HV.pen);
 window.Uniform.before=Uniform;
})();

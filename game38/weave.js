// 印の順序で術式を決める。飛び方と着弾後の性質は独立して働く。
(() => {
'use strict';
const seals = [
  ['火', '#ff875c', '火球', '狙った場所で大きく炸裂', '誘爆', '命中のたび周囲も焼く'],
  ['氷', '#80e6ff', '氷槍', '扇状の槍が敵を貫通', '凍結', '減速し、重ねると凍る'],
  ['雷', '#e0abff', '電弧', '近い敵から次々伝う', '放電', '隣の敵にも雷が飛ぶ'],
  ['風', '#6bf1bb', '竜巻', '周囲の敵を巻き込む', '突風', '敵を押し戻す風の刃'],
  ['星', '#ffda77', '流星', '空から星が敵を追う', '残光', '少し後で再び弾ける'],
  ['影', '#fc92c8', '黒猫', '獲物に飛びかかる', '転生', '倒した敵が蝶になる']
];
const names = [
  '真紅の太陽','冬の花火','鳴神の灯','陽炎の輪','宵の明星','鬼火の宴',
  '紅蓮の針','永久凍土','紫電の櫛','雪颪','星の雨垂れ','宵闇の棘',
  '火走り','霜の縫糸','天の樹','嵐の行進','光の糸車','黒い稲妻',
  '焔の輪舞','雪の檻','雷雲','天つ風','銀河の渦','夜の大釜',
  '天火繚乱','六花星','星鳴り','彗星群','満天の庭','墜ちる月',
  '火車','雪豹','雷獣','風切り猫','金の瞳','九つの命'
];
// 研究を重ねると魔法書の余白に残る、小さな観察記録。
const notes = [
  '一度消えた火が、爆心でもう一度咲く。',
  '火花が冷たい。足を奪えばもう一発狙える。',
  '火の届かない外側にも、雷の枝が伸びた。',
  '群れを押し返す。次は少し奥を狙おう。',
  '爆風が去ったあと、遅れて星が瞬く。',
  '火の中から、夜色の蝶が飛び立った。',
  '貫いた影が、一本の導火線のように爆ぜる。',
  '氷槍が五本に。近くなら一度に何本も当たる。',
  '槍と槍の隙間を、稲妻が縫っていく。',
  '並んだ影をまとめて奥へ押しやった。',
  '槍の通り道に、光の粒がこぼれ落ちる。',
  '硬い影の後ろからでも、弱った影を狙える。',
  '密集した群れほど、炎が何重にも重なる。',
  '急ぐ影から凍らせて、次の術を選ぼう。',
  '雷の枝が伸びて、七つの影を渡り歩いた。',
  '跳ねるたびに風が吹き、群れが遠ざかる。',
  '光の印が一斉に弾けた。まるで星座だ。',
  '雷が途絶えても、蝶が旅を続けてくれる。',
  '集まった影が、互いを焼く火種になる。',
  '逃げ道のない吹雪。重なるほどよく凍る。',
  '渦の外にいる影にも、雷が手を伸ばした。',
  '渦がひとまわり大きく、息も長くなった。',
  '渦の中心に光が集まって、弾け続ける。',
  '渦の底で眠りについた影が、蝶に変わる。',
  '五つの火種が落ちてくる。密集地を狙おう。',
  '散る雪は群れに、重なる雪は大物に。',
  '流星が着くたび、次の影に雷が走る。',
  '空から降る風に押され、影が後ずさる。',
  '流星が八つに増えた。残光も八つぶん。',
  '群れの中の弱い影から、蝶が生まれる。',
  '猫の足跡に火が灯る。本人は平気らしい。',
  '飛びかかって凍らせ、動けない間にもう一跳び。',
  'ひとりぼっちの影には、雷も猫も集まる。',
  '追いかけて、押し戻して、また追いかける。',
  '金色の足跡が、あとからもう一度光る。',
  '一匹のはずが二匹に。どちらも本物らしい。'
];
const reactions = ['白霧爆発','嵐の柱','日蝕'];
const bestiary = {
  moth: [70, 63, 31, 1], swift: [41, 127, 22, 1], shell:[305, 41, 48, 2],
  bud: [155, 51, 41, 2], eye:[205, 46, 40, 2], lance:[126, 72, 35, 2],
  seed:[35, 104, 17, 1], bolt:[28, 164, 16, 1], boss:[2200, 78, 106, 4]
};
const chapters = ['月澄む湖畔','茜の回廊','氷晶の峰','夜の果て'];
const spirits = ['灯角の鹿','空渡りの鯨','霜羽の梟','星喰いの竜'];
const contracts = [
  ['二種類の印を逆順にする','狙った高さを金の光が貫く'],
  ['先だけ同じ印にする','影を鈍らせる星の雨が降る'],
  ['四つの印をすべて変える','翼から八本の光の羽を放つ'],
  ['別の印を二つずつ重ねる','空全体を星の輪で包み込む']
];
// 写し星と手元の術を一緒に読んだときの形
function constellation(main,echo,freed){
  if(main==null||echo==null||main===echo)return -1;
  const a=Math.floor(main/6),b=main%6,d=Math.floor(echo/6),e=echo%6;
  if(freed>=1&&a===e&&b===d)return 0;
  if(freed>=2&&a===d)return 1;
  if(freed>=3&&new Set([a,b,d,e]).size===4)return 2;
  if(freed>=4&&a===b&&d===e)return 3;
  return -1;
}
// 群れの単位で編成。空を掃ききれば次の群れが早めに訪れる。
const nights = [
  ['灯りを守る夜','左の結界に迫る夜蛾を、空を長押しして祓おう。','mmm mmm mms mmms mmmm mmsm smms mmmms'],
  ['跳ねる火の粉','小さな影は足が速い。凍らせたり、まとめて射抜いたり。','ssmm smms mmmm sssmm msms mmsms ssssm mmsmm ssmmss'],
  ['角に宿る光','星座を覆う影が現れる。赤い光弾も魔法で消せる。','mmmss sssmm mmsmm ssmmss msmsm B'],
  ['浮遊する殻','大きな殻は頑丈。何度も当たる術や、足止めを試そう。','hmm mmsms hmss mmhmm hsh sssmmh mmhmh sshmms mhsmh hsmmsh'],
  ['夜の花園','空に咲く花は、散ると小さな影に分かれる。','bmm bssmm hmbm bbss msmsmh bmmsb hmbss bbhmm sssbms bhbsh'],
  ['朱に沈む海','空渡りの歌が聞こえる。大小の影を一緒に巻き込もう。','bmmh hsmss bbsms msbhm hmshsb ssmbhs B'],
  ['紅い眼差し','紅い目が遠くから光弾を放つ。奥まで届く術も有効。','emm bmmss ehsm mssbb emmeh sssshm eebb hsbmmh bseesm ehssbh'],
  ['氷河を裂く尾','尾が光ったら突進の合図。早めに動きを封じよう。','lmsl emssm llbmm hsmlh lsselm bblmsh elmmle hssbhl lslsls hlebhm llssee'],
  ['銀翼の番人','翼に月の光が集まる。結界のそばの影にも気を配ろう。','llemm mhbsh lmemls shlbsm hbbse slsessm B'],
  ['振り返る星','速い群れと硬い影が入り交じる。写し星で二つの術を。','mhbml ssselb llhssm mbehbs bbllsm ehmhsm sslblh hbebes llmmlle essbhll hhlbems'],
  ['最後の灯台','星が隠れる前に、得意な組み合わせを見つけよう。','lhemsm slbmle hhbems bslbll eehlssb ssslhhm hlmhel lblebhs hehhms lllsmbe belshls ehhlbel'],
  ['星を織るもの','取り戻した星が導く先へ。最後の星座を夜から解き放とう。','hlemsm slehlb mhbbsl leemlhs bshlbs hhllem ssleblh B']
];
const part = n => Math.floor(n/3);
const count = n => n >= 6 ? 6 : n >= 3 ? 5 : n >= 1 ? 4 : 3;
const cd = [.72,.68,.51,1.18,.99,.91];
const color = i => seals[i][1];
const delay = found => Math.max(1.25, 2.85 - Math.floor(found/3)*.14);
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const rand = (a,b) => a + Math.random() * (b-a);
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const origin = {x:303,y:468};
class Sky {
  constructor(n,lab,notify=()=>{}){
    this.n=n; this.act=part(n); this.lab=lab; this.notify=notify;
    this.foes=[]; this.shots=[]; this.effects=[]; this.waiting=[];
    this.groups=nights[n][2].split(' '); this.wave=0; this.next=.25;
    this.hp=this.maxHP=14; this.time=this.cool=this.echoCool=this.kills=this.chain=this.total=0;
    this.ended=false; this.chainTime=0; this.boss=null;this.summonWait=0;
    if(lab) this.practice();
  }
  add(kind,x,y,options={}){
    const [hp,speed,r,cost]=bestiary[kind], boss=kind==='boss';
    const max=boss?[2610,3990,5000,6250][this.act]:this.lab?(kind==='shell'?520:125):Math.round(hp*(1+this.n*.102));
    const e={x,y,base:y,hp:max,max,speed,r,cost,kind,boss,t:0,seed:rand(0,6.28),flash:0,
      mark:-1,markTime:0,react:0,ice:0,frozen:0,curse:0,attack:boss?3:rand(2.4,3.7),rush:0,...options};
    this.foes.push(e); return e;
  }
  practice(){
    const pts=[[775,414],[954,342],[1040,505],[1210,280],[1320,470],[1143,594],[1408,345]];
    pts.forEach(([x,y],i)=>{
      if(!this.foes.some(e=>e.slot===i)) this.add(i===2?'shell':'moth',x,y,{slot:i,start:x});
    });
  }
  group(){
    const items=this.groups[this.wave++], spread=[0,1,2,3,4,5,6];
    this.next=6.45-this.act*.25;
    if(items==='B'){
      this.boss=this.add('boss',1650,355);
      this.notify('boss');return;
    }
    const pattern=this.wave%4, base=rand(250,525);
    for(let j=0;j<items.length;j++){
      const type=({m:'moth',s:'swift',h:'shell',e:'eye',l:'lance',b:'bud'})[items[j]];
      let y;
      if(pattern===0) y=base+Math.sin(j*1.3)*106;
      else if(pattern===1) y=390+(j-(items.length-1)*.5)*70;
      else if(pattern===2) y=(j%2?240:540)+rand(-65,65);
      else y=180+spread.splice(Math.floor(Math.random()*spread.length),1)[0]*73;
      const portal = pattern===1||this.wave%5===0||j===0||j===items.length-1;
      const x = portal?rand(1030-this.act*66,1475):1565+(j-1)*72;
      if(portal) {
        const lag=.65+j*.24;
        this.effect('portal',{x,y},'#e88ecb',52,lag);
        this.later(lag,()=>this.add(type,x,y));
        this.opening=lag+.05;
      } else this.add(type,x,y);
    }
  }
  near(p,range,skip,used){
    let best=null;
    for(const e of this.foes){
      if(e===skip||e.hp<=0||e.x>1610||used?.has(e)) continue;
      const d=dist(p,e)-e.r*.64;
      if(d<range){ best=e;range=d; }
    }
    return best;
  }
  around(p,r,f){
    for(const e of this.foes) if(e.hp>0 && e.x<1630 && dist(p,e)<r+e.r*.75) f(e);
  }
  effect(type,p,col,r,duration,extra){
    this.effects.push({type,x:p.x,y:p.y,col,r,t:0,d:duration,seed:rand(0,7),...extra});
  }
  later(time,action){this.waiting.push({time,action});}
  arc(p,e,col,size=1){this.effect('arc',p,col,size,.31,{tx:e.x,ty:e.y});}
  damage(e,power,col,heavy=false){
    if(e.hp<=0)return;
    const dmg=Math.ceil(power); e.hp-=dmg; e.flash=.15;this.total+=dmg;
    if(!e.number||e.number.t>.16){
      this.effect('num',{x:e.x+rand(-10,10),y:e.y-e.r*.76},col,heavy?26:20,.7,{amount:dmg});
      e.number=this.effects.at(-1);
    }else e.number.amount+=dmg;
    if(e.hp>0)return;
    this.notify('kill',e); this.kills++;this.chain++;this.chainTime=1.7;
    this.effect('pop',e,col,e.r+20,.58);
    if(e.kind==='bud'){
      for(const offset of [-64,0,64]) this.add('seed',e.x+rand(0,60),clamp(e.y+offset,162,640));
    }
    if(e.curse>0){
      this.later(.13,()=>{
        const to=this.near(e,680);
        if(to) this.launch(6,e,to,630,5,5,1.2,to);
      });
    }
  }
  hit(e,a,b,power){
    if(e.hp<=0)return;
    const col=color(b), pure=a===b;
    const reaction=e.mark>=0&&e.mark!==b&&Math.floor(e.mark/2)===Math.floor(b/2)&&e.markTime>0&&e.react<=0;
    e.mark=b;e.markTime=3.2;
    this.effect('hit',e,col,21,.24);
    this.notify('hit',b);
    if(reaction){
      e.react=1.85;
      const k=b>>1, center={x:e.x,y:e.y};
      this.effect('reaction',center,['#d9fbff','#bed4ff','#ffccf5'][k],160,.78,{k});
      this.notify('reaction',k);
      if(k===0) this.around(center,161,f=>this.damage(f,78,'#d4ffff',true));
      if(k===1) this.foes.forEach(f=>{
        if(Math.abs(f.x-center.x)<147 && f.x<1610) {
          this.arc(center,f,'#a4ffe2',2);this.damage(f,94,'#b8fffc',true);
        }
      });
      if(k===2) this.around(center,220,f=>{
        if(!f.boss) {f.x+=(center.x-f.x)*.55;f.base+=(center.y-f.base)*.55;}
        this.damage(f,105,'#ffcdff',true);
      });
    }
    if(b===0){
      this.effect('flare',e,col,81,.32);
      this.around(e,81,f=>{if(f!==e)this.damage(f,power*.59,col);});
      power*=1.29;
    }else if(b===1){
      if(e.ice>0) {e.frozen=e.boss?.42:.91;power*=1.7; this.effect('crack',e,col,e.r+20,.5);}
      e.ice=2.25;
    }else if(b===2){
      const next=this.near(e,265,e);
      if(next){this.arc(e,next,col);this.damage(next,power*.78,col);}
      else power*=1.39;
    }else if(b===3){
      if(!e.boss)e.x=Math.min(1576,e.x+Math.min(83,power*1.28));
      this.effect('gust',e,col,89,.3);
      this.around(e,100,f=>{if(f!==e)this.damage(f,power*.44,col);});
      power*=1.22;
    }else if(b===4){
      const spot={x:e.x,y:e.y};
      this.effect('star',spot,col,61,.8);
      this.later(.72,()=>{
        this.effect('flare',spot,col,93,.34);
        this.around(spot,93,f=>this.damage(f,power*.87,col));
      });
    }else{
      e.curse=4;
      if(e.hp<e.max*.45) power*=1.97;
      if(!e.boss && e.hp<=power+e.max*.27) power=e.hp;
    }
    this.damage(e,power,col,pure);
  }
  launch(type,from,to,speed,b,a,mul,target){
    const d=Math.max(.05,dist(from,to)/speed);
    this.shots.push({type,from:{x:from.x,y:from.y},x:from.x,y:from.y,tx:to.x,ty:to.y,
      t:0,d,trail:[],target,b,a,mul,seen:new Set(),tick:0,count:0,seed:rand(0,7)});
  }
  cast(id,aim,echo=false){
    const a=Math.floor(id/6),b=id%6,same=a===b, col=color(a),mul=echo?.76:1;
    const p={x:clamp(aim.x,360,1560),y:clamp(aim.y,140,680)};
    const from=echo?{x:331,y:365}:origin;
    const focus=this.near(p,72);
    this.effect('seal',from,col,echo?42:66,.46,{a,b});
    this.notify('cast',id,echo);
    if(a===0){
      const to=focus?{x:focus.x-(this.lab?0:focus.speed*.28),y:focus.y}:p;
      this.launch(0,from,to,1390,b,a,mul);
    }else if(a===1){
      const angle=Math.atan2(p.y-from.y,p.x-from.x);
      for(let i=same?-2:-1;i<=(same?2:1);i++){
        const r=angle+i*.102;
        this.launch(1,from,{x:from.x+Math.cos(r)*1430,y:from.y+Math.sin(r)*1430},1540,b,a,mul);
      }
    }else if(a===2){
      let cur=from,to=this.near(p,187);const used=new Set();
      if(!to)this.arc(cur,p,col,1.8);
      for(let j=0;j<(same?7:4)&&to;j++){
        this.arc(cur,to,col,j?1:1.85);
        this.hit(to,a,b,(j?30:52)*mul);
        used.add(to);cur=to;to=this.near(cur,298,null,used);
      }
    }else if(a===3){
      this.arc(from,p,col,.65);
      this.launch(3,p,p,1,b,a,mul);
      this.shots.at(-1).d=same?2.75:1.94;
    }else if(a===4){
      for(let j=0;j<(same?8:5);j++)this.later(j*.095,()=>{
        const t=this.near({x:p.x+rand(-118,118),y:p.y+rand(-86,86)},154);
        this.launch(4,{x:(t||p).x+rand(80,210),y:35},t||p,1330,b,a,mul,t);
      });
    }else{
      const spawn=()=>this.launch(5,from,p,1440,b,a,mul,this.near(p,166));
      spawn();if(same)this.later(.19,spawn);
    }
  }
  summon(k,p){
    const col=['#ffdb8e','#7ef4ff','#b9c8ff','#ffb3eb'][k];
    this.notify('summon',k);
    this.effect('spirit',{x:538,y:319},col,123,1.68,{k});
    const center={x:p.x,y:p.y};
    this.later(.41,()=>{
      if(k===0){
        this.effect('beam',center,col,140,1.1);
        for(const e of this.foes)if(e.x<1620&&Math.abs(e.y-center.y)<146+e.r)this.damage(e,162,col,true);
      }else if(k===1){
        for(const e of this.foes){
          if(e.x>1650||e.hp<=0)continue;
          e.ice=3.7;
          this.launch(7,{x:e.x+90,y:49},e,1030,1,4,1,e);
        }
      }else if(k===2){
        for(let i=0;i<8;i++)this.later(.078*i,()=>{
          const from={x:520+i*52,y:155+i*51};
          const to=this.near({x:500+i*93,y:155+i*51},1400);
          if(to)this.launch(7,from,to,1380,2,1,.67,to);
        });
      }else{
        this.effect('reaction',center,col,730,.95,{k:3});
        this.foes.forEach(e=>{if(e.x<1650)this.damage(e,175,col,true);});
      }
    });
  }
  fire(aim,id,echo,found,freed=0){
    if(this.cool<=0){
      this.cast(id,aim);this.cool=cd[Math.floor(id/6)];
    }
    if(echo!=null && this.echoCool<=0){
      this.cast(echo,aim,true);this.echoCool=delay(found);
      const k=constellation(id,echo,freed);
      if(this.summonWait>0)this.summonWait--;
      else if(k>=0){
        this.summon(k,aim);this.summonWait=2;
      }
    }
  }
  stepShot(s,dt){
    s.t+=dt;s.tick-=dt;
    const {type,a,b,mul}=s;
    if(type===3){
      const radius=a===b?186:144;
      this.around(s,radius,e=>{
        if(!e.boss&&!this.lab){
          e.x+=(s.x-e.x)*dt*1.85;e.base+=(s.y-e.base)*dt*1.85;
        }
        if(s.tick<=0)this.hit(e,a,b,18*mul);
      });
      if(s.tick<=0)s.tick=.32;
      return s.t<s.d;
    }
    if(s.target && s.target.hp>0){s.tx=s.target.x;s.ty=s.target.y;}
    const k=Math.min(1,s.t/s.d);
    s.trail.push([s.x,s.y]);if(s.trail.length>14)s.trail.shift();
    s.x=s.from.x+(s.tx-s.from.x)*k;
    s.y=s.from.y+(s.ty-s.from.y)*k-(type===0?44:type===5?76:0)*Math.sin(k*Math.PI);
    if(type===1) this.around(s,29,e=>{
      if(!s.seen.has(e)){s.seen.add(e);this.hit(e,a,b,37*mul);}
    });
    if(k<1)return true;
    if(type===7){
      this.effect('burst',s,color(b),54,.41,{b});
      if(s.target)this.damage(s.target,92*mul,color(b),true);
    }
    if(type===0 || type===4){
      const r=type===0?119:54;
      this.effect('burst',s,color(a),r,.48,{b});
      this.around(s,r,e=>this.hit(e,a,b,(type===0?78:24)*mul));
      if(a===0 && a===b)this.later(.24,()=>{
        this.effect('burst',s,color(b),93,.36,{b});
        this.around(s,93,e=>this.damage(e,32*mul,color(a)));
      });
    }
    if(type===5||type===6){
      const target=this.near(s,90);
      this.effect('gust',s,color(a),76,.31);
      if(target)this.hit(target,a,b,(type===6?56:41)*mul);
      if(type===5&&target&&s.count<3){
        const to=this.near(s,330,target)||this.near(s,340);
        if(to){
          s.count++;s.t=0;s.from={x:s.x,y:s.y};s.target=to;
          s.d=Math.max(.17,dist(s,to)/1400);return true;
        }
      }
    }
    return false;
  }
  move(e,dt){
    e.t+=dt;
    for(const key of ['flash','markTime','ice','frozen','react','curse']) e[key]=Math.max(0,e[key]-dt);
    const w=e.seed+e.t, pace=dt*(e.frozen>0?(e.boss?.56:0):e.ice>0?(e.boss?.76:.45):1);
    if(this.lab){
      e.y=e.base+Math.sin(w*1.2)*18;e.x+=(e.start+Math.cos(w)*23-e.x)*dt;return;
    }
    // 画面に姿を見せてから予告する。押し戻されても予告の寸前で待つ。
    if((e.kind==='eye'&&e.x>=1500)||(e.kind==='lance'&&e.x>=1510))e.attack=Math.max(.84,e.attack-pace);
    else e.attack-=pace;
    e.rush-=pace;
    if(e.boss){
      if(e.x>1260)e.x-=dt*160;
      else {
        e.x+=(1140+Math.cos(e.t*.51)*114-e.x)*pace*2;
        e.y+=(385+Math.sin(e.t*.8)*157-e.y)*pace*2;
      }
      if(e.attack<=0){
        const phase=e.hp<e.max*.5;
        e.attack=(phase?3.6:4.55)-this.act*.29;
        e.volley=(e.volley||0)+1;
        const k=2+Math.min(2,this.act)+(phase?1:0);
        for(let j=0;j<k;j++){
          const y=this.act===2?159+450*j/(k-1):clamp(e.y+(j-(k-1)/2)*103,157,651);
          const type=j===0 && e.volley%2===0?['moth','bud','lance','eye'][this.act]:'bolt';
          this.add(type,e.x-56+j*25,y,{speed:type==='bolt'?146:80});
        }
        if(this.act===1){
          for(const dy of [-1,1])this.add('seed',e.x+100,401+dy*217,{speed:131});
        }
        if(this.act===3){
          const y=e.y<392?572:211;
          this.effect('portal',{x:838,y},'#ff86bc',49,1.28);
          this.later(1.28,()=>this.add(phase?'lance':'swift',838,y));
        }
        this.effect('flare',e,'#ff6598',136,.57);
      }
    }else{
      if(e.kind==='eye'&&e.attack<=0&&e.x<1500){
        e.attack=4.2;this.add('bolt',e.x-28,e.y);
      }
      if(e.kind==='lance'&&e.attack<=0&&e.x<1510){e.attack=4.5;e.rush=.62;}
      const speed=e.kind==='eye'&&e.x<1330?21:e.rush>0?488:e.speed;
      e.x-=pace*speed*(1+.019*this.n);
      e.y+=((e.base+Math.sin(w*(e.kind==='swift'?3:1.8))*(e.kind==='bolt'?4:29))-e.y)*pace*5;
      if(e.x<339){
        this.hp=Math.max(0,this.hp-e.cost);e.hp=0;
        this.effect('pop',e,'#ff6885',63,.51);this.notify('hurt',e);
      }
    }
  }
  update(dt){
    if(this.ended)return;
    this.time+=dt;this.cool-=dt;this.echoCool-=dt;this.next-=dt;
    this.chainTime-=dt;if(this.chainTime<=0)this.chain=0;
    if(this.next<=0 && this.lab){this.practice();this.next=1.25;}
    if(!this.lab && this.wave<this.groups.length && this.next<=0)this.group();
    this.effects=this.effects.filter(e=>(e.t+=dt)<e.d);
    const prev=this.waiting; this.waiting=[];
    for(const ev of prev){if((ev.time-=dt)<=0)ev.action();else this.waiting.push(ev);}
    this.shots=this.shots.filter(s=>this.stepShot(s,dt));
    for(const e of this.foes) if(e.hp>0)this.move(e,dt);
    this.foes=this.foes.filter(e=>e.hp>0);
    if(this.lab)return;
    this.opening=(this.opening||0)-dt;
    if(!this.foes.length && this.wave>0 && this.opening<=0) this.next=Math.min(this.next,.75);
    if(this.hp<=0||this.boss?.hp<=0||(!this.foes.length&&this.wave===this.groups.length&&this.opening<=0)){
      this.ended=true;this.notify(this.hp>0?'win':'lose');
    }
  }
}
window.Weave={Sky,seals,names,notes,reactions,chapters,spirits,contracts,constellation,nights,part,count,cd,color,delay,clamp,rand};
})();

// 戦闘中の舞台は実景の写し。敵味方や地形にも同じ潮語を適用し、反応だけ戦闘に翻訳する。
const Gear={
 birch:['白樺の杖','杖','打撃と攻撃魔法の基準'],
 tide:['水車の杖','杖','打撃・攻撃魔法 ＋3',3],
 moon:['月蝕の杖','杖','打撃・攻撃魔法 ＋6',6],
 pearl:['真珠の杖','杖','攻撃 ＋2、毎ターン MP＋2',2],
 pin:['寮のピン','飾り','三人の班章'],
 scarf:['耐潮の襟巻','飾り','受けるダメージを2減らす'],
 feather:['梟の耳飾り','飾り','最大MP ＋9'],
 brooch:['花のブローチ','飾り','最大HP ＋15']
};
const Monsters={
 dummy:['藁のダン','arena',1,26,'火に弱い。地面を揺らす前に味方が浮けば回避できる。',['構え',0,'地響き',12,'頭突き',7],12,'fire','rain'],
 crab:['赤殻','town',1,47,'水を弾く硬い殻。天降石や氷が効く。縮めるとハサミの力も半分。',['はさむ',8,'泡吹き',5,'大鋏',15],14,'cold','rain'],
 wolf:['氷狼','wood',2,32,'氷を食べる獣。炎が弱点。二頭の攻撃予告は合計値。',['噛みつき',8,'遠吠え',0,'雪崩',17],20,'fire','cold'],
 slime:['湧き雫','cave',3,31,'熱を吸い込む。凍らせると割れやすい。小さな子守歌を聞くと眠る。',['水鉄砲',10,'大波',22,'水跳ね',8],24,'cold','fire'],
 moth:['宵翅蛾','wood',2,42,'光を食べる。燃える羽に弱い。湯煙で視界が曇る。',['鱗粉',12,'羽休め',0,'毒の風',22],22,'fire','light'],
 boss:['王の封蝋','ruin',1,170,'鯨の鎖を操る。火を弾くが光が通る。赤い錨を両方小さく浮かせると一度だけ大きく弱る。',['鎖の鞭',12,'大波',26,'引き潮',8,'王の雷',28],36,'light','fire']
};
const level=()=>Math.min(12,1+Math.floor(g.xp/22));
const stats=()=>({hp:28+level()*5+(g.charm==='brooch'?15:0),mp:12+level()*2+(g.charm==='feather'?9:0),atk:4+level()+(Gear[g.wand][3]||0)});
const fight=()=>Monsters[g.battle.key];
const enemies=()=>g.battle.units.filter(u=>u.hp>0);
function beginBattle(key){
 g.echo=null;
 const [name,loc,n,hp]=Monsters[key];
 const units=Array.from({length:n},(_,i)=>({id:'enemy'+i,art:key,name:name+(n>1?' '+(i+1):''),tags:'foe '+(['boss','dummy'].includes(key)?'thing':'life')+(key==='crab'||key==='dummy'?' red':''),hp,max:hp,x:n===1?845:815+(i-(n-1)/2)*242,y:key==='boss'?322:397,h:key==='boss'?260:n===1?210:161,info:Monsters[key][4]}));
 const props=natives(loc).filter(o=>({dummy:['rock','jar'],crab:['rock','gear'],wolf:['rock','lamp'],slime:['rock','shell'],moth:['rock','tree'],boss:['anchor1','anchor2']}[key]).includes(o.id)).map((o,i)=>({...o,x:i?1030:610,y:550,h:119}));
 g.battle={key,...stats(),turn:1,mode:'mina',units,props,states:{},log:[],bag:[g.tea,g.ink]};
 g.battle.log=[fight()[4]];g.spell=initialSpell();g.spell.ids=['enemy0'];focus='enemy0';
 g.note='先手はこちら。魔法か杖打ちを選ぼう。';undo=null;
}
function intention(){
 const b=g.battle,seq=fight()[5],i=(b.turn-1)%(seq.length/2)*2;
 return [seq[i],Math.ceil(seq[i+1]*enemies().length/b.units.length)];
}
function cost(s){return s.do.length*2+(s.all||s.ids.length>1?1:0)}
function turn(changes=[],normal=false){
 const b=g.battle,[name,loc,num,max,desc,pattern,xp,weak,resist]=fight();
 const log=[],initial=enemies();
 let ward=0,miss=false,peace=false;
 const strike=(u,dmg,how)=>{
  if(!u||u.hp<=0)return;
  const loss=Math.min(Math.round(dmg),u.hp);u.hp-=loss;
  log.push(how+' → '+u.name+' −'+loss);splash(u.id,'−'+loss,'#fff1a7');
 };
 const hurtAll=(n,w)=>enemies().forEach(u=>strike(u,n,w));
 const heal=(n,w)=>{const v=Math.min(n,stats().hp-b.hp);b.hp+=v;if(v)log.push(w+' HP＋'+v)};
 const energy=n=>b.mp=Math.min(stats().mp,b.mp+n);
 const boost=id=>find(id)?.s.big?3:0;
 const power=b.atk+boost('finn');
 if(normal){
  strike(initial.find(o=>g.spell.ids.includes(o.id))||initial[0],power,'杖打ち');energy(6);
  log.push('魔力を補給');
 }else{
  b.mp-=cost(g.spell);
  for(const {o,s,fx} of changes){
   const target=b.units.find(u=>u.id===o.id);
   if(target){
    if(s.voice&&s.small&&['slime','wolf','crab'].includes(b.key)){
     target.hp=0;peace=true;log.push(target.name+'は昔の子守歌を聞いて眠った。');continue;
    }
    const elems=g.spell.do.filter(k=>['light','cold','fire','rain','air','voice'].includes(k));
    let dmg=0,reason='';
    for(const k of elems){
     if(k===weak){dmg+=power+7;reason+=Tide.lex[k][1]+'弱点';}
     else if(k===resist){reason+=Tide.lex[k][1]+'耐性';dmg+=1}
     else dmg+=Math.ceil(power*.74);
    }
    if(fx.includes('sun')||fx.includes('crystal')||fx.includes('star')){dmg+=5;reason+=(reason?'・':'')+'共鳴'}
    if(s.cold&&resist!=='cold'&&b.key!=='boss')ward+=3;
    if(fx.includes('fog'))miss=true;
    if(dmg)strike(target,dmg,reason||'潮語');
    else log.push(target.name+(s.small?'が縮んだ。攻撃力半減。':'の姿に作用。直接の傷なし。'));
   }else if(s.friend){
    if(g.spell.do.includes('heal'))heal(s.rain?14:8,o.name+'の癒し');
    if(s.cold)ward+=3;
    if(s.light)energy(1);
    if(s.big)log.push(o.name+'の力が増した。');
   }else{
    if(s.stone&&fx.includes('meteor')){
     hurtAll(power+13,'天降石');b.states[o.id]=Tide.init(o);log.push('岩は落ちて元の姿に。');
    }else if(fx.includes('crystal'))hurtAll(power+8,'水晶の破片');
    else if(s.big){ward+=9;log.push(o.name+'が盾に。被害 −9')}
    if(fx.includes('fog'))miss=true;
    if(fx.includes('spring'))heal(14,'泉');
   }
  }
  if(b.key==='boss'&&!b.loose&&b.props.every(o=>find(o.id).s.small&&find(o.id).s.air)){
   b.loose=true;hurtAll(72,'鎖が外れた！');log.push('敵の攻撃 −4');
  }
 }
 if(b.mode==='mina')strike(enemies()[0],3+level()+boost('mina'),'ミーナ');
 else ward+=8+boost('lev');
 if(enemies().length){
  const [what,n]=intention();
  const aloft=['finn','mina','lev'].filter(id=>find(id).s.air).length,flying=aloft===3;
  if(flying&&['大波','地響き','雪崩'].includes(what)){ward+=n;log.push('浮いて回避！')}
  if(!flying&&aloft&&['大波','地響き','雪崩'].includes(what))log.push('浮遊 '+aloft+'/3人。地上の仲間に届く！');
  const reduced=enemies().filter(o=>find(o.id).s.small).length;
  if(miss){ward+=9;log.push('湯煙で目くらまし')}
  const value=Math.max(0,n-Math.floor(n*reduced/enemies().length/2)-(g.charm==='scarf'?2:0)-(b.loose?4:0)-ward);
  b.hp=Math.max(0,b.hp-value);
  log.push(what+' '+(value?'HP −'+value:n?'を防いだ！':'次に備えている'));
  if(value){splash('finn','−'+value,'#ff9070');audioFX('hurt');b.hit=what;}
 }
 if(g.wand==='pearl')energy(2);
 b.turn++;b.log=log;
 g.note=log.join(' ／ ');
 if(!enemies().length){
  const repeat=!!g.fights[b.key],key=b.key;
  g.fights[key]=(g.fights[key]||0)+1;
  g.battle=null;g.spell=initialSpell();focus='';g.tea++;g.ink++;
  const result=(peace?'子守歌で道が開いた。':key==='boss'?'封蝋が砕けた！':name+'との勝負に勝った！')+'　紅茶と青インクを一つずつ入手。';
  award(result,repeat?6:xp,key==='crab'?'tide':key==='slime'?'moon':key==='moth'?'scarf':null);
  if(key==='moth'){
   const reward=g.note;
   sideDone('night');g.note=reward;
  }
  g.report=[result,...log];audioFX('win');
 }else if(b.hp===0)audioFX('fail');
 else if(!g.spell.all){
  g.spell.ids=g.spell.ids.filter(id=>find(id));
  if(!g.spell.ids.length)g.spell.ids=[enemies()[0].id];
  if(!find(focus))focus=g.spell.ids[0];
 }
}
function withdraw(retry=false){
 const b=g.battle;
 [g.tea,g.ink]=b.bag;g.battle=null;focus='';g.spell=initialSpell();
 g.note='回廊の退避術で戻った。使った道具も元どおり。';
 if(retry)beginBattle(b.key);
}

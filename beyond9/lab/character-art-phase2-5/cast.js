/* 共通の足元から描く。画面と時計は研究室専用。設定やセーブへの参照は持たない。 */
window.Cast=(()=>{
  'use strict';
  const draw={}, {sin,PI}=Math, {wave}=Uniform;
  const moods={normal:'通常',smile:'微笑み',happy:'喜び',laugh:'大笑い',wow:'驚き',sad:'悲しみ',worry:'困惑',angry:'怒り',brave:'真剣',think:'考える',unique:'固有表情'};
  const poses={idle:'待機',talk:'話す',nod:'うなずく',tilt:'首を傾げる',wow:'驚く',joy:'喜ぶ',think:'考える',unique:'固有動作',cast:'構える',hit:'魔法を受ける'};
  // 身長はフィン比。目の中心、顔の幅は原寸で比較と会話用。頭上の帽子で目線を決めない。
  const roster={};
  const blinkOffset={axel:.6,mirea:2.8,morten:1.22,brun:3.02,tera:.96,orve:3.35};
  function add(id,name,job,scale,eye,face,pulse,expression,action,description,design,color){
    roster[id]={id,name,job,scale,eye,face,pulse,expression,action,description,design,color,ix:Object.keys(roster).length};
  }
  add('fin','フィン','家の言葉を持たない少年',1,186,152,1,'見つけた！','字をのぞきこむ','農村育ち。知らない字に出会うと、つい声に出してしまう。','栗色の跳ね毛、若葉色の瞳とそばかす。緑の結晶の杖を下ろして立つ。','#5d8350');
  add('lotta','ロッタ','鍛冶屋の娘',.975,224,154,1.22,'得意満面','大きく手を振る','声も力も人一倍。聞いた言葉を一度で覚える、頼れる同級生。','炎の印の帽子と金槌。左右に弾む髪を青緑のリボンで結んだ。','#c25b33');
  add('nils','ニルス','物静かな同級生',1.025,184,149,.78,'はにかみ','魔法書をひらく','控えめで、人が見落とした小さなことにそっと手を伸ばす。','流れる銀髪と青紫の目。月の本を体の脇に持つ。','#7775aa');
  add('axel','アクセル','名門の同級生',1.043,180,151,1.06,'強がり','前髪をかき上げる','代々の魔法に誇りを持つ。負けた相手の工夫も、誰より知りたがる。','高く流した金髪と涼しい青い目。乱れた前髪だけは放っておけない。','#ae7428');
  add('mirea','ミレア','水門番の娘',.965,204,150,.86,'小さな発見','水準瓶の水を読む','運河育ちの、のんびりした観察家。得意な言葉は「アク」。水面のわずかな傾きを見逃さない。','孔雀青の編み髪に黄水晶。小瓶を手に、まっすぐを探す。','#287a78');
  add('morten','モルテン先生','ウル語の教師',1.163,145,172,.92,'ほくほく','パンを頬張る','正解より、面白い失敗を喜ぶ。授業と焼きたてのパン、どちらにも夢中。','丸眼鏡、蜂蜜色の巻き毛、毛織りのマフラー。いつも片手にはパン。','#ae532f');
  add('brun','ブリュン先生','実技の教師',1.083,145,152,.81,'お見通し','こめかみに二本指','よく見て、決めて、唱える。手厳しいが、戦わずに収めた子ほど高く買う。','銀髪と一輪の花の眼帯。木剣の軌道と鋭い視線が先に答えを教える。','#994058');
  add('tera','テレサ','ソルベリの糸商',1.06,145,145,1.12,'糸を通す片目','魔法糸を引く','お代を聞かれるより先に、袖のほつれを見つける。旅支度から繕い物まで引き受ける。','木苺色の巻き毛と黄のスカーフ。商いの道具と手仕事の跡を身につける。','#a94753');
  add('orve','オルヴ','風を読む老地図師',1.1,129,151,.63,'風を聴く','杖で星図を開く','長い旅をしてきた魔法使い。古い道を探すとき、地図を畳んで風に耳を澄ませる。','長い白髭と地図の罫線を織った外套。方位儀の杖は小さな星空を映す。','#376987');
  add('student','一般生徒','Phase 2 試験用',.99,186,152,.95,'得意げ','手をのばす','制服と関節の再利用を確かめるために前回用意した生徒。','フィンの原型を使い、髪型・目の色と身頃の幅を変えている。','#51496c');
  const ids=Object.keys(roster),all=ids.slice(0,9);
  const groups={all,students:all.slice(0,5),teachers:['morten','brun'],adults:all.slice(5),new:all.slice(3),party:all.slice(0,3)};
  const legacy={fin:[0,'happy','watch'],lotta:[1,'smug','watch'],nils:[2,'shy','watch'],student:[3,'smug','watch']};
  // 目と眉が動き始める時刻、山、余韻の始まり、戻り終わり（秒）。
  // 顔を二重に描かず、各人物の表情表の数値だけを補間する。
  const beats={
    axel:[.62,1.22,3.16,3.88], mirea:[1.58,1.97,3.21,3.90],
    morten:[.71,1.16,3.30,3.94], brun:[.47,1.04,3.08,3.78],
    tera:[.64,1.18,3.02,3.76], orve:[.54,1.31,3.23,3.97]
  };
  function faceValues(o,table,first,last){
    if(!o.autoUnique)return table[o.mood]||table.normal;
    return table.normal.map((v,j)=>v+(table.unique[j]-v)*(j>=first&&j<=last?o.lips:o.unique));
  }
  function frame(id,s){
    const {ix,pulse:k}=roster[id],t=s.t??0,pose=s.pose||'idle',stop=s.still??false;
    const u=t/4, act=wave(u,.05,.34-.053*k,.63,.95),amount=name=>pose===name?act:0;
    // 4秒の境界で息と髪の位置・速度をつなぎ、瞬きが境界をまたがないようにする。
    const beat=u*2*PI+ix*1.27+.15*k*sin(2*PI*u),breath=stop?0:sin(beat),sway=stop?0:sin(beat-.68);
    const blink=stop?0:wave((t+(blinkOffset[id]??1))%4,1.96,2.04,2.09,2.22);
    const wow=amount('wow'),joy=amount('joy'),think=amount('think'),special=amount('unique'),cast=amount('cast'),hit=amount('hit');
    const turn=s.turn??0;
    const auto={wow:'wow',joy:'happy',think:'think',cast:'brave',hit:'worry'};
    const normal=!s.mood||s.mood==='normal';
    const autoUnique=pose==='unique'&&(normal||s.scriptedGesture===true);
    const [a,b,c,d]=beats[id]||[0,1,3,4];
    const unique=autoUnique?wave(t,a,b,c,d):Number(s.mood==='unique');
    const lips=autoUnique?wave(t,a+.05,b+.04,c+.09,Math.min(4,d+.045)):unique;
    const proud=autoUnique&&id==='axel'?wave(t,1.95,2.52,3.21,3.87):0;
    const mood=autoUnique?(unique?'unique':'normal'):normal&&act>.33&&auto[pose]?auto[pose]:s.mood||'normal';
    const nod=(pose==='nod'?1:pose==='talk'?.36:0)*(wave(u,.1,.23,.27,.43)+.7*wave(u,.43,.53,.6,.73));
    const look=s.look??(turn*.72+(mood==='think'?-.64:0)+(stop?0:.19*wave(u,.15,.32,.56,.66)));
    const talk=s.talk??(pose==='talk'?Math.abs(sin(13*t*k+sin(6*t)))*wave(u,0,.07,.66,.74):0);
    const tilt=k*(.01*sway+.068*nod+.13*amount('tilt')+.025*turn-.082*think-.09*wow+.067*hit+(mood==='worry'?.074:0));
    const lean=.017*turn-.047*wow-.095*hit+.024*cast;
    const lift=1.95*breath+6*nod-6*wow+6*hit-9*k*joy*(.55+.45*sin(8*t))+(mood==='sad'?5:0);
    return {id,t,pose,mood,unique,autoUnique,lips,proud,lod:s.lod??2,gear:s.gear!==false,still:stop,act,special,think,joy,hit,cast,wow,
      talk,turn,look,tilt,lean,lift,blink,breath,sway,nod};
  }
  function actor(c,id,x,y,h,s={}){
    const d=roster[id],flip=!!s.flip;
    if(legacy[id]){
      const [i,uniq,move]=legacy[id],gear=s.gear===false?{staff:'none',hammer:false,hat:false,book:'none',bag:false}:Uniform.gear;
      const pose=({unique:move,think:'study'})[s.pose]||s.pose||'idle';
      const mood=s.mood==='unique'?uniq:s.mood||'normal';
      return Uniform.actor(c,i,'D',{...s,gear,pose,mood},x,y,h,flip);
    }
    const o=frame(id,s),points={},inv=c.getTransform().inverse();
    function pin(name,x,y){
      const q=inv.multiply(c.getTransform()).transformPoint({x,y});points[name]={x:q.x,y:q.y};
    }
    c.save();c.translate(x,y);c.scale((flip?-1:1)*h/1000,h/1000);c.translate(0,-1004);
    pin('foot',0,1004);
    if(s.shadow!==false){
      const P=HV.pen;P.at(c,0,995,[1,.074],0,()=>P.e(c,0,0,171,168,P.rg(c,0,0,0,173,'#5f324962','#73373544','#76413b24')));
    }
    draw[id](c,o,pin);
    c.restore();
    return points;
  }
  return {ids,roster,all,groups,draw,frame,faceValues,actor,moods,poses,legacy};
})();

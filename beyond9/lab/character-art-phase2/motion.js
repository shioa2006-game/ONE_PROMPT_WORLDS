/* 一周期4秒。顔と装備に共通の入力を渡し、左右と姿勢を変えても足元を基準にする。 */
window.Uniform=(()=>{
  'use strict';
  const ids=['fin','lotta','nils','student'], names=['フィン','ロッタ','ニルス','一般生徒'];
  const bodies=[
    // 原画の中心、顎、目、胴の開始位置と比率、動きの強さ
    {x:324,chin:259,eye:186,y:0,sx:1,sy:1,k:1},
    {x:780,chin:292,eye:224,y:32,sx:.9,sy:.942,k:1.25,skirt:true},
    {x:1240,chin:254,eye:184,y:-4,sx:1,sy:1,k:.72},
    {x:324,chin:259,eye:186,y:0,sx:.96,sy:1,k:.92}
  ];
  const moods={normal:'通常',smile:'微笑み',happy:'喜び',laugh:'大笑い',wow:'驚き',sad:'悲しみ',worry:'心配',angry:'怒り',pout:'不満',smug:'得意げ',sleepy:'眠気',shy:'照れ',think:'考える',pain:'痛み',brave:'真剣',cry:'涙',calm:'穏やか',blank:'無表情'};
  const poses={idle:'待機',talk:'会話',nod:'うなずく',tilt:'首を傾げる',wow:'驚く',joy:'喜ぶ',down:'うつむく',step:'前へ一歩・戻る',walk:'歩く',hit:'被弾',study:'考える・腰に手・抱く',watch:'文字を見る・手を振る・読む',ready:'構え・肩に担ぐ・開く',cast:'魔法・打撃・詠唱',win:'発見・大笑い・照れ'};
  const gear={staff:'crystal',robe:'seifuku',bag:true,hat:true,hammer:true,book:'auto'};
  const {sin,cos,PI}=Math, clamp=n=>Math.min(1,Math.max(0,n)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const wave=(u,a,b,d,e)=>smooth((u-a)/(b-a))*smooth((e-u)/(e-d));
  function frame(i,opts={}){
    const {pose='idle',t=0,still=false,lod=2,turn=0}=opts;
    const d=bodies[i],k=d.k,u=t/4%1,phase=u*PI*2, beat=i*1.38+(['walk','down'].includes(pose)?phase:t*(1.8+.24*k));
    const a=wave(u,.055,.27/k,.72,.965),joy=pose==='joy'||pose==='win',walk=pose==='walk',step=pose==='step';
    const gait=walk?sin(phase*3):step?sin(phase*1.55)*sin(phase*.5)**2:0;
    const back=step?wave(u,.05,.42,.57,.96):0;
    const surprise=pose==='wow'?wave(u,.08,.19,.35,.74):0,hit=pose==='hit'?wave(u,.12,.23,.33,.8):0;
    const ready=pose==='ready'?a:0, cast=pose==='cast'?wave(u,.17,.43,.64,.9):0;
    const fire=pose==='cast'?wave(u,.46,.545,.62,.83):0;
    const study=pose==='study'?a:0,watch=pose==='watch'?a:0;
    let mood=opts.mood||'normal';
    if(mood==='normal'&&a>.2)mood=({wow:'wow',joy:'happy',hit:'pain',study:['think','smug','calm','think'][i],watch:['wow','smile','think','smile'][i],ready:'brave',cast:fire?'brave':'think',win:['happy','laugh','shy','smile'][i]})[pose]||mood;
    // うつむきは姿勢・眉と瞼・口の時刻を少しずつずらす。明示した表情は保つ。
    const dip=pose==='down'?wave(t,.11,.94,3.04,3.87):0;
    const recover=pose==='down'&&mood==='normal';
    const delay=[0,-.035,.052,0][i];
    const shade=recover?wave(t,.14,.86,3.18+delay,3.81+delay):0;
    const lips=recover?wave(t,.04,.64,3.26+delay,3.94+delay):0;
    const low=['cry','sad','sleepy','shy'].includes(mood), perk=['laugh','happy','smug'].includes(mood);
    const breath=still?0:sin(beat), sway=still?0:sin(beat-.75);
    const nod=dip*.62+(pose==='nod'?wave(u,.16,.27,.32,.49)+.6*wave(u,.54,.68,.7,.83):pose==='talk'?wave(u,.13,.21,.24,.34):0);
    const natural=wave((t+i*.63)%[3.83,3.3,4.24,3.61][i],2.04,2.13,2.16,2.28);
    const blink=still?0:Math.max(natural,recover?wave(t-delay,3.23,3.34,3.385,3.55):0);
    const rise=joy?(i===2&&pose==='win'?0:Math.max(0,sin((u-.21)*PI*4))*a):0;
    const lean=turn*.028+.115*hit-.09*surprise+.046*fire+(mood==='shy'?.034:0)+.018*gait;
    const shoulder=i===1&&opts.gear?.hammer!==false ? .15*ready : 0;
    const tilt=shoulder-.055*dip+k*(.009*sway+.09*nod+(pose==='tilt'?.17*a:0)+(mood==='worry'?.103:mood==='shy'?-.087:mood==='think'?-.07:0)-.08*surprise-.12*hit+.022*turn);
    const lift=(low?6:perk?-4:6*dip)+hit*19-8*surprise-2.6*breath-4*rise;
    const look=opts.look??(watch*(i===0?.78:i===2?-.55:0)+(mood==='shy'?-.81:mood==='think'?-.45:0)+turn*.7+(still?0:wave(u,.18,.25,.49,.58)*.25));
    const talk=opts.talk??((pose==='talk'?wave(u,.01,.055,.66,.74):i===2?cast:0)*Math.abs(sin(15*t+sin(6*t))));
    return {i,d,pose,t,u,mood,shade,lips,blink,turn,lod,breath,nod,look,talk,tilt,lean,lift,gait,back,rise,cast,fire,ready,study,watch,a,joy,low,perk,surprise,hit,
      dx:step?38*back:walk?65*sin(phase):.7*gait,dy:-24*k*rise-6*Math.abs(gait)+back*16,
      sway:Math.min(1,Math.max(-1,.42*sway+.33*gait+fire-.5*hit)),student:i===3,...gear,...opts.gear,
      robe:i===0?(opts.gear?.robe||gear.robe):gear.robe};
  }
  // 表情表の数値を補間する。輪郭の二重写しを作らない。口の列範囲は各人で異なる。
  function faceValues(o,table,from,to){
    const base=table[o.mood]||table.normal;
    if(!o.shade&&!o.lips)return base;
    return base.map((v,j)=>v+(table.sad[j]-v)*(j>=from&&j<=to?o.lips:o.shade));
  }
  return {faceValues,ids,names,bodies,moods,poses,gear,wave,smooth,clamp,frame};
})();

/* 参照するのは絵筆と絵の定義だけ。本編の core / main と保存機能は起動しない。 */
window.HV = {
  clamp:(v,a,b)=>Math.max(a, Math.min(b,v)), lerp:(a,b,k)=>a+(b-a)*k,
  hash(n){const k=Math.sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k)},
  opts:{calm:false}, F:()=>false, S:{f:{},words:[],white:{},side:{}}, stage:{time:'day',tower7:0,t:0}
};
window.Atelier = (() => {
  const ids=['fin','lotta','nils'], names=['フィン','ロッタ','ニルス'];
  const moods={normal:'通常',smile:'微笑み',laugh:'大笑い',wow:'驚き',worry:'心配',sad:'悲しみ',cry:'涙',angry:'怒り',brave:'真剣',shy:'照れ'};
  const poses={idle:'立ち姿',talk:'会話',study:'しぐさ',ready:'構え',cast:'魔法発動'};
  const centers=[266,777,1270], faces=[[289,111],[777,184],[1235,101]];
  const smooth=x=> (x=HV.clamp(x,0,1), x*x*(3-2*x));
  const wave=(p,a,b,c,d)=>smooth((p-a)/(b-a))*(1-smooth((p-c)/(d-c)));
  const {sin, PI}=Math;
  function frame(i,v='B',mood='normal',pose='idle',t=0,still=false) {
    const k=[1,1.23,.68][i], s=i*1.8+t*1.95;
    const breath=still?0:sin(s), sway=still?0:sin(s-.7)+.21*sin(3*s);
    const period=[4.1,3.52,4.6][i], u=(t+i*.75)%period;
    const blink=still?0:wave(u,2.21,2.29,2.31,2.43);
    const phase=t/3.6%1, casting=pose==='cast';
    const talk=pose==='talk'?(.12+.88*Math.abs(sin(14*t+.4*sin(7*t))))*wave(t%2.8,0,.15,2.1,2.32):0;
    const nod=still?0:pose==='talk'?wave(t%2.8,.54,.73,.82,1.15):pose==='study'?wave(phase,0,.32,.75,1):0;
    const surprise=mood==='wow' ? wave(t%3.6,0,.105,.19,.55) : 0;
    const cast=casting?wave(phase,.04,.42,.65,.97):pose==='ready'?1:0;
    const fire=casting?wave(phase,.45,.52,.58,.78):0;
    const look=still?0:sin(i*5.8+2.3*Math.floor(t/4.4))*wave(t%4.4,1,1.22,2.6,2.84)*.6;
    const tilt=k*(sway*.011+.065*nod-.044*surprise+(mood==='worry'?.054:mood==='shy'?-.055:0));
    if(pose==='study'&&mood==='normal')mood=['normal','laugh','smile'][i];
    return {t,v,pose,mood,blink,look,talk,breath,sway,nod,tilt,phase,cast,fire,surprise,tip:()=>{}};
  }
  return {ids,names,centers,faces,moods,poses,frame,wave,smooth};
})();

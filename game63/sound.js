// 潮語の音。曲は場面で切り替え、短い水滴・紙・魔法の音はその場で合成する。
(() => {
  'use strict';
  const tracks = new Set(['title','school','home','town','wild','battle','deep','end']);
  let requested='title', enabled=false, hidden=document.hidden;
  let ctx=null, bgm, effects, rustle, chamber, bus;
  let current=null, pending=null, direct=null, fading=null, fadeTimer=0;
  let useMedia=location.protocol==='file:';
  const file=key=>'audio/'+key+'.wav';
  const level=k=>prefs.mute?0:Math.max(0,Math.min(1,Number(prefs[k])/100));
  function gainTo(node,vol,time=.011) {
    const t=ctx.currentTime;
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(vol,t,time);
  }
  function setup() {
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    if(!AudioEngine){useMedia=true;return}
    try {
      ctx=new AudioEngine();
      bgm=ctx.createGain();
      effects=ctx.createGain();
      const limit=ctx.createDynamicsCompressor();
      limit.threshold.value=-6;
      limit.knee.value=5;
      limit.ratio.value=12;
      limit.attack.value=.003;
      limit.release.value=.14;
      bgm.gain.value=0;
      effects.gain.value=0;
      bgm.connect(limit);
      effects.connect(limit);
      limit.connect(ctx.destination);
      // 石造りの回廊。左右で反射の距離が違う。紙と通常のクリックは通さない。
      chamber=ctx.createGain();
      chamber.connect(effects);
      for(const side of [-1,1]){
        const delay=ctx.createDelay(.24), wall=ctx.createBiquadFilter();
        const echo=ctx.createGain(),reflection=ctx.createGain();
        delay.delayTime.value=side<0?.073:.119;
        wall.type='lowpass';
        wall.frequency.value=3180;
        echo.gain.value=.179;
        reflection.gain.value=.32;
        chamber.connect(delay);
        delay.connect(wall);
        wall.connect(reflection);
        reflection.connect(delay);
        wall.connect(echo);
        if(ctx.createStereoPanner){
          const pos=ctx.createStereoPanner();
          pos.pan.value=side*.73;
          echo.connect(pos);
          pos.connect(effects);
        }else echo.connect(effects);
      }
      rustle=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.63),ctx.sampleRate);
      const pcm=rustle.getChannelData(0);
      for(let j=0;j<pcm.length;j++)pcm[j]=Math.random()*2-1;
    }catch{useMedia=true;ctx=null}
  }

  // 場面移動中に次の移動が入れば、古いリクエストは破棄する。
  function leaveTrack() {
    if(!current)return;
    gainTo(current.gain,0,.138);
    current.sound.stop(ctx.currentTime+.85);
    current=null;
  }
  async function loadScore(key) {
    const job={key,controller:new AbortController()};
    pending=job;
    try {
      const res=await fetch(file(key),{signal:job.controller.signal});
      if(!res.ok)throw new Error('音源を取得できません');
      const bytes=await res.arrayBuffer();
      if(pending!==job)return;
      const decoded=await ctx.decodeAudioData(bytes);
      if(pending!==job)return;
      const sound=ctx.createBufferSource(), gain=ctx.createGain();
      gain.gain.value=0;
      sound.buffer=decoded;
      sound.loop=true;
      sound.connect(gain);
      gain.connect(bgm);
      sound.onended=()=>{sound.disconnect();gain.disconnect()};
      const now=ctx.currentTime;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(1,now+.46);
      sound.start(now);
      leaveTrack();
      current={key,sound,gain};
      pending=null;
    }catch{
      if(pending!==job)return;
      pending=null;
      leaveTrack();
      useMedia=true;
      sync();
    }
  }

  // ローカル直開きでは file: の曲を fetch せず、ブラウザの音声要素を使う。
  function stopFade() {
    clearInterval(fadeTimer);
    fadeTimer=0;
    if(fading)fading.pause();
    fading=null;
  }
  function updateMedia(vol) {
    if(!vol||hidden) {
      stopFade();
      if(direct)direct.pause();
      return;
    }
    if(direct?.key!==requested) {
      stopFade();
      fading=direct;
      const previous=fading?.volume||0;
      direct=new Audio(file(requested));
      direct.key=requested;
      direct.loop=true;
      direct.volume=0;
      const start=performance.now();
      fadeTimer=setInterval(()=>{
        const u=Math.min(1,(performance.now()-start)/460);
        if(fading)fading.volume=previous*(1-u);
        direct.volume=level('music')*u;
        if(u>=1)stopFade();
      },25);
    }else if(!fadeTimer)direct.volume=vol;
    if(direct.paused)direct.play()?.catch(()=>{});
  }
  let musicLevel=-1, fxLevel=-1;
  function sync() {
    if(!enabled)return;
    const volume=level('music'), fx=level('sfx');
    if(ctx){
      if(volume!==musicLevel){gainTo(bgm,volume);musicLevel=volume}
      if(fx!==fxLevel){gainTo(effects,fx);fxLevel=fx}
      if(!hidden&&ctx.state!=='running')ctx.resume().catch(()=>{});
    }
    if(useMedia){updateMedia(volume);return}
    if(pending&&pending.key!==requested){pending.controller.abort();pending=null}
    if(hidden||!volume||pending||requested===current?.key)return;
    loadScore(requested);
  }
  window.music=function music(sceneKey) {
    if(tracks.has(sceneKey))requested=sceneKey;
    sync();
  };
  window.wakeAudio=function wakeAudio() {
    if(!enabled){enabled=true;setup()}
    sync();
  };
  function visibility(hide) {
    hidden=hide;
    if(hidden&&ctx)ctx.suspend().catch(()=>{});
    sync();
  }
  document.addEventListener('visibilitychange',()=>visibility(document.hidden));
  window.addEventListener('pagehide',()=>visibility(true));
  window.addEventListener('pageshow',()=>visibility(document.hidden));

  // 同じ言葉の選択音と詠唱は同じ基音。低い石、高い雫、鐘にも引き継がれる。
  const tint={
    light:784,air:587.33,clear:523.25,all:293.66,stone:196,red:329.63,
    small:987.77,big:130.81,life:493.88,rain:659.25,foe:146.83,friend:440,
    fire:261.63,cold:880,thing:392,voice:369.99,heal:349.23,except:220
  };
  const last={};
  function shape(source,output,t,len,amp,attack,pan) {
    const gain=ctx.createGain(),end=t+len;
    gain.gain.setValueAtTime(.00001,t);
    gain.gain.linearRampToValueAtTime(amp,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,end);
    output.connect(gain);
    if(pan&&ctx.createStereoPanner) {
      const pos=ctx.createStereoPanner();
      pos.pan.value=pan;
      gain.connect(pos);
      pos.connect(bus);
    }else gain.connect(bus);
    source.start(t);
    source.stop(end+.01);
  }
  function tone(t,f,len,amp,to=f,attack=.008,pan=0,type='sine') {
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(f,t);
    if(f!==to)osc.frequency.exponentialRampToValueAtTime(to,t+len*.59);
    shape(osc,osc,t,len,amp,attack,pan);
  }
  function wind(t,f,to,len,amp,attack=.036,pan=0) {
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    noise.buffer=rustle;
    filter.type='bandpass';
    filter.Q.value=.96;
    filter.frequency.setValueAtTime(f,t);
    filter.frequency.exponentialRampToValueAtTime(to,t+len*.68);
    noise.connect(filter);
    shape(noise,filter,t,len,amp,attack,pan);
  }
  function drop(t,f,amp,len=.54,pan=0) {
    tone(t,f,len,amp,f*1.004,.007,pan);
    tone(t,f*2.016,len*.79,amp*.32,f*2,.005,-pan);
    tone(t,f*3.07,len*.39,amp*.1,f*3,.003,pan);
  }
  function strike(t,f,amp,length) {
    // 金属の非整数倍音。先に縁が鳴り、胴の余韻だけが残る。
    for(const [h,v,d,p] of [[.5,.52,.9,0],[1,1,1,0],[1.006,.27,.83,-.26],
      [1.497,.32,.86,.3],[2.01,.45,.61,0],[2.68,.14,.43,-.4],[3.74,.07,.25,.41]])
      tone(t,f*h,length*d,amp*v,f*h,.011,p);
  }
  function magic(t,w,f) {
    wind(t,470,2400,.38,.145,.096);
    const h=t+.121;
    tone(h,173,.28,.175,53,.005);
    switch(w) {
      case 'fire':
        wind(h,1670,135,.54,.46,.023);
        tone(h,220,.43,.204,62,.014,0,'triangle');
        for(let i=0;i<5;i++)wind(h+.03*i,3700,610,.09,.081,.003,i*.2-.4);
        break;
      case 'rain':
        wind(h,2730,1560,.61,.156,.061);
        [.86,1.91,.97,1.26,1.45,.74].forEach((v,i)=>tone(h+i*.046,f*v,.231,.099,f*v*1.78,.005,.47-i*.19));
        break;
      case 'cold':
        wind(h,4600,890,.27,.19,.005);
        [1,1.51,2.003,2.71,3.013].forEach((q,i)=>tone(h+i*.019,q*f,.74-i*.058,.119/(i+1),q*f,.002,i*.23-.46));
        break;
      case 'air':
        wind(t,212,2410,.59,.235,.162,-.18);
        tone(t,f*.5,.74,.14,f*2.33,.091,-.27);
        tone(t+.09,f*.753,.67,.081,f*3.43,.1,.31);
        break;
      case 'big':
        tone(t,57,.76,.307,f,.136,0,'triangle');
        tone(h,172,.57,.201,72,.017);
        wind(h,980,149,.45,.27);
        break;
      case 'small':
        tone(t,f*.52,.34,.124,f*1.62,.027);
        drop(h,f*1.48,.095,.29,.13);
        break;
      case 'clear':
        tone(t,f*2,.39,.082,f*.73,.016);
        drop(h+.08,f,.124,.73);
        break;
      case 'voice':
        [1,1.009,2,3].forEach((q,i)=>tone(t,f*q*.74,.88,.21/(i+1),f*q,.11,.2*i-.34));
        wind(h,1000,480,.54,.09);
        break;
      case 'heal':
        [1,1.5,2,2.502].forEach((q,i)=>tone(h+i*.035,f*q,.95,.168/(i+1),f*q*1.011,.09,.26*i-.32));
        break;
      default:
        drop(h,f,.148,.93,-.22);
        drop(h+.051,f*1.502,.087,.93,.32);
        tone(t,f*.49,.43,.117,f,.06);
    }
  }
  window.audioFX=function audioFX(name,word) {
    if(!ctx||hidden||!level('sfx'))return;
    const t=ctx.currentTime+.005,f=tint[word]||392;
    if(t-(last[name]??-1)<(name==='word'?.022:.055))return;
    last[name]=t;
    bus=name==='tap'||name==='paper'||name==='fail'?effects:chamber;
    switch(name) {
      case 'tap':
        tone(t,553,.113,.095,322,.004,0,'triangle');
        tone(t,1160,.076,.052,771,.002);
        break;
      case 'paper':
        wind(t,1210,3380,.205,.162,.019,-.32);
        wind(t+.056,3436,831,.294,.167,.054,.3);
        tone(t+.134,274,.101,.071,146,.004);
        break;
      case 'word':drop(t,f,.113,.376);break;
      case 'cast':magic(t,word,f);break;
      case 'fail':
        tone(t,318,.253,.122,204,.01,0,'triangle');
        tone(t+.075,213,.308,.11,137,.011);
        break;
      case 'hurt':
        wind(t+.16,2200,140,.28,.318,.009);
        tone(t+.16,212,.372,.332,46,.004,0,'triangle');
        tone(t+.194,148,.35,.217,48,.004);
        break;
      case 'find':
        drop(t+.21,783.99,.101,.71,-.29);
        drop(t+.262,1174.7,.083,.87,.27);
        break;
      case 'up':
        wind(t+.202,465,2800,.477,.196,.11);
        strike(t+.274,392,.154,1.58);
        drop(t+.378,1568,.069,.83,.29);
        break;
      case 'win':
        wind(t+.127,229,1620,.619,.184,.138,-.21);
        [196,293.66,392,493.88].forEach((q,i)=>drop(t+.18+i*.056,q,.133-i*.015,1.61,.26*i-.39));
        break;
      case 'bell':
        strike(t+.066,f>520?f*.5:f,.205,3.32);
        wind(t+.052,1462,556,.51,.093,.022);
        break;
    }
  };
})();

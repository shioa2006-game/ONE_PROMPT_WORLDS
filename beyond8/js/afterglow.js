/* 終幕は物語の声だけで進める。World.resolve / Journal.record を呼ばない。 */
(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const lines=['bo tam','io ra tio','io nu bo tam ra pin'];
  const reply='io nu bo tam';
  const phases=['meet','dance','give','read','reply','ribbon','song'];
  const notes={
    meet:['二つの足あと。重ねてみたら、わたしの靴と、おんなじくらい。','空がこんなに近い。ボータムがいつも見ていた、谷の灯り。','手をつなぐ'],
    dance:['とん、ととん。石畳の上で、ふたりの靴が鳴る。','とん、ととん。丘を越えて、谷じゅうの灯りがゆれる。','かばんを開く'],
    give:['ずっと、届けたかったんだ。おばあちゃんの手紙。','小さな紙を、ボータムが大きな手のひらで受けとめた。','手紙をひらく'],
    read:['同じ紙。あの朝、ひとことも読めなかった、あの三行。','','一緒に読む'],
    reply:['ボータムが、わたしの目を見て言った。','','手をのばす'],
    ribbon:['緑の結び目。ふわり、靴が空に浮いた。','緑の結び目。こんなに大きくなったのに、そう呼んでくれるんだね。','わたしも、歌う'],
    song:['角笛を置いた。あふれてきたのは、わたしの声だった。','','余韻をたどる']
  };
  function start({route,world,phase,settings,store,read,done}){
    const screen=$('finale'), view=$('pictureBook'), ctx=view.getContext('2d');
    const picture=Curtain.create(route,world);
    const caption=$('caption'),turn=$('turnLeaf');
    $('game').hidden=true; screen.hidden=false;
    let current, startAt, since=0, tick=0, running=true, raf, before=performance.now(), phrase, source, soundSlot=-1;
    function tools(open){
      $('lastMenu').setAttribute('aria-expanded',String(open));
      $('lastOptions').hidden=!open;
    }
    $('lastMenu').onclick=()=>tools($('lastOptions').hidden);
    function controls(){
      $('lastFast').textContent=settings.fast?'早送り中':'早送り';
      $('lastStill').textContent=settings.still?'動き控えめ':'動きを減らす';
      $('lastMute').textContent=settings.mute?'音を出す':'消音';
      for(const [prop,id] of [['mute','lastMute'],['fast','lastFast'],['still','lastStill']]){
        $(id).setAttribute('aria-pressed',settings[prop]);
        $(id).onclick=()=>{settings[prop]=!settings[prop];Sound.st.mute=settings.mute;Sound.vol();controls();store(current);};
      }
    }
    function voice(text,who){
      source=who;phrase=text.split(' ');soundSlot=-1;
      const words=document.createElement('strong');
      words.className='spoken';words.textContent=who==='giant'?'ボータム　':'わたし　';
      for(const id of phrase){
        const w=document.createElement('span');w.textContent=Lang.WORDS[id].kana;words.append(w);
      }
      caption.append(words);
    }
    function leaf(name){
      tools(false);
      current=name;screen.dataset.phase=current;startAt=tick;since=0;phrase=null;
      const [a,b,button]=notes[name];
      caption.textContent=route==='B'&&b?b:a;
      turn.textContent=button+'　›';
      if(name==='reply')voice(reply,'giant');
      if(name==='song')voice('bo tam','childSong');
      if(name==='ribbon')Sound.play('mine');
      if(name==='meet')Sound.play(route==='A'?'small':'big');
      if(name==='dance')Sound.play('joy');
      Sound.theme(({meet:'feast',dance:'dance',give:'letter',read:'letter',reply:'whisper',ribbon:'letter',song:'farewell'})[name]);
      store(current);

    }
    function render(now){
      if(!running)return;
      const dt=Math.min(.09,(now-before)/1000);before=now;
      if(!document.hidden){
        tick+=dt*(settings.fast?2.35:1);
        since=tick-startAt;
        const d=Math.min(2,devicePixelRatio||1,2048/view.clientWidth);
        const w=Math.round(view.clientWidth*d),h=Math.round(view.clientHeight*d);
        if(view.width!==w||view.height!==h){view.width=w;view.height=h;}
        if(w&&h){
          ctx.save();ctx.setTransform(w/1280,0,0,h/620,0,0);
          picture.draw(ctx,current,settings.still?1:Math.min(1,since/2.5),settings.still?0:tick,settings.still);
          ctx.restore();
        }
        if(phrase){
          const i=Math.floor((since-(source==='childSong'?.70:.25))/.49);
          if(i>=0&&i!==soundSlot&&i<=phrase.length){
            soundSlot=i;
            if(phrase[i])Sound.voice(phrase[i],source,settings.fast?.195:.45);
            caption.querySelectorAll('.spoken span').forEach((w,j)=>w.classList.toggle('sounded',i===j));
          }
        }
      }
      raf=requestAnimationFrame(render);
    }
    turn.onclick=()=>{
      if(!running)return;
      tools(false);
      if(current==='read'){read(()=>{leaf('reply');turn.focus({preventScroll:true});});return;}
      if(current==='song'){
        running=false;cancelAnimationFrame(raf);screen.hidden=true;$('game').hidden=false;
        delete screen.dataset.phase;turn.onclick=null;
        for(const id of ['lastFast','lastMute','lastStill','lastMenu'])$(id).onclick=null;
        done();return;
      }
      leaf(phases[phases.indexOf(current)+1]);
    };
    Sound.valley(null);controls();leaf(phases.includes(phase)?phase:'meet');render(performance.now());
    turn.focus({preventScroll:true});
  }
  root.Afterglow={lines,reply,start};
})(window);

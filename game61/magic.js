// 空綴りの文法。画面やシナリオに依存せず、二つの席と力の出入りだけを扱う。
const Magic = (() => {
  const words = {
    l:['ルク','光','#ffca42'], w:['ニム','水','#55c7f7'], a:['フィル','風','#62dec1'],
    add:['エナ','呼ぶ'], sub:['ソル','ほどく'], send:['リオ','渡す'], swap:['トレ','交換']
  };
  const works = {'':'空っぽ',l:'灯り',w:'しずく',a:'そよ風',ll:'日輪',ww:'雨雲',aa:'つむじ風',lw:'虹',aw:'霧',al:'光の羽'};
  const key = s=>[...s].sort().join('');
  const effect = s=>works[key(s)];
  const count = s=>({l:s.split('l').length-1,w:s.split('w').length-1,a:s.split('a').length-1});
  function Wording(s){return words[s[0]]?.[1]||'左の力'}
  function translate(from, el, verb, to, other='') {
    const name=from||'…', noun=el?words[el][1]:'…';
    if (verb==='swap') return name+'の'+noun+'と'+(to||'…')+'の'+(Wording(other))+'を交換する';
    if (verb==='send') return name+'から'+(to||'…')+'へ、'+noun+'を一つ渡す';
    if (verb==='sub') return name+'から'+noun+'を一つほどく';
    return name+'に'+noun+'を一つ'+(verb?'呼ぶ':'…');
  }
  function cast(state, src, el, verb, dest, available='lwa'){
    const a=state[src], b=state[dest], type=words[el]?.[1];
    const fail=why=>({ok:false,why});
    if(a==null||!['l','w','a'].includes(el)||!el||!['add','sub','send','swap'].includes(verb))return fail('絵の中の相手と、二つの言葉を選んでね。');
    if(verb==='add'){
      if(!available.includes(el))return fail('ここでは空から'+type+'を呼べない。すでに宿っている'+type+'なら渡せるよ。');
      if(a.length>=2)return fail('二つの席が埋まっている。先にどちらかをほどくか、誰かに渡そう。');
      if(a.includes(el))return fail('ここにはもう'+type+'が一つ。呼べるのは最初の一つだけ。もう一つは別の相手から渡せるよ。');
      state[src]+=el;
    }else{
      if(!a.includes(el))return fail(type+'が見つからない。相手に宿っている力を選ぼう。');
      if(verb==='swap'){
        if(b==null||src===dest)return fail('交換相手を絵の中から選ぼう。');
        if(!b)return fail('相手の席が空っぽ。力を一つ宿してから交換しよう。');
        if(b[0]===el)return fail('同じ力どうしだね。交換する力を変えてみよう。');
        state[src]=a.replace(el,b[0]);
        state[dest]=el+b.slice(1);
        return {ok:true,before:a,after:state[src],received:state[dest]};
      }
      if(verb==='send'){
        if(b==null||src===dest)return fail('渡し先に、絵の中の別の相手を選んでね。');
        if(b.length===2)return fail('渡し先は満席。席をひとつ空けて、もう一度。');
        state[dest]+=el;
      }
      state[src]=a.replace(el,'');
    }
    return {ok:true,before:a,after:state[src],received:verb==='send'?state[dest]:undefined};
  }
  return {words,effect,key,count,translate,cast,works};
})();

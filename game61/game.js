// 物語の進行と操作。保存点は各詠唱・移動・会話の一行ごとに作る。
(()=>{
'use strict';
const {places:P,actors:A,names,stamps}=World;
const {words:W,key,effect,translate}=Magic;
const {icon:I,face,picture}=Art;
const $=id=>document.getElementById(id);
const prefix='opw.game61.soratsuzuri.v1.';
let g, draft, note, current='', shown={}, busy=false, hint=0, intro=true, timer, unavailable=false;
const name=x=>A[x]?.[1]||'';
const ids=()=>P[g.place].slice(3);
const goal=()=>Story.steps[g.step];
const complete=()=>g.step===Story.steps.length;
const pair=v=>v==='send'||v==='swap';
const words=()=>World.vocab(g.step).concat(g.mail>=2?['swap']:[]).filter(x=>x!=='w'&&x!=='a'||g.visited.includes(x==='w'?'class':'mill'));
const emptyDraft=()=>({src:'',el:'',verb:'',to:''});
const btn=(id,label,css='',extra='')=>`<button type="button" data-do="${id}" class="${css}" ${extra}>${label}</button>`;
const icoBtn=(id,ico,label)=>btn(id,I(ico)+`<span>${label}</span>`,'icoBtn',`aria-label="${label}"`);
const soundBtn=()=>icoBtn('sound',Sound.on?'sound':'mute',Sound.on?'音あり':'消音');
const seal=(x)=>`<i class="rune ${x}">${I(x)}</i>`;
const orb=(s)=>[0,1].map(i=>s[i]?seal(s[i]):'<i class="rune empty"></i>').join('');
const forceName=s=>[...s].map(e=>W[e][1]).join('＋')||'空っぽ';
function toast(s){
  $('notice').textContent=s;$('notice').className='show';
  clearTimeout(timer);timer=setTimeout(()=>$('notice').className='',2800);
}
function read(slot='auto'){
  try{
    let t=JSON.parse(localStorage.getItem(prefix+slot));
    return t?.version===1&&P[t.place]&&t.step>=0&&t.step<=13&&Array.isArray(t.talk)&&
      Object.keys(A).every(x=>typeof t.field[x]==='string'&&/^[lwa]{0,2}$/.test(t.field[x]))?t:null;
  }catch{return null}
}
function save(slot='auto'){
  if(!g)return;
  g.draft=draft;g.note=note;g.date=Date.now();
  try{localStorage.setItem(prefix+slot,JSON.stringify(g));return true}
  catch{if(!unavailable)toast('保存できません。ブラウザの保存設定をご確認ください。');unavailable=true;return false}
}
function close(){$('panel').close();$('panel').innerHTML=''}
function panel(title,html,css=''){
  const p=$('panel');
  p.className=css;
  p.innerHTML=`<div class="panelTop"><h2>${title}</h2>${btn('close',I('close'),'close','aria-label="閉じる"')}</div><div class="body">${html}</div>`;
  if(!p.open)p.showModal();
  p.scrollTop=0;
}
function confirmBox(label,message,doIt){
  panel(label,`<p>${message}</p><div class="options">${btn('close','やめる')}${btn(doIt,label,'primary')}</div>`,'small');
}
function title(){
  clearTimeout(timer);$('notice').className='';
  close();Sound.scene('title');intro=true;current='';g=null;shown={};
  $('play').hidden=true;
  $('land').innerHTML=$('actors').innerHTML=$('dock').innerHTML='';
  $('title').hidden=false;$('sceneEvent').innerHTML='';$('sceneEvent').dataset.cue='';
  const has=read();
  $('title').innerHTML=picture(Art.cover(),undefined,'panorama')+`
    <div class="corner"></div><div class="corner rb"></div>
    <div class="sound">${soundBtn()}</div>
    <div class="cover">
      <div class="crest"><b></b>${picture('<g transform="translate(0 -1)" fill="#fff4c8" stroke="#ab712d" stroke-width="2" stroke-linejoin="round"><path d="M44 20Q28 10 1 6Q4 16 14 17L7 18Q16 29 28 27L23 30Q31 36 44 33M76 20Q92 10 119 6Q116 16 106 17L113 18Q104 29 92 27L97 30Q89 36 76 33"/><path d="M39 11H81V40H39ZM39 11L60 28L81 11M39 40L54 24M66 24L81 40"/><circle cx="60" cy="26" r="6" fill="#d15237"/></g>','0 0 120 44')}<b></b></div>
      <h1>空綴り<span>の</span><br><strong>魔法学校</strong></h1>
      <div class="subtitle">${I('l')} 雲海郵便のはじまり ${I('l')}</div>
      <div class="start">${has?btn('continue',I('book')+'つづきから'+I('next'),'primary'):''}
      ${btn('new',I('pen')+'はじめから'+I('next'),has?'paper':'primary')}
      ${read('slot')?btn('load','しおりから再開','link'):''}</div>
    </div>`;
}
function enter(data){
  close();intro=false;
  g=data||World.initial();g.mail??=g.albums.includes(0)?1:0;draft=g.draft||emptyDraft();note=g.note||null;
  if(!data)g.talk=[...Story.welcome];
  $('title').hidden=true;$('title').innerHTML='';
  $('play').hidden=false;current='';hint=0;
  draw();save();
}
function go(place){
  if(!World.open(g.step).includes(place))return;
  close();g.place=place;
  const first=!g.visited.includes(place);
  if(first){g.visited.push(place);g.talk=[...Story.entries[place]]}
  draft={...emptyDraft(),el:draft.el,verb:pair(draft.verb)?'':draft.verb};
  g.undo=[];note=null;hint=0;
  if(!g.talk.length)advance();
  draw();save();
}
function advance(){
  if(!goal()||goal()[0]!==g.place||!goal()[4](g.field))return false;
  if(g.step===7)g.routes.push(effect(g.field.beacon));
  if(g.step===8)g.routes.push(effect(g.field.span));
  if(g.step===10)g.routes.push(effect(g.field.lock));
  if(g.step===11)g.routes.push(effect(g.field.mother));
  if(g.step===12){g.ending=key(g.field.reply);g.talk.push(...Story.finish(g.ending))}
  else g.talk.push(...goal()[5]);
  g.step++;g.cue=g.step;g.undo=[];hint=0;g.won=true;return true;
}
function next(){
  if(!g.talk.length)return;
  g.talk.shift();
  g.won=false;
  const demo=g.talk[0]?.[3]==='demo';
  if(demo){Magic.cast(g.field,'light','l','add');g.seen=['l']}
  if(!g.talk.length){
    g.cue=0;
    if(g.step===13&&!g.celebrated){
      g.celebrated=true;draw();save();endCard();return;
    }
    if(g.mail===2&&g.place==='garden'){
      const delivery=Post.check(g);
      if(delivery.length){g.talk.push(...delivery);g.undo=[];Sound.play('win')}
    }
    if(advance())Sound.play('win');
    else note=null;
  }
  draw();save();
  if(demo){Art.flash('light','','l',true);Sound.play('cast','l')}
}
function select(id){
  if(!ids().includes(id))return;
  const d=draft;
  if(pair(d.verb)&&d.src&&!d.to&&d.src!==id){d.to=id;note=null}
  else{d.src=id;d.to='';note=null}
  draw();save();
}
function choose(x){
  if(!words().includes(x))return;
  if('lwa'.includes(x))draft.el=x;
  else{draft.verb=x;draft.to=''}
  note=null;Sound.play('word',x);draw();save();
}
const reaction={
  l:['きらり。暗いところまでよく見えるね。','暖かい灯り。もう一席ぶん、何が似合うかな。'],
  w:['しずくがひと粒、空の色を映した。','ぽちゃん。水の中にもうひとつ空があるみたい。'],
  a:['風が指の間をくすぐる！','この風、少しだけりんごの匂いがする。'],
  lw:['七色の弧がかかった。雨粒は空の絵の具なんだね。','虹だ！　さわると指先が七色になる！'],
  al:['光の羽が、ふわりとひらいた。','きれいな羽！　おれのゴーグルにも生やせるかな。'],
  aw:['あたりが白く煙った。水を風で細かくすると霧になるんだ。','霧の中で迷子になったら、手を叩いてくれよ。'],
  ll:['日輪だ！　影がくっきり、真っ黒になった。','昼間が二倍になったら、お昼休みも二回あるかな。'],
  ww:['雨雲になった。明日の天気は、ここだけ雨！','おっと、前髪から雨が降ってる。'],
  aa:['つむじ風だ！　帽子、押さえて！','おれのネジが空に……あ、戻ってきた。'],
  '':['すうっとほどけて、二つとも空いたよ。','今ならどんな力も入るな。']
};
function respond(id,el,verb,before){
  const s=g.field[id], k=key(s), [type,n]=A[id];
  const npc={tea:['「暖かいわね。紅茶の葉が開きそう」','「雨の日は眼鏡にも傘が要るわ」','「まあ、帽子が先に出席しちゃう」'],noa:['「ゴーグルが役に立った！」','「わっ、おれ、洗濯物じゃないぜ？」','「右耳から左耳まで風が抜けた！」'],pip:['ごろごろ。お腹を上にしてひなたぼっこ。','ぷるるっ！　ピピが鼻の水を飛ばした。','耳が風になびく。しっぽは得意げに直立。'],whale:['星模様が光った。くぅ、と短い返事。','雨のにおいにヒレを伸ばした。','ふうっと、倍の息で吹き返した！'],moth:['まぶしそうに羽をすぼめた。','雨粒をひとつ、ぺろり。','触角がゆっくりほどける。']};
  let speaker=g.visited.includes('mill')&&g.casts%2===0?'noa':'hero';
  let line=reaction[k][speaker==='noa'?1:0];
  if(npc[type]&&verb!=='sub'){
    speaker=type==='whale'&&id!=='calf'?'song':type;
    line=npc[type]['lwa'.indexOf(el)];
  }
  if(verb==='sub'&&s)line=effect(before)+'から'+W[el][1]+'が抜け、'+effect(s)+'だけ残った。';
  if(id==='chime'&&s.includes('w'))line='ぼうん……。たまった水に、音が吸い込まれた。';
  if(id==='rotor'&&s==='a')line='羽根は揺れるけど、歯車まで動かすにはまだ風が弱い。';
  if(id==='glass'&&s==='ww')line='鏡面がすっかり曇った。細い光も跳ね返らない。';
  if(id==='silk'&&g.step<10&&s.includes('l'))line='バチッ！　羽に残る光にびっくりしている。';
  if(id==='calf'&&g.step<7&&s.includes('w'))line='まだ雨の重みでヒレが持ち上がらない。';
  if(g.seen.includes(k)&&k.length===2&&verb!=='sub'&&id!=='chime'&&id!=='silk'&&id!=='calf')line=inspectObject(g,id);
  return {speaker,line,mood:s.includes('w')?'wow':'happy'};
}
function keep(){
  g.undo.push({...g.field});if(g.undo.length>16)g.undo.shift();
}
function chant(){
  const {src,el,verb,to}=draft;
  if(!src||!el||!verb||pair(verb)&&!to)return;
  const target=pair(verb)?to:src, before=g.field[target], state={...g.field};
  const res=Magic.cast(state,src,el,verb,to,P[g.place][2]);
  if(!res.ok){
    note={speaker:'hero',mood:'wow',line:res.why,fail:true};
    if(g.step<4&&verb==='add'&&g.field[src].includes(el))note.line='同じ力は一つしか呼べないみたい。別の言葉か、別の相手を試そう。';
    if(g.step<2&&g.field[src].length===2)note.line='二席とも埋まってる。今はほかの相手で試そう。授業で空け方がわかるかな。';
    Sound.play('fail');draw();save();return;
  }
  keep();g.field=state;g.casts++;
  note=respond(target,el,verb,before);
  if(verb==='swap')note.line=W[el][1]+'と'+W[before[0]][1]+'が、席を空けずに入れ替わった！';
  const found=[];
  for(const id of new Set([src,target])){
    let k=key(g.field[id]);
    if(k&&!g.seen.includes(k)){g.seen.push(k);if(k.length===2)found.push(effect(k))}
  }
  const result=[src,...(target===src?[]:[target])].map(id=>name(id)+' → '+effect(g.field[id])).join('　');
  note.head=(found.length?'新発見！　':'')+result;
  g.log.unshift([translate(name(src),el,verb,name(to),before),result]);g.log=g.log.slice(0,32);
  let special=false;
  stamps.forEach(([id,k,title,txt,more],i)=>{
    if((src===id||target===id)&&key(state[id])===k&&!g.albums.includes(i)){
      g.albums.push(i);special=true;
      g.talk.push(['hero',txt,'happy'],['ink','記念切手「'+title+'」を手帳に貼った。'+more,'happy']);
    }
  });
  const letters=Post.check(g,src,el,verb,to,g.undo.at(-1));
  if(letters.length){g.talk.push(...letters);special=true;g.undo=[]}
  let win=advance();
  Sound.play(verb==='sub'?'release':'cast',el);
  if(target==='chime'&&state.chime==='a')Sound.play('bell');
  if(['mother','calf','sky'].includes(target))Sound.play('whale');
  if(verb==='swap')Sound.play('release',before[0]);
  if(win||special||found.length)Sound.play('win');
  busy=true; setTimeout(()=>{busy=false},235);
  draw(target,note.mood);
  Art.flash(src,pair(verb)?to:'',el,win||special||found.length,verb);
  save();

}
function rewind(reset){
  if(reset){
    keep();ids().forEach(id=>{if(id!=='pip')g.field[id]=A[id][2]});
    if(g.place==='gate')g.field.light='l';
  }else if(g.undo.length)g.field=g.undo.pop();
  note={line:reset?'この場の力を最初の配置に戻したよ。ピピの荷物と記録はそのまま。':'直前の力の配置に戻したよ。言葉を変えて試してみよう。',speaker:'hero'};
  close();draft.to='';draw();save();
}
function draw(bounced,mood){
  const place=g.place, talk=g.talk[0], chapter=P[place];
  Sound.scene(place);
  const fresh=current!==place;
  if(fresh){
    shown={};current=place;
    $('land').innerHTML=Scenery(place);
    $('effects').innerHTML='';
    $('actors').innerHTML=ids().map(id=>`<g id="figure-${id}"></g>`).join('');
  }
  const d=draft;
  for(const id of ids()){
    const emote=bounced===id?mood:talk&&talk[0]===A[id][0]?talk[2]:null;
    const state=[g.field[id],g.step,g.albums.length,g.mail,g.parcel,emote].join(':');
    if(shown[id]!==state){
      $('figure-'+id).innerHTML=Art.actor(id,g,emote);
      shown[id]=state;
    }
  }
  Vignettes.draw(g);
  const away=goal()&&goal()[0]!==place;
  const learned=talk&&[
    ['ルクは「光」','ルク・エナ','光 ／ 呼ぶ'],['「ニム」は水','ニム','水'],['「ソル」は','ソル','ほどく'],['これが「風」','フィル','風'],['なら「リオ」','リオ','渡す'],['トレ……','トレ','交換']
  ].find(([line])=>talk[1].includes(line));
  const outcome=talk&&g.won&&note?.head;
  const aim=learned?'習得　'+learned[1]+' 〈'+learned[2]+'〉':outcome?note.head:complete()?'配達完了　自由に探索しよう':away?P[goal()[0]][0]+'へ向かう':goal()[1];
  $('bar').innerHTML=`<div class="location"><span>${I('pen')}${chapter[0]}</span><small>${chapter[1]}</small></div>
    ${btn(away?'map':'hint',I(learned?'pen':outcome?'check':'goal')+`<span>${aim}</span>`+(away&&!talk?I('next'):''),learned||outcome?'aim award':'aim',talk?'disabled':'')}
    <nav>${!talk?icoBtn('map','map','地図')+icoBtn('book','book','手帳'):''}${soundBtn()}${icoBtn('menu','menu','設定')}</nav>`;
  $('targets').innerHTML=talk?'':ids().map((id,i)=>{
    const [t,n,,,x,y,k]=A[id],s=g.field[id],sel=d.src===id?'selected':d.to===id?'dest':pair(d.verb)&&d.src&&!d.to?'offer':'';
    const top=(y-(Cast.face[t]?355:241)*k)/6;
    const factor=['whale'].includes(t)?1.28:1;
    const center=[14.4,39.1,63.2,86.5][i];
    return btn('target-'+id,`<span class="hit" style="left:${x/12}%;top:${top}%;height:${y/6-top}%;width:${Math.min(24,22*k*factor+(t==='pip'?4:t==='whale'?12:0))}%"></span>
      <span class="tag" style="left:${center}%"><b>${n}</b><span class="capacity">${orb(s)}<em>${effect(s)}</em></span></span>`,
      'target '+sel,`aria-label="${n}　${forceName(s)}　${effect(s)}" aria-pressed="${d.src===id||d.to===id}"`);
  }).join('');
  if(talk){
    $('dock').innerHTML=btn('next',`<div class="portrait">${face(talk[0],talk[2])}</div><div class="dialogue"><b>${names[talk[0]]}</b>${g.won?'<span class="won">'+I('check')+'達成</span>':''}<p>${talk[1]}</p></div><div class="turn">次へ ${I('next')}</div>`,'talk');
  }else{
    const h=d.src, sender=pair(d.verb), picking=sender&&h&&!d.to;
    let help=complete()?'気になる相手を選んで、まだ見ぬ現象や記念切手を探してみよう。':away?'地図から次の場所へ。ここでも自由に魔法を試せるよ。':'絵の中の人や物を選んで調べよう。';
    if(h)help=inspectObject(g,h);
    if(picking)help='渡し先にする相手を、絵の中でもう一人選んでね。';
    if(d.to)help=inspectObject(g,d.to);
    if(d.verb==='swap'&&picking)help='交換相手を絵の中から選ぼう。相手から受け取るのは左の席の力だよ。';
    if(d.verb==='swap'&&d.to&&!g.field[d.to])help='交換相手が空っぽ。先に何かを宿してあげよう。';
    if(g.parcel&&(d.src==='pip'||d.to==='pip'))help='ピピが虹のしずくを運んでいる。水差しへ渡そう。';
    const line=note?.line||help;
    const head=note?.head||(note?.speaker?names[note.speaker]:(d.to||h)?name(d.to||h)+'を調べた':'リカ');
    const word=x=>btn('word-'+x,seal(x)+`<b>${W[x][0]}</b><small>${W[x][1]}</small>`,'word '+x+(d.el===x||d.verb===x?' chosen':''),`aria-pressed="${d.el===x||d.verb===x}"`);
    const set=words();
    const available=P[place][2];
    const lhs=set.filter(x=>'lwa'.includes(x)),rhs=set.filter(x=>!lhs.includes(x));
    let ready=h&&d.el&&d.verb&&!picking;
    $('dock').innerHTML=`<div class="reading ${note?.fail?'failure':''}" role="status">
      <div class="tinyFace">${face(note?.speaker||'hero',note?.mood)}</div>
      <div class="remark"><b>${head}</b> <span>${line}</span></div>
      <div class="assist">${icoBtn('undo','undo','戻す')}${icoBtn('hint','tip','相談')}</div></div>
      <div class="work">
        <div class="lexicon ${g.mail>=2?'expanded':''}">
          <div class="group forces"><div class="caption">力</div>${lhs.map(word).join('')}</div>
          <div class="group verbs"><div class="caption">動き</div>${rhs.map(word).join('')}</div>
        </div>
        <div class="sentence">
          <div class="script"><span>${h?name(h):'相手を選ぶ'}</span> ${sender?'→ '+(name(d.to)||(d.verb==='swap'?'交換相手':'渡し先'))+'　':''}${d.el?W[d.el][0]:'…'}・${d.verb?W[d.verb][0]:'…'}${h?btn('clear',I('close'),'clear','aria-label="相手を選び直す"'):''}</div>
          <strong>${!h?'絵の中から相手を選ぼう':picking?d.verb==='swap'?'交換相手を選ぼう':'絵の中から渡し先を選ぼう':!d.el&&!d.verb?'「力」と「動き」を一つずつ選ぼう':translate(name(h),d.el,d.verb,name(d.to),g.field[d.to])}</strong>
          ${available!=='lwa'?'<small>この空で呼べる力　'+(available?forceName(available):'なし')+'</small>':''}
        </div>
        ${btn('chant',I('pen')+'唱える','chant primary',ready?'':'disabled')}
      </div>`;
    if(!g.undo.length)$('dock').querySelector('[data-do=undo]').disabled=true;
  }
  $('play').classList.toggle('speaking',!!talk);
  if(fresh&&window.matchMedia('(prefers-reduced-motion:no-preference)').matches)$('stage').animate([{opacity:.5},{opacity:1}],{duration:330});
}
function map(){
  const unlocked=World.open(g.step);
  panel(I('map')+' 雲海航路図',`<p class="callout">${I('goal')}${goal()?P[goal()[0]][0]+'　'+goal()[1]:'どの場所にも戻れます。切手を探しに出かけましょう。'}</p>
    <div class="places">${Object.entries(P).map(([id,[label,sub]],i)=>{
      const open=unlocked.includes(id),here=id===g.place,next=id===goal()?.[0];
      const tag=here?'現在地':next?'目的地':!g.visited.includes(id)?'新着':'';
      const img=open?'<img alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(picture(Scenery(id))).replaceAll("'","%27")+'">':I('lock');
      return btn('go-'+id,img+'<b>'+(open?label:'？？？')+'</b><small>'+(open?sub:['','','','','雲の向こう','水音がする','遠い雷鳴','歌の余韻','星の便り'][i]||'未踏の航路')+'</small>'+(open&&tag?'<em>'+tag+'</em>':''),'place '+(next?'nextPlace':here?'here':''),open?'':'disabled');
    }).join('')}</div><div class="horizon">${Art.horizon()}<span>この先は、地図に名前のない七つの島</span></div>`,'map');
}
function book(tab='lex'){
  const tabBar=[['lex','言葉'],['post','配達'],['work','現象'],['journal','記録'],['stamps','切手 '+g.albums.length+'/8']].map(([id,n])=>btn('tab-'+id,n,id===tab?'active':'')).join('');
  let page='';
  if(tab==='lex'){
    const meaning={l:'光を宿すと、あたりを明るく照らす。',w:'水はひと粒でも、ほかの力と混ざり合う。',a:'そよ風は、羽や歯車を動かす力。',add:'空から力を一つ呼ぶ。同じ力は一つまで。',sub:'選んだ力を一つ、空に逃がす。',swap:'満席でも、選んだ力と相手の左の力を交換できる。違う力同士で試そう。',send:'絵で送り主を選び、力とリオを選び、渡し先を絵で選ぶ。同じ力も二つ重なる。'};
    page='<h3>ひとりに二席。力と動きを一語ずつ。</h3>'+words().map(x=>`<div class="entry">${seal(x)}<b>${W[x][0]}<small>${W[x][1]}</small></b><p>${meaning[x]}</p></div>`).join('')+
    '<h3>授業のお手本</h3><p>ルク・エナ　→　門灯に光を一つ呼ぶ。</p>'+
    (g.step>=2?'<p>白紙草に光と水。順番を入れ替えても虹になる。</p>':'')+
    (g.step>=3?'<p>ニム・ソル　→　星図儀から水を一つほどく。</p>':'')+
    (g.step>=5?'<p>フィル・リオ　→　鐘から親風車へ風を一つ渡す。</p>':'')+
    (g.step>0?'<p>配達猫ピピは力を持ったまま移動する。行き先によっては呼べない力も運べるよ。</p>':'');
  }else if(tab==='post'){
    const [title,line,tip]=Post.request(g);
    page='<h3>寄り道便　'+title+'</h3><p>'+line+'</p><p class="callout">'+(g.mail===4?'配達済み':g.parcel?'虹のしずくを配達中':'本編とは別の小さな配達です')+'</p><details><summary>'+(g.mail===4?'手紙の一節':'手掛かりを読む')+'</summary><p>'+tip+'</p></details><p>'+btn('map',I('map')+' 地図へ','primary')+'</p>';
  }else if(tab==='work'){
    page='<h3>二つの席で見たもの</h3><div class="discoveries">'+Object.keys(Magic.works).filter(k=>k.length===2).map(k=>{
      let known=g.seen.includes(k);return '<div>'+ (known?orb(k):orb(''))+'<b>'+(known?effect(k):'未発見')+'</b><small>'+(known?forceName(k):'？ ＋ ？')+'</small></div>';
    }).join('')+'</div><p>未発見の組み合わせも、言葉さえ知っていればいつでも試せる。二つの席に入れる順番は自由。</p>';
  }else if(tab==='journal'){
    page='<h3>旅のしおり</h3>'+Story.steps.slice(0,Math.min(g.step+1,13)).map(([id,n],i)=>`<p class="row">${I(g.step===i?'goal':'check')}${P[id][0]}　${n}</p>`).reverse().join('')+
    '<h3>最近の実験　全 '+g.casts+' 回のうち直近32件</h3>'+g.log.map(([spell,result])=>'<p class="row">'+spell+'<br><b>'+result+'</b></p>').join('');
  }else{
    page='<h3>寄り道の記念切手</h3>'+stamps.map(([id,k,n,line,more],i)=>{
      const has=g.albums.includes(i), seen=g.visited.some(p=>P[p].slice(3).includes(id));
      return `<div class="stamp ${has?'':'unknown'}"><i>${I(has?k[0]:'mail')}${has?I(k[1]):''}</i><div><b>${has?n:seen?name(id)+'の切手':'旅の先で'}</b><p>${has?more:seen?['風車の鍵穴をよく見よう。','雨の日の通学路は何色？','教室でひと休み。眼鏡を曇らせるには？','魚が喜ぶ、とびきりの雨。','高い所が苦手な彼に、羽を贈りたい。','猫はたっぷりの日なたが好き。','石にもあの子と同じ羽があったら。','寝床がわりの霧を直接まとわせると？'][i]:'まだ知らない景色の消印。'}</p></div></div>`;
    }).join('')+(g.albums.length===8?'<p class="callout">全八枚、揃いました。消印の裏に小さな字で「七島巡回便・副配達人 リカ」。</p>':'');
  }
  panel(I('book')+' 空綴りの手帳','<div class="tabs">'+tabBar+'</div>'+page);
}
function tips(){
  if(complete()){book('stamps');return}
  const [loc,task,h1,h2]=goal(), elsewhere=loc!==g.place;
  const status={
    pier:['船','boat','航路灯','beacon'],ruins:['鏡','glass','橋','span'],storm:['蛾','silk','寝床','fog'],heart:['ポルタ','mother','竪琴','harp','石','echo']
  }[loc];
  let line='';
  if(status&&[7,8,9,11].includes(g.step))for(let i=0;i<status.length;i+=2)line+=status[i]+'＝'+effect(g.field[status[i+1]])+'　';
  panel(I('tip')+' 作戦会議',`<h3>${P[loc][0]}　${task}</h3>
    ${elsewhere?'<p>ここは'+P[g.place][0]+'。続きは地図から移動してね。今の場所で先に実験しても大丈夫。</p>'+btn('map','地図を開く','primary'):
      (line?'<p class="callout">'+line+'</p>':'')+'<p>'+h1+'</p>'+(hint?'<p class="callout">'+h2+'</p>':btn('more','さらに具体的なヒントを見る','outline'))}
    <p class="fine">力の並びを変えるには、相手を選んでから言葉を選びます。「戻す」は直前の一手、「設定」では場面の力を最初の配置に戻せます。</p>`,'small');
}
function menu(){
  const manual=read('slot');
  panel(I('menu')+' 旅の設定',`<div class="options">
    ${soundBtn()}${btn('help',I('book')+'遊び方')}
    ${btn('save',I('save')+'しおりに保存')}
    ${btn('load',I('book')+'しおりを読む','',manual?'':'disabled')}
    ${!g.talk.length?btn('reset',I('undo')+'場面を戻す'):''}
    ${complete()&&!g.talk.length?btn('end',I('mail')+'修了証'):''}
    ${btn('leave','タイトルへ')}</div>
    <p>${unavailable?'保存できません。ブラウザの保存設定を確認してください。':'会話や詠唱のたびに自動で保存。しおりには別に一か所、好きな時点を残せます。'}</p>
    <p class="fine">しおり　${manual?P[manual.place][0]+'　'+new Date(manual.date).toLocaleString('ja-JP'):'未使用'}</p>`,'small');
}
function help(){
  panel('遊び方',`<h3>絵にさわる</h3><p>人や物、またはその下の名札を押して調べます。丸い席は二つ。色と印が、いま宿っている力です。</p>
  <h3>言葉を綴る</h3><p>力と動きから一つずつ選んで、訳を読んで「唱える」。選んだ言葉は残るので、一語だけ変えたり、別の相手で試せます。相手の横の × で選び直せます。</p>
  <h3>困ったら</h3><p>「相談」で手掛かりが読めます。「戻す」で一手前へ。移動や課題達成、配達の進展で区切られます。失敗しても力は減りません。</p><p>地図で移動しても場面ごとの状態は残ります。手帳で言葉と実験、寄り道の切手を確認できます。</p>${btn('menu','設定に戻る')}`,'small');
}
function endCard(){
  panel('第一話　配達完了',`<div class="diploma">
    ${picture('<g transform="translate(146 205) scale(.55)">'+Cast('hero','happy')+'</g><g transform="translate(44 198) scale(.49)">'+Cast('noa','happy')+'</g><g transform="translate(236 186) scale(.32)">'+Cast('pip','happy')+'</g>','-40 0 342 212')}
    <h2>空綴り 初配達証</h2><p>リカ 殿　あなたが綴った「${effect(g.ending)}」の切手を、雲海郵便の最初の一枚としてここに記します。</p>
    <p>詠唱 ${g.casts} 回　発見した二つの力の組み合わせ ${g.seen.filter(x=>x.length===2).length} / 6<br>記念切手 ${g.albums.length} / 8</p>
    <b>次の旅へ　「地図から消えた七つの島」</b></div>
    <div class="options">${btn('close','放課後を探索','primary')}${btn('leave','タイトルへ')}</div>`,'small');
}
function act(action){
  if(busy&&(action==='chant'||action==='next'))return;
  Sound.start();
  const [cmd,arg]=action.split('-');
  if(!['chant','word','sound'].includes(cmd))Sound.play(['menu','book','map','tab','go','next'].includes(cmd)?'paper':'click');
  switch(cmd){
    case 'sound':Sound.toggle();if(intro)$('title').querySelector('.sound').innerHTML=soundBtn();else {draw();if($('panel').open)menu()}break;
    case 'new':if(read())confirmBox('はじめから','自動保存を新しい旅で上書きします。しおりは残ります。','restart');else enter();break;
    case 'restart':enter();break;
    case 'continue':enter(read());break;
    case 'next':next();break;
    case 'target':select(arg);break;
    case 'word':choose(arg);break;
    case 'clear':draft.src=draft.to='';note=null;draw();save();break;
    case 'chant':chant();break;
    case 'menu':menu();break;
    case 'close':close();break;
    case 'undo':rewind(false);break;
    case 'help':help();break;
    case 'reset':confirmBox('場面を戻す','この場所の力だけを初期配置に戻します。物語・発見・ピピが運ぶ力はそのままです。','restore');break;
    case 'restore':rewind(true);break;
    case 'map':map();break;
    case 'go':go(arg);break;
    case 'hint':hint=0;tips();break;
    case 'more':hint=1;tips();break;
    case 'book':book();break;
    case 'tab':book(arg);break;
    case 'leave':save();title();break;
    case 'save':if(read('slot'))confirmBox('しおりを上書き','以前のしおりに現在の旅を上書きします。','write');else act('write');break;
    case 'write':close();toast(save('slot')?'しおりに保存しました':'保存できませんでした');break;
    case 'load':confirmBox('しおりを読む','保存した時点に戻り、自動保存を更新します。','read');break;
    case 'read':if(read('slot'))enter(read('slot'));break;
    case 'end':endCard();break;
  }
}
document.addEventListener('keydown',e=>{
  if(!intro&&g.talk.length&&!$('panel').open&&['Enter',' '].includes(e.key)&&!e.repeat&&(!document.activeElement.closest('button')||document.activeElement.dataset.do==='next')){
    e.preventDefault();act('next');
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(b&&!b.disabled)act(b.dataset.do);
});
$('panel').addEventListener('cancel',e=>{e.preventDefault();close()});
title();
})();

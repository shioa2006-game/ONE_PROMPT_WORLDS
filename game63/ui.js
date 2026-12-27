const icons={
 map:'M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21',
 book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21',
 bag:'M4 9Q4 4 12 4Q20 4 20 9V20H4ZM9 4V2H15V4M4 11H20M10 11V14H14V11',
 setting:'M2 6H7M11 6H22M2 17H14M18 17H22M7 3H11V9H7ZM14 14H18V20H14Z',
 sound:'M3 10H7L13 5V19L7 14H3ZM17 8Q21 12 17 16M20 4Q28 12 20 20',
 mute:'M3 10H7L13 5V19L7 14H3ZM16 9L22 15M16 15L22 9',
 star:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
 wand:'M3 21L15 9M13 3L16 6L20 5L19 9L22 12L17 12L15 16L14 11L10 9L14 7Z',
 quest:'M12 1L21 11L12 23L3 11ZM12 7V12M12 16V17',
 undo:'M10 4L4 10L10 16M5 10H14Q21 10 21 15Q21 20 14 20',
 moon:'M16 2A10 10 0 1 0 22 16A10 10 0 0 1 16 2Z',
 close:'M5 5L19 19M5 19L19 5',
 note:'M6 3H18V21L12 16L6 21Z'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const btn=(action,txt,cl='',attr='')=>'<button type="button" data-act="'+action+'" class="'+cl+'" '+attr+'>'+txt+'</button>';
const modal=$('#modal'),app=$('#app');
function nav(){
 return '<div class="place">'+icon(g.battle?'wand':'moon')+'<div><small>'+(g.battle?'戦闘　'+g.battle.turn+' ターン':done()&&!g.endQueue?'放課後　自由探索':'第一章　くじらの入学式')+'</small><strong>'+Places[g.loc][0]+'</strong></div></div><nav>'+
 (g.battle?btn('retreat','退く'):btn('map',icon('map')+'地図'))+
 btn('book',icon('book')+'魔法書')+btn('bag',icon('bag')+'鞄 <small>Lv.'+level()+'</small>')+
 btn('mute',icon(prefs.mute?'mute':'sound'),'','aria-label="音の切替"')+btn('settings',icon('setting')+'設定')+'</nav>';
}
function title(){
 const s=saved();
 return '<div class="titlepane"><div class="crest">'+icon('moon')+'</div><div class="roman">FINN　 &amp;　 THE MIDNIGHT SEA</div><h1>フィン<span>と</span><br>真夜中<span>の</span>海</h1><p>第一章　くじらの入学式</p><div class="start">'+(s?btn('continue','つづきから　›<small>'+Places[s.loc][0]+'　Lv.'+Math.min(12,1+Math.floor(s.xp/22))+'</small>','primary'):'')+btn('new','はじめから　›',s?'':'primary')+'</div></div><div class="corner">'+btn('mute',icon(prefs.mute?'mute':'sound')+(prefs.mute?'音なし':'音あり'))+btn('settings',icon('setting')+'設定')+'</div>';
}
function hits(list){
 const {hits}=Tide.select(list,g.spell);
 return list.map(o=>{
  const p=point(o),id=o.id,w=Math.max(p.h*.5,p.half*1.66,98),h=Math.max(86,p.h*.9);
  const hp=o.hp?' <small>'+o.hp+'/'+o.max+'</small><i style="width:'+o.hp/o.max*100+'%"></i>':'';
  const attr='aria-label="'+o.name+'" style="--x:'+p.x/12+'%;--y:'+p.y/6+'%;--w:'+w/12+'%;--h:'+h/6+'%"';
  const cl=(hits.some(v=>v.id===id)?'picked ':'')+(hp?'monster':'');
  return btn('pick-'+id,'','person '+cl,attr+' tabindex="-1"')+btn('pick-'+id,o.name+hp,'badge '+cl,attr);
 }).join('');
}
function toMenu(list){
 return '<div class="nametags">'+list.map(o=>btn('pick-'+o.id,o.name+(o.hp?' '+o.hp:''),Tide.select(list,g.spell).hits.some(h=>h.id===o.id)?'sel':'')).join('')+'</div>';
}
function objective(){
 const progressNow=progress();
 if(done())return '<h3>放課後の冒険</h3><p>寄り道 '+g.quests.length+' / 15　現象 '+g.found.length+' / 12</p>'+btn('secrets','残った手掛かりを探す','primary');
 const [loc,head,goal,words,lines,,task]=act();
 const fightKey=act()[7];
 let action='';
 if(!progressNow)action=btn('map','地図で '+Places[loc][0]+' へ　›','primary mapgo');
 else if(progressNow.ok)action=btn('nextAct',g.step===21?'鐘を鳴らす　›':'達成！　物語を進める　›','primary goal');
 else if(Monsters[fightKey])action=btn('battle-'+fightKey,'戦う　›','primary');
 const status=progressNow&&!progressNow.ok?'<div class="measure">'+progressNow.msg+'</div>':'';
 return '<div class="row chapter">'+icon('quest')+'<b>'+head+'</b>'+btn('hint','相談')+'</div><div class="goaltext">'+goal+'</div>'+status+action;
}
function combatInfo(){
 const b=g.battle,[what,n]=intention(),st=stats();
 const bar=(v,m,k)=>'<div class="bar '+k+'"><i style="width:'+v/m*100+'%"></i><b>'+k+' '+v+' / '+m+'</b></div>';
 return '<div class="row">'+bar(b.hp,st.hp,'HP')+bar(b.mp,st.mp,'MP')+'</div><div class="warning">'+fight()[0]+'　次は '+what+' '+(n?'約'+n:'')+'</div>'+
 '<div class="row assist">'+btn('assist-mina','ミーナ<br>追撃 ＋'+(level()+3+(find('mina').s.big?3:0)),b.mode==='mina'?'sel':'')+btn('assist-lev','レヴ<br>盾 ＋'+(8+(find('lev').s.big?3:0)),b.mode==='lev'?'sel':'')+btn('attack','杖打ち<br>MP＋6','primary')+'</div>'+
 '<div class="row item">'+btn('tea','紅茶 ×'+g.tea,'',g.tea&&b.hp<st.hp?'':'disabled')+btn('ink','青インク ×'+g.ink,'',g.ink&&b.mp<st.mp?'':'disabled')+btn('tips','戦い方')+'</div>';
}
function status(o){
 return Object.keys(o.s).filter(k=>o.s[k]).map(k=>k==='broken'?'破損':k==='fog'?'湯煙':wordLabel(k)).concat(Tide.fields(o.s).filter(k=>k!=='fog').map(k=>Tide.signs[k][0])).map(k=>'<span>'+k+'</span>').join('')||'<span>ふつう</span>';
}
function guide(){
 const b=g.battle,o=find(focus);
 let text=b?combatInfo():objective();
 let detail=o?'<div class="row"><b>'+o.name+'</b>'+(!b&&chat[o.id]?btn('talk','話す　›','chat'):'')+'</div><div class="tags">'+status(o)+'</div>':'';
 const specials=b?'':Object.entries(Monsters).filter(([k,v])=>v[1]===g.loc&&(g.fights[k]||k==='moth'&&g.fights.wolf)).map(([k,v])=>btn('battle-'+k,v[0]+(g.fights[k]?'と再戦':'に挑む'),'optional')).join('');
 return '<div class="objective">'+text+'</div><div class="inspect">'+detail+'<div id="notice" aria-live="polite">'+g.note+'</div>'+specials+'</div>';
}
function dialogue(){
 const [id,text,mood]=g.talk[0];
 const isWord=id==='learn',last=g.talk.length===1;
 const heading=isWord?'覚えた潮語':id==='story'?'真夜中の海':Names[id]||id;
 return '<div class="dialogue"><div class="bust"><canvas width="192" height="192" id="face"></canvas></div><div class="speech"><b>'+heading+'</b><div>'+text+'</div></div><div class="steps">'+btn('next',last?(g.endQueue?'章を閉じる':id==='learn'?'やってみる':'続ける')+'　›':'次へ　›','primary')+(last?'':btn('skip','早送り　»'))+'</div></div>';
}
function desk(list){
 const s=g.spell,b=g.battle,sel=Tide.select(list,s),where=mode==='where',ok=g.lex.includes('all');
 const wordBtn=k=>{
  const w=Tide.lex[k],on=k==='all'?s.all:k==='except'?negative:where?s.where.includes(k)||s.where.includes('!'+k):s.do.includes(k);
  return btn('word-'+k,'<b>'+w[0]+'</b><small>'+wordLabel(k)+'</small>','word '+(on?'sel ':'')+(g.lesson?.includes(k)&&!on?'newword':''),'style="--tint:'+(w[5]||'#815434')+'"');
 };
 let pool=g.lex.filter(k=>where?k!=='clear':Tide.actions.includes(k));
 const area=ok?btn('where','条件'+(s.all?' '+sel.hits.length+'件':''),where?'sel':''):'';
 const ids=s.ids.map(id=>list.find(o=>o.id===id)?.name).filter(Boolean);
 const chips=s.all?[btn('point','オム ×'),...s.where.map((k,i)=>btn('omit-'+i,Tide.kana([k])+' ×'))]:[btn('point',ids.join('・')||'絵で相手を選択')];
 const verbs=s.do.map((k,i)=>btn('remove-'+i,Tide.lex[k][0]+' ×','verb'));
 const line=chips.join('')+'<span class="arrow">▸</span>'+(verbs.join('')||'<small>変える言葉</small>')+(s.do.length>1?btn('reverse','⇄','flip','aria-label="言葉を入れ替え"'):'');
 let tr=Tide.translate(list,s,unknown());
 const miss=sel.missing||(!sel.hits.length?'絵や名札を押して、相手を指そう。':where?'条件を重ねるほど絞れる。「変える」で続きを。':'');
 return '<div class="tools">'+btn('multi',multi?'複数選択中':'複数選択',multi?'sel':'')+area+btn('do','変える '+s.do.length+'/'+maxWords(),where?'':'sel')+'<i></i>'+(!b&&g.step>=9?btn('echo',g.echo?'予約中':'貝',g.echo?'sel':''):'')+btn('history','履歴')+btn('empty','空に')+(b?'':btn('undo',icon('undo')+'戻す','',undo?'':'disabled')+btn('restore','復元'))+'</div>'+
 '<div class="spellrow"><div class="tilebox">'+pool.map(wordBtn).join('')+'</div><div class="sentence"><div class="chips">'+line+'</div><div class="translation">'+tr+'</div>'+(miss?'<div class="reason">'+miss+'</div>':'')+'</div>'+btn('cast',icon('wand')+'唱える'+(b?'<small>MP '+cost(s)+'</small>':''),'primary chant '+(!sel.hits.length||!s.do.length?'idle':''))+'</div>';
}
const label=(a,b)=>'<h3>'+a+'</h3><p>'+b+'</p>';
const bookTabs={words:'潮語',found:'現象',secrets:'寄り道',club:'部活',history:'履歴',notes:'記録',log:'会話'};
function pages(){
 const page=tab||'words';
 const tabs='<div class="booknav">'+Object.entries(bookTabs).filter(([k])=>k!=='club'||g.step>=9).map(([k,l])=>btn('tab-'+k,l,page===k?'sel':'')).join('')+'</div>';
 let v='';
 if(page==='words'){
  v=label('潮語の綴り方','絵で一人を指定。「複数選択」なら名札をいくつでも追加・解除。覚えた変化を選んで唱えます。選んだ語を再び押せば取り消せます。条件も宛先も初めに戻すには絵を選び直します。')+
  (g.lex.includes('all')?'<p>「条件」に切り替えるとオムで全員を指定。小さな鉱石ならピコ＋ガル。宛先は詠唱の直前に一度決まり、変化は左から順に届きます。絵を押すと指さしに戻ります。</p>':'')+
  '<p>一度に変えられるのは'+maxWords()+'語まで。同じ相手に続けて唱えた力も残ります。戦闘の舞台には魔法を持ち込めません。</p>'+
  g.lex.map(k=>label(Tide.lex[k][0]+'　'+wordLabel(k),k==='voice'&&unknown()?'鏡の奥で唇が動く。試してみよう。':Tide.lex[k][4])).join('');
 }else if(page==='club'){
  v=label('冒険部の研究　'+(g.club?.length||0)+' / 4','仲間の願いを同じ景色にそろえよう。引き受けの操作は不要。')+Object.entries(Studies).map(([key,q])=>label((g.club?.includes(key)?'✓ ':'◇ ')+q.name+'　'+Places[q.loc][0],g.step<q.at?'物語を進めると相談が届く。':Names[q.who]+'「'+q.wish+'」')+(g.step>=q.at?'<details><summary>手掛かり</summary>'+q.tip+'</details>':'')).join('');
 }else if(page==='found')v=label('現象　'+g.found.length+' / 12','初めて変化させた姿が記録される。未発見の欄にも組み合わせの手掛かりがある。')+Object.entries(Tide.signs).map(([k,[name,t]])=>'<div class="entry"><b>'+(g.found.includes(k)?'✓ '+name:'？')+'</b>　'+t+'</div>').join('');
 else if(page==='secrets')v=label('寄り道　'+g.quests.length+' / 15','まだ行けない場所も含む一覧です。達成は場面を戻しても残ります。')+Object.entries(Secrets).map(([k,[l,id,name,goal,req,note]])=>label((g.quests.includes(k)?'✓ ':'◇ ')+Places[l][0]+'　'+name,g.quests.includes(k)?note:goal)).join('');
 else if(page==='history')v=label('最近の呪文','押すと詠唱欄へ写す。前と同じ名前の相手がいない場合は、今の指さしが残ります。')+g.history.map((h,i)=>btn('reuse-'+i,'<small>'+Places[h.loc][0]+'　'+(h.spell.all?'オム '+Tide.kana(h.spell.where)+' ▸ ':'')+Tide.kana(h.spell.do)+'</small><br>'+h.tr,'rowbtn')).join('');
 else if(page==='notes')v=label('実験と冒険の記録','直近の80件')+g.journal.map(t=>'<div class="entry">'+t+'</div>').join('');
 else v=label('会話の記録','直近の250行。実演は呪文も記録される。')+g.log.slice().reverse().map(([k,t,m,d])=>'<p><b>'+ (Names[k]||'潮語')+'</b>　'+t+(d?'〈'+Tide.kana(d.split(' ').slice(1))+'〉':'')+'</p>').join('');
 return tabs+v;
}
function bag(){
 let st=stats();
 return label('冒険科一班　Lv.'+level()+'　経験 '+g.xp,'最大HP '+st.hp+'　最大MP '+st.mp+'　攻撃 '+st.atk+'　'+(level()===12?'最高レベル':'次のレベルまで '+(level()*22-g.xp)))+
 label('魔法道具','温かい紅茶 ×'+g.tea+'（HP＋20）　青インク ×'+g.ink+'（MP全快）<br>戦闘画面で使えます。ターンは進みません。')+
 label('装備','戦闘の前なら、いつでも替えられます。')+g.inventory.map(k=>{const [n,t,d]=Gear[k],sel=k===g.wand||k===g.charm;return btn('equip-'+k,(sel?'◆ 装備中　':'◇ '+t+'　')+n+'<br><small>'+d+'</small>','rowbtn '+(sel?'sel':''),g.battle?'disabled':'')}).join('');
}
function dialog(){
 if(!overlay){modal.close();modal.className='';return}
 modal.className=overlay==='victory'&&prefs.motion&&finishFrame?'winDelay':'';
 let h='',body='',back=true;
 switch(overlay){
  case 'map':{
   h='リーヴァ地方の地図';body='<div class="mapgrid">'+Object.entries(Places).map(([k,[n]])=>{
    const lock=unlock[k]>g.step;return btn('go-'+k,'<canvas id="map-'+k+'" width="320" height="160"></canvas><b>'+n+'</b><small>'+(lock?'まだ行けない':k===act()?.[0]?'◆ 物語':k===g.loc?'現在地':g.visits.includes(k)?'再訪':'未訪問')+'</small>',k===act()?.[0]?'targetloc':'',lock?'disabled':'')
   }).join('')+'</div>';break;
  }
  case 'book':h='潮語の魔法書';body=pages();break;
  case 'echo':h='こだま貝';body=label('次の魔法のあと、もう一度','「条件」と「変える」で作った呪文を一つだけ貝に予約できます。例は「条件 → 浮遊 → 変える → 光」。そのあと何かを浮かせると、貝がその時点で浮いているもの全部に光を届けます。')+label('探索用の魔法道具','予約は次の一回限り。移動・節の進行・戦闘で解除されます。「戻す」で、こだまを含めて一手ぶん戻せます。')+
    (g.echo?label('予約中',Tide.translate(scene(),g.echo,unknown()))+btn('unarm','予約を取り消す'):'')+label('今の呪文',Tide.translate(scene(),g.spell,unknown()))+
    (g.spell.all&&g.spell.do.length?btn('arm','今の呪文を予約','primary'):btn('prepare','条件を組み立てる'))+btn('tab-club','部活を見る');break;
  case 'bag':h='旅の鞄';body=bag();break;
  case 'settings':
   h='設定';body=['music','sfx'].map(k=>'<label>'+(k==='music'?'音楽':'効果音')+'<input type="range" data-volume="'+k+'" min="0" max="100" value="'+prefs[k]+'"><output>'+prefs[k]+'</output></label>').join('')+
   btn('mute',prefs.mute?'音を戻す':'消音')+btn('motion','動き　'+(prefs.motion?'標準':'控えめ'))+
   label('記録',noSave?'保存できません。この画面を閉じると記録が失われます。':'このブラウザに自動保存します。')+(g?btn('title','保存してタイトルへ','rowbtn'):'');break;
  case 'hint':h='仲間に相談';body=label(act()[1],act()[2])+(act()[0]!==g.loc?'<p>まず地図で「'+Places[act()[0]][0]+'」へ。</p>':'')+label('ミーナ',act()[5])+(hint?label('レヴの具体案',act()[6]):btn('answer','もう少し詳しく聞く'));break;
  case 'tips':h='戦い方';body=label(fight()[0],fight()[4])+label('一手ごとの連携','三人のHP・MPは共有。敵を選んで杖打ちか魔法。ミーナは最初の敵を追撃、レヴは盾で被害を軽減します。受けるダメージは予告と防御で決まります。敵が減ると予告の威力も下がります。')+label('使える工夫','魔法は一語2MP、複数や条件指定で＋1。道具や岩を大きくすれば盾、岩をさらに浮かせれば落石。味方全員で浮けば地響きや大波を回避。敵を縮めると攻撃半減。味方の巨大化は連携を強化。紅茶でHP＋20、青インクでMP全快。')+(act()?.[7]===g.battle.key?label('仲間の助言',act()[5]):'');break;
  case 'new':h='はじめから';body=label('今の冒険に上書きします','この操作は元に戻せません。')+btn('confirm','新しく始める','primary');break;
  case 'lose':h='退避の結界';back=false;body=label(g.battle.hit+'でHPが尽きた',g.battle.log.join(' ／ '))+label('次の一手',fight()[4]+' 大技の予告ではレヴの盾を。道具も元に戻る。')+btn('retry','もう一度','primary')+btn('retreat','探索に戻る');break;
  case 'victory':h='戦闘を終えた';body=label(g.note,g.report.slice(1).join(' ／ '))+btn('close','冒険を続ける','primary');break;
  case 'end':h='第一章　完';body='<div class="finish"><canvas id="medal" width="192" height="192"></canvas><h2>くじらの入学式</h2><p>フィン　ミーナ　レヴ<br>リーヴァ魔法院　冒険部</p><p>潮語 '+g.lex.length+' / 18　 現象 '+g.found.length+' / 12　 寄り道 '+g.quests.length+' / 15</p>'+btn('close','放課後を自由に歩く','primary')+'</div>';break;
 }
 modal.innerHTML='<div class="modalhead"><h2>'+icon('moon')+h+'</h2>'+(back?btn('close',icon('close'),'','aria-label="閉じる"'):'')+'</div><section class="inner">'+body+'</section>';
 if(!modal.open)modal.showModal();
 if(overlay==='map')for(let k in Places){const c=$('#map-'+k).getContext('2d');c.scale(320/1200,160/600);paintLand(c,k,timeOfDay())}
 portrait($('#medal'),'whale','happy');
}
function draw(){
 const talking=g?.talk.length>0,b=g?.battle;
 if(b&&b.hp<=0)overlay='lose';
 if(g?.report&&!overlay)overlay='victory';
 if(!g){
  app.className='title';$('#top').innerHTML=$('#guide').innerHTML=$('#desk').innerHTML=$('#targets').innerHTML='';
  $('#cover').innerHTML=title();music('title');
 }else{
  app.className=(talking?'reading ':'')+(b?'battle':'');$('#top').innerHTML=nav();
  const list=scene();
  $('#cover').innerHTML=talking&&demo?'<div class="example">実演　'+demo.keys.map(k=>find(k)?.name).join('・')+'　▸　'+Tide.kana(demo.verbs)+'</div>':'';
  $('#targets').innerHTML=talking?'':hits(list);
  $('#guide').innerHTML=talking?'':guide();
  $('#desk').innerHTML=talking?dialogue():toMenu(list)+desk(list);
  if(talking)portrait($('#face'),g.talk[0][0],g.talk[0][2]);
  music(b?b.key==='boss'?'deep':'battle':g.endQueue||overlay==='end'||g.step===21?'end':g.loc==='ruin'&&done()?'wild':Places[g.loc][2]);
 }
 dialog();
}
function runAction(a){
 const [k,v]=a.split('-');
 const attackFrame=g?.battle&&['attack','cast'].includes(k)?scene():null;
 const round=g?.battle?.turn;
 if(attackFrame)floatText=[];
 if(k==='close'||k==='title'||k==='battle'){finishFrame=null;floatText=[]}
 switch(k){
  case 'new':if(saved())overlay='new';else start(true);break;
  case 'confirm':start(true);break;
  case 'continue':start(false);break;
  case 'title':save();g=null;overlay='';break;
  case 'close':if(overlay==='victory')delete g.report;overlay='';break;
  case 'next':next();break;
  case 'skip':next(true);break;
  case 'nextAct':advance();break;
  case 'map':if(g.talk.length)return;overlay='map';break;
  case 'settings':case 'bag':case 'tips':overlay=k;break;
  case 'hint':hint=0;overlay=k;break;
  case 'answer':hint=1;break;
  case 'book':case 'history':case 'secrets':tab=k==='book'?'words':k;overlay='book';break;
  case 'tab':overlay='book';tab=v;break;
  case 'echo':overlay='echo';break;
  case 'arm':armEcho();break;
  case 'prepare':overlay='';inputWord('all');break;
  case 'unarm':g.echo=null;overlay='';break;
  case 'go':travel(v);break;
  case 'pick':choose(v);break;
  case 'talk':converse();break;
  case 'word':inputWord(v);break;
  case 'cast':cast();break;
  case 'reverse':g.spell.do.reverse();break;
  case 'remove':g.spell.do.splice(+v,1);break;
  case 'omit':g.spell.where.splice(+v,1);break;
  case 'multi':multi=!multi;g.spell.all=false;g.spell.where=[];mode='do';break;
  case 'where':inputWord('all');break;
  case 'do':mode='do';negative=false;break;
  case 'point':g.spell.all=false;g.spell.ids=[];g.spell.where=[];mode='do';negative=false;focus='';break;
  case 'empty':g.spell.do=[];g.spell.where=[];g.spell.all=false;mode='do';negative=false;break;
  case 'restore':restore(false);break;
  case 'undo':restore(true);break;
  case 'reuse':reuse(+v);break;
  case 'battle':beginBattle(v);break;
  case 'assist':g.battle.mode=v;break;
  case 'attack':pulse([(enemies().find(o=>g.spell.ids.includes(o.id))||enemies()[0]).id],['light']);audioFX('cast');turn([],true);break;
  case 'retreat':withdraw();overlay='';break;
  case 'retry':withdraw(true);overlay='';break;
  case 'tea':g.tea--;g.battle.hp=Math.min(stats().hp,g.battle.hp+20);g.note='紅茶でHPを20回復。';audioFX('find');break;
  case 'ink':g.ink--;g.battle.mp=stats().mp;g.note='MP全快！';audioFX('find');break;
  case 'equip':g[Gear[v][1]==='杖'?'wand':'charm']=v;audioFX('find');break;
  case 'motion':prefs.motion=!prefs.motion;break;
  case 'mute':prefs.mute=!prefs.mute;wakeAudio();break;
 }
 if(attackFrame&&round!==g.battle?.turn){
  const fall=k==='cast'&&spark?.keys.map(id=>attackFrame.find(o=>o.id===id)).find(o=>o?.s.stone&&(o.s.air||spark.words.includes('air'))&&(o.s.big||spark.words.includes('big')));
  finishFrame={before:attackFrame,fall,start:clock(),loc:g.loc};
 }
 save();draw();
}
document.addEventListener('click',e=>{
 wakeAudio();
 const a=e.target.closest('[data-act]')?.dataset.act;
 if(!a){if(!modal.open&&g?.talk.length&&e.target.closest('#stage,#desk'))runAction('next');return}
 if(!['cast','word','pick','attack'].includes(a.split('-')[0]))audioFX('tap');
 runAction(a);
});
document.addEventListener('input',e=>{
 const k=e.target.dataset.volume;if(!k)return;
 prefs[k]=Number(e.target.value);e.target.nextElementSibling.textContent=prefs[k];wakeAudio();save();
});
document.addEventListener('change',e=>{if(e.target.dataset.volume){audioFX('word','light');draw()}});
modal.addEventListener('cancel',e=>{e.preventDefault();if(overlay!=='lose')runAction('close')});
document.addEventListener('keydown',e=>{
 if(!g||modal.open||e.repeat||!['Enter',' '].includes(e.key))return;
 if(document.activeElement.tagName==='BUTTON')return;e.preventDefault();wakeAudio();
 if(g.talk.length)runAction('next');else if(e.key==='Enter')runAction('cast');
});
draw();

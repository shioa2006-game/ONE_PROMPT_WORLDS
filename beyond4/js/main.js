'use strict';
const $=id=>document.getElementById(id),number=n=>(n*100).toLocaleString('ja-JP');
const map=new Atlas($('land')),ui={title:true,key:null,mode:'view',hover:null};
const icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const btn=(act,label,cls='',off=false)=>'<button data-act="'+act+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>';
const rule='<div class="rule"></div>',row=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>';
const portrait=h=>'<img src="portraits/'+h+'.svg" alt="'+Era.houses[h][1]+'">';
const back=()=>btn('back','‹ 戻る','flat');
let g,saveOK=true,mute=false,toastTimer,drag=null,dialog='',tween=null;
let memory=null;
// Beyond 版の保存場所。原型（game30）の 'tenkai1582.1.' とは分ける。
const prefix='tenkaiBeyond.0.';
function read(key){
  try{return JSON.parse(localStorage.getItem(prefix+key))}catch{return null}
}
function store(key,object){
  try{localStorage.setItem(prefix+key,JSON.stringify(object))}catch{saveOK=false}
}
function save(){if(!ui.title&&!memory)store('save',g.s)}
function play(id){if(!mute)Sound.play(id)}
function toast(msg,duration=2450){
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=!msg;
  toastTimer=setTimeout(()=>$('toast').hidden=true,duration);
}
function flash(k,loss=false){map.flash.push({k,time:performance.now(),loss});map.dirty=true}
function closeDialog(){
  $('veil').hidden=true;dialog='';$('hint').hidden=true;
}
function show(id,title,content,large=false,lock=false){
  dialog=id;$('hint').hidden=true;$('veil').hidden=false;
  $('modal').className='panel'+(large?' large':'');
  $('modal').innerHTML=(title?'<div class="line"><h2>'+title+'</h2>'+(lock?'':btn('close','✕','flat'))+'</div>'+rule:'')+content;
  $('modal').scrollTop=0;
}
function title(){
  tween=null;closeDialog();ui.title=true;ui.mode='view';ui.key=null;ui.hover=null;
  $('hud').hidden=true;$('intro').hidden=false;
  $('hint').hidden=true;toast('');
  const old=read('save');
  g=new Reign();map.use(g);cover();
  $('launch').innerHTML=(old?btn('resume',old.outcome==='won'?'終幕を見る':'続きから　›','hot'):'')+
    btn('start','新しく始める　›',old?'':'hot');
  Sound.enable(false);
}
function cover(){
  map.angle=-.34;map.focus(g.town(0).key,Math.min(153,innerHeight*.2),innerWidth*.214);
  map.shift(0,innerHeight*.065);
}
function loadGame(s,expand=false){
  tween=null;closeDialog();toast('');ui.title=false;$('intro').hidden=true;$('hud').hidden=false;
  const next=new Reign(s);
  if(g?.s.chapter!==s.chapter)map.use(next);
  else {next.f=g.f;map.g=next;map.anim=null;map.flash=[]}
  g=next;Sound.enable(!mute);Sound.chapter(s.chapter);
  const i=g.own(0)?0:g.cities()[0]??0;
  map.angle=0;
  select(g.town(i).key);
  if(expand){
    map.all();
    tween={x:map.x,y:map.y,z:map.z,time:performance.now()};
    toast('第二部　東アジア編\n日本の兵と富は、博多へ集結した。',3800);
  }else if(s.chapter===1&&s.turn===0){
    map.focus(ui.key,Math.min(50,innerWidth/38));map.shift(innerWidth*.165,-innerHeight*.089);
  }else map.focus(ui.key,38,50);
  save();outcome();
}
function start(){
  const first=new Reign().s;store('chapter',first);loadGame(first);
}
// 統一時の盤面は読み取り専用で、国内の管理を再び要求しない。
function homeland(){
  closeDialog();tween=null;toast('');
  if(!memory){
    if(!g.s.legacy?.domestic)return;
    memory={g,land:map.land,key:ui.key,x:map.x,y:map.y,z:map.z,angle:map.angle};
    g=new Reign(g.s.legacy.domestic);map.use(g);
    $('hud').classList.add('memory');clearMode();ui.key=null;map.all();
    $('objective').innerHTML='統一の国絵図　／　'+g.date+'　　東アジアへ戻る　›';
    $('status').textContent='城を選んで拡大　右ドラッグで回転　Esc で戻る';
  }else{
    const old=memory;memory=null;
    $('hud').classList.remove('memory');
    g=old.g;map.use(g,old.land);map.angle=old.angle;map.x=old.x;map.y=old.y;map.zoom(old.z);
    select(old.key);outcome();
  }
}
function clearMode(mode='view'){
  Object.assign(ui,{mode,plot:null,sites:null,range:null,plan:null,to:null,hover:null,kind:null});
  $('hint').hidden=true;map.dirty=true;
}
function select(k,focus=false){
  clearMode();ui.key=k;
  if(focus){tween=null;map.focus(k,Math.min(46,Math.max(38,map.z)),75)}
  refresh();
}
function here(){return g.f.tiles[ui.key]}
function stationed(k){return g.s.armies.find(a=>a.k===k)}
function destination(k){
  const t=g.f.tiles[k];return t.town!=null?g.name(t.town):Era.terrain[t.type]+'（'+t.x+'・'+t.y+'）';
}
function control(){
  const a=stationed(ui.key),i=here().town;
  return {a,i,h:a?.h||g.s.owners[i],n:a?.n??g.s.g[i]};
}
function goalText(){
  const {taken,seats,overseas}=g.goals();
  return g.asia?'<em>東アジアの覇権</em> ◆五都から4都　'+seats+'/4　海外 '+overseas+' / 7 拠点'+(g.own(0)?'':'　日本を奪還'):
    '<em>日本統一</em> 全ての城を治める　'+taken+' / '+g.f.towns.length;
}
function refresh(){
  if(ui.title)return;
  const s=g.s,inc=g.income();
  $('chapter').textContent=g.asia?'第二部　東アジア':'第一部　日本統一';
  $('date').textContent=g.date;
  $('funds').innerHTML=[['coin','金',g.cash.gold,inc.gold],['grain','兵糧',g.cash.food,inc.food],['flag','総兵力',number(g.strength())]].map(([id,label,n,d])=>
    '<span>'+icon(id)+'<small>'+label+'</small><b>'+n.toLocaleString()+'</b>'+(d?'<em>+'+d+'</em>':'')+'</span>').join('');
  $('objective').innerHTML=goalText();$('foreign').hidden=!g.asia;
  const warnings=g.warnings().sort((a,b)=>g.eta(a)-g.eta(b));
  $('notices').innerHTML=warnings.slice(0,2).map(a=>btn('warn:'+a.id,'⚠ '+destination(g.target(a))+'へ '+number(a.n)+'人　約'+g.eta(a)+'か月後')).join('')+(warnings.length>2?btn('list','ほか '+(warnings.length-2)+' 軍'): '')+
    (g.asia&&warnings.length?btn('delegate',s.autodef?'防衛募兵　委任中':'防衛募兵を委任'):'');
  panel();map.dirty=true;
}
function development(i){
  const plots=Object.entries(g.s.plots).filter(([k])=>g.f.tiles[k].region===i);
  if(!plots.length)return '城下に施設を建てられます。';
  let gold=0,food=0,men=0;
  for(const [k,kind] of plots){
    const n=g.yieldAt(g.f.tiles[k],kind);
    if(kind==='barracks')men+=n;
    else if(kind==='farm')food+=n;
    else gold+=n;
  }
  const values=[gold?'金 +'+gold:'',food?'兵糧 +'+food:'',men?'募兵 +'+number(men):''].filter(Boolean);
  return '<small>城下 '+plots.length+'施設　'+values.join('　')+'</small>';
}
function extra(i){
  const tr=g.warnings(i);
  if(!tr.length)return '';
  return '<p class="bad">'+tr.map(a=>Era.houses[a.h][0]+' '+number(a.n)+'人　'+g.eta(a)+'か月後<br>今の守りでは'+(g.s.g[i]*1.15>=a.n?'防衛優勢':'防衛劣勢')).join('<br>')+'</p>';
}
function header(h,name,n,sub=''){
  return '<div class="head">'+portrait(h)+'<div><small>'+Era.houses[h][1]+'　'+sub+'</small><h2>'+name+'</h2>'+icon('flag')+' <strong>'+number(n)+'</strong> 人</div></div>';
}
function panel(){
  let html='',status='ドラッグ 移動　ホイール 拡縮　右ドラッグ 回転';
  const s=g.s,t=here(),{a,i,h,n}=control(),name=i!=null?g.name(i):'野戦軍';
  const player=h==='oda';
  if(ui.mode==='build'){
    status='金枠の土地を選ぶと建設　赤は最大効果';
    html='<div class="line"><h3>'+name+'の建設</h3>'+back()+'</div>';
    for(const [id,[label,cost,unit,where]] of Object.entries(Era.facilities)){
      if(id==='port'&&!g.asia)continue;
      const sites=g.sites(i,id),desc=!sites.length?'適地なし':id==='port'?'交易枠 +1 ／ 金 +25':unit+' +'+[...new Set(sites.map(q=>g.yieldAt(q,id)))].reverse().map(x=>id==='barracks'?number(x):x).join(' / ');
      html+=btn('kind:'+id,'<span><strong>'+label+'</strong>　'+where+'<small>'+desc+'</small></span><em>金 '+cost+'</em>','choice'+(id===ui.kind?' on':''),!sites.length||g.cash.gold<cost);
    }
    html+='<p class="detail">'+(ui.sites.length?'金枠をクリック。<em>赤い札</em>は最大の効果。'+(g.asia?'':'<br>田畑と市場の月収は統一後も続きます。'):'金が足りないか、空き地がありません。')+'</p>';
  }else if(ui.mode==='draft'){
    const d=g.draft(i);
    html='<div class="line"><h3>'+name+'の募兵</h3>'+back()+'</div>'+rule+
      row('現在の守備',number(n)+'人')+row('増える兵力','<em>＋'+number(d.n)+'人</em>')+
      row('費用','金 '+d.gold+'　兵糧 '+d.food)+
      '<p class="detail">各城で月に一度。兵舎を建てると、一度に集まる兵が増えます。</p>'+
      btn('draft',d.ok?'募兵して '+number(n+d.n)+'人にする':s.raised.includes(i)?'今月は募兵済み':'金・兵糧が不足','wide light',!d.ok);
  }else if(ui.mode==='march'){
    status='城・軍・土地を選ぶ　水色は今月の行動範囲';
    html='<div class="line"><h3>'+name+'から進軍</h3>'+back()+'</div>'+rule;
    if(!a)html+='<div class="line"><b id="amount"></b><small id="remain"></small></div><input type="range" aria-label="出陣兵力" id="split" min="1" max="'+(n-1)+'" value="'+ui.n+'">';
    else html+=row('軍勢',number(n)+'人');
    html+='<div id="plan"></div>'+btn('targets','行き先を一覧から選ぶ','wide');
  }else if(a){
    const k=g.target(a),j=g.f.tiles[k].town;
    html=header(h,Era.houses[h][0]+'軍',n,a.route.length?'進軍中':'守備中')+
      '<p>'+(a.route.length?'→ '+destination(k)+'　あと約 '+g.eta(a)+'か月':'周囲一マスを自動で迎撃')+'</p>';
    if(i!=null&&!player)html+='<small>'+g.name(i)+'の守備は別に '+number(s.g[i])+'人</small>';
    if(player){
      html+='<div class="row">'+(i==null?btn('march','進路変更','light'):'')+
        (a.route.length?btn('halt',i==null?'ここで防衛':'出陣を取り消す'):'')+'</div>';
      if(i!=null)html+=btn('base:'+i,'城の守備を見る　'+number(s.g[i])+'人','wide');
      status='次の月へ進むと、軍勢が移動します';
    }else if(j!=null&&g.own(j))html+=extra(j)+btn('focus:'+j,'迎撃先の城へ','wide light');
    else html+=btn('friends','自軍へ戻る','wide');
  }else if(i!=null){
    html=header(h,name,n,g.f.towns[i].seat?'◆ 五都':player?'守備兵':Era.houses[h][0])+extra(i);
    if(player){
      const hint=!g.asia&&i===1&&g.own(1)&&!g.own(6)?'西の前線。<em>進軍</em>を選び、赤い札の備中高松へ。出陣する人数は調整できます。':
        !s.turn&&i===0&&!g.asia&&!s.stats.built?'まずは城の周りに田畑や市場を建設。<br>西の前線は<em>姫路</em>です。':
        g.asia&&!s.turn&&i===0?'海外を7拠点領有し、<em>◆五都のうち4都</em>を自領か同盟で確保。渡海は自動です。':
        (g.f.towns[i].note&&g.f.towns[i].home===h?g.f.towns[i].note+'<br>':'')+development(i);
      html+='<p class="detail">'+hint+'</p><div class="actions row">'+
        btn('build',icon('build')+'建設')+btn('recruit',icon('recruit')+'募兵')+btn('march',icon('march')+'進軍','hot',n<2||!!stationed(ui.key))+'</div>';
      if(!g.asia&&i===0&&g.own(1)&&!g.own(6))html+=btn('focus:1','西の前線・姫路を選ぶ　›','flat wide');
      if(g.asia&&i===0)html+=btn('wealth','統一で引き継いだ国力　›','wide flat');
    }else{
      html+='<p class="detail">'+(g.asia?(s.ally===h?'同盟中。互いに侵攻しません。':s.trade[h]?'交易中。攻撃すると交易終了。':Era.houses[h][4]+'を産する国。'):Era.houses[h][4])+'</p>';
      if(s.ally!==h)html+=btn('attack:'+i,'近くの自城から進軍','wide hot');
      if(g.asia)html+=btn('talk:'+h,'交易・外交','wide');
      html+=btn('friends','自軍へ戻る','wide flat');
    }
  }else{
    const kind=s.plots[t.key],q=t.region;
    html='<h3>'+(kind?Era.facilities[kind][0]+' ／ ':'')+Era.terrain[t.type]+'</h3><p class="detail">'+
      (q!=null?g.name(q)+'領　':'')+(t.road?'街道　':'')+(t.water?'川沿い　':'')+
      (kind?effect(t,kind):'移動費 '+g.f.step(t,t,g.routes('oda').sea).toFixed(2))+'</p>'+
      (q!=null?btn('focus:'+q,g.name(q)+'を選ぶ','wide'):'')+btn('friends','自軍へ戻る','wide flat');
  }
  $('selection').innerHTML=html;
  $('status').textContent=status;
  if(ui.mode==='march'){
    updatePlan();
    if($('split'))$('split').oninput=e=>{ui.n=+e.target.value;ui.range=g.range(ui.key,'oda',ui.n);updatePlan()};
  }
}
function effect(t,kind){
  const n=g.yieldAt(t,kind);
  return kind==='port'?'交易枠 +1　金 +25':Era.facilities[kind][2]+' +'+(kind==='barracks'?number(n):n);
}
function updatePlan(){
  const {a,n}=control();
  if(!a){$('amount').textContent='出陣 '+number(ui.n)+'人';$('remain').textContent='残す '+number(n-ui.n)+'人'}
  ui.plan=ui.to==null?null:g.preview(ui.key,ui.to,ui.n);
  const p=ui.plan;
  let html='<p class="detail">地図で目的地を選んでください。<br>自城に送れば合流、野外なら防衛。</p>';
  if(ui.to!=null){
    const k=ui.to;
    if(!p)html='<p class="bad">同じ地点か、同盟軍のいる地点です。</p>';
    else{
      const forecast=ui.n>p.defense*1.15?'優勢':ui.n>p.defense*.9?'互角':'劣勢';
      const unit=stationed(k),j=g.f.tiles[k].town;
      html=row('→ '+destination(k),'約 '+p.eta+' か月')+
        (p.enemy?row('敵 '+number(p.defenders)+'人 ＋ 守備補正','<span class="'+(forecast==='優勢'?'good':'bad')+'">'+forecast+'</span>'):
          '<p>'+(j!=null||unit?'味方に合流':'到着後は自動で周囲を守備')+'</p>')+
        (g.s.trade[p.owner]?'<p class="bad">交易は終了します</p>':'')+
        '<small>行軍中は毎月 兵糧 '+g.rations(ui.n)+(g.rations(ui.n)>g.cash.food?' ／ 不足で速度半減':'')+'</small>'+
        btn('go','進軍を決定','hot wide');
    }
  }
  $('plan').innerHTML=html;map.dirty=true;
}
function construction(kind){
  const i=here().town;
  if(ui.mode!=='build'){clearMode('build');map.focus(ui.key,Math.max(60,Math.min(104,innerHeight/9,innerWidth/13)),110)}
  ui.kind=kind||Object.keys(Era.facilities).find(id=>g.sites(i,id).length&&g.cash.gold>=Era.facilities[id][1])||'farm';
  ui.sites=g.cash.gold<Era.facilities[ui.kind][1]?[]:g.sites(i,ui.kind);
  refresh();
}
function mobilize(to=null){
  const {a,n}=control();
  if(!a&&n<2)return;
  clearMode('march');
  ui.n=a?n:Math.max(1,Math.floor(n*.83));ui.to=to;
  ui.range=g.range(ui.key,'oda',ui.n);
  if(map.z>52)map.focus(ui.key,42,50);
  if(to!=null)fit(ui.key,to);
  refresh();
}
function fit(k,to){
  const a=g.f.tiles[k],b=g.f.tiles[to];
  map.x=(a.x+b.x)/2;map.y=(a.y+b.y)/2;map.basis();
  const [x,y]=map.pos(k),[u,v]=map.pos(to);
  map.zoom(Math.min(56,map.z*(innerWidth-510)/(Math.abs(x-u)+10),map.z*(innerHeight-285)/(Math.abs(y-v)+10)));
  map.shift(120,0);
}

function list(target=false){
  const s=g.s;
  let ids=g.f.towns.map((_,i)=>i);
  if(target)ids=ids.filter(i=>g.town(i).key!==ui.key&&s.owners[i]!==s.ally)
    .sort((a,b)=>g.f.dist(here(),g.town(a))-g.f.dist(here(),g.town(b)));
  const lines=ids.map(i=>{
    const h=s.owners[i],t=g.f.towns[i];
    return btn((target?'to:':'focus:')+i,'<span><strong>'+(t.seat?'◆ ':'')+t.name+'</strong><small>'+
      (g.own(i)?'自領':h===s.ally?'同盟':Era.houses[h][0])+(g.warnings(i).length?'　交戦中':'')+'</small></span><em>'+number(s.g[i])+'人</em>','choice');
  }).join('');
  const units=g.troops().filter(a=>!target||a.k!==ui.key).map(a=>btn((target?'join:':'army:')+a.id,
    '<span>第'+a.id+'軍　'+(a.route.length?'→ '+destination(g.target(a)):'守備中')+'</span>'+number(a.n)+'人','choice')).join('');
  show(target?'targets':'list',target?'どこへ進む？':'領地と軍団','<div class="scroll">'+units+'<div class="columns">'+lines+'</div></div>',true);
}
function talks(h){
  const s=g.s,[country,ruler,color,culture,item,benefit]=Era.houses[h];
  const cities=g.cities(h),t=s.trade[h],ally=h===s.ally;
  const enemies=g.warnings(null,h).filter(a=>a.h!=='oda');
  const targets=g.troops(h).map(a=>g.f.tiles[g.target(a)].town).filter(i=>i!=null&&s.owners[i]!==h);
  let html='<div class="head">'+portrait(h)+'<div><small>'+ruler+'</small><h2>'+country+'</h2>'+cities.length+' 拠点　'+number(g.strength(h))+'人</div></div>'+
    '<p>'+(targets.length?'進軍中　→ '+targets.map(i=>g.name(i)).join('、'):'')+
    (enemies.length?'　'+Era.houses[enemies[0].h][0]+'の侵攻を受けている':'')+'</p>'+
    row('特産品　'+item,'<em>'+benefit+'</em>')+'<p class="detail">毎月の交易益は自国に金65、相手に金30。交易だけでは侵攻を防げません。交戦・滅亡で交易は途絶えます。</p>';
  if(!t){
    const full=g.partners().length>=g.capacity();
    html+=btn('trade:'+h,full?'交易枠が満杯 ／ 沿岸に港を建設':'交易を開く　金150','wide light',full||g.cash.gold<150)+
      '<small>交易すると、翌月から同盟を提案できます。</small>';
  }else{
    html+=rule+'<p>同盟国とは戦わず、相手の都も覇権に数えます。同盟は一国のみ。</p>'+
      (ally?'<em>同盟中</em>':btn('pact:'+h,s.ally?'他国と同盟中':s.turn<t?'同盟は翌月から':'同盟を結ぶ　金320','wide light',!!s.ally||s.turn<t||g.cash.gold<320))+
      btn('cancel:'+h,ally?'同盟と交易を終了':'交易を終了','wide');
  }
  show('talk','交易・外交',html+btn('foreign','‹ 諸国へ','flat wide'));
}
function foreign(){
  const s=g.s;
  let html=row('使用中の交易枠',g.partners().length+' / '+g.capacity())+
    '<p class="detail">交易で毎月の金と特産品を獲得。港を増やすと最大三国まで交易できます。</p>';
  for(const h of Object.keys(s.bank)){
    if(h==='oda'||!g.cities(h).length)continue;
    const [label,ruler,,,item,benefit]=Era.houses[h];
    html+=btn('talk:'+h,'<span><strong>'+label+'</strong>　'+ruler+'<small>'+item+' ／ '+benefit+'</small></span><em>'+
      (h===s.ally?'同盟':s.trade[h]?'交易中':g.warnings(null,h).length?'交戦中':'交渉')+' ›</em>','choice');
  }
  show('foreign','諸国との交わり',html);
}
function outcome(){
  const s=g.s;
  if(!s.outcome)return;
  const won=s.outcome==='won',united=s.outcome==='united';
  const headline=won?'天海に旗立つ':united?'天下統一':'落日の旗';
  const text=won?'海路に船が戻り、諸国の使節が安土に集う。<br>信長が開いた海に、国境を越える市が立った。':
    united?'奥羽から薩摩まで、一つの旗の下に。<br>信長は博多の浜で、はるか西を見つめた。':'最後の城を失った。<br>敵の矢印を見て、先回りして守りを固めよう。';
  const c=s.legacy?.stats;
  const record=won||united?'<p>歩んだ月日　'+s.elapsed+'か月　／　兵力 '+number(g.strength())+'人</p>'+
    row('築いた施設',s.stats.built+(c?.built||0)+' 件')+
    row('制圧した拠点',s.stats.captured+(c?.captured||0)+' 城')+
    (won?row('盟友',s.ally?Era.houses[s.ally][1]:'独力で覇権を確立')+row('交易を開いた回数',s.stats.trade+' 回'):
      row('海の向こうへ引き継ぐ月収','金 '+g.income().gold+'　兵糧 '+g.income().food)):'';
  show('outcome','','<div class="dialogArt">'+portrait('oda')+'<div><small>'+g.date+'</small><h2>'+headline+'</h2><p>'+text+'</p></div></div>'+
    record+rule+(won&&s.legacy?.domestic?btn('homeland','統一の国絵図を眺める','wide flat'):'')+(united?btn('expand','第二部　海の向こうへ　›','wide hot'):
      '<div class="row">'+btn('retry','この章をもう一度')+btn('title','表題へ','hot')+'</div>'),true,true);
  play(won?'won':united?'united':'loss');
}
function action(id){
  const [act,arg]=id.split(':'),n=+arg,s=g.s;
  if(!s)return;
  if(memory&&!['all','north','left','right','in','out'].includes(act)){homeland();return}
  if(!['start','resume','title','sound'].includes(act))play('tap');
  if(['all','north','left','right','in','out','focus','friends','build','march','go','turn','warn','attack'].includes(act))tween=null;
  switch(act){
    case 'homeland':homeland();break;
    case 'start':
      if(read('save'))show('new','最初から始めますか？','<p>現在の自動保存を置き換えます。</p>'+btn('new','新しく始める','hot wide'));
      else start();
      break;
    case 'new':start();break;
    case 'resume':loadGame(read('save'));break;
    case 'retry':loadGame(read('chapter')||new Reign().s);break;
    case 'expand':{
      const next=new Reign(null,g);store('chapter',next.s);loadGame(next.s,true);break;
    }
    case 'title':title();break;
    case 'close':closeDialog();break;
    case 'goal':show('goal',g.asia?'東アジアの覇権':'第一部　日本統一',g.asia?
      '<p>日本を守り、海外の拠点を<em>七つ</em>領有する。さらに◆の五都のうち<em>四つ</em>を自領か同盟国の支配下に置く。</p>'+
      g.f.towns.map((t,i)=>t.seat?btn('focus:'+i,'<span>'+t.name+'</span><em>'+(g.own(i)?'自領':s.owners[i]===s.ally?'同盟国':Era.houses[s.owners[i]][0])+'</em>','choice'):'').join(''):
      '<p>天正十年、本能寺の変は起こらなかった。織田信長として全ての城を青い旗に染めよう。</p><p>城を選び、建設で国を育て、募兵で兵を集め、進軍で敵城を取ります。徳川領も動かせます。</p>'+btn('all','列島を見渡す','wide'));break;
    case 'delegate':show('delegate','防衛募兵','<p>侵攻を受け、守備が敵の兵力に届かない城だけを対象にします。月を進める時、金265と兵糧380が残っていれば、一城につき一度まで自動で募兵します。</p><small>国力の画面からいつでも切り替えられます。</small>'+btn('toggle',s.autodef?'委任をやめる':'防衛募兵を委任する','wide light'));break;
    case 'toggle':s.autodef=!s.autodef;save();closeDialog();toast('防衛募兵を'+(s.autodef?'委任しました':'手動に戻しました'));refresh();break;
    case 'wealth':{
      const inc=g.income(),old=s.legacy;
      show('wealth','国力',row('毎月の金','+'+inc.gold)+row('毎月の兵糧','+'+inc.food)+row('行軍中の消費／月',g.troops().reduce((n,a)=>n+(a.route.length?g.rations(a.n):0),0))+
        row('総兵力',number(g.strength())+'人')+
        '<p class="detail">行軍費は収入の前に支払います。兵糧不足の軍は、その月の移動力が半減します。</p>'+
        (old?(old.domestic?btn('homeland','統一した日本の街並みを見る','wide light'):'')+btn('delegate',s.autodef?'防衛募兵　委任中':'防衛募兵を委任','wide')+rule+'<h3>日本統一時の記録</h3>'+row('国内施設',old.plots+'件')+row('引き継いだ兵',number(old.troops)+'人')+row('国内から毎月','金 '+old.gold+'　兵糧 '+old.food)+row('国内兵舎の募兵加算',number(old.raised)+'人')+(g.own(0)?'':'<p class="bad">日本を奪還するまで国内収入停止</p>'):''));
      break;
    }
    case 'archive':show('archive','軍記','<div class="scroll">'+s.history.map(e=>'<div class="chronicle"><small>'+e.date+'</small>'+e.msg+'</div>').join('')+'</div>');break;
    case 'help':show('help','軍議の手引き',
      '<p><em>建設</em>　青い自城で施設を選び、金枠の土地へ。札は増加量。街道沿いの市場、川沿いの田畑が有利です。</p>'+
      '<p><em>募兵</em>　各城で月一度。兵舎はその城の募兵を強化。守備兵は自動で防衛します。</p>'+
      '<p><em>進軍</em>　兵を分けて行き先を指定し、月を進めます。城や味方へ送ると合流。空き地では隣の敵を自動迎撃します。札の裏の土地はAlt＋クリックで指定。軍旗を選べば進路変更も可能です。</p>'+
      '<p>街道は平地の約1.6倍の速さ。山・川・森は遅く守りに有利。渡海は自動。戦況予測は現在の兵と地形を使った目安です。</p>'+
      (g.asia?'<p><em>交易・外交</em>　港は交易枠を増やし、渡海を速めます。同盟を結ぶと互いの侵攻を止められます。◆の都を味方に。</p>':'')+
      rule+'<small>地図をドラッグして移動、右ドラッグ・Q/Eで回転、ホイールで拡縮。Escで戻る、スペースで翌月。目標と所持金を押すと詳細を表示。</small>',true);break;
    case 'menu':show('menu','設定と保存','<p>'+(saveOK?'命令と月の進行を自動保存しています。':'ブラウザで自動保存を利用できません。')+'</p>'+
      btn('sound','音楽と効果音　'+(mute?'切':'入'),'wide')+btn('help','遊び方','wide')+btn('restart','章の初めに戻る','wide')+btn('title','表題へ戻る','wide'));break;
    case 'restart':show('restart','章の初めに戻りますか？','<p>今の章の進行は失われます。</p>'+btn('retry','この章をやり直す','wide hot'));break;
    case 'sound':mute=!mute;store('mute',mute);Sound.enable(!mute);action('menu');break;
    case 'warn':case 'army':case 'join':{
      const a=s.armies.find(a=>a.id===n);
      closeDialog();
      if(act==='join'){ui.to=a.k;fit(ui.key,a.k);updatePlan()}
      else if(act==='warn'){select(g.target(a));fit(a.k,g.target(a))}
      else select(a.k,true);
      break;
    }
    case 'base':{
      const a=stationed(ui.key);
      show('base',g.name(n),row('守備兵',number(s.g[n])+'人')+row('出発待ち',number(a.n)+'人')+extra(n)+btn('halt','出陣を取り消して再編','wide'));break;
    }
    case 'friends':case 'focus':closeDialog();select(g.town(act==='friends'?g.cities()[0]:n).key,true);break;
    case 'list':list();break;
    case 'targets':list(true);break;
    case 'to':closeDialog();ui.to=g.town(n).key;fit(ui.key,ui.to);updatePlan();break;
    case 'all':closeDialog();map.all();if(!memory&&ui.mode==='view')$('status').textContent='城名にカーソルで兵力表示　「拠点」で一覧';break;
    case 'north':map.angle=0;map.dirty=true;break;
    case 'left':case 'right':map.angle+=(act==='left'?-1:1)*Math.PI/8;map.dirty=true;break;
    case 'in':case 'out':map.zoom(map.z*(act==='in'?1.25:.8));break;
    case 'back':select(ui.key);break;
    case 'build':construction();break;
    case 'kind':construction(arg);break;
    case 'recruit':clearMode('draft');refresh();break;
    case 'draft':{
      const d=g.draft(here().town);
      if(g.recruit(here().town)){flash(ui.key);play('recruit');toast('募兵　＋'+number(d.n)+'人');select(ui.key);save()}
      break;
    }
    case 'attack':{
      const ids=g.cities().filter(i=>s.g[i]>1&&!stationed(g.town(i).key)).sort((i,j)=>g.f.dist(g.town(n),g.town(i))-g.f.dist(g.town(n),g.town(j)));
      if(!ids.length){toast('出陣できる城がありません');break}
      select(g.town(ids[0]).key);mobilize(g.town(n).key);break;
    }
    case 'march':mobilize();break;
    case 'halt':closeDialog();g.halt(stationed(ui.key));select(ui.key);save();break;
    case 'go':
      if(ui.plan&&g.march(ui.key,ui.to,ui.n)){
        play('march');toast('進路決定　「次の月へ」で出発');select(ui.key);save();
      }break;
    case 'turn':nextMonth();break;
    case 'foreign':foreign();break;
    case 'talk':talks(arg);break;
    case 'trade':case 'pact':case 'cancel':
      if(act==='trade')g.open(arg);else if(act==='pact')g.pact(arg);else g.cancel(arg);
      closeDialog();play('trade');toast(g.events.at(-1).msg);save();refresh();outcome();break;
  }
}
function nextMonth(){
  const watched=stationed(ui.key),dest=watched&&g.target(watched),old=ui.key;
  g.end();save();
  const news=g.events;
  const event=['loss','capture','danger','build','world'].map(type=>news.find(e=>e.type===type)).find(Boolean);
  const focus=watched?.h==='oda'?(g.s.armies.includes(watched)?watched.k:watched.n?dest:old):old;
  select(focus);
  if(watched?.h==='oda'){
    const [x,y]=map.pos(focus);
    if(x<340||x>innerWidth-100||y<175||y>innerHeight-105)map.focus(focus,map.z,75);
  }
  if(g.moves.length)map.anim={time:performance.now()};
  if(event){
    if(event.key!=null)flash(event.key,event.type==='loss');
    play(event.type==='capture'?'capture':event.type==='loss'?'loss':'turn');
    toast(news.slice().sort((a,b)=>Number(b===event)-Number(a===event)).slice(0,2).map(e=>e.msg).join('\n'),3200);
  }else{play('turn');toast(g.date+'　金と兵糧が届きました',1250)}
  outcome();
}


function clickLand(x,y,exact=false){
  const k=map.at(x,y,exact||ui.mode==='build');
  if(memory){if(k!=null)map.focus(k,Math.max(93,map.z));return}
  if(k==null)return;
  if(ui.mode==='build'){
    const t=g.f.tiles[k],kind=ui.kind;
    if(!ui.sites.includes(t)){toast('金枠の中から土地を選んでください');return}
    if(g.build(here().town,kind,k)){
      flash(k);play('build');toast(Era.facilities[kind][0]+' 完成　'+effect(t,kind));select(ui.key);save();
    }
  }else if(ui.mode==='march'){
    ui.to=k;updatePlan();
  }else select(k);
}
function hover(x,y){
  const k=map.at(x,y,ui.mode==='build'),t=g.f.tiles[k];
  if(ui.hover!==k){ui.hover=k;ui.plot=ui.mode==='view'?k:null;map.dirty=true}
  let msg='';
  if(t){
    if(t.town!=null&&map.z<30&&ui.mode!=='build')msg=Era.houses[g.s.owners[t.town]][0]+'　'+g.name(t.town)+'　'+number(g.s.g[t.town])+'人';
    else if(ui.mode==='build'&&ui.sites.includes(t))msg=Era.terrain[t.type]+'　'+effect(t,ui.kind);
    else if(ui.mode==='march'&&t.town!=null)msg=g.name(t.town)+'　'+number(g.s.g[t.town])+'人';
    else if(ui.mode==='view'&&t.town!=null)msg=Era.houses[g.s.owners[t.town]][0]+'　'+g.name(t.town)+'　'+number(g.s.g[t.town])+'人';
    else if(g.s.plots[k])msg=Era.facilities[g.s.plots[k]][0]+'　'+effect(t,g.s.plots[k]);
    else if(t.road||map.z>52)msg=Era.terrain[t.type]+(t.road?'　街道':'');
  }
  $('land').style.cursor=ui.mode==='build'||ui.mode==='march'?'crosshair':t?.town!=null||stationed(k)?'pointer':'grab';
  $('hint').hidden=!msg;$('hint').textContent=msg;
  $('hint').style.left=Math.max(0,Math.min(innerWidth-245,x+16))+'px';
  $('hint').style.top=Math.min(innerHeight-55,y+19)+'px';
}
$('land').onpointerdown=e=>{
  if(dialog||ui.title)return;
  drag={x:e.clientX,y:e.clientY,dist:0,rotate:e.button===2||e.shiftKey};
  tween=null;$('land').setPointerCapture(e.pointerId);$('hint').hidden=true;
};
$('land').onpointermove=e=>{
  if(drag){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.dist+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
    if(drag.rotate){map.angle+=dx*.008;map.dirty=true}
    else map.shift(dx,dy);
  }else hover(e.clientX,e.clientY);
};
$('land').onpointerup=e=>{
  if(drag&&!drag.rotate&&drag.dist<5)clickLand(e.clientX,e.clientY,e.altKey);
  drag=null;
};
$('land').onlostpointercapture=()=>drag=null;
$('land').onpointerleave=()=>{$('hint').hidden=true;ui.hover=ui.plot=null;map.dirty=true};
$('land').oncontextmenu=e=>e.preventDefault();
$('land').onwheel=e=>{
  e.preventDefault();tween=null;map.zoom(map.z*Math.exp(Math.max(-.35,Math.min(.35,-e.deltaY*.0019))),e.clientX,e.clientY);
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(b&&!b.disabled)action(b.dataset.act);
  else if(e.target===$('veil')&&dialog!=='outcome')closeDialog();
});
window.onkeydown=e=>{
  if(memory&&e.key==='Escape'){homeland();return}
  if(e.key==='Escape'){
    if(dialog){if(dialog!=='outcome')closeDialog()}
    else if(!ui.title)action(ui.mode==='view'?'menu':'back');
    return;
  }
  if(dialog||ui.title||e.ctrlKey||e.metaKey||e.altKey)return;
  const id={KeyQ:'left',KeyE:'right',Space:'turn',Equal:'in',Minus:'out'}[e.code];
  if(memory&&id==='turn')return;
  if(id){e.preventDefault();if(!e.repeat||id!=='turn')action(id)}
};
window.onresize=()=>{map.resize();if(ui.title&&g)cover()};
function tick(now){
  requestAnimationFrame(tick);
  if(tween){
    const t=Math.max(0,Math.min(1,(now-tween.time)/1850)),p=1-(1-t)**3;
    const home=g.town(0);
    map.x=home.x*(1-p)+tween.x*p;map.y=home.y*(1-p)+tween.y*p;map.z=68*(1-p)+tween.z*p;
    map.dirty=true;if(t===1)tween=null;
  }
  if(map.dirty&&map.land){
    map.draw(ui,now);
    $('compass').style.transform='rotate('+map.angle+'rad)';
  }
}
mute=!!read('mute');
requestAnimationFrame(()=>{title();requestAnimationFrame(tick)});

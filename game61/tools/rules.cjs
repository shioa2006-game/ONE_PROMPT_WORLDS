// 実行方法　node game61/tools/rules.cjs
// 仕様を知った状態でのロジック検査。画面、会話の進行、発見通知、保存先の検査は含めない。
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = ['magic.js','world.js','story.js']
  .map(file => fs.readFileSync(path.join(__dirname,'..',file),'utf8')).join('\n');
const {Magic,World,Story} = vm.runInNewContext(source+'\n;({Magic,World,Story})');

const powers = ['l','w','a'];
const seats = ['',...powers,...powers.flatMap(x => powers.map(y => x+y))];
const skies = ['','l','w','a','lw','la','wa','lwa'];
const effects = {'':'空っぽ',l:'灯り',w:'しずく',a:'そよ風',ll:'日輪',ww:'雨雲',aa:'つむじ風',lw:'虹',aw:'霧',al:'光の羽'};
const key = s => [...s].sort().join('');
const count = (s,k) => [...s].filter(x=>x===k).length;
for (const s of seats) {
  assert.equal(Magic.key(s),key(s));
  assert.equal(Magic.effect(s),effects[key(s)]);
  for (const el of powers) assert.equal(Magic.count(s)[el],count(s,el));
}
for (const [el,word] of Object.entries({l:'光',w:'水',a:'風'})) {
  assert.equal(Magic.translate('鐘',el,'add'),'鐘に'+word+'を一つ呼ぶ');
  assert.equal(Magic.translate('鐘',el,'sub'),'鐘から'+word+'を一つほどく');
  assert.equal(Magic.translate('鐘',el,'send','猫'),'鐘から猫へ、'+word+'を一つ渡す');
}

// 席の順序違いも含めて送り手と受け手を全組み合わせ。第三者の力は動かない。
const totals = {試行:0,成功:0,失敗:0,受け渡し成功:0};
for (const x of seats) for (const y of seats) for (const sky of skies)
  for (const el of powers) for (const verb of ['add','sub','send']) {
    const before = {x,y,z:'aw'}, field = {...before};
    const result = Magic.cast(field,'x',el,verb,'y',sky);
    const ok = {
      add:sky.includes(el) && x.length<2 && !x.includes(el),
      sub:x.includes(el), send:x.includes(el) && y.length<2
    }[verb];
    totals.試行++;
    assert.equal(result.ok,ok,JSON.stringify({x,y,el,verb,sky}));
    if (!ok) {
      assert.deepEqual(field,before);
      assert.ok(result.why && !result.why.includes('undefined'));
      totals.失敗++;
      continue;
    }
    totals.成功++;
    assert.equal(result.before,x);
    assert.equal(result.after,field.x);
    assert.equal(result.received,verb==='send'?field.y:undefined);
    assert.ok(seats.includes(field.x) && seats.includes(field.y));
    assert.equal(field.z,before.z);
    if (verb==='send') {
      assert.equal(key(x+y),key(field.x+field.y));
      totals.受け渡し成功++;
    }
    for (const k of powers) {
      assert.equal(count(field.x,k),count(x,k)+(k!==el?0:verb==='add'?1:-1));
      assert.equal(count(field.y,k),count(y,k)+(k===el && verb==='send'?1:0));
    }
  }
for (const args of [
  ['x','l','send','x'],['x','l','send'],['bad','l','add'],['x','l','bad'],
  ['x','','add'],['x','lw','add'],['x','a','send','bad']
]) {
  const field = {x:'a'};
  if (args[1]==='l') field.x='l';
  const before = {...field};
  assert.equal(Magic.cast(field,...args).ok,false);
  assert.deepEqual(field,before);
}
console.log('呪文',totals);

// 力や対象を一つだけ間違えた状態でも判定が通ってしまわないか、各課題の関係者を列挙。
const goals = [
  [['invite'],x=>x.includes('l')],
  [['bud'],x=>x==='lw'],
  [['stars'],x=>x==='l'],
  [['chime'],x=>x==='a'],
  [['rotor'],x=>x==='aa'],
  [['fruit'],x=>x==='aw'],
  [['calf'],x=>x==='al'],
  [['boat','beacon'],(x,y)=>x==='aa' && (y==='lw'||y==='ll')],
  [['glass','span'],(x,y)=>({lw:'aw',ll:'aa'})[x]===y],
  [['silk','fog'],(x,y)=>!x.includes('l') && (y==='aw'||y==='ww')],
  [['lock'],x=>x==='aa'||x==='ll'],
  [['mother','harp','echo'],(x,y,z)=>y==='aw' && ({lw:'al',al:'lw'})[x]===z],
  [['reply'],x=>x.length===2]
];
assert.equal(goals.length,Story.steps.length);
let checks=0;
goals.forEach(([targets,expected],i)=>{
  const [place,,,,pass] = Story.steps[i];
  const field = World.initial().field;
  assert.ok(World.open(i).includes(place));
  for (const id of targets) assert.ok(World.places[place].slice(3).includes(id));
  function visit(n) {
    if (n<targets.length) {
      for (const s of seats) {
        field[targets[n]]=s;
        visit(n+1);
      }
    } else {
      const mix = targets.map(id=>key(field[id]));
      assert.equal(pass(field),expected(...mix),[i,place,...mix].join('/'));
      checks++;
    }
  }
  visit(0);
});
console.log('課題判定',checks,'通り');

// 入力列は正解・別解を既知とし、各地の初回授業を受けた想定で力を一つずつ操作する。
function play(alt) {
  const state = World.initial(), found = new Set();
  const go = place => {
    assert.ok(World.open(state.step).includes(place),place);
    state.place=place;
  };
  const cast = (src,el,verb,dest) => {
    const [,,sky,...actors]=World.places[state.place];
    assert.ok(actors.includes(src) && (!dest || actors.includes(dest)));
    const result=Magic.cast(state.field,src,el,verb,dest,sky);
    assert.ok(result.ok,[state.step,state.place,src,el,verb,dest,result.why].join('/'));
    for (const [id,k] of World.stamps) {
      if ([src,dest].includes(id) && key(state.field[id])===k) found.add(id);
    }
  };
  const add=(x,k)=>cast(x,k,'add'), sub=(x,k)=>cast(x,k,'sub');
  const send=(x,k,y)=>cast(x,k,'send',y);
  const pass = () => {
    const [place,,,,test] = Story.steps[state.step];
    assert.equal(state.place,place);
    assert.ok(test(state.field),place+' 課題 '+state.step);
    state.step++;
  };
  add('light','l'); add('invite','l'); pass();
  if (alt) go('garden');
  go('class');
  add('bud',alt?'l':'w'); add('bud',alt?'w':'l'); pass();
  if (alt) { sub('stars','l'); add('stars','l'); }
  sub('stars','w'); pass();
  go('mill');
  sub('chime','w'); add('chime','a'); pass();
  send('chime','a','rotor'); pass();
  assert.ok(!World.open(state.step).includes('pier'));
  if (alt) {
    add('friend','l'); add('friend','a');
    go('gate');
    add('light','w'); add('chest','a'); add('invite','a'); send('invite','a','chest');
    go('class');
    add('tutor','a'); add('tutor','w'); add('pip','l'); send('stars','l','pip');
  }
  go('garden');
  if (alt) { add('spring','w'); send('decanter','w','spring'); }
  sub('fruit','l'); add('fruit','a'); add('fruit','w'); pass();
  go('pier');
  send('calf','w','beacon'); sub('calf','w'); add('calf','l'); add('calf','a'); pass();
  sub('boat','w'); add('boat','a');
  if (alt) sub('beacon','w');
  add('beacon','l'); send('calf','a','boat');
  if (alt) send('calf','l','beacon');
  pass();
  go('ruins');
  sub('glass','w');
  if (alt) {
    assert.equal(state.field.pip,'ll');
    sub('gem','l'); sub('gem','l'); sub('glass','w');
    send('pip','l','gem'); add('gem','a'); send('gem','l','glass');
    send('pip','l','glass'); add('span','a'); send('gem','a','span');
  } else {
    send('gem','l','glass'); add('span','a'); add('span','w');
  }
  pass();
  go('storm');
  sub('silk','l'); sub('silk','l');
  if (alt) {
    send('fog','a','silk'); add('silk','w'); send('silk','w','fog');
    add('pip','w'); send('pip','w','fog');
  }
  else add('fog','w');
  pass();
  if (alt) {
    sub('lock','a'); add('lock','l'); add('silk','l'); send('silk','l','lock');
  } else send('fog','a','lock');
  pass();
  if (alt) { go('garden'); add('pip','w'); add('pip','l'); }
  go('heart');
  if (alt) sub('pip','w');
  send('mother','l','pip');
  if (alt) { send('echo','a','mother'); send('harp','w','echo'); }
  else send('harp','w','mother');
  send('echo','a','harp'); send('pip','l','echo'); pass();
  go('festival');
  const endings=new Set();
  for (const k of Object.keys(effects).filter(k=>k.length===2)) {
    const save=JSON.stringify(state);
    add('reply',k[0]);
    if (k[0]===k[1]) { add('mate',k[1]); send('mate',k[1],'reply'); }
    else add('reply',k[1]);
    pass();
    assert.equal(state.step,Story.steps.length);
    const line=Story.finish(Magic.key(state.field.reply))[0][1];
    assert.ok(line && !line.includes('undefined'));
    endings.add(line);
    Object.assign(state,JSON.parse(save));
  }
  assert.equal(endings.size,6);
  if (alt) assert.equal(found.size,World.stamps.length);
  console.log(alt?'寄り道・別解':'基本経路', '切手条件',found.size,'種類、結びの手紙',endings.size,'種類');
}
play(false);
play(true);

// 寄り道で覚える交換は、相手の左の席と、自分で選んだ力の位置のみが入れ替わる。
let trade=0, rejected=0;
for(const x of seats) for(const y of seats) for(const el of powers) for(const sky of skies){
  const s={x,y,z:'la'}, answer=Magic.cast(s,'x',el,'swap','y',sky);
  const ok=x.includes(el)&&!!y&&y[0]!==el;
  assert.equal(answer.ok,ok);
  if(ok){
    trade++;
    assert.equal(s.x,x.replace(el,y[0]));
    assert.equal(s.y,el+y.slice(1));
    assert.equal(key(x+y),key(s.x+s.y));
    assert.equal(Magic.translate('猫',el,'swap','先生',y),'猫の'+Magic.words[el][1]+'と先生の'+Magic.words[y[0]][1]+'を交換する');
  }else{
    rejected++;
    assert.deepEqual(s,{x,y,z:'la'});
  }
}
console.log('交換',trade,'成立、',rejected,'不成立');

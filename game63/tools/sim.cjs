// 内部回帰テスト。実行例 node game63/tools/sim.cjs
// 作者が解法を知った状態で本体の関数を直接呼ぶ。ブラウザ操作・実時間・描画の検証は別途行う。
'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const assert = require('node:assert/strict');
const files = ['magic','places','story','secrets','combat','engine','club'];
const source = files.map(id => readFileSync(join(__dirname, '..', id+'.js'), 'utf8')).join('\n');
const noop = () => {};
runInNewContext(source + '\n(' + verify.toString() + ')();', {
  console,assert,pulse:noop,splash:noop,audioFX:noop,localStorage:{getItem:()=>null,setItem:noop}
}, { filename:'game63-simulated.js' });

function verify() {
  const eq = (x,y,msg) => assert.equal(JSON.stringify(x),JSON.stringify(y),msg);
  const words = str => str.split(' ').filter(Boolean);
  const ids = list => list.map(o=>o.id).sort().join(' ');
  const matched = (list,...where) => Tide.select(list,{all:true,where});
  function finishText(){while(g.talk.length)next()}
  function restoreState(snapshot){
    g=clone(snapshot);resetChoice(false);mode='do';multi=negative=false;focus='';overlay='';
  }
  // 実装済みの入力関数で選択と組み立てを行う。@ は条件、空白区切りの名前は複数指名。
  function prepare(target,effect){
    g.spell=initialSpell();mode='do';multi=negative=false;
    const list=words(target.replace(/^@/,''));
    const verbs=words(effect);
    for(const token of verbs)assert(g.lex.includes(token),'未習得 '+token);
    if(target.startsWith('@')){
      assert(g.lex.includes('all'));
      inputWord('all');
      for(const key of list){
        if(key.startsWith('!')){assert(g.lex.includes('except')); inputWord('except')}
        const token=key.replace(/^!/,'');assert(g.lex.includes(token));inputWord(token);
      }
      eq(g.spell.where,list);mode='do';
    }else{
      multi=list.length>1;
      list.forEach(choose);eq(g.spell.ids,list);multi=false;
    }
    verbs.forEach(inputWord);eq(g.spell.do,verbs);
    assert(Tide.select(scene(),g.spell).hits.length,'宛先なし '+target+' / '+g.loc);
  }
  function send(target,effect){prepare(target,effect);cast();finishText()}
  function go(place){travel(place);finishText();assert.equal(g.loc,place)}
  function validateLanguage(){
    const items=[...crew,...Object.keys(Places).flatMap(natives)];
    const examples=[...new Map(items.map(o=>[o.tags,o])).values()];
    const sequences=[];
    function add(chain){
      if(chain.length)sequences.push(chain);
      if(chain.length===3)return;
      for(const token of Tide.actions)if(!chain.includes(token))add([...chain,token]);
    }
    add([]);
    // 1〜3語（重複なし）を全順列で適用。語の順序・分割詠唱・入力不変・排他的な性質を確認。
    for(const o of examples){
      const base=Tide.init(o);
      for(const sequence of sequences){
        const before=JSON.stringify(base),result=Tide.apply(o,base,sequence);
        let s=base;
        for(const [n,word] of sequence.entries()){
          s=Tide.apply(o,s,[word]).s;
          eq(s,result.steps[n].s);
          if(word==='clear')eq(s,Tide.init(o));
          if(word==='heal')assert(s.heal&&!s.broken);
          assert(!(s.small&&s.big)&&!(s.fire&&(s.rain||s.cold))&&!(s.fog&&(s.fire||s.rain||s.cold)));
        }
        eq(result.s,s);eq(result.fx,Tide.fields(s));assert.equal(JSON.stringify(base),before);
      }
    }
    const effects={rainbow:'rain light',crystal:'rain cold',fog:'fire rain',star:'air light',meteor:'big air',
      song:'voice light',spring:'rain heal',sun:'fire light',winter:'air cold',balloon:'big air',lull:'small voice',aurora:'rain cold light air'};
    eq(Object.keys(effects).sort(),Object.keys(Tide.signs).sort());
    for(const [key,recipe] of Object.entries(effects)){
      const o={tags:key==='balloon'?'thing':'stone'};
      for(const chain of [words(recipe),words(recipe).reverse()])assert(Tide.apply(o,Tide.init(o),chain).fx.includes(key),key);
    }
    assert(Tide.apply({}, {}, ['cold','fire']).s.fog);
    assert(Tide.apply({}, {}, ['cold','fire','rain']).s.rain);
    assert(Tide.apply({}, {}, ['rain','fire','cold']).s.cold);
    const dataset=natives('class').map(o=>({...o,s:Tide.init(o)}));
    const test=conditions=>ids(matched(dataset,...words(conditions)).hits);
    assert.equal(test('stone small red'),'red1 red2');
    assert.equal(test('red stone !small'),'red');
    assert.equal(test('stone !red'),'blue');
    assert.equal(test('stone red !red'),'');
    assert(matched(dataset,'stone','life').missing.includes('命'));
    assert.equal(ids(Tide.select(dataset,{all:false,ids:['red1','blue']}).hits),'blue red1');
    const sample={all:true,where:['stone','!small'],do:['voice','air']};
    const tr=Tide.translate(dataset,sample);
    assert(tr.includes('鉱石')||tr.includes('石の'));assert(tr.includes('以外'));assert(tr.includes('声')&&tr.includes('浮かせ'));
    assert(Tide.translate(dataset,sample,true).includes('？？？'));
    console.log('潮語', Tide.actions.length,'変化語',sequences.length,'順列 ×',examples.length,'初期状態 =',sequences.length*examples.length,'通り。現象',Object.keys(effects).length,'種、指名・条件・否定・翻訳 OK');
  }
  const snapshots={},records=[];
  function playChapter(complex) {
    start(true);
    let chants=0,turns=0;
    function spell(...args){send(...args);chants++}
    while(!done()){
      finishText();
      const [place,name,,,,,,key]=act();
      if(place!==g.loc)go(place);
      if(Monsters[key]){
        if(!complex)snapshots[key]=clone(g);
        beginBattle(key);
        const result=resolve(complex?'工夫':key==='boss'?'光と浮遊':'指名');
        assert.equal(result.win,true,key+': '+result.log);
        turns+=result.rounds;
        records.push({経路:complex?'工夫':'指名',敵:key,手数:result.rounds,残HP:result.hp,残MP:result.mp});
        if(!complex&&key==='wolf')snapshots.moth=clone(g);
      }else switch(g.step){
        case 0:spell('case','light');break;
        case 1:spell('case','air');break;
        case 2:
          if(complex)spell('@stone red small','air');
          else{
            spell('red1','air');assert(!progress().ok&&progress().msg.includes('1 / 2'));
            spell('red2','air');
          } break;
        case 3:spell('book','big air');break;
        case 4:spell('pot','rain fire');break;
        case 5:spell('whale','light rain');break;
        case 8:spell('gear',complex?'rain small':'rain air');break;
        case 9:choose('girl');converse();finishText();break;
        case 11:spell(complex?'red':'lamp','light cold');break;
        case 12:assert(unknown());spell('mirror','voice');assert(!unknown());break;
        case 13:spell('whale','voice');break;
        case 14:spell('book','heal voice');break;
        case 15:
          if(complex)spell('@friend','air light');
          else for(const id of ['finn','mina','lev'])spell(id,'light air');
          break;
        case 17:{
          const id=complex?'gate':'blue';
          spell(id,complex?'rain cold air':'rain cold');
          assert(!progress().ok);spell(id,complex?'light':'air light');
          assert(find('finn').s.air);break;
        }
        case 18:spell('boat','heal big air');break;
        case 20:
          if(complex)spell('@thing red','small air');
          else for(const id of ['anchor1','anchor2'])spell(id,'small air');
          spell('boss','voice light');break;
        case 21:spell('bell',complex?'heal voice rain':'heal voice');break;
        default:assert.fail('未対応の節 '+name);
      }
      assert(progress().ok,name+' '+progress().msg);
      advance();
    }
    finishText();
    assert.equal(overlay,'end');
    assert.equal(g.quests.length,0,'報酬比較のため寄り道は行わない');
    console.log(complex?'条件・別解':'個別指名', '探索詠唱',chants,'戦闘手数',turns,'終幕 Lv',level(),'経験',g.xp,'装備',g.wand,g.charm);
    return clone(g);
  }
  // 方針が払えない消費MPなら杖打ち。道具使用・再戦稼ぎなし。
  // 杖=ミーナ＋杖のみ。盾=予告12以上はレヴ＋杖。指名=単体を一体ずつ弱点で攻撃。
  function action(style) {
    const b=g.battle,key=b.key,target=enemies()[0].id;
    const use=(who,what)=>{prepare(who,what);if(cost(g.spell)>b.mp)turn([],true);else cast()};
    b.mode=style==='盾'&&intention()[1]>=12?'lev':'mina';
    if(style.startsWith('全員:'))return use('@foe',style.slice(3));
    if(style==='杖'||style==='盾')return turn([],true);
    if(style==='光と浮遊')return use(target,'light air');
    if(style==='炎')return use('@foe','fire');
    if(style==='天降石'&&find('rock'))return use('rock','big air');
    if(style==='指名')return use(target,g.lex.includes(fight()[7])?fight()[7]:'light');
    if(style==='全体')return use('@foe',g.lex.includes(fight()[7])?fight()[7]:'light');
    if(key==='boss'){
      if(!b.loose)return use('@thing red','small air');
      if(b.turn===2)b.mode='lev';
      return use(target,'light air cold');
    }
    if(key==='slime')return use('@foe','small voice');
    if(key==='crab')return use('rock','big air');
    return use('@foe','light fire');
  }
  function resolve(style){
    const b=g.battle;let trace=[];
    while(g.battle&&b.hp>0){
      const prior=b.turn;action(style);
      assert.equal(b.turn,prior+1,style+' '+b.key+' '+g.note);assert(b.turn<60);
      assert(b.mp>=0&&b.hp>=0);trace.push(b.log.join(' ／ '));
    }
    // 勝利画面を閉じた状態に合わせる（表示層は読み込んでいない）。
    if(!g.battle)delete g.report;
    finishText();
    return {win:!g.battle,rounds:b.turn-1,hp:b.hp,mp:b.mp,log:trace.join('\n')};
  }
  function simulation(key,style,base=snapshots[key]){
    restoreState(base);g.loc=Monsters[key][1];
    assert(g.lex.includes('foe'));beginBattle(key);return resolve(style);
  }
  function comparison(end){
    const report=[],format=r=>(r.win?'勝':'敗')+r.rounds+' / '+r.hp;
    for(const key of ['dummy','crab','wolf','moth','slime','boss']){
      restoreState(snapshots[key]);
      const row={敵:key,Lv:level(),経験:g.xp,杖名:Gear[g.wand][0], ...stats()};
      for(const style of ['杖','盾','炎','指名','全体','天降石','工夫','全員:light air']){
        if(key==='boss'&&style==='天降石'){row[style]='岩なし';continue}
        row[style]=format(simulation(key,style));
      }
      row['終幕後の杖']=format(simulation(key,'杖',end));report.push(row);
    }
    console.table(records);console.log('各欄は勝敗＋手数 / 残HP。終幕後の杖だけは本筋クリア直後で再戦。他は各初戦の経験値と自動装備。');console.table(report);
    console.log('封蝋への工夫の内訳\n'+simulation('boss','工夫').log);
    const gearRows=[];
    for(const wand of ['birch','tide','moon']){
      const save={...snapshots.boss,wand};
      const results=['杖','全体','光と浮遊','工夫'].map(style=>format(simulation('boss',style,save)));
      const wolves=wand==='moon'?'未入手':format(simulation('wolf','全員:light fire',{...snapshots.wolf,wand}));
      gearRows.push({杖名:Gear[wand][0],杖:results[0],光:results[1],光と浮遊:results[2],工夫:results[3],氷狼に光炎:wolves});
    }
    console.log('封蝋戦および氷狼戦の開始時点で杖だけ変更');console.table(gearRows);
    // 初戦時点で覚えた変化語から1〜2語を固定。全戦で同じ呪文を敵全体に使う。
    const initial=snapshots.dummy.lex.filter(k=>Tide.actions.includes(k));
    const tests=initial.flatMap(k=>[[k],...initial.filter(x=>x!==k).map(x=>[k,x])]);
    const wins=[];
    for(const test of tests){
      const results=Object.keys(snapshots).map(k=>simulation(k,'全員:'+test.join(' ')));
      if(results.every(r=>r.win))wins.push(Tide.kana(test)+'('+results.map(r=>r.rounds).join(',')+')');
    }
    console.log('全戦で同じ1〜2語だけ・攻撃対象は敵全体・毎回ミーナ。消費MP不足時だけ杖打ち。');
    console.log('勝ち抜け',wins.length,'/',tests.length,'通り。手数の順序',Object.keys(snapshots).join(' '), wins);
  }
  function regress(end){
    restoreState(end);go('class');
    send('blue','rain cold');assert(g.lex.includes('except'));
    send('@stone !red','air');assert(find('blue').s.air);
    assert(!progress());restore(true);assert(!find('blue').s.air);assert(find('blue').s.cold);
    send('red','small');send('@stone red small','air');
    assert.equal(ids(matched(scene(),'stone','red','air').hits),'red red1 red2');
    send('red','big');assert.equal(ids(matched(scene(),'stone','red','small').hits),'red1 red2');
    go('gate');go('class');assert(find('red').s.air);
    restore(false);assert(!find('red').s.air);assert(find('red').s.big);
    let before=JSON.stringify(g.world);
    g.spell={ids:[],all:true,where:['stone','life'],do:['air']};cast();assert.equal(JSON.stringify(g.world),before);
    assert(g.note.includes('ゼロ'));
    // 条件から外れる前の全員に届くか。履歴を再利用しても新しい候補で再判定するか。
    send('@stone small','big');assert.equal(matched(scene(),'stone','small').hits.length,0);
    reuse(0);cast();assert(g.note.includes('ゼロ'));
    // 同一の対象を通常時と戦闘で変化させ、敵の耐性、無効な指示、MPと道具の復帰も確認。
    restoreState(snapshots.wolf);
    send('finn','light air');const expected=clone(find('finn').s);
    beginBattle('wolf');assert(!find('finn').s.air);
    send('finn','light air');eq(find('finn').s,expected);
    send('@foe','cold');assert(g.battle.log.some(x=>x.includes('耐性')));
    const b=g.battle; b.mp=0;const round=b.turn;
    prepare('@foe','fire');cast();assert.equal(b.turn,round);assert(g.note.includes('足りない'));
    turn([],true);assert.equal(b.mp,6);
    g.tea--;g.ink--;withdraw(true);eq([g.tea,g.ink],b.bag);assert.equal(g.battle.turn,1);
    assert.equal(g.battle.hp,stats().hp);withdraw();eq(find('finn').s,expected);
    restoreState(snapshots.wolf);beginBattle('wolf');g.battle.mode='lev';
    send('@friend','air');assert.equal(g.battle.hp,stats().hp);
    turn([],true);g.battle.mode='mina';turn([],true);
    assert(g.battle.log.includes('浮いて回避！'));assert.equal(g.battle.hp,stats().hp);
    restoreState(snapshots.boss);beginBattle('boss');
    send('@thing red','small air');const hp=enemies()[0].hp;
    send('@thing red','small air');
    assert.equal(hp-enemies()[0].hp,level()+3,'鎖の大ダメージは一回だけ');
    const loss=simulation('boss','杖');assert(!loss.win);withdraw(true);assert(resolve('工夫').win);
    const victoryXP=g.xp;beginBattle('boss');assert(resolve('工夫').win);assert.equal(g.xp-victoryXP,6);
    assert(simulation('slime','全体').win);const xp=g.xp;
    const peace=simulation('slime','工夫');assert(peace.log.includes('子守歌'));assert.equal(g.xp,xp);
    console.log('状態保持、選び直し、MP不足、戦闘の復帰、浮遊回避、鎖、再戦、和平の報酬 OK');
  }
  function afterSchool(end){
    restoreState(end);
    // 本筋では拾わなかったものを、放課後だけで揃えられるか。
    const visits={
      gate:['lamp light rain','cat voice light'],
      class:['blue rain cold','book voice'],
      dorm:['bread big fire','cup air cold'],
      arena:['chest big air','rock big air'],
      town:['boat heal rain','shell small voice'],
      wood:['tree big heal','rock air small'],
      tower:['chest light fire'],
      cave:['shell cold voice'],
      ruin:['bell light air voice']
    };
    for(const [loc,entries] of Object.entries(visits)){
      go(loc);
      for(const text of entries){
        const [id,...effect]=words(text);
        send(id,effect.join(' '));
      }
      if(loc==='wood'){beginBattle('moth');assert(resolve('工夫').win)}
    }
    eq([...g.quests].sort(),Object.keys(Secrets).sort());eq([...g.found].sort(),Object.keys(Tide.signs).sort());
    eq([...g.lex].sort(),Object.keys(Tide.lex).sort());eq([...g.inventory].sort(),Object.keys(Gear).sort());
    const xp=g.xp;send('bell','light air voice');assert.equal(g.xp,xp);
    assert.equal(level(),12);
    console.log('放課後に寄り道',g.quests.length,'現象',g.found.length,'語彙',g.lex.length,'装備',g.inventory.length,'Lv',level(),'経験',g.xp);
    const base=stats();g.charm='brooch';assert.equal(stats().hp,base.hp+15);
    g.charm='feather';assert.equal(stats().mp,base.mp+9);
    go('ruin');g.charm='scarf';g.wand='pearl';beginBattle('boss');send('enemy0','light');
    assert.equal(g.battle.mp,stats().mp);assert.equal(g.battle.hp,stats().hp-10);
    const state=clone(g);save();start(false);eq(g,state,'戦闘中のメモリ上のセーブ復帰');
    console.log('装備効果・メモリ上のセーブ復帰 OK');
  }
  validateLanguage();
  const endingState=playChapter(false);playChapter(true);
  comparison(endingState);regress(endingState);afterSchool(endingState);
}

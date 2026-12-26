/* 一声の対象を先に確定。進行判定も、次の一手の照合もこの世界を使う。 */
(function (root) {
  'use strict';
  const W = root.World, L = root.Lang, get = W.get;
  const copy = value => JSON.parse(JSON.stringify(value));
  const names = { giant:'ボータム', me:'きみ', kid:'男の子', girl:'女の子', granny:'おばあさん',
    rockA:'奥の岩', rock:'岩', cloud:'雲', sheep:'羊', lantern:'石灯籠', moon:'月' };
  const stages = [null, {
    name:'大岩の向こう', bg:'morning', goal:'岩の向こうへ進もう', n:5,
    intro:'朝の谷で、男の子が山に向かって呼びかけた。', demo:[['kid','bo tam'],['kid','gat ra tio']],
    prompt:'男の子の三つの札をまねて、角笛をふこう。', example:'gat ra tio',
    clue:'岩を浮かせたとき、男の子が最初に言ったのは「ガト」。',
    shape:'お手本の「ならべる」で三枚を机に写せるよ。右の角笛でふこう。',
    why:'ガトで岩を選んで、ティオで空へ。奥の岩はもう浮いているよ。同じ言葉をほかの岩にも使えるんだ。',
    after:'「聞こえた！」山のひとが、きみにも笑いかけた。'
  }, {
    name:'羊と雲', bg:'meadow', goal:'羊の向こうへ進もう', n:6,
    intro:'羊が一匹、道のまんなか。女の子がひとこと、山のひとにたずねた。', demo:[['girl','mur']],
    prompt:'「ムル」だけでふこう。ラがないと、指さして教えてくれるよ。', example:'mur ra tio',
    clue:'羊と雲が一緒に指されたね。女の子が言った一枚を、岩の代わりに使ってみよう。',
    shape:'お手本をならべて、文の「ガト」を押してから「ムル」を押すと、頭の一枚だけ替えられるよ。',
    why:'ムルは羊と雲。ラ ティオを残せば岩のときと同じように浮くよ。雲はもう空にいるね。',
    after:'「空に羊が二匹！」女の子は笑って、坂の下へ駆けていった。'
  }, {
    name:'坂の下の座ぶとん', bg:'hill', goal:'地面の岩をふわふわにしよう', n:6, demo:[],
    intro:'「ここで休みたいなあ」女の子が、羊の毛をひとつまみ、岩の上にのせた。',
    prompt:'羊と雲にあって、岩にはないもの。今度は岩に贈ってみよう。', example:'gat ra mur',
    clue:'ガトとムルを一枚ずつ、ラを入れずにふいてみよう。岩を指すのはどっち？',
    shape:'ラの前は座りたい岩。後ろに、さっき羊と雲を指した言葉を置いたら？',
    why:'ガトで岩を選び、ムルで羊や雲のふわふわを贈る。指すのに使った札を、願いにも使えるよ。',
    after:'ぽふん。羊も思わず見比べる。坂の先には、夕焼けに染まる森。'
  }, {
    name:'夕暮れの道標', bg:'dusk', goal:'空の雲を光らせて、旗を照らそう', n:7,
    intro:'森の入り口で、あの子が石灯籠に灯をともす。「向こうの旗まで見えるかな？」', demo:[['kid','gat ra luk']],
    prompt:'石灯籠からは遠すぎる。空の雲に、同じ灯をともせたら……。', example:'tio ra luk',
    clue:'岩や羊を空へ運んだ札を、一枚でふいてみて。いま空にいるのは？',
    shape:'石灯籠をともしたお手本の後ろ二枚を残そう。頭だけを、空を指す札に。',
    why:'ティオで空にいる雲を選び、ルカで光を贈る。高いところからの光は、遠くまで届くよ。',
    after:'旗の先まで金色だ。「今度は、空のもっと向こうを見よう」'
  }, {
    name:'星見の合図', bg:'stars', goal:'石灯籠と雲の灯りを消そう', n:8, demo:[['kid','gat ra nu luk']],
    intro:'「星を数えるなら、こうするんだ」男の子は一枚、札を足した。',
    prompt:'石灯籠のほうを見て。灯りが消えたとき、ルカの前に何があった？', example:'tio ra nu luk',
    clue:'さっきの「ラ ルカ」と、いまの「ラ ヌ ルカ」。増えた札が、すぐ後ろを反対にしたよ。',
    shape:'空の雲を指す札のあとに、男の子と同じ三枚を続けよう。',
    why:'ティオで空を選び、ヌ ルカで灯りを消すよ。ルカ ラ ヌ ルカなら、光っているものをまとめて消せる。',
    after:'一つ、二つ。角笛の形に星がならぶ。森の奥で寝返りの音がした。'
  }, {
    name:'枕まで届く光', bg:'night', goal:'道を照らして、枕は暗いままに', n:8, demo:[['granny','luk ra nu luk']],
    intro:'「まぶしくて、ちっとも眠れやしないよ」森のおばあさんが、月と灯籠を見上げた。',
    prompt:'足もとの石を全部照らしたい。枕まで光が届くと、また起きてしまうよ。', example:'mur ra luk',
    clue:'空からだと広すぎる。ガトが指すのは岩だけかな？　道の真ん中で、ふわふわの背中が揺れているよ。',
    shape:'ラの前は羊と雲を指した札。右には、夕暮れに灯りをともした一枚を。',
    why:'ムルで羊を選び、ルカで光らせる。地上の羊なら両端の石まで届いて、遠い枕には届かないよ。誰がどこにいるかも大切なんだ。',
    after:'寝息が、すう、すう。ボータムも息をひそめる。ふたりの小さな夜道ができた。'
  }];
  const words = stage => Object.keys(L.WORDS).slice(0, stages[stage].n);
  function setup(stage, carry) {
    if (stage === 5 && carry) return {...copy(carry),stage};
    const w = { stage, exitX:1215, ents:[] };
    const add = (id,x,y=494,o) => {
      const e = W.make(id,id==='rockA'?'rock':id,x,y,o);
      w.ents.push(e);
      return e;
    };
    add('giant',640,420);
    add('me', stage===6?298:190);
    switch (stage) {
      case 1:
        add('kid',494,482); add('rockA',1028,472,{sy:175});
        add('rock',757,499,{road:true, ghost:true,sy:215}); break;
      case 2:
        add('girl',469,488); add('cloud',1040,470,{sy:171});
        add('sheep',843,499,{road:true,sy:210}); break;
      case 3:
        add('sheep',387,475); add('rock',756,501); add('girl',927,494); break;
      case 4: case 5:
        add('kid',530,491); add('lantern',365,486).a.light = stage===5;
        add('cloud',945,477,{sy:152}).a.light = stage===5; break;
      case 6:
        w.dark=[420,800]; add('moon',250,475,{sy:162});
        add('rock',520,464); add('sheep',650,490); add('lantern',925,470); add('granny',1015,474); break;
    }
    return w;
  }
  function pillow(w) {
    const g=get(w,'granny');
    return !!g && W.lit(w,g.x,g.y-20,-10);
  }
  function won(w) {
    const e = id => get(w,id);
    switch(w.stage) {
      case 1: return !e('rock').ghost && W.reach(w)>=w.exitX;
      case 2: return W.reach(w)>=w.exitX;
      case 3: return e('rock').a.fluffy && !e('rock').a.sky;
      case 4: return e('cloud').a.light && e('cloud').a.sky && W.lit(w,1060,494,0);
      case 5: return !e('cloud').a.light && !e('lantern').a.light;
      case 6: return !pillow(w) && W.reach(w)>=w.exitX;
    }
  }
  function execute(w,tokens,speaker='me') {
    const r=W.resolve(w,tokens,speaker,L);
    const targets=r.targets.map(e=>{
      if (r.kind!=='act') return {id:e.id,before:W.snap(e),after:W.snap(e),did:[],changed:false,cant:false};
      // 背中に荷のある間は、山のひとは離れたり眠ったりできない。
      const valid=r.parse.pred.filter(p=>e.sp!=='giant'||!(p.neg?['big','living']:['sky','mine']).includes(p.attr));
      const c=W.apply(w,e,valid,speaker);
      c.cant ||= valid.length!==r.parse.pred.length;
      return c;
    });
    return {stage:w.stage,speaker,tokens:[...tokens],kind:r.kind,targets};
  }
  function turn(w,tokens) {
    const first=execute(w,tokens), events=[first];
    if (w.stage===6 && pillow(w) && !get(w,'granny').a.stone) {
      const granny=get(w,'granny');
      granny.a.living=true;
      events.push(execute(w,['luk','ra','nu','luk'],'granny'));
      granny.a.living=false;
    }
    return events;
  }
  const effect = {sky:['浮いた','降りた'],living:['目覚めた','眠った'],stone:['かたくなった','硬さがとれた'],
    fluffy:['ふわふわになった','毛がとれた'],big:['大きくなった','小さくなった'],light:['光った','消灯した']};
  const describe = c => c.did.map(p=>effect[p.attr][+p.neg]).join(' → ') || (c.cant?'動けない':'そのまま');
  function report(e) {
    const ns=arr=>arr.map(c=>names[c.id]).join('・');
    const cs=e.targets, changed=cs.filter(c=>c.changed);
    switch(e.kind){
      case 'twice': return 'ラが二つ。ボータムの目もくるくる。ラは一文に一つだよ。';
      case 'dangling':return 'ヌのすぐ後ろに、反対にしたい札を置いてね。';
      case 'raOnly':case 'noPred':return 'ラの後ろが空だよ。指さしなら、ラを外してふこう。';
      case 'none':return 'きょろきょろ。いま、その条件に合うものはいないよ。ラの前を一枚ずつ調べてみよう。';
      case 'look':return ns(cs)+'を指したよ。';
      case 'act': {
        if(!changed.length) return cs.some(c=>c.cant)?'ボータムがふんばった。今はそこを動けないみたい。':'こくり。もう、そのとおりだよ。';
        if(e.speaker==='granny') return ns(changed)+'の灯りを消した。';
        if(changed.length>2) return cs.length+'つに届いて、'+changed.length+'つが変わったよ。';
        if(changed.every(c=>c.did.length===1&&c.did[0].attr==='light'&&c.did[0].neg))return ns(changed)+'の灯りが消えた。';
        const text=changed.map(c=>names[c.id]+'が'+describe(c)).join('。')+'。';
        return text+(cs.length>changed.length?'ほかはそのまま。':'');
      }
      default:return '札を置いてみよう。';
    }
  }
  function after(w) {
    if(w.stage===2&&!get(w,'sheep').a.sky) return '羊の向こうに道が続いている。「わたしも！」と女の子がついてきた。';
    if(w.stage===6&&(!get(w,'sheep').a.light||get(w,'granny').a.living)) return '森の向こうまで道が見える。そっと、音を立てないように歩こう。';
    return stages[w.stage].after;
  }
  function status(w) {
    if(won(w)) return after(w);
    const me=get(w,'me');
    if([1,2,6].includes(w.stage) && ((!W.canWalk(me)&&!me.a.sky)||!me.a.living))
      return 'きみの足も動かないみたい。一手戻すか、場面をやり直せるよ。';
    if(w.stage===3 && get(w,'rock').a.sky) return '岩が浮いているよ。座れるように、浮かべる前へ戻ろう。';
    if(w.stage===5) return ['lantern','cloud'].filter(id=>get(w,id).a.light).map(id=>names[id]).join('と')+'がまだ光っているよ。';
    if(w.stage===6) return pillow(w)?'枕まで光が届いているよ。':'暗い石が残っているよ。地面の光の端を見よう。';
    return stages[w.stage].prompt;
  }
  function advice(w) {
    if(won(w)) return {done:true,why:after(w)};
    const s=stages[w.stage];
    const list=[s.example];
    if(w.stage===5) list.push('luk ra nu luk');
    if(w.stage===6) list.push('mur nu tio ra luk','mur tam ra luk');
    for(const str of list) {
      const trial=copy(w), tokens=str.split(' ');
      turn(trial,tokens);
      const target=get(w,'sheep');
      if(won(trial)) return {tokens,why:w.stage===6&&(!target.a.fluffy||target.a.sky||target.size!==0)?
        '今いる仲間のうち、この条件を満たす相手を光らせると、枕を照らさずに先まで進めるよ。ラの前だけで、届く相手を確かめられるよ。':str===s.example?s.why:
        w.stage===5?'光っているものを選び、まとめて灯りを消せるよ。':
        'ムルにもう一つ条件を足して選ぼう。'+(str.includes('nu')?'空にはいない仲間':'生きている仲間')+'だけを光らせるよ。'};
    }
    return {restore:true,why:status(w)+'　今の姿では最初のお手本どおりにいかないよ。「標準に戻す」でこの場面の初めに戻れば、次の一手を試せるよ。ことば帖は残るよ。'};
  }
  root.Valley={copy,stages,names,words,setup,won,pillow,execute,turn,report,describe,status,advice,after};
})(window);

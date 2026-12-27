/* 一声の対象を先に確定。進行判定も、次の一手の照合もこの世界を使う。 */
(function (root) {
  'use strict';
  const W = root.World, L = root.Lang, get = W.get;
  const copy = value => JSON.parse(JSON.stringify(value));
  const names = { giant:'ボータム', me:'きみ', kid:'男の子', girl:'女の子', granny:'おばあさん',
    rockA:'奥の岩', rock:'岩', cloud:'雲', sheep:'羊', lantern:'石灯籠', moon:'月',
    farmer:'農夫', bird:'小鳥', wool:'羊毛玉', river:'川', steps:'とび石', hut:'小屋', snail:'かたつむり', cliff:'崖' };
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
    name:'枕まで届く光', bg:'night', goal:'枕は暗いまま、明かりで道を進もう', n:8, demo:[['granny','luk ra nu luk']],
    intro:'「まぶしくて、ちっとも眠れやしないよ」森のおばあさんが、月と灯籠を見上げた。',
    prompt:'道に光をつなぐか、自分で灯りを持とう。枕は暗いままにね。', example:'mur ra luk',
    clue:'空からだと広すぎる。ガトが指すのは岩だけかな？　道の真ん中で、ふわふわの背中が揺れているよ。',
    shape:'ラの前は羊と雲を指した札。右には、夕暮れに灯りをともした一枚を。',
    why:'ムルで羊を選び、ルカで光らせる。地上の羊なら両端の石まで届いて、遠い枕には届かないよ。誰がどこにいるかも大切なんだ。',
    after:'寝息が、すう、すう。ボータムも息をひそめる。ふたりの小さな夜道ができた。'
  }, {
    id:'S07', name:'畑への合図', bg:'farm', goal:'雲だけを光らせよう', n:8,
    intro:'朝もやの畑。「雲が光ったら、向こう岸のみんなも種まきだ」農夫は二度、空を見た。',
    demo:[['farmer','mur'],['farmer','tio']], prompt:'二度とも指されたのはだれ？　ラの前に二枚並べて聞いてみよう。',
    clue:'ムルで羊と雲。ティオで小鳥と雲。二つの輪に入ったものを探そう。',
    shape:'二枚を続けてふくと、両方にあてはまるものを選べる。ラの後ろは灯りの札。',
    example:'mur tio ra luk', why:'ムルとティオの両方を持つのは、空に浮かぶふわふわの雲。ルカでその相手に灯りを贈るよ。',
    after:'向こう岸で麦わら帽子がいくつも揺れた。「合図だ！　種をまこう！」'
  }, {
    id:'S07a', name:'霧の帰り道', bg:'mist', goal:'羊と羊毛玉を光らせて、雲は暗く', n:8,
    intro:'「あれ、羊が二匹？」霧の中で、置き忘れた毛糸まで迷子になった。',
    demo:[['farmer','nu tio']], prompt:'畑では空のふわふわ。今度は、空にいないふわふわを探そう。',
    clue:'羊は生きているけれど、毛玉は眠りもしない。どちらもふわふわで、雲と違って地面にいる。',
    shape:'ムルのあとに農夫の二枚を置こう。ラの前のヌは、選ぶ条件を一つだけ反対にするよ。',
    example:'mur nu tio ra luk', why:'ムルでふわふわ、ヌ ティオで空にいないものに絞る。ラ ルカで灯りをつければ、雲に光が散らないよ。',
    after:'ふたつの灯が霧の中で揺れる。「鳴いたほうが羊だね」農夫が笑った。'
  }, {
    id:'S07b', name:'水車のひと休み', bg:'mill', goal:'腰掛けの石を乾かそう', n:9,
    intro:'水車のそばで、農夫が石を洗った。「さて、ひと休み……おっと、おしりがぬれちまう」',
    demo:[['farmer','lil'],['farmer','gat ra lil']], prompt:'川を指したことばで石にしずくが。灯りを消したときは、どこにヌを足した？',
    clue:'リリで川を指し、ガト ラ リリで石がぬれた。しずくを取って座れるようにしよう。',
    shape:'石を洗った三枚を写し、最後のリリを押して「前に挿す」でヌを足そう。',
    example:'gat ra nu lil', why:'ガトで石を選び、ヌ リリで水気を取る。ヌをラの後ろで使うと、その性質を取り去れるんだ。',
    after:'「よし、もう座れる！」農夫が帽子を脱ぐと、向こう岸から羊の声。'
  }, {
    id:'S08', name:'川に落ちた羊', bg:'ford', goal:'羊を乾かして、雲の雨は残そう', n:9,
    intro:'ばしゃん！　川に片足を落とした羊がぶるぶる。「畑にはまだ雨がいるんだ」',
    demo:[['farmer','mur tio ra lil']], prompt:'霧の道で選んだ相手と、水車で頼んだこと。「見比べる」で二つを開けるよ。',
    clue:'リリを空の雲に贈ると雨になる。雲はぬれたまま、羊だけ水気を取りたい。',
    shape:'霧の道のラより前と、腰掛けのラから後ろを見比べよう。左のヌは空、右のヌは水にかかるよ。',
    example:'mur nu tio ra nu lil', why:'ムル ヌ ティオで地上の羊を選び、ラ ヌ リリで乾かす。ヌは一枚ごとにすぐ後ろの札だけを反対にするよ。',
    after:'雨の向こうに、ふっくらした羊。「帽子の中まで、しずくが飛んできたぞ！」'
  }, {
    id:'S09', name:'水に沈んだとび石', bg:'flood', goal:'向こう岸まで渡ろう', n:9,
    intro:'上流まで来ると、川は今にもあふれそう。農夫が羊の毛の下で雨宿りを始めた。',
    demo:[['farmer','mur nu tio ra bo'],['farmer','bo']], prompt:'ボー。谷で最初に聞いた響きだ。水面の下の石にも使えるかな？',
    clue:'水面より石が高ければ歩けそう。雨を止めて水を引かせても、空を渡ってもいい。',
    shape:'石を指す一枚、ラ、羊がぐんと大きくなったときの最後の一枚。',
    example:'gat ra bo', why:'ガトがとび石を指し、ボーで大きくなる。雨の中でも足場が水面に出るよ。大きなものはボーだけで探せるね。',
    after:'向こう岸で帽子が一礼。雲の切れ目から、ずっと高い道がのぞいた。'
  }, {
    id:'S10', name:'歩く小さな家', bg:'highland', goal:'小屋の大きさはそのまま、殻を大きく', n:10,
    intro:'「お祭りの荷物、どっちのおうちに積もう？」男の子の足もとで、小さな家が歩きだした。',
    demo:[['kid','hol'],['kid','tam']], prompt:'小屋と殻はどちらもホロ。二つの呼びかけに、両方とも応えたのは？',
    clue:'男の子は家の仲間と、命のある仲間を呼んだ。殻の持ち主にだけ両方のしるしがつく。',
    shape:'ホロとタムをラの前に。ラの後ろには、川で羊を大きくした札を。',
    example:'hol tam ra bo', why:'ホロ タムで生きている家を選ぶ。ボーで大きくしても、小屋には届かないよ。',
    after:'「ボー タム！」男の子の呼び声に、丘の上と足もと、ふたつの顔が振り向いた。'
  }, {
    id:'S11', name:'家を渡す', bg:'cottages', goal:'小屋をきみのそばへ呼ぼう', n:11,
    intro:'「ぼくのところにおいで」男の子が小屋を呼ぶ。今度はきみが角笛を構える番だ。',
    demo:[['kid','hol ra io'],['kid','io']], prompt:'男の子が小屋を呼んだ三枚を、そのままきみの角笛で。ひもの先を見て。',
    clue:'二人の声が替わると、同じイオでも中心が替わるよ。小屋を指したのはホロ。',
    shape:'小屋を選んでラ。男の子が自分を指したときの一枚を最後に。',
    example:'hol ra io', why:'ホロで小屋を選んで、イオで話している人のものに。きみがふくと小屋はきみのそばへ。',
    after:'ひもの端が手の中に来た。「同じことばなのに！」男の子が手のひらを見せて笑う。'
  }, {
    id:'S11a', name:'ふたつの窓', bg:'windows', goal:'きみと小屋に灯を。男の子は暗く', n:11,
    intro:'「こっちは星を見たいんだ。きみと、きみの家の窓だけ、明るくできる？」',
    demo:[['kid','io']], prompt:'男の子のイオと、きみのイオ。きみも一枚でふいて、ひもの両端を見よう。',
    clue:'イオを一枚でふくと、自分と自分のものを一緒に指す。今の小屋の持ち主は？',
    shape:'男の子が今言った一枚を、きみの文の頭に。その後にラと灯りの札を続けよう。',
    example:'io ra luk', why:'今の話し手はきみ。イオで自分と自分の小屋を選び、ルカで一緒に光らせる。男の子は星を見られるよ。',
    after:'ひもの向こうで窓が光る。男の子が小さく手を振った。「きみの灯り、ここからも見えるよ」'
  }, {
    id:'S12', name:'家の去った崖', bg:'clifftop', goal:'崖の上の道へ行こう', n:11,
    intro:'男の子は小屋を受け取り、空へ。「上で待ってるよ！」鞄の中で、手紙がかさりと鳴った。',
    demo:[['kid','hol ra io'],['kid','hol ra tio']], prompt:'小屋がいなくても、きみはここにいる。崖を低くする道もありそうだ。',
    clue:'家を呼んだときのイオを一枚でふいてみよう。今、きみと一緒に指されるものはあるかな。',
    shape:'きみを選ぶ一枚に、男の子が小屋を浮かべたときの後ろ二枚を続けよう。',
    example:'io ra tio', why:'イオで話し手のきみを選んで、ティオで空へ。小屋がない今も、イオにはきみがいるよ。',
    after:'折り目が風で開いた。二行目に並んでいるのは……。'
  }, {
    id:'S13', name:'峠の二重唱', bg:'duet', goal:'きみとかたつむりで歌おう', n:12,
    intro:'峠に着くと、小鳥の声が響いた。荷物を届けた小さな友だちが、殻から顔を出す。',
    demo:[['kid','pin'],['kid','io ra pin']], prompt:'殻の友といっしょに、向こうの灯りへ歌を届けよう。ほかの仲間も大歓迎。',
    clue:'ピノは歌う仲間を指した声。窓の灯りを分けたとき、どうやって二人を一緒に選んだ？',
    shape:'ホロで殻の友を呼び寄せたら、イオで一緒に。もっと大勢に頼むなら、命のある仲間を呼ぼう。',
    example:'tam ra pin', why:'タムで目を覚ましている仲間を選び、ピノで歌を贈る。きみもかたつむりもその仲間だよ。',
    after:'ふたつの声が重なると、遠い祭りの灯りが、返事をするようにまたたいた。'
  }];
  // 保存済み1〜6は固定。枝番を含む設計番号と、旅の順番は区別する。
  const chapters=['','しずかな谷','ねむれないおばあさん','雨をよぶ人','がけの上の道'];
  const deck='bo tam gat ra tio mur luk nu lil hol io pin yom'.split(' ');
  stages.forEach((s,i)=>{
    if(!s)return;
    s.id ||= 'S'+String(i).padStart(2,'0');
    s.chapter=i<=3?1:i<=6?2:i<=11?3:4;
  });
  const words = stage => deck.slice(0, stages[stage].n);
  function setup(stage, carry) {
    if ((stage===5||stage===14)&&carry) return {...copy(carry),stage};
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
      case 7: case 8:
        add('farmer',410,488);add('sheep',775,493);add('cloud',1030,480,{sy:154});
        if(stage===7)add('bird',242,473,{sy:145});else add('wool',980,495);break;
      case 9:
        add('farmer',392,490);add('rock',555,494);add('river',875,471);break;
      case 10:
        add('farmer',392,490);add('sheep',655,491).a.water=true;
        add('cloud',1030,480,{sy:154});add('river',875,471);break;
      case 11:
        add('farmer',539,489);add('sheep',363,492);
        add('cloud',1030,480,{sy:154}).a.water=true;
        add('river',860,472,{road:true});add('steps',860,492);break;
      case 12:
        add('kid',443,485);add('hut',1050,490);add('snail',755,494);break;
      case 13: case 14:
        add('kid',1010,492);
        add('hut',686,487);
        if(stage===14)W.apply(w,get(w,'hut'),L.parse(['ra','io']).pred,'me');
        break;
      case 15:
        add('kid',550,484);add('hut',334,490,{sy:145,owner:'me',off:144});
        add('cliff',1075,490,{road:true});add('rock',759,475);add('cloud',210,472,{sy:146});break;
      case 16:
        add('bird',1030,479,{sy:146});add('kid',1080,491);add('snail',795,491);break;
    }
    return w;
  }
  function pillow(w) {
    const g=get(w,'granny');
    return !!g && W.lit(w,g.x,g.y-20,-10);
  }
  function singing(e) {
    return !e.ghost && e.a.sound && (!W.nat(e,'living') || e.a.living);
  }
  // 実演の後だけ起こる変化。発言のスケッチはその前の姿を残す。
  function enter(w) {
    if(w.stage===1)get(w,'rock').ghost=false;
    if(w.stage===6)get(w,'granny').a.living=false;
    if(w.stage===15)for(const id of ['kid','hut'])get(w,id).ghost=true;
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
      case 7: return e('cloud').a.light && w.ents.every(q=>q.id==='cloud'||!q.a.light);
      case 8: return e('wool').a.light && e('sheep').a.light && !e('cloud').a.light;
      case 9: return !e('rock').a.water;
      case 10: return !e('sheep').a.water && e('cloud').a.sky && e('cloud').a.water;
      case 11: case 15: return W.reach(w)>=w.exitX;
      case 12: return e('hut').size===e('hut').base && e('snail').size>e('snail').base;
      case 13: return e('hut').owner==='me';
      case 14: return e('me').a.light && e('hut').a.light && !e('kid').a.light;
      case 16: return singing(e('me')) && singing(e('snail'));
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
    const call=w.stage===12&&!won(w);
    const first=execute(w,tokens), events=[first];
    if(call&&won(w))events.push(execute(w,['bo','tam'],'kid'));
    if (w.stage===6 && pillow(w) && !get(w,'granny').a.stone) {
      const granny=get(w,'granny');
      granny.a.living=true;
      events.push(execute(w,['luk','ra','nu','luk'],'granny'));
      granny.a.living=false;
    }
    return events;
  }
  const effect = {sky:['浮いた','降りた'],living:['目覚めた','眠った'],stone:['かたくなった','硬さがとれた'],
    fluffy:['ふわふわになった','毛がとれた'],big:['大きくなった','小さくなった'],light:['光った','消灯した'],
    water:['ぬれた','乾いた'],house:['住みかになった','家ではなくなった'],sound:['歌い出した','静かになった'],
    plant:['芽吹いた','葉が落ちた'],mine:['そばへ移った','離れた']};
  const describe = c => c.did.map(p=>{
    if(p.attr==='mine'&&!p.neg&&c.after.owner)return names[c.after.owner]+'のものになった';
    if(p.attr==='sound'&&!p.neg&&W.nat(c.after,'living')&&!c.after.a.living)return '歌の支度をしたまま眠っている';
    if(p.attr==='water'&&c.id==='river')return p.neg?'干上がった':'流れ出した';
    if(p.attr==='water'&&c.after.a.sky)return p.neg?'雨を止めた':'雨を降らせた';
    return effect[p.attr][+p.neg];
  }).join(' → ') || (c.cant?'動けない':'そのまま');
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
    const e=id=>get(w,id);
    if(w.stage===2&&!get(w,'sheep').a.sky) return '羊の向こうに道が続いている。「わたしも！」と女の子がついてきた。';
    if(w.stage===6&&e('me').a.light)return 'きみ自身が道しるべ！　足もとに明かりを連れて歩けるから、暗い石が残っても進めるよ。';
    if(w.stage===6&&(!get(w,'sheep').a.light||get(w,'granny').a.living)) return '森の向こうまで道が見える。そっと、音を立てないように歩こう。';
    if([9,10,11].includes(w.stage)&&!e('river').a.water)return '川までからっぽ！　農夫の長靴が、川底でころんと鳴った。';
    if(w.stage===11){
      if(e('me').a.sky)return '雨粒を追い越して、きみの足が川をまたいだ。';
      if(!W.raining(w))return '雨音が消えた。水が引くと、川底の石が顔を出した。';
      if(e('steps').size>0)return 'ざぶん。大きくなった石が顔を出し、向こう岸まで橋がかかった。';
    }
    if(w.stage===12)return '大きな殻に荷物が載った。「ボー タム」に誰が応えたか、もう一度聞いてみる？';
    if(w.stage===14&&e('hut').owner!=='me')return '離れていても、ふたつの灯が見える。男の子は星空に手を伸ばした。';
    if(w.stage===16&&singing(e('giant')))return '峠いっぱいの大合唱！　谷の向こうで、祭りの灯りが拍子を取る。';
    return stages[w.stage].after;
  }
  function status(w) {
    if(won(w)) return after(w);
    const me=get(w,'me');
    if([1,2,6,11,15].includes(w.stage) && ((!W.canWalk(me)&&!me.a.sky)||!me.a.living))
      return 'きみの足も動かないみたい。一手戻すか、場面をやり直せるよ。';
    if(w.stage===3 && get(w,'rock').a.sky) return '岩が浮いているよ。座れるように、浮かべる前へ戻ろう。';
    if(w.stage===5) return ['lantern','cloud'].filter(id=>get(w,id).a.light).map(id=>names[id]).join('と')+'がまだ光っているよ。';
    if(w.stage===6) return pillow(w)?'枕まで光が届いているよ。':'暗い石が残っているよ。地面の光の端を見よう。';
    const e=id=>get(w,id);
    switch(w.stage){
      case 7: {
        const extra=w.ents.filter(q=>q.a.light&&q.id!=='cloud');
        if(extra.length)return extra.map(q=>names[q.id]).join('と')+'にも光が届いた。いったん消すか、一手戻して絞ろう。';
        break;
      }
      case 8: return e('cloud').a.light?'雲がまぶしい！　地上と空を分けよう。':
        ['sheep','wool'].filter(id=>!e(id).a.light).map(id=>names[id]).join('と')+'がまだ暗いよ。';
      case 10: return (!e('river').a.water?'川底がからっぽ！　':'')+(!e('cloud').a.sky||!e('cloud').a.water?'雨も止まったよ。畑には雲の雨を戻そう。':'羊はまだぬれているよ。');
      case 11: return '水面の下に石が見える。足場を作る？　それとも、きみが変わる？';
      case 12: return e('hut').size!==0?'小屋の大きさまで変わった！　殻と小屋を分けて選ぼう。':'殻をもっと大きくできたら、荷物を載せられるよ。';
      case 13: return e('hut').owner?'小屋のひもは、まだ男の子の手にあるよ。':'小屋のひもを受け取ろう。';
      case 14: return e('kid').a.light?'男の子にも光が届いた。あの子には星を見せてあげよう。':
        e('hut').owner!=='me'?'小屋をもう一度そばへ呼べるかな？':stages[14].prompt;
      case 16: {
        const quiet=['me','snail'].filter(id=>!singing(e(id)));
        if(quiet.some(id=>!e(id).a.living))return '眠ったままでは声が出ないよ。先に目を覚まそう。';
        if(quiet.length===1)return names[quiet[0]]+'の歌声がまだ聞こえない。';
        if(e('snail').owner==='me')return 'ひもの両端を、イオで指せるかな？';
      }
    }
    return stages[w.stage].prompt;
  }
  // 例文を覚えた順に強制せず、最後まで成立した手順の一声目だけを渡す。
  function route(w) {
    const s=stages[w.stage], base=[s.example,s.why];
    const off=['luk ra nu luk','光っている仲間を選んで消灯。今度は光らせる相手を絞ってみよう。'];
    const rain=['mur tio ra lil','空のふわふわに水を戻すと、また雨が降るよ。'];
    const sing=['io ra pin','イオで自分とひもの先を選び、ピノで歌を贈ろう。'];
    const friend=['hol ra io','ホロで殻の友を呼び、イオでひもを結ぶ。次は窓の灯りを分けたときのように一緒に選べるよ。'];
    const living=['tam ra nu lil','タムで目覚めた仲間を選んで乾かす。今の雲には届かないから雨は残るよ。'];
    let paths=[[base]];
    switch(w.stage) {
      case 7:case 8: paths.push([off,base]);break;
      case 9: paths.push([['lil ra nu lil','水を持つものを一緒に乾かす。川の様子も見てみよう。']]);break;
      case 10: paths.push([living],[rain],[rain,base],[rain,living],[base,rain]);break;
      case 11: paths.push([['tio ra nu lil','空の水を取り去って雨を止めると、水が引いて石が現れる。']],
        [['tam ra tio','起きている仲間と一緒に空を渡ろう。']]);break;
      case 12: paths.push([['hol ra nu bo','両方の家をひと回り小さくしてから、殻を選び直そう。'],base]);break;
      case 13: paths.push([['ra io','左を空にして、呼べるものをすべて呼び寄せる。ひもの本数に注目。']]);break;
      case 14: paths.push([off,base],[[stages[13].example,stages[13].why],base],
        [['tam ra nu io','起きている仲間のひもをほどく。男の子は自分の場所へ。'],base]);break;
      case 15: paths.push([['gat bo ra nu bo','大きな岩を小さくすると、崖を登れる高さにできるよ。']]);break;
      case 16:
        paths=[[sing],[friend,sing],[base],[['ra pin','ラの前を空にして全員に歌を頼もう。']],
          [['ra tam','みんなを起こして、一緒に歌う準備をしよう。'],base]];
        break;
    }
    for(const steps of paths){
      const trial=copy(w);
      for(const [line,why] of steps){
        const tokens=line.split(' '),[event]=turn(trial,tokens);
        if(!event.targets.some(q=>q.changed))break;
        if(won(trial))return {tokens:steps[0][0].split(' '),why:steps[0][1],more:line!==steps[0][0]};
      }
    }
    return null;
  }
  function advice(w) {
    if(won(w)) return {done:true,why:after(w)};
    if(w.stage>=7)return route(w)||{restore:true,why:status(w)+'　「標準に戻す」でこの場面を最初の姿に戻そう。記録は残るよ。'};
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
  root.Valley={copy,stages,chapters,names,words,setup,enter,won,singing,pillow,execute,turn,report,describe,status,advice,after};
})(window);

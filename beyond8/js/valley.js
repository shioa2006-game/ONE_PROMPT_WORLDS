/* 一声の対象を先に確定。進行判定も、次の一手の照合もこの世界を使う。 */
(function (root) {
  'use strict';
  const W = root.World, L = root.Lang, get = W.get;
  const copy = value => JSON.parse(JSON.stringify(value));
  const names = { giant:'ボータム', me:'きみ', kid:'男の子', girl:'女の子', granny:'おばあさん',
    rockA:'奥の岩', rock:'岩', cloud:'雲', sheep:'羊', lantern:'石灯籠', moon:'月',
    farmer:'農夫', bird:'小鳥', wool:'羊毛玉', river:'川', steps:'とび石', hut:'小屋', snail:'かたつむり', cliff:'崖',
    gardener:'庭師', ringer:'鐘つき', baker:'パン屋', bread:'パン', bell:'鐘', flower:'花', tree:'木', scare:'かかし' };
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
  }, {
    id:'S14', name:'わらの畑', bg:'straw', n:13, goal:'花とかかしと木に、水をあげよう',
    intro:'「ようこそ！　おまつりの朝だよ」庭師さんが、刈った麦をきゅっと束ねて、かかしの袖にさした。',
    demo:[['gardener','yom']], prompt:'庭師さんの一枚で選んで、川の水を分けよう。上の願いを押すと絵が見られるよ。',
    clue:'三つとも、土から育ったもの。水車のそばで石をぬらした声を思い出そう。',
    shape:'庭師さんの一枚にラを足して、しずくの札を続けよう。',
    example:'yom ra lil', why:'ヨモで花と木と麦わらを選ぶ。リリで水をあげると、三つにしずくがつくよ。',
    after:'麦わらの帽子から、ぽつん。ボータムの鼻にも、ぽつん。庭師さんが花を一輪、舞台に運んだ。'
  }, {
    id:'S15', name:'花の踊り子', bg:'petal', n:13, goal:'岩と花で、なかよく足踏み',
    intro:'「踊り子さんが、ひとり足りないなあ」庭師さんが岩におじぎをした。最初の一歩は、どっちの足？',
    demo:[['gardener','gat ra tam']], prompt:'岩に足が生えた！　さっき水をあげた花にも、同じお願いをしよう。',
    clue:'歩く家を選んだときの、命の札だよ。岩を起こすときはラの後ろにあったね。',
    shape:'お手本の頭を入れ替えよう。先ほどの庭師さんの一枚は、ここでは誰を指すかな？',
    example:'yom ra tam', why:'ヨモで花を選ぶ。タムで目を覚まして、岩と一緒に踊れるよ。',
    after:'とん、ととん。花と岩に合わせて、大きな指も踊ってる！'
  }, {
    id:'S15a', name:'開店前の音合わせ', bg:'tuning', n:13, goal:'鐘を澄んだ音で鳴らそう。岩と小鳥は静かに',
    intro:'「鐘の音を聞かせておくれ。まずは、しーっ」鐘つきさんが小鳥と鐘を静めて、二度たずねた。',
    demo:[['ringer','pin ra nu pin'],['ringer','gat'],['ringer','tio']],
    prompt:'岩と鐘。小鳥と鐘。畑の合図のように、二度とも指された相手を選ぼう。',
    clue:'石のようにかたくて、いま空にあるもの。峠でみんなに歌を頼んだ声を使おう。',
    shape:'二度の指さしをラの前にならべよう。音を贈るときは、ラの後ろにピノ。',
    example:'gat tio ra pin', why:'ガトでかたいもの、ティオで空のもの。両方に当てはまる鐘にピノで音を贈るよ。',
    after:'りぃん。「その音だ！」鐘つきさんの合図で、パン屋の白い日よけが広がった。'
  }, {
    id:'S16', name:'昼・パンと鐘', bg:'fair', n:13, goal:'ちぎれるパンと、澄んだ音の鐘',
    intro:'「パンが石みたいにかたい！　ちょっと静かにしてね」パン屋さんが小鳥を静めると、開店の鐘まで黙った。',
    demo:[['baker','pin ra nu pin'],['ringer','gat']],
    prompt:'パンと鐘はどちらもかたい。地上と空で分けよう。どちらのお願いからでもいいよ。',
    clue:'坂の下で岩を座ぶとんにしたね。パンにもあのふわふわを。',
    shape:'かたいものの中から空にいないものを選ぶ。ラの後ろには羊の毛の札。',
    example:'gat nu tio ra mur', why:'ガトの中で、ヌ ティオは地上の仲間。空の鐘をそのままにして、パンをムルでふわふわにするよ。',
    after:'ちぎったパンを半分こ。澄んだ音に合わせて、ボータムも指で拍子を取った。'
  }, {
    id:'S17', name:'夕・案山子と木', bg:'sunset', n:13, goal:'かかしは踊る。木は歩かずに光る',
    intro:'庭師さんが、かかしの袖を取る。「一緒に踊ろう！」男の子は木の根元で、両手でうさぎの影を作った。',
    demo:[['gardener','yom']], prompt:'踊り相手はかかし。木は歩かずに光ってね。影絵のうさぎが逃げちゃうから！',
    clue:'朝に水をあげた三つを、大きさで分けよう。花も一緒に踊っていいよ。',
    shape:'ヨモの中で、大きくない仲間をラの前で選ぼう。後ろは花を起こした一枚。',
    example:'yom nu bo ra tam', why:'ヨモのうちヌ ボーで大きくないものを選び、タムで踊り出す。大きな木の根はそのままだよ。',
    after:'「影のうさぎも踊ってるよ！」男の子が指で丸を作る。輪の向こうに、丸い月。'
  }, {
    id:'S18', name:'夜・月を囲む', bg:'moonfest', n:13, goal:'明るいままの月を地上に迎えよう',
    intro:'「もうひとり、誘ってもいい？」みんなが輪の中をひとつ空けた。ボータムの目が、空と広場を行ったり来たり。',
    demo:[['kid','luk']], prompt:'お月さまも地面で一緒に。光は残して、高さだけ変えたいな。',
    clue:'光るものを聞くと木も入る。空にある光を探してみよう。',
    shape:'ラの前で空の灯りを選んで、後ろでは空にいることだけを取り消そう。',
    example:'tio luk ra nu tio', why:'ティオ ルカで空の光を選び、ヌ ティオで地上へ。ルカは取り去らないから明るいままだよ。',
    after:'ほら、みんなの顔が見える。ボータムの指先にそっと手を重ねると、同じ拍子が返ってきた。'
  }];
  // 保存済み1〜6は固定。枝番を含む設計番号と、旅の順番は区別する。
  const chapters=['','しずかな谷','ねむれないおばあさん','雨をよぶ人','がけの上の道','まつり'];
  const deck='bo tam gat ra tio mur luk nu lil hol io pin yom'.split(' ');
  stages.forEach((s,i)=>{
    if(!s)return;
    s.id ||= 'S'+String(i).padStart(2,'0');
    s.chapter=i<=3?1:i<=6?2:i<=11?3:i<=16?4:5;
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
    add('me', stage===6?298:[145,180,160,110,125,100][stage-17]??190);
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
      case 17:
        add('gardener',305);add('flower',485);add('scare',710);add('tree',1000,489);break;
      case 18:
        add('gardener',405);add('rock',665);add('flower',920);break;
      case 19:
        add('ringer',865);add('rock',450);add('bird',280,489,{sy:138});
        add('bell',1055,492,{sy:212}).a.sound=true;break;
      case 20:
        add('baker',265);add('bread',465);add('bird',270,489,{sy:140});
        add('bell',1055,492,{sy:212}).a.sound=true;add('ringer',850);break;
      case 21:
        add('gardener',290);add('scare',483);add('flower',660);add('kid',800);add('tree',1010,486);break;
      case 22:
        add('baker',215);add('gardener',460);add('kid',575);add('girl',705);add('ringer',1180);
        add('scare',832).a.living=true;add('tree',1000,486).a.light=true;
        add('bell',1135,490,{sy:165}).a.sound=true;add('bird',225,488,{sy:165});
        add('moon',350,490,{sy:140});break;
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
  // 願いの表示・取り消し・進行に同じ判定を使う。過去の時刻の条件は再判定しない。
  function wishes(w) {
    const a=id=>get(w,id).a;
    const item=(id,by,label,ok,text,target=id)=>({id,by,label,ok,text,target});
    const bell=()=>{
      const b=a('bell');
      return item('bell','ringer','鐘を澄んだ音で',b.sound&&b.stone&&!b.fluffy,
        !b.stone?'鐘のかたさがなくなったよ。':b.fluffy?'鐘の毛に音が吸われちゃう。':!b.sound?'鐘はまだ静かだよ。':'鐘が澄んだ音で鳴った！');
    };
    switch(w.stage){
      case 17:return ['flower','scare','tree'].map(id=>item(id,'gardener',names[id]+'に水',a(id).water,
        names[id]+(a(id).water?'にしずくがついた。':'が乾いている。')));
      case 18:return ['rock','flower'].map(id=>item(id,'gardener',names[id]+'と踊る',a(id).living,
        names[id]+(a(id).living?'が踊ってる！':'に足がないよ。')));
      case 19:return [bell(),item('rock','ringer','岩は静かに',!a('rock').sound,
        a('rock').sound?'岩まで歌ってる！':'岩は静か。'),item('bird','ringer','小鳥も静かに',!singing(get(w,'bird')),
        singing(get(w,'bird'))?'小鳥まで歌ってる。':a('bird').living?'小鳥は静か。':'小鳥はお昼寝中。')];
      case 20:return [item('bread','baker','ちぎれるパン',a('bread').fluffy||!a('bread').stone,
        a('bread').fluffy||!a('bread').stone?'パンはもうちぎれるよ。':'パンはまだかちかち。'),bell()];
      case 21:return [item('scare','gardener','かかしと踊る',a('scare').living,
        a('scare').living?'かかしは踊ってる！':'かかしはまだ一本足。'),
        item('light','kid','木を光らせる',a('tree').light,a('tree').light?'木の灯りがついた。':'木はまだ暗いよ。','tree'),
        item('roots','kid','木は根を張る',!a('tree').living&&!a('tree').sky,
          a('tree').sky?'木が浮いてる！':a('tree').living?'木まで歩きだした！':'木の根は地面。','tree')];
      case 22:return [item('down','kid','月を地上へ',!a('moon').sky,a('moon').sky?'月はまだ空にいるよ。':'月は地上にいるよ。','moon'),
        item('light','kid','月の光は残す',a('moon').light,a('moon').light?'月は明るいよ。':'月の灯りが消えたよ。','moon')];
      default:return [];
    }
  }
  // いまの絵と、住民が見たい姿を並べるための想像図。観察記録には渡さない。
  function picture(w,id) {
    const snap=W.snap(get(w,id)), dream=copy(snap);
    const ideals={
      17:{flower:{water:true},tree:{water:true},scare:{water:true}},
      18:{rock:{living:true},flower:{living:true}},
      19:{bell:{stone:true,fluffy:false,sound:true},rock:{sound:false},bird:{sound:false}},
      20:{bread:{fluffy:true},bell:{stone:true,fluffy:false,sound:true}},
      21:{scare:{living:true},tree:{light:true,living:false,sky:false}},
      22:{moon:{light:true,sky:false}}
    };
    // 別解で既に満たしたものには、新たな変化を求める絵を出さない。
    if(wishes(w).some(t=>t.target===id&&!t.ok))Object.assign(dream.a,ideals[w.stage][id]);
    return [snap,dream];
  }
  function won(w) {
    if(w.stage>=17)return wishes(w).every(q=>q.ok);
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
    const before=wishes(w);
    const first=execute(w,tokens), events=[first];
    if(before.length){
      const now=wishes(w);
      first.gained=now.filter((q,i)=>q.ok&&!before[i].ok).map(q=>q.id);
      first.lost=now.filter((q,i)=>!q.ok&&before[i].ok).map(q=>q.id);
    }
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
    if(p.attr==='living'&&['tree','flower','scare','rock'].includes(c.id))
      return p.neg?(c.id==='tree'?'足をしまった':'足踏みをやめた'):c.id==='tree'?'歩きだした':'踊りだした';
    if(p.attr==='sound'&&c.id==='bell')return p.neg?'鳴りやんだ':c.after.a.fluffy||!c.after.a.stone?'音がこもった':'澄んだ音で鳴った';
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
    if(w.stage>=17){
      const q=wishes(w);
      return q.filter(t=>!t.ok).map(t=>t.text).join('');
    }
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
  // 祭りは一手ごとに、かなった願いを残しながら次に進める候補だけを採る。
  // 選び方が変わった場合は実際の対象を照合し、昔の配置に頼った理由を出さない。
  function suggestions(w){
    const sc=stages[w.stage], a=id=>get(w,id).a;
    const candidates=[];
    const offer=(line,why,clue=sc.clue,shape=sc.shape)=>candidates.push({tokens:line.split(' '),why,clue,shape});
    const basic=()=>offer(sc.example,sc.why);
    if(w.stage===17||w.stage===18){
      if(w.stage===18&&!a('rock').living)
        offer('gat ra tam','庭師さんの最初の声。かたい仲間に命を贈るよ。','花のお相手もお休み中。岩に足が出た場面を見よう。','庭師さんが岩を起こした三枚をもう一度。');
      basic();
      offer(w.stage===17?'ra lil':'ra tam',w.stage===17?'みんなに水しぶき。三つとも水が届くよ。':'みんなを起こして、二人の踊り子も一緒に踊ろう。',
        '仲間の性質が変わったね。ここではみんなに届いてもいいよ。','ラの左側を空にすれば、全部にお願いが届くよ。');
    }
    if(w.stage===19||w.stage===20){
      const tune=w.stage===19,b=a('bell');
      if(tune){
        if(a('rock').sound||singing(get(w,'bird'))){
          const hush=(line,part)=>offer(line,part+'にヌ ピノで、音だけを止めるよ。',
            '鐘と一緒に歌う子がいたね。余分な音だけを外そう。',part+'を選んだら、ラの後ろで音を反対に。');
          if(a('rock').sound)hush('gat nu tio ra nu pin','空にいない、かたい仲間');
          if(singing(get(w,'bird')))hush('tio tam ra nu pin','空で目を覚ましている仲間');
          hush('pin nu gat ra nu pin','音のある、かたくない仲間');
          hush('pin ra nu pin','音のある仲間');
        }
      }else if(a('bread').stone&&!a('bread').fluffy){
        basic();
        offer('gat nu tio ra nu gat','地上のかたさを取るとパンがちぎれる。','下のかたいものに注目。','かたさを指す札をラの後ろで反対に。');
        offer('nu tio ra mur','地上の仲間をふわふわにするよ。','空にいない相手に毛を分けてあげよう。','ティオの反対で地上を選んで、ラの後ろはムル。');
      }
      if(!b.stone||b.fluffy||!b.sound){
        const repair=[...(!b.stone?['gat']:[]),...(b.fluffy?['nu mur']:[]),...(!b.sound?['pin']:[])];
        const why=[...(!b.stone?['かたさを戻す']:[]),...(b.fluffy?['毛を取る']:[]),...(!b.sound?['音を贈る']:[])].join('、');
        const clue=!b.stone?'鐘はかたさを失った。ガトでは選べないから、別の特徴を探そう。':
          b.fluffy?'音がこもるのは鐘の毛のせい。'+(tune?'かたいものと空のものが重なるのは？':'パンの毛は残そう。'):
            tune?'二度とも指された相手に、峠の歌を贈ろう。':'開店前の音合わせで、岩と小鳥を外した選び方を思い出そう。';
        const strike=(pre,how)=>offer(pre+' ra '+repair.join(' '),how+'を選び、'+why+'。鐘の澄んだ音が戻るよ。',
          clue,how+'をラの前で選ぼう。後ろのお願いは「'+why+'」。');
        strike('gat tio','かたくて空にあるもの');
        strike('tio nu tam','空にあって、目を覚ましていないもの');
        strike('gat','かたいもの');
        strike('tio','空にあるもの');
        strike('pin','音のあるもの');
        strike('nu tam','命が目覚めていないもの');
      }
    }
    if(w.stage===21){
      const tree=a('tree');
      if(!a('scare').living){
        basic();
        offer('yom nu luk ra tam','暗い草木の仲間に命を贈る。灯っている木には届かないよ。','灯りの違いにも注目。','光っていない草木を選んで、目を覚まそう。');
        offer('nu bo ra tam','大きくない仲間を起こすよ。','大きさを比べよう。','ボーの反対を選んで、踊ってもらおう。');
      }
      if(tree.living||!tree.light||tree.sky){
        // まず、踊りを止めるだけでも進む。光を贈る依頼とは切り分ける。
        if(tree.living&&!tree.light&&!tree.sky)
          offer('yom bo ra nu tam','大きな草木の足だけを休める。かかしの踊りは続くよ。','動いた木だけを休ませたい。花のおじぎを思い出そう。','大きな草木を選び、命の札の前にヌを置いてみよう。');
        const parts=[...(tree.living?['nu tam']:[]),...(tree.sky?['nu tio']:[]),...(!tree.light?['luk']:[])];
        const jobs=[...(tree.living?['足を休める']:[]),...(tree.sky?['地上に戻す']:[]),...(!tree.light?['光らせる']:[])].join('、');
        const clue=tree.living?'木の足を休ませよう。花の踊りのあと、庭師さんが命の札の前に何を置いた？':
          tree.sky?'根が空に浮いているよ。地上まで降ろしてあげよう。':'木は根を張っているよ。夜の森で使った灯りの札を思い出そう。';
        const root=(pre,how)=>offer(pre+' ra '+parts.join(' '),how+'を選んで「'+jobs+'」。'+(tree.light?'今の光は消えないよ。':'影絵の灯りがつくよ。'),
          clue,how+'を選び、ラの後ろに「'+jobs+'」の順で置こう。');
        root('yom bo','大きな草木');
        root('bo','大きな仲間');
        if(tree.light)root('yom luk','明るい草木');
        if(tree.sky)root('tio','空にいる仲間');
        if(!tree.living&&!tree.sky)root('yom','草木の仲間');
      }
    }
    if(w.stage===22){
      const m=a('moon');
      if(!m.light){
        const light=(pre,how)=>offer(pre+'ra luk',how+'に光を戻す。月の高さは変わらないよ。',
          '暗くなった月はルカで探せない。'+(m.sky?'まだ空にいるね。':'もう地上にいるね。'),
          how+'を選んで、ラの後ろで光を贈ろう。');
        if(m.sky)light('tio ','空の仲間');
        light('nu luk ','いま暗い仲間');
      }
      basic();
      offer('tio ra nu tio','空にいる仲間と一緒に月も地上へ。光はそのままだよ。');
    }
    return candidates;
  }
  function festivalAdvice(w){
    const before=wishes(w);
    for(const idea of suggestions(w)){
      const next=copy(w);
      const ev=execute(next,idea.tokens);
      if(!ev.targets.some(t=>t.changed))continue;
      const q=wishes(next);
      if(q.some((v,i)=>before[i].ok&&!v.ok)||!q.some((v,i)=>!before[i].ok&&v.ok))continue;
      const more=q.some(v=>!v.ok);
      if(more&&festivalAdvice(next).restore)continue;
      const changed=ev.targets.filter(t=>t.changed);
      // 寄り道で対象が増減したときにも、いま聞こえる相手を明記する。
      const report=changed.map(t=>names[t.id]).join('・');
      return {...idea,more,why:idea.why+'\n変わる相手　'+report};
    }
    return {restore:true,why:status(w)+'　今の姿では願いを残したまま分けにくいよ。一手戻すか、この時刻だけ標準に戻そう。ことば帖は残るよ。',
      clue:'同じ姿になった仲間を分けたいときは「一手戻す」で違いを取り戻そう。',shape:'標準に戻しても、前の時刻の達成印と、試した文は消えないよ。'};
  }
  function advice(w) {
    if(won(w)) return {done:true,why:after(w)};
    if(w.stage>=17)return festivalAdvice(w);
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
  root.Valley={copy,stages,chapters,names,words,setup,enter,won,wishes,picture,singing,pillow,execute,turn,report,describe,status,advice,after};
})(window);

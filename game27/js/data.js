// MAPPA MUNDI ／ ゲームの元データ（特産品・文化・兵種・施設・国・都市・人物）
(function (root) {
  'use strict';
  const MM = root.MM;
  const D = MM.DATA = {};

  // ---------- 特産品（lux＝ぜいたく品：民心と税を上げる／str＝戦略資源：兵種と施設に要る） ----------
  D.goods = [
    { id: 'silk', n: '絹', k: 'lux', c: '#e8d9b0', d: '華やかな織物。市場と工房を育てる' },
    { id: 'porcelain', n: '磁器', k: 'lux', c: '#cfe3ee', d: '青白い焼き物。遠くの国ほど高く売れる' },
    { id: 'tea', n: '茶', k: 'lux', c: '#7fae5a', d: '禅とともに広まった飲み物' },
    { id: 'spice', n: '香辛料', k: 'lux', c: '#c0602a', d: '南の海から来る胡椒や丁子' },
    { id: 'incense', n: '香料', k: 'lux', c: '#d9c48c', d: '乳香や沈香。寺院の格を上げる' },
    { id: 'cotton', n: '綿布', k: 'lux', c: '#f2eee2', d: 'インドとエジプトの柔らかな布' },
    { id: 'fur', n: '毛皮', k: 'lux', c: '#8a6a48', d: '北の森の黒貂や狐' },
    { id: 'gold', n: '金', k: 'lux', c: '#f0c840', d: '金銀の鉱山。寺院を飾る' },
    { id: 'wine', n: '葡萄酒', k: 'lux', c: '#8a2a4a', d: '葡萄の実る土地の酒' },
    { id: 'wool', n: '毛織物', k: 'lux', c: '#c9b89a', d: '羊毛を織った厚い布' },
    { id: 'paper', n: '紙', k: 'lux', c: '#f4efe0', d: '書物をつくる。学問所を育てる' },
    { id: 'glass', n: '硝子', k: 'lux', c: '#7fd0d8', d: '透きとおる器。海の都の秘伝' },
    { id: 'horse', n: '馬', k: 'str', c: '#a0744a', d: '騎兵を募るのに要る。草原の牧場でも得られる' },
    { id: 'iron', n: '鉄', k: 'str', c: '#7f8a96', d: '重い武具と農具。多くの施設の格上げに要る' },
    { id: 'elephant', n: '象', k: 'str', c: '#9a9a94', d: '戦象を募るのに要る' }
  ];

  // ---------- 文化圏と「文化の恵み」（学ぶと順に開く） ----------
  D.TIERS = [30, 90, 200];   // 恵みが開く学問の累計
  D.spheres = [
    { id: 'steppe', n: '草原', c: '#c9a24a', d: '遊牧の民の知恵。速さと騎射',
      boons: [
        { n: '遊牧の知恵', d: 'どの土地の牧場でも馬が得られ、牧場の兵糧が1.5倍。騎馬の兵の維持費−40%' },
        { n: '騎射兵', d: '兵種「騎射兵」を募れる（馬が要る）', unit: 'horsearcher' },
        { n: '駅伝制', d: '軍勢の移動力+1、交易の収入+20%' }
      ] },
    { id: 'han', n: '漢', c: '#c84a3a', d: '中華の官僚と技術。税と攻城',
      boons: [
        { n: '科挙と官僚', d: '全都市の税収+10%' },
        { n: '弩兵', d: '兵種「弩兵」を募れる（鉄が要る）', unit: 'crossbow' },
        { n: '火薬', d: '攻めるとき、敵の城壁の守りが6割弱まる' }
      ] },
    { id: 'wa', n: '和', c: '#e0605a', d: '日本の武家と禅。武勇と民心',
      boons: [
        { n: '禅と茶の湯', d: '寺院の民心の効き目が1.5倍、学問+1' },
        { n: '武士', d: '兵種「武士」を募れる（鉄が要る）', unit: 'samurai' },
        { n: '玉鋼の刀', d: '全兵種の攻めが+12%' }
      ] },
    { id: 'islam', n: 'イスラーム', c: '#3a9a7a', d: '学術と隊商の世界。学問と交易',
      boons: [
        { n: '代数と天文', d: '学問所の学問が1.3倍' },
        { n: 'マムルーク', d: '兵種「マムルーク」を募れる（馬と鉄が要る）', unit: 'mamluk' },
        { n: '隊商宿', d: '交易の収入+40%、市場のある都市の交易路の枠+1' }
      ] },
    { id: 'india', n: 'インド', c: '#d0802a', d: '数学と寺院の国々。市場と人口',
      boons: [
        { n: 'ゼロの算術', d: '市場による税の伸びが1.5倍' },
        { n: '戦象', d: '兵種「戦象」を募れる（象が要る）', unit: 'elephant' },
        { n: 'アーユルヴェーダ', d: '人口の伸び+40%、全都市の民心+5' }
      ] },
    { id: 'nankai', n: '南海', c: '#3aa0c8', d: '季節風の海の交易。港と香辛料',
      boons: [
        { n: '季節風の航海', d: '港のある都市の交易路の枠+1、海路の移動力+2' },
        { n: '海兵', d: '兵種「海兵」を募れる。海を渡って攻めても弱らない', unit: 'marine' },
        { n: '香辛料の道', d: 'ぜいたく品1種あたりの税の伸びが倍、交易の収入+20%' }
      ] },
    { id: 'europe', n: '欧州', c: '#6a7ad0', d: '修道院と騎士の国々。農と文化',
      boons: [
        { n: '修道院', d: '農地の兵糧+30%、学問+1' },
        { n: '騎士', d: '兵種「騎士」を募れる（馬と鉄が要る）', unit: 'knight' },
        { n: '大学', d: '学問+25%、都市の文化の伸び+50%' }
      ] }
  ];

  // ---------- 兵種（atk 攻め / def 守り / spd 移動力 / cost 千人あたりの金） ----------
  // terr：地形ごとの強さ（倍率）、vs：相手に多い兵種への強さ
  D.units = [
    { id: 'infantry', n: '歩兵', atk: 1.0, def: 1.1, spd: 2, cost: 6, req: [], terr: { forest: 1.1, mountain: 1.1, jungle: 1.1 }, look: 'foot', d: 'どこでも募れる槍の兵' },
    { id: 'archer', n: '弓兵', atk: 1.0, def: 1.3, spd: 2, cost: 7, req: [], terr: { forest: 1.15, mountain: 1.1 }, look: 'bow', d: '守りに強い。森と山で力を出す' },
    { id: 'cavalry', n: '騎兵', atk: 1.35, def: 0.95, spd: 3, cost: 10, req: ['horse'], terr: { plains: 1.2, steppe: 1.2, desert: 1.1, forest: 0.75, mountain: 0.75, jungle: 0.7 }, look: 'horse', d: '平地で強く、足が速い（馬が要る）' },
    { id: 'horsearcher', n: '騎射兵', sp: 'steppe', atk: 1.55, def: 1.0, spd: 4, cost: 11, req: ['horse'], terr: { plains: 1.25, steppe: 1.3, desert: 1.2, forest: 0.8, mountain: 0.8, jungle: 0.7 }, look: 'hawk', d: '草原の弓騎兵。最も速く、開けた地で無類の強さ' },
    { id: 'crossbow', n: '弩兵', sp: 'han', atk: 1.25, def: 1.55, spd: 2, cost: 10, req: ['iron'], terr: {}, vs: { cav: 1.25 }, look: 'xbow', d: '城と騎兵に強い弩の兵' },
    { id: 'samurai', n: '武士', sp: 'wa', atk: 1.8, def: 1.35, spd: 2, cost: 13, req: ['iron'], terr: { forest: 1.15, mountain: 1.15 }, look: 'sam', d: '刀と弓の武者。白兵戦に強い' },
    { id: 'mamluk', n: 'マムルーク', sp: 'islam', atk: 1.8, def: 1.4, spd: 3, cost: 14, req: ['horse', 'iron'], terr: { plains: 1.15, desert: 1.2, steppe: 1.1 }, look: 'mam', d: '鍛えぬかれた重騎兵' },
    { id: 'elephant', n: '戦象', sp: 'india', atk: 2.1, def: 1.6, spd: 2, cost: 16, req: ['elephant'], terr: { forest: 0.9, mountain: 0.8 }, vs: { cav: 1.3 }, siege: 0.35, look: 'ele', d: '馬が怯える巨獣。城門も破る' },
    { id: 'marine', n: '海兵', sp: 'nankai', atk: 1.35, def: 1.2, spd: 2, cost: 9, req: [], terr: { jungle: 1.15, coast: 1.2 }, sea: true, look: 'mar', d: '海を渡っても弱らない。港町攻めが得意' },
    { id: 'knight', n: '騎士', sp: 'europe', atk: 2.0, def: 1.45, spd: 3, cost: 15, req: ['horse', 'iron'], terr: { plains: 1.25, forest: 0.75, mountain: 0.75, jungle: 0.7 }, look: 'kni', d: '鎧の重騎兵。平地の突撃は随一' }
  ];
  D.CAV = { cavalry: 1, horsearcher: 1, mamluk: 1, knight: 1 };

  // ---------- 施設（都市のまわりの区画に建てる。lv は 1〜3） ----------
  // cost：各段の金、need：各段に要る品（配列の中のどれか1つでよいものは '|' でつなぐ）
  D.buildings = [
    { id: 'farm', n: '農地', cost: [30, 60, 100], need: [[], ['iron'], []], d: '兵糧と人口の上限が増える',
      eff: ['兵糧+4・人口の上限+20%', '兵糧+8・人口の上限+40%', '兵糧+12・人口の上限+60%'] },
    { id: 'pasture', n: '牧場', cost: [25, 50, 90], need: [[], [], ['iron']], d: '兵糧が増える。草原や草地では馬が得られる',
      eff: ['兵糧+3', '兵糧+5', '兵糧+8'] },
    { id: 'workshop', n: '工房', cost: [40, 80, 130], need: [[], ['iron'], ['silk|cotton|wool']], d: '金を生む。Lv2から重い兵種を募れる',
      eff: ['金+2', '金+4・重い兵種', '金+6・重い兵種'] },
    { id: 'market', n: '市場', cost: [40, 80, 130], need: [[], ['lux2'], ['lux4']], d: '税が増え、交易路をひらける',
      eff: ['税+12%・交易路1本', '税+24%・交易路1本', '税+36%・交易路2本'] },
    { id: 'barracks', n: '兵舎', cost: [35, 70, 110], need: [[], ['iron'], ['horse']], d: '募兵の数が増え、守備兵が強くなる',
      eff: ['募兵+50%・守備兵+3千', '募兵+100%・守備兵+6千', '募兵+150%・守備兵+9千'] },
    { id: 'academy', n: '学問所', cost: [50, 100, 160], need: [[], ['paper'], ['boons3']], d: '学問を生み、文化の恵みを学ぶ',
      eff: ['学問+2', '学問+4', '学問+7'] },
    { id: 'temple', n: '寺院', cost: [40, 80, 130], need: [[], ['incense|gold'], ['gold']], d: '民心と都市の文化が上がる',
      eff: ['民心+8・文化の伸び', '民心+14・文化の伸び', '民心+20・文化の伸び'] },
    { id: 'port', n: '港', cost: [40, 80, 130], need: [[], ['iron'], []], d: '海沿いだけ。金と兵糧、海の交易路',
      eff: ['金+1・交易路1本', '金+2・交易路1本', '金+3・交易路2本'] }
  ];
  // 大建築：国にひとつ、都に建てる記念碑。持つ国の全都市の民心が上がる（都市ごと奪える）
  D.MONUMENT = { cost: 300, turns: 4, needTitle: 1, loyal: 6, dcul: 1.5,
    names: { steppe: '大オルド', han: '九重の塔', wa: '大仏殿', islam: '大モスク', india: '大寺院', nankai: '五塔の寺院', europe: '大聖堂' },
    d: '国の誇り。全都市の民心+6、都の文化の伸び+1.5。「王国」から、都に建てられる' };
  D.WALL_COST = [50, 100, 160];
  D.WALL_NEED = [[], [], ['iron']];

  // ---------- 国（col は地図の色、sp は君主の文化圏、pers：aggr 好戦 / trade 商い） ----------
  D.factions = [
    { id: 'mongol', n: 'モンゴル', full: 'モンゴル帝国', col: '#3d6fd6', sp: 'steppe', cap: 'ordu', pers: { aggr: 0.95, trade: 0.3 }, horde: 1, play: 1, diff: 1,
      desc: '草原を統べたばかりの遊牧国家。人も金も少ないが、騎射兵と名将がそろう。', aim: ['xixia', 'jin', 'qarakhitai', 'khwarazm'] },
    { id: 'kamakura', n: '鎌倉幕府', full: '日本（鎌倉幕府）', col: '#d9473f', sp: 'wa', cap: 'kamakura', pers: { aggr: 0.4, trade: 0.6 }, proud: 1, play: 1, diff: 3,
      desc: '武士の政権が生まれて十余年。海の向こうの宋と交易し、武士とともに大陸へ。', aim: ['goryeo'] },
    { id: 'goryeo', n: '高麗', full: '高麗', col: '#2fb0a0', sp: 'han', cap: 'kaegyong', pers: { aggr: 0.3, trade: 0.6 }, diff: 3,
      desc: '武臣の崔氏が実権を握る半島の王国。青磁と紙の国。' },
    { id: 'jin', n: '金', full: '金', col: '#e0b33a', sp: 'han', cap: 'zhongdu', pers: { aggr: 0.5, trade: 0.4 }, play: 1, diff: 2,
      desc: '女真の帝国。華北を治める大国だが、北の草原がざわめいている。', aim: ['song'] },
    { id: 'song', n: '南宋', full: '南宋', col: '#4cae4f', sp: 'han', cap: 'linan', pers: { aggr: 0.3, trade: 0.9 }, play: 1, diff: 1,
      desc: '世界でいちばん豊かな国。絹・磁器・茶を積んだ船が海へ出ていく。', aim: ['jin'] },
    { id: 'xixia', n: '西夏', full: '西夏', col: '#c38f5a', sp: 'han', cap: 'xingqing', pers: { aggr: 0.3, trade: 0.5 }, diff: 3,
      desc: '河西回廊を押さえるタングートの王国。' },
    { id: 'uyghur', n: '天山ウイグル', full: '天山ウイグル王国', col: '#9d7fd6', sp: 'steppe', cap: 'beshbalik', pers: { aggr: 0.2, trade: 0.8 }, diff: 3,
      desc: 'オアシスの葡萄と文字の国。西遼に貢いでいる。' },
    { id: 'qarakhitai', n: '西遼', full: '西遼（カラ・キタイ）', col: '#8a6640', sp: 'steppe', cap: 'balasagun', pers: { aggr: 0.4, trade: 0.5 }, diff: 2,
      desc: '契丹の亡命王朝。中央アジアの宗主だが、力は衰えつつある。', aim: ['khwarazm'] },
    { id: 'khwarazm', n: 'ホラズム', full: 'ホラズム・シャー朝', col: '#e8762b', sp: 'islam', cap: 'gurganj', pers: { aggr: 0.8, trade: 0.6 }, play: 1, diff: 1,
      desc: '中央アジアからイランに広がる新興の大国。サマルカンドの紙とメルヴの馬。', aim: ['ghurid', 'qarakhitai', 'abbasid'] },
    { id: 'ghurid', n: 'ゴール朝', full: 'ゴール朝', col: '#9aa83a', sp: 'islam', cap: 'ghazni', pers: { aggr: 0.4, trade: 0.4 }, diff: 3,
      desc: '英主を失ったばかりのアフガンの王朝。' },
    { id: 'delhi', n: 'デリー', full: 'デリー・スルタン朝', col: '#1f8a5a', sp: 'islam', cap: 'delhi', pers: { aggr: 0.75, trade: 0.5 }, play: 1, diff: 1,
      desc: '奴隷出身の将アイバクが開いた、北インドの新しい王朝。', aim: ['chaulukya', 'yadava', 'ghurid'] },
    { id: 'chaulukya', n: 'チャウルキヤ', full: 'チャウルキヤ朝', col: '#d68fb0', sp: 'india', cap: 'cambay', pers: { aggr: 0.2, trade: 0.8 }, diff: 3,
      desc: 'グジャラートの港の王国。' },
    { id: 'yadava', n: 'ヤーダヴァ', full: 'ヤーダヴァ朝', col: '#b86b2d', sp: 'india', cap: 'devagiri', pers: { aggr: 0.5, trade: 0.4 }, diff: 3,
      desc: 'デカン高原の王国。' },
    { id: 'hoysala', n: 'ホイサラ', full: 'ホイサラ朝', col: '#c94f8f', sp: 'india', cap: 'dorasamudra', pers: { aggr: 0.4, trade: 0.5 }, diff: 3,
      desc: '石の寺院で名高い南インドの王国。' },
    { id: 'chola', n: 'チョーラ', full: 'チョーラ朝', col: '#8f3fb0', sp: 'india', cap: 'thanjavur', pers: { aggr: 0.4, trade: 0.7 }, play: 1, diff: 2,
      desc: 'かつて海の向こうまで遠征した南インドの王朝。', aim: ['hoysala'] },
    { id: 'khmer', n: 'クメール', full: 'クメール王朝', col: '#d6a032', sp: 'nankai', cap: 'angkor', pers: { aggr: 0.5, trade: 0.5 }, play: 1, diff: 2,
      desc: '大王ジャヤーヴァルマン7世のもと、アンコールの都が最も輝く時代。', aim: ['daiviet', 'pagan'] },
    { id: 'pagan', n: 'パガン', full: 'パガン朝', col: '#a83a3a', sp: 'nankai', cap: 'pagan', pers: { aggr: 0.3, trade: 0.5 }, diff: 3,
      desc: '仏塔が林立するエーヤワディー川の王国。' },
    { id: 'daiviet', n: '大越', full: '大越（李朝）', col: '#e0d050', sp: 'han', cap: 'thanglong', pers: { aggr: 0.3, trade: 0.5 }, diff: 3,
      desc: '紅河の王国。王朝の力は弱まっている。' },
    { id: 'srivijaya', n: 'シュリーヴィジャヤ', full: 'シュリーヴィジャヤ', col: '#3aa8d6', sp: 'nankai', cap: 'palembang', pers: { aggr: 0.2, trade: 0.95 }, diff: 3,
      desc: 'マラッカ海峡を押さえる海の王国。' },
    { id: 'abbasid', n: 'アッバース朝', full: 'アッバース朝', col: '#555555', sp: 'islam', cap: 'baghdad', pers: { aggr: 0.2, trade: 0.7 }, diff: 3,
      desc: '権威を取りもどしつつあるバグダードのカリフ。' },
    { id: 'ayyubid', n: 'アイユーブ朝', full: 'アイユーブ朝', col: '#d9c35a', sp: 'islam', cap: 'cairo', pers: { aggr: 0.5, trade: 0.8 }, play: 1, diff: 2,
      desc: 'サラディンの弟アーディルが束ねる。香辛料の道の出口を握る。', aim: ['jerusalem'] },
    { id: 'jerusalem', n: 'エルサレム王国', full: 'エルサレム王国', col: '#e8e2d0', sp: 'europe', cap: 'acre', pers: { aggr: 0.3, trade: 0.7 }, diff: 3,
      desc: '十字軍の国の名残。アッコンの港だけが残る。' },
    { id: 'rum', n: 'ルーム', full: 'ルーム・セルジューク朝', col: '#4f8fb0', sp: 'islam', cap: 'konya', pers: { aggr: 0.55, trade: 0.6 }, diff: 2,
      desc: 'アナトリアの高原に立つトルコ人の国。', aim: ['nicaea'] },
    { id: 'georgia', n: 'ジョージア', full: 'ジョージア王国', col: '#b03030', sp: 'europe', cap: 'tbilisi', pers: { aggr: 0.5, trade: 0.5 }, diff: 2,
      desc: '女王タマルのもとで黄金時代を迎えたカフカスの王国。' },
    { id: 'nicaea', n: 'ニカイア', full: 'ニカイア帝国', col: '#8a3fa0', sp: 'europe', cap: 'nicaea', pers: { aggr: 0.5, trade: 0.5 }, diff: 3,
      desc: '都を追われたビザンツの亡命政権。', aim: ['latin'] },
    { id: 'latin', n: 'ラテン帝国', full: 'ラテン帝国', col: '#b8b8d8', sp: 'europe', cap: 'constantinople', pers: { aggr: 0.5, trade: 0.6 }, diff: 2,
      desc: '十字軍がコンスタンティノープルを奪って建てた国。' },
    { id: 'bulgaria', n: 'ブルガリア', full: 'ブルガリア帝国', col: '#6a9a4a', sp: 'europe', cap: 'tarnovo', pers: { aggr: 0.7, trade: 0.3 }, diff: 3,
      desc: 'ラテン皇帝を破ったカロヤンの国。', aim: ['latin'] },
    { id: 'kipchak', n: 'キプチャク', full: 'キプチャク（クマン）', col: '#b0a46a', sp: 'steppe', cap: 'kotyan', pers: { aggr: 0.6, trade: 0.4 }, diff: 2,
      desc: '黒海の北に広がる草原の遊牧民。' },
    { id: 'rus', n: 'ルーシ', full: 'ルーシ諸公（ウラジーミル大公国）', col: '#5a7fc0', sp: 'europe', cap: 'vladimir', pers: { aggr: 0.4, trade: 0.6 }, diff: 2,
      desc: '森の国々。毛皮をノヴゴロドから西へ送る。' },
    { id: 'hungary', n: 'ハンガリー', full: 'ハンガリー王国', col: '#c05a3a', sp: 'europe', cap: 'esztergom', pers: { aggr: 0.5, trade: 0.4 }, diff: 3,
      desc: 'ドナウの平原の王国。金の鉱山を持つ。' },
    { id: 'venice', n: 'ヴェネツィア', full: 'ヴェネツィア共和国', col: '#b02a3a', sp: 'europe', cap: 'venice', pers: { aggr: 0.3, trade: 1.0 }, play: 1, diff: 3,
      desc: '潟の上の商人の共和国。地中海を船で結び、富で世界を動かす。', aim: ['hungary'] },
    { id: 'hre', n: '神聖ローマ', full: '神聖ローマ帝国', col: '#e8c840', sp: 'europe', cap: 'cologne', pers: { aggr: 0.5, trade: 0.5 }, diff: 2,
      desc: '皇帝の座をめぐって割れる、アルプスの北と南の帝国。' },
    { id: 'france', n: 'フランス', full: 'フランス王国', col: '#3a5ac8', sp: 'europe', cap: 'paris', pers: { aggr: 0.6, trade: 0.5 }, play: 1, diff: 2,
      desc: '尊厳王フィリップ2世がノルマンディーを取りもどした。次はイングランドと決着を。', aim: ['england'] },
    { id: 'england', n: 'イングランド', full: 'イングランド王国', col: '#c83a3a', sp: 'europe', cap: 'london', pers: { aggr: 0.5, trade: 0.6 }, diff: 2,
      desc: '大陸の領地を失いつつあるジョン王の国。', aim: ['france'] },
    { id: 'castile', n: 'カスティーリャ', full: 'カスティーリャ王国', col: '#8a4ac8', sp: 'europe', cap: 'toledo', pers: { aggr: 0.55, trade: 0.4 }, diff: 2,
      desc: 'イベリアの南へ進もうとするキリスト教の王国。', aim: ['almohad'] },
    { id: 'almohad', n: 'ムワッヒド朝', full: 'ムワッヒド朝', col: '#3a8a6a', sp: 'islam', cap: 'marrakesh', pers: { aggr: 0.5, trade: 0.5 }, diff: 2,
      desc: 'マグリブとアンダルスにまたがる大国。サハラの金を握る。', aim: ['castile'] },
    { id: 'sicily', n: 'シチリア', full: 'シチリア王国', col: '#d0802a', sp: 'europe', cap: 'palermo', pers: { aggr: 0.4, trade: 0.7 }, play: 1, diff: 3,
      desc: '12歳の王フェデリーコ。アラブとラテンとギリシアの文化が交わる島。' },
    { id: 'papal', n: '教皇領', full: '教皇領', col: '#f0dca0', sp: 'europe', cap: 'rome', pers: { aggr: 0.1, trade: 0.5 }, diff: 3,
      desc: '教皇インノケンティウス3世。剣より言葉で王たちを動かす。' }
  ];
  D.FREE = { id: 'free', n: '独立勢力', full: '独立勢力', col: '#9a948a' };

  // ---------- 都市 ----------
  // sp 文化圏 / g 特産品 / port 港町 / pop 人口（万） / cul 文化 / wall 城壁 / o 持ち主
  const C = (id, n, lon, lat, sp, g, port, pop, cul, wall, o, extra) => Object.assign({ id, n, lon, lat, sp, g, port: !!port, pop, cul, wall, o }, extra || {});
  D.cities = [
    // 日本
    C('kamakura', '鎌倉', 139.55, 35.32, 'wa', 'horse', 1, 5, 40, 1, 'kamakura'),
    C('kyoto', '京都', 135.76, 35.01, 'wa', 'tea', 1, 12, 70, 0, 'kamakura'),
    C('hakata', '博多', 130.40, 33.59, 'wa', 'iron', 1, 4, 35, 0, 'kamakura'),
    C('hiraizumi', '平泉', 141.13, 38.99, 'wa', 'gold', 1, 3, 45, 0, 'kamakura'),
    C('ezo', '蝦夷', 141.35, 43.06, 'wa', 'fur', 1, 1, 10, 0, 'free'),
    // 朝鮮半島
    C('kaegyong', '開京', 126.55, 37.97, 'han', 'porcelain', 1, 15, 60, 2, 'goryeo'),
    C('seogyeong', '西京', 125.75, 39.03, 'han', 'paper', 0, 5, 40, 1, 'goryeo'),
    C('gyeongju', '慶州', 129.21, 35.85, 'han', 'iron', 1, 6, 55, 1, 'goryeo'),
    // 金
    C('zhongdu', '中都', 116.40, 39.90, 'han', 'silk', 0, 40, 65, 3, 'jin'),
    C('kaifeng', '開封', 114.35, 34.79, 'han', 'porcelain', 0, 60, 80, 2, 'jin'),
    C('datong', '大同', 113.30, 40.08, 'han', 'iron', 0, 12, 45, 2, 'jin'),
    C('liaoyang', '遼陽', 123.17, 41.27, 'han', 'fur', 0, 10, 35, 1, 'jin'),
    C('huining', '会寧', 126.97, 45.50, 'han', 'horse', 0, 5, 20, 1, 'jin'),
    C('taiyuan', '太原', 112.55, 37.87, 'han', 'paper', 0, 18, 50, 2, 'jin'),
    C('jingzhao', '京兆', 108.94, 34.34, 'han', 'silk', 0, 25, 70, 2, 'jin'),
    // 南宋
    C('linan', '臨安', 120.15, 30.27, 'han', 'silk', 1, 120, 90, 2, 'song'),
    C('mingzhou', '明州', 121.55, 29.87, 'han', 'porcelain', 1, 20, 55, 1, 'song'),
    C('quanzhou', '泉州', 118.59, 24.91, 'han', 'tea', 1, 40, 60, 1, 'song'),
    C('guangzhou', '広州', 113.26, 23.13, 'han', 'porcelain', 1, 30, 55, 1, 'song'),
    C('jiankang', '建康', 118.78, 32.06, 'han', 'silk', 0, 40, 70, 2, 'song'),
    C('xiangyang', '襄陽', 112.12, 32.01, 'han', 'iron', 0, 15, 45, 3, 'song'),
    C('chengdu', '成都', 104.07, 30.67, 'han', 'tea', 0, 50, 70, 2, 'song'),
    C('tanzhou', '潭州', 112.94, 28.23, 'han', 'paper', 0, 25, 55, 1, 'song'),
    // 西夏
    C('xingqing', '興慶', 106.23, 38.49, 'han', 'horse', 0, 12, 45, 2, 'xixia'),
    C('liangzhou', '涼州', 102.64, 37.93, 'han', 'wine', 0, 6, 35, 1, 'xixia'),
    C('shazhou', '沙州', 94.66, 40.14, 'han', 'paper', 0, 3, 55, 1, 'xixia'),
    // モンゴル高原
    C('ordu', '大オルド', 109.2, 47.6, 'steppe', 'horse', 0, 3, 15, 0, 'mongol'),
    C('karakorum', 'カラコルム', 102.83, 47.20, 'steppe', 'fur', 0, 2, 20, 0, 'mongol'),
    C('altai', 'アルタイ', 91.6, 48.0, 'steppe', 'iron', 0, 1.5, 15, 0, 'mongol'),
    C('selenge', 'セレンゲ', 106.6, 50.6, 'steppe', 'fur', 0, 1.5, 12, 0, 'mongol'),
    C('kyrgyz', 'キルギス', 91.4, 53.7, 'steppe', 'fur', 0, 1.5, 10, 0, 'free'),
    C('ongud', 'オングト', 111.6, 41.3, 'steppe', 'horse', 0, 2, 25, 0, 'free'),
    C('lhasa', 'ラサ', 91.1, 29.65, 'india', 'gold', 0, 3, 50, 0, 'free'),
    // 西域・中央アジア
    C('beshbalik', 'ビシュバリク', 89.2, 44.1, 'steppe', 'horse', 0, 4, 40, 1, 'uyghur'),
    C('qocho', '高昌', 89.53, 42.85, 'steppe', 'wine', 0, 5, 45, 1, 'uyghur'),
    C('balasagun', 'ベラサグン', 75.25, 42.75, 'steppe', 'horse', 0, 6, 35, 1, 'qarakhitai'),
    C('kashgar', 'カシュガル', 75.99, 39.47, 'islam', 'cotton', 0, 8, 45, 1, 'qarakhitai'),
    C('khotan', 'ホータン', 79.92, 37.11, 'islam', 'gold', 0, 5, 40, 1, 'qarakhitai'),
    C('gurganj', 'ウルゲンチ', 59.4, 42.3, 'islam', 'fur', 0, 25, 55, 2, 'khwarazm'),
    C('bukhara', 'ブハラ', 64.42, 39.77, 'islam', 'cotton', 0, 25, 75, 2, 'khwarazm'),
    C('samarkand', 'サマルカンド', 66.96, 39.65, 'islam', 'paper', 0, 30, 75, 2, 'khwarazm'),
    C('merv', 'メルヴ', 61.83, 37.66, 'islam', 'horse', 0, 20, 65, 2, 'khwarazm'),
    C('nishapur', 'ニーシャープール', 58.8, 36.2, 'islam', 'silk', 0, 15, 65, 1, 'khwarazm'),
    C('rayy', 'ライ', 51.43, 35.6, 'islam', 'porcelain', 0, 20, 60, 1, 'khwarazm'),
    C('isfahan', 'イスファハーン', 51.67, 32.65, 'islam', 'cotton', 0, 18, 70, 1, 'khwarazm'),
    C('ghazni', 'ガズナ', 68.42, 33.55, 'islam', 'iron', 0, 10, 50, 2, 'ghurid'),
    C('herat', 'ヘラート', 62.2, 34.35, 'islam', 'wine', 0, 15, 60, 2, 'ghurid'),
    // インド
    C('delhi', 'デリー', 77.21, 28.61, 'india', 'cotton', 0, 20, 45, 2, 'delhi'),
    C('lahore', 'ラホール', 74.35, 31.55, 'india', 'iron', 0, 15, 55, 2, 'delhi'),
    C('kannauj', 'カナウジ', 79.92, 27.05, 'india', 'elephant', 0, 12, 55, 1, 'delhi'),
    C('gaur', 'ラクナウティ', 88.13, 24.87, 'india', 'cotton', 1, 10, 40, 1, 'delhi'),
    C('cambay', 'カンバート', 72.62, 22.3, 'india', 'cotton', 1, 10, 45, 1, 'chaulukya'),
    C('devagiri', 'デーヴァギリ', 75.21, 19.94, 'india', 'cotton', 0, 8, 40, 2, 'yadava'),
    C('warangal', 'ワランガル', 79.59, 17.97, 'india', 'iron', 0, 8, 45, 2, 'free'),
    C('dorasamudra', 'ドーラサムドラ', 75.99, 13.21, 'india', 'elephant', 0, 8, 60, 1, 'hoysala'),
    C('thanjavur', 'タンジャーヴール', 79.14, 10.79, 'india', 'spice', 1, 15, 70, 1, 'chola'),
    C('kanchi', 'カーンチー', 79.7, 12.83, 'india', 'cotton', 1, 8, 65, 1, 'chola'),
    C('calicut', 'カリカット', 75.78, 11.25, 'india', 'spice', 1, 6, 35, 0, 'free'),
    C('ceylon', 'ポロンナルワ', 80.8, 7.6, 'india', 'elephant', 1, 6, 55, 1, 'free'),
    // 東南アジア
    C('angkor', 'アンコール', 103.87, 13.41, 'nankai', 'elephant', 0, 50, 85, 2, 'khmer'),
    C('vijaya', 'ヴィジャヤ', 109.1, 13.9, 'nankai', 'incense', 1, 8, 50, 1, 'khmer'),
    C('lopburi', 'ロッブリー', 100.65, 14.8, 'nankai', 'cotton', 0, 6, 40, 1, 'khmer'),
    C('pagan', 'パガン', 94.86, 21.17, 'nankai', 'gold', 0, 15, 70, 1, 'pagan'),
    C('pegu', 'ペグー', 96.48, 17.33, 'nankai', 'elephant', 1, 5, 35, 0, 'pagan'),
    C('thanglong', '昇龍', 105.85, 21.03, 'han', 'silk', 1, 15, 50, 1, 'daiviet'),
    C('palembang', 'パレンバン', 104.75, -2.98, 'nankai', 'spice', 1, 10, 50, 1, 'srivijaya'),
    C('kedah', 'クダ', 100.4, 6.1, 'nankai', 'gold', 1, 4, 25, 0, 'srivijaya'),
    C('kediri', 'クディリ', 112.0, -7.8, 'nankai', 'spice', 1, 10, 45, 1, 'free'),
    // 中東
    C('baghdad', 'バグダード', 44.36, 33.31, 'islam', 'paper', 0, 40, 85, 2, 'abbasid'),
    C('basra', 'バスラ', 47.78, 30.5, 'islam', 'spice', 1, 15, 50, 1, 'abbasid'),
    C('mosul', 'モースル', 43.13, 36.34, 'islam', 'cotton', 0, 12, 55, 2, 'free'),
    C('tabriz', 'タブリーズ', 46.29, 38.08, 'islam', 'silk', 0, 10, 50, 1, 'free'),
    C('aden', 'アデン', 45.03, 12.79, 'islam', 'incense', 1, 5, 30, 1, 'free'),
    C('mecca', 'メッカ', 39.83, 21.42, 'islam', 'horse', 1, 6, 70, 1, 'free'),
    C('cairo', 'カイロ', 31.24, 30.04, 'islam', 'cotton', 1, 30, 75, 3, 'ayyubid'),
    C('alexandria', 'アレクサンドリア', 29.92, 31.2, 'islam', 'spice', 1, 12, 60, 2, 'ayyubid'),
    C('damascus', 'ダマスカス', 36.29, 33.51, 'islam', 'iron', 0, 15, 70, 2, 'ayyubid'),
    C('jerusalem', 'エルサレム', 35.23, 31.78, 'islam', null, 0, 3, 80, 2, 'ayyubid'),
    C('aleppo', 'アレッポ', 37.16, 36.2, 'islam', 'silk', 0, 12, 60, 3, 'ayyubid'),
    C('acre', 'アッコン', 35.07, 32.93, 'europe', 'glass', 1, 4, 40, 2, 'jerusalem'),
    C('konya', 'コンヤ', 32.48, 37.87, 'islam', 'horse', 0, 8, 50, 2, 'rum'),
    C('kayseri', 'カイセリ', 35.48, 38.73, 'islam', 'wool', 0, 5, 40, 1, 'rum'),
    C('tbilisi', 'トビリシ', 44.79, 41.72, 'europe', 'wine', 0, 8, 60, 2, 'georgia'),
    C('ani', 'アニ', 43.57, 40.51, 'europe', 'iron', 0, 5, 50, 2, 'georgia'),
    C('trebizond', 'トレビゾンド', 39.72, 41.0, 'europe', 'gold', 1, 4, 45, 2, 'free'),
    // 東欧・ビザンツ
    C('nicaea', 'ニカイア', 29.72, 40.43, 'europe', 'silk', 1, 4, 55, 2, 'nicaea'),
    C('smyrna', 'スミルナ', 27.14, 38.42, 'europe', 'wine', 1, 3, 35, 1, 'nicaea'),
    C('constantinople', 'コンスタンティノープル', 28.98, 41.01, 'europe', 'silk', 1, 15, 85, 3, 'latin'),
    C('thessalonica', 'テッサロニキ', 22.94, 40.64, 'europe', 'wine', 1, 8, 55, 2, 'latin'),
    C('tarnovo', 'タルノヴォ', 25.63, 43.08, 'europe', 'horse', 0, 4, 40, 2, 'bulgaria'),
    C('sudak', 'スダク', 34.97, 44.85, 'steppe', 'fur', 1, 2, 25, 1, 'kipchak'),
    C('kotyan', 'ドン河畔', 40.5, 48.5, 'steppe', 'horse', 0, 2, 15, 0, 'kipchak'),
    C('saqsin', 'サクスィン', 47.9, 46.4, 'steppe', 'fur', 0, 2, 20, 0, 'kipchak'),
    C('bolghar', 'ブルガール', 49.07, 54.98, 'islam', 'fur', 0, 5, 40, 1, 'free'),
    C('vladimir', 'ウラジーミル', 40.4, 56.13, 'europe', 'fur', 0, 3, 45, 1, 'rus'),
    C('novgorod', 'ノヴゴロド', 31.27, 58.52, 'europe', 'fur', 0, 3, 40, 1, 'rus'),
    C('kyiv', 'キエフ', 30.52, 50.45, 'europe', null, 0, 5, 55, 1, 'rus'),
    C('esztergom', 'エステルゴム', 18.74, 47.79, 'europe', 'gold', 0, 3, 40, 1, 'hungary'),
    // 西欧
    C('venice', 'ヴェネツィア', 12.34, 45.44, 'europe', 'glass', 1, 8, 70, 1, 'venice'),
    C('zara', 'ザラ', 15.23, 44.12, 'europe', null, 1, 1.5, 30, 1, 'venice'),
    C('candia', 'カンディア', 25.13, 35.34, 'europe', 'wine', 1, 2, 35, 1, 'venice'),
    C('cologne', 'ケルン', 6.96, 50.94, 'europe', 'wine', 0, 4, 55, 2, 'hre'),
    C('milan', 'ミラノ', 9.19, 45.46, 'europe', 'iron', 0, 6, 55, 2, 'hre'),
    C('prague', 'プラハ', 14.42, 50.08, 'europe', 'gold', 0, 2, 40, 1, 'hre'),
    C('vienna', 'ウィーン', 16.37, 48.21, 'europe', 'wool', 0, 2, 35, 1, 'hre'),
    C('lubeck', 'リューベック', 10.69, 53.87, 'europe', 'fur', 1, 1.5, 25, 1, 'hre'),
    C('paris', 'パリ', 2.35, 48.86, 'europe', 'wine', 0, 10, 70, 2, 'france'),
    C('rouen', 'ルーアン', 1.1, 49.44, 'europe', 'wool', 1, 4, 45, 2, 'france'),
    C('bruges', 'ブルッヘ', 3.22, 51.21, 'europe', 'wool', 1, 4, 45, 1, 'france'),
    C('toulouse', 'トゥールーズ', 1.44, 43.6, 'europe', 'wine', 0, 3, 50, 1, 'free'),
    C('london', 'ロンドン', -0.13, 51.5, 'europe', 'wool', 1, 4, 50, 2, 'england'),
    C('york', 'ヨーク', -1.08, 53.96, 'europe', 'wool', 0, 1, 35, 1, 'england'),
    C('dublin', 'ダブリン', -6.26, 53.35, 'europe', 'horse', 1, 1, 25, 1, 'england'),
    C('bordeaux', 'ボルドー', -0.58, 44.84, 'europe', 'wine', 1, 2, 40, 1, 'england'),
    C('toledo', 'トレド', -4.03, 39.86, 'europe', 'iron', 0, 4, 60, 2, 'castile'),
    C('burgos', 'ブルゴス', -3.7, 42.34, 'europe', 'wool', 0, 1.5, 40, 1, 'castile'),
    C('lisbon', 'リスボン', -9.14, 38.72, 'europe', null, 1, 2, 35, 1, 'free'),
    C('barcelona', 'バルセロナ', 2.17, 41.39, 'europe', 'wool', 1, 3, 45, 1, 'free'),
    C('pisa', 'ピサ', 10.4, 43.72, 'europe', 'iron', 1, 2, 45, 1, 'free'),
    C('rome', 'ローマ', 12.5, 41.9, 'europe', null, 0, 3, 90, 1, 'papal'),
    C('naples', 'ナポリ', 14.27, 40.85, 'europe', 'wine', 1, 3, 50, 1, 'sicily'),
    C('palermo', 'パレルモ', 13.36, 38.12, 'europe', 'silk', 1, 8, 70, 2, 'sicily'),
    // 北アフリカ・アンダルス
    C('seville', 'セビーリャ', -5.98, 37.39, 'islam', 'silk', 1, 8, 60, 2, 'almohad'),
    C('cordoba', 'コルドバ', -4.78, 37.89, 'islam', 'paper', 0, 8, 70, 2, 'almohad'),
    C('fez', 'フェズ', -5.0, 34.03, 'islam', 'wool', 0, 12, 65, 2, 'almohad'),
    C('marrakesh', 'マラケシュ', -7.99, 31.63, 'islam', 'gold', 0, 15, 60, 2, 'almohad'),
    C('tunis', 'チュニス', 10.18, 36.8, 'islam', 'spice', 1, 8, 55, 2, 'almohad')
  ];

  // ---------- 人物（lead 統率 / pol 政治 / cha 魅力。f は仕える国、city は在野の居場所） ----------
  // trait：tax 税収 / trade 交易 / learn 学問 / faith 民心 / general 名将 / cavalry 騎兵 / siege 攻城 / diplo 外交 / art 文化 / sea 水軍 / build 普請
  D.TRAITS = {
    tax: { n: '能吏', d: '全都市の税収+10%' },
    trade: { n: '商才', d: '交易の収入+15%' },
    learn: { n: '学識', d: '学問+2（毎季）' },
    faith: { n: '徳望', d: '全都市の民心+4' },
    general: { n: '名将', d: '率いる軍勢の戦力+10%' },
    cavalry: { n: '騎兵の名手', d: '率いる騎馬の兵の戦力+15%' },
    siege: { n: '攻城の名手', d: '率いる軍勢は敵の城壁の守りを3割弱める' },
    diplo: { n: '外交', d: '贈り物の効き目+50%' },
    art: { n: '文雅', d: '全都市の文化の伸び+30%' },
    sea: { n: '水軍', d: '海路の移動力+1。率いる軍勢は海を渡っても弱らない' },
    build: { n: '普請上手', d: '施設の費用−15%' }
  };
  const P = (id, n, f, lead, pol, cha, born, die, trait, extra) => Object.assign({ id, n, f, lead, pol, cha, born, die, trait }, extra || {});
  D.people = [
    P('genghis', 'チンギス・カン', 'mongol', 98, 80, 97, 1162, 1227, 'general', { heir: 'ogedei', ruler: 1 }),
    P('jebe', 'ジェベ', 'mongol', 94, 35, 60, 1180, 1223, 'cavalry'),
    P('subutai', 'スブタイ', 'mongol', 97, 50, 55, 1175, 1248, 'general'),
    P('muqali', 'ムカリ', 'mongol', 92, 72, 80, 1170, 1223, 'siege'),
    P('boorchu', 'ボオルチュ', 'mongol', 85, 62, 75, 1162, 1227, null),
    P('jochi', 'ジョチ', 'mongol', 80, 55, 62, 1182, 1225, null),
    P('ogedei', 'オゴデイ', 'mongol', 72, 80, 90, 1186, 1241, 'diplo'),
    P('tolui', 'トルイ', 'mongol', 88, 52, 70, 1192, 1232, 'cavalry'),

    P('yoshitoki', '北条義時', 'kamakura', 82, 88, 70, 1163, 1224, 'tax', { heir: 'yasutoki', ruler: 1 }),
    P('sanetomo', '源実朝', 'kamakura', 25, 65, 88, 1192, 1219, 'art'),
    P('masako', '北条政子', 'kamakura', 40, 85, 92, 1157, 1225, 'faith'),
    P('wada', '和田義盛', 'kamakura', 86, 40, 65, 1147, 1213, 'general'),
    P('yasutoki', '北条泰時', 'kamakura', 80, 95, 88, 1183, 1242, 'tax'),
    P('miura', '三浦義村', 'kamakura', 76, 70, 55, 1168, 1239, 'sea'),

    P('choe', '崔忠献', 'goryeo', 80, 78, 55, 1149, 1219, 'tax', { heir: 'choeu', ruler: 1 }),
    P('choeu', '崔瑀', 'goryeo', 70, 80, 60, 1166, 1249, null),
    P('kimchwi', '金就礪', 'goryeo', 85, 60, 70, 1172, 1234, 'general'),

    P('zhangzong', '章宗', 'jin', 50, 80, 72, 1168, 1208, null, { heir: 'weishao', ruler: 1 }),
    P('weishao', '衛紹王', 'jin', 30, 40, 40, 1168, 1213, null, { heir: 'xuanzong' }),
    P('xuanzong', '宣宗', 'jin', 40, 55, 45, 1163, 1224, null),
    P('pusan', '僕散揆', 'jin', 86, 70, 60, 1151, 1207, 'general'),
    P('zhuhu', '朮虎高琪', 'jin', 78, 40, 35, 1160, 1219, null),
    P('heshilie', '紇石烈執中', 'jin', 74, 45, 30, 1160, 1213, null),

    P('ningzong', '寧宗', 'song', 30, 50, 55, 1168, 1224, null, { heir: 'lizong', ruler: 1 }),
    P('lizong', '理宗', 'song', 30, 55, 50, 1205, 1264, null),
    P('hantuozhou', '韓侂冑', 'song', 62, 70, 50, 1152, 1207, null),
    P('shimiyuan', '史弥遠', 'song', 40, 88, 60, 1164, 1233, 'tax'),
    P('bizaiyu', '畢再遇', 'song', 89, 50, 62, 1147, 1217, 'general'),
    P('xinqiji', '辛棄疾', 'song', 86, 80, 82, 1140, 1207, 'art'),

    P('lianquan', '李安全', 'xixia', 50, 45, 40, 1170, 1211, null, { heir: 'zunxu', ruler: 1 }),
    P('zunxu', '李遵頊', 'xixia', 45, 60, 45, 1163, 1226, null),
    P('weiming', '嵬名令公', 'xixia', 76, 45, 50, 1170, 1227, null),

    P('barchuq', 'バルチュク', 'uyghur', 62, 62, 72, 1180, 1230, 'trade', { ruler: 1 }),
    P('zhilugu', '耶律直魯古', 'qarakhitai', 50, 50, 40, 1160, 1213, null, { heir: 'kuchlug', ruler: 1 }),
    P('kuchlug', 'クチュルク', 'qarakhitai', 82, 40, 42, 1175, 1218, 'cavalry'),

    P('muhammad2', 'ムハンマド2世', 'khwarazm', 80, 62, 48, 1169, 1220, null, { heir: 'jalal', ruler: 1 }),
    P('jalal', 'ジャラールッディーン', 'khwarazm', 94, 60, 86, 1199, 1231, 'general'),
    P('timurmalik', 'テムル・メリク', 'khwarazm', 88, 50, 72, 1180, 1222, 'general'),
    P('inalchuq', 'イナルチュク', 'khwarazm', 68, 40, 40, 1170, 1219, null),
    P('terken', 'テルケン・ハトゥン', 'khwarazm', 35, 78, 50, 1150, 1233, 'tax'),

    P('ghmahmud', 'ギヤースッディーン', 'ghurid', 58, 50, 42, 1180, 1212, null, { heir: 'yildiz', ruler: 1 }),
    P('yildiz', 'ユルドゥズ', 'ghurid', 76, 50, 40, 1165, 1216, null),

    P('aibak', 'アイバク', 'delhi', 88, 75, 80, 1150, 1210, null, { heir: 'iltutmish', ruler: 1 }),
    P('iltutmish', 'イルトゥトミシュ', 'delhi', 90, 85, 80, 1180, 1236, 'tax'),
    P('qabacha', 'クバーチャ', 'delhi', 74, 55, 50, 1170, 1228, null),

    P('bhima', 'ビーマ2世', 'chaulukya', 55, 50, 52, 1170, 1240, 'trade', { ruler: 1 }),
    P('jaitugi', 'ジャイトゥギ', 'yadava', 65, 55, 55, 1170, 1210, null, { heir: 'singhana', ruler: 1 }),
    P('singhana', 'シンガナ2世', 'yadava', 82, 70, 60, 1186, 1246, 'general'),
    P('ballala', 'バッラーラ2世', 'hoysala', 82, 66, 62, 1160, 1220, null, { heir: 'narasimha', ruler: 1 }),
    P('narasimha', 'ナラシンハ2世', 'hoysala', 70, 60, 55, 1185, 1235, null),
    P('kulothunga', 'クロートゥンガ3世', 'chola', 84, 72, 72, 1150, 1218, 'general', { heir: 'rajaraja', ruler: 1 }),
    P('rajaraja', 'ラージャラージャ3世', 'chola', 45, 45, 45, 1190, 1256, null),
    P('cholasea', 'ナラローカヴィーラ', 'chola', 72, 60, 55, 1170, 1230, 'sea'),

    P('jayavarman', 'ジャヤーヴァルマン7世', 'khmer', 86, 93, 96, 1122, 1218, 'faith', { heir: 'indravarman', ruler: 1 }),
    P('indravarman', 'インドラヴァルマン2世', 'khmer', 60, 60, 60, 1160, 1243, null),
    P('khmergen', 'シュリーンドラクマーラ', 'khmer', 78, 50, 60, 1170, 1230, 'general'),
    P('htilominlo', 'ティーローミンロー', 'pagan', 52, 72, 72, 1175, 1235, 'faith', { ruler: 1 }),
    P('lycaotong', '李高宗', 'daiviet', 30, 30, 32, 1173, 1210, null, { heir: 'lyhuetong', ruler: 1 }),
    P('lyhuetong', '李恵宗', 'daiviet', 35, 35, 40, 1194, 1226, null),
    P('srimaharaja', 'シュリー・マハーラージャ', 'srivijaya', 55, 60, 55, 1170, 1230, 'trade', { ruler: 1 }),

    P('nasir', 'ナースィル', 'abbasid', 58, 86, 80, 1158, 1225, 'diplo', { heir: 'zahir', ruler: 1 }),
    P('zahir', 'ザーヒル', 'abbasid', 40, 60, 70, 1176, 1226, null),
    P('adil', 'アーディル', 'ayyubid', 86, 92, 80, 1145, 1218, 'tax', { heir: 'kamil', ruler: 1 }),
    P('kamil', 'カーミル', 'ayyubid', 82, 86, 78, 1177, 1238, 'trade'),
    P('muazzam', 'ムアッザム', 'ayyubid', 84, 60, 60, 1176, 1227, 'general'),
    P('zahirghazi', 'ザーヒル・ガーズィー', 'ayyubid', 74, 70, 70, 1172, 1216, null),
    P('ibelin', 'ジャン・ディブラン', 'jerusalem', 70, 76, 76, 1179, 1236, 'diplo', { ruler: 1 }),
    P('kaykhusraw', 'カイホスロー1世', 'rum', 76, 60, 60, 1164, 1211, null, { heir: 'kaykaus', ruler: 1 }),
    P('kaykaus', 'カイカーウス1世', 'rum', 70, 65, 60, 1185, 1220, null, { heir: 'kayqubad' }),
    P('kayqubad', 'カイクバード1世', 'rum', 90, 86, 82, 1190, 1237, 'build'),
    P('tamar', 'タマル', 'georgia', 76, 90, 96, 1160, 1213, 'faith', { heir: 'giorgi4', ruler: 1 }),
    P('giorgi4', 'ギオルギ4世', 'georgia', 80, 50, 70, 1192, 1223, null),
    P('zakare', 'ザカリア', 'georgia', 88, 62, 60, 1160, 1212, 'general'),
    P('theodore', 'テオドロス1世', 'nicaea', 82, 76, 70, 1174, 1221, null, { heir: 'vatatzes', ruler: 1 }),
    P('vatatzes', 'ヨハネス・ヴァタツェス', 'nicaea', 86, 92, 82, 1192, 1254, 'tax'),
    P('henryh', 'アンリ・ド・エノー', 'latin', 86, 76, 82, 1176, 1216, 'general', { heir: 'peterc', ruler: 1 }),
    P('peterc', 'ピエール・ド・クルトネー', 'latin', 60, 50, 50, 1155, 1219, null),
    P('boniface', 'ボニファッチョ', 'latin', 80, 60, 65, 1150, 1207, null),
    P('kaloyan', 'カロヤン', 'bulgaria', 90, 60, 48, 1170, 1207, 'general', { heir: 'boril', ruler: 1 }),
    P('boril', 'ボリル', 'bulgaria', 60, 50, 40, 1175, 1218, null),
    P('koten', 'コチャン', 'kipchak', 75, 40, 62, 1170, 1241, 'cavalry', { ruler: 1 }),
    P('vsevolod', 'フセヴォロド大巣公', 'rus', 70, 76, 70, 1154, 1212, null, { heir: 'yuri2', ruler: 1 }),
    P('yuri2', 'ユーリー2世', 'rus', 60, 60, 55, 1188, 1238, null),
    P('mstislav', 'ムスチスラフ勇敢公', 'rus', 92, 40, 72, 1180, 1228, 'general'),
    P('andrew2', 'アンドラーシュ2世', 'hungary', 60, 40, 62, 1177, 1235, null, { heir: 'bela4', ruler: 1 }),
    P('bela4', 'ベーラ4世', 'hungary', 70, 75, 60, 1206, 1270, null),
    P('ziani', 'ピエトロ・ツィアーニ', 'venice', 55, 90, 76, 1150, 1229, 'trade', { heir: 'tiepolo', ruler: 1 }),
    P('zeno', 'マリーノ・ゼーノ', 'venice', 66, 70, 60, 1170, 1240, 'sea'),
    P('tiepolo', 'ヤコポ・ティエポロ', 'venice', 70, 80, 70, 1170, 1249, null),
    P('philipsw', 'フィリップ', 'hre', 76, 70, 70, 1177, 1208, null, { heir: 'otto4', ruler: 1 }),
    P('otto4', 'オットー4世', 'hre', 80, 50, 55, 1175, 1218, null),
    P('hermann', 'ヘルマン・フォン・ザルツァ', 'hre', 80, 78, 80, 1165, 1239, 'diplo'),
    P('philip2', 'フィリップ2世', 'france', 86, 95, 76, 1165, 1223, 'tax', { heir: 'louis8', ruler: 1 }),
    P('louis8', 'ルイ8世', 'france', 82, 70, 70, 1187, 1226, null),
    P('guerin', 'ゲラン', 'france', 60, 86, 62, 1157, 1227, 'build'),
    P('barres', 'ギヨーム・デ・バール', 'france', 88, 40, 65, 1160, 1234, 'cavalry'),
    P('john', 'ジョン', 'england', 55, 72, 30, 1166, 1216, null, { heir: 'henry3', ruler: 1 }),
    P('henry3', 'ヘンリー3世', 'england', 40, 55, 55, 1207, 1272, null),
    P('marshal', 'ウィリアム・マーシャル', 'england', 93, 76, 86, 1146, 1219, 'general'),
    P('alfonso8', 'アルフォンソ8世', 'castile', 83, 76, 76, 1155, 1214, 'general', { heir: 'fernando3', ruler: 1 }),
    P('fernando3', 'フェルナンド3世', 'castile', 90, 86, 86, 1199, 1252, null),
    P('rodrigo', 'ロドリゴ・ヒメネス', 'castile', 60, 86, 82, 1170, 1247, 'learn'),
    P('nasiralm', 'ムハンマド・ナースィル', 'almohad', 70, 60, 50, 1182, 1213, null, { heir: 'yusuf2', ruler: 1 }),
    P('yusuf2', 'ユースフ2世', 'almohad', 40, 45, 40, 1197, 1224, null),
    P('almoGen', 'アブー・サイード', 'almohad', 72, 50, 50, 1170, 1230, null),
    P('frederick', 'フェデリーコ', 'sicily', 86, 96, 86, 1194, 1250, 'learn', { ruler: 1 }),
    P('innocent', 'インノケンティウス3世', 'papal', 40, 95, 95, 1160, 1216, 'diplo', { heir: 'honorius', ruler: 1 }),
    P('honorius', 'ホノリウス3世', 'papal', 30, 80, 75, 1150, 1227, null),

    // 在野の人材（その都市を治めていると、学問所を建てるか、時がたつと仕官を願い出る）
    P('chucai', '耶律楚材', null, 45, 97, 85, 1190, 1244, 'tax', { city: 'zhongdu', from: 1210 }),
    P('qiuchuji', '丘処機', null, 20, 70, 92, 1148, 1227, 'faith', { city: 'zhongdu', from: 1206 }),
    P('yuanhaowen', '元好問', null, 30, 78, 80, 1190, 1257, 'art', { city: 'taiyuan', from: 1212 }),
    P('chenheshang', '完顔陳和尚', null, 92, 40, 70, 1192, 1232, 'cavalry', { city: 'kaifeng', from: 1214 }),
    P('zhaorugua', '趙汝适', null, 35, 80, 65, 1170, 1231, 'trade', { city: 'quanzhou', from: 1206 }),
    P('luyou', '陸游', null, 50, 75, 85, 1125, 1210, 'art', { city: 'linan', from: 1206 }),
    P('menggong', '孟珙', null, 94, 70, 75, 1195, 1246, 'general', { city: 'xiangyang', from: 1215 }),
    P('eisai', '栄西', null, 15, 70, 85, 1141, 1215, 'faith', { city: 'hakata', from: 1206 }),
    P('chomei', '鴨長明', null, 15, 60, 70, 1155, 1216, 'learn', { city: 'kyoto', from: 1206 }),
    P('teika', '藤原定家', null, 15, 72, 78, 1162, 1241, 'art', { city: 'kyoto', from: 1208 }),
    P('unkei', '運慶', null, 10, 55, 80, 1150, 1223, 'build', { city: 'kamakura', from: 1206 }),
    P('yigyubo', '李奎報', null, 30, 82, 75, 1168, 1241, 'learn', { city: 'kaegyong', from: 1206 }),
    P('tatatonga', 'タタ・トンガ', null, 25, 80, 60, 1170, 1230, 'learn', { city: 'beshbalik', from: 1206 }),
    P('kubra', 'ナジュムッディーン・クブラー', null, 30, 60, 92, 1145, 1221, 'faith', { city: 'gurganj', from: 1206 }),
    P('attar', 'アッタール', null, 15, 65, 88, 1145, 1221, 'art', { city: 'nishapur', from: 1206 }),
    P('tusi', 'ナスィールッディーン・トゥースィー', null, 20, 92, 70, 1201, 1274, 'learn', { city: 'nishapur', from: 1220 }),
    P('razi', 'ファフルッディーン・ラーズィー', null, 20, 80, 75, 1149, 1210, 'learn', { city: 'herat', from: 1206 }),
    P('minhaj', 'ミンハージュ', null, 40, 78, 65, 1193, 1260, 'learn', { city: 'lahore', from: 1214 }),
    P('trandudo', '陳守度', null, 75, 90, 60, 1194, 1264, 'tax', { city: 'thanglong', from: 1210 }),
    P('yaqut', 'ヤークート', null, 25, 75, 70, 1179, 1229, 'trade', { city: 'baghdad', from: 1206 }),
    P('ibnathir', 'イブン・アスィール', null, 35, 80, 70, 1160, 1233, 'learn', { city: 'mosul', from: 1206 }),
    P('ibnarabi', 'イブン・アラビー', null, 10, 60, 95, 1165, 1240, 'faith', { city: 'mecca', from: 1206 }),
    P('abdullatif', 'アブドゥッラティーフ', null, 15, 78, 70, 1162, 1231, 'learn', { city: 'cairo', from: 1206 }),
    P('rustaveli', 'ルスタヴェリ', null, 30, 70, 88, 1165, 1220, 'art', { city: 'tbilisi', from: 1206 }),
    P('brienne', 'ジャン・ド・ブリエンヌ', null, 82, 55, 70, 1170, 1237, 'general', { city: 'acre', from: 1210 }),
    P('asen2', 'イヴァン・アセン2世', null, 88, 85, 85, 1190, 1241, 'general', { city: 'kyiv', from: 1210 }),
    P('dominic', 'ドミニコ', null, 10, 65, 90, 1170, 1221, 'faith', { city: 'toulouse', from: 1206 }),
    P('francis', 'アッシジのフランチェスコ', null, 5, 55, 98, 1181, 1226, 'faith', { city: 'rome', from: 1209 }),
    P('fibonacci', 'フィボナッチ', null, 15, 85, 70, 1170, 1250, 'trade', { city: 'pisa', from: 1206 }),
    P('grosseteste', 'グロステスト', null, 15, 85, 70, 1175, 1253, 'learn', { city: 'london', from: 1206 }),
    P('mscot', 'マイケル・スコット', null, 10, 80, 60, 1175, 1232, 'learn', { city: 'toledo', from: 1212 }),
    P('albertus', 'アルベルトゥス・マグヌス', null, 10, 88, 70, 1200, 1280, 'learn', { city: 'cologne', from: 1222 }),
    P('villard', 'ヴィラール・ド・オヌクール', null, 30, 75, 60, 1200, 1250, 'build', { city: 'paris', from: 1218 }),
    P('baitar', 'イブン・アル＝バイタール', null, 10, 75, 60, 1197, 1248, 'learn', { city: 'seville', from: 1216 }),
    P('pegugen', 'ナラパティ', null, 70, 50, 50, 1180, 1240, 'general', { city: 'pagan', from: 1212 }),
    P('srivsea', 'チャンドラバーヌ', null, 72, 60, 60, 1190, 1262, 'sea', { city: 'palembang', from: 1215 })
  ];

  // ---------- 海の道（港町どうし） ----------
  D.seaLanes = [
    ['ezo', 'hiraizumi'], ['kamakura', 'kyoto'], ['kyoto', 'hakata'], ['hakata', 'gyeongju'], ['hakata', 'mingzhou'], ['hakata', 'kaegyong'],
    ['kaegyong', 'mingzhou'], ['mingzhou', 'quanzhou'], ['quanzhou', 'guangzhou'], ['guangzhou', 'thanglong'], ['guangzhou', 'vijaya'],
    ['quanzhou', 'vijaya'], ['vijaya', 'palembang'], ['palembang', 'kedah'], ['palembang', 'kediri'], ['kedah', 'pegu'], ['kedah', 'ceylon'],
    ['kedah', 'thanjavur'], ['pegu', 'gaur'], ['gaur', 'kanchi'], ['ceylon', 'thanjavur'], ['ceylon', 'calicut'], ['calicut', 'cambay'],
    ['calicut', 'aden'], ['cambay', 'basra'], ['aden', 'mecca'], ['basra', 'aden'],
    ['alexandria', 'acre'], ['alexandria', 'candia'], ['candia', 'constantinople'], ['candia', 'venice'], ['acre', 'candia'],
    ['constantinople', 'thessalonica'], ['constantinople', 'smyrna'], ['constantinople', 'sudak'], ['constantinople', 'trebizond'],
    ['sudak', 'trebizond'], ['venice', 'zara'], ['venice', 'constantinople'], ['venice', 'palermo'], ['palermo', 'tunis'],
    ['palermo', 'naples'], ['pisa', 'barcelona'], ['pisa', 'palermo'], ['barcelona', 'seville'], ['tunis', 'barcelona'],
    ['seville', 'lisbon'], ['lisbon', 'bordeaux'], ['bordeaux', 'london'], ['london', 'bruges'], ['rouen', 'london'],
    ['bruges', 'lubeck'], ['lubeck', 'novgorod'], ['dublin', 'london'], ['alexandria', 'tunis'], ['smyrna', 'candia']
  ];
  // 陸の道の手直し（自動でつないだものに足す・外す）
  D.landAdd = [['kamakura', 'hiraizumi'], ['kyoto', 'kamakura'], ['ordu', 'ongud'], ['xingqing', 'ordu'], ['shazhou', 'qocho'],
    ['khotan', 'kashgar'], ['kashgar', 'balasagun'], ['samarkand', 'kashgar'], ['lhasa', 'chengdu'], ['herat', 'merv'], ['gurganj', 'saqsin'],
    ['bolghar', 'vladimir'], ['kotyan', 'saqsin'], ['tabriz', 'tbilisi'], ['zhongdu', 'liaoyang'], ['zhongdu', 'kaifeng'], ['delhi', 'lahore'], ['cairo', 'jerusalem'], ['mecca', 'damascus'], ['mecca', 'cairo']];
  D.landDel = [['lhasa', 'delhi'], ['lhasa', 'kannauj'], ['lhasa', 'gaur'], ['lhasa', 'khotan'], ['lhasa', 'pagan'], ['lhasa', 'shazhou']];

  // ---------- はじまりの国どうしの間柄 ----------
  D.startWars = [['song', 'jin'], ['france', 'england'], ['latin', 'bulgaria'], ['latin', 'nicaea'], ['khwarazm', 'ghurid'], ['delhi', 'ghurid']];
  D.startAllies = [['latin', 'venice'], ['france', 'hre'], ['papal', 'sicily']];
  D.startTribute = [['uyghur', 'qarakhitai']];    // [臣下, 宗主]
  D.startRel = [['georgia', 'rum', -40], ['kipchak', 'rus', -30], ['hungary', 'venice', -30], ['ayyubid', 'jerusalem', -30], ['castile', 'almohad', -40],
    ['mongol', 'jin', -30], ['mongol', 'xixia', -10], ['kamakura', 'song', 20], ['khmer', 'daiviet', -30], ['khmer', 'pagan', -10], ['nicaea', 'rum', -30]];

  // ---------- 称号 ----------
  D.titles = [
    { n: '小国', need: null },
    { n: '王国', need: { cities: 6 } },
    { n: '大国', need: { cities: 10, goods: 6, boons: 3 } },
    { n: '帝国', need: { cities: 16, goods: 9, boons: 5 } },
    { n: '世界帝国', need: { cities: 45, goods: 13, boons: 9 } }
  ];
  D.END_TURN = 80;    // 1225年冬で一区切り
})(typeof window !== 'undefined' ? window : globalThis);

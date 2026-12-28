/* 本編の台詞回しに寄せた研究室だけの寸劇。出来事・新しい三人は本編の確定設定ではない。 */
((C,H,P)=>{
  'use strict';
  const {rr,lg,e,at,star,glyph,glow}=P,{sin,cos,PI}=Math,{smooth,wave}=Uniform;
  const {text,roster}=C;
  const ink='#28223d',gold='#e5bd79',cream='#fffae9';
  const places={court:'学院の中庭',class:'ウル語教室',library:'大図書館',town:'ソルベリの町',forest:'シダルの森'};
  // 発話者、表情、聞き手の表情、台詞、固有のしぐさ
  const lines=[
    ['fin','axel','court','いつかの再戦',[
      [1,'unique','normal','やあ、平民。きょうは 風まで ぼくの味方だ。','unique'],
      [0,'think','brave','……その前髪、風と おなじ向きに 流してるんだね。'],
      [1,'wow','smile','わかるのかい？　鏡を 二枚も 使って……'],
      [1,'angry','happy','……こほん。そこまで 見ているなら、話が はやい。'],
      [0,'happy','unique','うん。もう一回、やろうか。']]],
    ['fin','morten','class','おいしい失敗',[
      [1,'normal','worry','フィン君。わたしのパンが、さっきから 天井を まわっているね。'],
      [0,'worry','think','ごめんなさい！　浮かせてから……風を、すこしだけ。'],
      [1,'laugh','wow','すこしだけ！　実にいい。失敗は、加点だ。'],
      [0,'smile','unique','……先生、もう一つ 持ってたんですか？'],
      [1,'unique','happy','これはね、追試用だよ。','unique']]],
    ['fin','brun','court','木剣の先',[
      [1,'brave','think','フィン。木剣の先ばかり 見てるね。わたしが 次に 何をする？'],
      [0,'wow','brave','……あ。足が 動いてない。先生、打つ気が ない？'],
      [1,'unique','normal','ふん。……まあ、わるくない。','unique'],
      [0,'happy','smile','いまの、もう一回 やってもらっても いいですか。'],
      [1,'laugh','wow','おや。見破った手に 二度も かかりたいのかい。']]],
    ['lotta','mirea','class','水の音',[
      [0,'happy','worry','ミレア！　そのちっちゃい瓶、なにが 入ってるの？','unique'],
      [1,'think','normal','……お水。いま、右の足を 上げてみて。'],
      [0,'wow','unique','こう？　……わっ、机が 鳴らなくなった！'],
      [1,'unique','smile','うん。床が ほんの少しだけ、傾いてる。','unique'],
      [0,'laugh','happy','すっごい！　うちの 金とこも 見にきて！']]],
    ['nils','orve','forest','地図にない音',[
      [0,'worry','think','……そこ、地図だと 行き止まりです。'],
      [1,'unique','normal','しっ。……もう一度、言ってくれるかね。'],
      [0,'wow','smile','……行き止まり。'],
      [1,'smile','think','ほら。きみの声が、向こうの谷から 帰ってきた。','unique'],
      [0,'unique','happy','……じゃあ、帰り道も、ありますね。']]],
    ['fin','tera','town','代金のかわりに',[
      [1,'wow','worry','おや、そこの子。ちょいと こっちに 肘を 貸しとくれ。'],
      [0,'worry','smile','えっ？　ぼく、まだ 何も 買って……'],
      [1,'unique','wow','三針、四針……はい。これで 杖を 振っても 平気。','unique'],
      [0,'happy','think','ほんとだ！　お代は いくらですか？'],
      [1,'laugh','smile','次に ほつれたら、どんな冒険で 破ったか 聞かせておくれ。']]],
    ['morten','brun','class','半分ずつ',[
      [1,'brave','worry','モルテン。実技の 的を 食べたのは、あんたかい。'],
      [0,'think','brave','……ふむ。どのへんまでが、的だったのかね。'],
      [1,'angry','normal','パンの、白い丸を 描いたほうだよ。'],
      [0,'unique','wow','よかった。そちらは、ちゃんと 半分 残してある。','unique'],
      [1,'unique','worry','じゃあ 残りは、あんたが 持って立ちな。','unique']]]
  ];
  function plaque(c,x,y,w,h,light=false,r=16){
    rr(c,x,y+5,w,h,r,'#140e2366');
    rr(c,x,y,w,h,r,lg(c,0,y,0,y+h,...(light?['#fffdf6','#fff9eb','#f6e3bf']:['#43405deb','#201d39fa'])),ink,5);
    rr(c,x+4,y+4,w-8,h-8,r-3,null,light?'#bf915b':gold,1.8);
  }
  function badge(c,title,x,y,w=286){
    plaque(c,x-w/2,y-30,w,60);
    star(c,x-w/2+25,y,6,gold);star(c,x+w/2-25,y,6,gold);text(c,title,x,y,27,cream);
  }
  function dialogue(c,s){
    const scene=lines[s.pair], list=scene[4], n=s.line%list.length;
    const [speaker,expression,reaction,quote,move]=list[n], t=s.t;
    const chars=Array.from(quote),duration=Math.min(2.95,.085*chars.length+.12);
    const count=Math.min(chars.length,Math.floor(t/duration*chars.length)+1);
    const talk=count<chars.length&&!/[、。！？… 　]/.test(chars[count-1])?Math.abs(sin(t*16+sin(5*t))):0;
    c.fillStyle=lg(c,0,0,0,700,'#1b163738','#251e3688','#1c163aec');c.fillRect(0,0,1600,900);
    function bust(side){
      const id=scene[side], d=roster[id], active=side===speaker, sign=side?-1:1;
      const mood=active?expression:reaction;
      const h=1295*Math.pow(d.scale,.7), x=side?1224:376,top=42+(active?0:13);
      if(active)glow(c,x,320,394,'#ffd181',.18);
      c.save();c.beginPath();c.rect(0,0,1600,681);c.clip();
      if(!active)c.globalAlpha=.93;
      C.actor(c,id,x,h+top,h,{...s,t:active?t:Math.max(0,t-.43),look:.82*sign,turn:.66*sign,mood,
        scriptedGesture:active&&move==='unique'&&expression==='unique',pose:active?(move||'talk'):reaction==='wow'?'wow':'nod',talk:active?talk:0,shadow:false});
      c.restore();
    }
    bust(1-speaker);bust(speaker);
    plaque(c,30,663,1540,204,true,22);
    badge(c,roster[scene[speaker]].name,speaker?1224:376,659,334);
    text(c,(n+1)+' / '+list.length,1467,816,22,'#866648');
    let line='',y=739;
    c.font='650 36px "Yu Gothic UI","Hiragino Sans",sans-serif';
    for(const ch of chars.slice(0,count)){
      if(c.measureText(line+ch).width>1260&&!/[、。！？]/.test(ch)){
        text(c,line,110,y,36,ink,'left');line='';y+=58;
      }
      line+=ch;
    }
    text(c,line,110,y,36,ink,'left');
    if(count===chars.length)P.p(c,`M1516 ${809+3*sin(t*4)}h27l-14 16Z`,'#b77d3b');
    return [];
  }
  const guests={court:['axel','brun','mirea'],class:['mirea','morten','axel'],library:['orve','mirea','morten'],town:['tera','axel','mirea'],forest:['orve','brun','mirea']};
  const extras={
    court:[['flowerbed','花だん',615,554,23],['fountain','噴水',834,495,103],['stone','石',966,618,23],['puddle','水たまり',1280,591,13]],
    class:[['broom','ほうき',592,544,60],['globe','地球儀',778,550,55],['jarfrog','びんのカエル',961,615,32],['book','本',1270,582,25]],
    library:[['lantern','読書ランプ',605,547,56],['dict','大辞典',805,579,29],['bookpile','本の山',975,607,45],['book','本',1273,594,23]],
    town:[['anvil','金とこ',607,590,24],['well','井戸',863,504,75],['pumpkin','おばけカボチャ',950,615,58],['dough','パンの生地',1266,598,23]],
    forest:[['mushroom','ヒカリダケ',593,530,40],['mushring','きのこの輪',750,617,37],['log','倒れた丸太',973,585,22],['box','宝箱',1276,619,33]]
  };
  function prop(c,p,t,s={}){
    const [kind,,x,y]=p;
    at(c,x,y,1,0,()=>{
      if(kind!=='puddle')e(c,0,-1,42,10,'#24153344');
      H.propArt[kind](c,{t,s,seed:2,d:{},size:1});
    });
  }
  function members(s){
    const a=['fin','lotta','nils',...guests[s.place]];
    return a.concat(C.all.filter(id=>!a.includes(id))).slice(0,s.people);
  }
  function position(s,id){
    const i=members(s).indexOf(id);
    // 脇机より前に立つ両端。奥の列は壁と床の境界より下で接地させる。
    const desk=s.place==='class';
    const x=[449,299,137,1110,1286,desk?1430:1464,608,797,977][i];
    const y=[591,533,desk?630:604,545,s.place==='library'?523:470,desk?637:559,455,448,462][i];
    const origin=i<3?299:i<6?1286:813;
    return s.positions[id]||{x:origin+(x-origin)*s.space/100,y};
  }
  function ring(c,x,y,r,t){
    e(c,x,y,r,14,'#fff9b338','#2c1e37bb',7);e(c,x,y,r,14,null,'#98fff1',3.7);
    star(c,x+r*cos(t*3),y+14*sin(t*3),9,'#fffffa',t);
  }
  function field(c,s){
    const t=s.t,hits=[],marks=[],order=[],ids=members(s), tag=s.focus;
    extras[s.place].forEach((p,j)=>{
      const [,name,x,y,half]=p, id='obj'+j;
      order.push([y,()=>{
        if(tag===id)ring(c,x,y,58,t);
        prop(c,p,t,{wet:1,light:1,flower:1});
        hits.push({id,name,x:x-65,y:y-half*2-6,w:130,h:half*2+24});
      }]);
    });
    ids.forEach((id,j)=>{
      const {x,y}=position(s,id),d=roster[id], h=238*s.size/100*d.scale*(j>5?.78:1);
      const who=s.selected===id, turn=j<3?.55:-.55;
      order.push([y,()=>{
        if(id===tag)ring(c,x,y,h*.194,t);
        C.actor(c,id,x,y,h,{...s,t:(t+.19*j)%4,pose:who?s.pose:'idle',mood:who?s.mood:'normal',turn,look:turn*.75});
        hits.push({id,name:d.name,x:x-.188*h,y:y-h,w:.376*h,h});
        if(s.names)marks.push({id,x,y:y-h-20});
      }]);
    });
    order.sort(([a],[b])=>a-b).forEach(([,f])=>f());
    for(const m of marks)C.label(c,m.id,m.x,Math.max(116,m.y),19,true,false);
    const focused=hits.find(x=>x.id===tag);
    badge(c,places[s.place],193,54,336);
    if(focused)badge(c,focused.name+' を選択中',1377,54,390);
    else badge(c,'しらべる',1460,54,218);
    plaque(c,20,663,1560,220,true);
    text(c,'どれを',58,697,22,ink,'left');text(c,'どうする',468,697,22,ink,'left');
    [[53,357],[462,748]].forEach(([x,w])=>rr(c,x,719,w,51,8,'#fffef9','#bf9566',1.8));
    text(c,focused?.name||'ものを さわる',77,744,23,ink,'left');
    text(c,'→',435,744,30,ink);text(c,'言葉を えらぶ',484,744,24,'#71675a','left');
    H.WORD_ORDER.slice(0,11).forEach((id,j)=>{
      const x=54+j*106,w=H.WORDS[id];
      rr(c,x,787,94,75,10,lg(c,0,787,0,862,'#fffeff','#fff0ce'),w.hue,2);
      glyph(c,id,x+47,811,32,w.hue,2.2);text(c,w.kana,x+47,844,19,ink);
    });
    plaque(c,1242,713,300,146);star(c,1392,749,10,gold);text(c,'となえる',1392,803,35,cream);
    return hits;
  }

  const shows=['空を飛ぶ茶わん','木剣の先を見る','フィンとアクセルの決闘','花の降る教室'];
  function bolt(c,from,x,y,t,w){
    if(!from)return;
    const color={ruf:'#7dffeb',ig:'#ff913c',ak:'#75dcff',vel:'#a3ecfa'}[w];
    const a=wave(t,.62,1.49,1.85,2.44), u=(t-1.78)/.69;
    if(a>0)at(c,from.x,from.y,a,0,()=>{
      glow(c,0,0,118,color,.79);
      e(c,0,0,43,43,'#24345b80','#ffefb6',3);
      for(let i=0;i<9;i++){
        const v=i*PI*2/9-t*2.5,r=44+12*sin(t*7+i);
        star(c,r*cos(v),r*sin(v),i%2?7:4,cream,t);
      }
      glyph(c,w,0,0,54,'#423450',5);glyph(c,w,0,0,54,cream,2.2);
    });
    if(u>0&&u<1){
      const f=z=>[H.lerp(from.x,x,z),H.lerp(from.y,y,z)-sin(z*PI)*110];
      const tail=Array.from({length:22},(_,i)=>f(Math.max(0,u-(21-i)*.019)));
      const [a,b]=f(u);
      c.save();c.lineJoin=c.lineCap='round';
      for(const [col,lw] of [['#30214d77',16],[color,11],[cream,4]])P.line(c,tail,col,lw);
      for(let i=1;i<22;i+=2)star(c,tail[i][0],tail[i][1]+sin(i+t*23)*21,2+i*.21,i%4===1?color:cream,t);
      glow(c,a,b,110,color,.8);star(c,a,b,24,cream,t);c.restore();
    }
    if(u>=1&&u<2.28)H.magic.seal(c,{x,y,r:99,w,col:color},(u-1)/1.28);
  }
  function show(c,s){
    const t=s.t,duel=s.show===2,practice=s.show===1,garden=s.show===3;
    const scene=duel||practice?'court':'class';
    Atelier.land(c,scene,t);
    const person=(id,x,y,h,pose='idle',mood='normal',time=t,flip=false,turn=.72)=>
      C.actor(c,id,x,y,h*roster[id].scale,{...s,t:time<=4?time:time%4,turn:flip?-turn:turn,look:flip?-turn:turn,flip,pose,mood});
    let speaker,speech;
    if(duel){
      // 停止中の終端は後半4秒目。次の周回への折り返しは再生時計が行う。
      const half=t>=4,u=half?t-4:t,hit=u>2.38;
      const foe=person('axel',1260,618,401,half?(hit?'unique':'idle'):'cast',half&&hit?'unique':'brave',half&&hit?(u-2.38)*1.18:u,true,-.78);
      const fin=person('fin',319,618,392,half?'cast':hit?'hit':'idle',half?'brave':hit?'wow':'think',!half&&hit?(u-2.38)*1.78:u,true);
      bolt(c,half?fin.tip:foe.tip,half?1260:319,half?309:431,u,half?'ak':'ig');
      if(half&&hit){
        for(let i=0;i<24;i++){
          const a=i*2.41,p=smooth((u-2.44)/1.33);
          e(c,1260+sin(a)*p*125,306+p*(250+93*cos(a))-110*sin(p*PI),4,9,'#acf6ff','#478cce',1.3,a);
        }
      }
      badge(c,'フィン',315,144,238);badge(c,'アクセル',1260,144,239);
      [speaker,speech]=half?(hit?['アクセル','……ふん。きょうは 湿度が 高かっただけだ。']:['フィン','じゃあ、ぼくは……アク！']):['アクセル','ぼくの家の「イグ」を 見せてあげよう。'];
    }else{
      const teacher=practice?'brun':'morten', u=Math.min(3.99,t*.85),react=u>2.47, since=Math.max(0,(u-2.47)*1.63);
      const box=practice?'trunk':garden?'pot':'teacup';
      const w=practice?'vel':garden?'ak':'ruf',lift=react?smooth((u-2.47)*1.8):0;
      const X=practice?1057+lift*175:1020,Y=566-(garden?0:practice?sin(lift*PI)*114:lift*(201+12*sin(t*4)));
      const p=person(teacher,568,582,369,'cast',react?'smile':'brave',u);
      const kids=['nils','lotta','mirea','fin'];
      kids.forEach((id,i)=>person(id,[109,293,practice?1370:1230,1492][i],[632,537,554,638][i],276,react?['nod','joy','tilt','wow'][i]:'idle',react?['smile','happy','unique','wow'][i]:'normal',react?since+i*.13:u+.4*i,false,i<2?.87:-.87));
      e(c,X,567,(practice?90:56)-lift*14,12,'#36244766');
      at(c,X,Y,practice?1.48:1.94,practice?.16*sin(PI*lift):0,()=>H.propArt[box](c,{t,s:{wet:garden&&react},d:{},seed:4}));
      bolt(c,p.tip,practice?1057:1020,garden?456:529,u,w);
      if(garden&&react)for(let i=0;i<32;i++){
        const a=i*2.37,k=lift*(1+i%5*.1);
        e(c,1017+k*263*sin(a),458+k*136*cos(a)-245*sin(k*2.3),5,10,i%2?'#ffc3ba':'#fff7b8','#a85366',1,a+k*5);
      }
      [speaker,speech]=practice?['ブリュン先生',react?'……いまのは 風だ。剣は 一度も 当たっちゃいない。':'見る。決める。それから 唱える。……ヴェル！']:
        garden?(react?['ロッタ','わあっ！　先生、花びらが パンに のっかった！']:['モルテン先生','「アク」。たったひとことでも、相手が 植木鉢なら……']):
        ['モルテン先生',react?'では、あの高さで お茶を 飲むには？':'茶わん君。きょうは きみに 手伝ってもらおう。……ルフ。'];
    }
    badge(c,shows[s.show],800,56,507);
    plaque(c,47,665,1506,195,true);
    badge(c,speaker,301,666,334);
    text(c,speech,123,765,35,ink,'left');
    return [];
  }
  function stage(c,s){
    if(s.mode==='show')return show(c,s);
    Atelier.land(c,s.place,s.t);
    return s.mode==='dialog'?dialogue(c,s):field(c,s);
  }
  Object.assign(C,{lines,shows,places,stage,members,position});
})(Cast,HV,HV.pen);

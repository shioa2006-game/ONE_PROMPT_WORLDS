/* 第一章の見せ場を4秒の時刻から復元する。戦闘や探索の進行、所持品、セーブには触れない。
   背景・道具・敵・語彙・翻訳・着弾の環を本編から、静止背景の保持を Phase 1 から借りる。 */
((U,A,H)=>{
  'use strict';
  const P=H.pen,{rr,e,lg,star,glow,at,glyph,line}=P,{sin,cos,PI}=Math;
  const ink='#2a233e',brass='#ecbd73',cream='#fffae7',mint='#94f7d8';
  // 台本の抜粋は本編 story.js の到着時二場面と入学式から。話者・顔・台詞の順。
  U.dialogues=[
    [[1,'pain','ふんぬぬぬぬぬ……っ！ う、ごけ……っ！'],
     [1,'laugh','あっ、そこの きみ！ どいて！ ……じゃなくて、手伝って！ これ、寮まで 運ばないと いけないの！'],
     [0,'worry','ずいぶん重そうだけど……なにが 入ってるの？'],
     [1,'happy','ハンマー、六本！ あと 金とこ！ それと、くつした！']],
    [[2,'calm','……ひも、ついてたよ。'],[0,'wow','うわっ！？ い、いつから そこに！？'],[2,'calm','さいしょから。']],
    [[1,'angry','よし、わかった！ じゃあ わたしが呼ぶ！ ニルス！！'],[2,'wow','……はい。'],
     [1,'laugh','もう一回！ ニルス！！'],[2,'shy','……はい。']]
  ];
  U.spells=['ルフ　トランクを浮かべる','イグ　ろうそくに点火','アク　鉢植えに水をやる','イグ・ルフ　火を灯して浮かべる','シル → アク　草木すべてに水をやる'];
  const words=[['ruf'],['ig'],['ak'],['ig','ruf'],['ak']];
  const colors={ruf:'#98fff0',ig:'#ff9147',ak:'#81dfff'};
  // 物の種類、表示名、足元、タップの中心までの高さと半径、状態。配置の基準は places.js。
  const items={
    court:[['fountain','噴水',800,500,83,91,{wet:1}],['flowerbed','花だん',575,536,20,54,{flower:1}],
      ['flowerbed','花だん',1010,460,20,53],['lion','石の獅子',1220,500,53,90,{stone:1,sleep:1}],
      ['puddle','水たまり',1060,610,0,46,{wet:1}],['stone','石',640,610,22,37]],
    forest:[['mushroom','ヒカリダケ',470,480,37,38,{light:1}],['mushroom','ヒカリダケ',640,470,37,38,{light:1}],
      ['mushring','きのこの輪',560,620,37,58,{light:1}],['bigtree','森の古木',1050,470,72,61],
      ['owl','フクロウ',1020,330,34,38,{sleep:1}],['hedge','いばらの壁',1200,540,69,97],
      ['log','倒れた丸太',1020,598,20,58],['box','宝箱',1420,520,27,42]],
    class:[['broom','ほうき',538,470,60,45],['globe','地球儀',720,490,46,42],['dragonbone','竜の骨の標本',880,500,50,57],
      ['pot','鉢植え',640,560,42,36],['teacup','茶わん',1010,560,16,31],['stone','石',780,600,20,36],
      ['jarfrog','びんのカエル',1210,590,32,37,{sleep:1}],['book','本',960,610,17,40]],
    library:[['lantern','読書ランプ',560,500,32,39,{light:1}],['lantern','読書ランプ',1090,500,32,39,{light:1}],
      ['dict','大辞典',860,540,47,66],['bookpile','本の山',1180,600,37,41],['ladder','はしご',1450,450,98,70],
      ['bowl','硝子の水鉢',960,620,29,40,{wet:1}],['chainbook','眠る禁書',1330,590,40,44,{sleep:1}]],
    town:[['forge','鍛冶の炉',96,458,76,64,{fire:1}],['anvil','金とこ',72,576,23,45],
      ['lamp','街灯',608,448,135,38],['lamp','街灯',1230,448,135,38],['stonecat','ネコの石像',610,500,36,44,{stone:1}],
      ['well','井戸',960,500,72,75,{wet:1}],['pumpkin','おばけカボチャ',1080,620,50,62],['dough','パンの生地',1300,560,19,47]]
  };
  const spots={court:[430,580],forest:[350,590],class:[400,585],library:[400,590],town:[451,603]};
  const font='"Yu Gothic UI","Hiragino Sans",sans-serif';
  function text(c,str,x,y,n,col=ink,align='center',weight=700){
    c.font=weight+' '+n+'px '+font;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
  }
  function card(c,x,y,w,h,paper=false,rad=15) {
    const bg=lg(c,x,y,x,y+h,...(paper?['#fffdf4fa','#fff7e2fa','#f5debefe']:['#393455f8','#26233efc','#171629fa']));
    rr(c,x,y+4,w,h,rad,'#21133355');
    rr(c,x,y,w,h,rad,bg,ink,5);
    rr(c,x+3,y+3,w-6,h-6,rad-3,null,paper?'#c69258':brass,1.9);
  }
  function hud(c,where,hint){
    card(c,22,20,464,95);
    P.crest(c,61,67,1.69);
    text(c,where,101,49,20,'#ffe6ae','left');
    text(c,hint,101,84,24,cream,'left');
    ['地図','魔法書','設定'].forEach((s,j)=>{
      card(c,1234+j*117,20,108,62);
      text(c,s,1288+j*117,51,23,cream);
    });
  }
  function ring(c,x,y,r,t,color=mint){
    e(c,x,y,r,14,'#fafae63a','#33213f99',6);
    e(c,x,y,r,14,null,color,3);
    star(c,x+r*cos(t*3),y+14*sin(t*3),7,'#fffef1',t);
  }
  function prop(c,t,[id,name,x,y,h,r,s={}]) {
    at(c,x,y,id==='bigtree'?.9:1,0,()=>{
      if(!['owl','ladder','puddle'].includes(id))e(c,0,-2,r,9,'#21163848');
      (H.propArt[id]||H.beastArt[id])(c,{t,s,d:{},seed:3,mood:'normal',size:1});
    });
  }
  function field(c,v,s){
    const place=s.place,t=s.t,[x,y]=spots[place],space=s.space/100,h=s.size*2.38,objects=items[place];
    const pos=Math.max(x+(s.x||0),250*space+h*(v==='D'?.25:.39));
    U.targets=objects.map(([,name,x,y,h,r])=>({x,y:y-h,r,name}));
    const focus=U.targets[s.target],order=objects.map((entry,j)=>[entry[0]==='owl'?471:entry[3],()=>{
      if(s.target===j)ring(c,entry[2],entry[3],entry[5]+9,t);
      prop(c,t,entry);
    }]);
    // 同じ足元の y で物と生徒を並べる。倍率変更で隠れた対象も選択を試せる。
    for(let i=0;i<3;i++){
      const X=pos-[0,128,250][i]*space,Y=y+[0,-38,12][i]+(s.y||0);
      const turn=focus?H.clamp((focus.x-X)/250,-1,1):.28;
      order.push([Y,()=>(s.before?U.before:U).actor(c,i,v,{...s,turn,look:turn*.65},X,Y,h,!!s.flip)]);
    }
    order.sort(([a],[b])=>a-b).forEach(([,paint])=>paint());
    if(focus){
      const X=H.clamp(focus.x,112,1488),Y=focus.y-focus.r-48;
      card(c,X-94,Y-23,188,46,false,12);text(c,focus.name,X,Y,22,cream);
      P.p(c,`M${X-8} ${Y+24}h16l-8 11Z`,brass);
    }
    hud(c,H.scenes[place].name,focus?focus.name+' を選択中':'気になるものを しらべる');
    panel(c,focus?.name,[]);
  }
  function panel(c,who,cmd,selector='',battle=false){
    const deed=H.lang.deed(cmd);
    card(c,18,659,1564,227,true,19);
    text(c,'どれを',56,690,20,ink,'left');text(c,'どうする',482,690,20,ink,'left');
    for(const [x,w] of [[52,366],[478,758]])rr(c,x,711,w,55,10,'#fffef9','#c39868',2);
    if(selector)glyph(c,selector,85,738,33,H.WORDS[selector].hue,2);
    text(c,who||'ものを さわる',selector?116:73,739,24,who?ink:'#786e68','left');
    text(c,'→',447,735,35);
    if(cmd.length){
      cmd.forEach((key,i)=>glyph(c,key,511+i*43,738,34,H.WORDS[key].hue,2));
      text(c,H.lang.kana(cmd)+'　　'+deed,503+cmd.length*43,738,23,ink,'left');
    }else text(c,'言葉を えらぶ',503,738,24,'#786e68','left');
    const deck=H.WORD_ORDER.slice(0,10).concat(battle?'vita':'lumi');
    deck.forEach((key,i)=>{
      const x=53+i*109,a=H.WORDS[key],on=cmd.includes(key)||selector===key;
      rr(c,x,787,97,76,10,on?'#ffdf9a':lg(c,0,786,0,867,'#fffefa','#ffefcb'),a.hue,on?4.1:2.3);
      glyph(c,key,x+48,811,34,a.hue,2.2);text(c,a.kana,x+48,845,19);
    });
    card(c,1272,708,254,153);star(c,1399,747,10,brass);text(c,'となえる',1399,796,36,'#fff0ba');
    if(who&&cmd.length)text(c,who+'を '+deed,1229,689,22,'#77492e','right');
  }

  function dialogue(c,v,s){
    const pair=s.pair||0,lines=U.dialogues[pair],n=s.line||0,[who,emotion,quote]=lines[n%lines.length];
    const [left,right]=[[0,1],[0,2],[1,2]][pair],t=s.t;
    const count=Array.from(quote),duration=Math.min(2.95,count.length*.056+.26);
    const shown=Math.min(count.length,Math.floor(count.length*t/duration)+1);
    const pulse=t<duration&&shown<count.length&&!/[！、。！？… ]/.test(count[shown-1])?Math.abs(sin(t*15.5+sin(t*7.7))):0;
    const shade=lg(c,0,0,0,900,'#201c3944','#271c3c68','#1a1326cf');
    c.fillStyle=shade;c.fillRect(0,0,1600,900);
    function portrait(i){
      const speaker=i===who,side=i===left?1:-1;
      const mood=speaker?(s.mood&&s.mood!=='normal'?s.mood:emotion):
        ({pain:'worry',angry:'wow',happy:'wow',worry:'smile',laugh:'smile',shy:'smile',wow:'normal'}[emotion]||'normal');
      const H0=v==='A'?677:v==='C'?912:v==='B'?1472:1295;
      const h=H0*(i===1&&v!=='D'?.96:1),x=side===1?368:1232,y=h+36+(speaker?0:12);
      const turn=side*.74,pose=speaker?'talk':t>1.5?'nod':'idle';
      const flip=v==='D'?false:i!==0?side===1:side===-1;
      // 非話者も同じ解像度・頭身。下地の明度、名札、視線、発話で区別する。
      if(speaker)glow(c,x,323,395,'#ffe7a0',.19);
      c.save();
      // 足元と持ち物の先が会話窓の下に再び現れないようにする。
      c.beginPath();c.rect(0,0,1600,686);c.clip();
      if(!speaker)c.globalAlpha*=.9;
      U.actor(c,i,v,{...s,pose,mood,turn,t:speaker?t:Math.max(0,t-1.5),talk:speaker?pulse:0,
        look:(flip?-1:1)*side*.88,shadow:false},x,y,h,flip);
      c.restore();
    }
    if(!s.solo)portrait(who===left?right:left);
    portrait(who);
    card(c,31,665,1538,203,true,21);
    const x=who===left?366:1234;
    card(c,x-131,624,262,69);text(c,U.names[who],x,659,34,cream);
    star(c,x-99,659,7,brass);star(c,x+99,659,7,brass);
    // 送りの途中で句読点が行頭に来ないようにする。
    c.font='700 35px '+font;
    let line='',y=741;
    for(let j=0;j<shown;j++){
      const letter=count[j];
      if(c.measureText(line+letter).width>1310&&!/[。！？、」「]/.test(letter)){
        text(c,line,118,y,35,ink,'left');line='';y+=55;
      }
      line+=letter;
    }
    text(c,line,118,y,35,ink,'left');
    if(shown===count.length)P.p(c,`M1476 ${812+3*sin(t*4)}h35l-17 19Z`,'#bd8445','#764323',1.6);
  }

  // 同じ時刻へ戻せるよう launch の代わりに放物線を直接評価する。発光は装備の局所座標に固定。
  function flight(c,tip,points,t,cmd){
    if(!tip||t<.78||t>3.48)return;
    const charge=U.wave(t,.78,1.78,2.1,2.62),w=cmd[0],col=colors[w];
    if(charge>0)at(c,tip.x,tip.y,1,0,()=>{
      c.globalAlpha*=charge;
      const radius=27+8*charge;
      glow(c,0,0,89,col,.67);
      at(c,0,0,1,2.7*t,()=>{
        e(c,0,0,radius,radius,null,'#fff9d5',2);
        for(let i=0;i<6;i++){star(c,radius,0,i%2?3:6,cream);c.rotate(PI/3);}
      });
      for(let j=0;j<14;j++){
        const k=(j*.27+t*1.17)%1,a=j*2-t,r=18+60*(1-k);
        star(c,r*cos(a),r*sin(a),2+3*k,j%2?col:cream,t+j);
      }
      cmd.forEach((key,i)=>{
        const x=cmd.length===1?0:i?14:-14,size=cmd.length===1?42:27;
        glyph(c,key,x,0,size,ink,4.8);glyph(c,key,x,0,size,cream,2.3);
      });
    });
    points.forEach(({x,y},i)=>{
      const u=(t-1.88)/.68;
      if(u>0&&u<1){
        const h=points.length===5?(i<2?64:-36):126+17*(i%3),pos=z=>[H.lerp(tip.x,x,z),H.lerp(tip.y,y,z)-sin(PI*z)*h];
        const tail=Array.from({length:16},(_,j)=>pos(Math.max(0,u-.027*(15-j))));
        const [ax,ay]=pos(u);
        c.save();c.lineJoin='round';c.lineCap='round';
        if(i>=2&&points.length===5)c.globalAlpha*=.58;
        line(c,tail,'#2625444a',14);line(c,tail,col,10);line(c,tail,'#fff9db',3.5);
        glow(c,ax,ay,63,col,.96);star(c,ax,ay,18,cream,u*4);
        for(let j=1;j<16;j+=2){
          const [a,b]=tail[j];star(c,a,b+sin(j*5+t*21)*14,.52*j,j%4===1?cream:col,t);
        }
        if(cmd[1]){
          const [a,b]=pos(Math.max(0,u-.18));
          glow(c,a,b,52,colors[cmd[1]],.85);star(c,a,b,10,'#dcfffc',u*5);
        }
        c.restore();
      }
      if(u>=1)cmd.forEach((key,j)=>{
        const a=(t-2.56-j*.18)/.72;
        if(a>=0&&a<1)H.magic.seal(c,{x,y,r:j?59:74,w:key,col:colors[key]},a);
      });
    });
  }
  function splash(c,x,y,t,scale=1){
    if(t<0||t>.95)return;
    at(c,x,y,scale,0,()=>{
      const k=t/.95;
      c.globalAlpha*=1-k*k;
      for(let j=0;j<15;j++){
        const a=j*5.86,dx=(79+cos(j*21)*40)*cos(a)*k,dy=sin(a)*k*60-135*4*k*(1-k)+99*k;
        e(c,dx,dy,4.5,9,lg(c,dx,dy-9,dx,dy+9,'#e7fffe','#70dffe','#308dd7'),'#fffcea',1.8,dx*.01);
        if(j%3===0)star(c,dx+7,dy-12,5,cream,t+j);
      }
    });
  }
  function magic(c,v,s){
    const k=s.spell||0,cmd=words[k],t=s.t,on=t>=2.56,plant=k===2||k===4,fire=k===1||k===3;
    const selected=t>=.18,condition=k===4?'sil':'',who=condition?H.lang.phrase([condition]):['ロッタのトランク','ろうそく','鉢植え','ろうそく'][k];
    const partial=cmd.slice(0,t<.39?0:t<.67?1:2);
    const points=[];
    for(let i=0;i<(condition?3:1);i++){
      const x=condition?846+i*215:1069,base=condition&&i!==1?576:617;
      const lift=k===0||k===3?U.smooth((t-2.56-(k===3?.18:0))/.57):0;
      const y=base-lift*(154+8*sin(t*8)),hit=y-(plant?98:fire?86:50);
      points.push({x,y:hit});
      if(selected)ring(c,x,base,plant?70:fire?54:97,t,colors[cmd[0]]);
      e(c,x,base,plant?47:fire?39:86-lift*29,14,'#1f1a3c4a');
      if(plant){
        const grow=U.smooth((t-2.56)/.48);
        at(c,x,y,(condition?1.38:1.64)*(1+.29*grow),0,()=>H.propArt.pot(c,{t,s:{wet:on}}));
        splash(c,x,hit,t-2.56);
      }else if(fire){
        at(c,x,y,2.05,-lift*.047,()=>{
          H.propArt.candle(c,{t,s:{fire:on}});
          if(on)H.beastArt.flame(c,1,-44,.82*U.smooth((t-2.56)/.18),t);
        });
        if(on)glow(c,x,hit,150,'#ff8d32',.23);
      }else at(c,x,y,1.64,-lift*.064,()=>H.propArt.trunk(c,{s:{},d:{},t}));
    }
    const h=276;
    for(const i of [2,1])U.actor(c,i,v,{...s,turn:.56,look:.7,pose:on?'joy':'idle',
      mood:on?(i===2?'smile':'happy'):'normal',t:on?(t-2.56)*2.7:t},i===2?124:292,i===2?590:545,h,false);
    const fin=U.actor(c,0,v,{...s,turn:-.7,look:-.8,pose:'cast',mood:on?'smile':'normal'},515,611,h,v!=='A');
    flight(c,fin.tip,points,t,cmd);
    hud(c,H.scenes[s.place].name,selected?who+'を '+H.lang.deed(cmd):'魔法を かけるものを選ぶ');
    panel(c,selected?who:null,partial,selected?condition:'');
  }
  function gauge(c,x,y,label,hp,max,width=188){
    card(c,x-width/2,y,width,60,false,12);
    text(c,label,x,y+20,19,cream);
    rr(c,x-width/2+14,y+39,width-28,10,5,'#161627');
    rr(c,x-width/2+14,y+39,(width-28)*hp/max,10,5,lg(c,0,y+39,0,y+50,'#a3fdd1','#44c09c'));
  }
  function battle(c,v,s){
    const t=s.t,won=t>=2.56,finish=t>=3.04,hit=U.wave(t,.45,.52,.62,.93),dash=U.wave(t,.14,.51,.59,1.03);
    const allies=[[563,572],[316,512],[133,582]],foes=[[1007,518],[1326,552]];
    const points=[],labels=[];
    for(const [i,[X,Y]] of foes.entries()){
      const leap=i?0:dash,x=X-356*leap,y=Y-115*sin(PI*leap);
      e(c,x,Y,89,15,'#21133152');
      if(!won)ring(c,x,Y,94,t,'#ffc883');
      at(c,x,y,1.9,0,()=>H.beastArt.kaeru(c,{t,act:leap,mood:won?'happy':'angry',s:{wet:won}}));
      const top=Y-255;
      labels.push(()=>{
        gauge(c,X,top,'カラカラガエル '+(i?'B':'A'),22,22,218);
        card(c,X-93,top-57,186,48,true,11);
        text(c,won?'鎮まった':i?'次は 体当たり':t<.56?'体当たり':'攻撃ずみ',X,top-32,21,won?'#1c6a64':'#873e36');
      });
      points.push({x:X,y:Y-94});
      splash(c,X,Y-94,t-2.56);
    }
    let tip;
    for(const i of [1,2,0]){
      const [x,y]=allies[i],stung=t>.42&&t<1.02;
      const pose=finish?'win':stung&&!i?'hit':!i?'cast':stung?'wow':i===1?'idle':'study';
      const mood=finish?'normal':stung?(i?'worry':'pain'):i?'brave':'normal';
      const time=finish?(t-3.04)*3.45:stung&&!i?(t-.42)*6:t;
      const actor=U.actor(c,i,v,{...s,pose,mood,t:time,turn:i?.6:-.57,look:i?.7:-.8},x,y,274,!i&&v!=='A');
      if(!i)tip=actor.tip;
      // ヴィタは味方も含む。戦闘はカラカラガエルが水で鎮まる例。
      points.push({x,y:y-116});
      splash(c,x,y-114,t-2.56,.59);
      const max=[32,40,34][i],hp=!i&&t>.53?max-4:max;
      labels.push(()=>gauge(c,x,y+9,U.names[i]+'　'+hp+' / '+max,hp,max,185));
    }
    if(hit>0)at(c,591,451,hit,0,()=>{
      star(c,0,0,64,'#ffd259',.42);star(c,0,0,43,'#fff5d5',.8);
      text(c,'−4',0,-2,34,'#a32628');
    });
    flight(c,tip,points,t,['ak']);
    labels.forEach(paint=>paint());
    card(c,24,22,325,90);
    text(c,finish?'勝利':won?'魔法が 届いた！':'カラカラガエル × 2',185,49,23,cream);
    text(c,finish?'戦闘終了':t<.95?'相手の番':'フィンの番',185,84,20,brass);
    card(c,382,22,839,90,true);
    text(c,finish?'カラカラガエルたちは、鎮まった！':won?'けろ……けろろ〜ん':t<.95?'ニルス　「……肌、ひびわれてる。かわいてるんだ。」':'フィン　「ヴィタ・アク！」',800,67,25);
    card(c,1255,22,322,90);
    text(c,'こえ　'+(t<1.88?'13':'11')+' / 13',1416,48,23,cream);
    text(c,'ひと息　2 / 4',1416,84,20,brass);
    panel(c,H.lang.phrase(['vita']),['ak'],'vita',true);
  }
  U.stage=(c,v,s)=>{
    c.save();
    c.beginPath();c.rect(0,0,1600,900);c.clip();
    A.land(c,s.place,s.t);
    if(s.mode==='dialog')dialogue(c,v,s);
    else if(s.mode==='magic')magic(c,v,s);
    else if(s.mode==='battle')battle(c,v,s);
    else field(c,v,s);
    c.restore();
  };
})(Uniform,Atelier,HV);

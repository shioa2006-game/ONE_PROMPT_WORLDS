// 一筆の道と、その道を逆に読む譜面。予告と復路は必ず同じ譜面を使う。
(function (root) {
  'use strict';
  const spells = [
    ['雫','#56eaff','8の水撃。炎のあとなら「蒸気」で32。'],
    ['雷','#ffe365','10の雷撃。雫のあとなら「感電」で34。'],
    ['炎','#ff805b','12の火球。雷のあとなら「爆炎」で36。'],
    ['増幅','#75f7ab','次の一撃を2倍に。重ねるたびに倍率が1上がる。'],
    ['反響','#ef9cff','最後の一撃を威力ごと再演。属性は変えない。'],
    ['月','#bfb5ff','前後のどの属性とも共鳴。初手は14、共鳴で38。']
  ].map(([name,color,desc])=>({name,color,desc}));
  const names=['水鏡の回廊','夕鐘の時計塔','天球の庭'];
  const beasts=['水鏡のシエル','泡沫のミラ','焔羽のアルカ','時計獅子レオ','天翔竜ノクス','夢見のルネ'];
  // 各列を上から順に表記。隣り合う段の幅の差が枝分かれを作る。
  const stages = [
    ['水に眠る星', '10 010 01',4,40,0,'','帰りは逆順。雫のあとに雷で、感電するよ。'],
    ['灯のない桟橋','21 102 20 010',5,78,1,'','雷から炎へ、炎から雫へ。違う音も試してみよう。'],
    ['翡翠の水門','01 302 13 201',6,118,0,'','緑の増幅は次の一撃を倍にするよ。どこに挟もう？'],
    ['こだまの礼拝堂','41 210 131 02 310',7,148,1,'','反響は直前の一撃をまねる。増幅した力もそのまま！'],
    ['湖底の大聖堂','132 04 213 102 40',7,148,0,'shell','小さな一撃をはじく鱗だ。ひとつの音を大きくしよう。'],
    ['茜の文字盤','124 22 1320 203 41',7,178,2,'ember','下の音符を押してみて。ひとつだけ雫に書き換えられるよ。'],
    ['宵の振り子','32 412 132 041 32 21',8,254,3,'rush','刻限までに戻ろう。短い道ほど、残った光が強くなる。'],
    ['火の鳥の巣','10 32 241 2031 34 102',8,230,2,'','共鳴を続けよう。ふたつ続くごとに、星が降るよ。'],
    ['真夜中の工房','140 21 421 301 213 42',8,200,3,'mirror','反響を封じる鏡だ。音をつないで、星を降らせよう。'],
    ['十三時の鐘','31 4102 02 113 423 12',9,380,2,'pulse','帰りの偶数番目だけ鐘が鳴る。強い音と重ねられるかな。'],
    ['月の渡り廊下','41 251 33 0142 23 15',8,350,5,'','月はどの色とも共鳴する。星筆に増幅のインクも増えたよ。'],
    ['流星の果樹園','25 312 401 215 402 31',9,358,4,'veil','同じ属性を続けると威力が落ちる。反響にも気をつけて。'],
    ['夢を織る枝','431 52 403 120 542 13 21',9,356,5,'rush','どこを通らずに済ませるか。それも大切な選択だよ。'],
    ['逆さの天文台','14 302 12 3051 23 542 31',10,380,4,'reverse','鏡の中では共鳴の向きも逆さま。月だけは変わらない。'],
    ['星の帰る場所','204 31 251 0341 32 451 02',10,740,4,'eclipse','星が隠れていく。強い一撃を、何番目に置こうか。']
  ].map(([name,cols,limit,hp,beast,rule,hint],index)=>({
    shard:[2,1,5,4,3,3,9,3,12,6,15,7,14,3,3][index],
    par:[60,120,150,190,175,225,300,300,250,450,420,400,395,420,880][index],
    name,cols:cols.split(' '),limit,hp,beast,rule,hint,index,chapter:Math.floor(index/5)
  }));
  const laws={
    shell:'硬い鱗  ｜  20未満の一撃を無効化',
    ember:'炎の羽  ｜  雫の威力が2倍',
    rush:'時の砂  ｜  余った枠ごとに＋30',
    mirror:'封じ鏡  ｜  反響の威力が0',
    pulse:'拍子鐘  ｜  偶数番の威力が2倍',
    veil:'薄衣  ｜  同じ属性が続くと半減',
    reverse:'逆の空  ｜  共鳴の向きが反転',
    eclipse:'日蝕  ｜  3・6・9番は3倍、他は半減'
  };
  function board(stage) {
    const nodes=[],edges=[];
    function add(x,y,id) {
      const n={x:Math.round(x),y:Math.round(y),id,k:nodes.length,links:[]};
      nodes.push(n);return n;
    }
    function link(a,b) {
      a.links.push(b.k); b.links.push(a.k);edges.push([a.k,b.k]);
    }
    const start=add(144,501,-1);
    let prev=[start];
    const {cols,index}=stage;
    cols.forEach((col,i)=>{
      const gap=col.length===4?119:col.length===3?147:191;
      const center=col.length===4?396:408+Math.sin(i*2.8+index*2.7)* (col.length===3?27:53);
      const row=[...col].map((id,j)=>{
        const x=340+(index===0?20:0)+(720-(index===0?40:0))*i/(cols.length-1);
        const y=center+gap*(j-(col.length-1)*.5);
        return add(x+Math.sin(i*1.67+j*3.2+index)*18,y,+id);
      });
      row.forEach((n,j)=>{
        if(j && (index<2||(i*7+j*5+index)%5!==0))link(row[j-1],n);
        prev.forEach((p,k)=>{
          const a=prev.length,b=row.length;
          if(j*a<(k+1)*b && (j+1)*a>k*b || (a===b && k===j+((index+i)%2?1:-1) && j===(a===2?((index+i)%2?0:1):1)))link(p,n);
        });
      });
      prev=row;
    });
    const goal=add(1267,474,-2);
    prev.forEach(n=>link(n,goal));
    return {nodes,edges,start,goal};
  }
  function walk(map,stage,path,k) {
    const last=path.at(-1),i=path.indexOf(k);
    if(i!==-1)return path.slice(0,i+1);
    if(last===map.goal.k||!map.nodes[last]?.links.includes(k))return 'つながった線の先を選ぼう';
    if(k!==map.goal.k && path.length>stage.limit)return '魔法の枠がいっぱい。ひとつ前に戻れるよ';
    return [...path,k];
  }
  function score(stage,map,path,ink) {
    const ids=path.filter(k=>map.nodes[k].id>=0).reverse();
    let attribute=-1,amp=1,stored=0,chain=0,total=0;
    const rule=stage.rule;
    const events=ids.map((k,i)=>{
      const id=ink?.k===k?ink.id:map.nodes[k].id,repeat=id===4;
      let element=id,base=0,combo='',meteor=0,boost=amp;
      const prev=attribute;
      if(id===3) {
        element=-1;boost=++amp;
      } else {
        if(repeat) {
          element=prev;base=stored;
        } else {
          base=[8,10,12,0,0,14][id];
          if(prev>=0 && (id===5||prev===5||(prev+(rule==='reverse'?2:1))%3===id)){
            combo=id===5||prev===5?'月光':['蒸気','感電','爆炎'][id];
            base+=24;
            chain++;
            if(stage.index>=7&&chain%2===0)meteor=40;
          } else chain=0;
          attribute=id;
        }
        base*=amp;
        if(!repeat)stored=base;
        if(base)amp=1;
      }
      let power=base;
      const order=i+1;
      if(rule==='shell'&&power<20||rule==='mirror'&&repeat)power=0;
      if(rule==='ember'&&element===0||rule==='pulse'&&!(order%2))power*=2;
      if(rule==='veil'&&prev===element)power=Math.floor(power/2);
      if(rule==='eclipse')power=order%3?Math.floor(power/2):power*3;
      total+=power+meteor;
      return {k,id,element,combo,boost,repeat,meteor,power,base,order,chain,total};
    });
    const free=stage.limit-ids.length,bonus=free*(rule==='rush'?30:stage.index>=1?6:0);
    return {events,free,bonus,total:total+bonus};
  }
  root.Starlit={spells,stages,names,beasts,laws,board,walk,score};
})(typeof window==='undefined'?module.exports:window);

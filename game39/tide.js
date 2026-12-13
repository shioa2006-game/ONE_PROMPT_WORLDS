// 海の生活と取材のお題。座標はすべて海域の左上が原点。
'use strict';
const Tide = (() => {
  const W=3840,H=1440, frameWidths=[660,408,246];
  const clip=(a,l,h)=>Math.min(h,Math.max(l,a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const names=[
    ['ミカンノミ','ハナフグ','レモンチョウ','イチゴヤドカリ','リボンエイ','アカネガメ'],
    ['アオバダイ','リュウノコ','コノハウオ','マツボックリダコ','モリノヌシ','ハナジュゴン'],
    ['ヒノコイワシ','ハナミノ','シラヌイカ','ツボウツボ','コハクダツ','オルガンザメ'],
    ['ホシメダカ','ツリガネクラゲ','ミズノツバメ','マユアンコウ','ツキマンボウ','オーロラエイ'],
    ['カケラウオ','ユキクリオネ','スミレリボン','オトヒトデ','オウカイリュウ','ウタクジラ']
  ];
  const zones=['みかん珊瑚礁','琥珀の森','帆船の眠る湾','ほたる洞窟','夜明けの神殿'];
  const chapters=['はじまりの音','森の子守歌','船乗りのワルツ','青い夜想曲','海の底の歌'];
  const features=['ふくらむ','花を咲かせる','ひれを広げる','発光する','翼を開く'];
  // needの順は群れ、反応、臆病、砂の下、貝の客、大物。
  function job(title,hint,text,need,opts={}) { return {title,hint,text,need,...opts}; }
  const quests=[
    [
      job('ミカンノミを１匹','オレンジの魚に白い枠を合わせて、左クリック。','初めての一枚。ぼくと同じ、みかん色のしましま！',[1]),
      job('ミカンノミを３匹一緒に','群れの真ん中で右クリック。鈴の音に集まるよ。','呼び鈴は、昔ひろった不思議な貝。今朝からずっと、海の底の歌が聴こえる。',[3]),
      job('ふくらんだハナフグ','丸いフグのそばで鈴を鳴らそう。','びっくりさせてごめん。笑うと、ほっぺに花が咲くんだね。',[0,1],{pose:true}),
      job('レモンチョウを大写し','黄色い魚は鈴が苦手。ホイールを上に回して望遠に。','遠くてもちょうちょのような目印がくっきり。図鑑の表紙にしたいな。',[0,0,1],{zoom:2}),
      job('イチゴヤドカリの顔','海底のきらめく砂で鈴を鳴らすと、何か出てくる。','貝に耳をあててるの？　きみもあの歌を聴いた？',[0,0,0,1]),
      job('リボンエイを呼び出す','大きな巻き貝の前に、鈴でミカンノミを３匹集めよう。','３匹の小さな合唱に誘われて、リボンがするするほどけた。',[0,0,0,0,1]),
      job('アカネガメの全身','ホイールを下に回して広角に。頭からしっぽまで枠の中に。','甲羅の上に森がある！　その鼻先の向こうは、本物の海の森だ。',[0,0,0,0,0,1],{zoom:0})
    ],[
      job('アオバダイの４匹組','青い魚をひとつの鈴で集めよう。広角だと一網打尽。','水に映った空の色が、森の中を泳いでいった。',[4]),
      job('花咲くリュウノコを大写し','たつのおとしごのそばで鈴を鳴らし、望遠で狙おう。','ぼくの耳にも、一輪咲いてくれないかな。',[0,1],{pose:true,zoom:2}),
      job('コノハウオを２匹','森にまぎれた緑の魚。広角で離れた仲間も入れよう。','葉っぱが２枚、流れにさからって泳いでる。',[0,0,2]),
      job('タコとアオバダイ','砂のきらめきのすぐ上に、青い魚を呼んでみよう。','あっ、一本だけあまった手で、こっちに振ってくれた。',[1,0,0,1]),
      job('花と青い魚２匹','リュウノコの花が咲くところにアオバダイを２匹呼ぼう。','花びらが震えるたび、低い歌声が大きくなる。',[2,1],{pose:true}),
      job('モリノヌシとアオバダイ','巻き貝に青い魚を３匹集め、現れたヌシと一緒に。','長いあごひげで、迷子の魚をあやしていた。',[1,0,0,0,1]),
      job('ハナジュゴンと仲間','広角で大きな体と、アオバダイを１匹以上。','子守歌はあたたかい。でも、あの深い声とは少しちがう。',[1,0,0,0,0,1],{zoom:0})
    ],[
      job('ヒノコイワシを５匹','船を照らす赤い群れの中で鈴を鳴らそう。','灯りがついた。お客はぼくひとりだけ。',[5]),
      job('ひれを広げたハナミノ','赤い扇が開く瞬間。ひれの先まで枠に入れて。','大きく開いたひれは、沈んだ船の帆にそっくり。',[0,1],{pose:true}),
      job('シラヌイカと赤い魚','イカは音から離れるよ。少し横にヒノコイワシを呼ぼう。','光におびえて逃げるイカ。写真の中では、ふたり仲よし。',[1,0,1]),
      job('ツボウツボを大写し','海底のきらめきを起こして、望遠で顔をのぞこう。','このつぼが、船の台所にあった頃を知っているのかな。',[0,0,0,1],{zoom:2}),
      job('帆船の舞踏会','ひれを広げたハナミノとヒノコイワシ３匹を一緒に。','鈴の音に合わせて、ひらり。海の底から、低い和音が返ってきた。',[3,1],{pose:true}),
      job('コハクダツの先導役','巻き貝に赤い魚を３匹集め、現れた金色の魚と３匹を一緒に。','金色の船長さん、次の港はどちらですか。',[3,0,0,0,1]),
      job('オルガンザメと赤い魚２匹','広角で背びれまで。進む先にヒノコイワシを集めよう。','背中のパイプに海が吹きこむ。歌はずっと下から、ぼくを呼んでいる。',[2,0,0,0,0,1],{zoom:0})
    ],[
      job('光るツリガネクラゲ','鈴で光をともそう。暗い海の小さなランプ。','新しい夜が始まった。今日はきっと、眠れそうにない。',[0,1],{pose:true}),
      job('ホシメダカ６匹の星座','星の群れをなるべく多く集めよう。群れの中心で鈴を。','六つ星。船乗りだったおじいちゃんに教わった形だ。',[6]),
      job('ミズノツバメを大写し','長い尾びれの魚。鈴を鳴らさず望遠で追おう。','この子は空を知っているのかな。',[0,0,1],{zoom:2}),
      job('マユアンコウと星３匹','きらめく砂の上でホシメダカを呼び、アンコウも起こそう。','灯りがなくてもさびしくない。小さな星がついてくる。',[3,0,0,1]),
      job('洞窟のイルミネーション','光るクラゲ、音を避けるツバメ、ホシメダカを１匹ずつ。','いちばん明るい光も、遠くの灯りも、みんなこの一枚の中。',[1,1,1],{pose:true}),
      job('ツキマンボウの月食','巻き貝に星を３匹集めよう。現れた月の姿を標準レンズで。','丸い月が、歌に合わせてゆっくり傾いた。',[0,0,0,0,1],{zoom:1}),
      job('オーロラエイと星３匹','広角で翼を広げたエイとホシメダカを３匹。','長い尾が描いた光の道をたどれば、あの歌に会える。',[3,0,0,0,0,1],{zoom:0})
    ],[
      job('カケラウオの金の輪','金色の魚を６匹。鈴の周りに輪を作ろう。','音のかけらがきらきらと、フィルムいっぱいに焼きついた。',[6]),
      job('翼を開くユキクリオネ','鈴を聴いて両翼を広げたところを望遠で。','ここのみんなが、あの歌を知っている。',[0,1],{pose:true,zoom:2}),
      job('スミレリボンの双子','すみれ色の魚を２匹と、金色のカケラウオを１匹。','ふた筋の紫が、海の底へとほどけていく。',[1,0,2]),
      job('オトヒトデの合唱','きらめく砂から出たヒトデと金色の魚４匹を一緒に。','ぼくの鈴と同じ音！　ずっとここに帰りたかったのかな。',[4,0,0,1]),
      job('小さな聖歌隊','翼を開いたクリオネ、スミレリボン、金色の魚２匹。','小さな歌声が重なって、海がひとつの楽器になった。',[2,1,1],{pose:true}),
      job('オウカイリュウと金の輪','巻き貝に魚を３匹集め、現れた竜と金色の魚４匹を撮ろう。','竜が深くおじぎをした。ほら、呼び鈴が震えてる。',[4,0,0,0,1]),
      job('ウタクジラの家族写真','広角で大きな歌い手と金色の魚５匹を一枚に。','ひとりで歌っていると思ってた。海じゅうのみんなと、一緒だったんだね。',[5,0,0,0,0,1],{zoom:0})
    ]
  ];
  // 前に撮った一枚の主役を呼び、今の海にしかない組み合わせを作る。
  const guests=[
    [1,3, 0,0,0,'タコとミカンノミ','光る砂で鈴を鳴らそう。次にその横で Q キーか「写真から呼ぶ」。','ぼくの写真から、あの子が飛び出した！　前の海と友達になったんだ。'],
    [2,2, 1,1,1,'花を運ぶイカ','イカの横で Q。森のリュウノコとシラヌイカを一緒に。','あの日の花が、船にも咲いた。'],
    [2,5, 0,4,5,'金と紅の先導役','巻き貝に赤い魚３匹を集め、Q でリボンエイも呼ぼう。','金と紅、ふたりの船長さん。次の港はどちらですか。'],
    [3,1, 2,1,1,'炎と星の花火','鈴で星を６匹集め、Q でハナミノを輪の中へ。','夜空いっぱいに、赤い花火。こんな夏があったなあ。'],
    [3,3, 1,3,3,'海底のランプ屋さん','砂からアンコウを起こし、Q でタコを呼んで星３匹と。','お店をひらくの？　それなら窓辺に、星を三つ。'],
    [4,0, 3,4,5,'月と金の輪','鈴で金色の魚を６匹。Q で輪の中に月を呼ぼう。','夜空に浮かべてあげたいな。ぼくの、小さなお月さま。'],
    [4,3, 2,2,2,'オトヒトデの合唱','きらめく砂で鈴を鳴らし、金色の魚４匹と Q のイカを一緒に。','ぼくの鈴と同じ音！　ずっとここに帰りたかったのかな。'],
    [4,5, 0,1,2,'竜とふくらむ花','巻き貝で魚を３匹集め、Q でハナフグも呼び、竜と魚４匹と一緒に。','竜が深くおじぎをした。ほら、呼び鈴が震えてる。'],
    [4,6, 0,0,0,'ウタクジラの家族写真','広角で大きな歌い手と金色の魚５匹。Q で４つの海の仲間も呼ぼう。','ひとりで歌っていると思ってた。海じゅうのみんなと、一緒だったんだね。']
  ];
  for(const [z,q,sea,k,slot,title,hint,text] of guests){
    const task=quests[z][q];
    task.title=title;task.hint=hint;task.text=text;
    if(z===1)task.need[0]=0;
    const chorus=z===4&&q===6;
    task.echo={sea,k,index:sea*7+slot,chorus,name:chorus?'海の仲間':names[sea][k]};
    task.need=Array.from({length:7},(_,i)=>i===6?(chorus?4:1):(task.need[i]||0));
  }
  const sizes=[[88,108,93,118,218,415],[94,109,99,122,209,408],[86,128,102,112,232,450],[78,116,113,132,194,451],[89,114,119,118,231,481]];
  const heights=[[.68,.98,.96,1,.55,.51],[.67,1,.85,.93,.83,.49],[.5,.96,.94,1,.52,.45],[.58,1,.67,.85,1,.48],[.64,1,.59,1,.73,.44]];
  const spots=[[670,580],[1810,400],[3100,460],[850,1070],[2140,1090],[3210,1030]];
  const routes=[[0,1,2,3,4,5],[5,0,3,4,1,2],[2,3,1,5,0,4],[3,4,5,1,2,0],[0,5,1,3,4,2]];
  function box(z,k){const w=sizes[z][k];return [w,w*heights[z][k]]}
  class Sea{
    constructor(z,q,event=()=>{}){
      this.z=z; this.q=q; this.event=event; this.fish=[];this.sites=[];this.t=0;this.bell=null;
      const home=(i,dx=0,dy=0)=>{
        const [x,y]=spots[routes[z][i]];return {x:x+dx,y:y+dy};
      };
      this.start=home(0);this.shell={...home(4,0,105),lit:0};
      // どの棲み処にも小魚の群れがいて、鈴の音を追って泳ぎ出す。
      const add=(k,p,seed,pool)=>{
        let [w,h]=box(z,k);
        this.fish.push({k,...p,hx:p.x,hy:p.y,w,h,seed,pool,face:seed%2?1:-1,vx:0,vy:0,turn:0,pose:0,awake:k!==3&&k!==4?1:0,show:k!==3&&k!==4,called:false});
      };
      for(let i=0;i<6;i++){
        for(let j=0;j<8;j++){
          const a=j*2.4+i;
          const layout=[[0,0],[-248,-118],[246,-142],[-296,102],[264,124],[-21,215],[10,-212],[-385,-75]];
          add(0,z===0&&!i?home(i,...layout[j]):home(i,Math.cos(a)*(110+j*31),Math.sin(a)*(63+j*19)),i*8+j,i);
        }
      }
      for(let i of [1,3,5])add(1,home(i,-75,-50),71+i,i);
      for(let i of [2,1,5])for(let j=0;j<2;j++)add(2,home(i,124+j*145,-110+j*124),80+i*2+j,i);
      for(let i=3;i<6;i++){
        const pool=routes[z].indexOf(i);
        const p=home(pool,0,135); this.sites.push(p);
        add(3,p,90+i,pool);
      }
      add(4,home(4,0,-64),97,4);
      this.lord=home(5,0,-80);
      add(5,this.lord,99,5);
      this.fish.at(-1).show=q===6;
      this.fish.at(-1).awake=q===6?1:0;
      this.fish.sort((a,b)=>b.k-a.k);
      this.setTask(q);
    }
    setTask(q){
      this.q=q;this.task=quests[this.z][q];
      this.echoes=[];
      const giant=this.fish[0];
      if(q===6&&!giant.show){
        giant.show=true;giant.x=this.lord.x+300;giant.awake=0;
        this.event('whale',giant);
      }
    }
    echo(x,y){
      const e=this.task.echo;
      if(!e)return;
      const list=e.chorus?[[0,0],[1,1],[2,2],[3,1]]:[[e.sea,e.k]];
      const friends=list.map(([z,k],i)=>{
        const [w,h]=box(z,k),shrink=e.chorus?.73:k===4?.73:.91;
        const u=e.chorus?x+(i%2?1:-1)*202:x;
        const v=e.chorus?y+(i<2?1:-1)*136:y;
        const hx=clip(u,100,W-100),hy=clip(v,133,H-142);
        return {k:6,z,type:k,x:hx,y:hy,hx,hy,show:true,seed:i,w:w*shrink,h:h*shrink,awake:0,face:i%2?-1:1,pose:1}
      });
      this.echoes=this.studio?this.echoes.concat(friends).slice(-12):friends;
      this.event('echo',{x,y});
    }
    ring(x,y){
      this.bell={x,y,age:0};let n=0;
      this.rang=true;
      this.event('call',this.bell);
      for(const f of this.fish){
        const d=dist(this.bell,f);
        f.called=false;
        if(f.k===0&&d<448){f.called=true;f.seat=n++;}
        if(f.k===1&&d<310&&!this.task.need[3]&&!this.task.need[4]&&!this.task.need[5]) f.called=true;
        if(f.k===3&&dist(this.bell,{x:f.hx,y:f.hy})<206){
          if(!f.show) this.event('wake',f);
          f.show=true;f.called=true;
        }
      }
    }
    update(dt){
      this.t+=dt;
      if(this.bell&&(this.bell.age+=dt)>18)this.bell=null;
      const t=this.t,b=this.bell;
      for(const f of this.echoes){
        f.awake=clip(f.awake+dt*2.9,0,1);
        f.x=f.hx+Math.sin(t+f.seed)*14;f.y=f.hy+Math.sin(t*1.77+f.seed)*11;
      }
      let lit=0;
      for(const f of this.fish){
        if(!f.show)continue;
        const {seed:s,k}=f;
        const a=s*12.74+t*(k===5?.39:.54+s%5*.077);
        let tx=f.hx+Math.cos(a)*(k===5?234:k===4?150:k===3?29:98),ty=f.hy+Math.sin(a*1.48)*(k===5?80:54);
        if(!this.z&&!f.pool&&!f.k&&!this.rang){
          tx=f.hx+Math.sin(a)*47;ty=f.hy+Math.cos(a)*30;
        }
        let speed=127, pull=2;
        f.awake=Math.min(1,f.awake+dt*1.65);
        if(k===0&&b&&f.called){
          const r=f.seat<6?115:f.seat<15?202:292;
          const alpha=f.seat*(f.seat<6?Math.PI/3:Math.PI*2/9)+t*.39;
          tx=b.x+Math.cos(alpha)*r*1.22;ty=b.y+Math.sin(alpha)*r*.78;
          // 大きな歌い手の周りには、顔を覆わない大きな輪を作る。
          const singer=this.fish[0];
          if(singer.show&&dist(b,singer)<410){
            const angle=f.seat*Math.PI/4+t*.38;
            tx=singer.x+Math.cos(angle)*(f.seat<8?260:347);
            ty=singer.y+Math.sin(angle)*(f.seat<8?149:204);
          }
          speed=355;pull=4.3;
          if(!b.sang&&dist(b,f)<155&&b.age>.24){b.sang=true;this.event('gather',f)}
        }
        if(k===1){
          if(f.called&&b){
            tx=b.x;ty=b.y-10; speed=202;
          }
          f.pose=clip(f.pose+dt*(b&&f.called?2.4:-1.3),0,1);
        }
        if(k===2&&b){
          const dy=ty-b.y,dx=tx-b.x,d=Math.max(1,Math.hypot(dx,dy));
          if(d<295){tx=b.x+dx/d*292;ty=b.y+dy/d*225;speed=310;pull=3.4}
        }
        if(k===3)ty=f.hy-122+Math.sin(a)*20;
        if(k===4){ty=f.hy+Math.sin(a)*70;}
        if(k===5){speed=107;pull=1.6;}
        if(k===1&&this.task.need[3]){
          for(const d of this.fish)if(d.k===3&&d.show&&Math.abs(tx-d.x)<155&&Math.abs(ty-d.y)<123)ty=d.y-158;
        }
        if(k===0&&!(b&&f.called)){
          for(const other of this.fish){
            if(!other.k)break;
            if(!other.show)continue;
            const rx=tx-other.x,ry=ty-other.y;
            if(Math.abs(rx)<other.w*.5+40&&Math.abs(ry)<other.h*.5+36)ty=other.y+(ry>=0?1:-1)*(other.h*.5+36);
          }
        }
        if(k>0&&k<5&&this.q===6&&Math.abs(tx-this.lord.x)<470&&Math.abs(ty-this.lord.y)<329)tx+=tx>this.lord.x?511:-511;
        tx=clip(tx,125+f.w*.45,W-125-f.w*.45);ty=clip(ty,126+f.h*.5,H-155-f.h*.5);
        const dx=tx-f.x,dy=ty-f.y,m=Math.min(pull,speed/Math.max(.1,Math.hypot(dx,dy)));
        const ease=1-Math.exp(-dt*9);
        f.vx+=(dx*m-f.vx)*ease;f.vy+=(dy*m-f.vy)*ease;
        f.x+=f.vx*dt;f.y+=f.vy*dt;
        if(Math.abs(f.vx)>16&&Math.sign(f.vx)!==f.face){f.face*=-1;f.turn=1}
        f.turn=Math.max(0,f.turn-dt*4.5);
        if(!k&&dist(f,this.shell)<249)lit++;
      }
      const ray=this.fish[1];
      this.shell.lit=Math.min(3,lit);
      if(!ray.show&&lit>=3&&b&&dist(b,this.shell)<206){
        ray.show=true;ray.y=this.shell.y;this.event('wake',ray);
      }
    }
    assess(x,y,zoom){
      const w=frameWidths[zoom],h=w*2/3;
      const task=this.task,need=task.need,counts=[0,0,0,0,0,0,0],inside=[],cut=[];
      let center=10,posed=false,clean=true;
      const focus=need.slice(0,6).findLastIndex(n=>n>0);
      for(const f of this.fish.concat(this.echoes)){
        if(!f.show||f.awake<.54)continue;
        let dx=Math.abs(f.x-x),dy=Math.abs(f.y-y);
        if(dx<w*.5+f.w*.10&&dy<h*.5+f.h*.10){
          if(dx+f.w*.46<=w*.5&&dy+f.h*.45<=h*.5){
            counts[f.k]++;inside.push(f);
            if(f.k===1&&f.pose>.72)posed=true;
            if(f.k===focus&&(!task.pose||f.k!==1||f.pose>.72))center=Math.min(center,Math.hypot(dx/w,dy/h));
          }else {cut.push(f);clean=false}
        }
      }
      const missing=need.map((v,i)=>Math.max(v-counts[i],0)),lack=missing.some(Boolean);
      const poseOK=!task.pose||posed,lensOK=task.zoom===undefined||task.zoom===zoom;
      const ok=!lack&&poseOK&&lensOK&&(this.z!==0||this.q!==1||this.rang===true);
      const stars=1+(center<.115?1:0)+(clean?1:0);
      return {ok,inside,counts,missing,cut,lensOK,poseOK,stars,w,h,x,y,center,clean};
    }
    target(){
      const k=this.task.pose?1:this.task.need.slice(0,6).findLastIndex(n=>n>0);
      if(k===4&&!this.fish[1].show)return this.shell;
      // 案内は撮りやすい群れを優先。現在地だけを条件にしない。
      const pool=k===0?0:k===1?1:k===2?(this.task.need[0]?1:2):k===3?3:k===4?4:5;
      return this.fish.find(f=>f.k===k&&f.pool===pool)||this.fish.find(f=>f.k===k);
    }
  }
  return {Sea,clip,dist,W,H,frameWidths,names,zones,chapters,quests,box,features};
})();

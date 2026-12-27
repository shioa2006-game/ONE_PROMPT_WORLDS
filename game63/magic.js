// 潮語。名札を重ねて選ぶ前半と、左から世界を変える後半。
const Tide=(()=>{
const lex={
 light:['ルメ','光','輝く','光らせる','光が水に会うと虹。生き物の進む道も照らす。','#b37817'],
 air:['フェイ','浮遊','浮いた','浮かせる','地面から離す。大きな物は空から落とせる。','#148675'],
 clear:['リセ','元通り','','元の姿に戻す','その相手の魔法をすべて解く。戦闘中の体力や達成した出来事は戻らない。','#7364af'],
 all:['オム','すべて','','','指さしを外して、条件に合う全員に届ける。条件なしならこの場のすべて。'],
 stone:['ガル','鉱石','石の','', '岩、鉱石、石造りのものを選ぶ。'],
 red:['セト','赤','赤い','','赤い印がある相手を選ぶ。炎の色は含まない。'],
 small:['ピコ','縮小','小さな','小さくする','元々小さなものも選べる。大きさの魔法は後の語で上書き。','#90589a'],
 big:['グラン','巨大','大きな','大きくする','大きな道具は盾になる。大きな仲間は連携が強い。','#bb6431'],
 life:['ヴィ','命','生きた','','人や魔法生物。生きた木や魔物も。'],
 rain:['ロア','水','濡れた','水を降らす','濡れた相手に氷で水晶。炎と出会えば湯煙。','#1675a5'],
 foe:['ゾア','敵','敵の','','戦いの相手をまとめて狙う。'],
 friend:['ナム','味方','味方の','','フィン、ミーナ、レヴの三人。'],
 fire:['アシュ','炎','燃える','炎で包む','水か氷と出会うと湯煙へ変わる。教室では熱くない安全な火。','#c5492e'],
 cold:['キル','氷','凍った','凍らせる','地面の魔物にも空の魔物にも届く。炎と出会うと湯煙。','#337eb6'],
 thing:['トル','道具','道具の','','人の手で作った道具を選ぶ。'],
 voice:['ネイ','声','話せる','声を与える','物の記憶や魔物の言葉が聞こえる。光と一緒なら遠くまで届く歌声。','#b54171'],
 heal:['シア','癒し','癒された','癒す','傷やひびを治す。仲間なら体力も回復。水と重ねれば生命の泉。','#218660'],
 except:['ヴァ','除く','','','条件の直前に置いて、それに当てはまらない相手を選ぶ。']
};
const actions=Object.keys(lex).filter(k=>lex[k][3]);
const signs={rainbow:['虹','光と水'],crystal:['水晶','水と氷'],fog:['湯煙','炎と水か氷'],star:['流れ星','浮遊と光'],meteor:['天降石','大きく浮いた鉱石'],song:['遠歌','声と光'],spring:['生命の泉','癒しと水'],sun:['小さな太陽','炎と光'],winter:['雪雲','浮遊と氷'],balloon:['飛行船','大きく浮いた道具'],lull:['子守歌','小さな相手に声'],aurora:['極光','水晶と光と浮遊']};
function fields(s){
 const z=[];
 if(s.rain&&s.light)z.push('rainbow');
 if(s.rain&&s.cold)z.push('crystal');
 if(s.fog)z.push('fog');
 if(s.light&&s.air)z.push('star');
 if(s.stone&&s.big&&s.air)z.push('meteor');
 if(s.light&&s.voice)z.push('song');
 if(s.rain&&s.heal)z.push('spring');
 if(s.fire&&s.light)z.push('sun');
 if(s.air&&s.cold)z.push('winter');
 if(s.big&&s.air&&s.thing)z.push('balloon');
 if(s.small&&s.voice)z.push('lull');
 if(s.rain&&s.cold&&s.air&&s.light)z.push('aurora');
 return z;
}
function init(o){return Object.fromEntries((o.tags||'').split(' ').filter(Boolean).map(k=>[k,true]))}
function apply(o,before,words){
 let s={...before}, steps=[];
 for (const w of words){
  const was={...s};
  if(w==='clear') s=init(o);
  else if(w==='small'||w==='big'){
   delete s[w==='big'?'small':'big']; s[w]=true;
  }else if(w==='fire'&&(s.rain||s.cold)||['rain','cold'].includes(w)&&s.fire){
   for(const k of ['rain','cold','fire'])delete s[k]; s.fog=true;
  }else{
   if(['fire','rain','cold'].includes(w))delete s.fog;
   if(w==='heal')delete s.broken;
   s[w]=true;
  }
  steps.push({w,change:JSON.stringify(s)!==JSON.stringify(was),s:{...s},fx:fields(s)});
 }
 return {s,steps,fx:fields(s)};
}
function select(list,spell){
 let hits=list,missing='';
 if(spell.all){
  for(const k of spell.where){
   const id=k.replace('!','');
   if(!hits.length)break;
   hits=hits.filter(o=>Boolean(o.s[id])!==k.startsWith('!'));
   if(!hits.length)missing='「'+(k.startsWith('!')?'除く・':'')+lex[id][1]+'」で該当がゼロになった。条件を一つ外してみよう。';
  }
 }else hits=list.filter(o=>spell.ids.includes(o.id));
 return {hits,missing};
}
const kana=arr=>arr.map(k=>(k.startsWith('!')?'ヴァ ':'')+lex[k.replace('!','')][0]).join(' ');
function translate(list,spell,unknown=false){
 const noun={stone:'鉱石',life:'生き物',thing:'道具',friend:'味方',foe:'敵'};
 const basis=spell.where.find(k=>noun[k]);
 const cond=spell.where.filter(k=>k!==basis).map(k=>k[0]==='!'?'「'+lex[k.slice(1)][1]+'」以外の':k==='voice'&&unknown?'？？？の':lex[k][2]).join('');
 let sub=spell.all?cond+(noun[basis]||'もの')+'すべて':select(list,spell).hits.map(o=>o.name).join('と')||'…';
 let verbs=spell.do.map(k=>unknown&&k==='voice'?'？？？':lex[k][3]);
 const particle=['rain','voice'].includes(spell.do[0])?'に':'を';
 return sub+particle+' '+(verbs.join(' → ')||'…');
}
return {lex,actions,signs,fields,init,apply,select,kana,translate};
})();

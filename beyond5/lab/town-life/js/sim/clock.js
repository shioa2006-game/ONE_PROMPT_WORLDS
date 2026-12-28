/* 街の時計。時刻は「0.1秒きざみのゲーム内時間」の整数で持つ。小数の誤差がたまらず、どこから再開しても同じ値になる。
   一回の計算（1歩）で進む量は、一日の長さで決まる。1倍速では毎秒10歩、2倍速では毎秒20歩を進める。 */
const Clock=(()=>{
 'use strict';
 const MIN=600,HOUR=36000,DAY=864000,RATE=10,LENGTHS=[5,8,10,15];
 const {floor:F}=Math;
 // 一日の長さ（1倍速での実時間の分）→ 1歩で進むゲーム内時間。5分=288、8分=180、10分=144、15分=96。
 const strideOf=len=>DAY/(len*60*RATE);
 const day=t=>F(t/DAY)+1,hour=t=>t%DAY/HOUR,at=(d,h)=>Math.round((d-1)*DAY+h*HOUR);
 const text=t=>{const m=F(t%DAY/MIN);return F(m/60)+':'+String(m%60).padStart(2,'0')};
 // 街の一日の区切り。画面の見出しと、「次の時間帯まで進める」に使う。
 const BANDS=[[5,'夜明け'],[6,'朝の街'],[8,'午前'],[11.5,'昼'],[13.5,'午後'],[17,'夕暮れ'],[19,'夜'],[21,'一日の終わり'],[22,'静かな街']];
 const band=h=>{let n=BANDS.length-1;for(let k=0;k<BANDS.length;k++)if(h>=BANDS[k][0])n=k;return h<5?BANDS.length-1:n};
 // 空の色は、当面は4段階の絵のまま（連続する昼夜は第4段階）。
 const sky=h=>h<5||h>=19?'night':h<8?'morning':h<16.5?'noon':'dusk';
 // 次に空の色が変わる時刻と、その色。描画の側が、変わる前に絵を用意しておくために使う。
 const TURNS=[[5,'morning'],[8,'noon'],[16.5,'dusk'],[19,'night']];
 const turnOf=h=>TURNS.find(e=>e[0]>h+1e-6)||[29,'morning'];
 /* 実時間を歩数に直す。1倍で毎秒10歩、2倍で毎秒20歩。1コマで進めてよい歩数に上限を置き、
    遅いパソコンでは計算を飛ばさずに時計のほうを遅らせる（遅れた歩数は late に残す）。 */
 class Pacer{
  constructor(){this.left=0;this.late=0;this.total=0}
  take(ms,speed){
   this.left+=ms*RATE*speed/1000;let n=F(this.left+1e-9);const cap=4*speed;
   this.left-=n;if(this.left<0)this.left=0;
   if(n>cap){this.late+=n-cap;n=cap}this.total+=n;return n
  }
 }
 return {Pacer,MIN,HOUR,DAY,RATE,LENGTHS,BANDS,strideOf,day,hour,at,text,band,sky,turnOf}
})();

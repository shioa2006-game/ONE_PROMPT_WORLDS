/* 表示番号は使わず、面IDと手順を保存する。旧データは読み取り専用。 */
(function(root){
 'use strict';
 const previous='onePromptWorlds.beyond6.v1',key='onePromptWorlds.beyond6.v2';
 const original=Array.from({length:12},(_,i)=>'O'+String(i+1).padStart(2,'0'));
 function open(levels,rules){
  const ids=levels.map(l=>l.id);
  let data={id:ids[0],record:{},unlocked:[],path:[],started:false,ended:false,
    sound:true,fast:false,ending:false,honors:{clear:[],gold:[]}};
  let writable=true,conflict=false,saved=null,snapshot;
  const ensure=ok=>{if(!ok)throw Error('保存記録を確認できません')};
  function update(list){
   const unlocked=new Set(data.unlocked);
   list.forEach((id,i)=>{
    if(!i||data.record[id]||data.record[list[i-1]])unlocked.add(id)
   });
   if(data.started)unlocked.add(data.id);
   data.unlocked=[...unlocked];
   if(data.record[list.at(-1)]||data.ended)data.ending=true;
   for(const name of ['clear','gold']){
    if(list.every(id=>name==='clear'?data.record[id]:data.record[id]?.gold)&&
       !data.honors[name].includes(list.length))data.honors[name].push(list.length)
   }
  }
  function save(){
   update(ids);
   if(!writable)return;
   try{
    // 別タブの続きや金の印を、古い盤面の操作・設定変更で巻き戻さない。
    if(localStorage.getItem(key)!==saved){conflict=true;writable=false;return}
    const value=JSON.stringify(data);
    if(value===snapshot)return;
    localStorage.setItem(key,value);
    ensure(localStorage.getItem(key)===value);
    saved=snapshot=value
   }catch{writable=false}
  }
  function restore(raw,legacy){
   const id=legacy?original[raw.index]:raw.id;
   const level=levels.find(l=>l.id===id);
   ensure(level&&(!legacy||Number.isInteger(raw.index))&&raw.record&&typeof raw.record==='object'&&!Array.isArray(raw.record));
   ensure(Array.isArray(raw.path)&&raw.path.length<=level.limit);
   let s=rules.start(level);
   for(const move of raw.path){
    ensure(Array.isArray(move)&&move.length===2&&move.every(Number.isInteger));
    s=rules.play(s,move[0],move[1],false).s
   }
   const record={};
   for(const [k,r] of Object.entries(raw.record)){
    const dest=legacy?original[k]:k;
    const board=levels.find(l=>l.id===dest);
    ensure(board&&Number.isInteger(r?.steps)&&r.steps>0&&r.steps<=board.limit&&typeof r.gold==='boolean');
    record[dest]={steps:r.steps,gold:r.gold}
   }
   const candidate={...data,id,path:raw.path,record};
   for(const k of ['started','ended','fast','sound','ending']){
    if(raw[k]!==undefined){ensure(typeof raw[k]==='boolean');candidate[k]=raw[k]}
   }
   if(!legacy){
    ensure(Array.isArray(raw.unlocked)&&raw.unlocked.every(id=>ids.includes(id)));
    for(const k of ['clear','gold'])ensure(Array.isArray(raw.honors?.[k])&&raw.honors[k].every(Number.isInteger));
    candidate.unlocked=raw.unlocked;
    candidate.honors=raw.honors
   }
   data=candidate;
   // 挿入前に開いていた面と、当時の全取得を確定してから新しい順に広げる。
   if(legacy)update(original);
   else snapshot=JSON.stringify(data) // 読み込みだけで旧版のキー順や空白を書き換えない。
  }
  try{
   saved=localStorage.getItem(key);
   const raw=saved??localStorage.getItem(previous);
   if(raw===null)update(ids);
   else{restore(JSON.parse(raw),saved===null);save()}
  }catch{writable=false;update(ids)}
  return {data,save,get writable(){return writable},get conflict(){return conflict}}
 }
 root.Progress={open};
})(globalThis);

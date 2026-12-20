/* 表示番号は使わず、面IDと手順を保存する。旧データは読み取り専用。 */
(function(root){
 'use strict';
 const previous='onePromptWorlds.beyond6.v1',key='onePromptWorlds.beyond6.v2';
 const original=Array.from({length:12},(_,i)=>'O'+String(i+1).padStart(2,'0'));
 function open(levels,rules){
  const ids=levels.map(l=>l.id);
  const initial=()=>({id:ids[0],record:{},unlocked:[ids[0]],path:[],started:false,ended:false,
    sound:true,fast:false,ending:false,honors:{clear:[],gold:[]}});
  let data=initial();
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
  function current(){
   if(!writable)return false;
   try{
    // 別タブの続きや金の印を、古い盤面の操作・設定変更で巻き戻さない。
    if(localStorage.getItem(key)===saved)return true;
    conflict=true
   }catch{}
   writable=false;return false
  }
  function save(){
   update(ids);
   if(!current())return;
   try{
    const value=JSON.stringify(data);
    if(value===snapshot)return;
    localStorage.setItem(key,value);
    ensure(localStorage.getItem(key)===value);
    saved=snapshot=value
   }catch{writable=false}
  }
  // 確認を終えるまで、現在地も既読のしおりも変更しない。
  // 初期化でも空の v2 を残す。削除すると、次の起動で旧 v1 が再移行されてしまう。
  function replace(next,bookmarks=[]){
   if(!current())return false;
   const value=JSON.stringify(next),prior=[];
   try{
    for(const name of bookmarks){
     const mark=localStorage.getItem(name);
     if(mark!==null)prior.push([name,mark])
    }
    localStorage.setItem(key,value);
    ensure(localStorage.getItem(key)===value);
    for(const [name] of prior){
     localStorage.removeItem(name);
     ensure(localStorage.getItem(name)===null)
    }
    delete data.retold;
    Object.assign(data,next);
    saved=snapshot=value;
    return true
   }catch{
    // 途中で保存を拒否された場合、他タブの更新を避けながら元に戻す。
    writable=false;
    try{
     if(localStorage.getItem(key)===value){
      if(saved===null)localStorage.removeItem(key);else localStorage.setItem(key,saved);
      for(const [name,mark] of prior)if(localStorage.getItem(name)===null)localStorage.setItem(name,mark)
     }
    }catch{}
    return false
   }
  }
  function restart(){
   return replace({...data,id:ids[0],path:[],started:true,ended:false,retold:[]})
  }
  const reset=bookmarks=>replace(initial(),bookmarks);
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
    if(raw.retold!==undefined){
     ensure(Array.isArray(raw.retold)&&raw.retold.every(id=>ids.includes(id)));
     candidate.retold=raw.retold
    }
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
  return {data,save,current,restart,reset,get writable(){return writable},get conflict(){return conflict}}
 }
 root.Progress={open};
})(globalThis);

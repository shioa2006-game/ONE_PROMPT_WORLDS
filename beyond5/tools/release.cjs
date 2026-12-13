// CHANGELOG.md の先頭の見出しから、配信する一式の版と照合値を同期する。
// node beyond5/tools/release.cjs [--check]
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');

function once(source,pattern,replace){
 const matches=source.match(new RegExp(pattern.source,'g'));
 if(matches?.length!==1)throw Error('更新箇所を一つに特定できません '+pattern);
 return source.replace(pattern,replace)
}
function integrity(data,file){
 // Pages の LF と Windows の CRLF の両方に対応する。
 const lf=data.replace(/\r\n/g,'\n');
 const crlf=lf.replace(/\n/g,'\r\n');
 if(data!==lf&&data!==crlf)throw Error(file+' の改行が混在しています。LFかCRLFに統一してください');
 return [...new Set([lf,crlf])].map(text=>
  'sha256-'+createHash('sha256').update(text).digest('base64')).join(' ')
}
function assets(source,version,read){
 const found=new Set();
 const link=/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?"(?: integrity="[^"]*")?>|<script src="([^"?]+)(?:\?[^"]*)?"(?: integrity="[^"]*")?><\/script>/g;
 const result=once(source,/<template id="assets">[\s\S]*?<\/template>/,block=>{
  const updated=block.replace(link,(tag,css,js)=>{
   const file=css||js;
   const valid=css?/^css\/[\w/-]+\.css$/:/^js\/[\w/-]+\.js$/;
   if(!valid.test(file)||found.has(file))throw Error('不正な参照または重複 '+file);
   found.add(file);
   const args='"'+file+'?v='+version+'" integrity="'+integrity(read(file),file)+'"';
   return css?'<link rel="stylesheet" href='+args+'>':'<script src='+args+'></script>'
  });
  if(!/^<template id="assets">\s*<\/template>$/.test(updated.replace(link,'')))
   throw Error('assets 内は通常の script とスタイルシートだけを記載してください');
  return updated
 });
 if([...found].at(-1)!=='js/ui/play.js'||!found.has('css/camp.css')||!found.has('css/title.css'))
  throw Error('CSS と末尾の起動ファイルを確認してください');
 const rest=result.replace(/<template id="assets">[\s\S]*?<\/template>/,'');
 if(/<script\b[^>]*\bsrc\s*=|<link\b[^>]*stylesheet/i.test(rest))
  throw Error('追加の JS・CSS も assets に記載してください');
 return result
}
const root=path.resolve(__dirname,'..');
function plan(read=file=>fs.readFileSync(path.join(root,file),'utf8')){
 const files=new Map();
 const change=(file,fn)=>files.set(file,fn(read(file)));
 const headings=read('CHANGELOG.md').split(/\r?\n/).filter(line=>line.startsWith('## '));
 const match=/^## (\d{4}-\d\d-\d\d)　正式開発版 v(\d+\.\d+\.\d+)「([^「」<>]+)」$/.exec(headings[0]);
 if(!match)throw Error('更新履歴の先頭に ## YYYY-MM-DD　正式開発版 vX.Y.Z「更新名」 を記載してください');
 const [,date,version,title]=match;
 const prior=headings.slice(1).map(h=>h.match(/正式開発版 v(\d+\.\d+\.\d+)/)?.[1]).filter(Boolean);
 if(prior.some(v=>version.localeCompare(v,'en',{numeric:true})<=0))
  throw Error('公開済みの版より大きい番号を使用してください');
 const label='v'+version+'「'+title+'」';
 files.set('release.json',JSON.stringify({version})+'\n');
 change('index.html',html=>{
  html=once(html,/data-version="[^"]*"/,'data-version="'+version+'"');
  html=once(html,/<title>[^<]*<\/title>/,()=>'<title>LITTLE LIEVE — リーヴェの街角 ｜ '+title+'　v'+version+'</title>');
  html=once(html,/(<small class="edition">[^<]*?)v[\d.]+/,(_,start)=>start+'v'+version);
  return assets(html,version,read)
 });
 change('../assets/js/beyond.js',src=>once(src,/\{\s*title: 'LITTLE LIEVE',[^{}]*\}/,entry=>{
  entry=once(entry,/path: 'beyond5\/index\.html(?:\?[^']*)?'/,"path: 'beyond5/index.html?v="+version+"'");
  entry=once(entry,/version: '[^']*'/,"version: '"+version+"'");
  return once(entry,/updatedDate: '[^']*'/,"updatedDate: '"+date+"'")
 }));
 change('../beyond.html',src=>once(src,/src="assets\/js\/beyond\.js(?:\?beyond5=[^"]*)?"/,'src="assets/js/beyond.js?beyond5='+version+'"'));
 for(const file of ['README.md','VERIFICATION.md','docs/03_技術設計.md'])
  change(file,src=>once(src,/正式開発版 v[\d.]+「[^」]+」/,()=>'正式開発版 '+label));
 for(const file of ['docs/00_開発方針.md','docs/02_開発ロードマップ.md'])
  change(file,src=>once(src,/\[正式開発版 v[\d.]+/,'[正式開発版 v'+version));
 change('docs/01_ゲームコンセプト.md',src=>once(src,/(## 今遊べること[^\n]*（v)[\d.]+）/,(_,start)=>start+version+'）'));
 const changes=new Map();
 for(const [file,after] of files){
  let before;
  try{before=read(file)}catch(error){
   if(file!=='release.json'||error.code!=='ENOENT')throw error;
   before=''
  }
  if(before.replace(/\r\n/g,'\n')!==after.replace(/\r\n/g,'\n'))changes.set(file,after)
 }
 return {version,changes}
}
function run(check){
 const {version,changes}=plan();
 if(check&&changes.size)throw Error('版または内容が未反映です。node beyond5/tools/release.cjs を実行してください。\n'+[...changes.keys()].join('\n'));
 for(const [file,text] of changes)fs.writeFileSync(path.join(root,file),text);
 console.log('LITTLE LIEVE v'+version+'　'+(changes.size?changes.size+'ファイル更新':'同期済み'))
}
if(require.main===module){
 const args=process.argv.slice(2);
 if(args.length&&args.join(' ')!=='--check')throw Error('node beyond5/tools/release.cjs [--check]');
 run(args.length===1)
}
module.exports={plan};

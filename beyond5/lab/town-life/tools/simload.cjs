/* 街の計算だけを Node.js で読み込む（画面なし）。描画の部品は一つも読まない。 */
const fs=require('fs'),path=require('path'),vm=require('vm'),root=process.env.TOWN_LIFE_ROOT||path.join(__dirname,'..');   // 以前の版を同じ数え方で調べ直すときだけ、置き場所を指定する
const box=vm.createContext({console,performance,Math});
const names=['Terrain','Specs','Clock','Board','Lands','Places','Roster','Folk','Homes','Guests','Town','Council','Census','Towns','Scenes','Moments'];
const files=['sim/catalog','sim/clock','sim/board','sim/places','sim/roster','sim/folk','sim/homes','sim/town','sim/census','stand/towns','lab/scenes','lab/moments'];
const src=files.filter(f=>fs.existsSync(path.join(root,'js',f+'.js'))).map(f=>fs.readFileSync(path.join(root,'js',f+'.js'),'utf8')).join('\n;\n');
module.exports=vm.runInContext(src+`\n;({${names.map(n=>`${n}:typeof ${n}==='undefined'?null:${n}`).join(',')}})`,box,{filename:'town-life'});

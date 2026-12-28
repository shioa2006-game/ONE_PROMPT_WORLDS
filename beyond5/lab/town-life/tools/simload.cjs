/* 街の計算だけを Node.js で読み込む（画面なし）。描画の部品は一つも読まない。 */
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..');
const box=vm.createContext({console,performance,Math});
const names=['Terrain','Specs','Clock','Board','Lands','Places','Roster','Folk','Homes','Guests','Town','Council','Census','Towns','Scenes'];
const files=['sim/catalog','sim/clock','sim/board','sim/places','sim/roster','sim/folk','sim/homes','sim/town','sim/census','stand/towns','lab/scenes'];
const src=files.map(f=>fs.readFileSync(path.join(root,'js',f+'.js'),'utf8')).join('\n;\n');
module.exports=vm.runInContext(src+`\n;({${names.join(',')}})`,box,{filename:'town-life'});

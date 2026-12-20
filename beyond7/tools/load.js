// node 用ローダー：ブラウザ用スクリプトを順に読み込む
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', 'js');
function load(files) {
  globalThis.FM = undefined;
  for (const f of files) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
  return globalThis.FM;
}
module.exports = { load, CORE: ['util.js', 'data.js', 'world.js', 'sim.js', 'story.js'] };

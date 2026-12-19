// node からゲームのエンジンを読み込む共通部品
const path = require('path');
const root = path.join(__dirname, '..', 'js');
for (const f of ['util.js', 'data.js', 'engine.js']) {
  require(path.join(root, f));
}
module.exports = globalThis.KJ;

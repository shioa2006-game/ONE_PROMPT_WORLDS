// 検証用：規則のファイルだけを node で読みこむ
const path = require('path'), J = f => require(path.join(__dirname, '..', 'js', f));
['lexicon.js', 'laws.js', 'battle.js', 'bestiary.js', 'gear.js', 'things.js', 'places.js', 'react.js'].forEach(f => { try { J(f); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } });
module.exports = globalThis.HV;

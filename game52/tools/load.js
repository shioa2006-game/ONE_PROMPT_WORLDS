// node から本体のファイル（DOM に触れないもの）を読み込む
require('../js/util.js'); require('../js/world.js');
try { require('../js/text.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('../js/sim.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
module.exports = globalThis.HO;

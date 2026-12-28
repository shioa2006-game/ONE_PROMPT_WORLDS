// 台本の 名前の総点検： node tools/script_check.cjs   … 話し手・表情・命令・持ちもの・効果音・曲が、すべて実在するか
const fs = require('fs'), path = require('path'), J = path.join(__dirname, '..', 'js'), rd = f => fs.readFileSync(path.join(J, f), 'utf8'), HV = require('./load.cjs');
const files = ['story.js', 'sides.js', 'react.js'], chars = rd('chars.js'), story = rd('story.js'), audio = rd('audio.js');
const moods = new Set([...chars.matchAll(/\b([a-z]+): \['(?:[a-z]+)', -?[\d.]+/g)].map(m => m[1])), cmds = new Set([...story.slice(0, story.indexOf('const go =')).matchAll(/\b([a-z0-9]+): (?:async )?(?:a|\(\)) =>/g)].map(m => m[1]));
// けものの『mad』は beasts.js の 目つき
if (/'mad'/.test(rd('beasts.js'))) moods.add('mad');
const songs = new Set([...audio.matchAll(/^\s{4}([a-z0-9]+): \{ bpm/gm)].map(m => m[1])), who = new Set([...Object.keys(HV.things), ...Object.keys(HV.beasts), '-']), bad = []; let lines = 0, letters = 0;
for (const f of files) { const s = rd(f); s.split('\n').forEach((l, i) => {
  const m = l.match(/^\s*(?:[a-z]+: `)?(-|[a-z][a-z0-9]*)(?::([a-z]+))?(?::([^|`]+))?\|(.+)$/); if (m && !/=>|\bconst\b|\|\|/.test(l.slice(0, l.indexOf('|') + 2))) { lines++; letters += m[4].replace(/\\n|`.*$/g, '').length; if (!who.has(m[1])) bad.push([f, i + 1, '話し手', m[1]]); if (m[2] && !moods.has(m[2])) bad.push([f, i + 1, '表情', m[2]]); if ((m[4].match(/【/g) || []).length !== (m[4].match(/】/g) || []).length) bad.push([f, i + 1, 'かっこ', m[4].slice(0, 30)]); }
  const c = l.match(/^\s*@([a-z0-9]+)(?: ([^\s`]+))?/); if (c) { if (!cmds.has(c[1])) bad.push([f, i + 1, '命令', c[1]]); if (c[1] === 'give' && !HV.gear.EQ[c[2]]) bad.push([f, i + 1, '装備', c[2]]); if (c[1] === 'item' && !HV.gear.ITEMS[c[2]]) bad.push([f, i + 1, '道具', c[2]]); if (c[1] === 'bgm' && !songs.has(c[2])) bad.push([f, i + 1, '曲', c[2]]); }
  for (const q of l.matchAll(/audio\.play\('([a-z0-9]+)'\)|bgm: '([a-z0-9]+)'/g)) if (!songs.has(q[1] || q[2])) bad.push([f, i + 1, '曲', q[1] || q[2]]);
}); }
console.log('セリフと地の文', lines, '行', letters, '字／表情', moods.size, '命令', cmds.size, '曲', songs.size); bad.forEach(b => console.log('✕', b.join(' '))); console.log(bad.length ? 'あやまり ' + bad.length : '✓ すべて実在'); process.exitCode = bad.length ? 1 : 0;

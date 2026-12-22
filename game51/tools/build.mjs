// src → dist へまとめる（file:// で直接開けるよう、ES モジュールではなく1つのスクリプトにする）
import esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const all = { game: 'src/main.js', preview: 'src/preview.js' };
const want = process.argv.slice(2);
for (const k in all) { if ((want.length && !want.includes(k)) || !fs.existsSync(`${root}/${all[k]}`)) continue; const dev = (k === 'viewer' || k === 'gametest'); await esbuild.build({ entryPoints: [`${root}/${all[k]}`], outfile: dev ? `${root}/tools/out/${k}.js` : `${root}/dist/${k}.js`, bundle: true, minify: !dev, format: 'iife', target: 'es2020', legalComments: 'none', charset: 'utf8', banner: dev ? {} : { js: '/* 名残火 NAGORIBI — three.js r172 (MIT) を含む。元のソースは src/ */' } }); console.log('built', k); }

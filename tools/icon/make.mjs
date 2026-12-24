// Draws the app icon from the game's own models.
//   node tools/icon/make.mjs              all four, 1024 px, into .shots/icon
//   node tools/icon/make.mjs --use red    also writes that one to public/icon-180, 192 and 512.png
import { build } from 'esbuild'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const ALL = ['red', 'dial', 'torch', 'house'], at = process.argv.indexOf('--use'), use = at > 0 ? process.argv[at + 1] : null; if (at > 0 && !ALL.includes(use)) { console.log('--use needs one of', ALL.join(', ')); process.exit(1); }
const r = await build({ entryPoints: ['tools/icon/scene.js'], bundle: true, format: 'iife', write: false, define: { __BUILD__: '"dev"' }, logLevel: 'error' }); mkdirSync('.shots/icon', { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1024, height: 1024 } }); let errs = 0;
p.on('pageerror', e => { errs++; console.log('[pageerror]', e.stack?.slice(0, 700)); });
await p.route('http://models.local/**', q => q.fulfill({ path: 'public/models/' + new URL(q.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
await p.setContent('<!doctype html><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style><body></body>');
await p.addScriptTag({ content: "window.HH_MODELS='http://models.local/'" }); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction('window.READY===true');
for (const k of use ? [use] : ALL) {
  await p.evaluate(n => window.icon(n), k); const png = await p.screenshot({ path: `.shots/icon/${k}.png`, timeout: 100000 }); console.log('.shots/icon/' + k + '.png');
  if (use) for (const s of [180, 192, 512]) { const d = await p.evaluate(async ([u, s]) => { const i = await createImageBitmap(await (await fetch(u)).blob(), { resizeWidth: s, resizeHeight: s, resizeQuality: 'high' }), c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/png').split(',')[1]; }, ['data:image/png;base64,' + png.toString('base64'), s]); writeFileSync(`public/icon-${s}.png`, Buffer.from(d, 'base64')); console.log(`public/icon-${s}.png`); }
}
await b.close(); process.exit(errs ? 1 : 0);

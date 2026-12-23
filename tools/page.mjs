// Bundle ONE dev page (an isolated viewer) and screenshot it.
// node tools/page.mjs src/render/dev/foo.js .shots/foo.png --size 844x390 --wait 1500 --eval "window.setView('foyer')"
// Several shots: repeat --eval; files get -0, -1, ... The entry must create its own canvas and set window.READY = true.
import { build } from 'esbuild'; import { mkdirSync } from 'node:fs'; import { dirname } from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const [entry, out, ...rest] = process.argv.slice(2); const opt = { size: '844x390', wait: 800, eval: [] };
for (let i = 0; i < rest.length; i += 2) { const k = rest[i].slice(2); k === 'eval' ? opt.eval.push(rest[i + 1]) : opt[k] = rest[i + 1]; }
const r = await build({ entryPoints: [entry], bundle: true, format: 'iife', write: false, define: { __BUILD__: '"dev"' }, logLevel: 'error' });
const [w, h] = opt.size.split('x').map(Number); mkdirSync(dirname(out), { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: w, height: h } }); let errs = 0;
p.on('console', m => { if (m.type() === 'error') errs++; console.log('[' + m.type() + ']', m.text().slice(0, 400)); }); p.on('pageerror', e => { errs++; console.log('[pageerror]', e.stack?.slice(0, 600)); });
await p.route('http://models.local/**', r => r.fulfill({ path: 'public/models/' + new URL(r.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } })); 
await p.setContent('<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}canvas{display:block}</style><body></body>');
await p.evaluate("globalThis.HH_MODELS = 'http://models.local/'"); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction('window.READY===true', null, { timeout: 120000 });
const evs = opt.eval.length ? opt.eval : ['0'];
for (let i = 0; i < evs.length; i++) { const v = await p.evaluate(evs[i]); if (v && typeof v !== 'function' && opt.eval.length) console.log('eval', i, JSON.stringify(v)?.slice(0, 600)); await p.waitForTimeout(+opt.wait); await p.screenshot({ path: evs.length > 1 ? out.replace(/\.png$/, `-${i}.png`) : out, timeout: 120000 }); }
await b.close(); console.log('done', errs, 'errors'); process.exit(errs ? 1 : 0);

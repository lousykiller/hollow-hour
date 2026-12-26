// Look at rooms and props. Loads the house once, then takes one screenshot per expression.
// node tools/look.mjs .shots/a.png --rooms foyer,parlor --q 2 "near('pa_piano')" "setView('foyer',0,0.1,{torch:true})"
//   --rooms builds only those rooms (much faster). --q 0|1|2 quality. --size 844x390. --dpr 2 sharper. --hush old draws the Hush in code, without her pictures. Several expressions give a-0.png, a-1.png ...
//   near(id, {dist, side, up, torch, lights, puz, flags}) looks at one piece of furniture; side = degrees round from its front. See src/render/dev/rooms.js.
import { build } from 'esbuild'; import { mkdirSync } from 'node:fs'; import { dirname } from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const [out, ...rest] = process.argv.slice(2), opt = { size: '844x390', q: '2', rooms: '' }, evs = [];
for (let i = 0; i < rest.length; i++) rest[i].startsWith('--') ? opt[rest[i].slice(2)] = rest[++i] : evs.push(rest[i]);
const r = await build({ entryPoints: ['src/render/dev/rooms.js'], bundle: true, format: 'iife', banner: { js: '"use strict";' }, write: false, define: { __BUILD__: '"dev"' }, logLevel: 'error' });
const [w, h] = opt.size.split('x').map(Number); mkdirSync(dirname(out), { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(opt.dpr || 1) }); let errs = 0;
p.on('console', m => { if (m.type() === 'error') errs++; const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('[' + m.type() + ']', t.slice(0, 500)); }); p.on('pageerror', e => { errs++; console.log('[pageerror]', e.stack?.slice(0, 700)); });
await p.route('http://models.local/**', r => r.fulfill({ path: 'public/models/' + new URL(r.request().url()).pathname.slice(1), headers: { 'access-control-allow-origin': '*' } }));
await p.setContent('<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}canvas{display:block}</style><body></body>');
await p.addScriptTag({ content: `window.HH_MODELS='http://models.local/';window.QUALITY=${+opt.q};window.OLDHUSH=${opt.hush === 'old'};window.OLDSUET=${opt.suet === 'old'};window.OLDNETTLE=${opt.nettle === 'old'};window.OLDPIP=${opt.pip === 'old'};window.ONLY=${JSON.stringify(opt.rooms ? opt.rooms.split(',') : null)};` }); await p.addScriptTag({ content: r.outputFiles[0].text });
await p.waitForFunction('window.READY===true', null, { timeout: 100000 }).catch(() => { console.log('never became ready'); process.exit(1); });
await p.evaluate('window.real?.()');
for (let i = 0; i < Math.max(1, evs.length); i++) { const v = await p.evaluate(evs[i] || "setView('foyer')").catch(e => { errs++; return String(e).slice(0, 300); }); console.log(i, evs[i] || '', typeof v === 'object' ? `draws ${v?.draws} tris ${v?.triangles}` : v); await p.screenshot({ path: evs.length > 1 ? out.replace(/\.png$/, `-${i}.png`) : out, timeout: 100000 }); }
await b.close(); console.log('done', errs, 'errors'); process.exit(errs ? 1 : 0);
